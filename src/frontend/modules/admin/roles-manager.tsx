"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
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

interface PermissionItem {
  id: string;
  key: string;
  module: string;
  description: string;
}

interface RoleItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  isSystem: boolean;
  isSuperAdmin: boolean;
  permissions: PermissionItem[];
}

export function RolesManager() {
  const editor = useEditor();
  const { actor, can, apiFetch } = useAdminAuth();
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [permissions, setPermissions] = useState<PermissionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [permissionIds, setPermissionIds] = useState<string[]>([]);

  const load = useCallback(async () => {
    const [rolesRes, permsRes] = await Promise.all([
      apiFetch<{ data: RoleItem[] }>("/api/admin/roles"),
      can("permissions.read")
        ? apiFetch<{ data: PermissionItem[] }>("/api/admin/permissions")
        : Promise.resolve({ data: [] as PermissionItem[] }),
    ]);
    return { roles: rolesRes.data, permissions: permsRes.data };
  }, [apiFetch, can]);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await load();
      setRoles(data.roles);
      setPermissions(data.permissions);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load roles.");
    } finally {
      setLoading(false);
    }
  }, [load]);

  useEffect(() => {
    let active = true;
    load()
      .then((data) => {
        if (active) {
          setRoles(data.roles);
          setPermissions(data.permissions);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load roles.",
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

  const groupedPermissions = useMemo(() => {
    const groups = new Map<string, PermissionItem[]>();
    for (const perm of permissions) {
      const list = groups.get(perm.module) ?? [];
      list.push(perm);
      groups.set(perm.module, list);
    }
    return Array.from(groups.entries());
  }, [permissions]);

  // Clear draft fields on cancel and after a successful save.
  function resetForm() {
    editor.setOpen(false);
    setError(null);
    setEditingId(null);
    setName("");
    setSlug("");
    setDescription("");
    setPermissionIds([]);
  }

  function startEdit(role: RoleItem) {
    editor.show();
    setEditingId(role.id);
    setName(role.name);
    setSlug(role.slug);
    setDescription(role.description);
    setPermissionIds(role.permissions.map((p) => p.id));
    setError(null);
  }

  function togglePermission(id: string) {
    setPermissionIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      if (editingId) {
        await apiFetch(`/api/admin/roles/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify({ name, description, permissionIds }),
        });
      } else {
        await apiFetch("/api/admin/roles", {
          method: "POST",
          body: JSON.stringify({ name, slug, description, permissionIds }),
        });
      }
      resetForm();
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save role.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(role: RoleItem) {
    setError(null);
    try {
      await apiFetch(`/api/admin/roles/${role.id}`, { method: "DELETE" });
      if (editingId === role.id) resetForm();
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete role.");
    }
  }

  const canManage = can("roles.manage");

  // Search only the records already returned to this administrator.
  const rows = roles.filter((item) =>
    [
      item.name,
      item.slug,
      item.description,
      ...item.permissions.map((p) => p.key),
    ]
      .join(" ")
      .toLowerCase()
      .includes(editor.filter),
  );
  return (
    <>
      <Directory
        title="Roles"
        description="Choose what each group of users can do."
        create={
          canManage
            ? () => {
                setError(null);
                editor.show();
              }
            : undefined
        }
        query={editor.query}
        search={editor.search}
        columns={["Role", "Type", "Permissions", "Actions"]}
        count={rows.length}
        loading={loading}
        error={editor.open ? null : error}
        retry={reload}
      >
        {rows.map((role) => (
          <tr key={role.id}>
            <td>
              <strong>{role.name}</strong>
              <p>{role.slug}</p>
              {role.description && <p>{role.description}</p>}
            </td>
            <td data-label="Type">
              <Badge>
                {role.isSuperAdmin
                  ? "Super Admin"
                  : role.isSystem
                    ? "System"
                    : "Custom"}
              </Badge>
            </td>
            <td data-label="Permissions">
              {role.isSuperAdmin ? (
                "All permissions"
              ) : role.permissions.length ? (
                <details>
                  <summary>{role.permissions.length} assigned</summary>
                  <div className="eg-tags">
                    {role.permissions.map((p) => (
                      <Badge key={p.id}>{p.key}</Badge>
                    ))}
                  </div>
                </details>
              ) : (
                "None"
              )}
            </td>
            <td>
              <div className="eg-actions">
                {canManage && (!role.isSuperAdmin || actor?.isSuperAdmin) && (
                  <>
                    <Button onClick={() => startEdit(role)}>Edit</Button>
                    {!role.isSystem && !role.isSuperAdmin && (
                      <Confirm
                        name={role.name}
                        onConfirm={() => handleDelete(role)}
                      />
                    )}
                  </>
                )}
              </div>
            </td>
          </tr>
        ))}
      </Directory>
      {canManage && (
        <Editor
          editor={editor}
          title={editingId ? "Edit role" : "Create role"}
          close={resetForm}
          submit={handleSubmit}
          saving={saving}
          error={error}
        >
          <label>
            Role name
            <Input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label>
            Slug
            <Input
              required
              disabled={!!editingId}
              placeholder="content_editor"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
            />
          </label>
          <label>
            Description
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>
          {roles.some((r) => r.id === editingId && r.isSuperAdmin) ? (
            <p>Super Admin always has every permission.</p>
          ) : (
            groupedPermissions.length > 0 && (
              <>
                <div className="eg-toolbar">
                  <strong>Permissions ({permissionIds.length})</strong>
                  <Button
                    type="button"
                    onClick={() =>
                      setPermissionIds(
                        permissionIds.length === permissions.length
                          ? []
                          : permissions.map((p) => p.id),
                      )
                    }
                  >
                    {permissionIds.length === permissions.length
                      ? "Clear all"
                      : "Select all"}
                  </Button>
                </div>
                {groupedPermissions.map(([group, items]) => (
                  <fieldset key={group}>
                    <legend>{group}</legend>
                    {items.map((p) => (
                      <label key={p.id} className="eg-choice">
                        <Checkbox
                          checked={permissionIds.includes(p.id)}
                          onCheckedChange={() => togglePermission(p.id)}
                        />
                        <div>
                          {p.key}
                          <p>{p.description}</p>
                        </div>
                      </label>
                    ))}
                  </fieldset>
                ))}
              </>
            )
          )}
        </Editor>
      )}
    </>
  );
}
