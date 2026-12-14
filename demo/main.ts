import { html, nothing, render, type TemplateResult } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { toaster } from 'kanto-ds';
import 'kanto-ds';
import 'kanto-ds/styles.css';
import './shell.css';
import './home.css';
import './pro.css';

import { COMPONENTS } from './lib/registry.js';
import { INSTALL_COMMAND, REPO_URL, VERSION_TAG } from './lib/project.js';
import { commandTarget, siteCommands } from './lib/site-search.js';
import { visibleSections, visibleSpan } from './lib/progress.js';
import { newComponents, parseChangelog } from './lib/releases.js';
import { addressOf, go, hrefOf, isSiteLink, liveDemoOf } from './lib/address.js';
import { applyMeta, type PageMeta } from './lib/meta.js';
import { setRenderer } from './lib/render.js';
import { componentPage, markdownPage, type DocPage } from './pages/component.js';
import { appsPage } from './pages/apps.js';
import { releasePage } from './pages/release.js';
import { AI_AGENTS, APPEARANCE, INTRODUCTION, INSTALLATION, TOOLS } from './pages/guide.js';
import { foundationsPage } from './pages/foundations.js';
import { homeFooter, homePage } from './pages/home.js';
import { templatePage, templatesPage } from './pages/templates.js';
import { proPage, proThanksPage } from './pages/pro.js';
import { TEMPLATE_CATALOG } from './lib/templates.js';
import { registerDocsIcons } from './lib/icons.js';
import { resetStage } from './lib/stage.js';
import { resetReasons } from './lib/reasons.js';
import { resetChat } from './lib/chat-demo.js';
import {
  applyDocsAppearance,
  customiseMenu,
  readDocsAppearance,
  type DocsAppearance,
} from './lib/appearance.js';
import { markInviteSeen, readInviteSeen, shouldInvite } from './lib/invite.js';

import tokensDoc from '../src/tokens/README.md?raw';
import frameworksDoc from '../docs/frameworks.md?raw';
import changelogDoc from '../CHANGELOG.md?raw';

// The docs draw on more icons than the library ships; this registers those, only.
registerDocsIcons();

/* ------------------------------------------------------------------ routes */

type Section = 'home' | 'guide' | 'components' | 'templates' | 'pro' | 'apps' | 'release';

interface Route {
  readonly section: Section;
  readonly slug: string;
  readonly label: string;
  readonly group: string;
  readonly page: () => DocPage | TemplateResult;
  /** Its address, when not `/<section>/<slug>`: the gallery is `/templates/`. */
  readonly path?: string;
  /** What a search result says of it; a doc page says it with its summary. */
  readonly description?: string;
}

const GUIDE: Route[] = [
  {
    section: 'guide',
    slug: 'introduction',
    label: 'Introduction',
    group: 'Get started',
    page: () => markdownPage(INTRODUCTION, 'demo/pages/guide.ts'),
  },
  {
    section: 'guide',
    slug: 'installation',
    label: 'Installation',
    group: 'Get started',
    page: () => markdownPage(INSTALLATION, 'demo/pages/guide.ts'),
  },
  {
    section: 'guide',
    slug: 'frameworks',
    label: 'Frameworks',
    group: 'Get started',
    page: () => markdownPage(frameworksDoc, 'docs/frameworks.md'),
  },
  {
    section: 'guide',
    slug: 'ai-agents',
    label: 'AI agents',
    group: 'Get started',
    page: () => markdownPage(AI_AGENTS, 'demo/pages/guide.ts'),
  },
  {
    section: 'guide',
    slug: 'tools',
    label: 'Editors',
    group: 'Get started',
    page: () => markdownPage(TOOLS, 'demo/pages/guide.ts'),
  },
  {
    section: 'guide',
    slug: 'foundations',
    label: 'Foundations',
    group: 'Design',
    page: foundationsPage,
  },
  {
    section: 'guide',
    slug: 'tokens',
    label: 'Token layer',
    group: 'Design',
    page: () => markdownPage(tokensDoc, 'src/tokens/README.md', 'Design'),
  },
  {
    section: 'guide',
    slug: 'appearance',
    label: 'Appearance',
    group: 'Design',
    page: () => markdownPage(APPEARANCE, 'demo/pages/guide.ts'),
  },
];

const RELEASE: Route[] = [
  {
    section: 'release',
    slug: 'releases',
    label: 'Releases',
    group: 'Release',
    page: () => releasePage(changelogDoc),
  },
];

const COMPONENT_ROUTES: Route[] = COMPONENTS.map((entry) => ({
  section: 'components' as const,
  slug: entry.slug,
  label: entry.slug.replace(/^kt-/, ''),
  group: entry.group,
  page: () => componentPage(entry),
}));

const SHOWCASE_ROUTE: Route = {
  section: 'apps',
  slug: 'showcase',
  label: 'Showcase',
  group: 'Apps',
  page: appsPage,
  path: '/apps/',
};

/** The front door: rendered full width, without the sidebar or contents. */
const HOME: Route = {
  section: 'home',
  slug: '',
  label: 'Home',
  group: '',
  page: () => html``,
  description:
    'Eighty-three accessible web components for dashboards, admin tools and forms. Themeable in one line, in React, Vue, Angular, Svelte or plain HTML. Free and open source.',
};

/** Kanto SaaS Pro: full width, like the home page. */
const PRO_ROUTE: Route = {
  section: 'pro',
  slug: 'saas',
  label: 'Kanto SaaS Pro',
  group: 'Pro',
  page: () => proPage(),
  path: '/pro/',
  description:
    'A whole SaaS in Nuxt, on Kanto: accounts, teams, plans and billing, an admin panel, messages and an API, wired to the database and providers you choose. Paid once.',
};

/** Where Polar sends a buyer after paying: the next steps. */
const PRO_THANKS_ROUTE: Route = {
  section: 'pro',
  slug: 'thanks',
  label: 'Thank you',
  group: 'Pro',
  page: () => proThanksPage(),
};

/** The demo applications' old pages, `/apps/<slug>`, and the templates they became. */
const DEMO_PAGES: Record<string, string> = {
  'console-home': 'dashboard',
  landing: 'landing',
  chat: 'chat',
  portfolio: 'portfolio',
};

/** Full-screen demos, `/app/<path>`, that became templates' live builds. */
const RETIRED_DEMOS: Record<string, string> = {
  console: 'dashboard',
  landing: 'landing',
  portfolio: 'portfolio',
  chat: 'chat',
};

const TEMPLATE_ROUTES: Route[] = [
  {
    section: 'templates',
    slug: 'all',
    label: 'Templates',
    group: 'Templates',
    page: templatesPage,
    path: '/templates/',
  },
  ...TEMPLATE_CATALOG.map((entry) => ({
    section: 'templates' as const,
    slug: entry.id,
    label: entry.name,
    group: 'Templates',
    page: () => templatePage(entry, update),
  })),
];

const ROUTES: Route[] = [
  HOME,
  ...GUIDE,
  ...COMPONENT_ROUTES,
  ...TEMPLATE_ROUTES,
  PRO_ROUTE,
  PRO_THANKS_ROUTE,
  SHOWCASE_ROUTE,
  ...RELEASE,
];

/**
 * Components flagged "New" in the navigation: introduced under Added in a
 * release of the last two months. Read from the changelog, so writing a new
 * element's entry is what flags it, and time is what clears it.
 */
const NEW_COMPONENTS = newComponents(parseChangelog(changelogDoc), new Date());

const SECTIONS: { id: Section; label: string; icon: string }[] = [
  { id: 'guide', label: 'Guide', icon: 'book-open' },
  { id: 'components', label: 'Components', icon: 'component' },
  { id: 'templates', label: 'Templates', icon: 'layout-template' },
  { id: 'pro', label: 'Pro', icon: 'rocket' },
  { id: 'apps', label: 'Apps', icon: 'app-window' },
  { id: 'release', label: 'Release', icon: 'tag' },
];

function currentRoute(): Route {
  // `/guide/installation/#no-build-step`: the page from the path, a heading from the hash.
  const { section, slug } = addressOf(location);
  if (!section || section === 'home') return HOME;
  // The blocks page gave way to the templates; its blocks are in Components.
  if (section === 'blocks') return COMPONENT_ROUTES.find((route) => route.slug === 'kt-hero')!;
  // The demo applications are templates now: their old pages lead there.
  const moved =
    (section === 'apps' && slug ? DEMO_PAGES[slug] : undefined) ??
    (section === 'app' && slug ? RETIRED_DEMOS[slug] : undefined);
  if (moved) return TEMPLATE_ROUTES.find((route) => route.slug === moved)!;
  return (
    ROUTES.find((route) => route.section === section && route.slug === slug) ??
    ROUTES.find((route) => route.section === section) ??
    GUIDE[0]!
  );
}

const href = (route: Route) => route.path ?? hrefOf(route.section, route.slug);

/* ------------------------------------------------------------------- state */

/** The appearance on screen; storage may be blocked, so it is kept here too. */
let appearance: DocsAppearance = readDocsAppearance();
/** Whether the first-visit invitation beside Customise is showing. */
let inviting = false;

/** Every page and site action, for Cmd+K: built once, the routes are fixed. */
const SEARCH_COMMANDS = siteCommands(ROUTES.filter((route) => route.section !== 'home'));

function openSearch(): void {
  const palette = document.querySelector('kt-command-palette');
  if (palette) palette.open = true;
}

/** Runs what the docs search picked. */
function runSearch(id: string): void {
  const target = commandTarget(id);
  if (!target) return;
  switch (target.kind) {
    case 'page':
      go(target.path);
      break;
    case 'theme':
    case 'accent': {
      const patch = target.kind === 'theme' ? { theme: target.theme } : { accent: target.accent };
      appearance = { ...appearance, ...patch };
      applyDocsAppearance(appearance);
      update();
      break;
    }
    case 'copy-install':
      void navigator.clipboard?.writeText(INSTALL_COMMAND);
      toaster.success('Install command copied');
      break;
    case 'github':
      window.open(REPO_URL, '_blank', 'noopener');
      break;
  }
}

/** "Use on this site": the playground's appearance becomes the site's, as Customise would set it. */
function useAppearance(next: DocsAppearance): void {
  appearance = next;
  applyDocsAppearance(next);
  dismissInvite();
  update();
  toaster.success('Applied to the site');
}

function dismissInvite(): void {
  if (!inviting) {
    markInviteSeen();
    return;
  }
  inviting = false;
  markInviteSeen();
  update();
}
let filter = '';
let activeHeading = '';
/** The headings whose sections are on screen, lit on the contents rail. */
let visibleHeadings: readonly string[] = [];

/* ------------------------------------------------------------------ layout */

/** Scrolls to a heading of the current page, and says so in the address. */
function jumpToHeading(event: Event, id: string): void {
  event.preventDefault();
  history.replaceState(history.state, '', `#${id}`);
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  activeHeading = id;
  update();
}

const headingHref = (id: string) => `#${id}`;

function sidebar(route: Route, page?: DocPage): TemplateResult {
  const inSection = ROUTES.filter((candidate) => candidate.section === route.section);
  const needle = filter.trim().toLowerCase();
  const matches = needle
    ? inSection.filter((candidate) => candidate.label.toLowerCase().includes(needle))
    : inSection;

  const groups = [...new Set(matches.map((candidate) => candidate.group))];

  const extra = page?.sidebar;
  const extraItems = (extra?.items ?? []).filter((item) =>
    item.text.toLowerCase().includes(needle),
  );

  return html`<aside class="sidebar">
    <div class="sidebar-filter">
      <kt-input
        id="docs-filter"
        placeholder="Filter..."
        .value=${filter}
        size="small"
        label="Filter the navigation"
        @kt-input=${(event: CustomEvent<{ value: string }>) => {
          filter = event.detail.value;
          update();
        }}
      ></kt-input>
      <kbd class="slash">/</kbd>
    </div>

    <nav class="sidebar-nav" aria-label="${route.section} navigation">
      ${
        matches.length === 0 && extraItems.length === 0
          ? html`<p class="muted sidebar-empty">Nothing matches “${filter}”.</p>`
          : groups.map(
              (group) =>
                html`<div class="sidebar-group">
                  <div class="overline">${group}</div>
                  <ul>
                    ${matches
                      .filter((candidate) => candidate.group === group)
                      .map(
                        (candidate) =>
                          html`<li>
                            <a
                              class=${classMap({ active: candidate.slug === route.slug })}
                              href=${href(candidate)}
                              aria-current=${candidate.slug === route.slug ? 'page' : undefined}
                              >${candidate.label}${
                                candidate.section === 'components' &&
                                NEW_COMPONENTS.has(candidate.slug)
                                  ? html`<kt-badge class="new" tone="primary" size="small"
                                      >New</kt-badge
                                    >`
                                  : ''
                              }</a
                            >
                          </li>`,
                      )}
                  </ul>
                </div>`,
            )
      }
      ${
        extra && extraItems.length > 0
          ? html`<div class="sidebar-group">
              <div class="overline">${extra.group}</div>
              <ul>
                ${extraItems.map(
                  (item) =>
                    html`<li>
                      <a
                        class=${classMap({ active: item.id === activeHeading })}
                        href=${headingHref(item.id)}
                        @click=${(event: Event) => jumpToHeading(event, item.id)}
                        >${item.text}</a
                      >
                    </li>`,
                )}
              </ul>
            </div>`
          : ''
      }
    </nav>
  </aside>`;
}

function tableOfContents(page: DocPage): TemplateResult {
  if (page.headings.length === 0) return html`<aside class="toc"></aside>`;

  return html`<aside class="toc">
    <div class="toc-inner">
      <div class="overline">On this page</div>
      <nav aria-label="On this page">
        <ul>
          ${page.headings.map(
            (heading) =>
              html`<li class=${`level-${heading.level}`}>
                <a
                  class=${classMap({ active: visibleHeadings.includes(heading.id) })}
                  href=${headingHref(heading.id)}
                  @click=${(event: Event) => jumpToHeading(event, heading.id)}
                  >${heading.text}</a
                >
              </li>`,
          )}
        </ul>
      </nav>

      <div class="toc-links">
        <a href=${`${REPO_URL}/blob/main/${page.source}`} target="_blank" rel="noreferrer">
          <kt-icon name="pencil" size="14"></kt-icon> Edit this page
        </a>
      </div>
    </div>
  </aside>`;
}

function docLayout(route: Route, page: DocPage): TemplateResult {
  return html`${sidebar(route, page)}
    <main>
      <article class="doc">
        <div class="doc-head">
          <div class="overline">${page.eyebrow}</div>
          <div class="doc-title-row">
            <h1>${page.title}</h1>
            <div class="doc-actions">
              <kt-button
                size="small"
                variant="dark"
                icon="git-branch"
                @click=${() => window.open(REPO_URL, '_blank')}
                >GitHub</kt-button
              >
              <kt-button
                size="small"
                variant="dark"
                icon="copy"
                @click=${() => void navigator.clipboard?.writeText(location.href)}
                >Copy link</kt-button
              >
            </div>
          </div>
          ${page.summary ? html`<p class="doc-summary">${page.summary}</p>` : ''}
        </div>
        ${page.body}
      </article>
    </main>
    ${tableOfContents(page)}`;
}

function shell(route: Route, result: DocPage | TemplateResult): TemplateResult {
  const isDoc = typeof result === 'object' && 'headings' in result;

  return html`
    <kt-header sticky label="Kanto documentation">
      <a slot="brand" class="wordmark" href="/">KANTO <span>DS</span></a>
      <!-- In the brand slot, not the default one: the header centres the
           default slot as a group, and a version chip belongs beside the
           wordmark rather than beside the sections. -->
      <kt-badge slot="brand" class="version-chip" variant="code">${VERSION_TAG}</kt-badge>

      <nav class="top-nav">
        ${SECTIONS.map(
          (section) =>
            html`<a
              class=${classMap({ active: section.id === route.section })}
              href=${`/${section.id}/`}
              ><kt-icon name=${section.icon} size="16"></kt-icon> ${section.label}</a
            >`,
        )}
      </nav>

      <div slot="actions" class="header-actions">
        <button
          type="button"
          class="site-search"
          aria-label="Search the docs"
          aria-keyshortcuts="Control+K Meta+K"
          @click=${openSearch}
        >
          <kt-icon name="search" size="16"></kt-icon>
          <span class="site-search-text">Search</span>
          <kt-kbd keys="mod k"></kt-kbd>
        </button>
        ${customiseMenu(
          appearance,
          (next) => {
            appearance = next;
            applyDocsAppearance(next);
            update();
          },
          dismissInvite,
        )}
        ${
          inviting
            ? html`<div class="customise-invite" role="status">
                Try Kanto in your colours
                <kt-button
                  size="small"
                  variant="secondary-no-bg"
                  icon="x"
                  label="Dismiss"
                  @click=${dismissInvite}
                ></kt-button>
              </div>`
            : nothing
        }
        <kt-button
          size="small"
          variant="secondary-no-bg"
          icon="git-branch"
          label="GitHub"
          @click=${() => window.open(REPO_URL, '_blank')}
        ></kt-button>
      </div>

      <nav slot="menu" class="menu-nav">
        ${SECTIONS.map((section) => html`<a href=${`/${section.id}/`}>${section.label}</a>`)}
      </nav>
    </kt-header>

    <kt-command-palette
      placeholder="Search the docs, or run a command…"
      .commands=${SEARCH_COMMANDS}
      @kt-select=${(event: CustomEvent<{ id: string }>) => runSearch(event.detail.id)}
    ></kt-command-palette>

    ${
      route.section === 'home' || route.section === 'pro'
        ? html`<main class="home-main">
              ${route.section === 'pro' ? result : homePage({ appearance, onUse: useAppearance, rerender: update })}
            </main>
            ${homeFooter()}`
        : html`<div class="layout">
            ${
              isDoc
                ? docLayout(route, result)
                : html`${sidebar(route)}
                    <main><article class="doc">${result}</article></main>
                    <aside class="toc"></aside>`
            }
          </div>`
    }
  `;
}

/* ------------------------------------------------------------- bookkeeping */

/** The tab title: the page, then the system; the home page says what Kanto is. */
function pageTitle(): string {
  const route = currentRoute();
  if (route.section === 'home') return 'Kanto — web components in your colours, in any framework';
  // A component by its tag: what people search for.
  return `${route.section === 'components' ? route.slug : route.label} — Kanto`;
}

/** What the page tells a search engine: its title, its summary, its one address. */
function metaOf(route: Route, result: DocPage | TemplateResult): PageMeta {
  const summary = typeof result === 'object' && 'headings' in result ? result.summary : '';
  return {
    title: pageTitle(),
    description: route.description ?? (summary || HOME.description!),
    path: href(route),
    indexed: route !== PRO_THANKS_ROUTE,
  };
}

function update(): void {
  const root = document.querySelector<HTMLElement>('#app')!;
  // The prerender's HTML, for whoever reads the page before the script runs:
  // the app draws its own in its place.
  if (root.hasAttribute('data-prerendered')) {
    root.replaceChildren();
    root.removeAttribute('data-prerendered');
  }
  const route = currentRoute();
  const result = route.page();
  applyMeta(metaOf(route, result));
  render(shell(route, result), root);
  // The rail's entries only exist once rendered, and a page that does not
  // scroll would otherwise never place its fill.
  trackReading();
}

/**
 * Follows the reader down the page: the rail's marker covers the entries whose
 * sections are on screen, and those entries light up.
 *
 * The screen starts under the sticky header, which hides what scrolls beneath
 * it. The marker goes straight to custom properties rather than through a
 * re-render: this runs on every scroll frame, and re-rendering the page at
 * that rate to move a 2px bar is not a trade worth making. Only a change in
 * which sections are visible re-renders.
 */
function trackReading(): void {
  const nav = document.querySelector<HTMLElement>('.toc nav');
  if (!nav) return;

  const navTop = nav.getBoundingClientRect().top;
  const entries = [...nav.querySelectorAll<HTMLAnchorElement>('a')].flatMap((link) => {
    const id = link.getAttribute('href')?.split('#').pop() ?? '';
    const heading = document.getElementById(id);
    if (!heading) return [];

    const box = link.getBoundingClientRect();
    return [
      {
        id,
        section: heading.getBoundingClientRect().top + window.scrollY,
        rail: { top: box.top - navTop, height: box.height },
      },
    ];
  });
  if (entries.length === 0) return;

  const header = document.querySelector('kt-header')?.getBoundingClientRect().bottom ?? 0;
  const from = window.scrollY + Math.max(header, 0);
  const to = window.scrollY + window.innerHeight;
  const sections = entries.map((entry) => entry.section);
  const end = document.documentElement.scrollHeight;

  const { top, size } = visibleSpan(
    from,
    to,
    sections,
    end,
    entries.map((entry) => entry.rail),
  );
  nav.style.setProperty('--toc-marker-top', `${top}px`);
  nav.style.setProperty('--toc-marker-size', `${size}px`);

  const visible = visibleSections(from, to, sections, end).map((index) => entries[index]!.id);
  // Above the first section, the first entry is still the one to show.
  const current = visible[0] ?? entries[0]!.id;
  if (current !== activeHeading || visible.join() !== visibleHeadings.join()) {
    activeHeading = current;
    visibleHeadings = visible;
    update();
  }
}

setRenderer(update);
applyDocsAppearance(appearance);

/** The page changed: drawn from the top, or at the heading the address names. */
function onRouteChange(): void {
  shownAt = `${location.pathname}${location.search}`;
  // Each visit to the home page starts its examples from the site as it is.
  if (currentRoute().section !== 'home') {
    resetStage();
    resetReasons();
    resetChat();
  }
  filter = '';
  activeHeading = '';
  visibleHeadings = [];
  window.scrollTo({ top: 0 });
  update();
  // A link to a heading lands on it, once the page that holds it has drawn.
  const { anchor } = addressOf(location);
  if (anchor) document.getElementById(anchor)?.scrollIntoView();
  document.querySelector('kt-header')?.closeMenu();
}

/** Goes to a page of the site without reloading it. */
/** An old `#/…` link lands on its page's path: the address a search engine reads. */
function moveLegacy(): boolean {
  const old = addressOf(location);
  if (old.legacy)
    history.replaceState(
      null,
      '',
      `${hrefOf(old.section, old.slug)}${old.query}${old.anchor ? `#${old.anchor}` : ''}`,
    );
  return old.legacy;
}
// An old link to a running demo goes on to the demo itself.
{
  const demo = liveDemoOf(
    location,
    TEMPLATE_CATALOG.map((entry) => entry.id),
  );
  if (demo) location.replace(demo);
}
moveLegacy();

// A link to another page of the site moves without a reload; a file, a live build or another site loads.
document.addEventListener('click', (event) => {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
    return;
  const link = event
    .composedPath()
    .find((node): node is HTMLAnchorElement => node instanceof HTMLAnchorElement);
  if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
  const url = new URL(link.href, location.href);
  if (!isSiteLink(url, location.origin)) return;
  // A heading on this page: the browser scrolls, the page stays.
  if (url.pathname === location.pathname && url.search === location.search && url.hash) return;
  event.preventDefault();
  go(`${url.pathname}${url.search}${url.hash}`);
});
/** The page on screen: a popstate that changes only the hash stays on it. */
let shownAt = `${location.pathname}${location.search}`;
window.addEventListener('popstate', () => {
  const at = `${location.pathname}${location.search}`;
  if (at === shownAt) {
    const { anchor } = addressOf(location);
    if (anchor) document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth' });
    return;
  }
  onRouteChange();
});
// An old link followed from inside the site: the browser changes only the hash.
window.addEventListener('hashchange', () => {
  if (moveLegacy()) onRouteChange();
});

// `/` jumps to the filter, the way every docs site people already use does.
window.addEventListener('keydown', (event) => {
  if (event.key !== '/' || event.metaKey || event.ctrlKey) return;
  // The node typed in, even inside a shadow root: the palette's own field.
  const target = event.composedPath()[0] as HTMLElement | null;
  if (target && /^(input|textarea|kt-input|kt-textarea|kt-input-menu)$/i.test(target.tagName))
    return;

  event.preventDefault();
  document.querySelector<HTMLElement & { focus(): void }>('#docs-filter')?.focus();
});

let ticking = false;
window.addEventListener(
  'scroll',
  () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      trackReading();
      ticking = false;
    });
  },
  { passive: true },
);

update();

// The invitation waits for the page to settle, then shows once.
setTimeout(() => {
  inviting = shouldInvite({
    width: window.innerWidth,
    seen: readInviteSeen(),
  });
  if (inviting) update();
}, 1000);
