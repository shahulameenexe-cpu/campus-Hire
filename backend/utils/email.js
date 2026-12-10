const nodemailer = require('nodemailer');

// Simulated notifications: Ethereal catches the message and gives a preview link.
// Nothing is ever delivered to a real inbox.
let transporterPromise;

function getTransporter() {
  if (!transporterPromise) {
    transporterPromise = nodemailer.createTestAccount().then((acct) =>
      nodemailer.createTransport({
        host: acct.smtp.host,
        port: acct.smtp.port,
        secure: acct.smtp.secure,
        auth: { user: acct.user, pass: acct.pass },
      })
    );
  }
  return transporterPromise;
}

async function sendMatchNotification(user, matches) {
  try {
    const transporter = await getTransporter();
    const lines = matches.slice(0, 5).map((m) => `- ${m.job.title} at ${m.job.company} (${m.score}% match)`);
    const info = await transporter.sendMail({
      from: '"CampusHire" <no-reply@campushire.test>',
      to: user.email,
      subject: `${matches.length} openings match your profile`,
      text: `Hi ${user.name},\n\nThese openings match your skills:\n${lines.join('\n')}\n\nOpen CampusHire to see the details.`,
    });
    return nodemailer.getTestMessageUrl(info) || null;
  } catch (err) {
    console.warn('Simulated email skipped:', err.message); // e.g. no internet
    return null;
  }
}

module.exports = { sendMatchNotification };
