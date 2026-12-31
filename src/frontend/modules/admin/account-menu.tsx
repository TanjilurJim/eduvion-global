"use client";

import {
  ChevronDown,
  KeyRound,
  LogOut,
  Moon,
  Sun,
  UserRound,
} from "lucide-react";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { Button, Editor, Input, useEditor } from "./admin-ui";
import { useAdminAuth } from "./auth-context";

const themeKey = "eduvion-admin-theme";

// Include Radix portals in the selected admin palette without changing public website styles.
export function ThemeToggle() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    let theme = matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
    try {
      theme = localStorage.getItem(themeKey) ?? theme;
    } catch {
      /* Storage may be disabled. Keep the system default. */
    }
    root.dataset.adminTheme = theme;
    return () => {
      delete root.dataset.adminTheme;
    };
  }, []);

  // The preference is local to this browser. Switching still works when storage is disabled.
  function toggle() {
    const root = document.documentElement;
    const theme = root.dataset.adminTheme === "dark" ? "light" : "dark";
    root.dataset.adminTheme = theme;
    try {
      localStorage.setItem(themeKey, theme);
    } catch {
      /* Use the selected theme for this page. */
    }
  }

  return (
    <div className="eg-theme">
      <Button
        className="icon eg-night"
        aria-label="Switch to dark mode"
        title="Dark mode"
        onClick={toggle}
      >
        <Moon />
      </Button>
      <Button
        className="icon eg-day"
        aria-label="Switch to light mode"
        title="Light mode"
        onClick={toggle}
      >
        <Sun />
      </Button>
    </div>
  );
}

// Provide self-service actions even for users who cannot access the Users directory.
export function AccountMenu() {
  const { actor, logout, saveAccount } = useAdminAuth();
  const editor = useEditor();
  const menu = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Close on outside interaction and restore keyboard focus after Escape.
  useEffect(() => {
    if (!open) return;
    function outside(event: Event) {
      if (!menu.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  if (!actor) return null;

  // Capture the durable trigger for focus restoration before unmounting the dropdown.
  function edit(changePassword: boolean) {
    setOpen(false);
    setError(null);
    setPassword(changePassword);
    trigger.current?.focus();
    editor.show();
  }

  // Keep credentials in the form only and discard them when the sheet unmounts.
  async function submit(event: FormEvent) {
    event.preventDefault();
    const data = new FormData(event.currentTarget as HTMLFormElement);
    if (password && data.get("newPassword") !== data.get("confirmPassword")) {
      setError("Passwords do not match.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await saveAccount(Object.fromEntries(data) as Record<string, string>);
      editor.setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save changes.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="eg-account" ref={menu}>
      <Button
        ref={trigger}
        className="eg-profile"
        aria-label={"Account menu for " + actor.name}
        aria-expanded={open}
        onClick={() => {
          setOpen(!open);
        }}
      >
        <span aria-hidden="true">{actor.name[0]}</span>
        <strong>{actor.name}</strong>
        <ChevronDown />
      </Button>
      {open && (
        <div className="eg-dropdown">
          <div>
            <strong>{actor.name}</strong>
            <p>{actor.email}</p>
            <p>{actor.roles.map((role) => role.name).join(", ")}</p>
          </div>
          {!actor.mimickedBy && (
            <>
              <Button onClick={() => edit(false)}>
                <UserRound />
                Edit profile
              </Button>
              <Button onClick={() => edit(true)}>
                <KeyRound />
                Change password
              </Button>
            </>
          )}
          <Button onClick={logout}>
            <LogOut />
            Sign out
          </Button>
        </div>
      )}
      <Editor
        editor={editor}
        title={password ? "Change password" : "Edit profile"}
        description={
          password
            ? "Changing your password signs you out on all devices."
            : "Confirm your current password to save changes."
        }
        saving={saving}
        error={error}
        close={() => editor.setOpen(false)}
        submit={submit}
      >
        {!password && (
          <>
            <label>
              Full name
              <Input
                name="name"
                autoComplete="name"
                defaultValue={actor.name}
                required
                minLength={2}
                maxLength={160}
              />
            </label>
            <label>
              Email address
              <Input
                name="email"
                type="email"
                autoComplete="email"
                defaultValue={actor.email}
                required
                maxLength={255}
              />
            </label>
          </>
        )}
        <label>
          Current password
          <Input
            type="password"
            name="currentPassword"
            autoComplete="current-password"
            required
            maxLength={128}
          />
        </label>
        {password && (
          <>
            <label>
              New password
              <Input
                type="password"
                name="newPassword"
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={128}
              />
              <span>Use 8 to 128 characters.</span>
            </label>
            <label>
              Confirm new password
              <Input
                type="password"
                name="confirmPassword"
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={128}
              />
            </label>
          </>
        )}
      </Editor>
    </div>
  );
}
