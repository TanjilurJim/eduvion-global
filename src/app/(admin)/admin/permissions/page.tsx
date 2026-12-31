import { AdminShell } from "@/frontend/modules/admin/admin-shell";
import { PermissionsManager } from "@/frontend/modules/admin/permissions-manager";

export default function Page() {
  return (
    <AdminShell>
      <PermissionsManager />
    </AdminShell>
  );
}
