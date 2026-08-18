import { AdminGate } from '@/components/AdminGate';
import { RequestManager } from '@/components/RequestManager';

export default function AdminRequestsPage({
  searchParams,
}: {
  searchParams: { status?: string };
}) {
  return (
    <AdminGate>
      <RequestManager initialStatus={searchParams.status ?? 'all'} />
    </AdminGate>
  );
}
