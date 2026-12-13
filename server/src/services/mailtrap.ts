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
    html: `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark"><title>${subject}</title>
</head>
<body style="margin:0;background:#141414;color:#e8e4dc;font-family:Arial,Helvetica,sans-serif">
<div style="display:none;max-height:0;overflow:hidden">Your one-time reset link expires in 15 minutes.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#141414">
<tr><td align="center" style="padding:44px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;table-layout:fixed">
<tr><td align="center" style="padding-bottom:26px;font-size:18px;font-weight:bold;letter-spacing:-.5px;color:#e8e4dc">
<span style="display:inline-block;background:#d2cfc3;color:#222222;border-radius:8px;line-height:36px;width:36px;font-size:21px;vertical-align:middle">⌘</span>&nbsp; Shefin Dashboard
</td></tr>
<tr><td bgcolor="#1d1d1d" align="center" style="padding:38px 7%;border:1px solid #313131;border-radius:20px">
<h1 style="font-size:28px;line-height:34px;letter-spacing:-1px;margin:0 0 14px;color:#e8e4dc">Reset your password</h1>
<p style="margin:0 0 26px;color:#b5afa8;font-size:16px;line-height:25px">Use the button below to choose a new password for your dashboard account.</p>
<table role="presentation" cellpadding="0" cellspacing="0" width="100%"><tr><td align="center" bgcolor="#d2cfc3" style="border-radius:8px;mso-padding-alt:15px">
<a href="${url}" style="display:block;padding:15px 8px;color:#222222;font-weight:bold;font-size:15px;text-decoration:none">Reset password &nbsp;→</a>
</td></tr></table>
<p style="margin:20px 0 24px;color:#b5afa8;font-size:14px;line-height:22px">This link works once and expires in <strong style="color:#e8e4dc">15 minutes</strong>. Changing your password signs you out on every device.</p>
<div style="border-top:1px solid #363636;padding-top:20px;text-align:left;font-size:13px;line-height:20px;color:#b5afa8">If the button doesn’t work, copy this link into your browser:
<p style="margin:8px 0 0;word-break:break-all;overflow-wrap:anywhere"><a href="${url}" style="color:#d2cfc3">${url}</a></p></div>
</td></tr>
<tr><td align="center" style="padding:22px 14px;color:#a19b94;font-size:13px;line-height:21px">Didn’t request a password reset? You can ignore this email.<br>Your password will stay the same.</td></tr>
</table></td></tr></table></body></html>`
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
  const subject = 'Verify your Shefin Dashboard email';
  const warning =
    'This code expires in 10 minutes. Never share it. If you didn’t request this, ignore this email.';
  await sendMessage(config, email, 'Email verification', {
    subject,
    text: subject + '\n\nYour verification code is ' + code + '.\n\n' + warning,
    html: `<div style="background:#141414;color:#e8e4dc;padding:36px;text-align:center;font-family:Arial,sans-serif">
      <h1 style="font-size:22px">${subject}</h1>
      <p>Enter this code to finish creating your account.</p>
      <strong style="display:inline-block;background:#292929;padding:16px 24px;border-radius:12px;font-size:32px;letter-spacing:6px">${code}</strong>
      <p style="color:#b5afa8">${warning}</p></div>`
  });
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
