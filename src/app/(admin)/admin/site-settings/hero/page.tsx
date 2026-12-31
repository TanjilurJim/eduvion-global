import { AdminShell } from "@/frontend/modules/admin/admin-shell";
import { HeroManager } from "@/frontend/modules/admin/cms/hero-manager";

export default function Page() {
  return (
    <AdminShell>
      <HeroManager />
    </AdminShell>
  );
}
