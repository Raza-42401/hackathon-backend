// utils/sendEmail.js
const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: true, // Gmail ke liye true (port 465)
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    // Professional HTML template
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; line-height:1.6; color:#333;">
        <h2 style="color:#2E86C1;">ALiRazaDev - Password Reset</h2>
        <p>Hello <strong>${options.name || 'User'}</strong>,</p>
        <p>We received a request to reset your password for your <strong>AliRazaDev</strong> account.</p>
        <p style="margin:20px 0;">
          <a href="${options.resetUrl}" 
             style="background-color:#2E86C1; color:#fff; padding:10px 20px; text-decoration:none; border-radius:5px;">
             Reset Your Password
          </a>
        </p>
        <p>If you did not request this, please ignore this email.</p>
        <hr>
        <p style="font-size:12px; color:#888;">Thank you,<br>AliRazaDev Team<br>Developed by Ali Raza</p>
      </div>
    `;

    const mailOptions = {
      from: `"AliRazaDev </" <${process.env.EMAIL_FROM}>`,
      to: options.to,
      subject: options.subject,
      text: options.text || `Hello ${options.name || 'User'}, use this link to reset your password: ${options.resetUrl}`,
      html: options.html || htmlContent,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent:', info.response);
  } catch (error) {
    console.error('❌ Email sending failed:', error);
    throw new Error('Email not sent');
  }
};

module.exports = sendEmail;
