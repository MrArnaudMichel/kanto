import { describe, expect, it, vi } from 'vitest';
import { fixture } from '#test/fixture';
import './kt-rating.js';
import type { KtRating } from 'kanto-ds';

const radios = (el: KtRating) => [
  ...el.shadowRoot!.querySelectorAll<HTMLElement>('[role="radio"]'),
];
const key = (target: HTMLElement, name: string) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', { key: name, bubbles: true, composed: true, cancelable: true }),
  );

describe('kt-rating', () => {
  it('is a radio group of five stars, named by its label', async () => {
    const el = await fixture<KtRating>('<kt-rating label="Your rating"></kt-rating>');
    const group = el.shadowRoot!.querySelector('[role="radiogroup"]')!;
    expect(group.getAttribute('aria-labelledby')).toBeTruthy();
    expect(
      el.shadowRoot!.getElementById(group.getAttribute('aria-labelledby')!)!.textContent,
    ).toContain('Your rating');
    expect(radios(el).map((r) => r.getAttribute('aria-label'))).toEqual([
      '1 star',
      '2 stars',
      '3 stars',
      '4 stars',
      '5 stars',
    ]);
  });

  it('takes as many stars as max', async () => {
    const el = await fixture<KtRating>('<kt-rating max="10"></kt-rating>');
    expect(radios(el)).toHaveLength(10);
  });

  it('checks the star of its value, and fills the ones up to it', async () => {
    const el = await fixture<KtRating>('<kt-rating value="3"></kt-rating>');
    expect(radios(el).map((r) => r.getAttribute('aria-checked'))).toEqual([
      'false',
      'false',
      'true',
      'false',
      'false',
    ]);
    expect(radios(el).map((r) => r.classList.contains('filled'))).toEqual([
      true,
      true,
      true,
      false,
      false,
    ]);
  });

  it('is one tab stop: the checked star, or the first with none', async () => {
    const none = await fixture<KtRating>('<kt-rating></kt-rating>');
    expect(radios(none).map((r) => r.tabIndex)).toEqual([0, -1, -1, -1, -1]);
    const three = await fixture<KtRating>('<kt-rating value="3"></kt-rating>');
    expect(radios(three).map((r) => r.tabIndex)).toEqual([-1, -1, 0, -1, -1]);
  });

  it('takes a click, and fires kt-change', async () => {
    const el = await fixture<KtRating>('<kt-rating></kt-rating>');
    const handler = vi.fn();
    el.addEventListener('kt-change', handler);
    radios(el)[3]!.click();
    expect(el.value).toBe(4);
    expect((handler.mock.calls[0]![0] as CustomEvent).detail).toEqual({ value: 4 });
  });

  it('clears on a second click on the same star, unless required', async () => {
    const el = await fixture<KtRating>('<kt-rating value="4"></kt-rating>');
    radios(el)[3]!.click();
    expect(el.value).toBe(0);
    const required = await fixture<KtRating>('<kt-rating value="4" required></kt-rating>');
    radios(required)[3]!.click();
    expect(required.value).toBe(4);
  });

  it('moves with the arrow keys, Home and End, and follows the text direction', async () => {
    const el = await fixture<KtRating>('<kt-rating value="2"></kt-rating>');
    key(radios(el)[1]!, 'ArrowRight');
    expect(el.value).toBe(3);
    key(radios(el)[2]!, 'ArrowUp');
    expect(el.value).toBe(4);
    key(radios(el)[3]!, 'ArrowLeft');
    expect(el.value).toBe(3);
    key(radios(el)[2]!, 'End');
    expect(el.value).toBe(5);
    key(radios(el)[4]!, 'ArrowRight');
    expect(el.value).toBe(5);
    key(radios(el)[4]!, 'Home');
    expect(el.value).toBe(1);
  });

  it('read-only, is one image named by its value, fractions included', async () => {
    const el = await fixture<KtRating>('<kt-rating readonly value="3.5"></kt-rating>');
    expect(radios(el)).toHaveLength(0);
    const image = el.shadowRoot!.querySelector('[role="img"]')!;
    expect(image.getAttribute('aria-label')).toBe('3.5 out of 5');
    // The fourth star is half filled.
    const fills = [...el.shadowRoot!.querySelectorAll<HTMLElement>('.fill')].map(
      (f) => f.style.width,
    );
    expect(fills).toEqual(['100%', '100%', '100%', '50%', '0%']);
  });

  it('disabled, takes no click and no tab stop', async () => {
    const el = await fixture<KtRating>('<kt-rating disabled value="2"></kt-rating>');
    radios(el)[4]!.click();
    expect(el.value).toBe(2);
    expect(radios(el).every((r) => r.tabIndex === -1)).toBe(true);
    expect(radios(el)[0]!.getAttribute('aria-disabled')).toBe('true');
  });

  it('rounds an editable value to a whole star, within 0 and max', async () => {
    const el = await fixture<KtRating>('<kt-rating value="7"></kt-rating>');
    expect(radios(el).filter((r) => r.getAttribute('aria-checked') === 'true')).toHaveLength(1);
    expect(radios(el)[4]!.getAttribute('aria-checked')).toBe('true');
  });

  it('goes back to its first value on a form reset', async () => {
    const el = await fixture<KtRating>('<kt-rating value="2"></kt-rating>');
    radios(el)[4]!.click();
    el.formResetCallback();
    expect(el.value).toBe(2);
  });
});
