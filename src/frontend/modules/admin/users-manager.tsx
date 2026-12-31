"use client";

import { useRouter } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";
import {
  Button,
  Checkbox,
  Badge,
  Input,
  Directory,
  Editor,
  Confirm,
  useEditor,
} from "./admin-ui";
import { useAdminAuth } from "./auth-context";

interface RoleOption {
  id: string;
  name: string;
  slug: string;
  isSuperAdmin: boolean;
}

interface UserItem {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  addedByName: string | null;
  lastLoginAt: string | null;
  createdAt: string;
  roles: RoleOption[];
}

export function UsersManager() {
  const editor = useEditor();
  const router = useRouter();
  const { actor, can, apiFetch, switchAccount } = useAdminAuth();
  const [users, setUsers] = useState<UserItem[]>([]);
  const [roles, setRoles] = useState<RoleOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [roleIds, setRoleIds] = useState<string[]>([]);

  const load = useCallback(async () => {
    const [usersRes, rolesRes] = await Promise.all([
      apiFetch<{ data: UserItem[] }>("/api/admin/users"),
      can("roles.read")
        ? apiFetch<{ data: RoleOption[] }>("/api/admin/roles")
        : Promise.resolve({ data: [] as RoleOption[] }),
    ]);
    return { users: usersRes.data, roles: rolesRes.data };
  }, [apiFetch, can]);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await load();
      setUsers(data.users);
      setRoles(data.roles);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }, [load]);

  useEffect(() => {
    let active = true;
    load()
      .then((data) => {
        if (active) {
          setUsers(data.users);
          setRoles(data.roles);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load users.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [load]);

  // Clear draft fields on cancel and after a successful save.
  function resetForm() {
    editor.setOpen(false);
    setError(null);
    setEditingId(null);
    setName("");
    setEmail("");
    setPassword("");
    setIsActive(true);
    setRoleIds([]);
  }

  function startEdit(user: UserItem) {
    editor.show();
    setEditingId(user.id);
    setName(user.name);
    setEmail(user.email);
    setPassword("");
    setIsActive(user.isActive);
    setRoleIds(user.roles.map((r) => r.id));
    setError(null);
  }

  function toggleRole(id: string) {
    setRoleIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      if (editingId) {
        const payload: Record<string, unknown> = {
          name,
          email,
          isActive,
          roleIds,
        };
        if (password) payload.password = password;
        await apiFetch(`/api/admin/users/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch("/api/admin/users", {
          method: "POST",
          body: JSON.stringify({ name, email, password, isActive, roleIds }),
        });
      }
      resetForm();
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save user.");
    } finally {
      setSaving(false);
    }
  }

  // Open the overview because the selected user may have no directory permissions.
  async function mimicUser(user: UserItem) {
    setError(null);
    try {
      await switchAccount(user.id);
      router.replace("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to mimic user.");
    }
  }

  async function handleDelete(user: UserItem) {
    setError(null);
    try {
      await apiFetch(`/api/admin/users/${user.id}`, { method: "DELETE" });
      if (editingId === user.id) resetForm();
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete user.");
    }
  }

  async function handleRevokeSessions(user: UserItem) {
    setError(null);
    try {
      await apiFetch(`/api/admin/users/${user.id}/revoke-sessions`, {
        method: "POST",
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to revoke sessions.",
      );
    }
  }

  // Mirror the server restriction for edits and deletes on protected accounts.
  function canModify(user: UserItem) {
    return actor?.isSuperAdmin || !user.roles.some((role) => role.isSuperAdmin);
  }

  const canCreate = can("users.create");
  const canUpdate = can("users.update");
  const canDelete = can("users.delete");

  // Search only the records already returned to this administrator.
  const rows = users.filter(
    (item) =>
      editor.filter === (item.isActive ? "active" : "inactive") ||
      [
        item.name,
        item.email,
        item.addedByName,
        ...item.roles.map((r) => r.name),
      ]
        .join(" ")
        .toLowerCase()
        .includes(editor.filter),
  );
  return (
    <>
      <Directory
        title="Users"
        description="Manage accounts, roles and sign-in access."
        create={
          canCreate
            ? () => {
                setError(null);
                editor.show();
              }
            : undefined
        }
        query={editor.query}
        search={editor.search}
        columns={[
          "User",
          "Roles",
          "Status",
          "Added By",
          "Last sign-in",
          "Actions",
        ]}
        count={rows.length}
        loading={loading}
        error={editor.open ? null : error}
        retry={reload}
      >
        {rows.map((user) => (
          <tr key={user.id}>
            <td>
              <div className="eg-person">
                <span aria-hidden="true">{user.name.slice(0, 1)}</span>
                <div>
                  <strong>{user.name}</strong>
                  <p>{user.email}</p>
                </div>
              </div>
            </td>
            <td data-label="Roles">
              <div className="eg-tags">
                {user.roles.length
                  ? user.roles.map((role) => (
                      <Badge key={role.id}>{role.name}</Badge>
                    ))
                  : "No roles"}
              </div>
            </td>
            <td data-label="Status">
              <Badge className={user.isActive ? "active" : "inactive"}>
                {user.isActive ? "Active" : "Inactive"}
              </Badge>
            </td>
            <td data-label="Added By">{user.addedByName ?? "Not recorded"}</td>
            <td data-label="Last sign-in">
              {user.lastLoginAt
                ? new Date(user.lastLoginAt).toLocaleDateString(undefined, {
                    dateStyle: "medium",
                  })
                : "Never"}
            </td>
            <td>
              <div className="eg-actions">
                {/* Restrict switching to other active accounts without Super Admin access. */}
                {actor?.isSuperAdmin &&
                  actor.id !== user.id &&
                  user.isActive &&
                  !user.roles.some((role) => role.isSuperAdmin) && (
                    <Confirm
                      mimic
                      name={user.email}
                      onConfirm={() => mimicUser(user)}
                    />
                  )}
                {canUpdate && (
                  <>
                    {canModify(user) && (
                      <Button onClick={() => startEdit(user)}>Edit</Button>
                    )}
                    <Confirm
                      revoke
                      name={user.email}
                      onConfirm={() => handleRevokeSessions(user)}
                    />
                  </>
                )}
                {canDelete && canModify(user) && actor?.id !== user.id && (
                  <Confirm
                    name={user.email}
                    onConfirm={() => handleDelete(user)}
                  />
                )}
              </div>
            </td>
          </tr>
        ))}
      </Directory>
      {(editingId ? canUpdate : canCreate) && (
        <Editor
          editor={editor}
          title={editingId ? "Edit user" : "Create user"}
          close={resetForm}
          submit={handleSubmit}
          saving={saving}
          error={error}
        >
          <label>
            Full name
            <Input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label>
            Email address
            <Input
              type="email"
              disabled={editingId === actor?.id}
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          {editingId === actor?.id ? (
            <p>Use your profile menu to change your email or password.</p>
          ) : (
            <label>
              Password
              <Input
                type="password"
                autoComplete="new-password"
                minLength={8}
                required={!editingId}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <span>
                {editingId
                  ? "Leave blank to keep the current password."
                  : "Use at least 8 characters."}
              </span>
            </label>
          )}
          <label className="eg-choice">
            <Checkbox
              checked={isActive}
              onCheckedChange={(v) => setIsActive(v === true)}
            />
            Account active
          </label>
          {roles.length > 0 && (
            <fieldset>
              <legend>Assigned roles</legend>
              {roles.map((role) => (
                <label className="eg-choice" key={role.id}>
                  <Checkbox
                    disabled={role.isSuperAdmin && !actor?.isSuperAdmin}
                    checked={roleIds.includes(role.id)}
                    onCheckedChange={() => toggleRole(role.id)}
                  />
                  {role.name}
                </label>
              ))}
            </fieldset>
          )}
        </Editor>
      )}
    </>
  );
}
