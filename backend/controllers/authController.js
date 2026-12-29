const User = require('../models/User');
const Notification = require('../models/Notification');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const dns = require('dns');
const axios = require('axios');
const {
  resolveClientBaseUrl,
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendPendingApprovalEmail,
  sendApprovalEmail
} = require('../utils/emailService');

const DISPOSABLE_EMAIL_DOMAINS = new Set([
  'example.com', 'example.org', 'example.net', 'test.com', 'fake.com',
  'mailinator.com', 'tempmail.com', 'guerrillamail.com', 'yopmail.com',
  '10minutemail.com', 'trashmail.com', 'fakeinbox.com', 'sharklasers.com'
]);

const verifyEmailDomainHasMx = async (email) => {
  const domain = (email.split('@')[1] || '').toLowerCase();
  if (!domain || !domain.includes('.')) {
    return { valid: false, message: 'Please enter a valid email address with a valid domain.' };
  }
  if (DISPOSABLE_EMAIL_DOMAINS.has(domain)) {
    return { valid: false, message: 'Temporary or placeholder email domains are not allowed. Please use a real email address.' };
  }
  try {
    const mxRecords = await Promise.race([
      dns.promises.resolveMx(domain),
      new Promise((_, reject) => setTimeout(() => reject(new Error('DNS_TIMEOUT')), 2500))
    ]);
    if (!Array.isArray(mxRecords) || mxRecords.length === 0) {
      return { valid: false, message: `Email domain "${domain}" cannot receive emails. Please check your email address.` };
    }
    return { valid: true };
  } catch (err) {
    if (err && (err.code === 'ENOTFOUND' || err.code === 'ENODATA' || err.code === 'NXDOMAIN')) {
      return { valid: false, message: `Email domain "${domain}" does not exist. Please enter a real email address.` };
    }
    // If DNS lookup timed out or offline, don't fail here; email delivery will verify reachability
    return { valid: true };
  }
};

const validateRegistrationInfo = async ({ fullName, email, phone, checkMx = true }) => {
  const trimmedName = typeof fullName === 'string' ? fullName.trim() : '';
  if (trimmedName.length < 2 || trimmedName.length > 100 || !/\p{L}{2,}/u.test(trimmedName)) {
    return 'Please enter a valid full name (at least 2 letters).';
  }

  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;
  if (!emailRegex.test(email)) {
    return 'Please enter a valid email address.';
  }

  if (phone && String(phone).trim()) {
    const cleanedPhone = String(phone).trim().replace(/[\s-]/g, '');
    if (!/^(\+?[1-9]\d{7,14}|0[79]\d{8})$/.test(cleanedPhone)) {
      return 'Please enter a valid phone number (e.g., 0912345678 or +251912345678).';
    }
  }

  if (checkMx) {
    const mxCheck = await verifyEmailDomainHasMx(email);
    if (!mxCheck.valid) return mxCheck.message;
  }

  return null;
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const normalizeEmail = (email) => {
  if (typeof email !== 'string') return '';
  const trimmed = email.trim().toLowerCase();
  if (!trimmed) return '';
  return trimmed.includes('@') ? trimmed : `${trimmed}@gmail.com`;
};

const hashValue = (val) =>
  crypto.createHash('sha256').update(String(val)).digest('hex');

const generateSixDigitCode = () =>
  String(crypto.randomInt(100000, 1000000));

const findUserByEmail = (email) => {
  const normalized = normalizeEmail(email);
  if (!normalized) return null;
  return User.findOne({
    email: new RegExp(`^${escapeRegex(normalized)}$`, 'i')
  });
};

const isAdminCreator = async (req) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const creator = await User.findById(decoded.userId).select('role isActive');
    return Boolean(creator && creator.isActive && (creator.role === 'admin' || creator.role === 'registrar'));
  } catch {
    return false;
  }
};

// ==========================================
// 👇 የፓስወርድ ጥንካሬ መፈተሻ
// ==========================================
const validatePasswordStrength = (password) => {
  const errors = [];
  if (password.length < 8) errors.push('At least 8 characters');
  if (!/[A-Z]/.test(password)) errors.push('At least one uppercase letter');
  if (!/[a-z]/.test(password)) errors.push('At least one lowercase letter');
  if (!/[0-9]/.test(password)) errors.push('At least one number');
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) errors.push('At least one special character');
  return errors;
};

// ==========================================
// REGISTER NEW USER
// POST /api/auth/register
// ==========================================
exports.register = async (req, res) => {
  try {
    const { fullName, email: rawEmail, password, role, gradeLevel, phone, subject } = req.body;
    const email = normalizeEmail(rawEmail);

    if (!fullName || !email || !password || !role) {
      return res.status(400).json({
        message: 'fullName, email, password, and role are required'
      });
    }

    const validRoles = ['admin', 'teacher', 'student', 'parent', 'registrar', 'head'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({
        message: `Invalid role. Must be one of: ${validRoles.join(', ')}`
      });
    }
    if (role === 'student' && !gradeLevel) {
      return res.status(400).json({
        message: 'Grade level is required for students'
      });
    }

    const adminCreating = await isAdminCreator(req);

    // Public self-registration can only create student or parent accounts (Teachers are created by Admin)
    if (!adminCreating && !['student', 'parent'].includes(role)) {
      return res.status(403).json({
        message: role === 'teacher'
          ? 'Teacher accounts are created exclusively by school administrators. Please contact the school admin.'
          : 'Teacher, Admin, and Registrar accounts can only be created by administrators.'
      });
    }

    // Verify user registration details (name, email format, non-disposable & valid MX domain, optional phone)
    const infoError = await validateRegistrationInfo({
      fullName,
      email,
      phone,
      checkMx: !adminCreating
    });
    if (infoError) {
      return res.status(400).json({ message: infoError });
    }

    const existing = await findUserByEmail(email);
    if (existing && existing.isEmailVerified !== false) {
      return res.status(400).json({ message: 'Email already in use' });
    }

    // Verify password strength
    const passwordErrors = validatePasswordStrength(password);
    if (passwordErrors.length > 0) {
      return res.status(400).json({
        message: 'Password is not strong enough',
        errors: passwordErrors
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Admin-created users bypass email OTP verification (e.g. newly hired teachers)
    if (adminCreating) {
      let user;
      if (existing) {
        existing.fullName = fullName.trim();
        existing.email = email;
        existing.password = hashedPassword;
        existing.role = role;
        existing.gradeLevel = role === 'student' ? gradeLevel : undefined;
        if (phone !== undefined) existing.phone = phone ? String(phone).trim() : '';
        if (subject !== undefined) existing.subject = subject ? String(subject).trim() : '';
        existing.isActive = true;
        existing.isEmailVerified = true;
        existing.emailVerificationCode = null;
        existing.emailVerificationToken = null;
        existing.emailVerificationExpire = null;
        user = await existing.save();
      } else {
        user = await User.create({
          fullName: fullName.trim(),
          email,
          password: hashedPassword,
          role,
          isActive: true,
          isEmailVerified: true,
          ...(role === 'student' && { gradeLevel }),
          ...(phone && { phone: String(phone).trim() }),
          ...(subject && { subject: String(subject).trim() })
        });
      }

      return res.status(201).json({
        message: 'User created successfully',
        userId: user._id
      });
    }

    // Public self-registration: require real email verification + keep student pending registrar approval
    const verifyCode = generateSixDigitCode();
    const verifyToken = crypto.randomBytes(20).toString('hex');
    const verifyExpire = Date.now() + 30 * 60 * 1000;

    let user;
    let createdNew = false;

    if (existing) {
      existing.fullName = fullName.trim();
      existing.email = email;
      existing.password = hashedPassword;
      existing.role = role;
      existing.gradeLevel = role === 'student' ? gradeLevel : undefined;
      if (phone) existing.phone = String(phone).trim();
      existing.isActive = role === 'student' ? false : true;
      existing.isEmailVerified = false;
      existing.emailVerificationCode = hashValue(verifyCode);
      existing.emailVerificationToken = hashValue(verifyToken);
      existing.emailVerificationExpire = verifyExpire;
      user = await existing.save();
    } else {
      user = await User.create({
        fullName: fullName.trim(),
        email,
        password: hashedPassword,
        role,
        isActive: role === 'student' ? false : true,
        isEmailVerified: false,
        emailVerificationCode: hashValue(verifyCode),
        emailVerificationToken: hashValue(verifyToken),
        emailVerificationExpire: verifyExpire,
        ...(role === 'student' && { gradeLevel }),
        ...(phone && { phone: String(phone).trim() })
      });
      createdNew = true;
    }

    const baseUrl = resolveClientBaseUrl(req);
    const verifyUrl = `${baseUrl}/verify-email?token=${verifyToken}&email=${encodeURIComponent(email)}`;

    try {
      await sendVerificationEmail({
        email: user.email,
        fullName: user.fullName,
        code: verifyCode,
        verifyUrl
      });
    } catch (mailError) {
      console.error('Verification email send failed:', mailError);
      if (createdNew) {
        await User.deleteOne({ _id: user._id }).catch(() => {});
      }
      return res.status(400).json({
        message: 'Could not send verification email. Please check your email address and try again.'
      });
    }

    res.status(201).json({
      requiresVerification: true,
      pendingApproval: !user.isActive,
      email: user.email,
      role: user.role,
      message: 'Verification code sent to your email. Please verify your email to continue.',
      userId: user._id
    });
  } catch (error) {
    console.error('=== register ERROR ===');
    console.error(error.stack);
    res.status(500).json({
      message: 'Error creating user',
      error: error.message
    });
  }
};

// ==========================================
// VERIFY EMAIL (6-digit code OR URL token)
// POST /api/auth/verify-email
// ==========================================
exports.verifyEmail = async (req, res) => {
  try {
    const { email: rawEmail, code, token } = req.body;
    let user = null;

    if (token) {
      user = await User.findOne({
        emailVerificationToken: hashValue(String(token).trim()),
        emailVerificationExpire: { $gt: Date.now() }
      });
    } else if (rawEmail && code) {
      const email = normalizeEmail(rawEmail);
      const found = await findUserByEmail(email);
      if (
        found &&
        found.emailVerificationCode === hashValue(String(code).trim()) &&
        found.emailVerificationExpire &&
        found.emailVerificationExpire > Date.now()
      ) {
        user = found;
      }
    } else {
      return res.status(400).json({ message: 'Email and verification code (or token) are required' });
    }

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired verification code' });
    }

    user.isEmailVerified = true;
    user.emailVerificationCode = null;
    user.emailVerificationToken = null;
    user.emailVerificationExpire = null;
    await user.save();

    if (!user.isActive && user.role === 'student') {
      const loginUrl = `${resolveClientBaseUrl(req)}/login`;
      sendPendingApprovalEmail({
        email: user.email,
        fullName: user.fullName,
        loginUrl
      }).catch((err) => console.warn('Pending approval email skipped:', err.message));
    }

    res.json({
      message: !user.isActive && user.role === 'student'
        ? 'Email verified! Your student registration is waiting for registrar approval.'
        : 'Email verified successfully! You can now log in.',
      pendingApproval: !user.isActive,
      role: user.role,
      email: user.email
    });
  } catch (error) {
    console.error('=== verifyEmail ERROR ===');
    console.error(error.stack);
    res.status(500).json({ message: 'Error verifying email', error: error.message });
  }
};

// ==========================================
// RESEND EMAIL VERIFICATION CODE
// POST /api/auth/resend-verification
// ==========================================
exports.resendVerification = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(404).json({ message: 'No account found with this email' });
    }

    if (user.isEmailVerified !== false) {
      return res.status(400).json({ message: 'This email is already verified. You can log in.' });
    }

    const verifyCode = generateSixDigitCode();
    const verifyToken = crypto.randomBytes(20).toString('hex');

    user.emailVerificationCode = hashValue(verifyCode);
    user.emailVerificationToken = hashValue(verifyToken);
    user.emailVerificationExpire = Date.now() + 30 * 60 * 1000;
    await user.save();

    const baseUrl = resolveClientBaseUrl(req);
    const verifyUrl = `${baseUrl}/verify-email?token=${verifyToken}&email=${encodeURIComponent(user.email)}`;

    await sendVerificationEmail({
      email: user.email,
      fullName: user.fullName,
      code: verifyCode,
      verifyUrl
    });

    res.json({
      message: 'A new verification code has been sent to your email.',
      email: user.email
    });
  } catch (error) {
    console.error('=== resendVerification ERROR ===');
    console.error(error.stack);
    res.status(500).json({ message: 'Could not resend verification email', error: error.message });
  }
};

// ==========================================
// LOGIN
// POST /api/auth/login
// ==========================================
exports.login = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const { password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'email and password are required'
      });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // 👇 አካውንቱ መዘጋቱን አረጋግጥ (Account Lockout)
    if (user.lockUntil && user.lockUntil > Date.now()) {
      const minutesLeft = Math.ceil((user.lockUntil - Date.now()) / 60000);
      return res.status(403).json({
        message: `Account is locked. Try again in ${minutesLeft} minute(s).`
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    
    if (!isMatch) {
      // 👇 የተሳሳተ ሙከራ ቁጥርን ጨምር
      user.loginAttempts = (user.loginAttempts || 0) + 1;

      // 👇 5 ጊዜ ከሞከረ አካውንቱን ቆልፍ (30 ደቂቃ)
      if (user.loginAttempts >= 5) {
        user.lockUntil = Date.now() + 30 * 60 * 1000; // 30 ደቂቃ
        await user.save();
        
        return res.status(403).json({
          message: 'Too many failed attempts! Account locked for 30 minutes.'
        });
      }

      await user.save();
      return res.status(400).json({ 
        message: `Invalid credentials. ${5 - user.loginAttempts} attempt(s) remaining.` 
      });
    }

    // Require email verification for newly registered unverified accounts
    if (user.isEmailVerified === false) {
      return res.status(403).json({
        requiresVerification: true,
        email: user.email,
        message: 'እባክዎ መጀመሪያ ወደ ኢሜይልዎ በተላከው ኮድ አካውንትዎን ያረጋግጡ (Verify Email)። (Please verify your email address before logging in.)'
      });
    }

    if (!user.isActive) {
      if (user.role === 'student') {
        return res.status(403).json({
          message: 'የተማሪነት ምዝገባዎ በሬጅስትራር እስኪጸድቅ ድረስ በመጠባበቅ ላይ ነው። እባክዎ ትንሽ ይጠብቁ። (Registration pending approval by registrar)'
        });
      }
      return res.status(403).json({ message: 'Account is deactivated' });
    }

    // 👇 ስኬታማ ከሆነ ሙከራዎችን አጥፋ
    user.loginAttempts = 0;
    user.lockUntil = null;
    await user.save();

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.fullName,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        gradeLevel: user.gradeLevel,
        phone: user.phone || '',
        subject: user.subject || '',
        address: user.address || ''
      }
    });
  } catch (error) {
    console.error('=== login ERROR ===');
    console.error(error.stack);
    res.status(500).json({
      message: 'Error logging in',
      error: error.message
    });
  }
};

// ==========================================
// GOOGLE AUTH (Sign In / Sign Up with Password)
// POST /api/auth/google
// ==========================================

const DEFAULT_GOOGLE_CLIENT_ID =
  '387633284085-ab7jv3b1utg5p9420d1jn2dbm3jcvjab.apps.googleusercontent.com';

async function verifyGoogleCredentials({ credential, accessToken }) {
  const configuredClientId = process.env.GOOGLE_CLIENT_ID || DEFAULT_GOOGLE_CLIENT_ID;

  if (credential) {
    const { data } = await axios.get(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`,
      { timeout: 10000 }
    );
    const verified = data.email_verified === true || data.email_verified === 'true';
    if (!verified || !data.email) {
      throw new Error('Google email is not verified');
    }
    if (configuredClientId && data.aud !== configuredClientId) {
      throw new Error('Google token audience mismatch');
    }
    return {
      sub: data.sub,
      email: data.email.toLowerCase(),
      fullName: data.name || data.email.split('@')[0],
      picture: data.picture || null
    };
  }

  if (accessToken) {
    if (configuredClientId) {
      const { data: tokenInfo } = await axios.get(
        `https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(accessToken)}`,
        { timeout: 10000 }
      );
      if (tokenInfo.aud !== configuredClientId && tokenInfo.azp !== configuredClientId) {
        throw new Error('Google token client mismatch');
      }
    }

    const { data } = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
      timeout: 10000
    });
    const verified = data.email_verified === true || data.email_verified === 'true';
    if (!verified || !data.email) {
      throw new Error('Google email is not verified');
    }
    return {
      sub: data.sub,
      email: data.email.toLowerCase(),
      fullName: data.name || data.email.split('@')[0],
      picture: data.picture || null
    };
  }

  throw new Error('Google credential or accessToken is required');
}

exports.googleAuth = async (req, res) => {
  try {
    const { credential, accessToken, fullName, role, gradeLevel, password } = req.body;

    if (!credential && !accessToken) {
      return res.status(400).json({ message: 'Google token is required' });
    }

    let googleProfile;
    try {
      googleProfile = await verifyGoogleCredentials({ credential, accessToken });
    } catch (verifyErr) {
      return res.status(401).json({
        message: 'Google authentication failed. Please try again.',
        error: verifyErr.message
      });
    }

    const existingUser = await User.findOne({
      email: new RegExp(`^${escapeRegex(googleProfile.email)}$`, 'i')
    });

    if (existingUser) {
      if (existingUser.lockUntil && existingUser.lockUntil > Date.now()) {
        const minutesLeft = Math.ceil((existingUser.lockUntil - Date.now()) / 60000);
        return res.status(403).json({
          message: `Account is locked. Try again in ${minutesLeft} minute(s).`
        });
      }

      if (!existingUser.isActive) {
        if (existingUser.role === 'student') {
          return res.status(403).json({
            message: 'የተማሪነት ምዝገባዎ በሬጅስትራር እስኪጸድቅ ድረስ በመጠባበቅ ላይ ነው። እባክዎ ትንሽ ይጠብቁ። (Registration pending approval by registrar)'
          });
        }
        return res.status(403).json({ message: 'Account is deactivated' });
      }

      if (!existingUser.googleId) {
        existingUser.googleId = googleProfile.sub;
      }
      existingUser.isEmailVerified = true;
      existingUser.emailVerificationCode = null;
      existingUser.emailVerificationToken = null;
      existingUser.emailVerificationExpire = null;
      existingUser.loginAttempts = 0;
      existingUser.lockUntil = null;
      await existingUser.save();

      const token = jwt.sign(
        { userId: existingUser._id, role: existingUser.role },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      return res.json({
        message: 'Login successful',
        token,
        user: {
          id: existingUser._id,
          name: existingUser.fullName,
          email: existingUser.email,
          role: existingUser.role,
          gradeLevel: existingUser.gradeLevel
        }
      });
    }

    // New user: require role and password to complete registration
    if (!role || !password) {
      return res.json({
        needsRegistration: true,
        googleProfile
      });
    }

    const allowedSelfRoles = ['student', 'parent'];
    if (!allowedSelfRoles.includes(role)) {
      return res.status(role === 'teacher' ? 403 : 400).json({
        message: role === 'teacher'
          ? 'Teacher accounts are created exclusively by school administrators.'
          : `Invalid role. Must be one of: ${allowedSelfRoles.join(', ')}`
      });
    }

    if (role === 'student' && !gradeLevel) {
      return res.status(400).json({ message: 'Grade level is required for students' });
    }

    const passwordErrors = validatePasswordStrength(password);
    if (passwordErrors.length > 0) {
      return res.status(400).json({
        message: passwordErrors.join(', '),
        errors: passwordErrors
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await User.create({
      fullName: (fullName && fullName.trim()) || googleProfile.fullName,
      email: googleProfile.email,
      password: hashedPassword,
      role,
      googleId: googleProfile.sub,
      authProvider: 'google',
      isEmailVerified: true,
      isActive: role === 'student' ? false : true,
      ...(role === 'student' && { gradeLevel })
    });

    if (!newUser.isActive) {
      const loginUrl = `${resolveClientBaseUrl(req)}/login`;
      sendPendingApprovalEmail({
        email: newUser.email,
        fullName: newUser.fullName,
        loginUrl
      }).catch((err) => console.warn('Pending approval email skipped:', err.message));

      return res.status(201).json({
        pendingApproval: true,
        message: 'Account created! Your student registration is pending approval by the registrar.',
        userId: newUser._id
      });
    }

    const token = jwt.sign(
      { userId: newUser._id, role: newUser.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.status(201).json({
      message: 'Account created successfully',
      token,
      user: {
        id: newUser._id,
        name: newUser.fullName,
        email: newUser.email,
        role: newUser.role,
        gradeLevel: newUser.gradeLevel
      }
    });
  } catch (error) {
    console.error('=== googleAuth ERROR ===');
    console.error(error.stack);
    res.status(500).json({
      message: 'Error with Google authentication',
      error: error.message
    });
  }
};

// ==========================================
// GET ALL USERS (Admin)
// GET /api/auth/users
// ==========================================
exports.getAllUsers = async (req, res) => {
  try {
    const { role, isActive } = req.query;

    const filter = {};
    if (role) filter.role = role;
    if (isActive !== undefined) filter.isActive = isActive === 'true';

    const users = await User.find(filter)
      .select('-password')
      .populate('parent', 'fullName email')
      .sort({ createdAt: -1 });

    res.json({
      message: 'Users fetched successfully',
      count: users.length,
      users
    });
  } catch (error) {
    console.error('=== getAllUsers ERROR ===');
    console.error(error.stack);
    res.status(500).json({
      message: 'Error fetching users',
      error: error.message
    });
  }
};

// ==========================================
// GET ONE USER BY ID
// GET /api/auth/users/:id
// ==========================================
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('parent', 'fullName email');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'User found', user });
  } catch (error) {
    console.error('=== getUserById ERROR ===');
    console.error(error.stack);
    res.status(500).json({
      message: 'Error fetching user',
      error: error.message
    });
  }
};

// ==========================================
// UPDATE USER
// PUT /api/auth/users/:id
// ==========================================
exports.updateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const wasInactiveStudent = user.role === 'student' && !user.isActive && req.body.isActive === true;

    const fields = ['fullName', 'email', 'role', 'isActive', 'gradeLevel', 'phone', 'subject'];

    fields.forEach((f) => {
      if (req.body[f] !== undefined) user[f] = req.body[f];
    });

    if (req.body.password) {
      // 👇 አዲስ ፓስወርድ ከሆነ ጥንካሬውን አረጋግጥ
      const passwordErrors = validatePasswordStrength(req.body.password);
      if (passwordErrors.length > 0) {
        return res.status(400).json({
          message: 'Password is not strong enough',
          errors: passwordErrors
        });
      }
      user.password = await bcrypt.hash(req.body.password, 10);
    }

    await user.save();

    if (wasInactiveStudent) {
      const loginUrl = `${resolveClientBaseUrl(req)}/login`;
      sendApprovalEmail({
        email: user.email,
        fullName: user.fullName,
        loginUrl
      }).catch((err) => console.warn('Approval email failed:', err.message));

      Notification.create({
        recipient: user._id,
        sender: req.user._id,
        title: '✅ Registration Approved / ምዝገባዎ ጸድቋል',
        message: 'Your student registration has been approved by the registrar. Welcome to Wachemo University Community Excellency School!',
        type: 'announcement',
        priority: 'high',
        link: '/student'
      }).catch((err) => console.warn('Approval notification failed:', err.message));
    }

    res.json({
      message: 'User updated successfully',
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        gradeLevel: user.gradeLevel
      }
    });
  } catch (error) {
    console.error('=== updateUser ERROR ===');
    console.error(error.stack);
    res.status(500).json({
      message: 'Error updating user',
      error: error.message
    });
  }
};

// ==========================================
// DELETE USER
// DELETE /api/auth/users/:id
// ==========================================
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        message: 'You cannot delete your own account'
      });
    }

    await user.deleteOne();

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('=== deleteUser ERROR ===');
    console.error(error.stack);
    res.status(500).json({
      message: 'Error deleting user',
      error: error.message
    });
  }
};

// ==========================================
// GET CURRENT USER PROFILE
// GET /api/auth/me
// ==========================================
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'Profile fetched', user });
  } catch (error) {
    console.error('=== getMe ERROR ===');
    console.error(error.stack);
    res.status(500).json({
      message: 'Error fetching profile',
      error: error.message
    });
  }
};

// ==========================================
// UPDATE CURRENT USER OWN PROFILE & ACCOUNT
// PUT /api/auth/me
// ==========================================
exports.updateMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const {
      fullName,
      email: rawEmail,
      phone,
      address,
      subject,
      gradeLevel,
      currentPassword,
      newPassword
    } = req.body;

    if (fullName !== undefined) {
      const trimmedName = String(fullName).trim();
      if (!trimmedName) {
        return res.status(400).json({ message: 'Full name cannot be empty' });
      }
      user.fullName = trimmedName;
    }

    if (rawEmail !== undefined) {
      const email = normalizeEmail(rawEmail);
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ message: 'Please enter a valid email address' });
      }

      if (email !== user.email.toLowerCase()) {
        const duplicate = await User.findOne({
          _id: { $ne: user._id },
          email: new RegExp(`^${escapeRegex(email)}$`, 'i')
        });
        if (duplicate) {
          return res.status(400).json({ message: 'Email already in use by another account' });
        }
        user.email = email;
      }
    }

    if (phone !== undefined) user.phone = String(phone).trim();
    if (address !== undefined) user.address = String(address).trim();
    if (subject !== undefined && user.role === 'teacher') {
      user.subject = String(subject).trim();
    }
    if (gradeLevel !== undefined && user.role === 'student') {
      const validGrades = ['KG', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8'];
      if (!validGrades.includes(gradeLevel)) {
        return res.status(400).json({ message: 'Invalid grade level' });
      }
      user.gradeLevel = gradeLevel;
    }

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({
          message: 'Current password is required to set a new password'
        });
      }
      const isMatch = await bcrypt.compare(currentPassword, user.password);
      if (!isMatch) {
        return res.status(400).json({ message: 'Current password is incorrect' });
      }
      const passwordErrors = validatePasswordStrength(newPassword);
      if (passwordErrors.length > 0) {
        return res.status(400).json({
          message: passwordErrors.join(', '),
          errors: passwordErrors
        });
      }
      user.password = await bcrypt.hash(newPassword, 10);
    }

    await user.save();

    res.json({
      message: 'Account updated successfully',
      user: {
        id: user._id,
        name: user.fullName,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        gradeLevel: user.gradeLevel,
        phone: user.phone || '',
        subject: user.subject || '',
        address: user.address || ''
      }
    });
  } catch (error) {
    console.error('=== updateMe ERROR ===');
    console.error(error.stack);
    res.status(500).json({
      message: 'Error updating account',
      error: error.message
    });
  }
};

// ==========================================
// LINK PARENT TO STUDENT (Admin only)
// PUT /api/auth/students/:studentId/parent
// ==========================================
exports.linkParent = async (req, res) => {
  try {
    const { studentId } = req.params;
    const { parentId } = req.body;

    const student = await User.findById(studentId);
    if (!student || student.role !== 'student') {
      return res.status(404).json({ message: 'Student not found' });
    }

    if (!parentId || parentId === 'none' || parentId === 'unlink') {
      student.parent = null;
      await student.save();
      return res.json({
        message: 'Parent unlinked successfully',
        student: {
          id: student._id,
          fullName: student.fullName,
          email: student.email,
          parent: null
        }
      });
    }

    const parent = await User.findById(parentId);
    if (!parent || parent.role !== 'parent') {
      return res.status(404).json({ message: 'Parent not found' });
    }

    student.parent = parentId;
    await student.save();

    res.json({
      message: 'Parent linked to student successfully',
      student: {
        id: student._id,
        fullName: student.fullName,
        email: student.email,
        parent: {
          _id: parent._id,
          fullName: parent.fullName,
          email: parent.email
        }
      }
    });
  } catch (error) {
    console.error('=== linkParent ERROR ===');
    console.error(error.stack);
    res.status(500).json({
      message: 'Error linking parent',
      error: error.message
    });
  }
};

// ==========================================
// GET MY CHILDREN (Parent only)
// GET /api/auth/my-children
// ==========================================
exports.getMyChildren = async (req, res) => {
  try {
    const children = await User.find({
      role: 'student',
      parent: req.user._id
    }).select('-password');

    res.json({
      message: 'Children fetched',
      count: children.length,
      children
    });
  } catch (error) {
    console.error('=== getMyChildren ERROR ===');
    console.error(error.stack);
    res.status(500).json({
      message: 'Error fetching children',
      error: error.message
    });
  }
};

// ==========================================
// CHANGE OWN PASSWORD (Any logged-in user)
// PUT /api/auth/change-password
// ==========================================
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: 'currentPassword and newPassword are required'
      });
    }

    // 👇 አዲሱ ፓስወርድ ጥንካሬውን አረጋግጥ
    const passwordErrors = validatePasswordStrength(newPassword);
    if (passwordErrors.length > 0) {
      return res.status(400).json({
        message: 'Password is not strong enough',
        errors: passwordErrors
      });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({
        message: 'Current password is incorrect'
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.json({
      message: 'Password changed successfully'
    });
  } catch (error) {
    console.error('=== changePassword ERROR ===');
    console.error(error.stack);
    res.status(500).json({
      message: 'Error changing password',
      error: error.message
    });
  }
};

// ==========================================
// FORGOT PASSWORD (Send Email with 6-digit code & reset link)
// POST /api/auth/forgot-password
// ==========================================
exports.forgotPassword = async (req, res) => {
  const email = normalizeEmail(req.body.email);
  try {
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(404).json({ message: 'No user with that email' });
    }

    const resetToken = crypto.randomBytes(20).toString('hex');
    const resetCode = generateSixDigitCode();

    user.resetPasswordToken = hashValue(resetToken);
    user.resetPasswordCode = hashValue(resetCode);
    user.resetPasswordExpire = Date.now() + 15 * 60 * 1000; // 15 minutes

    await user.save();

    const baseUrl = resolveClientBaseUrl(req);
    const resetUrl = `${baseUrl}/reset-password/${resetToken}`;

    await sendPasswordResetEmail({
      email: user.email,
      fullName: user.fullName,
      code: resetCode,
      resetUrl
    });

    res.json({
      message: 'Password reset code and link sent to your email',
      email: user.email
    });
  } catch (error) {
    console.error('=== forgotPassword ERROR ===');
    console.error(error.stack);

    if (email) {
      const user = await findUserByEmail(email);
      if (user) {
        user.resetPasswordToken = null;
        user.resetPasswordCode = null;
        user.resetPasswordExpire = null;
        await user.save();
      }
    }

    res.status(500).json({
      message: 'Email could not be sent',
      error: error.message
    });
  }
};

const applyPasswordReset = async (user, password) => {
  user.password = await bcrypt.hash(password, 10);
  user.resetPasswordToken = null;
  user.resetPasswordCode = null;
  user.resetPasswordExpire = null;
  user.loginAttempts = 0;
  user.lockUntil = null;
  await user.save();
};

// ==========================================
// RESET PASSWORD (Verify Token & Save)
// PUT /api/auth/reset-password/:token
// ==========================================
exports.resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({ message: 'Password is required' });
    }

    // 👇 አዲሱ ፓስወርድ ጥንካሬውን አረጋግጥ
    const passwordErrors = validatePasswordStrength(password);
    if (passwordErrors.length > 0) {
      return res.status(400).json({
        message: 'Password is not strong enough',
        errors: passwordErrors
      });
    }

    const resetPasswordToken = hashValue(token);

    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired token' });
    }

    await applyPasswordReset(user, password);

    res.json({ message: 'Password reset successful. You can now login.' });
  } catch (error) {
    console.error('=== resetPassword ERROR ===');
    console.error(error.stack);
    res.status(500).json({
      message: 'Error resetting password',
      error: error.message
    });
  }
};

// ==========================================
// RESET PASSWORD WITH 6-DIGIT CODE (Web & Mobile APK)
// POST /api/auth/reset-password-code
// ==========================================
exports.resetPasswordWithCode = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const { code, password } = req.body;

    if (!email || !code || !password) {
      return res.status(400).json({ message: 'Email, reset code, and new password are required' });
    }

    const passwordErrors = validatePasswordStrength(password);
    if (passwordErrors.length > 0) {
      return res.status(400).json({
        message: 'Password is not strong enough',
        errors: passwordErrors
      });
    }

    const user = await findUserByEmail(email);
    if (
      !user ||
      user.resetPasswordCode !== hashValue(String(code).trim()) ||
      !user.resetPasswordExpire ||
      user.resetPasswordExpire <= Date.now()
    ) {
      return res.status(400).json({ message: 'Invalid or expired reset code' });
    }

    await applyPasswordReset(user, password);

    res.json({ message: 'Password reset successful. You can now login.' });
  } catch (error) {
    console.error('=== resetPasswordWithCode ERROR ===');
    console.error(error.stack);
    res.status(500).json({
      message: 'Error resetting password',
      error: error.message
    });
  }
};