import { LegalPage } from '../legal';
export const metadata = { title: 'Privacy Policy' };
export default function PrivacyPolicy() {
  return (
    <LegalPage title={metadata.title}>
      <p>
        This policy explains how Shefin Dashboard handles information when you visit the site,
        create an account or use your dashboard.
      </p>
      <h2>Account and workspace information</h2>
      <p>
        We use your name and email address to create your account and identify you when you sign in.
        We store a salted password hash. The dashboard stores records you add, such as products,
        team details and tasks, so you can return to them later.
      </p>
      <h2>Cookies and preferences</h2>
      <p>
        A session cookie keeps you signed in for up to seven days. Signing out ends that session. We
        use a separate cookie and browser storage to remember preferences such as your theme.
        Clearing site data removes local preferences and may sign you out.
      </p>
      <h2>Service providers and security</h2>
      <p>
        Hosting and database providers process requests and store data to operate the service. We
        use request information such as IP addresses to limit repeated attempts. Mailtrap processes
        your email address and message when you request a sign-up code or password reset. Sign-up
        codes expire after 10 minutes. Reset links expire after 15 minutes.
      </p>
      <h2>Retention and your choices</h2>
      <p>
        Account and workspace records remain stored until removed. You can edit your profile and
        manage records in the dashboard. For access, correction or deletion requests, contact the
        administrator who provides your dashboard. Never include a password or reset link in a
        request.
      </p>
      <h2>External links</h2>
      <p>
        External sites such as GitHub apply their own privacy policies when you follow their links.
      </p>
    </LegalPage>
  );
}
