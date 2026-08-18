import { AdminGate } from '@/components/AdminGate';
import { AdminOverview } from '@/components/AdminOverview';

export default function AdminHomePage() {
  return (
    <AdminGate>
      <AdminOverview />
    </AdminGate>
  );
}
