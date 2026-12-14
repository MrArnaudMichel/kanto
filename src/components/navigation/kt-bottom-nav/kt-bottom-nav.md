# `<kt-bottom-nav>`

The tab bar along the bottom of a phone screen: three to five destinations,
each an icon over its label, within reach of the thumb.

```html
<kt-bottom-nav fixed active-href="/"></kt-bottom-nav>
```

```js
bar.items = [
  { label: 'Home', href: '/', icon: 'house' },
  { label: 'Inbox', href: '/inbox', icon: 'inbox', badge: '4' },
  { label: 'Projects', href: '/projects', icon: 'layers' },
  { label: 'Settings', href: '/settings', icon: 'settings' },
];
bar.activeHref = location.pathname;
```

## One list, two screens

It takes the same `KtNavItem`s as `kt-sub-menu-navigation` and fires the same
cancelable `kt-navigate`. One list of destinations feeds the sidebar on a wide
screen and this bar on a phone. Children are not drawn, because a bottom bar
has one level. Keep the deeper pages in the sidebar or in the page itself.

## Labels, always

Every destination shows its label under its icon. An icon nobody can name is a
guess, and a bar of five guesses is a game. The current page's icon sits on a
pill, in the primary colour, so the bar shows where you are by more than a
colour.

A `badge` (a count, a short status) sits on the icon, and a screen reader reads
it after the label: "Inbox 4".

## On the screen

With `fixed`, the bar pins itself to the bottom of the screen. Leave room for it
under the page's last line, or the bar covers it:

```css
main {
  padding-bottom: calc(64px + env(safe-area-inset-bottom));
}
```

The bar keeps clear of the phone's home indicator by itself
(`env(safe-area-inset-bottom)`; give the page `viewport-fit=cover` for the
inset to exist). Show it on a phone only, beside a sidebar or a `kt-header` for
the wider screens:

```css
@media (min-width: 900px) {
  kt-bottom-nav {
    display: none;
  }
}
```

## Client-side routing

`kt-navigate` is cancelable. Cancel it and route yourself:

```js
bar.addEventListener('kt-navigate', (event) => {
  event.preventDefault();
  router.push(event.detail.item.href);
});
```

A click with a modifier key (a new tab, a new window) is left to the browser
and fires nothing.

## API

| Property     | Attribute     | Type                   | Default |
| ------------ | ------------- | ---------------------- | ------- |
| `items`      | —             | `readonly KtNavItem[]` | `[]`    |
| `activeHref` | `active-href` | `string`               | `''`    |
| `fixed`      | `fixed`       | `boolean`              | `false` |
| `label`      | `label`       | `string`               | `''`    |

`label` names the landmark. It defaults to the translated "Main navigation".

| Event         | Detail                | Cancelable |
| ------------- | --------------------- | ---------- |
| `kt-navigate` | `{ item: KtNavItem }` | yes        |

| Part   | Description          |
| ------ | -------------------- |
| `base` | The `<nav>`          |
| `item` | A destination's link |

| Custom property          | Default |
| ------------------------ | ------- |
| `--kt-bottom-nav-height` | `64px`  |
