# Agent Control Cheat Sheet

Revised and re-verified on **2026-07-25** against the listed official documentation and, where explicitly noted, the CLIs installed on the tested machine.

## Verification labels

- **Documented:** supported by the linked official documentation or public source for the specified version.
- **Locally verified:** observed in the installed CLI, bundled help, command registry, or source inspection, but not clearly stated in current public documentation.
- **Version-specific:** behavior may differ in newer or older releases.

## Installed versions

| Agent | Verified version |
|---|---:|
| Codex | `0.145.0` |
| Claude Code | `2.1.218` |
| Hermes Agent | `0.19.0` (`2026.7.20`) |
| OpenCode | `1.18.5` |
| OpenClaw | `2026.3.13` |

## What the terms mean

| Operation | Meaning |
|---|---|
| **Queue** | Save a message for a separate turn after the active run finishes. |
| **Steer** | Add guidance to the active run at its next safe model/tool boundary without intentionally starting a separate turn. |
| **Cancel and override** | Stop or redirect the active run, then make newer instructions take precedence. |
| **Goal** | Keep starting turns until a completion condition is satisfied. This is outcome-driven, not time-driven. |
| **Loop** | Repeat a prompt on a timer or schedule. |
| **Compact** | Replace older conversational history with a summary to free context-window space. It does not undo file changes. |

## Command comparison

| Agent | Queue a message | Steer the active run | Cancel and override | `/goal` or equivalent | `/loop` or equivalent | Compact context |
|---|---|---|---|---|---|---|
| **Codex `0.145.0`** | While Codex is working, type the follow-up and press **Tab**. This queues prompts, slash commands, and shell commands for the next turn. | While working, type guidance and press **Enter**. | Press **Esc** during the active run, then type and submit the replacement. This foreground-interrupt behavior was **locally verified** in `0.145.0`. Do not use `/stop`: it stops background terminals, not the foreground agent turn. | `/goal <objective>` sets it.<br>`/goal` shows it.<br>`/goal edit`, `/goal pause`, `/goal resume`, `/goal clear`. | No native `/loop` in this CLI. Use `/goal` for outcome-driven repetition or an external scheduler/Codex automation for timed work. | `/compact`, then confirm. No focus argument is documented for this version. |
| **Claude Code `2.1.218`** | An ordinary message submitted while Claude responds steers the current run. A slash command submitted during a response was **locally verified** to queue for later execution. **Ctrl+S** stashes the draft; it does not queue or submit it. | Type the correction and press **Enter**. Claude reads it after the current tool action finishes. | Press **Esc** to cancel the running tool or turn immediately, then submit replacement instructions. | `/goal <completion condition>` starts or replaces the goal.<br>`/goal` shows status.<br>`/goal clear` stops it. `stop`, `off`, `reset`, `none`, and `cancel` are clear aliases in the tested version. | `/loop 5m <prompt>` for a fixed interval.<br>`/loop <prompt>` lets Claude choose the delay.<br>Bare `/loop` runs its maintenance prompt.<br>Press **Esc** while waiting to stop it. | `/compact [instructions]`, for example `/compact keep the plan, decisions, and important diffs`. |
| **Hermes `0.19.0`** | `/queue <prompt>` or `/q <prompt>` queues one full next turn.<br>`/busy queue` makes ordinary **Enter** submissions queue whenever Hermes is busy. | `/steer <prompt>` injects after the next tool call.<br>`/busy steer` makes ordinary **Enter** submissions steer while busy. | The default is `/busy interrupt`: type replacement instructions and press **Enter** while Hermes is busy to redirect the active run. **Ctrl+C** cancels the current CLI turn. In CLI/TUI, `/stop` stops background processes; on messaging gateways, `/stop` can also interrupt the active agent. | `/goal <objective>` starts it.<br>`/goal status`, `/goal show`, `/goal draft <objective>`, `/goal pause`, `/goal resume`, `/goal clear`.<br>Also supports `/goal wait <pid>`, `/goal unwait`, and `/subgoal`. | No native `/loop`. Use `/cron` in-session or, from the shell:<br>`hermes cron create "every 5m" "Check whether the deploy finished" --name "Deploy check" --deliver local` | Canonical command: `/compress`.<br>The installed `0.19.0` build also accepted `/compact` as an alias (**locally verified**).<br>`/compress <focus>` preserves a topic.<br>`/compress here 2` keeps the newest two exchanges verbatim.<br>`--preview` was also **locally verified** in the installed build. |
| **OpenCode `1.18.5`** | The normal TUI does not expose a distinct “submit this new prompt as deferred queue” gesture. Its API/SDK supports `delivery: "queue"`. **Ctrl+X, Q** manages prompts already pending. | Press **Enter** during an active run. The inspected `v1.18.5` core defaults prompt delivery to `steer`. | Press **Esc once** to interrupt the active session, then submit replacement instructions. | No native `/goal`. | No native `/loop`; use an external scheduler or custom integration. | `/compact` or `/summarize`.<br>Shortcut: **Ctrl+X, C**. |
| **OpenClaw `2026.3.13`** | `/queue followup` makes each new message a separate later turn.<br>`/queue collect` coalesces waiting messages into one follow-up; this was the installed version's default.<br>`/queue reset` restores the configured default. | `/queue steer`, then send guidance as a normal message. In installed `2026.3.13`, `/steer <id> <message>` targeted a subagent; the newer top-level `/steer <message>` syntax was not present. | Set `/queue interrupt`, then send the replacement: the active run is aborted and the newest message runs. Use `/queue reset` afterward if interruption should not remain the default. Alternatively, send `/stop`, then the replacement. | Not available in installed `2026.3.13`. Newer OpenClaw releases document `/goal <objective>` or `/goal start <objective>`, plus `status`, `edit`, `pause`, `resume`, `complete`, `block`, and `clear`. | No native `/loop`. Use Gateway cron:<br>`openclaw cron add --name "Deploy check" --every 5m --session isolated --message "Check whether the deploy finished" --announce` | `/compact [instructions]`, for example `/compact Focus on decisions and unfinished work`. |

## Copy-paste examples

### Codex

```text
/goal Get the test suite green and preserve existing API behavior
```

While it runs:

```text
Enter  → steer the current run
Tab    → queue a separate next-turn message
Esc    → interrupt the current run (locally verified in 0.145.0)
```

### Claude Code

```text
/goal npm test exits 0 and npm run lint is clean
/loop 5m check whether the deployment has finished
/compact retain the implementation plan, test results, and unresolved risks
```

Claude Code's `/goal` and `/loop` are intentionally different:

- `/goal` starts another turn as soon as the prior turn finishes and stops when its evaluator confirms the completion condition.
- `/loop` waits for a time interval between runs and continues until stopped, completed, or its scheduled-task lifetime expires.

### Hermes

```text
/queue After the current task, write a concise changelog
/steer Use the smaller patch and do not modify public interfaces
/busy interrupt
/goal draft Finish the migration with all tests passing
/compress here 2
```

Timed repetition:

```bash
hermes cron create "every 5m" \
  "Check whether the deployment finished and report its state" \
  --name "Deploy check" \
  --deliver local
```

### OpenCode

```text
/compact
/summarize
```

```text
Enter       → steer while an agent run is active
Esc         → interrupt the active session
Ctrl+X, Q   → manage pending prompts
Ctrl+X, C   → compact
```

For programmatic queueing, set the prompt's delivery mode to `queue` instead of the default `steer`.

### OpenClaw `2026.3.13`

Queue without steering:

```text
/queue followup
```

Steer future messages:

```text
/queue steer
```

Make the next new message replace the current run:

```text
/queue interrupt
```

After sending the replacement:

```text
/queue reset
```

Timed repetition:

```bash
openclaw cron add \
  --name "Deploy check" \
  --every 5m \
  --session isolated \
  --message "Check whether the deployment finished" \
  --announce
```

## Important version and surface caveats

1. **OpenCode interrupt correction:** in `v1.18.5`, the session interrupt binding is a single **Esc**, not “Esc twice.” The two-press description in the earlier draft was incorrect.
2. **Codex foreground interruption:** **Esc** interruption was observed directly in installed Codex `0.145.0`, but the linked public command page does not clearly document that exact foreground-interrupt behavior. Treat it as locally verified and version-specific.
3. **Claude slash-command queueing:** ordinary text steering is documented. Automatic deferral of slash commands submitted while Claude is responding was observed in installed `2.1.218`, but is not stated as clearly in the public docs; treat it as locally verified.
4. **Hermes undocumented conveniences:** `/compact` as an alias for `/compress` and the compaction `--preview` option were verified in the installed `0.19.0` build, but may not appear in the public command reference.
5. **OpenClaw version drift:** current online OpenClaw documentation describes newer behavior where queue mode defaults to `steer`, top-level `/steer <message>` targets the current run, and `/goal` is built in. Installed `2026.3.13` instead defaulted to `collect`, had `/steer <id> <message>` for subagents, and had no `/goal`. Those older-version statements are based on local help, bundled documentation, and command-registry inspection.
6. **Hermes `/stop`:** in CLI/TUI it is for background processes. Use **Ctrl+C**, `/busy interrupt`, or replacement text submitted while busy for the foreground run. Messaging-gateway behavior differs.
7. **OpenCode queueing:** `delivery: "queue"` exists in the API/SDK, but the standard TUI does not expose a distinct queue-submit gesture for a newly composed prompt. The queued-prompts shortcut manages pending entries.
8. **Compaction is lossy summarization:** all five tools may omit low-priority historical detail during compaction. Put durable repository rules in `AGENTS.md`, `CLAUDE.md`, or the tool's equivalent rather than relying only on chat history.
9. **Avoid ephemeral claims:** statements about being ahead of or behind upstream should include exact commit hashes and a timestamp or be omitted, because they become stale immediately.

## Verification sources

### Codex

- [Codex developer commands and interactive shortcuts](https://learn.chatgpt.com/docs/developer-commands?surface=cli)
- Installed TUI `0.145.0` was launched to confirm its active-run **Esc** interruption behavior.

### Claude Code

- [Interrupt and steer](https://code.claude.com/docs/en/how-claude-code-works#interrupt-and-steer)
- [Commands reference](https://code.claude.com/docs/en/commands)
- [Goals](https://code.claude.com/docs/en/goal)
- [Scheduled tasks and `/loop`](https://code.claude.com/docs/en/scheduled-tasks)
- [Keyboard shortcuts](https://code.claude.com/docs/en/keybindings)
- Slash-command deferral while responding was locally tested in installed `2.1.218`.

### Hermes

- [Slash commands reference](https://hermes-agent.nousresearch.com/docs/reference/slash-commands)
- [Persistent goals](https://hermes-agent.nousresearch.com/docs/user-guide/features/goals)
- [Scheduled tasks](https://hermes-agent.nousresearch.com/docs/user-guide/features/cron)
- The installed `0.19.0` command registry and handlers were inspected to verify `/compact`, `/busy`, `/goal`, `/queue`, `/steer`, compaction options, and CLI `/stop` behavior.

### OpenCode

- [TUI commands](https://opencode.ai/docs/tui/)
- [Keybindings](https://opencode.ai/docs/keybinds/)
- [OpenCode source at `v1.18.5`](https://github.com/anomalyco/opencode/tree/v1.18.5) was inspected to verify the single-**Esc** session interrupt binding, default `steer` delivery, API-level `queue` delivery, queued-prompts management, compaction shortcut, and absence of native `/goal` and `/loop` commands.

### OpenClaw

- [Command queue](https://docs.openclaw.ai/queue)
- [Slash commands](https://docs.openclaw.ai/tools/slash-commands)
- [Steering](https://docs.openclaw.ai/tools/steer)
- [Goals in newer releases](https://docs.openclaw.ai/tools/goal)
- [Cron and scheduled tasks](https://docs.openclaw.ai/cron)
- [Compaction](https://docs.openclaw.ai/concepts/compaction)
- Installed `2026.3.13` help, bundled documentation, and command registry were inspected to distinguish its behavior from newer online documentation.
