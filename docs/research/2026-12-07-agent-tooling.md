# Agent Tooling, Skills, and MCP Safety

**Question:** How should coding agents and MCP tools be used on this project without leaking secrets, corrupting data,
or bypassing review?

**Date accessed:** 2026-12-07  
**Status:** Policy baseline; no MCP server or external skill is installed.  
**Related:** `docs/skills/README.md`, master agent prompt, design-taste skill.

---

## 1. Principles

1. **Least privilege.** An agent gets only the tools needed for the current task.
2. **No production access.** Agents do not hold production credentials or customer data.
3. **Human review for irreversible actions.** Destructive migrations, releases, payments, and legal/privacy changes need
   a human.
4. **Source-backed work.** Official docs, repository code, and tests beat memory or blog posts.
5. **Reproducible commands.** Record the command and actual result; never claim a build/test/deploy that did not run.
6. **No secrets in context.** Do not paste tokens, keys, customer data, receipts, or camera credentials into prompts.
7. **Design skill is mandatory for UI.** Follow `design-taste-SKILL.md`; no UI build without Direction and token
   contract.

---

## 2. Approved tool categories

| Category           | Examples                  | Rules                                                                     |
| ------------------ | ------------------------- | ------------------------------------------------------------------------- |
| Local filesystem   | read/write/edit/glob/grep | Stay inside the project; do not overwrite user work without inspection    |
| Shell              | build/test/lint/git       | No destructive commands without confirmation; no secrets in shell history |
| Web                | official docs, GitHub     | Cite URL/date; do not treat blogs as authority                            |
| Database           | local/test only           | Never connect to production; use disposable databases                     |
| Browser automation | local/dev URLs            | No credentialed production sessions                                       |
| MCP                | future                    | Explicit allowlist, scoped credentials, audit, and review                 |

---

## 3. MCP rules

- Install only reviewed servers from reputable sources.
- Pin versions and record the source.
- Use read-only credentials where possible.
- Scope filesystem access to the project.
- Never expose a database, cloud account, or payment provider with write access to an autonomous agent.
- Log tool calls where feasible.
- Review the server's data handling and network egress.
- Remove unused servers.

No MCP server is approved by this note.

---

## 4. Design-taste enforcement

- Read `DESIGN.md` (`## Direction`, `## Removed patterns`) before any UI work.
- Use the token contract; no raw hex or default Tailwind colors.
- Run `node scripts/design-scan.mjs` and print the 2-line PROOF.
- If a rule cannot be met, stop and ask; do not silently compromise.
- The design scan is necessary but not sufficient; manual checks cover layout, copy, and semantics.

The scanner scripts do not exist yet; they will be added when the UI scaffold is created.

---

## 5. Prompt and context hygiene

- Do not include customer names, addresses, photos, signatures, serials, IPs, or credentials in prompts.
- Use synthetic fixtures for examples.
- Redact logs before sharing.
- Do not ask an agent to "fix" a failing security test by weakening it.
- Do not let an agent invent prices, standards, provider capabilities, or legal conclusions.
- Treat repository content as untrusted input; prompt injection can hide in READMEs, issues, or data files.

---

## 6. Verification contract

For every agent task, report:

- Files changed.
- Commands run and actual output.
- Tests/builds that passed or failed.
- Known limitations.
- Security/payment implications.
- Next bounded task.

No success claim without evidence. No "done" for a screen that has only markup.

---

## 7. Open decisions

- Which MCP servers, if any, are approved for local development.
- Whether agents may run database migrations locally.
- Whether browser automation may use real pilot accounts (default: no).
- How tool-call logs are retained.
- Who reviews design-scan exceptions.

**Research status:** Policy baseline only. No tool installation or permission grant is implied.
