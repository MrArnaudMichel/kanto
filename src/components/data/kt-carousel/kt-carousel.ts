import { css, html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { KtElement, defineElement } from '#internal/kt-element';
import { emit } from '#internal/events';
import { strings } from '#internal/strings';
import '../../core/kt-button/kt-button.js';

/**
 * A row of slides that scrolls sideways, one stop at a time: cards, pictures,
 * testimonials.
 *
 * The track is the browser's own scroller with snap points, so a swipe, a
 * trackpad and the arrow keys (the track takes the focus) move it as they
 * move any scroller; Previous, Next and a dot per stop sit under it. Nothing
 * turns by itself — a slide that moves while someone reads it is a slide they
 * lose.
 *
 * Each child is a slide. It is named for assistive technology as a group,
 * "2 of 5", unless it carries an `aria-label` of its own.
 *
 * @element kt-carousel
 *
 * @slot - The slides.
 *
 * @csspart base - The carousel region.
 * @csspart track - The scrolling row.
 * @csspart controls - The row under it: Previous, the dots, Next.
 *
 * @cssproperty --kt-carousel-gap - Space between slides. The card gap.
 * @cssproperty --kt-carousel-slide-width - A slide's width, to override what `per-view` works out.
 *
 * @fires kt-slide-change - Another stop came into place. `detail: { index }`.
 *
 * @example
 * ```html
 * <kt-carousel label="Featured" per-view="2">
 *   <kt-card>…</kt-card>
 *   <kt-card>…</kt-card>
 *   <kt-card>…</kt-card>
 * </kt-carousel>
 * ```
 */
export class KtCarousel extends KtElement {
  static override styles = [
    KtElement.styles,
    css`
      :host {
        display: block;
        min-width: 0;
        --kt-carousel-gap: var(--gap-card);
      }

      .carousel {
        display: flex;
        flex-direction: column;
        gap: var(--gap-form);
      }

      .track {
        display: flex;
        gap: var(--kt-carousel-gap);
        overflow-x: auto;
        overscroll-behavior-x: contain;
        scroll-snap-type: x mandatory;
        scrollbar-width: none;
        border-radius: var(--border-radius-card);
      }
      .track::-webkit-scrollbar {
        display: none;
      }
      /* Inside the track: it scrolls, so it would cut a ring drawn outside. */
      .track:focus-visible {
        outline: var(--outline-width) solid var(--color-primary-base);
        outline-offset: calc(-1 * var(--outline-width));
      }

      ::slotted(*) {
        flex: 0 0
          var(
            --kt-carousel-slide-width,
            calc((100% - (var(--per-view) - 1) * var(--kt-carousel-gap)) / var(--per-view))
          );
        min-width: 0;
        scroll-snap-align: start;
      }

      .controls {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--gap-button);
      }

      .dots {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        min-width: 0;
      }

      /* A 24px target round an 8px dot. */
      .dot {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 24px;
        height: 24px;
        margin: 0;
        padding: 0;
        background: none;
        border: none;
        border-radius: var(--radius-full);
        cursor: pointer;
      }
      .dot::before {
        width: 8px;
        height: 8px;
        background-color: var(--color-dark-24);
        border-radius: var(--radius-full);
        transition:
          width var(--duration-normal) var(--easing-standard),
          background-color var(--duration-instant);
        content: '';
      }
      .dot:hover::before {
        background-color: var(--text-muted);
      }
      .dot[aria-current='true']::before {
        width: 20px;
        background-color: var(--color-primary-base);
      }
      .dot:focus-visible {
        outline: var(--outline-width) solid var(--color-primary-base);
        outline-offset: calc(-1 * var(--outline-width));
      }

      @media (prefers-reduced-motion: reduce) {
        .dot::before {
          transition: none;
        }
      }
    `,
  ];

  /** Accessible name for the carousel. Defaults to the translated "Carousel". */
  @property({ type: String })
  label = '';

  /** How many slides show at once. */
  @property({ type: Number, attribute: 'per-view' })
  perView = 1;

  /** The stop in place, counted from 0. */
  @state() private current = 0;

  /** Where the track can stop, in pixels from its start: one per slide, the last ones merged at the end. */
  @state() private stops: number[] = [];

  @query('.track') private track!: HTMLElement;

  private slides: HTMLElement[] = [];
  /** The slides whose name Kanto wrote, so it rewrites only those. */
  private readonly named = new WeakSet<HTMLElement>();
  private resizeObserver: ResizeObserver | null = null;
  private frame = 0;
  private settleTimer = 0;

  /** The stop in place, counted from 0. */
  get index(): number {
    return this.current;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (typeof ResizeObserver === 'function') {
      this.resizeObserver = new ResizeObserver(() => this.measure());
    }
  }

  override firstUpdated(): void {
    this.resizeObserver?.observe(this.track);
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed);
    // Another number of slides at once moves every stop.
    if (changed.has('perView') && this.hasUpdated) this.measure();
    // The slides are the page's own elements: their names follow a change of language here.
    if (this.stringsChanged(changed)) this.nameSlides();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    cancelAnimationFrame(this.frame);
    clearTimeout(this.settleTimer);
  }

  /** Moves to stop `index`, as its dot does. */
  goTo(index: number): void {
    if (this.stops.length === 0) return;
    const target = Math.min(Math.max(index, 0), this.stops.length - 1);
    const left = this.stops[target]!;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (Math.abs(this.position() - left) < 1) {
      this.settle();
      return;
    }
    this.track.dataset.scrolling = '';
    this.track.scrollTo({
      left: this.rtl() ? -left : left,
      behavior: reduce ? 'instant' : 'smooth',
    });
    // scrollend ends it; this, where the browser has no scrollend or the scroll was interrupted.
    clearTimeout(this.settleTimer);
    this.settleTimer = window.setTimeout(() => this.settle(), 1000);
  }

  /** One stop on. */
  next(): void {
    this.goTo(this.current + 1);
  }

  /** One stop back. */
  previous(): void {
    this.goTo(this.current - 1);
  }

  private rtl(): boolean {
    return getComputedStyle(this).direction === 'rtl';
  }

  /** How far the track has scrolled from its start, whatever the direction. */
  private position(): number {
    return Math.abs(this.track.scrollLeft);
  }

  private onSlotChange(event: Event): void {
    const slot = event.target as HTMLSlotElement;
    this.slides = slot
      .assignedElements({ flatten: true })
      .filter((node): node is HTMLElement => node instanceof HTMLElement);
    this.nameSlides();
    this.measure();
  }

  private nameSlides(): void {
    const total = this.slides.length;
    this.slides.forEach((slide, index) => {
      slide.setAttribute('role', 'group');
      slide.setAttribute('aria-roledescription', strings().slideRole);
      if (!slide.hasAttribute('aria-label') || this.named.has(slide)) {
        slide.setAttribute('aria-label', strings().slideOf(index + 1, total));
        this.named.add(slide);
      }
    });
  }

  /** Works out the stops from where the slides sit. */
  private measure(): void {
    if (!this.track) return;
    const max = this.track.scrollWidth - this.track.clientWidth;
    const box = this.track.getBoundingClientRect();
    const rtl = this.rtl();
    const stops: number[] = [];
    for (const slide of this.slides) {
      const rect = slide.getBoundingClientRect();
      const offset = (rtl ? box.right - rect.right : rect.left - box.left) + this.position();
      const stop = Math.round(Math.min(Math.max(offset, 0), max));
      if (stops.length === 0 || stop - stops[stops.length - 1]! >= 1) stops.push(stop);
    }
    this.stops = max > 1 ? stops : [];
    this.locate(false);
  }

  /** Finds the stop nearest the scroll position. */
  private locate(announce: boolean): void {
    if (this.stops.length === 0) {
      this.current = 0;
      return;
    }
    const position = this.position();
    let nearest = 0;
    this.stops.forEach((stop, index) => {
      if (Math.abs(stop - position) < Math.abs(this.stops[nearest]! - position)) nearest = index;
    });
    if (nearest === this.current) return;
    this.current = nearest;
    if (announce) emit(this, 'kt-slide-change', { index: nearest });
  }

  private onScroll(): void {
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(() => this.locate(true));
  }

  private settle(): void {
    clearTimeout(this.settleTimer);
    this.locate(true);
    delete this.track.dataset.scrolling;
  }

  private renderControls(): TemplateResult | typeof nothing {
    if (this.stops.length < 2) return nothing;
    const last = this.stops.length - 1;
    const { previousSlide, nextSlide, goToSlide } = strings();
    return html`<div part="controls" class="controls">
      <kt-button
        class="previous"
        variant="secondary"
        size="small"
        icon="chevron-left"
        label=${previousSlide}
        ?disabled=${this.current === 0}
        @click=${() => this.previous()}
      ></kt-button>
      <div class="dots">
        ${this.stops.map(
          (_, index) =>
            html`<button
              class="dot"
              type="button"
              aria-label=${goToSlide(index + 1)}
              aria-current=${index === this.current ? 'true' : nothing}
              @click=${() => this.goTo(index)}
            ></button>`,
        )}
      </div>
      <kt-button
        class="next"
        variant="secondary"
        size="small"
        icon="chevron-right"
        label=${nextSlide}
        ?disabled=${this.current === last}
        @click=${() => this.next()}
      ></kt-button>
    </div>`;
  }

  override render(): TemplateResult {
    return html`<div
      part="base"
      class="carousel"
      role="region"
      aria-roledescription=${strings().carouselRole}
      aria-label=${this.label || strings().carousel}
    >
      <div
        part="track"
        class="track"
        tabindex="0"
        style=${`--per-view:${Math.max(1, this.perView || 1)}`}
        @scroll=${this.onScroll}
        @scrollend=${() => this.settle()}
      >
        <slot @slotchange=${this.onSlotChange}></slot>
      </div>
      ${this.renderControls()}
    </div>`;
  }
}

defineElement('kt-carousel', KtCarousel);

declare global {
  interface HTMLElementTagNameMap {
    'kt-carousel': KtCarousel;
  }
}
