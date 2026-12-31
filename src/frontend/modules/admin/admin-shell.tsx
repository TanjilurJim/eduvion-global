"use client";

import {
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  KeyRound,
  LayoutDashboard,
  Menu,
  Settings,
  ShieldCheck,
  Undo2,
  Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { Button, Sheet, SheetContent, SheetTrigger } from "./admin-ui";
import { AccountMenu, ThemeToggle } from "./account-menu";
import { useAdminAuth } from "./auth-context";

const NAV_ITEMS = [
  {
    href: "/admin",
    label: "Overview",
    icon: LayoutDashboard,
    perm: "admin.access",
  },
  { href: "/admin/users", label: "Users", icon: Users, perm: "users.read" },
  {
    href: "/admin/roles",
    label: "Roles",
    icon: ShieldCheck,
    perm: "roles.read",
  },
  {
    href: "/admin/permissions",
    label: "Permissions",
    icon: KeyRound,
    perm: "permissions.read",
  },
  {
    href: "/admin/site-settings",
    label: "Site Settings",
    icon: Settings,
    perm: "cms.read",
  },
] as const;

const SITE_SETTINGS_LABELS: Record<string, string> = {
  "/admin/site-settings/branding": "Branding & Loader",
  "/admin/site-settings/navigation": "Navbar",
  "/admin/site-settings/pages": "Pages",
  "/admin/site-settings/hero": "Hero & Page Banners",
  "/admin/site-settings/sections": "Sections",
  "/admin/site-settings/faqs": "FAQs",
  "/admin/site-settings/archives": "Archives",
};

// Gate the page and navigation with the same permissions before mounting any directory.
export function AdminShell({ children }: { children: React.ReactNode }) {
  const { actor, isLoading, can, switchAccount } = useAdminAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [expanded, setExpanded] = useState(true);
  const [returning, setReturning] = useState(false);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && !actor) {
      router.replace("/admin/login");
    }
  }, [actor, isLoading, router]);

  if (isLoading)
    return (
      <div className="eg-ui eg-center" role="status">
        Restoring your session…
      </div>
    );
  if (!actor) return null;
  // Restore only the account tied to the current session, even from a restricted page.
  async function stopMimic() {
    setReturning(true);
    setError("");
    try {
      await switchAccount(null);
      router.replace("/admin/users");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to stop mimicking.",
      );
    } finally {
      setReturning(false);
    }
  }

  const visible = NAV_ITEMS.filter((item) => can(item.perm));
  const current = visible.find((item) =>
    item.href === "/admin/site-settings"
      ? pathname === item.href || pathname.startsWith("/admin/site-settings/")
      : item.href === pathname,
  );
  const subLabel = SITE_SETTINGS_LABELS[pathname];
  const accessItems = visible.filter((item) =>
    ["/admin/users", "/admin/roles", "/admin/permissions"].includes(item.href),
  );
  const settingsItem = visible.find((item) => item.href === "/admin/site-settings");
  function navLink({ href, label, icon: Icon }: (typeof NAV_ITEMS)[number]) {
    return (
      <Link
        key={href}
        aria-current={current?.href === href ? "page" : undefined}
        href={href}
        onClick={() => setSidebarOpen(false)}
      >
        <Icon />
        {label}
      </Link>
    );
  }

  const navigation = (
    <div className="eg-rail">
      <Link href="/admin" onClick={() => setSidebarOpen(false)}>
        <Image
          src="/landing/eduvion-global.png"
          alt="Eduvion Global"
          width={147}
          height={37}
          priority
        />
      </Link>
      <nav aria-label="Admin navigation">
        {can("admin.access") && navLink(NAV_ITEMS[0])}
        {accessItems.length > 0 && (
          <>
            <button
              className="eg-module"
              aria-expanded={expanded}
              onClick={() => setExpanded(!expanded)}
            >
              Access control <ChevronDown />
            </button>
            {expanded && accessItems.map(navLink)}
          </>
        )}
        {settingsItem && navLink(settingsItem)}
      </nav>
    </div>
  );
  return (
    <div className="eg-ui eg-layout">
      <aside>{navigation}</aside>
      <div className="eg-body">
        <header>
          <div className="eg-crumb">
            <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
              <SheetTrigger asChild>
                <Button className="eg-menu" aria-label="Open navigation">
                  <Menu />
                </Button>
              </SheetTrigger>
              <SheetContent
                nav
                title="Admin navigation"
                description="Choose a section"
              >
                {navigation}
              </SheetContent>
            </Sheet>
            <span>Admin</span>
            <ChevronRight size={14} />
            {subLabel ? (
              <>
                <Link href="/admin/site-settings" style={{ color: "var(--sub)" }}>
                  Site Settings
                </Link>
                <ChevronRight size={14} />
                <strong>{subLabel}</strong>
              </>
            ) : (
              <strong>{current?.label ?? "Restricted"}</strong>
            )}
          </div>
          <div className="eg-tools">
            <ThemeToggle />
            <Button asChild>
              <Link href="/" target="_blank" rel="noopener noreferrer">
                View site <ArrowUpRight />
              </Link>
            </Button>
            <AccountMenu key={actor.id} />
          </div>
        </header>
        {actor.mimickedBy && (
          <div className="eg-banner">
            <div>
              Mimicking <strong>{actor.name}</strong> ({actor.email})
            </div>
            <Button disabled={returning} onClick={stopMimic}>
              <Undo2 />
              Stop mimicking
            </Button>
            {error && <div role="alert">{error}</div>}
          </div>
        )}
        <main key={actor.id}>
          {can("admin.access") && current ? (
            children
          ) : (
            <>
              <h1>Access denied</h1>
              <p>Your account does not have access to this section.</p>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
