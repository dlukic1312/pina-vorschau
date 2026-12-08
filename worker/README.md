# PINA contact form

This Worker receives the existing PINA form, checks a Turnstile token for the
preview hostname and sends the inquiry and its attachments to
`info@alupina.com` via Resend. The site's preview can run without the Worker.
In that case the form prepares an email draft or downloads an EML with attachments.
The `test-upita=1` mode always shows a local receipt.

## Deploy and activate

1. Create a Turnstile widget for `dlukic1312.github.io`. Use a Resend sending
   key and a sender that is authorized to deliver to `info@alupina.com`.
2. From this directory, set the three Worker secrets with Wrangler using
   `wrangler secret put TURNSTILE_SECRET`, `wrangler secret put RESEND_API_KEY`
   and `wrangler secret put MAIL_FROM`. Deploy with `wrangler deploy`.
3. In `kontakt/index.html`, set `data-endpoint` on `#contact-form` to the
   deployed Worker's HTTPS URL ending in `/anfrage`. Set
   `data-turnstile-site-key` to the widget's public site key. Permit the
   Worker origin in `connect-src` and `https://challenges.cloudflare.com`
   in `script-src`, `frame-src` and `connect-src` in the same page's CSP.
   Update the site's privacy information for the activated processing.
4. Send a labelled test inquiry with a PDF and both photos. Confirm that the
   mailbox received the message, configuration and three attachments.

Keep provider keys out of GitHub Pages. The form only validates PDF signatures
and size, so treat attachments as untrusted when opening them.
