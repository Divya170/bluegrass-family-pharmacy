import { AdminGate } from '@/components/AdminGate';
import { SettingsEditor } from '@/components/SettingsEditor';

export default function AdminSettingsPage() {
  return (
    <AdminGate>
      <SettingsEditor />
    </AdminGate>
  );
}
