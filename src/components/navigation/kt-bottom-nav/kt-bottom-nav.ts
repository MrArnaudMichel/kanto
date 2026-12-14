import { css, html, nothing, type TemplateResult } from 'lit';
import { property } from 'lit/decorators.js';
import { KtElement, defineElement } from '#internal/kt-element';
import { emit } from '#internal/events';
import { strings } from '#internal/strings';
import type { KtNavItem } from '../kt-sub-menu-navigation/kt-sub-menu-navigation.js';
import '../../core/kt-icon/kt-icon.js';
import '../../core/kt-badge/kt-badge.js';

/**
 * The tab bar along the bottom of a phone screen: three to five destinations,
 * each an icon over its label, within reach of the thumb.
 *
 * Every label is written, never left to the icon alone — an icon nobody can
 * name is a guess. The bar keeps clear of the phone's home indicator
 * (`env(safe-area-inset-bottom)`), and with `fixed` it pins itself to the
 * bottom of the screen; leave room for it under the page's last line.
 *
 * It takes the same items as `kt-sub-menu-navigation`, and fires the same
 * cancelable `kt-navigate`, so one list of destinations feeds the sidebar on a
 * wide screen and this bar on a phone. Children are not drawn: a bottom bar
 * has one level.
 *
 * @element kt-bottom-nav
 *
 * @csspart base - The `<nav>`.
 * @csspart item - A destination's link.
 *
 * @cssproperty --kt-bottom-nav-height - The bar's height, above the safe area. 64px.
 *
 * @fires kt-navigate - A destination was chosen. `detail: { item }`. Cancel it
 *   to keep the browser from following the href, for client-side routing.
 *
 * @example
 * ```js
 * bar.items = [
 *   { label: 'Home', href: '/', icon: 'house' },
 *   { label: 'Inbox', href: '/inbox', icon: 'inbox', badge: '4' },
 *   { label: 'Settings', href: '/settings', icon: 'settings' },
 * ];
 * bar.activeHref = location.pathname;
 * ```
 */
export class KtBottomNav extends KtElement {
  static override styles = [
    KtElement.styles,
    css`
      :host {
        display: block;
        --kt-bottom-nav-height: 64px;
      }

      :host([fixed]) {
        position: fixed;
        right: 0;
        bottom: 0;
        left: 0;
        z-index: var(--z-dropdown);
      }

      nav {
        padding-bottom: env(safe-area-inset-bottom);
        background-color: var(--surface-page);
        border-top: var(--border-width) solid var(--border-subtle);
      }

      ul {
        display: flex;
        margin: 0;
        padding: 0;
        list-style: none;
      }

      li {
        display: flex;
        flex: 1 1 0;
        min-width: 0;
      }

      /* The whole cell is the target, not just the icon: a thumb lands
         wherever it lands. */
      a {
        position: relative;
        display: flex;
        flex: 1;
        flex-direction: column;
        gap: 4px;
        align-items: center;
        justify-content: center;
        min-width: 0;
        min-height: var(--kt-bottom-nav-height);
        padding: 8px 4px;
        color: var(--text-muted);
        /* 12px at every breakpoint: the small text token drops to 10px on a
           phone, which is where this bar lives. */
        font: 400 calc(12px * var(--text-scale, 1)) / calc(16px * var(--text-scale, 1))
          var(--font-family-body);
        text-decoration: none;
        -webkit-tap-highlight-color: transparent;
        transition: color var(--duration-instant);
      }

      a:hover {
        color: var(--text-body);
      }

      a[aria-current='page'] {
        color: var(--color-primary-text);
      }

      a[aria-disabled='true'] {
        color: var(--text-disabled);
        cursor: not-allowed;
      }

      /* Inside the cell: the bar is flush with the screen's edges. */
      a:focus-visible {
        outline: var(--outline-width) solid var(--color-primary-base);
        outline-offset: calc(-1 * var(--outline-width));
        border-radius: var(--border-radius);
      }

      /* The current page's icon sits on a pill, so the bar says where you
         are by more than a colour. */
      .icon {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 56px;
        height: 28px;
        border-radius: var(--radius-full);
        transition: background-color var(--duration-instant);
      }

      a[aria-current='page'] .icon {
        background-color: var(--color-primary-soft);
      }

      .badge {
        position: absolute;
        top: 4px;
        left: calc(50% + 8px);
      }

      .label {
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      a[aria-current='page'] .label {
        font-weight: 600;
      }
    `,
  ];

  /** The destinations, three to five of them. Children are not drawn. */
  @property({ attribute: false })
  items: readonly KtNavItem[] = [];

  /** The href of the current page; its item is marked `aria-current="page"`. */
  @property({ type: String, attribute: 'active-href' })
  activeHref = '';

  /** Pins the bar to the bottom of the screen. */
  @property({ type: Boolean, reflect: true })
  fixed = false;

  /** Accessible name for the navigation. Defaults to the translated "Main navigation". */
  @property({ type: String })
  label = '';

  private isActive(item: KtNavItem): boolean {
    return item.active === true || (this.activeHref !== '' && item.href === this.activeHref);
  }

  private onSelect(event: MouseEvent, item: KtNavItem): void {
    if (item.disabled) {
      event.preventDefault();
      return;
    }
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    const proceed = emit(this, 'kt-navigate', { item });
    if (proceed.defaultPrevented) event.preventDefault();
  }

  private renderItem(item: KtNavItem): TemplateResult {
    return html`<li>
      <a
        part="item"
        href=${item.disabled ? nothing : (item.href ?? nothing)}
        aria-current=${this.isActive(item) ? 'page' : nothing}
        aria-disabled=${item.disabled ? 'true' : nothing}
        @click=${(event: MouseEvent) => this.onSelect(event, item)}
      >
        <span class="icon">
          ${item.icon ? html`<kt-icon name=${item.icon} size="20"></kt-icon>` : nothing}
        </span>
        <span class="label">${item.label}</span>
        ${
          // After the label, so it reads "Inbox 4", but drawn on the icon.
          item.badge
            ? html`<kt-badge class="badge" variant="count">${item.badge}</kt-badge>`
            : nothing
        }
      </a>
    </li>`;
  }

  override render(): TemplateResult {
    return html`<nav part="base" aria-label=${this.label || strings().mainNavigation}>
      <ul>
        ${this.items.map((item) => this.renderItem(item))}
      </ul>
    </nav>`;
  }
}

defineElement('kt-bottom-nav', KtBottomNav);

declare global {
  interface HTMLElementTagNameMap {
    'kt-bottom-nav': KtBottomNav;
  }
}
