import { AdminGate } from '@/components/AdminGate';
import { ContentManager } from '@/components/ContentManager';

export default function AdminContentPage() {
  return (
    <AdminGate>
      <ContentManager />
    </AdminGate>
  );
}
