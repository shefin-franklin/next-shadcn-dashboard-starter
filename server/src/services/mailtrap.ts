import { z } from 'zod';

const sender = z.email();
export function mailtrapConfig({
  MAILTRAP_API_TOKEN,
  MAIL_FROM,
  MAILTRAP_INBOX_ID,
  APP_ORIGIN,
  NODE_ENV
}: NodeJS.ProcessEnv) {
  const token = MAILTRAP_API_TOKEN?.trim().replace(/^Bearer\s+/i, '');
  const raw = MAIL_FROM?.trim();
  const from = raw?.match(/^[^<>\r\n]*<([^<>]+)>$/)?.[1]?.trim() ?? raw;
  const inbox = MAILTRAP_INBOX_ID?.trim();
  const origin =
    APP_ORIGIN?.trim() || (NODE_ENV === 'production' ? undefined : 'http://localhost:3000');
  if (
    !token ||
    !from ||
    !sender.safeParse(from).success ||
    !origin ||
    !URL.canParse(origin) ||
    new URL(origin).origin !== origin ||
    !/^https?:\/\//.test(origin)
  )
    return null;
  if (inbox && !/^\d+$/.test(inbox)) throw Error('MAILTRAP_INBOX_ID must be numeric');
  return {
    token,
    sandbox: !!inbox,
    from,
    origin,
    url: inbox
      ? 'https://sandbox.api.mailtrap.io/api/send/' + inbox
      : 'https://send.api.mailtrap.io/api/send'
  };
}

function emailFrame({
  title,
  preview,
  intro,
  action,
  detail,
  footer
}: Record<'title' | 'preview' | 'intro' | 'action' | 'detail' | 'footer', string>) {
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark"><title>${title}</title>
</head>
<body style="margin:0;background:#141414;color:#f7f6f1;font-family:Arial,Helvetica,sans-serif">
<div style="display:none;max-height:0;overflow:hidden">${preview}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#141414">
<tr><td align="center" style="padding:32px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;table-layout:fixed">
<tr><td bgcolor="#202120" style="border:1px solid #373936;border-radius:20px;padding:32px 7%">
<table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td width="36" height="36" align="center" bgcolor="#bcf5d0" style="color:#122b20;border-radius:10px;font-size:22px;font-weight:bold">⌘</td>
<td style="padding-left:10px;color:#f7f6f1;font-size:17px;font-weight:bold;letter-spacing:-.5px">Shefin Dashboard</td>
</tr></table>
<h1 style="font-size:27px;line-height:34px;letter-spacing:-.9px;margin:32px 0 10px;color:#f7f6f1">${title}</h1>
<p style="margin:0 0 24px;color:#c7cbc5;font-size:16px;line-height:24px">${intro}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed"><tr>
<td align="center" bgcolor="#bcf5d0" style="border-radius:12px;color:#122b20">${action}</td>
</tr></table>
<div style="margin-top:18px;color:#c7cbc5;font-size:14px;line-height:22px">${detail}</div>
<div style="margin-top:26px;border-top:1px solid #40423f;padding-top:20px;color:#aeb4ac;font-size:13px;line-height:20px">${footer}</div>
</td></tr></table></td></tr></table></body></html>`;
}

export function verificationMessage(code: string) {
  const subject = 'Verify your Shefin Dashboard email';
  const warning = 'Never share this code. If you didn’t request it, you can ignore this email.';
  return {
    subject,
    text:
      subject +
      '\n\nYour verification code is ' +
      code +
      '. It expires in 10 minutes.\n\n' +
      warning,
    html: emailFrame({
      title: 'Verify your email',
      preview: 'Your one-time sign-up code expires in 10 minutes.',
      intro: 'Enter this code on the sign-up screen to finish creating your account.',
      action: `<div dir="ltr" style="padding:20px 0 20px 6px;font:bold 34px/42px 'Courier New',monospace;letter-spacing:6px">${code}</div>`,
      detail:
        'This code works once and expires in <strong>10 minutes</strong>. If you requested another code, use the latest one.',
      footer: warning
    })
  };
}

export function resetMessage(origin: string, code: string) {
  const link = new URL('/auth/reset', origin);
  link.hash = code;
  const url = link.href;
  const subject = 'Reset your Shefin Dashboard password';
  return {
    subject,
    text: [
      subject,
      'Use this link within 15 minutes to choose a new password:',
      url,
      'The link works once. Resetting your password signs you out on every device.',
      'If you didn’t request a password reset, you can ignore this email.'
    ].join('\n\n'),
    html: emailFrame({
      title: 'Reset your password',
      preview: 'Your one-time password reset link expires in 15 minutes.',
      intro:
        'Choose a new password for your Shefin Dashboard account. This will sign you out on every device.',
      action: `<a href="${url}" style="display:block;padding:17px 8px;color:#122b20;font-size:16px;font-weight:bold;text-decoration:none">Reset password &nbsp;→</a>`,
      detail: `This link works once and expires in <strong>15 minutes</strong>.
      <p style="margin:18px 0 4px">If the button doesn’t work, copy this link into your browser.</p>
      <a href="${url}" style="word-break:break-all;overflow-wrap:anywhere;color:#bcf5d0;font-size:13px">${url}</a>`,
      footer: 'Didn’t request a reset? Ignore this email. Your password will stay the same.'
    })
  };
}

export async function sendReset(
  config: NonNullable<ReturnType<typeof mailtrapConfig>>,
  email: string,
  code: string,
  send = fetch
) {
  await sendMessage(config, email, 'Password recovery', resetMessage(config.origin, code), send);
}

export async function sendVerification(
  config: NonNullable<ReturnType<typeof mailtrapConfig>>,
  email: string,
  code: string
) {
  await sendMessage(config, email, 'Email verification', verificationMessage(code));
}

async function sendMessage(
  config: NonNullable<ReturnType<typeof mailtrapConfig>>,
  email: string,
  category: string,
  message: ReturnType<typeof resetMessage>,
  send = fetch
) {
  const payload = JSON.stringify({
    from: { email: config.from, name: 'Shefin Dashboard' },
    to: [{ email }],
    category,
    ...message
  });
  for (let attempt = 0; attempt < 2; attempt++) {
    const response = await send(config.url, {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(10000),
      headers: { Authorization: 'Bearer ' + config.token, 'Content-Type': 'application/json' },
      body: payload
    });
    // Retry explicit upstream outages once, keeping the same OTP.
    if (attempt === 0 && [502, 503, 504].includes(response.status)) {
      await response.body?.cancel();
      await new Promise((resolve) => setTimeout(resolve, 500));
      continue;
    }
    if (!response.ok || (await response.json()).success !== true)
      throw new MailDeliveryError(response.status);
    return;
  }
}

export class MailDeliveryError extends Error {
  status: number;
  constructor(status: number) {
    super('Mailtrap rejected message');
    this.status = status;
  }
}
