import { Suspense } from "react";
import { AdminShell } from "@/frontend/modules/admin/admin-shell";
import { SectionsManager } from "@/frontend/modules/admin/cms/sections-manager";

export default function Page() {
  return (
    <AdminShell>
      {/* Resolve editor and page selection from the URL on client navigation. */}
      <Suspense fallback={<p>Loading website sections…</p>}><SectionsManager /></Suspense>
    </AdminShell>
  );
}
