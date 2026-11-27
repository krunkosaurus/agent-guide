#!/usr/bin/env node
/**
 * Regenerate Agent-Control-Reference.md from index.html.
 *
 * index.html is the single source of truth. This reads its data block and
 * emits the markdown, so the two cannot drift the way the old hand-written
 * cheat sheet did. Run it after editing any cell:
 *
 *   node gen-reference.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const OUT = join(here, "Agent-Control-Reference.md");

const html = readFileSync(join(here, "index.html"), "utf8");
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const block = script.slice(script.indexOf("const OPS"), script.indexOf("const VMARK"));
const { CONTROL_OPS, CONTROL_AGENTS, AGENTS, FLEET_OPS, FLEET, SOURCES, CODEBASES, FRESH_START } =
  new Function(block + "; return {CONTROL_OPS,CONTROL_AGENTS,AGENTS,FLEET_OPS,FLEET,SOURCES,CODEBASES,FRESH_START};")();

// Scope to the colophon: "Verified" also appears in the masthead eyebrow.
const colophon = html.slice(html.indexOf('class="colophon"'));
const verified = (colophon.match(/Verified ([\d-]+)/) || [, "unknown"])[1];

/** Cell gesture as markdown. `auto` cells are tools the model calls itself. */
const token = (c) => (c.t === "none" ? "—" : `\`${c.g}\``);
const tokenLong = (c) =>
  c.t === "none" ? "no native support" : `${token(c)}${c.t === "auto" ? " *(model-invoked)*" : ""}`;
const esc = (s) => String(s).replace(/\|/g, "\\|");

const MARK = { local: "verified in build", ver: "differs in newer releases" };
const codebase = (agent) => {
  const c = CODEBASES[agent.name];
  return "[" + (c.open ? "Yes" : "No") + "](" + c.href + ") · " + c.license;
};

const out = [];
const w = (s = "") => out.push(s);

w("# Agent control reference");
w();
w(`Run and subagent controls verified ${verified} (Antigravity CLI 2026-11-27). Fresh conversations checked ${FRESH_START.verified} (Antigravity CLI 2026-11-27).`);
w("Start fresh lists its own checked version in each instruction; other controls use the agent's listed version.");
w("Check your own build before trusting a gesture.");
w();
w("> Generated from `index.html` by `gen-reference.mjs`. Edit the card, not this file.");
w();
w("## Run and subagent versions");
w();
w("| Tool | Version |");
w("| --- | --- |");
for (const a of AGENTS) w(`| ${a.name} | \`${a.ver}\` |`);
w();

function section(title, intro, ops, agents) {
  w(`## ${title}`);
  w();
  if (intro) { w(intro); w(); }

  w("| Agent | " + ops.map((o) => o.name).join(" | ") + " | Open source? |");
  w("| --- |" + ops.map(() => " --- |").join("") + " --- |");
  for (const a of agents) {
    w(`| **${a.name}** | ` + a.cells.map((c) => esc(token(c))).join(" | ") +
      " | " + codebase(a) + " |");
  }
  w();
  for (const o of ops) w(`- **${o.name}** — ${o.def}`);
  w("- **Open source?** — Whether the shipped CLI codebase has an open-source license.");
  w();

  for (const a of agents) {
    w(`### ${a.name} \`${a.ver}\``);
    w();
    a.cells.forEach((c, i) => {
      const mark = c.v && MARK[c.v] ? ` — *${MARK[c.v]}*` : "";
      w(`#### ${ops[i].name}: ${tokenLong(c)}${mark}`);
      w();
      if (c.fresh) { w(`*${c.fresh.ver} · ${c.fresh.surface} · Checked ${c.fresh.checked || FRESH_START.verified}*`); w(); }
      if (c.sub) { w(`*${c.sub}*`); w(); }
      w(c.d);
      w();
      if (c.w) { w(`> **Trap.** ${c.w}`); w(); }
      if (c.n) { w(`> **Note.** ${c.n}`); w(); }
      if (c.x) { w("```text"); w(c.x); w("```"); w(); }
      if (c.fresh) {
        const f = c.fresh;
        if (f.aliases.length) { w(`Also starts fresh: ${f.aliases.map(x => "`" + x + "`").join(", ")}.`); w(); }
        w(`**Previous conversation.** ${f.previous}`);
        w();
        w(f.links.map(([title, href]) => `[${title}](${href})`).join(" · "));
        w();
      }
    });
  }
}

section(
  "What Enter actually does",
  "Press Enter while the agent is working: five of the ten steer the run in\nflight, Antigravity CLI, DeepSeek Harness, and Grok Build queue a follow-up,\nHermes interrupts it, and the Goose CLI has no mid-run submission. Those\ndifferences are why this table exists.",
  CONTROL_OPS, CONTROL_AGENTS
);

section(
  "When it hands the work to someone else",
  "Nine of the ten ship subagents, and those nine spawn them the same way:\nthe model decides. Pi deliberately leaves subagents to extensions. What\nseparates the tools is whether you can watch a child work, or only read what it\nchose to report when done.",
  FLEET_OPS, FLEET
);

w("## Sources");
w();
for (const s of SOURCES) {
  w(`**${s.agent}**`);
  w();
  for (const [text, href] of s.links) w(`- [${text}](${href})`);
  w();
}

writeFileSync(OUT, out.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd() + "\n");
console.log(`wrote ${OUT}`);
console.log(`  ${AGENTS.length} tools · ${CONTROL_OPS.length + FLEET_OPS.length} operations · ` +
  `${[...CONTROL_AGENTS, ...FLEET].flatMap((a) => a.cells).length} control cells`);
