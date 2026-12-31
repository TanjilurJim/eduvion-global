import { AdminShell } from "@/frontend/modules/admin/admin-shell";
import { RolesManager } from "@/frontend/modules/admin/roles-manager";

export default function Page() {
  return (
    <AdminShell>
      <RolesManager />
    </AdminShell>
  );
}
