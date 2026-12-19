# Eduvion branching and release strategy

Use two long-lived branches and two hosted sites. Local development stays on localhost. Dev also serves as the client acceptance environment. No separate UAT branch or site is planned.

| Branch | Planned site | Release policy |
| --- | --- | --- |
| `develop` | `dev.eduvion-global.com` | Automatically deploy via signed GitHub push webhook |
| `main` | `www.eduvion-global.com` | Manually rebuild and deploy in Coolify after explicit production approval |

These are conventions. Creating a branch does not provision a site, configure GitHub protections or authorize deployment.

## Agent checklist

1. Before editing, run `git status -sb`. Tell Jim the current branch and intended pull request target. Preserve unrelated changes. If on a long-lived branch, move to an appropriate task branch before editing. If the base or ownership of existing work is unclear, flag it first.
2. Start short-lived branches from up-to-date `develop`. Use lowercase names such as `feature/navbar`, `fix/menu-links`, `docs/branch-strategy` or `chore/docker-dev`. Use Conventional Commits, for example `docs: document release workflow`.
3. Include a [dated change note](CHANGE_NOTES.md) in every authored commit. Before committing, review staged changes for credentials and unintended files. Keep real environment files out of Git. Run applicable checks and report anything skipped.
4. Before pushing or opening a pull request, remind Jim of the source and target. Use pull requests into `develop`, then a release pull request from `develop` to `main`. Avoid direct work on either long-lived branch. Initial publication of an unchanged branch is a setup exception.
5. Never infer permission to push, merge or deploy from this document. Before a production release, identify the tested version, approval, migration risks, backup and rollback plan.

## Automatic Dev and manual Production

Follow the [Coolify runbook](deployment.md#hosted-coolify-configuration). Only Dev receives webhook deployments. Keep Production on **Manual deployments only**. A push or merge into `develop` can change the hosted Dev site. Obtain approval before triggering it.

1. Complete local checks and review migration sequencing before merging into `develop`. Verify the signed push delivery and that Coolify built the intended revision through `/compose.coolify.yaml`. Record the deployed commit and verify health and affected workflows.
2. Complete developer and client acceptance testing on Dev. Hold further merges into `develop` during review. If the candidate changes, retest it before release.
3. Open a release pull request from `develop` to `main`. Compare the proposed source tree with the tested commit. For a merge commit, the commit ID can differ. Stop if the source differs and test the revised candidate.
4. After review and merge, verify the `main` tip, explicit production approval, backup, migration and rollback plan. Click **Deploy** on Production. Coolify rebuilds from `main` with production settings. Use locked dependencies and pinned base images because this is a separate build.
5. Verify the deployed revision, health endpoint, public pages and admin access. Record the release and retain the previous working image. If checks fail, follow the rollback plan and assess database compatibility before reverting the app.

## Safeguards

- Run lint, type checks, tests and a production build for application changes.
- Restrict Dev access. Use separate Compose projects, ports, networks, credentials, databases, volumes and uploads. Test with synthetic data. Apply reviewed migrations separately and preserve production content.
- For urgent production fixes, branch from `main` as `hotfix/<summary>`. Test the isolated fix locally and obtain approval for a separate hosted test if needed before releasing through a pull request to `main`. Bring the fix back into `develop` via a reviewed PR and verify the resulting webhook deployment.
