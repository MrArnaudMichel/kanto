/** A chart laid out on whole pixels, whatever the width it is given. */
import { describe, expect, it, vi } from 'vitest';
import { fixture, settle } from '#test/fixture';
import '../../../styles.css';
import './kt-chart.js';
import type { KtChart } from 'kanto-ds';

async function mount() {
  const el = await fixture<KtChart>(
    '<kt-chart type="line" height="200" label="Sales" style="display: block; width: 300.5px"></kt-chart>',
  );
  el.labels = ['Jan', 'Feb', 'Mar'];
  el.series = [{ name: 'Sales', values: [3, 7, 5] }];
  // The plot is measured by a ResizeObserver, a frame or so after mounting.
  await vi.waitFor(() =>
    expect(Number(el.shadowRoot!.querySelector('svg')!.getAttribute('width'))).toBeGreaterThan(0),
  );
  await settle(el);
  return el;
}

describe('kt-chart, on the pixel grid', () => {
  it('draws on a whole number of pixels in a container that has a fraction of one', async () => {
    const el = await mount();
    const svg = el.shadowRoot!.querySelector('svg')!;
    expect(Number(svg.getAttribute('width'))).toBe(300);
  });

  it('puts its tooltip on whole device pixels, centring included', async () => {
    const el = await mount();
    const svg = el.shadowRoot!.querySelector('svg')!;
    const r = svg.getBoundingClientRect();
    svg.dispatchEvent(
      new PointerEvent('pointermove', {
        clientX: r.x + r.width * 0.55,
        clientY: r.y + r.height / 2,
        bubbles: true,
      }),
    );
    await settle(el);
    const tip = el.shadowRoot!.querySelector<HTMLElement>('.tooltip')!;
    const box = tip.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    expect(Math.abs(box.x * ratio - Math.round(box.x * ratio))).toBeLessThan(0.01);
    expect(Math.abs(box.y * ratio - Math.round(box.y * ratio))).toBeLessThan(0.01);
  });
});
