import { AdminShell } from "@/frontend/modules/admin/admin-shell";
import { FaqsManager } from "@/frontend/modules/admin/cms/faqs-manager";

export default function Page() {
  return (
    <AdminShell>
      <FaqsManager />
    </AdminShell>
  );
}
