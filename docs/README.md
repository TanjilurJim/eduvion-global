# Eduvion engineering guide

Start with the [local setup](../README.md) or the [current project handoff](PROJECT_CONTEXT.md).

| Question | Reference |
| --- | --- |
| What are we building? | [Requirements and scope](REQUIREMENTS.md) |
| Where does code belong? | [Architecture](ARCHITECTURE.md) |
| How do we run and protect the server? | [Operations and historical infrastructure inventory](OPERATIONS.md) |
| Which branch and release process should I use? | [Branch strategy](BRANCH_STRATEGY.md) |
| How do I test the production stack locally? | [Docker rehearsal and release gates](deployment.md) |
| How do I run automated feature checks? | [Testing and CI](TESTING.md) |
| What should I record before committing? | [Change note guide and template](CHANGE_NOTES.md) |
| Why did a particular behavior change? | [Dated change notes](changes/) |
| What should coding agents read? | [Agent instructions](../AGENTS.md) |

For a regression, find the affected commit with `git log -- path/to/file`. Run `git show --stat <commit>` to find its note and see how many files and lines changed. Use `git show <commit> -- docs/changes` for the original explanation.
