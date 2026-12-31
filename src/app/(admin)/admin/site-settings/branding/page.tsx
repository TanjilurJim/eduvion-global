import { AdminShell } from "@/frontend/modules/admin/admin-shell";
import { BrandingManager } from "@/frontend/modules/admin/cms/branding-manager";

export default function Page() {
  return (
    <AdminShell>
      <BrandingManager />
    </AdminShell>
  );
}
