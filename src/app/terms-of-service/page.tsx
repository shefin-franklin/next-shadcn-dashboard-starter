import Link from 'next/link';
import { LegalPage } from '../legal';
export const metadata = { title: 'Terms of Service' };
export default function Terms() {
  return (
    <LegalPage title={metadata.title}>
      <p>
        These terms apply when you create an account, sign in or use this hosted version of Shadcn
        Dashboard. Please read the <Link href='/privacy-policy'>Privacy Policy</Link> before you
        continue.
      </p>
      <h2>Your account</h2>
      <p>
        Use an email address you control. Keep your password and reset links private, sign out on
        shared devices and report unexpected account activity to your dashboard administrator.
      </p>
      <h2>Acceptable use</h2>
      <p>
        Only access accounts and records you have permission to use. Do not bypass access controls,
        disrupt the service, send spam or upload unlawful material.
      </p>
      <h2>Your data</h2>
      <p>
        You retain your rights to the content you submit. You give us permission to store, process
        and display that content to provide the dashboard. Make sure you have permission to enter
        other people’s information.
      </p>
      <h2>Availability and sample data</h2>
      <p>
        Features may change or be unavailable during maintenance. Keep independent copies of
        important records. The overview charts use sample data and do not represent your business
        results.
      </p>
      <h2>Access and support</h2>
      <p>
        Access may be restricted to prevent abuse or protect other users. You can stop using the
        service at any time. Contact your dashboard administrator for account closure or questions
        about these terms.
      </p>
    </LegalPage>
  );
}
