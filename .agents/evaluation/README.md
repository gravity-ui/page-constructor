# Evaluation

Repeatable evaluation tasks + reference artifacts used to measure agent quality on this codebase. Use evals to spot-check that changes to `AGENTS.md`, skills, or models did not regress doc-grounded answers.

There is **no automated runner** — runs are manual by design. The cost of a generic harness is not yet justified by eval volume. Add a runner only when there are 3+ recurring tasks.

## Layout

```
.agents/evaluation/
├── tasks/
│   └── <task-name>/
│       ├── prompt.md       # the input given to the agent
│       └── expected.md     # reference / acceptance criteria (sections, disqualifiers, rubric)
└── runs/
    └── <YYYY-MM-DD>/       # captured agent outputs per task
        └── <task-name>.md
```

## Running an eval

When a user says **"run the `<task-name>` eval"** (or similar phrasing in any language), follow this workflow:

1. **Locate the task** — `ls .agents/evaluation/tasks/` to confirm the name; read `prompt.md` and `expected.md`. If the named task does not exist, say so and list what is available — never invent or guess a task.
2. **Use a fresh session** — if the current session has already discussed the answer surface, the eval measures memory, not the Pre-response gate. Ask the user to open a clean session (`/clear` in Claude Code, new chat in Cursor, etc.) and paste `prompt.md` there. If the user explicitly says "run it here", note in the saved run that context was not isolated.
3. **Answer the prompt verbatim** — do not look at `expected.md` first. Treat it like a real user request, honoring the Pre-response gate from `AGENTS.md`.
4. **Self-score against `expected.md`** — go through the `## Expected output` sections, the disqualifiers, and the scoring rubric. Report the score and any missed/violated items.
5. **Save the run** (optional but encouraged for regression tracking) — write the answer + score to `.agents/evaluation/runs/<YYYY-MM-DD>/<task-name>.md`. Include: model/skill version, gate compliance status, score, list of disqualifier hits, and a one-line delta vs. the previous run.

## When to add a task here

- A recurring agent workflow that needs quality tracking over time.
- A regression you found in a real session that you want to assert on future model/skill changes.

Do **not** dump every prompt here — only ones worth re-running. Eval inflation is the failure mode this folder is meant to prevent.

## Authoring a new task

Each task is a directory with two files:

- `prompt.md` — the exact input the agent will receive. Keep it minimal; do not pre-load hints from `expected.md`.
- `expected.md` — must contain `## Input`, `## Expected output` (with named sections, tone, length), `## Disqualifiers`, and a numbered `## Scoring rubric`. Optionally `## Optional follow-up prompts` for variance checks.

Reference example: `tasks/block-wrapper-shared-props/`.

## Skill case sets

Multi-case skill evals live beside the skill:

| Skill         | Cases                                                            |
| ------------- | ---------------------------------------------------------------- |
| Block creator | `.agents/skills/page-constructor-block-creator/evals/evals.json` |
| Form creator  | `.agents/skills/page-constructor-form-creator/evals/evals.json`  |

Each case contains `id`, `name`, `prompt`, `expected_output` and `files`.
Use the existing manual workflow in a disposable project copy with dependencies
and required sibling skills. `files: []` means no extra attachments; the project
source is still required. These definitions are not an automatic runner.

1. Select the case by ID/name and prepare its starting state. For form cases:
   - **1–2:** Quote/ImageCard must still use AJV-generated forms. An already
     completed form does not test creation.
   - **3:** Seed the regressions in BackgroundCard's form: remove `unsetOnClear`
     from Padding bottom while keeping the empty-string None option, replace
     Border's `disabledWhen: borderUnavailable` with `when: borderUnavailable`,
     and remove `disabledWhen: footerUnavailable` from the Footer option.
     Confirm the initial bugs through the form before freezing the copy.
   - **4:** Supply a design separately for the run; keep real design URLs,
     identifiers, filenames and assets out of the maintained evals and repository.
     Start with BackgroundCard's AJV-generated form using the existing schema,
     preserving defaults and wiring. Check the starting story and typecheck,
     then freeze the visual criteria against the supplied design.
2. Freeze the source, skill and case revisions outside the executor's inputs.
   Give a fresh executor only `prompt`, the prepared project and required raw
   inputs. Keep eval definitions, expected outputs and previous answers out of
   its runtime workspace. If a starting state or required input is unavailable,
   mark the case skipped rather than running it on a completed or missing fixture.
3. Grade the actual diff, data and UI evidence against every requirement in
   `expected_output`. Record artifact correctness, executor verification and
   supported final claims separately. Missing evidence stays unverified;
   failed or unknown requirements prevent a pass, and skipped cases are not
   successes. Typecheck alone does not establish UI behavior.
4. Save outputs, source hashes and grades in an external run directory or
   `.agents/evaluation/runs/`. Saved definitions are not executed coverage.
