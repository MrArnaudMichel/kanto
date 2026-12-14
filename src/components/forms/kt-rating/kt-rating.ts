import { css, html, nothing, svg, type PropertyValues, type TemplateResult } from 'lit';
import { property, state } from 'lit/decorators.js';
import { KtElement, defineElement } from '#internal/kt-element';
import { emit, uniqueId } from '#internal/events';
import { strings } from '#internal/strings';
import {
  attachFormInternals,
  setFormValue,
  setValidity,
  type UsableInternals,
} from '#internal/form-control';

export type KtRatingSize = 'small' | 'medium' | 'large';

/** A star, drawn rather than taken from the icon set: it is filled, and icons are strokes. */
const STAR = svg`<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" />`;

const star = (): TemplateResult =>
  html`<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${STAR}</svg>`;

/**
 * A rating out of a few stars: one to give, or one to show.
 *
 * To give, it is a radio group — one star per choice, one tab stop, the arrow
 * keys to move — and a form control, submitting its value under its `name`.
 * A second click on the chosen star takes the rating back, unless it is
 * `required`.
 *
 * To show (`readonly`), it is a single image named by its value, and it draws
 * fractions: 3.7 fills seven tenths of the fourth star. An average of reviews
 * is rarely a whole number.
 *
 * @element kt-rating
 *
 * @csspart base - The group of stars.
 * @csspart star - A star.
 * @csspart label - The visible label.
 *
 * @cssproperty --kt-rating-color - A filled star's colour. The warning colour.
 *
 * @fires kt-change - The rating changed. `detail: { value }`, 0 for none.
 *
 * @example
 * ```html
 * <kt-rating label="Your rating" name="rating"></kt-rating>
 * <kt-rating readonly value="4.3"></kt-rating>
 * ```
 */
export class KtRating extends KtElement {
  static readonly formAssociated = true;

  static override styles = [
    KtElement.styles,
    css`
      :host {
        display: inline-flex;
        flex-direction: column;
        gap: var(--gap-button);
        --kt-rating-color: var(--color-warning-base);
        --star-size: 24px;
      }
      :host([size='small']) {
        --star-size: 16px;
      }
      :host([size='large']) {
        --star-size: 32px;
      }

      .label {
        color: var(--text-body);
        font: var(--font-normal-medium);
      }
      :host([hide-label]) .label {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }

      .stars {
        display: inline-flex;
        gap: 2px;
      }

      .star {
        position: relative;
        display: inline-flex;
        width: var(--star-size);
        height: var(--star-size);
        padding: 0;
        color: var(--color-dark-24);
        border-radius: var(--border-radius);
      }

      [role='radio'] {
        cursor: pointer;
        transition: scale var(--duration-instant) var(--easing-standard);
      }
      [role='radio']:focus-visible {
        outline: var(--outline-width) solid var(--color-primary-base);
        outline-offset: 2px;
      }
      [role='radio'][aria-disabled='true'] {
        cursor: not-allowed;
      }
      .stars:not(.inactive) [role='radio']:hover {
        scale: 1.12;
      }

      svg {
        display: block;
        width: 100%;
        height: 100%;
        fill: currentColor;
      }

      /* The filled star sits on the empty one, cut to its share of it. */
      .fill {
        position: absolute;
        inset: 0 auto 0 0;
        width: 0;
        overflow: hidden;
        color: var(--kt-rating-color);
      }
      .fill svg {
        width: var(--star-size);
      }
      :host(:dir(rtl)) .fill {
        inset: 0 0 0 auto;
      }
      :host(:dir(rtl)) .fill svg {
        margin-left: auto;
      }

      .filled .fill {
        width: 100%;
      }

      .inactive .star {
        opacity: 0.5;
      }

      @media (prefers-reduced-motion: reduce) {
        [role='radio'] {
          transition: none;
        }
      }
    `,
  ];

  private internals: UsableInternals | null = null;
  private defaultValue = 0;
  private readonly labelId = uniqueId('kt-rating-label');

  /** The rating, 0 for none. Whole stars when editable; any fraction read-only. */
  @property({ type: Number })
  value = 0;

  /** How many stars. */
  @property({ type: Number })
  max = 5;

  /** Shows the rating, takes none: one image, fractions drawn. */
  @property({ type: Boolean, reflect: true })
  readonly = false;

  @property({ type: Boolean, reflect: true })
  disabled = false;

  /** A rating must be given; the chosen star no longer takes it back. */
  @property({ type: Boolean, reflect: true })
  required = false;

  @property({ type: String })
  name = '';

  /** The visible label, and the group's name. */
  @property({ type: String })
  label = '';

  /** Keeps the label for screen readers only. */
  @property({ type: Boolean, reflect: true, attribute: 'hide-label' })
  hideLabel = false;

  @property({ type: String, reflect: true })
  size: KtRatingSize = 'medium';

  /** Disabled by an enclosing `<fieldset>`, which leaves `disabled` alone. */
  @state() private formDisabled = false;

  /** The star under the pointer, previewing a choice. 0 for none. */
  @state() private hovered = 0;

  private get inactive(): boolean {
    return this.disabled || this.formDisabled;
  }

  /** The value as stars to check: whole, within 0 and max. */
  private get chosen(): number {
    return Math.min(Math.max(Math.round(this.value) || 0, 0), this.max);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.internals ??= attachFormInternals(this);
    this.defaultValue = this.value;
  }

  override willUpdate(changed: PropertyValues<this>): void {
    if (
      changed.has('value') ||
      changed.has('required') ||
      changed.has('readonly') ||
      this.stringsChanged(changed)
    ) {
      const chosen = this.readonly ? 0 : this.chosen;
      setFormValue(this.internals, chosen > 0 ? String(chosen) : null);
      const missing = this.required && !this.readonly && chosen === 0;
      setValidity(
        this.internals,
        { valueMissing: missing },
        missing ? strings().ratingRequired : '',
      );
    }
  }

  formResetCallback(): void {
    this.value = this.defaultValue;
  }

  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
  }

  formStateRestoreCallback(state: string | null): void {
    this.value = Number(state) || 0;
  }

  override focus(options?: FocusOptions): void {
    this.shadowRoot?.querySelector<HTMLElement>('[tabindex="0"]')?.focus(options);
  }

  private choose(value: number, toggle: boolean): void {
    if (this.inactive || this.readonly) return;
    const next = toggle && value === this.chosen && !this.required ? 0 : value;
    if (next === this.chosen && next === this.value) return;
    this.value = next;
    emit(this, 'kt-change', { value: next });
    void this.updateComplete.then(() => this.focus());
  }

  private onKeyDown(event: KeyboardEvent): void {
    if (this.inactive) return;
    const rtl = getComputedStyle(this).direction === 'rtl';
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = rtl ? 'ArrowRight' : 'ArrowLeft';
    const from = this.chosen;
    let to: number;
    switch (event.key) {
      case forward:
      case 'ArrowUp':
        to = Math.min(from + 1, this.max);
        break;
      case back:
      case 'ArrowDown':
        to = Math.max(from - 1, 1);
        break;
      case 'Home':
        to = 1;
        break;
      case 'End':
        to = this.max;
        break;
      default:
        return;
    }
    event.preventDefault();
    this.choose(to, false);
  }

  private renderLabel(): TemplateResult | typeof nothing {
    return this.label
      ? html`<span part="label" class="label" id=${this.labelId}>${this.label}</span>`
      : nothing;
  }

  private renderReadonly(): TemplateResult {
    const value = Math.min(Math.max(this.value || 0, 0), this.max);
    const shown = Math.round(value * 10) / 10;
    return html`${this.renderLabel()}
      <span
        part="base"
        class="stars"
        role="img"
        aria-label=${
          this.label
            ? `${this.label}: ${strings().ratingOf(shown, this.max)}`
            : strings().ratingOf(shown, this.max)
        }
      >
        ${Array.from({ length: this.max }, (_, index) => {
          const share = Math.min(Math.max(value - index, 0), 1);
          return html`<span part="star" class="star">
            ${star()}
            <span class="fill" style=${`width:${Math.round(share * 100)}%`}>${star()}</span>
          </span>`;
        })}
      </span>`;
  }

  override render(): TemplateResult {
    if (this.readonly) return this.renderReadonly();

    const chosen = this.chosen;
    const shown = this.hovered || chosen;
    const stop = chosen || 1;
    return html`${this.renderLabel()}
      <span
        part="base"
        class="stars ${this.inactive ? 'inactive' : ''}"
        role="radiogroup"
        aria-labelledby=${this.label ? this.labelId : nothing}
        aria-label=${this.label ? nothing : strings().rating}
        aria-required=${this.required ? 'true' : nothing}
        @keydown=${this.onKeyDown}
        @pointerleave=${() => (this.hovered = 0)}
      >
        ${Array.from({ length: this.max }, (_, index) => {
          const count = index + 1;
          return html`<span
            part="star"
            class="star ${count <= shown ? 'filled' : ''}"
            role="radio"
            aria-checked=${count === chosen ? 'true' : 'false'}
            aria-label=${strings().stars(count)}
            aria-disabled=${this.inactive ? 'true' : nothing}
            tabindex=${!this.inactive && count === stop ? '0' : '-1'}
            @click=${() => this.choose(count, true)}
            @pointerenter=${() => {
              if (!this.inactive) this.hovered = count;
            }}
          >
            ${star()}
            <span class="fill">${star()}</span>
          </span>`;
        })}
      </span>`;
  }
}

defineElement('kt-rating', KtRating);

declare global {
  interface HTMLElementTagNameMap {
    'kt-rating': KtRating;
  }
}
