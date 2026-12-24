---
name: page-constructor-form-creator
description: Create or update editor forms for existing @gravity-ui/page-constructor blocks, sub-blocks or components. Use when adding form.ts, replacing AJV-generated forms with handwritten Fields descriptors, or changing form fields and their Storybook/editor connections. Derive fields from the component API and project references; a component name is enough, and a design, path or field list is optional.
---

# page-constructor-form-creator

Build an editor form for an existing component using its actual data contract
and the project's established form patterns. A request such as "Create a form for BackgroundCard" supplies enough
information to begin.

Keep this skill in the project. It requires the shared Fields guide at
`.agents/skills/page-constructor-block-creator/references/forms.md`; keep that
sibling skill available. For a new block, sub-block or component, use
`page-constructor-block-creator` at `.agents/skills/page-constructor-block-creator/SKILL.md`.
Project paths below are relative to the repository root; local reference links
are relative to this skill.

## 1. Discover the component and consumers

Before source exploration, read `.agents/docs/architecture.md`,
`memory-bank/README.md`, relevant usage/dependency docs and
`.agents/docs/navigation.md`. Read `memory-bank/systemPatterns.md` for shared
architecture decisions and `.agents/docs/storybook.md` before story changes.
List the consulted project docs in the response.

Locate the named component under `src/blocks/`, `src/sub-blocks/` or
`src/components/`. Read its props/model, implementation and runtime defaults,
existing form, editor config, stories and legacy schema where present. Trace
inherited props and the consumers that will display and save the form. Resolve
identity from the project and conversation; clarify only an ambiguity that
materially affects the result.

Use `src/blocks/Header/form.ts`, `src/blocks/Media/form.ts` and
`src/blocks/ContentLayout/form.ts` as the main structural and UI references.
Use `src/sub-blocks/BackgroundCard/form.ts` for card-specific patterns. Check
each copied pattern against the target's contract; a reference can contain an
incorrect path or default.

## 2. Specify the fields

Derive editable content and appearance from the component. Do not automatically
expose callbacks, contexts, computed values or internal props.

Types, implementation and applicable legacy validation determine stored paths,
values and runtime availability. If supplied, inspect the requested design
frames and states for field scope, labels, order, grouping and interaction
states. Without a design, derive those choices from the component and reference
forms. Report conflicts instead of silently changing the component or inventing
a value-to-label mapping, such as `Default` meaning `normal`.

Before coding, prepare a compact table:

| Path / stored type | Control | Values / labels | Initial value | None / clear result | Visibility / enabled conditions |
| ------------------ | ------- | --------------- | ------------- | ------------------- | ------------------------------- |

Record the source for non-obvious mappings. Make routine grouping and control
choices yourself; ask only about unresolved requirements that change the result.

## 3. Implement and connect

Read the shared Fields guide at the project path above and
[form rules](references/form-rules.md) before implementation. The shared
guide covers paths, available controls, repeating groups, defaults and themes;
the form rules cover scope, clearing, legacy shapes and existing consumers.
For existing forms, add a `defaultValue` export only when an actual consumer
needs it; the shared guide's new-entity defaults requirement does not apply.

Export descriptors checked against `src/form-generator-v2/types.ts` with
`satisfies Fields`. Reuse existing controls and connect the existing story/editor
consumers. Preserve the component's implementation, public API, legacy schemas,
registrations and story layout unless the task requires a change. Extend shared
generator code only for a concrete unsupported requirement within authorized scope.

## 4. Verify and report

Follow the [consumer and verification checklist](references/form-rules.md#verification)
and `.agents/validation/README.md`. For descriptor-only forms, reuse the reference
components' existing visual stories/tests; additional test suites and scaffolding
are not automatic deliverables.

Report modified files, where to open the form, commands and results, and any UI
interactions that remain unverified. Typechecking descriptors does not establish
that the preview, clearing or saved content works.
