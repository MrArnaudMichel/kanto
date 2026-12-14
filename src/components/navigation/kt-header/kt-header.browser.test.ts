/** The bar on a phone: the brand at the start, the actions and the menu at the end. */
import { afterEach, describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { fixture } from '#test/fixture';
import '../../../styles.css';
import './kt-header.js';
import type { KtHeader } from 'kanto-ds';

afterEach(async () => {
  window.scrollTo(0, 0);
  await page.viewport(414, 896);
});

const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
const menuButton = (el: KtHeader) => el.shadowRoot!.querySelector<HTMLElement>('.menu-button')!;

describe('kt-header, collapsed', () => {
  it('keeps its actions and its menu at the end of the bar, the brand at the start', async () => {
    await page.viewport(390, 800);
    const el = await fixture<KtHeader>(`<kt-header>
      <a slot="brand" href="/">KANTO</a>
      <nav><a href="/docs">Docs</a></nav>
      <button slot="actions" style="width: 32px; height: 32px">A</button>
      <button slot="actions" style="width: 32px; height: 32px">B</button>
    </kt-header>`);
    await new Promise((resolve) => requestAnimationFrame(resolve));
    const bar = el.shadowRoot!.querySelector('.bar')!.getBoundingClientRect();
    const menu = el.shadowRoot!.querySelector('.menu-button')!.getBoundingClientRect();
    const actions = el.shadowRoot!.querySelector('.actions')!.getBoundingClientRect();
    const brand = el.querySelector('[slot="brand"]')!.getBoundingClientRect();
    const padding = parseFloat(
      getComputedStyle(el.shadowRoot!.querySelector('.bar')!).paddingRight,
    );
    // The menu ends the bar; the actions sit right before it; the brand opens it.
    expect(Math.abs(menu.right - (bar.right - padding))).toBeLessThan(1);
    expect(menu.left - actions.right).toBeLessThan(24);
    expect(brand.left - bar.left).toBeLessThanOrEqual(padding + 1);
    expect(actions.left - brand.right).toBeGreaterThan(100);
  });
});

describe('kt-header, the menu open on a phone', () => {
  const PAGE = `<div><kt-header sticky>
      <a slot="brand" href="/">KANTO</a>
      <div slot="menu" style="height: 2000px">Menu</div>
    </kt-header><div style="height: 4000px">Page</div></div>`;

  it('holds the page still behind it, and lets it go when it closes', async () => {
    await page.viewport(390, 800);
    const wrap = await fixture<HTMLDivElement>(PAGE);
    const el = wrap.querySelector<KtHeader>('kt-header')!;
    menuButton(el).click();
    await el.updateComplete;
    expect(getComputedStyle(document.documentElement).overflow).toBe('hidden');
    el.closeMenu();
    await el.updateComplete;
    expect(getComputedStyle(document.documentElement).overflow).not.toBe('hidden');
  });

  it('stays in view, its menu button too, when opened on a scrolled page', async () => {
    await page.viewport(390, 800);
    const wrap = await fixture<HTMLDivElement>(PAGE);
    const el = wrap.querySelector<KtHeader>('kt-header')!;
    window.scrollTo(0, 1500);
    await frame();
    menuButton(el).click();
    await el.updateComplete;
    await frame();
    expect(el.getBoundingClientRect().top).toBe(0);
    expect(
      el.shadowRoot!.querySelector('.menu-button')!.getBoundingClientRect().top,
    ).toBeGreaterThanOrEqual(0);
  });

  it('scrolls a menu taller than the screen within the screen', async () => {
    await page.viewport(390, 800);
    const wrap = await fixture<HTMLDivElement>(PAGE);
    const el = wrap.querySelector<KtHeader>('kt-header')!;
    menuButton(el).click();
    await el.updateComplete;
    const panel = el.shadowRoot!.querySelector<HTMLElement>('.panel')!;
    expect(panel.getBoundingClientRect().bottom).toBeLessThanOrEqual(800);
    expect(panel.scrollHeight).toBeGreaterThan(panel.clientHeight);
    expect(getComputedStyle(panel).overscrollBehaviorY).toBe('contain');
  });

  it('closes, and lets the page go, when the screen widens past the breakpoint', async () => {
    await page.viewport(390, 800);
    const wrap = await fixture<HTMLDivElement>(PAGE);
    const el = wrap.querySelector<KtHeader>('kt-header')!;
    menuButton(el).click();
    await el.updateComplete;
    await page.viewport(1200, 800);
    await frame();
    await el.updateComplete;
    expect(el.isMenuOpen).toBe(false);
    expect(getComputedStyle(document.documentElement).overflow).not.toBe('hidden');
  });

  it('lets the page go when it leaves the page open', async () => {
    await page.viewport(390, 800);
    const wrap = await fixture<HTMLDivElement>(PAGE);
    const el = wrap.querySelector<KtHeader>('kt-header')!;
    menuButton(el).click();
    await el.updateComplete;
    el.remove();
    expect(getComputedStyle(document.documentElement).overflow).not.toBe('hidden');
  });
});
