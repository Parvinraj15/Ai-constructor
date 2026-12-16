import nodemailer from 'nodemailer';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PLACEHOLDER_VALUES = new Set([
  '',
  'your-email@example.com',
  'your-app-password',
  'admin@example.com',
]);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ sent: false, error: 'Method not allowed.' });
  }

  const data = req.body && typeof req.body === 'object' ? req.body : {};

  if (String(data.honeypot || '').trim()) {
    return res.status(400).json({ sent: false, error: 'Spam protection triggered.' });
  }

  const name = String(data.name || '').trim();
  const email = String(data.email || '').trim();
  const phone = String(data.phone || '').trim();
  const subject = String(data.subject || '').trim();
  const messageText = String(data.message || '').trim();

  const errors = {};
  if (name.length < 2) {
    errors.name = 'Type correctly: Enter your full name (at least 2 characters).';
  }
  if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Type correctly: Enter a valid email address like name@builders.com.';
  }
  if (subject.length < 4) {
    errors.subject = 'Type correctly: Enter a clear subject (at least 4 characters).';
  }
  if (messageText.length < 15) {
    errors.message = 'Type correctly: Write at least 15 characters in your message.';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      sent: false,
      error: Object.values(errors)[0],
      errors,
    });
  }

  const mailServer = String(process.env.MAIL_SERVER || 'smtp.gmail.com').trim();
  const mailPort = Number(process.env.MAIL_PORT || 587);
  const useSsl = String(process.env.MAIL_USE_SSL || 'False').toLowerCase() === 'true';
  const mailUser = String(process.env.MAIL_USERNAME || '').trim();
  let mailPassword = String(process.env.MAIL_PASSWORD || '').trim();
  if (mailServer.toLowerCase().includes('gmail') && !PLACEHOLDER_VALUES.has(mailPassword)) {
    mailPassword = mailPassword.replace(/\s+/g, '');
  }

  if (!mailServer || PLACEHOLDER_VALUES.has(mailUser) || PLACEHOLDER_VALUES.has(mailPassword)) {
    return res.status(503).json({
      sent: false,
      error:
        'SMTP email credentials (MAIL_SERVER, MAIL_USERNAME, MAIL_PASSWORD) are not configured yet. Configure real credentials or dispatch via WhatsApp.',
    });
  }

  const rawSender = String(process.env.MAIL_DEFAULT_SENDER || '').trim();
  const sender = PLACEHOLDER_VALUES.has(rawSender) ? mailUser : rawSender;
  const rawReceiver = String(process.env.CONTACT_RECEIVER_EMAIL || '').trim();
  const receiver = PLACEHOLDER_VALUES.has(rawReceiver) ? mailUser : rawReceiver;

  try {
    const transporter = nodemailer.createTransport({
      host: mailServer,
      port: mailPort,
      secure: useSsl,
      auth: {
        user: mailUser,
        pass: mailPassword,
      },
    });

    await transporter.sendMail({
      from: sender,
      to: receiver,
      replyTo: email,
      subject: `[Vivega Builders Enquiry] ${subject}`,
      text: [
        `Name: ${name}`,
        `Email: ${email}`,
        `Phone / WhatsApp: ${phone || 'Not provided'}`,
        `Subject: ${subject}`,
        '',
        'Message:',
        messageText,
      ].join('\n'),
    });

    if (String(process.env.SEND_CONTACT_CONFIRMATION || 'True').toLowerCase() === 'true') {
      await transporter.sendMail({
        from: sender,
        to: email,
        subject: 'Vivega Builders — We Received Your Construction Enquiry',
        text: [
          `Hello ${name},`,
          '',
          'Thank you for contacting Vivega Builders. We received your project enquiry:',
          `Subject: ${subject}`,
          '',
          'Best regards,',
          'Vivega Builders Team',
        ].join('\n'),
      });
    }

    return res.status(200).json({
      sent: true,
      message: 'Your enquiry email was sent successfully via configured SMTP.',
    });
  } catch (err) {
    return res.status(502).json({
      sent: false,
      error: `Failed to deliver email via SMTP: ${err?.message || 'Unknown error'}`,
    });
  }
}
