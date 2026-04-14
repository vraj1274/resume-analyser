const nodemailer = require('nodemailer');

const OTP_HTML = (otp, name) => `
  <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px; background: #f9fafb; border-radius: 12px;">
    <div style="text-align: center; margin-bottom: 24px;">
      <h1 style="color: #1e40af; font-size: 24px; margin: 0;">Resume Analyzer</h1>
      <p style="color: #6b7280; margin-top: 4px;">Email Verification</p>
    </div>
    <div style="background: white; border-radius: 8px; padding: 24px; border: 1px solid #e5e7eb;">
      <p style="color: #374151; margin-top: 0;">Hi ${name || 'there'},</p>
      <p style="color: #374151;">Use the OTP below to verify your email and complete signup. It expires in <strong>10 minutes</strong>.</p>
      <div style="text-align: center; margin: 28px 0;">
        <span style="font-size: 42px; font-weight: 700; letter-spacing: 14px; color: #1e40af; background: #eff6ff; padding: 16px 28px; border-radius: 10px; display: inline-block; border: 2px solid #bfdbfe;">${otp}</span>
      </div>
      <p style="color: #6b7280; font-size: 13px; margin-bottom: 0;">If you didn't request this, you can safely ignore this email.</p>
    </div>
  </div>
`;

const sendOTP = async (toEmail, otp, name = '') => {
  const gmailUser = process.env.EMAIL_USER;
  // Strip spaces from app password (Google sometimes shows it with spaces)
  const gmailPass = (process.env.EMAIL_PASS || '').replace(/\s/g, '');

  if (!gmailUser || !gmailPass) {
    throw new Error('EMAIL_USER and EMAIL_PASS must be set in backend/.env');
  }

  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: { user: gmailUser, pass: gmailPass },
    tls: { rejectUnauthorized: false },
  });

  const info = await transporter.sendMail({
    from: `"Resume Analyzer" <${gmailUser}>`,
    to: toEmail,
    subject: 'Your OTP Verification Code — Resume Analyzer',
    html: OTP_HTML(otp, name),
  });

  console.log(`✅ OTP email sent to ${toEmail} | ${info.messageId}`);
  return { messageId: info.messageId };
};

module.exports = { sendOTP };
