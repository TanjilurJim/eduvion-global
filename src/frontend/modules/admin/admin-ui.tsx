"use client";

// Adapt shadcn/ui New York components for the admin palette. See ../../shared/components/ui/LICENSE.md.
import * as React from "react";
import * as SheetPrimitive from "@radix-ui/react-dialog";
import * as Alert from "@radix-ui/react-alert-dialog";
import * as CheckPrimitive from "@radix-ui/react-checkbox";
import {
  Check,
  X,
  Search,
  Plus,
  Trash2,
  LogOut,
  UserRoundCog,
} from "lucide-react";
import { Button as SharedButton } from "@/frontend/shared/components/ui/button";
import { cn } from "@/frontend/shared/lib/utils";

// Reuse Slot composition without inheriting the public call-to-action animations.
export function Button({
  className,
  ...props
}: Omit<React.ComponentProps<typeof SharedButton>, "variant">) {
  return (
    <SharedButton
      variant="unstyled"
      className={cn("eg-btn", className)}
      {...props}
    />
  );
}

// Keep native field validation and autocomplete across login and editors.
export function Input(props: React.ComponentProps<"input">) {
  return <input data-slot="input" {...props} />;
}

// Use a text badge so status is legible without colour.
export function Badge(props: React.ComponentProps<"span">) {
  return <span data-slot="badge" {...props} />;
}

// Keep keyboard selection and indeterminate state in Radix.
export function Checkbox(
  props: React.ComponentProps<typeof CheckPrimitive.Root>,
) {
  return (
    <CheckPrimitive.Root data-slot="checkbox" {...props}>
      <CheckPrimitive.Indicator>
        <Check size={14} />
      </CheckPrimitive.Indicator>
    </CheckPrimitive.Root>
  );
}

export const Sheet = SheetPrimitive.Root;
export const SheetTrigger = SheetPrimitive.Trigger;

// Portal the panel above the page and keep focus within its labelled content.
export function SheetContent({
  title,
  description,
  children,
  nav = false,
  busy = false,
  restore,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  nav?: boolean;
  busy?: boolean;
  restore?: () => void;
}) {
  return (
    <SheetPrimitive.Portal>
      <SheetPrimitive.Overlay className="eg-overlay" />
      <SheetPrimitive.Content
        className={nav ? "eg-ui eg-drawer" : "eg-ui eg-sheet"}
        onCloseAutoFocus={
          restore
            ? (e) => {
                e.preventDefault();
                restore();
              }
            : undefined
        }
      >
        <div className={nav ? "sr-only" : "eg-title"}>
          <SheetPrimitive.Title>{title}</SheetPrimitive.Title>
          <SheetPrimitive.Description>{description}</SheetPrimitive.Description>
        </div>
        <SheetPrimitive.Close
          disabled={busy}
          className="eg-close"
          aria-label="Close"
        >
          <X size={19} />
        </SheetPrimitive.Close>
        {children}
      </SheetPrimitive.Content>
    </SheetPrimitive.Portal>
  );
}

// Require an explicit choice before deleting records or ending sessions.
export function Confirm({
  name,
  revoke = false,
  mimic = false,
  onConfirm,
}: {
  name: string;
  revoke?: boolean;
  mimic?: boolean;
  onConfirm: () => Promise<void>;
}) {
  const [pending, setPending] = React.useState(false);
  // Distinguish a session switch from destructive actions but still confirm the target.
  const action = mimic ? "Mimic" : revoke ? "Revoke sessions" : "Delete";
  return (
    <Alert.Root>
      <Alert.Trigger asChild>
        <Button
          disabled={pending}
          className={mimic ? "eg-mimic" : revoke ? "icon" : "icon destructive"}
          aria-label={action + " " + name}
          title={action}
        >
          {mimic ? (
            <>
              <UserRoundCog />
              Mimic
            </>
          ) : revoke ? (
            <LogOut />
          ) : (
            <Trash2 />
          )}
        </Button>
      </Alert.Trigger>
      <Alert.Portal>
        <Alert.Overlay className="eg-overlay" />
        <Alert.Content className="eg-ui eg-confirm">
          <Alert.Title>{action}?</Alert.Title>
          <Alert.Description>
            {mimic
              ? "You’ll see the admin panel as " +
                name +
                ". Any changes you make will be saved."
              : revoke
                ? "Sign out " + name + " on all devices."
                : "Delete " + name + " permanently? This cannot be undone."}
          </Alert.Description>
          <div className="eg-actions">
            <Alert.Cancel asChild>
              <Button>Cancel</Button>
            </Alert.Cancel>
            <Alert.Action asChild>
              <Button
                className={mimic ? "primary" : "danger"}
                onClick={async () => {
                  setPending(true);
                  try {
                    await onConfirm();
                  } finally {
                    setPending(false);
                  }
                }}
              >
                {action}
              </Button>
            </Alert.Action>
          </div>
        </Alert.Content>
      </Alert.Portal>
    </Alert.Root>
  );
}

// Share search, record counts and responsive table semantics across the directories.
export function Directory({
  title,
  description,
  create,
  query,
  search,
  columns,
  count,
  loading,
  error,
  children,
  retry,
}: {
  title: string;
  description: string;
  create?: () => void;
  query: string;
  search: (value: string) => void;
  columns: string[];
  count: number;
  loading: boolean;
  error: string | null;
  children: React.ReactNode;
  retry: () => void;
}) {
  return (
    <>
      <div className="eg-heading">
        <div>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        {create && (
          <Button className="primary" onClick={create}>
            <Plus />
            Add {title.slice(0, -1).toLowerCase()}
          </Button>
        )}
      </div>
      {error && (
        <div role="alert">
          {error} <Button onClick={retry}>Refresh list</Button>
        </div>
      )}
      <div className="eg-panel">
        <div className="eg-toolbar">
          <label>
            <Search size={17} />
            <Input
              type="search"
              aria-label={"Search " + title.toLowerCase()}
              placeholder={"Search " + title.toLowerCase()}
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          <span aria-live="polite">
            {loading
              ? "Loading…"
              : count + " " + (count === 1 ? "result" : "results")}
          </span>
        </div>
        <div data-slot="table-container">
          <table data-slot="table" aria-label={title}>
            <thead>
              <tr>
                {columns.map((c) => (
                  <th scope="col" key={c}>
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>{children}</tbody>
          </table>
        </div>
        {!loading && !count && !error && (
          <div className="eg-empty">
            {query ? (
              <>
                <p>No matching {title.toLowerCase()}.</p>
                <Button onClick={() => search("")}>Clear search</Button>
              </>
            ) : (
              "No " + title.toLowerCase() + " yet."
            )}
          </div>
        )}
      </div>
    </>
  );
}

// Store the triggering element because a single Sheet serves many edit buttons.
export function useEditor() {
  const [open, setOpen] = React.useState(false);
  const [query, search] = React.useState("");
  const trigger = React.useRef<HTMLElement | null>(null);
  // Capture focus before Radix moves it into the editor.
  function show() {
    trigger.current = document.activeElement as HTMLElement;
    setOpen(true);
  }
  // Return keyboard users to the original row when it still exists.
  function restore() {
    trigger.current?.focus();
  }
  return {
    open,
    setOpen,
    show,
    restore,
    query,
    search,
    filter: query.trim().toLowerCase(),
  };
}

// Keep save errors next to the form and prevent dismissal while saving.
export function Editor({
  editor,
  title,
  description = "Review access before saving.",
  close,
  submit,
  saving,
  error,
  children,
}: {
  editor: ReturnType<typeof useEditor>;
  description?: string;
  title: string;
  close: () => void;
  submit: React.FormEventHandler;
  saving: boolean;
  error: string | null;
  children: React.ReactNode;
}) {
  return (
    <Sheet
      open={editor.open}
      onOpenChange={(open) => {
        if (!open && !saving) close();
      }}
    >
      <SheetContent
        title={title}
        description={description}
        busy={saving}
        restore={editor.restore}
      >
        <form onSubmit={submit}>
          <div className="eg-fields">{children}</div>
          <div className="eg-foot">
            {error && <div role="alert">{error}</div>}
            <div className="eg-actions">
              <Button type="button" disabled={saving} onClick={close}>
                Cancel
              </Button>
              <Button type="submit" className="primary" disabled={saving}>
                {saving
                  ? "Saving…"
                  : title.startsWith("Edit")
                    ? "Save changes"
                    : title}
              </Button>
            </div>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
