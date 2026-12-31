import { AdminShell } from "@/frontend/modules/admin/admin-shell";
import { SiteSettingsHub } from "@/frontend/modules/admin/cms/site-settings-hub";

export default function Page() {
  return (
    <AdminShell>
      <SiteSettingsHub />
    </AdminShell>
  );
}
