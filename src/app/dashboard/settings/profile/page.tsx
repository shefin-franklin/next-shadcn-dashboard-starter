import { backend } from '@/lib/backend';
import { defaultProfile, profileSchema } from '@/features/settings/utils/settings-data';
import { ProfileSettings } from '@/features/settings/components/profile-settings';

export const metadata = {
  title: 'Dashboard: Profile settings'
};

export default async function Page() {
  const parsed = profileSchema.safeParse(await backend('/state/profile'));
  const values = parsed.success ? parsed.data : defaultProfile;
  const me = await backend<{ name: string; email: string }>('/auth/me');
  const initial = {
    ...(parsed.success ? values : { name: me.name, bio: '', website: '', username: 'member' }),
    email: me.email
  };
  return <ProfileSettings initial={initial} />;
}
