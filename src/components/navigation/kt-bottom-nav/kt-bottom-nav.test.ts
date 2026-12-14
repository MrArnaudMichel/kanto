import { describe, expect, it, vi } from 'vitest';
import { fixture } from '#test/fixture';
import './kt-bottom-nav.js';
import type { KtBottomNav, KtNavItem } from 'kanto-ds';

const ITEMS: KtNavItem[] = [
  { label: 'Today', href: '/', icon: 'house' },
  { label: 'Decks', href: '/decks', icon: 'layers', badge: '3' },
  { label: 'Stats', href: '/stats', icon: 'chart-line' },
  { label: 'Archive', href: '/archive', icon: 'archive', disabled: true },
];

async function nav(
  markup = '<kt-bottom-nav></kt-bottom-nav>',
  items = ITEMS,
): Promise<KtBottomNav> {
  const el = await fixture<KtBottomNav>(markup);
  el.items = items;
  await el.updateComplete;
  return el;
}

const links = (el: KtBottomNav) => [...el.shadowRoot!.querySelectorAll<HTMLAnchorElement>('a')];

describe('kt-bottom-nav', () => {
  it('is a navigation landmark, named', async () => {
    const el = await nav('<kt-bottom-nav label="Main"></kt-bottom-nav>');
    const landmark = el.shadowRoot!.querySelector('nav')!;
    expect(landmark.getAttribute('aria-label')).toBe('Main');
  });

  it('draws one link per item, its label always written', async () => {
    const el = await nav();
    expect(links(el).map((a) => a.textContent!.trim().replace(/\s+/g, ' '))).toEqual([
      'Today',
      'Decks 3',
      'Stats',
      'Archive',
    ]);
    expect(links(el)[1]!.getAttribute('href')).toBe('/decks');
  });

  it('marks the item at active-href as the current page', async () => {
    const el = await nav('<kt-bottom-nav active-href="/decks"></kt-bottom-nav>');
    expect(links(el).map((a) => a.getAttribute('aria-current'))).toEqual([
      null,
      'page',
      null,
      null,
    ]);
  });

  it('marks an item flagged active, whatever active-href says', async () => {
    const el = await nav(undefined, [
      { label: 'A', href: '/a', active: true },
      { label: 'B', href: '/b' },
    ]);
    expect(links(el)[0]!.getAttribute('aria-current')).toBe('page');
  });

  it('leaves a disabled item out of reach', async () => {
    const el = await nav();
    const archive = links(el)[3]!;
    expect(archive.hasAttribute('href')).toBe(false);
    expect(archive.getAttribute('aria-disabled')).toBe('true');
  });

  it('fires a cancelable kt-navigate with the item, for client-side routing', async () => {
    const el = await nav();
    const handler = vi.fn((event: Event) => event.preventDefault());
    el.addEventListener('kt-navigate', handler);
    const click = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 });
    links(el)[2]!.dispatchEvent(click);
    expect(handler).toHaveBeenCalledOnce();
    expect((handler.mock.calls[0]![0] as CustomEvent).detail.item.label).toBe('Stats');
    expect(click.defaultPrevented).toBe(true);
  });

  it('leaves a modified click to the browser — a new tab is not a navigation here', async () => {
    const el = await nav();
    const handler = vi.fn();
    el.addEventListener('kt-navigate', handler);
    links(el)[2]!.dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true, metaKey: true }),
    );
    expect(handler).not.toHaveBeenCalled();
  });

  it('does nothing for a disabled item', async () => {
    const el = await nav();
    const handler = vi.fn();
    el.addEventListener('kt-navigate', handler);
    links(el)[3]!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    expect(handler).not.toHaveBeenCalled();
  });
});
