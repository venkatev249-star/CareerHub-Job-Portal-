'use client';

import { DashboardLayout } from '@/components/DashboardLayout';
import { CANDIDATE_SIDEBAR } from '@/components/candidateNav';
import { PasswordSettingsPanel } from '@/components/PasswordSettingsPanel';

export default function CandidateSettingsPage() {
  return (
    <DashboardLayout
      allowedRoles={['CANDIDATE']}
      title="Account Settings"
      subtitle="Manage your account details and password security."
      items={CANDIDATE_SIDEBAR}
    >
      <PasswordSettingsPanel />
    </DashboardLayout>
  );
}
