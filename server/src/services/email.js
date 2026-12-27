const ready = () => Boolean(process.env.RESEND_API_KEY && process.env.MAIL_FROM);
export async function sendAccountEmail(to, subject, text) {
  if (!ready()) throw Object.assign(new Error('Email delivery is not configured. Set RESEND_API_KEY and MAIL_FROM.'), { status: 503 });
  const response = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: process.env.MAIL_FROM, to, subject, text }) });
  if (!response.ok) throw Object.assign(new Error('Email could not be sent. Check the email provider configuration.'), { status: 503 });
}
