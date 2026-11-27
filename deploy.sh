#!/usr/bin/env bash
#
# Deploy the agent control reference card to https://mauv.is/agent/
#
# Upload the public assets to an SSH-accessible web server.
# Required:   DEPLOY_HOST, DEPLOY_DIR
# Overrides:  DEPLOY_URL, DEPLOY_BACKUP_DIR
# Flags:      --dry-run   show what would transfer, change nothing
#
set -euo pipefail

HOST="${DEPLOY_HOST:?Set DEPLOY_HOST to your SSH deployment host}"
REMOTE_DIR="${DEPLOY_DIR:?Set DEPLOY_DIR to the destination directory}"
BACKUP_DIR="${DEPLOY_BACKUP_DIR:-\$HOME/agent-card-backups}"
URL="${DEPLOY_URL:-https://mauv.is/agent/}"

# Only these reach the public server. The generator, this script, and the
# generated markdown stay local on purpose.
FILES=(index.html agent-control-og-10.png)

DRY_RUN=0
[[ "${1:-}" == "--dry-run" ]] && DRY_RUN=1

cd "$(dirname "$0")"

say() { printf '\033[1m→ %s\033[0m\n' "$*"; }
die() { printf '\033[31mfatal: %s\033[0m\n' "$*" >&2; exit 1; }

# ── preflight ────────────────────────────────────────────────────────────
for f in "${FILES[@]}"; do
  [[ -f "$f" ]] || die "missing local file: $f"
done

if git rev-parse --git-dir >/dev/null 2>&1; then
  if ! git diff --quiet -- "${FILES[@]}"; then
    printf '\033[33mwarning: deploying uncommitted changes\033[0m\n'
  fi
fi

ssh -o BatchMode=yes -o ConnectTimeout=15 "$HOST" true \
  || die "cannot reach $HOST over ssh"

ssh -o BatchMode=yes "$HOST" "[ -d '$REMOTE_DIR' ]" \
  || die "remote dir does not exist: $REMOTE_DIR"

if (( DRY_RUN )); then
  say "dry run — nothing will change"
  rsync -avzn --checksum "${FILES[@]}" "$HOST:$REMOTE_DIR/"
  exit 0
fi

# ── backup OUTSIDE the docroot ───────────────────────────────────────────
# Anything sitting next to index.html is served: a backup in the docroot is
# a public copy of a superseded page. Keep them in $HOME instead.
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
say "backing up remote index.html → $BACKUP_DIR/index-$STAMP.html"
ssh -o BatchMode=yes "$HOST" \
  "mkdir -p '$BACKUP_DIR' && { [ -f '$REMOTE_DIR/index.html' ] && cp -p '$REMOTE_DIR/index.html' '$BACKUP_DIR/index-$STAMP.html'; } || true"

# ── upload ───────────────────────────────────────────────────────────────
say "uploading to $HOST:$REMOTE_DIR"
rsync -avz --checksum "${FILES[@]}" "$HOST:$REMOTE_DIR/"

# ── verify the origin actually holds what we just sent ───────────────────
say "verifying origin checksums"
for f in "${FILES[@]}"; do
  local_sum=$(shasum -a 256 "$f" | awk '{print $1}')
  remote_sum=$(ssh -o BatchMode=yes "$HOST" "sha256sum '$REMOTE_DIR/$f' 2>/dev/null | awk '{print \$1}'")
  if [[ "$local_sum" == "$remote_sum" ]]; then
    printf '   \033[32m✓\033[0m %s\n' "$f"
  else
    die "checksum mismatch on $f (local $local_sum, remote ${remote_sum:-none})"
  fi
done

# ── public URL is behind Cloudflare, which rewrites the body, so compare
#    content markers (the per-agent version pins) rather than a checksum ──
say "checking $URL"
markers() { grep -oE 'ver:"[^"]+"' | sort -u | tr '\n' ' '; }
want=$(markers < index.html)
if live=$(curl -sS --max-time 20 "$URL?cb=$RANDOM" 2>/dev/null); then
  got=$(printf '%s' "$live" | markers)
  if [[ -n "$want" && "$want" == "$got" ]]; then
    printf '   \033[32m✓\033[0m live page serving: %s\n' "$want"
  else
    printf '   \033[33m•\033[0m live markers differ — Cloudflare edge cache is likely still warm.\n'
    printf '     origin verified above. want: %s\n     got:  %s\n' "$want" "${got:-none}"
  fi
else
  printf '   \033[33m•\033[0m could not fetch %s\n' "$URL"
fi

say "done"
