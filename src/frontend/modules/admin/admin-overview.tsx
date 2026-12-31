"use client";
import { ArrowRight, KeyRound, ShieldCheck, Users } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAdminAuth } from "./auth-context";
import { Button } from "./admin-ui";

interface Account {
  id: string;
  name: string;
  email: string;
  lastLoginAt: string | null;
}

// Reuse the authorised account list for recent sign-ins without requesting roles or permission data.
export function AdminOverview() {
  const { can, apiFetch } = useAdminAuth();
  const [accounts, setAccounts] = useState<Account[] | null>(null);
  const [failed, setFailed] = useState(false);
  const allowed = can("users.read");
  useEffect(() => {
    if (!allowed) return;
    let active = true;
    apiFetch<{ data: Account[] }>("/api/admin/users")
      .then(({ data }) => {
        if (active) setAccounts(data);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [apiFetch, allowed]);
  const recent = accounts
    ?.filter((a) => a.lastLoginAt)
    .sort((a, b) => Date.parse(b.lastLoginAt!) - Date.parse(a.lastLoginAt!))
    .slice(0, 5);
  const sections = [
    {
      label: "Users",
      icon: Users,
      description: "Accounts and sign-in access",
      path: "users",
    },
    {
      label: "Roles",
      icon: ShieldCheck,
      description: "Groups of permissions",
      path: "roles",
    },
    {
      label: "Permissions",
      icon: KeyRound,
      description: "Actions by module",
      path: "permissions",
    },
  ].filter((s) => can(s.path + ".read"));
  return (
    <>
      <div className="eg-heading">
        {/* The header now owns the signed-in name and roles on every page. */}
        <h1>Overview</h1>
      </div>
      <div className="eg-overview">
        {allowed && (
          <section className="eg-panel">
            <div className="eg-toolbar">
              <h2>Recent sign-ins</h2>
              <Button asChild>
                <Link href="/admin/users">
                  All users <ArrowRight />
                </Link>
              </Button>
            </div>
            {failed ? (
              <div role="alert">
                Couldn’t load sign-ins. Open Users to try again.
              </div>
            ) : !recent ? (
              <div className="eg-empty">Loading accounts…</div>
            ) : !recent.length ? (
              <div className="eg-empty">No sign-ins recorded yet.</div>
            ) : (
              recent.map((a) => (
                <div className="eg-entry" key={a.id}>
                  <div className="eg-person">
                    <span>{a.name[0]}</span>
                    <div>
                      <strong>{a.name}</strong>
                      <p>{a.email}</p>
                    </div>
                  </div>
                  <time dateTime={a.lastLoginAt!}>
                    {new Date(a.lastLoginAt!).toLocaleString(undefined, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </time>
                </div>
              ))
            )}
          </section>
        )}
        <section className="eg-panel">
          <div className="eg-toolbar">
            <h2>Access control</h2>
          </div>
          {sections.length ? (
            sections.map(({ label, icon: Icon, description, path }) => (
              <Link key={path} href={"/admin/" + path} className="eg-entry">
                <Icon />
                <div>
                  <strong>{label}</strong>
                  <p>{description}</p>
                </div>
                <ArrowRight />
              </Link>
            ))
          ) : (
            <div className="eg-empty">
              No management sections are assigned to your account.
            </div>
          )}
        </section>
      </div>
    </>
  );
}
