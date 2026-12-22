# 2026-12-22 — Git in Windows Dev Containers

Branch `fix/devcontainer-git-ownership` → `develop`

## Before and why
Docker exposed the Windows checkout as root-owned. Git refused access for node, then reported CRLF differences across 42 files.

## Change and scope
The Dev Container startup helper recognizes the Windows drvfs mount, trusts /app for mismatched ownership and matches CRLF conversion when no preference exists. It leaves the shared repository config alone.

## Trade-offs
This assumes a trusted workspace. Other mount types skip detection. The line-ending preference applies to the container user across repositories in that container.

## Verification and recovery
Compared host and container status, repeated setup with a temporary home and verified that a native Linux container created no global config. Production excludes .devcontainer. To undo, remove the startup command and helper and recreate the development container.
