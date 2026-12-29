const nodemailer = require('nodemailer');
const dns = require('dns');
const axios = require('axios');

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
    connectionTimeout: 5000,
    greetingTimeout: 5000,
    socketTimeout: 8000,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

const sendEmail = async ({ to, subject, html }) => {
  const senderEmail = process.env.EMAIL_FROM || process.env.EMAIL_USER || 'abelyesfa5@gmail.com';
  const senderName = 'Wachemo ISCMS';

  // 1. HTTPS Google Apps Script / Webhook Mailer (bypasses Render free-tier SMTP port blocks)
  const webhookUrl = (process.env.EMAIL_WEBHOOK_URL || '').trim().replace(/^['"]|['"]$/g, '');
  if (webhookUrl) {
    const resp = await axios.post(
      webhookUrl,
      {
        secret: process.env.EMAIL_WEBHOOK_SECRET || '',
        to,
        subject,
        html,
        fromName: senderName
      },
      { timeout: 15000 }
    );
    if (resp.data && resp.data.ok === false) {
      throw new Error(resp.data.error || 'Webhook email delivery failed');
    }
    return resp.data;
  }

  // 2. HTTPS Brevo REST API (works over port 443 on Render)
  if (process.env.BREVO_API_KEY) {
    const resp = await axios.post(
      'https://api.brevo.com/v3/smtp/email',
      {
        sender: { name: senderName, email: senderEmail },
        to: [{ email: to }],
        subject,
        htmlContent: html
      },
      {
        headers: {
          'api-key': process.env.BREVO_API_KEY,
          'Content-Type': 'application/json'
        },
        timeout: 15000
      }
    );
    return resp.data;
  }

  // 3. HTTPS Resend REST API (works over port 443 on Render)
  if (process.env.RESEND_API_KEY) {
    const resp = await axios.post(
      'https://api.resend.com/emails',
      {
        from: `${senderName} <${process.env.RESEND_FROM || senderEmail}>`,
        to: [to],
        subject,
        html
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: 15000
      }
    );
    return resp.data;
  }

  // 4. Direct SMTP Fallback (port 465 then 587)
  const mailOptions = {
    from: `"${senderName}" <${process.env.EMAIL_USER}>`,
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

const sendPendingApprovalEmail = async ({ email, fullName, loginUrl }) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px;">
      <h2 style="color: #312e81; margin-top: 0;">Wachemo Community Excellency School</h2>
      <p>Hello <strong>${fullName}</strong>,</p>
      <p>Your email address is verified and your student registration has been received. Your account is currently <strong>pending approval by the School Registrar</strong>.</p>
      <p>You will receive another email as soon as the registrar approves your account, after which you can log in at:</p>
      <p style="text-align: center; margin: 20px 0;">
        <a href="${loginUrl}" style="background: #4f46e5; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 10px; font-weight: bold; display: inline-block;">Open ISCMS Portal</a>
      </p>
      <p style="font-size: 12px; color: #64748b;">Wachemo University Community Excellency School (ISCMS)</p>
    </div>
  `;

  return sendEmail({
    to: email,
    subject: 'ISCMS - Student Registration Pending Registrar Approval',
    html
  });
};

const sendApprovalEmail = async ({ email, fullName, loginUrl }) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px;">
      <h2 style="color: #065f46; margin-top: 0;">Registration Approved!</h2>
      <p>Hello <strong>${fullName}</strong>,</p>
      <p>Good news! Your student account at <strong>Wachemo University Community Excellency School</strong> has been approved by the registrar.</p>
      <p>You can now sign in using your email and password:</p>
      <p style="text-align: center; margin: 20px 0;">
        <a href="${loginUrl}" style="background: #059669; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 10px; font-weight: bold; display: inline-block;">Sign In Now</a>
      </p>
      <p style="font-size: 12px; color: #64748b;">Wachemo University Community Excellency School (ISCMS)</p>
    </div>
  `;

  return sendEmail({
    to: email,
    subject: 'ISCMS - Your Student Account Is Approved',
    html
  });
};

module.exports = {
  sendEmail,
  resolveClientBaseUrl,
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendPendingApprovalEmail,
  sendApprovalEmail
};
