const nodemailer = require('nodemailer');

const createTransporter = async () => {
  if (process.env.NODE_ENV === 'production' && process.env.EMAIL_USER) {
    return nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }

  // Create Ethereal test account for development
  const testAccount = await nodemailer.createTestAccount();
  return nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass,
    },
  });
};

const sendEmail = async ({ to, subject, html }) => {
  try {
    const transporter = await createTransporter();
    const info = await transporter.sendMail({
      from: '"CineFlix AI" <noreply@cineflix.ai>',
      to,
      subject,
      html,
    });

    if (process.env.NODE_ENV !== 'production') {
      console.log('📧 Preview URL:', nodemailer.getTestMessageUrl(info));
    }

    return info;
  } catch (error) {
    console.error('❌ Email send error:', error.message);
    // Don't throw — email failure shouldn't break auth flow
  }
};

const emailTemplates = {
  verification: (name, token) => ({
    subject: 'Verify your CineFlix AI account',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #141414; color: #ffffff; padding: 40px; border-radius: 8px;">
        <h1 style="color: #E50914; text-align: center;">CineFlix AI</h1>
        <h2 style="text-align: center;">Welcome, ${name}!</h2>
        <p style="text-align: center; color: #b3b3b3;">Please verify your email address to get started.</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${process.env.CLIENT_URL}/verify-email/${token}" 
             style="background: #E50914; color: white; padding: 14px 28px; text-decoration: none; border-radius: 4px; font-weight: bold; display: inline-block;">
            Verify Email
          </a>
        </div>
        <p style="text-align: center; color: #666; font-size: 12px;">This link expires in 24 hours.</p>
      </div>
    `,
  }),

  passwordReset: (name, token) => ({
    subject: 'Reset your CineFlix AI password',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #141414; color: #ffffff; padding: 40px; border-radius: 8px;">
        <h1 style="color: #E50914; text-align: center;">CineFlix AI</h1>
        <h2 style="text-align: center;">Password Reset</h2>
        <p style="text-align: center; color: #b3b3b3;">Hi ${name}, we received a password reset request.</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${process.env.CLIENT_URL}/reset-password/${token}" 
             style="background: #E50914; color: white; padding: 14px 28px; text-decoration: none; border-radius: 4px; font-weight: bold; display: inline-block;">
            Reset Password
          </a>
        </div>
        <p style="text-align: center; color: #666; font-size: 12px;">This link expires in 1 hour. If you didn't request this, please ignore this email.</p>
      </div>
    `,
  }),
};

module.exports = { sendEmail, emailTemplates };
