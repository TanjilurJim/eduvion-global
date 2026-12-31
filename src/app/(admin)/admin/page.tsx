import { AdminOverview } from "@/frontend/modules/admin/admin-overview";
import { AdminShell } from "@/frontend/modules/admin/admin-shell";

export default function Page() {
  return (
    <AdminShell>
      <AdminOverview />
    </AdminShell>
  );
}
