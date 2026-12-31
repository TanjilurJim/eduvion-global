"use client";

import { RotateCcw } from "lucide-react";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import type { ArchiveEntryDTO } from "@/modules/cms/types";
import { Badge, Button, Confirm, Directory, useEditor } from "../admin-ui";
import { useAdminAuth } from "../auth-context";

export function ArchivesManager() {
  const editor = useEditor();
  const { can, apiFetch } = useAdminAuth();
  const canManage = can("cms.manage");
  const canDeleteForever = can("cms.delete_forever");

  const [entries, setEntries] = useState<ArchiveEntryDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [restoringId, setRestoringId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await apiFetch<{ data: ArchiveEntryDTO[] }>(
      "/api/admin/cms/archives",
    );
    return res.data;
  }, [apiFetch]);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setEntries(await load());
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load archive history.",
      );
    } finally {
      setLoading(false);
    }
  }, [load]);

  useEffect(() => {
    let active = true;
    load()
      .then((data) => {
        if (active) setEntries(data);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load archive history.",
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

  const filtered = useMemo(() => {
    if (!editor.filter) return entries;
    return entries.filter((a) =>
      `${a.label} ${a.entityType} ${a.entityKey} ${a.archivedByName ?? ""}`
        .toLowerCase()
        .includes(editor.filter),
    );
  }, [entries, editor.filter]);

  async function handleRestore(entry: ArchiveEntryDTO) {
    setRestoringId(entry.id);
    setError(null);
    try {
      await apiFetch(`/api/admin/cms/archives/${entry.id}/restore`, {
        method: "POST",
      });
      await reload();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to restore snapshot.",
      );
    } finally {
      setRestoringId(null);
    }
  }

  async function handleDeleteForever(id: string) {
    await apiFetch(`/api/admin/cms/archives/${id}`, { method: "DELETE" });
    await reload();
  }

  return (
    <Directory
      title="Archives"
      description="Every update or deletion saves the previous version here. Restore any snapshot (which archives the current version first), or delete it forever."
      query={editor.query}
      search={editor.search}
      columns={["Snapshot", "Type", "Archived By", "Date", "Actions"]}
      count={filtered.length}
      loading={loading}
      error={error}
      retry={reload}
    >
      {filtered.map((entry) => (
        <tr key={entry.id}>
          <td>
            <strong>{entry.label}</strong>
            <details style={{ marginTop: 6 }}>
              <summary>Inspect snapshot JSON</summary>
              <pre
                style={{
                  maxHeight: 220,
                  overflow: "auto",
                  padding: 10,
                  borderRadius: 6,
                  border: "1px solid var(--line)",
                  fontSize: 12,
                  whiteSpace: "pre-wrap",
                }}
              >
                {JSON.stringify(entry.snapshot, null, 2)}
              </pre>
            </details>
          </td>
          <td data-label="Type">
            <Badge>{entry.entityType.replace("_", " ")}</Badge>
          </td>
          <td data-label="Archived By">{entry.archivedByName ?? "System"}</td>
          <td data-label="Date">
            <time dateTime={entry.createdAt}>
              {new Date(entry.createdAt).toLocaleString()}
            </time>
          </td>
          <td>
            <div className="eg-actions">
              {canManage && (
                <Button
                  title="Restore this archived version"
                  disabled={restoringId === entry.id}
                  onClick={() => handleRestore(entry)}
                >
                  <RotateCcw />
                  {restoringId === entry.id ? "Restoring…" : "Restore"}
                </Button>
              )}
              {canDeleteForever && (
                <Confirm
                  name={`archive "${entry.label}"`}
                  onConfirm={() => handleDeleteForever(entry.id)}
                />
              )}
            </div>
          </td>
        </tr>
      ))}
    </Directory>
  );
}
