import { AdminShell } from "@/frontend/modules/admin/admin-shell";
import { PagesManager } from "@/frontend/modules/admin/cms/pages-manager";

export default function Page() {
  return (
    <AdminShell>
      <PagesManager />
    </AdminShell>
  );
}
