/**
 * A field's hover, focus and error ring is drawn inside its own box. Drawn
 * outside, any container that clips — `overflow: auto` with no padding, a
 * scrolling main, a table cell — cut it off along the edge it touched.
 */
import { describe, expect, it } from 'vitest';
import { fixture } from '#test/fixture';
import '../styles.css';
import '../index.js';

const FIELDS: Record<string, string> = {
  'kt-input': '<kt-input label="Name"></kt-input>',
  'kt-textarea': '<kt-textarea label="Notes"></kt-textarea>',
  'kt-select': '<kt-select label="Country"></kt-select>',
  'kt-number-input': '<kt-number-input label="Count"></kt-number-input>',
  'kt-input-menu': '<kt-input-menu label="Owner"></kt-input-menu>',
  'kt-multi-select': '<kt-multi-select label="Owners"></kt-multi-select>',
  'kt-prompt-input': '<kt-prompt-input></kt-prompt-input>',
  'kt-date-input': '<kt-date-input label="Due"></kt-date-input>',
  'kt-time-input': '<kt-time-input label="At"></kt-time-input>',
  'kt-date-picker': '<kt-date-picker label="Due"></kt-date-picker>',
  'kt-color-picker': '<kt-color-picker label="Colour"></kt-color-picker>',
  'kt-otp-input': '<kt-otp-input label="Code"></kt-otp-input>',
};

/** Every element in `root`'s shadow tree, nested shadow trees included. */
function* shadowElements(root: Element): Generator<Element> {
  const tree = root.shadowRoot;
  if (!tree) return;
  for (const node of tree.querySelectorAll('*')) {
    yield node;
    yield* shadowElements(node);
  }
}

describe('a field’s ring', () => {
  for (const [name, markup] of Object.entries(FIELDS)) {
    it(`${name} draws its ring inside its box`, async () => {
      const wrap = await fixture<HTMLDivElement>(`<div style="overflow: hidden">${markup}</div>`);
      const host = wrap.firstElementChild!;
      // The rings: elements that rest on a transparent outline to animate from.
      const rings = [...shadowElements(host)].filter((node) => {
        const style = getComputedStyle(node);
        return style.outlineStyle === 'solid' && style.outlineColor === 'rgba(0, 0, 0, 0)';
      });
      expect(rings.length, 'a ring to measure').toBeGreaterThan(0);
      for (const ring of rings) {
        const style = getComputedStyle(ring);
        const reach = parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset);
        expect(reach, `${ring.localName}.${ring.className}`).toBeLessThanOrEqual(0);
      }
    });
  }
});
