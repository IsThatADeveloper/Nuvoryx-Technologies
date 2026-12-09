// Vercel serverless endpoint. Requires RESEND_API_KEY and RESEND_FROM_EMAIL in Vercel settings.
const DESTINATION = process.env.CONSULTATION_TO_EMAIL || 'nuvoryoxtechnologies@gmail.com';
const PRIVACY_VERSION = '2026-12-09';
const ALLOWED_FIELDS = new Set(['name', 'company', 'email', 'service', 'message', 'website', 'privacyConsent']);
const ALLOWED_SERVICES = new Set(["Software testing & quality engineering", "IT consulting", "QA strategy & test governance", "Accessibility testing", "Training & QA leadership", "Cybersecurity", "Cloud & infrastructure", "AI & automation", "General IT support", "Not sure yet"]);

export async function POST(request) {
  try {
    if (!request.headers.get('content-type')?.includes('application/json')) {
      return Response.json({ error: 'Expected JSON submission.' }, { status: 415 });
    }
    const raw = await request.text();
    if (raw.length > 6000) return Response.json({ error: 'Request too large.' }, { status: 413 });
    let input;
    try { input = JSON.parse(raw); } catch { return Response.json({ error: 'Invalid submission.' }, { status: 400 }); }
    if (!input || typeof input !== 'object' || Array.isArray(input)) return Response.json({ error: 'Invalid submission.' }, { status: 400 });
    // Hidden field catches basic spam bots without emailing anything.
    if (input.website) return Response.json({ ok: true });
    if (Object.keys(input).some(key => !ALLOWED_FIELDS.has(key)) || Object.values(input).some(value => typeof value !== 'string')) {
      return Response.json({ error: 'Only the consultation form fields are accepted. File uploads are not supported.' }, { status: 400 });
    }
    if (input.privacyConsent !== 'yes') {
      return Response.json({ error: 'Please acknowledge the Privacy Policy and consent to handling your consultation request.' }, { status: 400 });
    }
    const name = String(input.name || '').trim().slice(0, 100);
    const company = String(input.company || '').trim().slice(0, 120);
    const email = String(input.email || '').trim().slice(0, 150);
    const service = String(input.service || 'Not sure yet');
    const message = String(input.message || '').trim().slice(0, 1500);
    if (!name || !company || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !ALLOWED_SERVICES.has(service)) {
      return Response.json({ error: 'Please complete all required fields correctly.' }, { status: 400 });
    }
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.RESEND_FROM_EMAIL;
    if (!apiKey || !from) {
      console.error('Email delivery is not configured.');
      return Response.json({ error: 'Consultation emails are not configured yet. Please try again later.' }, { status: 503 });
    }
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: [DESTINATION],
        reply_to: email,
        subject: `New Nuvoryox consultation — ${company.replace(/[\r\n]/g, ' ')}`,
        text: `Name: ${name}\nCompany: ${company}\nEmail: ${email}\nService: ${service}\n\nBusiness needs:\n${message || 'Not specified'}\n\nPrivacy consent: affirmative (policy version ${PRIVACY_VERSION})\nReceived: ${new Date().toISOString()}`
      })
    });
    if (!response.ok) {
      console.error('Email provider rejected consultation:', response.status);
      return Response.json({ error: 'Could not deliver the request. Please try again later.' }, { status: 502 });
    }
    return Response.json({ ok: true });
  } catch (error) {
    console.error('Consultation submission failed:', error);
    return Response.json({ error: 'Could not process request. Please try again later.' }, { status: 500 });
  }
}
