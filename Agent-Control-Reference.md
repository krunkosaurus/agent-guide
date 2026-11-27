# Agent control reference

Run and subagent controls verified 2026-08-22 (Antigravity CLI 2026-11-27). Fresh conversations checked 2026-09-06 (Antigravity CLI 2026-11-27).
Start fresh lists its own checked version in each instruction; other controls use the agent's listed version.
Check your own build before trusting a gesture.

> Generated from `index.html` by `gen-reference.mjs`. Edit the card, not this file.

## Run and subagent versions

| Tool | Version |
| --- | --- |
| Claude Code | `2.1.220` |
| Codex | `0.145.0` |
| Antigravity CLI | `1.5.18` |
| DeepSeek Harness | `0.1.1-rc.2` |
| Hermes | `0.19.0` |
| Pi | `0.84.2` |
| Grok Build | `1.0.4` |
| Goose | `1.47.0` |
| OpenCode | `1.18.5` |
| OpenClaw | `2026.7.1-2` |

## What Enter actually does

Press Enter while the agent is working: five of the ten steer the run in
flight, Antigravity CLI, DeepSeek Harness, and Grok Build queue a follow-up,
Hermes interrupts it, and the Goose CLI has no mid-run submission. Those
differences are why this table exists.

| Agent | Cancel & override | Queue | Steer | Goal | Loop | Compact | Start fresh | Open source? |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Claude Code** | `Esc` | — | `Enter` | `/goal` | `/loop 5m` | `/compact` | `/clear` | [No](https://github.com/anthropics/claude-code/blob/main/LICENSE.md) · Proprietary |
| **Codex** | `Esc` | `Tab` | `Enter` | `/goal` | — | `/compact` | `/clear` | [Yes](https://github.com/openai/codex) · Apache-2.0 |
| **Antigravity CLI** | `Esc` | `Enter` | `Alt+M` | `/goal` | `/schedule` | `/compact` | `/clear` | [No](https://antigravity.google/terms) · Proprietary |
| **DeepSeek Harness** | `Stop` | `Enter` | `Cmd/Ctrl+Enter` | `/goal` | — | `/compact` | `New Session` | [Yes](https://github.com/deepseek-ai/deepseek-harness) · MIT |
| **Hermes** | `Enter` | `/queue` | `/steer` | `/goal` | — | `/compress` | `/new` | [Yes](https://github.com/NousResearch/hermes-agent) · MIT |
| **Pi** | `Esc` | `Alt+Enter` | `Enter` | — | — | `/compact` | `/new` | [Yes](https://github.com/earendil-works/pi) · MIT |
| **Grok Build** | `Ctrl+Enter` | `Enter` | `follow_up_behavior = "steer"` | `/goal` | `/loop 5m` | `/compact` | `/new` | [Yes](https://github.com/xai-org/grok-build) · Apache-2.0 |
| **Goose** | `Ctrl+C` | — | — | `/goal` | — | `/compact` | `/new` | [Yes](https://github.com/aaif-goose/goose) · Apache-2.0 |
| **OpenCode** | `Esc` | — | `Enter` | — | — | `/compact` | `/new` | [Yes](https://github.com/anomalyco/opencode) · MIT |
| **OpenClaw** | `/queue interrupt` | `/queue followup` | `/steer` | `/goal` | — | `/compact` | `/new` | [Yes](https://github.com/openclaw/openclaw) · MIT |

- **Cancel & override** — Stop or redirect. Newest instructions win.
- **Queue** — Saved for a separate turn after the run finishes.
- **Steer** — Added to the run in flight, at its next safe boundary.
- **Goal** — Keep starting turns until a condition is met.
- **Loop** — Repeat a prompt on a timer or schedule.
- **Compact** — Summarize old history to free context. Files untouched.
- **Start fresh** — Begin with empty chat context. Project files and saved rules stay in place.
- **Open source?** — Whether the shipped CLI codebase has an open-source license.

### Claude Code `2.1.220`

#### Cancel & override: `Esc`

*Esc Esc to get the text back*

One Esc cancels the running tool or turn immediately, and the conversation keeps everything already finished, so you type the replacement yourself. Esc Esc is the separate gesture: it rewinds to an earlier point and prefills that message back into the composer for editing, optionally restoring the files Claude edited along with it.

> **Trap.** One Esc does not hand your text back. Only the double press prefills the composer.

> **Note.** 2.1.220 ships the tips “Double-tap esc to rewind the conversation to a previous point in time” and “Double-tap esc to rewind the code and/or conversation”, and carries internal state for “the rewind target and composer prefill for edit”. Rewinding does not undo files you edited manually or through Bash.

#### Queue: no native support — *verified in build*

*prompt the plan, or /steer and say do it after*

No native way to hold several messages and have them run as separate turns, each starting only once the previous one finishes. Enter while Claude is working does stack messages, and Up edits them, but the whole pending set is handed over in a single batch rather than one entry per turn, so five queued messages become one turn carrying five messages. Two workarounds. Before the run, put every step in one prompt as an ordered list and say each must be finished before the next begins. Mid-run, steer and say to do it after: open by withholding action, name the work as later, and ask for it on the todo list, because the todo list rather than the prompt queue is what carries items across the turn boundary. Where Hermes and OpenClaw spell that gesture /steer, Claude Code spells it as an ordinary Enter, since 2.1.220 registers no /steer command of its own.

> **Trap.** Ctrl+S stashes the draft. It does not queue or submit it. There is also no /queue here; that one belongs to other rows of this card.

> **Note.** 2.1.220 ships the hints “Hit Enter to queue up additional messages while Claude is working” and “Press up to edit queued messages”, and its internal command queue holds slash commands and ordinary prompts together. The drain path passes the entire pending array into one call, which is why the batch, not the per-turn split, is the verified part.

```text
Do these strictly in order, finishing each
before starting the next:
1. …
2. …

— or, once the run is already going —

Don't act on this yet. When the current task is
fully done and verified, then do these in order.
Add them to your todo list now so they persist:
1. …
2. …
```

#### Steer: `Enter`

*read at the next tool boundary*

Type the correction and press Enter. Claude reads it as soon as the current tool action completes and adjusts before deciding its next step.

#### Goal: `/goal`

*clear · stop · off · reset*

/goal <completion condition> starts or replaces the goal. Bare /goal shows status. /goal clear stops it, and stop, off, reset, none, and cancel are clear aliases in the tested version. A goal starts another turn as soon as the prior turn finishes, and stops when its evaluator confirms the condition.

```text
/goal npm test exits 0 and npm run lint is clean
```

#### Loop: `/loop 5m`

*the only native loop*

/loop 5m <prompt> repeats on a fixed interval. /loop <prompt> lets Claude choose the delay. Bare /loop runs its maintenance prompt. Press Esc while it waits to stop it. Unlike /goal, a loop waits between runs and continues until stopped, completed, or its scheduled-task lifetime expires.

```text
/loop 5m check whether the deployment has finished
```

#### Compact: `/compact`

*takes instructions*

/compact accepts optional instructions describing what to preserve.

```text
/compact retain the implementation plan, test results, and unresolved risks
```

#### Start fresh: `/clear`

*2.1.259 · CLI · Checked 2026-09-06*

*/clear → Starts a new conversation*

Run /clear to start with empty conversation context. Project instructions and settings still apply. An optional name after /clear labels the conversation you are leaving, not the new one.

Also starts fresh: `/new`, `/reset`.

**Previous conversation.** Use /resume to reopen the previous conversation. In the same process, the rewind menu also offers the previous session.

[Commands reference](https://code.claude.com/docs/en/commands)

### Codex `0.145.0`

#### Cancel & override: `Esc` — *verified in build*

*one press, but it depends when*

Press Esc during the active run to interrupt it, then type and submit the replacement. Esc means something different once the run has stopped: with the composer empty, a single Esc steps back and prefills your last message for editing, and Enter confirms. So Codex needs one press where Claude Code needs two, but only from an empty composer.

> **Trap.** Do not use /stop. It stops background terminals, not the foreground agent turn.

> **Note.** Foreground interruption was observed directly in 0.145.0, but the linked public command page does not clearly document that exact behavior. The step-back gesture is carried in the installed binary as “When the composer is empty, press Esc to step back and edit your last message; Enter confirms.”

#### Queue: `Tab`

While Codex is working, type the follow-up and press Tab. This queues prompts, slash commands, and shell commands for the next turn.

#### Steer: `Enter`

While Codex is working, type your guidance and press Enter.

#### Goal: `/goal`

*edit · pause · resume · clear*

/goal <objective> sets it. Bare /goal shows it. /goal edit, /goal pause, /goal resume, and /goal clear manage it.

```text
/goal Get the test suite green and preserve existing API behavior
```

#### Loop: no native support

*use /goal instead*

No native /loop in this CLI. Use /goal for outcome-driven repetition, or an external scheduler or Codex automation for timed work.

#### Compact: `/compact`

*then confirm*

Run /compact, then confirm. No focus argument is documented for this version.

#### Start fresh: `/clear`

*0.153.4 · CLI · Checked 2026-09-06*

*/clear → New chat + clears the terminal*

Both /clear and /new start a fresh chat inside the running CLI. /clear also clears the terminal view; /new leaves that view in place. A name after either command names the new chat.

> **Note.** Ctrl+L only clears the terminal view. It keeps the current conversation context.

Also starts fresh: `/new`.

**Previous conversation.** Use /resume to return to a saved chat.

[Clear and new chat](https://developers.openai.com/codex/cli/slash-commands#clear-the-terminal-and-start-a-new-chat-with-clear)

### Antigravity CLI `1.5.18`

#### Cancel & override: `Esc`

*or Ctrl+C · /rewind rolls back*

Press Esc (or Ctrl+C) during an active run to halt the current turn immediately and return focus to the prompt box, then submit your replacement. Pressing Esc twice on an idle prompt clears the draft. To undo earlier turns instead of merely stopping, run /rewind (alias /undo) to roll back the conversation to a previous message.

> **Trap.** Esc is disabled while an inline file-edit diff review prompt is open; accept or reject that edit first. When nothing is running, pressing Ctrl+C twice exits the CLI.

> **Note.** Both Esc and Ctrl+C map to cli.escape in agy 1.5.18, and cli.escape cannot be disabled in keybindings.json. The inline edit prompt explicitly warns “Esc disabled during file edits”.

#### Queue: `Enter`

*the shipped default · Up edits*

While agy is working, type a follow-up and press Enter. With queuedMessages set to "queue" (the shipped default in /config under Queued Messages), the message waits until the current turn finishes. Press Up (or k on the top line in Vim Normal mode) to pull queued messages back into the prompt editor. If you switched Queued Messages to Send Immediately, press Alt+M to queue a single message instead.

> **Trap.** Queued messages also wait while non-daemon background tasks or subagents from the turn are still active. If a turn fails with an error, queued messages stay parked until you send your next message rather than auto-retrying.

> **Note.** Verified in agy 1.5.18 and the ~/.gemini/antigravity-cli/settings.json schema: queuedMessages defaults to "queue" (described in /config as “Queue until after the current turn.”), and prompt.submit_alternate defaults to Alt+M.

#### Steer: `Alt+M` — *verified in build*

*or queuedMessages: "send-immediately"*

With the default Queue setting, type your guidance and press Alt+M to send it right away via prompt.submit_alternate: the message joins the current turn and the agent reads it after its current step. To make ordinary Enter steer every time, switch Queued Messages to Send Immediately in /config or set "queuedMessages": "send-immediately" in ~/.gemini/antigravity-cli/settings.json; Alt+M then flips to queueing one message instead. On macOS, Option+M works out of the box without enabling Option-as-Alt in your terminal.

> **Trap.** The public docs still describe send-immediately as interrupting the agent, and sending immediately while earlier messages are already queued flushes those queued messages into the turn ahead of the new one.

> **Note.** Verified in agy 1.5.18: the in-app /config hint for Send Immediately was corrected in v1.5.13 and reads “Send into the current turn; the agent reads it after its current step.” Under the hood it maps to MESSAGE_DELIVERY_STRATEGY_NEXT_INVOCATION (versus MESSAGE_DELIVERY_STRATEGY_WHEN_IDLE for queue). Set AGY_CLI_MAC_OPTION_AS_ALT=0 to disable the macOS Option-key default.

```text
{
  "queuedMessages": "send-immediately"
}
```

#### Goal: `/goal`

*no iteration cap · stop in chat*

/goal <objective> runs autonomously across turns without pausing for intermediate confirmation. Whenever the agent tries to finish, a goal stop hook blocks completion and forces an evidence audit against your request until every deliverable is verified. Only one goal is active per conversation; starting another /goal cancels the prior one. To cancel without replacing it, tell the agent to stop or cancel in a follow-up message.

> **Trap.** There is no /goal clear or /goal pause subcommand here, and there is no built-in iteration cap. Goal mode changes only stopping behavior, so normal tool permissions and artifact review prompts still pause for approval.

> **Note.** Verified against agy 1.5.18 and the /goal guide. Forked sessions and /btw side questions cancel any inherited goal at the fork point so they do not loop.

```text
/goal Migrate the auth package to OAuth2 and verify all unit and integration tests pass
```

#### Loop: `/schedule`

*timer or 5-field cron · /tasks cancels*

/schedule <when> <task> asks the agent to create a non-blocking one-shot timer (DurationSeconds, with optional early-cancel TimerCondition) or a recurring five-field cron schedule (CronExpression, optional MaxIterations and IsDaemon) in the current conversation. Each trigger wakes the agent with your prompt as a high-priority notification. Active timers and schedules appear in /tasks, where k kills an entry, or you can ask the agent to cancel them.

> **Trap.** There is no /loop command, and /schedule is scoped to the current conversation; non-daemon schedules stop with the task that created them. For recurring jobs that outlive a session, use Automations (/automation in the Antigravity App) or a sidecar.json.

```text
/schedule every 5 minutes for the next 30 minutes, check whether the deploy finished
```

#### Compact: `/compact`

*optional message · auto-compacts*

/compact summarizes earlier turns into a structured continuation checkpoint and stops without calling the agent again. /compact <message> guides the summary with your text and immediately continues working on that request in the same turn. Antigravity also compacts automatically near the context limit; set AGY_CLI_AUTO_COMPACT_OVERRIDE to a token count, shorthand (800K), or percentage (80%) to override the threshold, and inspect the result with /context. Press Esc or Ctrl+C while compacting to cancel cleanly.

> **Trap.** Only a leading /compact triggers compaction; if text or attachments appear before it, it is sent as a normal prompt. Bare /compact before the agent has finished one response does nothing.

```text
/compact Keep the OAuth findings, and now add unit tests for the new middleware
```

#### Start fresh: `/clear`

*1.5.18 · CLI · Checked 2026-11-27*

*/clear → Clears terminal + starts new conversation*

Run /clear or its alias /new to clear the terminal view and start a fresh conversation with empty history. Loaded workspace rules, skills, and settings stay active. /clear is interactive-only and is refused in headless print mode (-p).

> **Note.** Ctrl+L only refreshes and clears the terminal screen without resetting conversation context. /rewind (alias /undo) rolls back earlier turns in the same conversation, and /fork (alias /branch) clones the current thread.

Also starts fresh: `/new`.

**Previous conversation.** Earlier conversations stay saved in ~/.gemini/antigravity-cli/conversations (unpruned by default since v1.5.15). Use /resume (aliases /switch, /conversation) in the TUI, or launch with agy -c / --continue or agy -r / --conversation <id>.

[CLI commands reference](https://antigravity.google/docs/cli/reference#core-slash-commands) · [Resume conversations](https://antigravity.google/docs/cli/commands/resume)

### DeepSeek Harness `0.1.1-rc.2`

#### Cancel & override: `Stop`

*Web app · then send the replacement*

In the shipped Web app, click Stop generating. It cancels the active turn while preserving pending Queue messages; submit the replacement after the stop settles. The dsh command itself has no interactive terminal composer: dsh web launches the browser surface, while the headless profile runs one task and exits.

> **Trap.** Ctrl+C stops the dsh profile process. It is not the in-conversation interrupt.

#### Queue: `Enter`

*Web app default · FIFO Queue*

While a primary session is running, type the follow-up and press Enter. The default ui-conversation.busyEnter setting is Queue, so the message waits as a separate next turn. The Queue dock lets you edit, remove, or explicitly steer each waiting message; Cmd/Ctrl+Enter performs the other busy behavior.

> **Trap.** The send button also queues. An addressed continuable subagent is Queue-only, so neither Enter gesture steers its current turn.

#### Steer: `Cmd/Ctrl+Enter`

*Web app · swap with Enter in Settings*

With the shipped default, Cmd/Ctrl+Enter steers the message into the running primary session at its next step boundary. Set General → Enter behavior while busy to Steer to swap plain Enter and the modified gesture. With an empty draft, Cmd/Ctrl+Enter steers every still-queued message in FIFO order.

> **Trap.** Composer steering is best effort. If the current step window closes before admission, Harness preserves the message by queuing it for the next turn.

#### Goal: `/goal`

*Web app · edit · pause · resume · clear*

/goal <objective> creates and arms a durable same-session objective. Bare /goal shows its phase, activation, and round count; /goal edit, /goal pause, /goal resume, and /goal clear manage it. An unfinished goal must be edited or cleared explicitly rather than silently replaced.

> **Trap.** Of the shipped profiles, only Web exposes /goal through a command adapter. The headless profile has no slash-command surface.

#### Loop: no native support

*no shipped /loop · Schedule is opt-in*

The shipped base has no /loop and does not mount Schedule. A custom profile can enable the first-party Schedule plugin, whose model-facing schedule_create tool supports fixed-rate every_seconds intervals of at least five minutes. The shipped Standard and Code presets also expose ralph for fresh-agent outcome loops, but Ralph is foreground and not timer-based.

#### Compact: `/compact`

*Web app · idle only · no arguments*

Run argument-free /compact while the agent is idle. It summarizes one useful balanced older span, reports the replaced history-item count, and leaves newer queued prompts waiting until the durability checkpoint completes. Automatic pressure compaction remains available on surfaces without a command adapter.

> **Trap.** A busy /compact is refused rather than queued, and this command accepts no focus or range argument.

#### Start fresh: `New Session`

*0.1.1-rc.2 · Web · Checked 2026-09-06*

*/clear → No documented /clear command*

Click New Session in the Web sidebar, then choose the workspace and session options. The shipped Web interface provides this action for a fresh conversation; /clear is not a documented replacement for it.

> **Note.** The headless CLI has a different flow: each dsh --profile headless invocation creates a fresh persisted agent session for its task.

**Previous conversation.** Earlier sessions remain available in the workspace's session browser.

[New Session action](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.1.1-rc.2/packages/client/ui-sidebar/README.md) · [Headless CLI](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.1.1-rc.2/apps/cli/reference/README.md)

### Hermes `0.19.0`

#### Cancel & override: `Enter`

*default mode: /busy interrupt*

The default busy mode is /busy interrupt: type replacement instructions and press Enter while Hermes is busy, and the active run is redirected. Ctrl+C cancels the current CLI turn outright.

> **Trap.** In CLI and TUI, /stop stops background processes, not the foreground run. On messaging gateways, /stop can also interrupt the active agent.

#### Queue: `/queue`

*or /q · /busy queue*

/queue <prompt> or /q <prompt> queues one full next turn. /busy queue makes ordinary Enter submissions queue whenever Hermes is busy.

```text
/queue After the current task, write a concise changelog
```

#### Steer: `/steer`

*or /busy steer*

/steer <prompt> injects after the next tool call. /busy steer makes ordinary Enter submissions steer while busy.

```text
/steer Use the smaller patch and do not modify public interfaces
```

#### Goal: `/goal`

*draft · wait · /subgoal*

/goal <objective> starts it. /goal status, /goal show, /goal draft <objective>, /goal pause, /goal resume, and /goal clear manage it. Also supports /goal wait <pid>, /goal unwait, and /subgoal.

```text
/goal draft Finish the migration with all tests passing
```

#### Loop: no native support

*use /cron*

No native /loop. Use /cron in-session, or create a scheduled task from the shell.

```text
hermes cron create "every 5m" \
  "Check whether the deployment finished and report its state" \
  --name "Deploy check" \
  --deliver local
```

#### Compact: `/compress` — *verified in build*

*/compact is an alias*

The canonical command is /compress. /compress <focus> preserves a topic. /compress here 2 keeps the newest two exchanges verbatim.

> **Note.** Hermes 0.19.0 also accepted /compact as an alias, and accepted a --preview option. Neither appears clearly in the public command reference.

```text
/compress here 2
```

#### Start fresh: `/new`

*0.21.0 · CLI · Checked 2026-09-06*

*/clear → New session + clears the screen*

Use /new or /reset for a new session ID with empty history. /clear also clears the screen and starts a fresh session. Confirm the dialog when prompted. An optional name after /new names the new session.

> **Note.** /clear is a CLI command. In messaging gateways, use /new or /reset.

Also starts fresh: `/reset`, `/clear`.

**Previous conversation.** Use /resume or /sessions to find saved sessions.

[Session commands](https://github.com/NousResearch/hermes-agent/blob/79445a49/website/docs/reference/slash-commands.md)

### Pi `0.84.2`

#### Cancel & override: `Esc` — *verified in build*

*aborts · restores queued drafts*

Press Escape during an active run. Pi aborts it and restores any queued steering or follow-up messages to the editor, where you can edit and resubmit them.

> **Trap.** Once the run is no longer active, a second Escape opens /tree by default. That is session navigation, not a second-stage interrupt.

> **Note.** Verified against Pi 0.84.2 and its bundled message-queue and keybinding guides.

#### Queue: `Alt+Enter` — *verified in build*

*follow-up after all work*

While Pi is working, type a message and press Alt+Enter. Pi holds it as a follow-up until the agent finishes all current work. Alt+Up pulls queued messages back into the editor. followUpMode defaults to one-at-a-time; set it to all to deliver every queued follow-up together.

> **Trap.** Windows Terminal reserves Alt+Enter for fullscreen by default. Remap that terminal shortcut before relying on Pi's follow-up key.

#### Steer: `Enter` — *verified in build*

*after current tool calls*

Submit while Pi is working. It queues a steering message and delivers it after the current assistant turn finishes executing its tool calls, before the next model step. steeringMode defaults to one-at-a-time and can be changed to all.

#### Goal: no native support — *verified in build*

*extension or plan-file workflow*

No native /goal. Pi deliberately keeps plans and persistent orchestration out of core; use a file such as TODO.md, write an extension, or install a Pi package.

> **Note.** The 0.84.2 core command list has no /goal, and its philosophy explicitly omits plan mode and built-in to-dos.

#### Loop: no native support — *verified in build*

*tmux, extension, or scheduler*

No native /loop and no background-bash manager. Pi recommends tmux for visible long-running work; use an extension or external scheduler for recurring prompts.

#### Compact: `/compact` — *verified in build*

*takes instructions · automatic by default*

/compact accepts optional instructions. Automatic compaction is enabled by default and runs proactively near the context limit or after an overflow, then retries. The full JSONL history remains on disk and /tree can revisit it.

```text
/compact preserve decisions, test results, and unfinished work
```

#### Start fresh: `/new`

*0.85.1 · CLI · Checked 2026-09-06*

*/clear → Not a built-in command*

Run /new to start a fresh session with empty conversation history. Pi does not ship a /clear alias. Installed extensions can add a command with that name, so its behavior depends on the extension.

> **Note.** Ctrl+L opens Pi's model picker. /compact preserves a summary in the current session; it is not a fresh start.

**Previous conversation.** The old session remains on disk. Use /resume to reopen it.

[Session commands](https://pi.dev/docs/latest/sessions) · [Built-in command registry](https://github.com/earendil-works/pi/blob/v0.85.1/packages/coding-agent/src/core/slash-commands.ts)

### Grok Build `1.0.4`

#### Cancel & override: `Ctrl+Enter` — *verified in build*

*send now · Ctrl+I*

Type the replacement and press Ctrl+Enter during an active turn. Grok cancels the current turn and runs that message next; background tasks, subagents, and the rest of the prompt queue keep running. Ctrl+I is the default alternate.

> **Trap.** The primary shortcut depends on the terminal: Apple Terminal uses Ctrl+O, while VS Code, Cursor, Windsurf, and Zed use Ctrl+L. In fullscreen vim mode Esc does not cancel, so use Ctrl+C or send now.

> **Note.** Read from the keyboard guide bundled in Grok 1.0.4. Esc also cancels in the default screen modes and preserves the draft, but send now is the single gesture that both cancels and submits the replacement.

#### Queue: `Enter` — *verified in build*

*the shipped default*

While Grok is working, type a follow-up and press Enter. With [ui].follow_up_behavior = "queue", the default, it becomes a separate turn after the current one finishes. /queue lists waiting prompts and Ctrl+; opens the queue pane. Press Enter again on the now-empty composer to cancel the current turn and send the top queued prompt immediately.

> **Trap.** If Grok is blocked waiting on background work or a subagent, a new Enter submission is delivered immediately instead of waiting; the TUI shows that exception in its status hint.

> **Note.** Read from the follow-up behavior guide bundled in Grok 1.0.4.

#### Steer: `follow_up_behavior = "steer"` — *verified in build*

*then use Enter*

Set [ui].follow_up_behavior to "steer", or choose Steer in Settings. Mid-run Enter still creates a visible queue row, but Grok injects it at the next tool or model safe gap instead of waiting for a new turn.

```text
[ui]
follow_up_behavior = "steer"
```

#### Goal: `/goal` — *verified in build*

*status · pause · resume · clear*

/goal <objective> starts an autonomous goal that keeps working across rounds. status, pause, resume, and clear manage it; --budget <tokens> adds a token cap. Grok marks it complete only after an independent evidence review accepts the claim; otherwise it stays active or pauses with concrete gaps.

```text
/goal Get the test suite green without changing the public API
```

#### Loop: `/loop 5m` — *verified in build*

*fires now, then repeats*

/loop [interval] <prompt> creates a recurring task. Intervals accept seconds with a 60-second minimum, minutes, hours, or days; the first run fires immediately, each later firing starts a new turn, and the task expires after seven days. It appears in /tasks and can be cancelled from the tasks pane.

```text
/loop 5m check whether the deployment has finished
```

#### Compact: `/compact` — *verified in build*

*takes instructions · auto at 85%*

/compact accepts an optional note describing what to retain. Grok also compacts automatically when context reaches 85 percent by default.

```text
/compact retain decisions, test results, and unfinished work
```

#### Start fresh: `/new`

*1.0.4 · CLI · Checked 2026-09-06*

*/clear → Alias for /new*

Run /new or /clear. Both invoke the same new-session action and start a fresh conversation.

Also starts fresh: `/clear`.

**Previous conversation.** Use /resume to select an earlier session from disk.

[New and resume](https://github.com/xai-org/grok-build/blob/72a61251fcffb464bcc687aeb5a998e5a98ec0c9/crates/codegen/xai-grok-pager/docs/user-guide/04-slash-commands.md#new)

### Goose `1.47.0`

#### Cancel & override: `Ctrl+C`

*interrupt, then type the replacement*

Press Ctrl+C while Goose is processing. It cancels the current request, returns control to the prompt, and asks what you want it to do; type the replacement and press Enter as a separate step.

> **Trap.** At an idle prompt Ctrl+C is context-sensitive: it clears a nonempty draft, while an empty prompt uses it to exit the session. The interrupt behavior applies only while a request is active.

#### Queue: no native support

*CLI has no message queue*

The Goose Desktop app can queue messages, but the CLI cannot. Its line editor is not active while a request runs, so there is no supported way to submit several prompts as separate later turns.

> **Trap.** Do not treat terminal type-ahead as a Goose queue. The CLI has no queue cards, ordering controls, or queue lifecycle.

#### Steer: no native support — *verified in build*

*interrupt first with Ctrl+C*

The CLI exposes no in-flight steering submission. Interrupt with Ctrl+C, wait for the prompt to return, then submit the correction; that starts from the interruption point rather than injecting guidance at the next tool boundary.

> **Note.** Verified in the 1.47.0 CLI control loop: while the agent response streams, stdin is used only for the Ctrl+C signal. The next prompt is read after processing stops.

#### Goal: `/goal` — *verified in build*

*off · clear · none · stronger /grind*

/goal <description> sets an objective and starts working immediately. Before a tool-free finish, Goose adds a hidden check asking whether the goal is fully met and continues if work remains. Bare /goal shows the current objective; /goal off, clear, or none clears it. /grind uses the same syntax but keeps nudging until the session's max-turns limit.

> **Trap.** Goal state belongs to the running agent instance; it is not durable session metadata restored after restarting the CLI.

```text
/goal Get the test suite green without changing the public API
```

#### Loop: no native support

*use goose schedule*

No native /loop command. Goose's scheduler can run a recipe repeatedly from a 5-, 6-, or 7-field cron expression; goose schedule list, remove, and run-now manage it.

```text
goose schedule add \
  --schedule-id deploy-check \
  --cron "*/5 * * * *" \
  --recipe-source deploy-check.yaml
```

#### Compact: `/compact`

*confirm · auto at 80%*

/compact asks for confirmation, then summarizes the active conversation. /summarize remains a deprecated alias. Goose also compacts automatically at 80 percent of the model context limit by default; GOOSE_AUTO_COMPACT_THRESHOLD changes or disables that threshold.

> **Trap.** /compact does not accept preservation instructions in this build. Customize the compaction.md prompt template if you need different summarization behavior.

#### Start fresh: `/new`

*1.47.0 · CLI · Checked 2026-09-06*

*/clear → Empties the current saved session*

Use /new to create a separate session in the same process, keeping the current provider, model, and extensions. /clear instead replaces the current session's stored conversation with an empty one and resets its token counts.

> **Trap.** Use /new when you want to keep the old conversation. /clear is not an alias and does not preserve that session's saved chat. Providers that manage their own context can reject both controls.

**Previous conversation.** The previous session stays stored when you use /new.

[CLI commands](https://github.com/aaif-goose/goose/blob/v1.47.0/crates/goose-cli/src/session/input.rs) · [Clear and new behavior](https://github.com/aaif-goose/goose/blob/v1.47.0/crates/goose-cli/src/session/mod.rs)

### OpenCode `1.18.5`

#### Cancel & override: `Esc` — *verified in build*

*one press*

Press Esc once to interrupt the active session, then submit your replacement instructions.

> **Trap.** One press, not two. A second Esc does nothing useful here, unlike Claude Code where the double press is its own gesture.

> **Note.** In the 1.18.5 keymap as session_interrupt, bound to escape and described as “Interrupt current session”.

#### Queue: no native support — *verified in build*

*must use opencode --mini*

The normal TUI does not expose a distinct gesture for submitting a new prompt as a deferred queue entry, so reach for the minimal interface with opencode --mini. Underneath, 1.18.5 carries a Follow-up behavior setting whose description reads “Choose whether follow-up prompts steer immediately or wait in a queue”, with queue and steer as the two options and steer as the shipped default. Once follow-ups queue, a dock collects them with Send now and Edit controls. The API and SDK expose the same choice as delivery: "queue". Ctrl+X, Q manages prompts that are already pending.

> **Trap.** Ctrl+X then Q is listed twice in the default keymap: once as session_queued_prompts and once among the app_exit bindings. If it quits on you rather than opening the queue, that collision is why.

> **Note.** --mini is a real flag in 1.18.5, documented as “start the minimal interactive interface”. The follow-up queue setting and its dock were read out of the same binary, but nothing there tied the queue to --mini specifically, so treat the flag as the reported route rather than a verified requirement. Ctrl+X then Q is confirmed as session_queued_prompts, “Manage queued prompts”.

#### Steer: `Enter`

Press Enter during an active run. The inspected v1.18.5 core defaults prompt delivery to steer.

#### Goal: no native support

*not available*

No native /goal in this CLI.

#### Loop: no native support

*external scheduler*

No native /loop. Use an external scheduler or a custom integration.

#### Compact: `/compact` — *verified in build*

*or /summarize · ⌃X C*

/compact or /summarize. The keyboard shortcut is Ctrl+X, then C.

> **Note.** In the 1.18.5 keymap as session_compact, bound to <leader>c, where the leader itself defaults to ctrl+x.

#### Start fresh: `/new`

*1.18.11 · TUI · Checked 2026-09-06*

*/clear → Alias for /new*

Run /new or /clear to start a new session. With the default leader key, the keyboard equivalent is Ctrl+X, then N.

Also starts fresh: `/clear`.

**Previous conversation.** Use /sessions, /resume, or /continue to switch back to a saved session.

[New session](https://opencode.ai/docs/tui/#new) · [Session picker](https://opencode.ai/docs/tui/#sessions)

### OpenClaw `2026.7.1-2`

#### Cancel & override: `/queue interrupt`

*then /queue reset*

Set /queue interrupt, then send the replacement: the active run for that session is aborted and the newest message runs. /queue reset, or its synonym /queue default, clears the session override afterward. Alternatively send /stop, which aborts the current run on its own.

#### Queue: `/queue followup`

*the default is now steer*

/queue followup stops steering and enqueues each message as its own later agent turn once the current run ends. /queue collect also stops steering but coalesces the waiting messages into a single follow-up turn after the quiet window, draining them individually only when they target different channels or threads. /queue reset or /queue default clears the session override.

> **Note.** On an older build this differs: 2026.3.13 shipped collect as the default. 2026.7.1-2 documents mode: “steer”, alongside debounceMs 500, cap 20, and drop: “summarize”.

#### Steer: `/steer`

*or /tell · now a real command*

/steer <message> injects guidance into the active run for the current session, and /tell is its alias. Steering is also the shipped default for ordinary messages, so plain text sent mid-run steers unless the mode was changed. Pending steering messages are delivered after the current assistant turn finishes executing its tool calls, before the next model call.

> **Note.** On an older build this differs: in 2026.3.13 the only /steer was /steer <id> <message>, aimed at a subagent, with no top-level form at all. If your /steer complains about a missing id, that is the build you are on.

```text
/steer prefer the smaller patch and keep the tests focused
```

#### Goal: `/goal`

*start · pause · resume · complete*

/goal start <objective> creates one, and the start keyword is optional because any text after /goal that is not a known action word is treated as a new objective. Bare /goal shows status. edit, pause, resume, complete, block, and clear manage it. A goal is durable session state: it moves with the session key, survives process restarts, and appears in the TUI footer.

> **Note.** On an older build this is missing entirely: 2026.3.13 had no /goal in its help, its bundled documentation, or its command registry. It arrived in the releases since.

```text
/goal start get CI green for PR 87469 and push the fix
```

#### Loop: no native support

*use gateway cron*

No native /loop. Use Gateway cron from the shell.

> **Note.** In 2026.7.1-2, slash-commands.md still lists no /loop, and cron add still accepts --name, --every, --session <main|isolated>, --message, and --announce.

```text
openclaw cron add \
  --name "Deploy check" \
  --every 5m \
  --session isolated \
  --message "Check whether the deployment finished" \
  --announce
```

#### Compact: `/compact`

*takes instructions*

/compact accepts optional instructions describing what to preserve.

```text
/compact Focus on decisions and unfinished work
```

#### Start fresh: `/new`

*2026.7.1-2 · TUI · Checked 2026-09-06*

*/clear → Not a listed TUI session command*

In this TUI version, /new creates a fresh, isolated session under a new key. /reset resets the current session key in place. /clear is not listed as a built-in session control.

> **Trap.** /new leaves other TUI clients on the old session alone. /reset acts on the current key, so these two commands are not interchangeable in a shared TUI session.

**Previous conversation.** Use /sessions or the session picker to return to another session key.

[TUI session lifecycle](https://github.com/openclaw/openclaw/blob/v2026.7.1-2/docs/web/tui.md#slash-commands)

## When it hands the work to someone else

Nine of the ten ship subagents, and those nine spawn them the same way:
the model decides. Pi deliberately leaves subagents to extensions. What
separates the tools is whether you can watch a child work, or only read what it
chose to report when done.

| Agent | Spawn | Concurrency | Roster | Inspect | Stop | Define | Open source? |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Claude Code** | `Task tool` | `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS` | `/tasks` | `/tasks` | `/tasks` | `.claude/agents/*.md` | [No](https://github.com/anthropics/claude-code/blob/main/LICENSE.md) · Proprietary |
| **Codex** | `spawn_agent` | `multi_agent.max_concurrent_subagents` | `/agent` | `/agent` | `close_agent` | `default_subagent_model` | [Yes](https://github.com/openai/codex) · Apache-2.0 |
| **Antigravity CLI** | `invoke_subagent` | — | `/agents` | `Enter` | `k` | `.agents/agents/*.md` | [No](https://antigravity.google/terms) · Proprietary |
| **DeepSeek Harness** | `subagent` | `maxParallelToolCalls` | `list_agents` | `N subagents` | `Stop` | `agent.cordis.yml` | [Yes](https://github.com/deepseek-ai/deepseek-harness) · MIT |
| **Hermes** | `delegate_task` | `delegation.max_concurrent_children` | `/agents` | `tail -f` | `/stop` | `delegate_task(model:)` | [Yes](https://github.com/NousResearch/hermes-agent) · MIT |
| **Pi** | — | — | — | `Ctrl+O` | `Ctrl+C` | `.pi/agents/*.md` | [Yes](https://github.com/earendil-works/pi) · MIT |
| **Grok Build** | `spawn_subagent` | `subagents.max_concurrent` | `/tasks` | `Enter` | `x` | `.grok/agents/*.md` | [Yes](https://github.com/xai-org/grok-build) · Apache-2.0 |
| **Goose** | `delegate` | `GOOSE_MAX_BACKGROUND_TASKS` | `Background tasks` | `load(peek: true)` | `load(cancel: true)` | `.goose/agents/*.md` | [Yes](https://github.com/aaif-goose/goose) · Apache-2.0 |
| **OpenCode** | `Task tool` | — | `→ / ←` | `↑` | `Esc` | `opencode agent create` | [Yes](https://github.com/anomalyco/opencode) · MIT |
| **OpenClaw** | `sessions_spawn` | `agents.defaults.subagents.maxConcurrent` | `/subagents list` | `/subagents log` | `/stop` | `agents.defaults.subagents.model` | [Yes](https://github.com/openclaw/openclaw) · MIT |

- **Spawn** — What starts a subagent, and whether you get a say.
- **Concurrency** — The cap on how many run at once, and where it is set.
- **Roster** — See which are running, idle, or finished.
- **Inspect** — Watch or read what a subagent actually did.
- **Stop** — Halt one, or all of them.
- **Define** — Give a subagent its model, tools, and identity.
- **Open source?** — Whether the shipped CLI codebase has an open-source license.

### Claude Code `2.1.220`

#### Spawn: `Task tool` *(model-invoked)* — *verified in build*

*backgrounded by default*

There is no spawn command to type. Claude calls the Task tool on its own when the work splits cleanly, so your influence is the prompt: ask for a subagent, or name a type and it will be matched by its description. Each one gets a fresh context window and returns a report, which is why they help on long sessions.

> **Note.** 2.1.220 states it plainly: “Subagents run in the background by default; you'll be notified when one completes. Pass run_in_background: false for a synchronous run when you need the result before continuing.” Backgrounding by default is what puts them in /tasks. In some nested contexts the build reports that only synchronous subagents are supported.

#### Concurrency: `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS` — *verified in build*

*defaults to 20*

Concurrency is an environment variable, not a setting in the app: 20 at once, against a session total of 200. CLAUDE_CODE_MAX_SUBAGENTS_PER_SESSION sets that total and CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH caps nesting.

> **Note.** In 2.1.220 the two constants resolve to 20 and 200. The build refuses the overflow in its own words: “You can run N subagents at once. Do not retry. If the user wants more concurrent subagents, ask them to increase CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS.”

#### Roster: `/tasks` — *verified in build*

*alias /bashes*

Described in the build as “View and manage everything running in the background”, covering background shells, async agents, and remote sessions in one list. It is where task ids come from, which is what makes the other two cells in this row work.

> **Note.** The build's TaskOutput tool says so directly: “Task IDs can be found using the /tasks command.”

#### Inspect: `/tasks` — *verified in build*

*the transcript is on disk*

Two different answers depending on where you look. Into the parent conversation, only the final report returns, never the intermediate reasoning or tool calls. On disk it is all there: a subagent task's output path is a symlink to the full conversation transcript as JSONL, so nothing is actually lost, it is merely kept out of context on purpose.

> **Trap.** That symlink is why the build tells agents not to read a subagent's .output file: it is the entire child transcript and will overflow the context window. Open it yourself, outside the session, rather than asking Claude to read it back.

#### Stop: `/tasks` — *verified in build*

*or stop it by name*

Stopping happens from the same /tasks view that lists them, and programmatically a task can be stopped by its id, by a named background agent's name, or by an agent-team teammate's id in name@team form.

#### Define: `.claude/agents/*.md` — *verified in build*

*frontmatter*

One markdown file per agent type. The build's own wording: “Each agent type's model, reasoning effort, and tool access are set in its definition (.claude/agents/*.md frontmatter, or the SDK agents option).” The description field is what Claude matches against when it picks one. Worktree isolation is separate, requested when the agent is spawned rather than declared in the file.

> **Trap.** /agents is marked removed in 2.1.220. Its registry description now just points you at the directory.

### Codex `0.145.0`

#### Spawn: `spawn_agent` *(model-invoked)* — *verified in build*

*Codex decides*

Model-invoked, with no user-facing spawn command. The tool description carried in the installed binary reads “Spawn a sub-agent for a well-scoped task.” It heads a family of four: spawn_agent, send_input, resume_agent, and close_agent.

#### Concurrency: `multi_agent.max_concurrent_subagents` — *verified in build*

*the feature ships on*

Config sets the cap, nested under a multi_agent block with its own enabled flag. job_max_runtime_seconds bounds how long one may run. Codex will also tell you its own feature state: codex features list prints all 96 flags with stage and effective value.

> **Note.** That listing reports multi_agent as stable and true, so sub-agents are on without opting in. multi_agent_v2 exists but ships false, and multi_agent_mode and enable_fanout are both removed. The build's config example reads multi_agent: { "enabled": true, "max_concurrent_subagents": 3 }; treat that 3 as illustrative rather than a proven default.

```text
codex features list | grep multi_agent
```

#### Roster: `/agent` — *verified in build*

*also /ps for terminals*

Codex is navigational rather than tabular, like OpenCode: /agent is described in the build as “switch the active agent thread”, so you move into a child rather than reading a list of them. /ps separately covers background terminals, described as “list background terminals”.

#### Inspect: `/agent` — *verified in build*

*switch in and read*

Inspecting means becoming the thread. You switch to the child and continue from inside it. send_input is the matching tool, described in the build as covering follow-up, interrupt, redirect, and queue against an existing agent, which is table one's whole vocabulary aimed at a child instead of the main run.

> **Trap.** The guidance bundled in the build warns to clean up subagents' artifacts to avoid contaminating later work.

> **Note.** Descriptions from the 0.145.0 binary. SubagentStart and SubagentStop hooks also fire around lifecycle if you would rather log than watch.

#### Stop: `close_agent` *(model-invoked)* — *verified in build*

*resume_agent reopens*

close_agent is described as close, shutdown, or stop against an agent or subagent thread, and resume_agent reopens a closed one by id. Both are model-invoked rather than typed.

> **Trap.** /stop is not the subagent control here. In this build it is “stop all background terminals”, which is the same trap the first table records for the foreground run.

#### Define: `default_subagent_model` — *verified in build*

*+ reasoning effort*

default_subagent_model and default_subagent_reasoning_effort decide what sub-agents run as, so you can keep the parent expensive and the children cheap.

### Antigravity CLI `1.5.18`

#### Spawn: `invoke_subagent` *(model-invoked)*

*async · clean context · /swarm too*

Model-invoked through invoke_subagent: the parent delegates work to a built-in type (research, browser, self, or image-generator), a custom agent, or a transient agent created with define_subagent. Each subagent runs asynchronously in the background with a clean context window and its own conversation, using inherit, branch (isolated Git worktree), or share workspace modes. For coordinated multi-agent jobs, /swarm <task>, /boost <task>, /teamwork <task>, and /run-workflow <task> are user-invoked orchestrators.

> **Trap.** Subagents do not inherit parent conversation history, so anything they need must go in their prompt. /boost and /teamwork require paid plans.

> **Note.** Verified in agy 1.5.18 and the Custom subagents guide. You can message an existing running or idle subagent directly from the CLI prompt by starting your message with @<type>:<role>.

#### Concurrency: no native support — *verified in build*

*no user cap · max depth 10*

Antigravity CLI exposes no user-configurable concurrency cap on parallel subagents in settings.json, CLI flags, or agent frontmatter; the parent can invoke multiple subagents concurrently. Nesting is capped instead: a maximum nesting depth of 10 levels beneath the primary agent is strictly enforced.

> **Note.** Checked against the published settings.json schema, agy --help, and the 1.5.18 binary. The binary enforces “maximum subagent nesting depth (%d) exceeded” while exposing no concurrent-subagent limit setting to users.

#### Roster: `/agents`

*plus active bar below prompt*

/agents opens the interactive Agent Manager panel showing available custom agents alongside a live Subagents list grouped by triggering prompt, with each child's id, role, state (running, done, error, or killed), and current step. Active subagents and background tasks also appear in a live list below the prompt box (hideable via hideActiveItems in settings.json). Use /tasks separately for background shells, timers, and /btw queries, and /swarm board (or Alt+S) for a swarm roster.

> **Trap.** /tasks tracks background shell commands, /schedule jobs, and /btw queries rather than subagents; use /agents for subagents.

#### Inspect: `Enter`

*in /agents · Alt+J jumps to approvals*

Highlight any subagent in /agents and press Enter to open the full-screen Subagent Detail View showing its internal thoughts, tool calls, stdout, and pending approvals (Esc returns). While in the main prompt, press Alt+J to jump directly into the next subagent waiting on approval, or Ctrl+K to approve a pending subagent action in place. Start a prompt with @<type>:<role> to message a running or idle subagent directly; historical transcripts also remain on disk as JSONL logs.

> **Trap.** Do not poll a subagent waiting for completion: subagents push completion notifications back to the parent automatically.

> **Note.** Verified in agy 1.5.18 and the /agents and subagents docs. Pressing A or D inside /agents also approves or denies inline tool requests without opening Detail View.

#### Stop: `k`

*in /agents · or manage_subagents*

Open /agents, highlight a running subagent, and press k to terminate it and all of its child threads (CancelSubagent). The parent agent can also terminate one or all direct subagents programmatically via manage_subagents (actions kill and kill_all). Killing a subagent is permanent and cleans up any temporary Git worktree it created; historical JSONL logs remain readable.

> **Trap.** k only targets active (running) subagents in /agents, and a killed subagent cannot be revived—unlike an idle one, which wakes up when messaged.

#### Define: `.agents/agents/*.md`

*frontmatter · or define_subagent*

Define reusable custom agents as Markdown files with YAML frontmatter in .agents/agents/<name>.md (or <name>/agent.md) for a workspace, ~/.gemini/config/agents/ globally, or inside plugins. Frontmatter sets name, description, tools, mainAgent, subagent, model (inherit, flash, or pro), commandExecutionPolicy, mcpServers, skills, and plugins, followed by the system prompt. The parent agent can also create session-scoped subagent types dynamically with define_subagent.

> **Trap.** Files placed directly under .agents/ or ~/.gemini/config/ are ignored; definitions must live under an agents/ subdirectory. Misspelling a tool name in the tools list is a documented cause of subagent hangs. Selecting a custom agent in /agents mid-session forks the conversation.

```text
---
name: code-auditor
description: Security audit and code quality reviewer.
tools:
  - view_file
  - grep_search
  - run_command
subagent: true
mainAgent: false
model: pro
commandExecutionPolicy: sandbox
---
You are an expert security auditor...
```

### DeepSeek Harness `0.1.1-rc.2`

#### Spawn: `subagent` *(model-invoked)*

*fresh · continuable background*

The Standard and Code presets expose a model-invoked subagent tool. It starts a fresh child in its own durable session, with the same workspace and model by default but none of the parent's conversation; omitted run_in_background returns a child id immediately. A separate subagent_fork tool is available when completed parent turns should seed the child.

#### Concurrency: `maxParallelToolCalls`

*launch pool default 10 · depth 3*

Harness exposes no session-wide cap on simultaneously active continuable children. Concurrency-safe delegation calls in one model step start through the agent loop's rolling pool, whose maxParallelToolCalls default is 10; children can outlive that launch group. Each delegation tool's independent maxDepth default is 3.

> **Trap.** maxParallelToolCalls caps concurrent tool bodies, not the total durable child roster.

#### Roster: `list_agents` *(model-invoked)*

*or the Web subagent tree*

The model-facing list_agents tool returns continuable children as running, idle, or ready, and scope: descendants walks the full tree. In the Web app, the header's N subagents control opens a nested catalog containing both continuable and one-shot children, their running state, token usage, and active duration.

#### Inspect: `N subagents`

*Web app · open the durable transcript*

Open the subagent count in the Web header and select a child. Harness navigates into that child's complete durable conversation, with nested lineage controls for moving among parents, siblings, and descendants. One-shot records are read-only; a continuable child can receive later turns.

#### Stop: `Stop`

*inside the child · or interrupt_agent*

Navigate into a running continuable child and click Stop, or let an ancestor call interrupt_agent with its id. Only that child's current turn is cancelled: queued follow-ups stay parked, descendants continue, and the durable child remains available for a later message.

> **Trap.** send_message is follow-up, not steering. If the child is busy, it waits for a later FIFO turn.

#### Define: `agent.cordis.yml`

*copy a preset · load-time child policy*

Harness does not use one Markdown definition per child. Duplicate a shipped agent preset, then edit its agent.cordis.yml composition. Each subagent tool instance fixes a provider and tool name and can set the child's provider, model, max tokens, persona, tool filter, and depth cap; use another distinctly named instance for another child policy.

> **Trap.** The model chooses the description, prompt, and background flag at call time, but not an arbitrary provider or model unless your composition exposes an instance configured for it.

### Hermes `0.19.0`

#### Spawn: `delegate_task` *(model-invoked)* — *verified in build*

*single or batch*

Model-invoked, with a batch mode that dispatches several children in parallel. Each child gets a fresh conversation with none of the parent's history, its own task_id and terminal session, and the parent's toolsets minus a blocked set. The parent's context only ever sees the call and the summary.

> **Note.** Read from tools/delegate_tool.py in Hermes 0.19.0. delegate_task, clarify, and memory are stripped from children, so they cannot recurse, question the user, or write shared memory.

#### Concurrency: `delegation.max_concurrent_children` — *verified in build*

*or env · default 3*

Config first, then the DELEGATION_MAX_CONCURRENT_CHILDREN environment variable, then a default of 3. There is no hard ceiling in the code, though the build logs a warning past 10 on the grounds that every child spends its own tokens.

#### Roster: `/agents` — *verified in build*

*alias /tasks · ends with idle*

Registered as “Show active agents and running tasks”, and a particularly complete single answer. It prints running processes with session id, uptime, and command; a count of recently finished ones; then background delegations with delegation id, status, and goal; and it closes by naming the agent's own state as running or idle.

> **Note.** Read from the command registry and _handle_agents_command in Hermes 0.19.0. Background delegations appear here only when dispatched with delegate_task(background=true); /background, aliased bg and btw, is what runs a prompt that way.

#### Inspect: `tail -f` — *verified in build*

*a live log per child*

The logfile-first option. Every dispatch pre-creates one append-only, human-readable log per child, written at dispatch time precisely so tail -f attaches immediately rather than waiting for output. Each line is one child event: assistant text, thinking, tool calls, tool results, lifecycle markers. The paths are returned from delegate_task so the parent, or you, can watch a child work instead of waiting blind for the consolidated summary.

> **Note.** Logs live under <hermes_home>/cache/delegation/live/<delegation_id>/task-<n>.log. That directory is mounted read-only into Docker, Modal, and SSH backends, so the logs stay readable from any of them.

```text
tail -f ~/.hermes/cache/delegation/live/<delegation_id>/task-1.log
```

#### Stop: `/stop` — *verified in build*

*kills, then interrupts*

Registered as “Kill all running background processes”, and it does two things in order: process_registry.kill_all() for background processes, then interrupt_all() for delegations, reporting each count separately. Ctrl+C cancels the foreground turn instead.

> **Note.** Read from _handle_stop_command in Hermes 0.19.0, which prints “Interrupted N background delegation(s)” after the process kill. So the same /stop the first table warns will not touch your foreground run is precisely the one that clears the children.

#### Define: `delegate_task(model:)` *(model-invoked)* — *verified in build*

*per call, not per file*

The one tool here that is configured at the call site rather than in a file. There are no agent definition documents: a child inherits the parent's toolsets with the blocked set removed, and its system prompt is built from the delegated goal plus whatever context was passed. What the dispatch itself can set is the child's model, its name, its context, and whether it runs in the background.

> **Note.** Parameters read from tools/delegate_tool.py in Hermes 0.19.0: model, name, context, and background. Setting model per dispatch is how you keep children cheap without a config file.

### Pi `0.84.2`

#### Spawn: no native support — *verified in build*

*bundled example extension*

Pi deliberately ships without subagents. Its bundled example extension adds a model-invoked subagent tool that launches every child as a separate Pi process with an isolated context. It supports one child, parallel tasks, and sequential chains.

> **Trap.** This is an example extension, not an installed core feature. Load, copy, or package it before expecting the model to delegate.

#### Concurrency: no native support — *verified in build*

*extension-defined · example runs 4*

Core has no subagent scheduler or cap. The bundled example accepts up to eight parallel tasks and runs four child processes concurrently; another extension can choose entirely different limits.

> **Note.** Read from the subagent example bundled with Pi 0.84.2.

#### Roster: no native support — *verified in build*

*example streams inside its tool call*

Core has no subagent roster. The bundled example keeps children inside one parent tool call and streams each task's running, done, or failed state plus usage instead of exposing a session-wide task view.

#### Inspect: `Ctrl+O` — *verified in build*

*bundled example extension*

The example streams child progress into its tool result. Ctrl+O expands it to show the full delegated task, tool calls, final output, and per-task usage; collapsed view shows recent activity and aggregate progress.

> **Trap.** Ctrl+O is Pi's general tool-output expander. It becomes a subagent inspector only when an extension renders children inside a tool call.

#### Stop: `Ctrl+C` — *verified in build*

*bundled example extension*

The example propagates an abort to its child Pi processes and kills them. Core has no child lifecycle command because it has no native children.

#### Define: `.pi/agents/*.md` — *verified in build*

*example extension · user definitions in ~/.pi/agent/agents*

The bundled example discovers Markdown definitions with YAML frontmatter for name, description, tools, and model, followed by the system prompt. User agents always load from ~/.pi/agent/agents; project agents require the extension's project or both scope.

> **Trap.** Project agent files are repository-controlled prompts with tool access. The example asks for confirmation before using them unless that safeguard is disabled.

### Grok Build `1.0.4`

#### Spawn: `spawn_subagent` *(model-invoked)* — *verified in build*

*model-invoked*

There is no user-facing spawn command. Grok calls spawn_subagent when work can split cleanly; ask for a subagent or name a type to influence the choice. Each child gets its own context window, and the built-ins are general-purpose, explore, and plan. A child can run inline or in the background, and worktree isolation is available.

#### Concurrency: `subagents.max_concurrent` — *verified in build*

*default 32 · queues overflow*

Set max_concurrent under [subagents], or use GROK_MAX_CONCURRENT_SUBAGENTS. The default is 32 per session; excess spawns queue by default, while limit_behavior = "fail" rejects them. max_depth defaults to 1, so nesting is flat unless raised.

> **Note.** The installed 1.0.4 build carries the matching config keys and limit behavior. The default and queue admission rule are also present in the released open-source harness.

```text
[subagents]
max_concurrent = 8
limit_behavior = "queue"
max_depth = 1
```

#### Roster: `/tasks` — *verified in build*

*Ctrl+G in the full TUI*

/tasks lists background commands, scheduled work, and subagents with their current status. In the full TUI, Ctrl+G opens the interactive tasks pane, where running and finished subagents have their own group.

> **Trap.** /config-agents, aliased as /agents, manages definitions rather than the live roster. /dashboard shows top-level sessions, not this session's child tasks.

#### Inspect: `Enter` — *verified in build*

*on a subagent row*

Select a subagent lifecycle block in scrollback or its row in the tasks pane and press Enter; Ctrl+F also works. Grok opens the child's full live transcript, including thinking, tool calls, activity, elapsed time, and final output. Esc or q returns to the parent.

#### Stop: `x` — *verified in build*

*in the tasks pane*

Open the tasks pane with Ctrl+G, select a running subagent, and press x. Grok sends cancel and shutdown signals to that child without targeting the other rows.

> **Note.** The same key stops the selected background command, loop, monitor, or workflow when one of those rows is selected.

#### Define: `.grok/agents/*.md` — *verified in build*

*or /config-agents*

Agent definition files set a child's model, tools, prompt, and skills; project definitions live in .grok/agents and user definitions in ~/.grok/agents. /config-agents, aliased as /agents, manages them. Per-type models live under [subagents.models], while .grok/roles/*.toml and .grok/personas/*.toml add capability defaults and behavioral overlays.

> **Trap.** /agents is definition management here, not the live task roster; use /tasks for running children.

### Goose `1.47.0`

#### Spawn: `delegate` *(model-invoked)*

*sync or async · Summon*

Model-invoked through the Summon platform extension, which ships enabled by default. Goose can decide to delegate in Auto mode, or you can ask for a subagent in natural language and name an agent or recipe. delegate runs synchronously by default; async: true returns a task id immediately so the parent can continue working.

> **Trap.** Subagents are disabled in manual approval, smart approval, and chat-only modes, and a Goose subagent cannot delegate again.

#### Concurrency: `GOOSE_MAX_BACKGROUND_TASKS`

*default 5 · async tasks only*

The environment or config value caps concurrent async background delegates at 5 by default; a sixth spawn is rejected until one finishes. GOOSE_SUBAGENT_MAX_TURNS separately defaults each child to 25 turns, and delegate(max_turns:) or a recipe setting overrides it.

> **Note.** The concurrency cap applies to Summon's background task map, not to an ordinary synchronous delegate call.

#### Roster: `Background tasks` *(model-invoked)* — *verified in build*

*kept in the model's context*

Each async delegate returns a session-shaped task id. Goose automatically receives a Background tasks roster containing running, completed, and failed tasks with elapsed time, turns, and idle time, so you can ask it what is still active; there is no user-facing /tasks command.

> **Trap.** Uncollected completed results expire from this in-memory roster after 10 minutes by default. GOOSE_COMPLETED_TASK_TTL_SECS changes the window.

#### Inspect: `load(peek: true)` *(model-invoked)* — *verified in build*

*plus live inline tool calls*

Subagent tool calls stream into the CLI inline with a subagent id, tool name, and extension. For a background child, Goose can call load(source: <id>, peek: true) without blocking to report status, elapsed time, turns, idle time, and buffered tool activity; plain load waits and replays the full result stream.

#### Stop: `load(cancel: true)` *(model-invoked)* — *verified in build*

*one background child*

Ask Goose to call load(source: <id>, cancel: true). It cancels that background child's token, waits up to five seconds for a clean stop, then aborts the task if necessary and returns whatever output was produced.

> **Trap.** Ctrl+C interrupts the foreground parent request, but async delegates use independent cancellation tokens and continue until explicitly cancelled or the Summon client shuts down.

#### Define: `.goose/agents/*.md` — *verified in build*

*recipes also work*

A Markdown agent definition uses YAML frontmatter for name, description, and optional model, followed by its prompt. Goose also discovers compatible .agents/agents and .claude/agents directories. Recipes can define instructions, extensions, settings, parameters, and sub-recipes; provider, model, extensions, temperature, max turns, context, and working directory can also be overridden per delegate call.

> **Trap.** Tool access is not declared in the Markdown agent frontmatter. Restrict it through recipe extensions or the delegate call's extensions list.

### OpenCode `1.18.5`

#### Spawn: `Task tool` *(model-invoked)* — *verified in build*

*subagent_type*

Model-invoked through the Task tool with a subagent_type naming which agent to run.

> **Trap.** A newly created subagent does not automatically see your current context. Whatever it needs has to be in the prompt.

#### Concurrency: no native support

*no such setting*

Alone in this comparison, OpenCode gives you no cap to set. An agent definition takes description, disable, mode, model, permission, prompt, and tools, and none of those bounds how many run at once.

> **Note.** The agent config schema in 1.18.5 has no concurrency field, and the only “parallel” and “concurrency” strings in the binary belong to its Effect runtime internals or to a websearch provider named Parallel. If you need a ceiling here, there is nothing to set.

#### Roster: `→ / ←` — *verified in build*

*cycle child sessions*

Subagent work opens as child sessions hanging off the parent, so the roster of running work is navigational rather than a list: right goes to the next child, left to the previous, Ctrl+X then Down jumps to the first, and quick-switch slots hold the ones you pin. Ctrl+X then A lists agents and Ctrl+X then L lists all sessions, but those are pickers over what exists rather than a view of what is running now.

> **Note.** From the 1.18.5 keymap, where the leader defaults to ctrl+x: session_child_cycle, session_child_cycle_reverse, session_child_first, session_parent, agent_list, and session_list.

#### Inspect: `↑` — *verified in build*

*and back down again*

Up goes to the parent session, and cycling back down enters a child to read its work in full. Unlike the tools that hand back only a summary, the child transcript is a session you can open and scroll.

> **Note.** From the 1.18.5 keymap: session_child_cycle, session_child_cycle_reverse, session_child_first, and session_parent, described there as “Go to previous child session” and “Go to parent session”.

#### Stop: `Esc`

*one press*

Esc interrupts the active session. Enter the child first if the child is what you mean to stop.

#### Define: `opencode agent create`

*· agent list*

opencode agent create scaffolds one and opencode agent list shows them. Each carries a mode of primary, subagent, or all, which decides whether it can be chosen as a main agent, delegated to, or both.

### OpenClaw `2026.7.1-2`

#### Spawn: `sessions_spawn` *(model-invoked)*

*non-blocking*

Model-invoked and non-blocking: it returns a run id immediately and the child announces its result back to the requester when it finishes. An agent that needs the result calls sessions_yield, which ends the current turn so the completion arrives as the next model-visible message. Each child runs in its own session and is tracked as a background task.

> **Note.** Completion is push-based by design. Children do not get session or message tools by default, so a child returns plain text to its parent and never speaks to the user directly.

#### Concurrency: `agents.defaults.subagents.maxConcurrent`

*default 8*

The richest set of limits in this comparison. maxConcurrent is the global lane cap at 8. maxChildrenPerAgent caps active children per session at 5, adjustable from 1 to 20. maxSpawnDepth allows orchestrator patterns, defaulting to 1 and going to 5, and a depth-2 worker is always denied the ability to spawn further. runTimeoutSeconds bounds each run, defaulting to 900.

#### Roster: `/subagents list`

*also /agents · /focus*

/subagents inspects runs for the current session. /agents and /focus <label> work on channels with persistent thread bindings, letting you bind the conversation to one child and back out again with /unfocus.

#### Inspect: `/subagents log`

*· info · transcript path*

/subagents log <id|#> [limit] [tools] prints recent turns for a run, including tool calls only if you add the tools token. /subagents info <id|#> gives status, timestamps, session id, and the transcript path on disk for the raw full record.

> **Trap.** Do not poll it. Completion is push-based, and the bundled documentation says explicitly not to loop on /subagents list or sessions_list waiting for a child to finish; check on demand only when debugging.

#### Stop: `/stop`

*cascades to children*

/stop in the main chat stops all depth-1 agents and cascades to their depth-2 children. Stopping an orchestrator stops the workers underneath it.

#### Define: `agents.defaults.subagents.model`

*per-agent overrides*

Set a cheaper model for children while the main agent stays on a better one, globally or per agent in the agents list. delegationMode nudges an agent toward delegating rather than doing the work itself.

```text
agents.defaults.subagents = {
  delegationMode: "prefer",
  maxConcurrent: 4,
}
```

## Sources

**Claude Code**

- [Interrupt and steer](https://code.claude.com/docs/en/how-claude-code-works#interrupt-and-steer)
- [Commands reference](https://code.claude.com/docs/en/commands)
- [Goals](https://code.claude.com/docs/en/goal)
- [Scheduled tasks and /loop](https://code.claude.com/docs/en/scheduled-tasks)
- [Keyboard shortcuts](https://code.claude.com/docs/en/keybindings)
- [Subagents](https://code.claude.com/docs/en/sub-agents)
- [Codebase license (proprietary)](https://github.com/anthropics/claude-code/blob/main/LICENSE.md)

**Codex**

- [Developer commands and interactive shortcuts](https://learn.chatgpt.com/docs/developer-commands?surface=cli)
- [Source code (Apache-2.0)](https://github.com/openai/codex)

**Antigravity CLI**

- [CLI commands and keybindings](https://antigravity.google/docs/cli/reference)
- [CLI settings and tips](https://antigravity.google/docs/cli/using)
- [Settings and queuedMessages](https://antigravity.google/docs/settings?tab=cli)
- [Prompting and interaction](https://antigravity.google/docs/cli/prompting)
- [Managing conversations](https://antigravity.google/docs/cli/conversations)
- [Resume command (/resume)](https://antigravity.google/docs/cli/commands/resume)
- [Goal command (/goal)](https://antigravity.google/docs/commands/goal)
- [Schedule command (/schedule)](https://antigravity.google/docs/commands/schedule)
- [Compact command (/compact)](https://antigravity.google/docs/commands/compact)
- [Custom subagents](https://antigravity.google/docs/subagents)
- [Agents command (/agents)](https://antigravity.google/docs/cli/commands/agents)
- [Swarm (/swarm)](https://antigravity.google/docs/swarm)
- [CLI changelog](https://antigravity.google/docs/changelog)
- [Terms of Service (proprietary)](https://antigravity.google/terms)

**DeepSeek Harness**

- [Product overview and quickstart](https://www.deepseek.com/harness/en/)
- [CLI profiles and headless behavior](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.1.1-rc.2/apps/cli/reference/README.md)
- [Web queue and steering controls](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.1.1-rc.2/packages/client/ui-conversation/README.md)
- [Same-session /goal command](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.1.1-rc.2/packages/goal/command-goal/README.md)
- [Opt-in Schedule reminders](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.1.1-rc.2/packages/schedule/schedule/README.md)
- [Ralph fresh-agent loop](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.1.1-rc.2/packages/workflow/tool-ralph/README.md)
- [Manual /compact command](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.1.1-rc.2/packages/compaction/command-compact/README.md)
- [Subagent delegation](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.1.1-rc.2/packages/subagent/tool-subagent/README.md)
- [Subagent controls](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.1.1-rc.2/packages/subagent/tool-subagent-control/README.md)
- [Agent-loop concurrency](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.1.1-rc.2/packages/core/agent-loop/README.md)
- [Web subagent navigation](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.1.1-rc.2/packages/client/ui-subagent/README.md)
- [Agent preset authoring](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.1.1-rc.2/packages/preset/agent-presets/README.md)
- [Source at dsh-v0.1.1-rc.2 (MIT)](https://github.com/deepseek-ai/deepseek-harness/tree/dsh-v0.1.1-rc.2)

**Hermes**

- [Slash commands reference](https://hermes-agent.nousresearch.com/docs/reference/slash-commands)
- [Persistent goals](https://hermes-agent.nousresearch.com/docs/user-guide/features/goals)
- [Scheduled tasks](https://hermes-agent.nousresearch.com/docs/user-guide/features/cron)
- [Source code (MIT)](https://github.com/NousResearch/hermes-agent)

**Pi**

- [Documentation](https://pi.dev/docs/latest)
- [Message queue and keyboard behavior](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/README.md#message-queue)
- [Bundled subagent example](https://github.com/earendil-works/pi/tree/main/packages/coding-agent/examples/extensions/subagent)
- [Source code (MIT)](https://github.com/earendil-works/pi)

**Grok Build**

- [Keyboard shortcuts](https://docs.x.ai/build/keyboard-shortcuts)
- [Modes and commands](https://docs.x.ai/build/modes-and-commands)
- [CLI reference](https://docs.x.ai/build/cli/reference)
- [Source code and bundled guide (Apache-2.0)](https://github.com/xai-org/grok-build)

**Goose**

- [Installation and provider setup](https://goose-docs.ai/docs/getting-started/installation/)
- [CLI commands and keyboard controls](https://goose-docs.ai/docs/guides/goose-cli-commands/)
- [In-session actions and CLI queue limitation](https://goose-docs.ai/docs/guides/sessions/in-session-actions/)
- [Smart context management](https://goose-docs.ai/docs/guides/sessions/smart-context-management/)
- [Reusable and scheduled recipes](https://goose-docs.ai/docs/guides/recipes/session-recipes/)
- [Subagents](https://goose-docs.ai/docs/guides/context-engineering/subagents/)
- [Environment variables](https://goose-docs.ai/docs/guides/environment-variables/)
- [Source at v1.47.0 (Apache-2.0)](https://github.com/aaif-goose/goose/tree/v1.47.0)

**OpenCode**

- [TUI commands](https://opencode.ai/docs/tui/)
- [Keybindings](https://opencode.ai/docs/keybinds/)
- [Source at v1.18.5 (MIT)](https://github.com/anomalyco/opencode/tree/v1.18.5)

**OpenClaw**

- [Command queue](https://docs.openclaw.ai/queue)
- [Slash commands](https://docs.openclaw.ai/tools/slash-commands)
- [Steering](https://docs.openclaw.ai/tools/steer)
- [Goals in newer releases](https://docs.openclaw.ai/tools/goal)
- [Cron and scheduled tasks](https://docs.openclaw.ai/cron)
- [Compaction](https://docs.openclaw.ai/concepts/compaction)
- [Sub-agents](https://docs.openclaw.ai/tools/subagents)
- [Source code (MIT)](https://github.com/openclaw/openclaw)
