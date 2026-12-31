import { AdminShell } from "@/frontend/modules/admin/admin-shell";
import { ArchivesManager } from "@/frontend/modules/admin/cms/archives-manager";

export default function Page() {
  return (
    <AdminShell>
      <ArchivesManager />
    </AdminShell>
  );
}
