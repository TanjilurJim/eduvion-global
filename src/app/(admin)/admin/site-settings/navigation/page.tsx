import { AdminShell } from "@/frontend/modules/admin/admin-shell";
import { NavigationManager } from "@/frontend/modules/admin/cms/navigation-manager";

export default function Page() {
  return (
    <AdminShell>
      <NavigationManager />
    </AdminShell>
  );
}
