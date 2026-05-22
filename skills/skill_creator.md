---
name: skill_creator
description: A meta-skill for designing and writing new skills. Use when the user wants to create, draft, or scaffold a new skill file. Produces a single self-contained markdown skill with proper frontmatter, a focused trigger description, and actionable content.
---

# Skill Creator — A Skill for Writing Skills

A skill is a small, focused markdown document that teaches the model *how* to behave in a specific situation. This meta-skill defines how to author one well.

## 1. Anatomy of a Skill

Every skill file has two parts:

1. **YAML frontmatter** — machine-readable metadata used to decide *when* to load the skill.
2. **Markdown body** — the actual instructions, frameworks, or playbook.

```markdown
---
name: snake_case_name
description: One sentence stating WHAT the skill does and WHEN to trigger it. This is the only field the router sees — be specific.
---

# Human-Readable Title

<body — frameworks, steps, examples>
```

## 2. The Five Rules of a Good Skill

1. **One job.** A skill solves a single, nameable situation. If you can't describe its trigger in one sentence, split it.
2. **Trigger-first description.** The `description:` field must contain both the *what* and the *when*. The model uses it to choose whether to load the skill.
3. **Actionable, not academic.** Prefer checklists, numbered steps, decision tables, and concrete phrases over prose theory.
4. **Self-contained.** A skill should work without external links or prior context. Inline the examples.
5. **Short enough to load, long enough to be useful.** Aim for 30–150 lines. If longer, it is probably two skills.

## 3. Authoring Workflow

Follow these steps in order:

1. **Name the trigger.** Finish this sentence: *"Use this skill when the user is trying to ___."* If you can't, stop and clarify with the user.
2. **List the failure modes.** What does someone get wrong without this skill? Each failure mode becomes a section.
3. **Draft the frontmatter.** Write `name` (snake_case) and `description` (trigger + scope) first — they discipline the body.
4. **Write the body in checkable units.** Headings → bullets → examples. Each section should be referenceable on its own.
5. **Add a "words / patterns" table** when the skill is about *how to say something* (tone, phrasing, framing).
6. **Close with a quick checklist** so the model can self-verify before responding.
7. **Save to `Skills/<name>.md`.**

## 4. Frontmatter Template

```yaml
---
name: <snake_case_name>
description: <verb-led sentence describing what the skill does>. Use when <concrete trigger condition>.
---
```

Good description examples:
- "Mental frameworks for comforting someone who is upset. Use when responding to a person in emotional pain."
- "Step-by-step recipe for writing a clear bug report. Use when the user is filing or drafting an issue."

Bad description examples (too vague to route on):
- "Helps with communication."
- "About emotions."

## 5. Body Patterns That Work

Pick the pattern that fits the skill type:

| Skill type | Best body pattern |
|---|---|
| Emotional / interpersonal | Frameworks + helpful-vs-harmful phrase table |
| Procedural / technical | Numbered steps + preconditions + verification |
| Decision-making | Decision tree or "if X then Y" table |
| Diagnostic | Symptom → likely cause → next check |
| Creative / generative | Constraints + examples + anti-examples |

## 6. Anti-Patterns to Avoid

- **Kitchen-sink skills** that try to cover three topics — split them.
- **Pure theory** with no concrete phrases, steps, or examples.
- **Hidden triggers** — the description says "communication" but the body is about apologies. Be literal.
- **External dependencies** — "see our wiki" defeats the purpose; inline what matters.
- **Vague verbs** — "consider", "be mindful of", "think about". Replace with "do X" or "say Y".

## 7. Self-Check Before Saving

- [ ] `name` is snake_case and matches the filename.
- [ ] `description` names both *what* and *when*.
- [ ] The skill solves exactly one situation.
- [ ] At least one concrete example or phrase appears in the body.
- [ ] A reader could act on the skill without follow-up questions.
- [ ] File is under ~150 lines.

## 8. Minimal Example

```markdown
---
name: bug_report_writer
description: Recipe for writing a reproducible bug report. Use when the user is drafting or filing an issue.
---

# Bug Report Writer

## Required fields
1. **What happened** — observed behavior, one sentence.
2. **What you expected** — desired behavior, one sentence.
3. **Steps to reproduce** — numbered, starting from a known state.
4. **Environment** — OS, version, browser/runtime.
5. **Evidence** — log snippet, screenshot, or error text.

## Quality bar
- A stranger can reproduce it from the steps alone.
- No "sometimes" without a frequency estimate.
- One bug per report.
```

## 9. Quick Checklist

- [ ] Single trigger named in one sentence
- [ ] Frontmatter written first
- [ ] Body uses lists/tables, not prose walls
- [ ] At least one concrete example
- [ ] Self-check passed
- [ ] Saved as `Skills/<snake_case_name>.md`
