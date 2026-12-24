# Form generator v2

Declarative block editor forms: a `Fields` array describes the UI.

## `FormGenerator` component

```tsx
import FormGenerator from './FormGenerator';

<FormGenerator blockConfig={fields} contentConfig={content} onUpdate={setContent} />;
```

| Prop            | Type                                    | Required | Description                                               |
| --------------- | --------------------------------------- | -------- | --------------------------------------------------------- |
| `blockConfig`   | `Fields`                                | yes      | Array of field descriptors                                |
| `contentConfig` | `Content`                               | yes      | Current form values object                                |
| `onUpdate`      | `(content: Content) => void`            | no       | Called with the full updated content object on any change |
| `onUpdateByKey` | `(key: string, value: unknown) => void` | no       | Called with the individual changed key/value pair         |
| `className`     | `string`                                | no       | Extra CSS class for the root element                      |

---

## Core concepts

### `When` condition shape

Conditions are evaluated in order; use `operator` without `field` for logical combinators between previous results.

| Property   | Type                             | Description                               |
| ---------- | -------------------------------- | ----------------------------------------- |
| `field`    | `string`                         | Path in `content` (dot bracket segments). |
| `operator` | `string`                         | One of the string literals listed below.  |
| `value`    | `string` or `boolean` (optional) | Right-hand side for `===` / `!==`.        |

Permitted `operator` values (TypeScript union):

```ts
'===' | '!==' | '||' | '&&';
```

### Disabled controls

`disabledWhen: When` disables `select`, `aspectRatio`, `segmentedRadioGroup`, `switch`, or an
individual select/segmented option when conditions match, preserving saved values.

---

## `section`

Collapsible group **or** repeating card group, depending on whether `index` is set.

- **Static mode** (`index` absent): renders a collapsible panel with a toggle. With `title: ''`, it renders only the child fields; a `when` on the section can hide them together without clearing their saved values.
- **Array mode** (`index` present): renders a list of items, one per array entry, with add/delete controls. Field name paths use `{{indexName}}` placeholders that are replaced with the row index at render time.

| Property        | Type                | Required | Description                                                                                                               |
| --------------- | ------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------- |
| `type`          | `'section'`         | yes      | Discriminator.                                                                                                            |
| `title`         | `string`            | yes      | Section heading (static mode) or row title template — may include `{{indexName}}` (array mode).                           |
| `fields`        | `Fields`            | yes      | Nested form items.                                                                                                        |
| `when`          | `When`              | no       | Show section only when conditions pass.                                                                                   |
| `opened`        | `boolean`           | no       | Initial expanded state. Static mode only.                                                                                 |
| `index`         | `string`            | no       | Placeholder id used in `{{index}}` inside child `name` paths (e.g. `'index'`, `'index1'`). Presence activates array mode. |
| `withAddButton` | `boolean`           | no       | Show "Add" button to append a row. Array mode only.                                                                       |
| `itemTitle`     | `string`            | no       | Row title template. The add button uses the next row's title. The index starts at 0.                                      |
| `itemView`      | `'card' \| 'clear'` | no       | `card` = bordered Card with padding; `clear` = flat div. Array mode only. Defaults to `clear`.                            |

**Array mode example** — `buttons[{{index}}].text` with `index: 'index'` resolves to `buttons[0].text`, `buttons[1].text`, etc.

A `textInput` bound to the array item itself, such as `metaInfo[{{index}}]`, starts new rows with an empty string. Other rows start with an empty object.

---

## `textInput`

Single-line text.

| Property       | Type          | Required | Description                                                                              |
| -------------- | ------------- | -------- | ---------------------------------------------------------------------------------------- |
| `type`         | `'textInput'` | yes      | Discriminator.                                                                           |
| `name`         | `string`      | yes      | Path in `content`.                                                                       |
| `title`        | `string`      | yes      | Label.                                                                                   |
| `defaultValue` | `string`      | no       | Value written into `content` when the field first becomes visible and the path is empty. |
| `when`         | `When`        | no       | Visibility.                                                                              |

---

## `textArea`

Multi-line text.

| Property       | Type         | Required | Description                                                                              |
| -------------- | ------------ | -------- | ---------------------------------------------------------------------------------------- |
| `type`         | `'textArea'` | yes      | Discriminator.                                                                           |
| `name`         | `string`     | yes      | Path in `content`.                                                                       |
| `title`        | `string`     | yes      | Label.                                                                                   |
| `defaultValue` | `string`     | no       | Value written into `content` when the field first becomes visible and the path is empty. |
| `when`         | `When`       | no       | Visibility.                                                                              |

---

## `markdownEditor`

Rich text field powered by `@gravity-ui/markdown-editor`. Its `wysiwyg` mode
provides visual editing; `markup` mode edits the Markdown source. Both modes
read and write a **Markdown/YFM string** at `name`, using the same content object
and update callbacks as other fields.

| Property       | Type               | Required | Description                                                       |
| -------------- | ------------------ | -------- | ----------------------------------------------------------------- |
| `type`         | `'markdownEditor'` | yes      | Discriminator; rich text editing is explicitly enabled per field. |
| `name`         | `string`           | yes      | Path to the Markdown/YFM string in `content`.                     |
| `title`        | `string`           | yes      | Label.                                                            |
| `defaultValue` | `string`           | no       | Initial value when the field becomes visible and is undefined.    |
| `placeholder`  | `string`           | no       | Hint displayed in an empty editor.                                |
| `when`         | `When`             | no       | Visibility, with the same clearing rules as other input fields.   |

```tsx
const fields: Fields = [
  {
    type: 'markdownEditor',
    name: 'description',
    title: 'Description',
    placeholder: 'Describe the page',
  },
  {
    type: 'markdownEditor',
    name: 'details.body',
    title: 'Details',
    defaultValue: '## Learn more\n\nRead the [documentation](/docs).',
  },
];

const initialContent: Content = {
  description: 'A **formatted** description.',
  details: {body: 'Existing content takes precedence over the default.'},
};
```

Editors are independent, including in nested and repeating `section` fields.
An explicit empty string remains empty instead of restoring `defaultValue`.
Loading existing content does not save a newly serialized value. Visual edits
can normalize Markdown syntax and whitespace; preservation of the original
source formatting after an edit is not guaranteed. Use `markup` mode for
source-level changes, particularly with YFM constructs that have no visual
editing representation.

If the visual editor would serialize the loaded string differently, the field
automatically stays in `markup` mode and displays a hint. This conservative
fallback also applies to harmless changes in whitespace or Markdown spelling.
The original string remains intact; selecting WYSIWYG does not force a conversion
of source that fails this check.

When generating fields from JSON Schema, opt in with `inputType: 'markdownEditor'`:

```ts
{
  type: 'string',
  inputType: 'markdownEditor',
  contentType: 'yfm',
  title: 'Description',
  default: '**Default description**',
  placeholder: 'Describe the page',
}
```

String `default` and `placeholder` become the corresponding field settings.
Existing `inputType: 'textarea'` and `contentType: 'yfm'` schemas still generate
`textArea`; string enums retain their `select` control. Existing configurations
therefore keep their current controls unless rich text editing is explicitly
requested.

---

## `textListInput`

Editable list of strings. Each row contains a text input and a remove button;
the add button appends an empty string. Values are stored as `string[]`, preserving
empty strings, duplicates, and order. Removing the final row stores `[]`.

| Property        | Type              | Required | Description                                |
| --------------- | ----------------- | -------- | ------------------------------------------ |
| `type`          | `'textListInput'` | yes      | Discriminator.                             |
| `name`          | `string`          | yes      | Path to the string array in `content`.     |
| `title`         | `string`          | yes      | Heading above the list.                    |
| `defaultValue`  | `string[]`        | no       | Initial values when the path is undefined. |
| `placeholder`   | `string`          | no       | Placeholder for each row's input.          |
| `addButtonText` | `string`          | no       | Add button label. Defaults to `Add item`.  |
| `when`          | `When`            | no       | Visibility.                                |

```tsx
const fields: Fields = [
  {
    type: 'textListInput',
    name: 'items',
    title: 'Items',
    placeholder: 'Enter a string',
    addButtonText: 'Add string',
    defaultValue: ['First', 'Second'],
  },
];
```

Resulting content:

```json
{
  "items": ["First", "Second"]
}
```

Use a repeating `section` for arrays of objects with several fields per item.

---

## `select`

Dropdown with single or multiple selection. Omit `multiple` (or set it to `false`)
to store a string; set `multiple: true` to store a `string[]` of option values.

| Property       | Type                                       | Required | Description                                                         |
| -------------- | ------------------------------------------ | -------- | ------------------------------------------------------------------- |
| `type`         | `'select'`                                 | yes      | Discriminator.                                                      |
| `name`         | `string`                                   | yes      | Path in `content`.                                                  |
| `title`        | `string`                                   | yes      | Label.                                                              |
| `options`      | `Array<{value: string; content?: string}>` | yes      | `value` is stored; `content` is displayed, falling back to `value`. |
| `multiple`     | `boolean`                                  | no       | Enable multiple selection. Defaults to `false`.                     |
| `defaultValue` | `string` or `string[]`                     | no       | String for single selection; string array when `multiple: true`.    |
| `hasClear`     | `boolean`                                  | no       | Show a clear button.                                                |
| `unsetOnClear` | `boolean`                                  | no       | Remove the data path when cleared; defaults to `false`.             |
| `placeholder`  | `string`                                   | no       | Placeholder. Defaults to `Not selected`.                            |
| `when`         | `When`                                     | no       | Visibility.                                                         |

`SelectField` combines common `SelectBaseField` properties with a discriminated
union: TypeScript checks that `defaultValue` matches `multiple`.

```tsx
const fields: Fields = [
  {
    type: 'select',
    name: 'layout',
    title: 'Layout',
    options: [
      {value: 'default', content: 'Default'},
      {value: 'wide', content: 'Wide'},
    ],
    defaultValue: 'default',
  },
  {
    type: 'select',
    name: 'layouts',
    title: 'Layouts',
    multiple: true,
    hasClear: true,
    options: [
      {value: 'default', content: 'Default'},
      {value: 'wide', content: 'Wide'},
    ],
    defaultValue: ['default', 'wide'],
  },
];
```

Resulting content:

```json
{
  "layout": "default",
  "layouts": ["default", "wide"]
}
```

Clearing a single select stores `''`; clearing a multiple select stores `[]`.
With `unsetOnClear: true`, clearing removes the data path; in a single select,
choosing an option with `value: ''` does the same.
An option in a single select can set `clearField` to remove another content path
when selected, for example to remove a button's image settings on **None**.

These explicit empty values take precedence over `defaultValue`. If a value is
missing or `null`, the select displays its default without overwriting existing
user input when that default changes.

---

## `aspectRatio`

Use the Ratio field to choose a video aspect ratio or enter a custom one:

```ts
const fields: Fields = [{type: 'aspectRatio', name: 'media.ratio', title: 'Ratio'}];
```

The options are **Auto**, **16:9**, **4:3**, **1:1**, **9:16**, and **Custom**.
**Auto** stores `'auto'`. Presets and valid custom values store height divided by
width: **16:9** stores `0.5625`. **Custom** opens a **Value** input; enter a ratio
such as `21:9` and press Enter or leave the input to save it. Clearing the select
removes the data path. If an empty field becomes enabled after `disabledWhen`
stops matching, it stores `'auto'`.

---

## `gravityIcon`

```ts
const fields: Fields = [{type: 'gravityIcon', name: 'gravityIcon'}];
```

**Gravity** opens a searchable icon grid and a color selector. Selecting it
for the first time stores `{name: 'ChartColumn', color: 'brand'}`. **URL** removes
the Gravity icon. Define the URL inputs and icon position separately, as in
[BasicCard](../sub-blocks/BasicCard/form.ts).

Changing the name preserves a string value. Changing its color converts it to
an object. Themed icons have separate Light and Dark controls; editing one
leaves the other intact.

---

## `segmentedRadioGroup`

Segmented control (mutually exclusive options).

| Property       | Type                                         | Required | Description                                                 |
| -------------- | -------------------------------------------- | -------- | ----------------------------------------------------------- |
| `type`         | `'segmentedRadioGroup'`                      | yes      | Discriminator.                                              |
| `name`         | `string`                                     | yes      | Path in `content`.                                          |
| `title`        | `string`                                     | yes      | Label.                                                      |
| `options`      | `Array<{ value: string; content?: string }>` | yes      | Segments.                                                   |
| `unsetOnClear` | `boolean`                                    | no       | The empty segment represents an absent property.            |
| `defaultValue` | `string`                                     | no       | Written into `content` on mount if the path is still empty. |
| `when`         | `When`                                       | no       | Visibility.                                                 |

---

## `switch`

Boolean toggle.

| Property       | Type       | Required | Description        |
| -------------- | ---------- | -------- | ------------------ |
| `type`         | `'switch'` | yes      | Discriminator.     |
| `name`         | `string`   | yes      | Path in `content`. |
| `title`        | `string`   | yes      | Label.             |
| `defaultValue` | `boolean`  | no       | Default Value.     |
| `when`         | `When`     | no       | Visibility.        |

---

## `colorInput`

Color picker (Gravity UI `unstable_ColorPicker`).

| Property       | Type           | Required | Description                                           |
| -------------- | -------------- | -------- | ----------------------------------------------------- |
| `type`         | `'colorInput'` | yes      | Discriminator.                                        |
| `name`         | `string`       | yes      | Path in `content`.                                    |
| `title`        | `string`       | yes      | Label.                                                |
| `defaultValue` | `string`       | no       | Hex color string. Falls back to `#000000` if omitted. |
| `when`         | `When`         | no       | Visibility.                                           |

---

## `divider`

Horizontal line for visual separation between fields — no value stored in `content`.

| Property | Type        | Required | Description    |
| -------- | ----------- | -------- | -------------- |
| `type`   | `'divider'` | yes      | Discriminator. |
| `when`   | `When`      | no       | Visibility.    |

---

## `text`

Static hint text — no value stored in `content`.

| Property | Type                 | Required | Description                                                            |
| -------- | -------------------- | -------- | ---------------------------------------------------------------------- |
| `type`   | `'text'`             | yes      | Discriminator.                                                         |
| `text`   | `string`             | yes      | Copy shown in the form.                                                |
| `level`  | `'danger' \| 'info'` | no       | Applies a coloured background banner style.                            |
| `color`  | `TextColor`          | no       | Gravity UI text color token (`'primary'`, `'hint'`, `'danger'`, etc.). |
| `when`   | `When`               | no       | Visibility.                                                            |
