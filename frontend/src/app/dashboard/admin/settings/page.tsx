'use client';

import { DashboardLayout } from '@/components/DashboardLayout';
import { ADMIN_SIDEBAR } from '@/components/adminNav';
import { PasswordSettingsPanel } from '@/components/PasswordSettingsPanel';

export default function AdminSettingsPage() {
  return (
    <DashboardLayout
      allowedRoles={['ADMIN']}
      title="Admin Settings"
      subtitle="Manage administrator account security."
      items={ADMIN_SIDEBAR}
    >
      <PasswordSettingsPanel />
    </DashboardLayout>
  );
}
