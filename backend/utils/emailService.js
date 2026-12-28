const nodemailer = require('nodemailer');
const dns = require('dns');

if (typeof dns.setDefaultResultOrder === 'function') {
  dns.setDefaultResultOrder('ipv4first');
}

const createTransporter = (port = 465) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw new Error('Email service is not configured (EMAIL_USER / EMAIL_PASS missing)');
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port,
    secure: port === 465,
    family: 4,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

const sendEmail = async ({ to, subject, html }) => {
  const mailOptions = {
    from: `"Wachemo ISCMS" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html
  };

  try {
    const transporter465 = createTransporter(465);
    return await transporter465.sendMail(mailOptions);
  } catch (err465) {
    console.warn('SMTP port 465 failed, retrying port 587:', err465.message);
    const transporter587 = createTransporter(587);
    return await transporter587.sendMail(mailOptions);
  }
};

const resolveClientBaseUrl = (req) => {
  const origin = req?.headers?.origin || '';
  // Use web browser origin when present, ignore capacitor/localhost mobile origins
  if (
    origin &&
    /^https?:\/\//.test(origin) &&
    !origin.startsWith('https://localhost') &&
    !origin.startsWith('capacitor://')
  ) {
    return origin;
  }
  if (process.env.CLIENT_URL && !process.env.CLIENT_URL.includes('localhost')) {
    return process.env.CLIENT_URL;
  }
  return origin || process.env.CLIENT_URL || 'https://iscms-project.vercel.app';
};

const sendVerificationEmail = async ({ email, fullName, code, verifyUrl }) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px;">
      <h2 style="color: #312e81; margin-top: 0;">Wachemo Community Excellency School</h2>
      <p>Hello <strong>${fullName}</strong>,</p>
      <p>Thank you for registering on the ISCMS platform. Please verify your email address using the 6-digit verification code below:</p>
      <div style="background: #eef2ff; border: 1px solid #c7d2fe; border-radius: 12px; padding: 16px; text-align: center; margin: 20px 0;">
        <span style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #3730a3;">${code}</span>
      </div>
      <p>Or click the button below to verify directly:</p>
      <p style="text-align: center; margin: 20px 0;">
        <a href="${verifyUrl}" style="background: #4f46e5; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 10px; font-weight: bold; display: inline-block;">Verify Email</a>
      </p>
      <p style="font-size: 12px; color: #64748b;">This code expires in 30 minutes. If you did not create an account, you can safely ignore this email.</p>
    </div>
  `;

  return sendEmail({
    to: email,
    subject: 'ISCMS - Email Verification Code',
    html
  });
};

const sendPasswordResetEmail = async ({ email, fullName, code, resetUrl }) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px;">
      <h2 style="color: #312e81; margin-top: 0;">Password Reset Request</h2>
      <p>Hello <strong>${fullName || 'User'}</strong>,</p>
      <p>You requested a password reset for your ISCMS account. Enter this 6-digit reset code in the app or website:</p>
      <div style="background: #eef2ff; border: 1px solid #c7d2fe; border-radius: 12px; padding: 16px; text-align: center; margin: 20px 0;">
        <span style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #3730a3;">${code}</span>
      </div>
      <p>Or click the link below to reset your password:</p>
      <p style="text-align: center; margin: 20px 0;">
        <a href="${resetUrl}" clicktracking="off" style="background: #4f46e5; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 10px; font-weight: bold; display: inline-block;">Reset Password</a>
      </p>
      <p style="font-size: 12px; color: #64748b;">This code and link expire in 15 minutes. If you did not request this, please ignore this email.</p>
    </div>
  `;

  return sendEmail({
    to: email,
    subject: 'ISCMS - Password Reset Request',
    html
  });
};

module.exports = {
  sendEmail,
  resolveClientBaseUrl,
  sendVerificationEmail,
  sendPasswordResetEmail
};
