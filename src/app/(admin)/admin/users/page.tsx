import { AdminShell } from "@/frontend/modules/admin/admin-shell";
import { UsersManager } from "@/frontend/modules/admin/users-manager";

export default function Page() {
  return (
    <AdminShell>
      <UsersManager />
    </AdminShell>
  );
}
