# Existing component form rules

Read together with the shared Fields guide at the project path
`.agents/skills/page-constructor-block-creator/references/forms.md`.
That guide owns the control catalogue, path examples, repeating groups, Switch
default behavior and theme rules. This reference adds the contracts needed when
adding a form to an existing component.

## Scope and controls

- Change the form and necessary connections in existing story/editor consumers.
  Preserve component behavior, models, legacy schemas, registrations, story titles,
  args, transforms and file layout unless the task requires a change.
- Identify a concrete unsupported requirement before changing generator types,
  controls or shared logic. Check `src/form-generator-v2/types.ts`, the generator
  README and the relevant control implementation first.
- Use a `select` for Gravity icon names and existing string controls for image
  URLs or SVG source when those match the component API. A source selector alone
  does not require a custom field type.
- Keep simple descriptors inline. Extract helpers for meaningful repeated groups
  or logic; avoid wrappers that return a single field, such as `targetField` or
  `buttonIconSections`.
- Preserve the reference components' section presentation, including collapsed
  controls and expansion arrows. Check `itemView` and the actual Section UI.

## Conditions, defaults and clearing

| Mechanism            | Meaning                                                                                                                                                          |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `when`               | Controls visibility. Hiding an input can clear its stored value; follow the shared guide's Base/Section caveats.                                                 |
| `disabledWhen`       | Keeps a control visible and its saved value while preventing editing. Supported on Select, SegmentedRadioGroup, Switch, and individual select/segmented options. |
| Placeholder          | Display only; it does not persist a default.                                                                                                                     |
| None option          | Takes its meaning from the component API: an omitted property, an empty value or a supported enum member.                                                        |
| `hasClear`           | Normal Select clearing writes `''` for single selection and `[]` for multiple selection.                                                                         |
| `unsetOnClear: true` | Clearing removes the form-data path. In a single Select, choosing an option with `value: ''` also removes the path.                                              |

`when` and `disabledWhen` share the condition format. Mixed connectors are
evaluated left to right, without JavaScript expression precedence. Use `when`
for visibility and `disabledWhen` for temporary editing restrictions; their
effects on saved data differ.

For an optional enum whose absence means None, use an explicit None choice with
`value: ''` and `unsetOnClear: true` where needed. Do not store `''`, `'None'` or
`'none'` unless the component accepts it. The form wrapper translates stored data
into UIKit's array-valued selection; removing a content property is separate
from passing `undefined` to UIKit.

Check runtime defaults before assigning labels or initial values. A placeholder
can describe a fallback without writing it into content. Verify both selecting
None and using Clear all fields in this section: the intended value must reach
the component, unrelated data must survive, and old values must not return after
reopening. For icon controls, verify that switching source or choosing None
updates the rendered icon and clears obsolete source fields as required by the API.

## Preserve existing content

Inspect all supported shapes, including string/object titles, plain/themed
images and object/array analytics. Bind the appropriate leaf paths without an
implicit format migration. Conditional sections must preserve the source value
when switching between controls for different supported shapes.

Opening existing content must not initialize a guessed editor mode or silently
convert its shape. Defaults should write only where the actual control and active
branch require them. Check controls against real content; a fixture that
reimplements Section or path resolution cannot establish the form's behavior.

Trace an actual consumer before adding or using a `defaultValue` export. Keep
block insertion defaults, control defaults and existing story args in their
respective roles. Do not invent unused defaults for an existing component.

## Connect existing consumers

Expose `parameters: {inputs: form}` in the existing story metadata. Include
`blockBaseExtension` inputs only where the consumer needs them, without duplicating
base fields in the component form. Connect existing editor `schema.inputs` and
insertion defaults where present. Preserve already-supported deprecated configs;
a form task does not require a new config or AJV schema.

Preserve the story's location, title, args and transforms. Do not introduce a
separate Form story, add the component to generator demo stories or reorganize
its stories just to expose the form.

Storybook's form addon uses whole-content `onUpdate`; editor-v2's BlockConfigForm
uses `onUpdateByKey`. Storybook merges args, so removing a root key from a content
object must reach the addon as an explicit reset. Check the existing adapter
instead of copying that logic into each form. Verify visibility and deletion
through the intended consumer; behavior in the other panel is not proof.

## Verification

Inspect the actual form panel and content/preview for the relevant cases:

- Editing changes the intended path and the rendered component.
- None and section clearing produce the required value or absent property;
  unrelated fields survive and stale values do not return on reopening.
- Visibility works in both directions. Disabled controls/options retain saved
  values and prevent edits.
- Defaults initialize only the intended active fields; opening existing content
  preserves all supported formats.
- Arrays support an empty list, independent row editing, add/delete and adding
  again. Themed media resolves both light and dark values.
- Existing legacy content, AJV validation and deprecated configs remain compatible
  where applicable.

Follow the project's required validation commands and the task's testing scope.
For descriptor-only forms, use existing visual stories/tests as in Header, Media
and ContentLayout. Do not automatically add per-form Jest suites, global test
mocks, `FORM.md` or expanded memory-bank documentation. Necessary shared-logic
changes still require their applicable checks.

Report how to open the form, actual command results and interactions that remain
unverified. A descriptor typecheck or a test of a replacement control is not UI
verification.
