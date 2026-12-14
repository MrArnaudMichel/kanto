# `<kt-rating>`

A rating out of a few stars, either one to give or one to show.

```html
<kt-rating label="Your rating" name="rating"></kt-rating>
<kt-rating readonly value="4.3"></kt-rating>
```

## To give

The stars are a radio group: one choice per star, one tab stop, the arrow keys
to move, Home and End for the ends. Hovering previews the choice. A second click
on the chosen star takes the rating back to none, unless the rating is
`required`.

It is a form control. It submits its value, a whole number of stars, under its
`name`, and submits nothing while no star is chosen. It goes back to its first
value on a reset, and a `required` rating left empty stops the form with
"Choose a rating."

## To show

`readonly` draws the rating as one image, named by its value ("4.3 out of 5"),
and draws fractions too: 4.3 fills three tenths of the fifth star. An average of
reviews is rarely a whole number.

```html
<kt-rating readonly value="4.3" size="small"></kt-rating>
```

## API

| Property    | Attribute    | Type                             | Default    |
| ----------- | ------------ | -------------------------------- | ---------- |
| `value`     | `value`      | `number`                         | `0`        |
| `max`       | `max`        | `number`                         | `5`        |
| `readonly`  | `readonly`   | `boolean`                        | `false`    |
| `disabled`  | `disabled`   | `boolean`                        | `false`    |
| `required`  | `required`   | `boolean`                        | `false`    |
| `name`      | `name`       | `string`                         | `''`       |
| `label`     | `label`      | `string`                         | `''`       |
| `hideLabel` | `hide-label` | `boolean`                        | `false`    |
| `size`      | `size`       | `'small' \| 'medium' \| 'large'` | `'medium'` |

`value` is 0 for no rating. An editable rating rounds it to a whole star.

| Event       | Detail              |
| ----------- | ------------------- |
| `kt-change` | `{ value: number }` |

| Part    | Description       |
| ------- | ----------------- |
| `base`  | The row of stars  |
| `star`  | A star            |
| `label` | The visible label |

| Custom property     | Default                |
| ------------------- | ---------------------- |
| `--kt-rating-color` | `--color-warning-base` |
