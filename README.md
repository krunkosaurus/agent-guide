# Agent Control

A version-pinned reference for interrupting, queuing, steering, goals, loops,
compaction, fresh conversations (`/clear`, `/new`, and `/reset`), and subagents
across nine AI coding agents. Start fresh sits beside Compact in the main table,
with aliases, saved-history behavior, and direct sources for each tool. Desktop
tables scroll horizontally as columns are added, with agent names pinned in
place. On phones, the controls stack into cards for each agent.

[Open the reference card](https://mauv.is/agent/) or read the
[Markdown reference](Agent-Control-Reference.md).

## Local use

Open `index.html` in a browser. The page is self-contained and needs no build
step or dependencies.

`index.html` is the source of truth. After editing its reference data,
regenerate the Markdown with Node.js:

```sh
node gen-reference.mjs
```

The guide records behavior for the versions listed on the page. Check your
installed version before relying on a gesture.

## Website deployment

`deploy.sh` uploads the page and its current social preview image over SSH.
Set `DEPLOY_HOST` and `DEPLOY_DIR` for your server. For example, using
placeholder values:

```sh
DEPLOY_HOST=user@example.com DEPLOY_DIR=/var/www/agent ./deploy.sh --dry-run
```

Remove `--dry-run` to upload. `DEPLOY_URL` overrides the public URL checked
after deployment, and `DEPLOY_BACKUP_DIR` overrides the remote backup directory.
Keep server configuration, credentials, and private keys outside the repository.
