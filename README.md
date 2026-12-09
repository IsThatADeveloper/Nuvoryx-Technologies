# Nuvoryox Technologies

## Deploy the update
Keep your existing Vercel project and custom domain. Extract the archive and replace the repository files at the project root (including the `api` folder and `package.json`), then commit and push to the branch that Vercel deploys. The site uses plain HTML/CSS/JS and a Vercel Node.js function. No framework or build command is necessary; keep the existing static-site settings.

## Enable consultation email delivery
The form posts to `/api/consultation`. The destination defaults to `nuvoryoxtechnologies@gmail.com`; verify the spelling before deploying. You can override it using the `CONSULTATION_TO_EMAIL` environment variable. The contact link shown on the website is set separately in `content.json`.

1. Create a Resend account at https://resend.com/.
2. Go to Domains → Add Domain. A dedicated sending subdomain such as `mail.nuvoryoxtechnologies.ca` is recommended. Add exactly the DNS records shown by Resend at the authoritative DNS provider (GoDaddy if it still manages the DNS, or Vercel if your nameservers point there). Do not delete your existing website records or change existing email receiving records. Wait for Resend verification. You do not need to buy a mailbox for this sender.
3. In Resend → API Keys, create a sending-only key for your verified domain.
4. In your existing Vercel project → Settings → Environment Variables, add these values to Production (and Preview if needed):

| Variable | Value |
| --- | --- |
| RESEND_API_KEY | Your private Resend API key |
| RESEND_FROM_EMAIL | Nuvoryox Technologies <consultations@mail.nuvoryoxtechnologies.ca> (use your verified sending domain) |
| CONSULTATION_TO_EMAIL | nuvoryoxtechnologies@gmail.com |

5. Redeploy the latest production deployment after saving the variables.
6. Submit a test at https://nuvoryoxtechnologies.ca/#contact. Check the business Gmail inbox and spam folder, and use Resend logs and Vercel function logs if delivery fails. The visitor's email is set as Reply-To, so replying in Gmail addresses the visitor.

Do not commit your API key or put it in HTML or content.json. The form will display an error if email delivery is not configured. Local testing used mocked provider responses; no real email was sent.

## Files
- `index.html`: responsive layout, consultation form and direct contact email link
- `content.json`: editable website copy and visible email address
- `logo.svg`: logo and favicon
- `api/consultation.js`: validates and emails consultation requests through Resend
- `package.json`: enables ES modules for the Vercel function

## Before launching major outreach
Add rate limiting and stronger bot protection (e.g. Turnstile); the included honeypot is only basic protection. Review the included privacy notice and implement the documented retention and access practices before publishing. The form sends an email, but does not create CRM records, book calendar slots, or send an automatic visitor confirmation email. Those features require additional integrations.

## Privacy update — review before production deployment
- `privacy.html` is the public privacy notice. The footer and the required consultation consent checkbox link to it. The API rejects submissions without consent and adds the consent version and receipt time to the business inquiry email. Keep `PRIVACY_VERSION` in `api/consultation.js` synchronized with the published notice when it changes.
- The notice describes the actual public website: Vercel, Resend, Google Fonts, Gmail; no AI processing of consultation requests, analytics scripts, upload endpoint, application database or storage bucket. The hero illustration is now labeled as illustrative, not a live system. No testimonials were found in the supplied site files.
- Confirm the notice matches actual business operations before publishing: business email, designated privacy contact, permitted internal AI usage, vendor arrangements and international processing, access restrictions, and how staff respond to privacy requests. The notice is a draft for review, not a legal compliance certification. Obtain advice as appropriate, particularly before processing healthcare or other regulated data.
- Adopt a documented retention schedule, review the inquiry inbox and provider logs regularly, and securely delete or anonymize information once no longer required. Suggested starting point for unconverted inquiries: 12 months after the last relevant contact, unless an ongoing purpose or lawful obligation requires longer. This is a proposed operational choice, not an automatic deletion feature or a statement of a legal retention period. Determine separate client-record and backup schedules, review provider retention controls, and implement the policy in practice. Do not enable indiscriminate indefinite retention.
- No upload system is included. Do not create public client-file buckets. If a portal is added, use private object storage, server-side authorization per client/object, short-lived signed URLs issued only after authorization, least-privilege permissions, file validation/scanning, and a documented retention/deletion process. Test cross-client access and anonymous access before launch. Never put service credentials in browser code. This is a future implementation requirement, not a verified cloud setting.
- Use authentic, authorized testimonials only. Verify the existing experience/team size claims in `index.html` and `content.json` (including 18+ years, 30+ years and 30+ team members); distinguish team members' prior experience from the company's operating history.
- Review Canadian privacy guidance: https://www.priv.gc.ca/en/privacy-topics/privacy-laws-in-canada/the-personal-information-protection-and-electronic-documents-act-pipeda/p_principle/ . If introducing HubSpot, marketing email, analytics, new AI processing or a client portal, update disclosures and consent mechanisms before activating them.

## Dashboard layout update
The illustrative dashboard uses responsive inner sizing, flexible labels and an in-flow status badge below the workflow. It no longer relies on an absolutely positioned overlay.
