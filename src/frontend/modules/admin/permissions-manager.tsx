"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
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
  isSystem: boolean;
}

export function PermissionsManager() {
  const editor = useEditor();
  const { can, apiFetch } = useAdminAuth();
  const [permissions, setPermissions] = useState<PermissionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [key, setKey] = useState("");
  const [moduleName, setModuleName] = useState("");
  const [description, setDescription] = useState("");

  const load = useCallback(async () => {
    const res = await apiFetch<{ data: PermissionItem[] }>(
      "/api/admin/permissions",
    );
    return res.data;
  }, [apiFetch]);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setPermissions(await load());
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load permissions.",
      );
    } finally {
      setLoading(false);
    }
  }, [load]);

  useEffect(() => {
    let active = true;
    load()
      .then((data) => {
        if (active) setPermissions(data);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load permissions.",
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

  async function handleCreate(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await apiFetch("/api/admin/permissions", {
        method: "POST",
        body: JSON.stringify({ key, module: moduleName, description }),
      });
      editor.setOpen(false);
      setKey("");
      setModuleName("");
      setDescription("");
      await reload();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to create permission.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(perm: PermissionItem) {
    setError(null);
    try {
      await apiFetch(`/api/admin/permissions/${perm.id}`, {
        method: "DELETE",
      });
      await reload();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete permission.",
      );
    }
  }

  const canManage = can("permissions.manage");

  // Search only the records already returned to this administrator.
  const rows = permissions.filter((item) =>
    [item.key, item.module, item.description]
      .join(" ")
      .toLowerCase()
      .includes(editor.filter),
  );
  return (
    <>
      <Directory
        title="Permissions"
        description="Review the actions available in each module."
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
        columns={["Permission", "Module", "Description", "Actions"]}
        count={rows.length}
        loading={loading}
        error={editor.open ? null : error}
        retry={reload}
      >
        {rows.map((perm) => (
          <tr key={perm.id}>
            <td>
              <strong>{perm.key}</strong>
            </td>
            <td data-label="Module">
              <Badge>{perm.module}</Badge>
            </td>
            <td data-label="Description">{perm.description || "—"}</td>
            <td>
              <div className="eg-actions">
                {perm.isSystem ? (
                  <Badge>System</Badge>
                ) : (
                  canManage && (
                    <Confirm
                      name={perm.key}
                      onConfirm={() => handleDelete(perm)}
                    />
                  )
                )}
              </div>
            </td>
          </tr>
        ))}
      </Directory>
      {canManage && (
        <Editor
          editor={editor}
          title="Create permission"
          close={() => {
            editor.setOpen(false);
            setError(null);
            setKey("");
            setModuleName("");
            setDescription("");
          }}
          submit={handleCreate}
          saving={saving}
          error={error}
        >
          <label>
            Permission key
            <Input
              required
              placeholder="cms.publish"
              value={key}
              onChange={(e) => setKey(e.target.value)}
            />
          </label>
          <label>
            Module
            <Input
              required
              placeholder="cms"
              value={moduleName}
              onChange={(e) => setModuleName(e.target.value)}
            />
          </label>
          <label>
            Description
            <Input
              placeholder="Publish CMS pages"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>
        </Editor>
      )}
    </>
  );
}
