const nodemailer = require('nodemailer');
const env = require('../config/env');

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  if (!env.smtp.host || !env.smtp.user) {
    return null;
  }
  transporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.port === 465,
    auth: { user: env.smtp.user, pass: env.smtp.pass },
  });
  return transporter;
}

async function sendEmail({ to, subject, html, text }) {
  const transport = getTransporter();
  if (!transport) {
    console.log(`[email:stub] To: ${to} | Subject: ${subject}`);
    return { stub: true };
  }
  return transport.sendMail({ from: env.smtp.from, to, subject, html, text });
}

async function sendVerificationEmail(user, token) {
  const url = `${env.clientUrl}/verify-email?token=${token}`;
  return sendEmail({
    to: user.email,
    subject: 'Verify your ChatFlow email',
    html: `<p>Hi ${user.name},</p><p><a href="${url}">Verify your email</a></p>`,
    text: `Verify your email: ${url}`,
  });
}

async function sendPasswordResetEmail(user, token) {
  const url = `${env.clientUrl}/reset-password?token=${token}`;
  return sendEmail({
    to: user.email,
    subject: 'Reset your ChatFlow password',
    html: `<p>Hi ${user.name},</p><p><a href="${url}">Reset password</a></p>`,
    text: `Reset password: ${url}`,
  });
}

module.exports = { sendEmail, sendVerificationEmail, sendPasswordResetEmail };
