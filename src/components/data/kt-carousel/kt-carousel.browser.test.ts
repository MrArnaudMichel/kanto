/** Scrolling, snapping and the controls need a real layout. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import { fixture } from '#test/fixture';
import '../../../styles.css';
import './kt-carousel.js';
import type { KtCarousel } from 'kanto-ds';

afterEach(() => page.viewport(414, 896));

const SLIDES = (count: number) =>
  Array.from({ length: count }, (_, i) => `<div style="height: 120px">Slide ${i + 1}</div>`).join(
    '',
  );

async function carousel(attributes = '', count = 4, width = 400): Promise<KtCarousel> {
  await page.viewport(1000, 800);
  const el = await fixture<KtCarousel>(
    `<kt-carousel ${attributes} style="width: ${width}px">${SLIDES(count)}</kt-carousel>`,
  );
  await new Promise((resolve) => requestAnimationFrame(resolve));
  await el.updateComplete;
  return el;
}

const track = (el: KtCarousel) => el.shadowRoot!.querySelector<HTMLElement>('.track')!;
const button = (el: KtCarousel, name: 'previous' | 'next') =>
  el.shadowRoot!.querySelector<HTMLElement & { disabled: boolean }>(`.${name}`)!;
const dots = (el: KtCarousel) => [...el.shadowRoot!.querySelectorAll<HTMLButtonElement>('.dot')];

async function settled(el: KtCarousel): Promise<void> {
  // Smooth scrolling is off under reduced motion; wait out a frame or two either way.
  await vi.waitFor(() => expect(track(el).dataset.scrolling).toBeUndefined(), { timeout: 2000 });
  await el.updateComplete;
}

describe('kt-carousel', () => {
  it('is a region named as a carousel, each slide a group named by its place', async () => {
    const el = await carousel('label="Featured"');
    const region = el.shadowRoot!.querySelector('[role="region"]')!;
    expect(region.getAttribute('aria-roledescription')).toBe('carousel');
    expect(region.getAttribute('aria-label')).toBe('Featured');
    const slides = [...el.children];
    expect(slides.map((s) => s.getAttribute('role'))).toEqual(['group', 'group', 'group', 'group']);
    expect(slides.map((s) => s.getAttribute('aria-roledescription'))).toEqual(
      Array(4).fill('slide'),
    );
    expect(slides.map((s) => s.getAttribute('aria-label'))).toEqual([
      '1 of 4',
      '2 of 4',
      '3 of 4',
      '4 of 4',
    ]);
  });

  it('shows one slide at a time by default, the track scrolling sideways', async () => {
    const el = await carousel();
    const slide = el.children[0]!.getBoundingClientRect();
    expect(Math.round(slide.width)).toBe(Math.round(track(el).clientWidth));
    expect(track(el).scrollWidth).toBeGreaterThan(track(el).clientWidth);
  });

  it('starts with Previous disabled and the first dot current', async () => {
    const el = await carousel();
    expect(button(el, 'previous').disabled).toBe(true);
    expect(button(el, 'next').disabled).toBe(false);
    expect(dots(el)).toHaveLength(4);
    expect(dots(el).map((d) => d.getAttribute('aria-current'))).toEqual(['true', null, null, null]);
  });

  it('moves one slide with Next, and says so', async () => {
    const el = await carousel();
    const handler = vi.fn();
    el.addEventListener('kt-slide-change', handler);
    button(el, 'next').click();
    await settled(el);
    expect(el.index).toBe(1);
    expect(handler).toHaveBeenCalledWith(expect.objectContaining({ detail: { index: 1 } }));
    expect(button(el, 'previous').disabled).toBe(false);
  });

  it('goes to a slide from its dot, and stops Next at the end', async () => {
    const el = await carousel();
    dots(el)[3]!.click();
    await settled(el);
    expect(el.index).toBe(3);
    expect(button(el, 'next').disabled).toBe(true);
    expect(dots(el)[3]!.getAttribute('aria-current')).toBe('true');
  });

  it('follows a swipe or a scroll it did not start', async () => {
    const el = await carousel();
    const slide = el.children[2]!.getBoundingClientRect();
    track(el).scrollBy({
      left: slide.left - track(el).getBoundingClientRect().left,
      behavior: 'instant',
    });
    await vi.waitFor(() => expect(el.index).toBe(2));
  });

  it('shows several slides at once with per-view, a dot per stop', async () => {
    const el = await carousel('per-view="2"', 4, 400);
    const first = el.children[0]!.getBoundingClientRect();
    const second = el.children[1]!.getBoundingClientRect();
    expect(second.right - first.left).toBeCloseTo(track(el).clientWidth, 0);
    // Four slides two at a time: three places to stop at.
    expect(dots(el)).toHaveLength(3);
    dots(el)[2]!.click();
    await settled(el);
    expect(button(el, 'next').disabled).toBe(true);
  });

  it('draws no controls when everything fits', async () => {
    const el = await carousel('', 1);
    expect(button(el, 'previous')).toBeNull();
    expect(dots(el)).toHaveLength(0);
  });

  it('counts slides added later', async () => {
    const el = await carousel('', 2);
    el.insertAdjacentHTML('beforeend', '<div>Slide 3</div>');
    await vi.waitFor(() => expect(dots(el)).toHaveLength(3));
    expect(el.children[2]!.getAttribute('aria-label')).toBe('3 of 3');
  });

  it('keeps a label its author gave a slide', async () => {
    await page.viewport(1000, 800);
    const el = await fixture<KtCarousel>(
      '<kt-carousel style="width: 400px"><div aria-label="Spring">A</div><div>B</div></kt-carousel>',
    );
    await el.updateComplete;
    expect(el.children[0]!.getAttribute('aria-label')).toBe('Spring');
    expect(el.children[1]!.getAttribute('aria-label')).toBe('2 of 2');
  });
});
