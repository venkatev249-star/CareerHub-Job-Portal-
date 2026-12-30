'use client';

import { DashboardLayout } from '@/components/DashboardLayout';
import { RECRUITER_SIDEBAR } from '@/components/recruiterNav';
import { PasswordSettingsPanel } from '@/components/PasswordSettingsPanel';

export default function RecruiterSettingsPage() {
  return (
    <DashboardLayout
      allowedRoles={['RECRUITER', 'ADMIN']}
      title="Account Settings"
      subtitle="Manage your recruiter credentials and security."
      items={RECRUITER_SIDEBAR}
    >
      <PasswordSettingsPanel />
    </DashboardLayout>
  );
}
