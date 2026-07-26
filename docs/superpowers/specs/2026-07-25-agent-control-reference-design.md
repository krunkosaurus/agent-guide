# Agent Control Reference — Design

Date: 2026-07-25
Source of truth: `Agent-Control-Cheat-Sheet-Revised-2026-07-25.md`

## Purpose

A single-page quick reference for recalling the exact gesture that performs a
control operation in whichever CLI agent you are currently using, and for
seeing at a glance how the five agents differ.

Optimized for mid-task lookup, not for teaching the concepts.

## Scope

Five agents × six operations = 30 cells.

Agents: Codex `0.145.0`, Claude Code `2.1.218`, Hermes `0.19.0`,
OpenCode `1.18.5`, OpenClaw `2026.3.13`.

Operations: Queue, Steer, Cancel and override, Goal, Loop, Compact.

## Data fidelity

Every claim on the page traces to the cheat sheet. Nothing is inferred,
extrapolated, or filled in from outside knowledge. Where the cheat sheet marks
something as locally verified or version-specific, the page marks it too.

## Cell model

Each cell holds:

- `gesture` — the terse literal input (`Tab`, `/queue <prompt>`, `—`)
- `type` — `key`, `command`, or `absent`
- `verification` — `documented`, `local`, or `none`
- `detail` — full instruction, steps, aliases, alternatives
- `warning` — trap to avoid, where the source names one

Absent cells carry the workaround rather than rendering blank, so no cell is a
dead end.

## Visual design

The organizing idea: a keystroke and a slash command are drawn as different
physical objects. Keys render as keycaps, commands render as code. This is the
distinction that actually separates the tools — Codex queues with a key, Hermes
with a command, OpenClaw by changing a mode — and it is legible down a column
before any prose is read.

Three cell states, each encoded by both shape and color so color is never the
only channel:

- native — solid
- locally verified — dotted underline, △ marker
- absent with workaround — muted

Aesthetic is a technical datasheet, not a simulated terminal. Green-on-black is
the templated default for CLI subject matter and is rejected. Monospace is used
only where the text is literal input; prose is set in a humanist sans. Restrained
ink palette, one accent.

## Layout and interaction

- Full 5×6 grid, always visible. Sticky agent column and sticky operation
  header row so scanning either axis never loses position.
- Column headers carry the one-line definition of each operation.
- Clicking a cell expands a full-width detail panel inline beneath that agent's
  row. Not a modal: preserves spatial context and prints correctly.
- `Esc` closes the panel. Arrow keys move between cells; Enter and Space open.
- Below ~760px the grid restacks into five per-agent cards, each listing all six
  operations. Nothing is hidden and the page never scrolls horizontally.
- Footer carries the installed-version table, the badge legend, the cross-cutting
  caveat that compaction is lossy summarization, and the source links.

## Deliverable

A single self-contained `index.html` in the project root. No build step, no
network requests, opens offline from the filesystem. Cell data lives in one
JavaScript array near the top of the file so a correction is a one-line edit.

## Explicitly out of scope

- A "by operation" / "by agent" view toggle — the full grid makes both readable.
- Live version detection or any network call.
- Content beyond what the cheat sheet documents.
