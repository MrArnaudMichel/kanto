# `<kt-carousel>`

A row of slides that scrolls sideways, one stop at a time: cards, pictures,
testimonials.

```html
<kt-carousel label="Featured" per-view="2">
  <kt-card><strong slot="header">Ledger</strong>…</kt-card>
  <kt-card><strong slot="header">Atlas</strong>…</kt-card>
  <kt-card><strong slot="header">Relay</strong>…</kt-card>
</kt-carousel>
```

## The browser's own scroller

The track is a plain horizontal scroller with snap points. A swipe, a trackpad
and the arrow keys move it the way they move any scroller (the track takes the
focus). Previous, Next and a dot per stop sit under it. When every slide fits,
there are no controls.

Nothing turns by itself. A slide that moves while someone reads it is a slide
they lose, so there is no autoplay.

## Slides

Each child is a slide, as wide as the carousel divided by `per-view`, less the
gaps. To size the slides another way, set `--kt-carousel-slide-width` (`280px`,
`80%`).

A screen reader hears each slide as a group named by its place, "2 of 5". Give a
slide its own `aria-label` and the carousel keeps it.

## Driving it

```js
carousel.next();
carousel.previous();
carousel.goTo(2);
carousel.addEventListener('kt-slide-change', (event) => console.log(event.detail.index));
```

`index` is the stop in place, counted from 0. With several slides in view, the
last stops merge: four slides two at a time have three places to stop.

## API

| Property  | Attribute  | Type     | Default |
| --------- | ---------- | -------- | ------- |
| `label`   | `label`    | `string` | `''`    |
| `perView` | `per-view` | `number` | `1`     |
| `index`   | —          | `number` | `0`     |

`label` names the region. It defaults to the translated "Carousel". `index` is
read-only.

| Method        | Description           |
| ------------- | --------------------- |
| `goTo(index)` | Moves to stop `index` |
| `next()`      | One stop on           |
| `previous()`  | One stop back         |

| Event             | Detail              |
| ----------------- | ------------------- |
| `kt-slide-change` | `{ index: number }` |

| Part       | Description              |
| ---------- | ------------------------ |
| `base`     | The carousel region      |
| `track`    | The scrolling row        |
| `controls` | Previous, the dots, Next |

| Custom property             | Default         |
| --------------------------- | --------------- |
| `--kt-carousel-gap`         | `--gap-card`    |
| `--kt-carousel-slide-width` | from `per-view` |
