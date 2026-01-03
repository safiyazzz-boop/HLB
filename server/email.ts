import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT),
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendNotificationEmail = async (subject: string, text: string, html: string) => {
  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: process.env.ADMIN_EMAIL,
    cc: process.env.SAMANTHA_EMAIL,
    subject,
    text,
    html,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`✅ Email sent: ${subject}`);
  } catch (error) {
    console.error(`❌ Failed to send email: ${subject}`, error);
    throw error;
  }
};

export const sendConfirmationEmail = async (to: string, subject: string, html: string) => {
  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to,
    subject,
    html,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`✅ Confirmation email sent to: ${to}`);
  } catch (error) {
    console.error(`❌ Failed to send confirmation email to: ${to}`, error);
    throw error;
  }
};
