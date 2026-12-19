# Change notes

Include one new note in each authored commit, including documentation and fixes. Use the Bangladesh date and a short unique topic, for example [2026-12-19-health-and-docs.md](changes/2026-12-19-health-and-docs.md). Use another topic or a numeric suffix for a second change on the same day. Merge commits inherit the original notes.

Write for the next person debugging the behavior. Keep small changes brief. Explain decisions that the diff cannot show. Never include credentials, private data or raw environment output. Update the living guides separately when behavior changes.

## Template

```markdown
# YYYY-MM-DD — Short description
Branch `type/topic` → `develop`

## Before and why
What failed or was missing? Who needed this?

## Change and scope
How does it work now? Name affected files, interfaces and data changes.

## Trade-offs
What did we choose, what did we give up, and what remains uncertain?

## Verification and recovery
List checks, observed results, skipped work, debugging steps and how to undo safely.
```

## Connect a note to Git

Use the branch name and a descriptive title. Git assigns the commit ID after the note is written. From the repository root, substitute the note's filename below.

```bash
git log -1 --diff-filter=A --format='%h %as %s' -- docs/changes/YYYY-MM-DD-topic.md
git log -1 --diff-filter=A --stat --full-diff -- docs/changes/YYYY-MM-DD-topic.md
```

Review `git diff --cached --stat` before committing. Git supplies exact counts without duplicating them in the note. Record practical impact in prose, such as one endpoint added and zero tables changed.

## Local reminder

After reviewing [the hook](../.githooks/pre-commit), enable it once per clone with `git config --local core.hooksPath .githooks`. Check for an existing hooks path before replacing it. The hook checks for a newly staged, nonempty dated file. Reviewers still check the content. The hook runs locally and cannot enforce GitHub web edits. When reverting a change, use `git revert --no-commit <commit>`, preserve the original historical note and add a new note explaining the rollback.
