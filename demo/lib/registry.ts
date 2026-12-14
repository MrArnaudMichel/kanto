import { html, type TemplateResult } from 'lit';
import { code } from './highlight.js';
import { ref } from 'lit/directives/ref.js';
import { toaster } from 'kanto-ds';
import type { KtAuthSubmitDetail, KtButton, KtSegmentedControl, KtTable } from 'kanto-ds';
import { MONTHS, buildEntities, monthlyRevenue, serverPage } from './data.js';

/**
 * The component catalogue behind the documentation site.
 *
 * `doc` is the component's own markdown, imported raw — the page renders the
 * file that sits beside the source, so the two cannot drift.
 *
 * `example` is a live preview, hand-written per component. A screenshot lies
 * eventually; a rendered element cannot.
 */
export interface ComponentEntry {
  readonly slug: string;
  readonly name: string;
  readonly group: string;
  readonly doc: string;
  readonly example: () => TemplateResult;
}

const REGIONS = [
  { id: 'ne', label: 'North East' },
  { id: 'sw', label: 'South West' },
  { id: 'mid', label: 'Midlands', disabled: true },
  { id: 'nw', label: 'North West' },
];

/**
 * Every component's markdown, bundled at build time. Vite types this as
 * Record<string, string> because of the `?raw` query and the `default` import.
 */
const docs: Record<string, string> = import.meta.glob('../../src/components/*/kt-*/kt-*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
});

const TABLE_COLUMNS = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'region', label: 'Region', sortable: true },
  { key: 'amount', label: 'Amount', sortable: true, align: 'right' as const },
];
const BROWSER_ROWS = buildEntities(24);
const SERVER_ROWS = buildEntities(240);
const VIRTUAL_ROWS = buildEntities(5000);

/** The server-mode table's first load, once per table however often the page renders. */
const loaded = new WeakSet<KtTable>();

/** Asks the stand-in server for the page the table shows, after a network's worth of wait. */
async function loadFromServer(table: KtTable): Promise<void> {
  table.loading = true;
  await new Promise((resolve) => setTimeout(resolve, 350));
  const { rows, total } = serverPage(SERVER_ROWS, {
    page: table.page,
    size: table.pageSize,
    sort: table.sortKey,
    direction: table.sortDirection,
  });
  table.data = rows;
  table.totalRows = total;
  table.loading = false;
}

/**
 * kt-table three ways: paged in the browser, paged and sorted by a server,
 * and five thousand rows rendered virtually. One control switches between
 * them, since each is the same element with a different source of rows.
 */
function tablePreview(): TemplateResult {
  return html`<div class="demo-table-modes">
    <kt-segmented-control
      label="Where the rows come from"
      value="browser"
      .options=${[
        { value: 'browser', label: 'In the browser' },
        { value: 'server', label: 'From a server' },
        { value: 'virtual', label: '5,000 rows' },
      ]}
      @kt-change=${(event: Event) => {
        const control = event.currentTarget as KtSegmentedControl;
        const root = control.closest('.demo-table-modes')!;
        for (const table of root.querySelectorAll<KtTable>('kt-table')) {
          table.hidden = table.dataset['mode'] !== control.value;
        }
      }}
    ></kt-segmented-control>

    <kt-table
      data-mode="browser"
      label="Entities"
      compact
      page-size="6"
      .columns=${TABLE_COLUMNS}
      .data=${BROWSER_ROWS}
    ></kt-table>

    <kt-table
      data-mode="server"
      label="Entities, from a server"
      compact
      manual
      hidden
      page-size="6"
      .columns=${TABLE_COLUMNS}
      @kt-sort-change=${(event: Event) => void loadFromServer(event.currentTarget as KtTable)}
      @kt-page-change=${(event: Event) => void loadFromServer(event.currentTarget as KtTable)}
      ${ref((element) => {
        const table = element as KtTable | undefined;
        if (!table || loaded.has(table)) return;
        loaded.add(table);
        void loadFromServer(table);
      })}
    ></kt-table>

    <kt-table
      data-mode="virtual"
      class="demo-virtual-table"
      label="Five thousand entities"
      compact
      virtual
      selectable
      hidden
      .columns=${TABLE_COLUMNS}
      .data=${VIRTUAL_ROWS}
    ></kt-table>
  </div>`;
}

/** Live previews, keyed by tag name. */
const EXAMPLES: Record<string, () => TemplateResult> = {
  'kt-avatar': () =>
    html`<div class="demo-row">
      <kt-avatar name="Benjamin Canac"></kt-avatar>
      <kt-avatar name="Emma Davis" status="online"></kt-avatar>
      <kt-avatar name="Frank Nguyen" size="large" status="busy"></kt-avatar>
      <kt-avatar name="Kanto Studio" square size="large"></kt-avatar>
    </div>`,

  'kt-kbd': () =>
    html`<div class="demo-row">
      <kt-kbd keys="mod k"></kt-kbd>
      <kt-kbd keys="ctrl shift p"></kt-kbd>
      <kt-kbd>/</kt-kbd>
    </div>`,

  'kt-alert': () =>
    html`<div class="demo-stack" style="max-width:100%">
      <kt-alert
        variant="warning"
        heading="Storage almost full"
        description="You are using 88% of your quota."
        dismissible
      ></kt-alert>
      <kt-alert variant="success" description="Your changes have been published."></kt-alert>
      <kt-alert
        variant="danger"
        heading="Payment failed"
        description="We could not charge your card."
      ></kt-alert>
    </div>`,

  'kt-empty-state': () =>
    html`<kt-empty-state
      icon="inbox"
      heading="Nothing in your inbox"
      description="New messages will appear here as they arrive."
    >
      <kt-button slot="actions" icon="plus">Compose</kt-button>
    </kt-empty-state>`,

  'kt-stat': () =>
    html`<div class="demo-grid">
      <kt-card
        ><kt-stat
          label="Revenue"
          value="$292,342"
          delta="-3%"
          trend="down"
          icon="trending-up"
        ></kt-stat
      ></kt-card>
      <kt-card
        ><kt-stat label="Customers" value="712" delta="+12%" trend="up" icon="users"></kt-stat
      ></kt-card>
      <kt-card
        ><kt-stat
          label="Churn"
          value="2.1%"
          delta="-0.4%"
          trend="down"
          inverted
          icon="clock"
        ></kt-stat
      ></kt-card>
    </div>`,

  'kt-timeline': () =>
    html`<kt-timeline style="max-width:520px">
      <kt-timeline-item
        heading="Deployed to production"
        time="09:24"
        variant="success"
        icon="rocket"
      >
        Build 4210. Twelve commits since the last release.
      </kt-timeline-item>
      <kt-timeline-item heading="Checks passed" time="09:18" variant="info" icon="check">
        Unit, types and the visual suite.
      </kt-timeline-item>
      <kt-timeline-item heading="Review requested" time="09:02">
        Two files, forty lines.
      </kt-timeline-item>
      <kt-timeline-item heading="Branch opened" time="08:41"></kt-timeline-item>
    </kt-timeline>`,

  'kt-chart': () => {
    const money = (n: number) => `$${n}k`;
    const figure = (name: string, note: string, chart: TemplateResult) =>
      html`<figure class="chart-figure">
        <figcaption>
          <span class="chart-figure-name">${name}</span>
          <span class="chart-figure-note">${note}</span>
        </figcaption>
        ${chart}
      </figure>`;

    return html`<div class="chart-gallery">
      ${figure(
        'Line',
        'A measure over time, where the shape of the change is the point.',
        html`<kt-chart
          type="line"
          label="Revenue and costs by month"
          height="220"
          .labels=${MONTHS}
          .series=${[
            { name: 'Revenue', values: monthlyRevenue(7) },
            { name: 'Costs', values: monthlyRevenue(3).map((n) => Math.round(n * 0.62)) },
          ]}
          .format=${money}
        ></kt-chart>`,
      )}
      ${figure(
        'Stacked area',
        'Parts of a total over time: how big it is, and what it is made of.',
        html`<kt-chart
          type="area"
          stacked
          smooth
          label="Visits by channel"
          height="220"
          .labels=${MONTHS.slice(0, 8)}
          .series=${[
            { name: 'Search', values: [42, 46, 51, 49, 58, 62, 60, 67] },
            { name: 'Direct', values: [30, 31, 29, 35, 34, 38, 41, 40] },
            { name: 'Social', values: [12, 15, 14, 18, 22, 21, 25, 28] },
          ]}
        ></kt-chart>`,
      )}
      ${figure(
        'Bar',
        'Comparing categories. Bars always start at zero.',
        html`<kt-chart
          type="bar"
          label="Orders by region"
          height="220"
          .labels=${['North East', 'South West', 'Midlands', 'North West']}
          .series=${[
            { name: 'This quarter', values: [42, 58, 36, 71] },
            { name: 'Last quarter', values: [38, 44, 41, 55] },
          ]}
        ></kt-chart>`,
      )}
      ${figure(
        'Horizontal bar',
        'For long category names, or a ranking read top to bottom.',
        html`<kt-chart
          type="bar"
          horizontal
          label="Median hours to resolve, by team"
          height="220"
          .labels=${['Payments', 'Identity', 'Infrastructure', 'Mobile', 'Growth']}
          .series=${[{ name: 'Hours', values: [6.5, 4.2, 11.8, 8.1, 3.4] }]}
          .format=${(n: number) => `${n}h`}
        ></kt-chart>`,
      )}
      ${figure(
        'Stacked bar',
        'A total per category, split into parts. The tooltip gives the sum.',
        html`<kt-chart
          type="bar"
          stacked
          label="Tickets by status, per week"
          height="220"
          .labels=${['W14', 'W15', 'W16', 'W17', 'W18', 'W19']}
          .series=${[
            { name: 'Resolved', values: [38, 44, 41, 52, 47, 58] },
            { name: 'Pending', values: [12, 9, 15, 11, 14, 8] },
            { name: 'Escalated', values: [4, 6, 3, 5, 2, 4] },
          ]}
        ></kt-chart>`,
      )}
      ${figure(
        'Mixed',
        'Bars for the measure, a line for what it is held against.',
        html`<kt-chart
          type="bar"
          label="Signups against target"
          height="220"
          .labels=${MONTHS.slice(0, 6)}
          .series=${[
            { name: 'Signups', values: [320, 410, 380, 520, 490, 610] },
            { name: 'Target', values: [400, 420, 440, 460, 480, 500], type: 'line' },
          ]}
        ></kt-chart>`,
      )}
      ${figure(
        'Scatter',
        'Whether two measures move together. Neither axis is forced through zero.',
        html`<kt-chart
          type="scatter"
          label="Deal size against days to close"
          height="220"
          .series=${[
            {
              name: 'Self-serve',
              points: [
                [8, 4],
                [12, 6],
                [15, 5],
                [21, 9],
                [9, 3],
                [18, 7],
                [25, 8],
                [14, 6],
              ].map(([x, y]) => ({ x: x!, y: y! })),
            },
            {
              name: 'Sales-led',
              points: [
                [34, 22],
                [48, 31],
                [41, 27],
                [62, 44],
                [55, 36],
                [70, 52],
                [38, 25],
              ].map(([x, y]) => ({ x: x!, y: y! })),
            },
          ]}
          .format=${money}
          .formatX=${(n: number) => `${n}d`}
        ></kt-chart>`,
      )}
      ${figure(
        'Bubble',
        'A third measure as size. Area carries the value, not the radius.',
        html`<kt-chart
          type="bubble"
          label="Markets by growth, margin and revenue"
          height="220"
          .series=${[
            {
              name: 'Markets',
              points: [
                { x: 4, y: 18, r: 120, label: 'France' },
                { x: 9, y: 24, r: 64, label: 'Germany' },
                { x: 14, y: 12, r: 30, label: 'Spain' },
                { x: 6, y: 31, r: 88, label: 'United Kingdom' },
                { x: 18, y: 21, r: 16, label: 'Portugal' },
              ],
            },
          ]}
          .format=${(n: number) => `${n}%`}
          .formatX=${(n: number) => `${n}%`}
        ></kt-chart>`,
      )}
      ${figure(
        'Pie',
        'A few parts of one whole. Past five slices, reach for a bar.',
        html`<kt-chart
          type="pie"
          label="Traffic by source"
          height="220"
          .labels=${['Search', 'Direct', 'Social', 'Referral']}
          .series=${[{ name: 'Visits', values: [412, 298, 120, 64] }]}
        ></kt-chart>`,
      )}
      ${figure(
        'Doughnut',
        'A pie with room for the total in the middle.',
        html`<kt-chart
          type="doughnut"
          label="Storage by file type"
          center-label="Used"
          height="220"
          .labels=${['Video', 'Images', 'Documents', 'Other']}
          .series=${[{ name: 'Storage', values: [182, 96, 41, 23] }]}
          .format=${(n: number) => `${n} GB`}
        ></kt-chart>`,
      )}
      ${figure(
        'Polar area',
        'Cyclic categories compared by size. The area encodes the value.',
        html`<kt-chart
          type="polar-area"
          label="Support conversations by channel"
          height="220"
          .labels=${['Chat', 'Email', 'Phone', 'Forum', 'Social']}
          .series=${[{ name: 'Conversations', values: [340, 210, 96, 150, 58] }]}
        ></kt-chart>`,
      )}
      ${figure(
        'Radar',
        'A profile across several measures of the same scale.',
        html`<kt-chart
          type="radar"
          label="Plans compared"
          height="220"
          .labels=${['Speed', 'Storage', 'Support', 'Security', 'Integrations', 'Price']}
          .series=${[
            { name: 'Pro', values: [72, 60, 55, 80, 65, 70] },
            { name: 'Enterprise', values: [90, 95, 90, 95, 88, 40] },
          ]}
        ></kt-chart>`,
      )}
    </div>`;
  },

  'kt-command-palette': () =>
    html`<div class="demo-row">
      <kt-button
        variant="secondary"
        icon="search"
        @click=${(e: Event) => {
          const palette = (e.target as HTMLElement)
            .closest('.demo-row')!
            .querySelector('kt-command-palette')!;
          palette.open = true;
        }}
        >Open the palette</kt-button
      >
      <span class="muted">or press <kt-kbd keys="mod j"></kt-kbd></span>
      <kt-command-palette
        hotkey="j"
        .commands=${[
          {
            id: 'new-invoice',
            label: 'New invoice',
            group: 'Create',
            icon: 'plus',
            shortcut: 'mod i',
          },
          {
            id: 'new-customer',
            label: 'New customer',
            group: 'Create',
            icon: 'user-plus',
            keywords: ['client'],
          },
          { id: 'invoices', label: 'Go to invoices', group: 'Navigate', icon: 'file-text' },
          { id: 'settings', label: 'Open settings', group: 'Navigate', icon: 'settings' },
          {
            id: 'export',
            label: 'Export as CSV',
            group: 'Actions',
            icon: 'download',
            disabled: true,
          },
        ]}
        @kt-select=${(e: CustomEvent<{ command: { label: string } }>) =>
          void import('kanto-ds').then((m) => m.toaster.success(e.detail.command.label))}
      ></kt-command-palette>
    </div>`,

  'kt-modal': () =>
    html`<div class="demo-row">
      <kt-button
        variant="secondary"
        @click=${(e: Event) => {
          (e.target as HTMLElement).closest('.demo-row')!.querySelector('kt-modal')!.open = true;
        }}
        >Open the modal</kt-button
      >
      <kt-modal heading="Compose" description="This goes to the whole team.">
        <kt-textarea rows="5" placeholder="Write something..."></kt-textarea>
        <kt-button slot="footer" variant="dark">Save draft</kt-button>
        <kt-button slot="footer">Send</kt-button>
      </kt-modal>
    </div>`,

  'kt-collapsible': () =>
    html`<div class="demo-stack" style="max-width:100%">
      <kt-collapsible heading="Notifications" open>
        <div class="demo-stack">
          <kt-toggle checked>Email me about mentions</kt-toggle>
          <kt-toggle>Email me a weekly digest</kt-toggle>
        </div>
      </kt-collapsible>
      <kt-collapsible heading="Security">
        <span class="muted">Two-factor authentication is enabled.</span>
      </kt-collapsible>
    </div>`,

  'kt-button': () =>
    html`<div class="demo-row">
        <kt-button icon="plus">New entity</kt-button>
        <kt-button variant="secondary" icon="refresh-cw">Refresh</kt-button>
        <kt-button variant="dark">Cancel</kt-button>
        <kt-button variant="danger">Delete</kt-button>
        <kt-button variant="text">View full history</kt-button>
        <kt-button icon="trash-2" variant="delete" label="Delete"></kt-button>
        <kt-button disabled>Disabled</kt-button>
      </div>
      <div class="demo-row">
        <kt-button
          icon="send"
          done-label="Sent"
          @click=${(event: Event) =>
            void (event.currentTarget as KtButton).run(
              () => new Promise((done) => setTimeout(done, 900)),
            )}
          >Send</kt-button
        >
        <kt-button
          variant="secondary"
          icon="send"
          failed-label="Not sent"
          @click=${(event: Event) =>
            void (event.currentTarget as KtButton)
              .run(
                () => new Promise((_, fail) => setTimeout(() => fail(new Error('offline')), 900)),
              )
              .catch(() => undefined)}
          >Send offline</kt-button
        >
        <kt-button
          variant="secondary"
          icon="download"
          done-label="Exported"
          @click=${(event: Event) =>
            void (event.currentTarget as KtButton).run(
              () => new Promise((done) => setTimeout(done, 900)),
            )}
          >Export</kt-button
        >
      </div>`,

  'kt-split-button': () =>
    html`<div class="demo-row">
      <kt-split-button
        icon="check"
        .items=${[
          { id: 'close', label: 'Save and close' },
          { id: 'copy', label: 'Save a copy' },
          { id: 'pdf', label: 'Export as PDF', icon: 'file' },
          { id: 'discard', label: 'Discard changes', variant: 'danger' },
        ]}
        >Save</kt-split-button
      >
      <kt-split-button
        variant="secondary"
        .items=${[
          { id: 'csv', label: 'Export as CSV' },
          { id: 'json', label: 'Export as JSON' },
          { id: 'api', label: 'Open in the API', disabled: true },
        ]}
        >Export</kt-split-button
      >
    </div>`,

  'kt-card': () =>
    html`<div class="demo-grid">
      <kt-card>
        <h6 slot="header">Revenue</h6>
        <div style="font:var(--font-title-h1)">$24,892</div>
        <span slot="footer" style="color:var(--color-success-base)">+12.4% this month</span>
      </kt-card>
      <kt-card clickable>
        <h6 slot="header">Entity 4812</h6>
        <span style="color:var(--text-muted)">Clickable — try it with the keyboard.</span>
      </kt-card>
    </div>`,

  'kt-badge': () =>
    html`<div class="demo-stack" style="max-width:100%">
      <div class="demo-row">
        <kt-badge>Design systems</kt-badge>
        <kt-badge tone="primary">In review</kt-badge>
        <kt-badge tone="success">Active</kt-badge>
        <kt-badge tone="warning">Degraded</kt-badge>
        <kt-badge tone="danger">Failed</kt-badge>
        <kt-badge tone="info">Beta</kt-badge>
      </div>
      <div class="demo-row">
        <kt-badge variant="code">--color-primary-base</kt-badge>
        <kt-badge variant="category" color="var(--color-success-base)">Delivered</kt-badge>
        <kt-badge variant="category" color="#3987e5">Infrastructure</kt-badge>
        <kt-badge icon="user" size="small">Assigned to me</kt-badge>
      </div>
      <div class="demo-row">
        <kt-badge variant="count">4</kt-badge>
        <kt-badge variant="count" max="99">128</kt-badge>
        <kt-badge variant="count" tone="success">+12%</kt-badge>
        <kt-badge variant="count" tone="danger">-2%</kt-badge>
      </div>
      <div class="demo-row">
        <kt-badge clickable>Filter: region</kt-badge>
        <kt-badge removable>North East</kt-badge>
        <kt-badge removable tone="primary">Pro plan</kt-badge>
      </div>
    </div>`,

  'kt-code': () =>
    html`<div class="demo-stack" style="max-width:100%">
      ${code('const total = items.reduce((sum, i) => sum + i.amount, 0);', 'js')}
      <kt-code>npm install kanto-ds</kt-code>
    </div>`,

  'kt-icon': () =>
    html`<div class="demo-row" style="gap:20px">
      ${['search', 'trash-2', 'circle-alert', 'trending-up', 'users', 'settings'].map(
        (name) => html`<kt-icon name=${name} size="24"></kt-icon>`,
      )}
    </div>`,

  'kt-form': () =>
    html`<form @submit=${(e: Event) => e.preventDefault()}>
      <kt-form heading="Identity" description="Fields sit one step below the panel.">
        <kt-label-input label="Company name" required>
          <kt-input name="company" value="Kanto Studio"></kt-input>
        </kt-label-input>
        <kt-label-input label="Region">
          <kt-select placeholder="Select a region" .options=${REGIONS}></kt-select>
        </kt-label-input>
        <kt-button slot="footer" variant="dark" type="reset">Reset</kt-button>
        <kt-button slot="footer" type="submit">Save</kt-button>
      </kt-form>
    </form>`,

  'kt-input': () =>
    html`<div class="demo-stack">
      <kt-input placeholder="Search everything..." icon="search"></kt-input>
      <kt-input type="password" value="hunter2"></kt-input>
      <kt-input type="tel"></kt-input>
      <kt-input error="Invalid email address" value="not-an-address"></kt-input>
    </div>`,

  'kt-textarea': () =>
    html`<kt-textarea
      placeholder="Describe the incident..."
      maxlength="280"
      rows="4"
    ></kt-textarea>`,

  'kt-label-input': () =>
    html`<kt-label-input label="Email address" required>
      <kt-input name="email" type="email" placeholder="hello@example.com"></kt-input>
    </kt-label-input>`,

  'kt-select': () =>
    html`<kt-select placeholder="Select a region" .options=${REGIONS}></kt-select>`,

  'kt-input-menu': () =>
    html`<kt-input-menu placeholder="Search a region" .options=${REGIONS}></kt-input-menu>`,

  'kt-multi-select': () =>
    html`<div class="demo-stack">
      <kt-multi-select
        label="Regions"
        placeholder="Any region"
        .options=${REGIONS}
        .value=${['ne', 'sw']}
      ></kt-multi-select>
    </div>`,

  'kt-steps': () =>
    html`<div class="demo-stack" style="max-width:100%;gap:36px">
      <kt-steps
        label="Sign-up"
        current="team"
        navigable
        .steps=${[
          { id: 'account', label: 'Account' },
          { id: 'billing', label: 'Billing', description: 'Card or invoice' },
          { id: 'team', label: 'Team' },
          { id: 'done', label: 'Done' },
        ]}
      ></kt-steps>
      <kt-steps
        label="Onboarding"
        current="connect"
        orientation="vertical"
        .steps=${[
          { id: 'profile', label: 'Your profile', description: 'Name and photo' },
          { id: 'connect', label: 'Connect your bank', description: 'Read-only access' },
          { id: 'invite', label: 'Invite your team' },
        ]}
      ></kt-steps>
    </div>`,

  'kt-number-input': () =>
    html`<div class="demo-row" style="align-items:flex-end">
      <kt-label-input label="Seats" style="width:180px">
        <kt-number-input min="1" max="50" value="5"></kt-number-input>
      </kt-label-input>
      <kt-label-input label="Amount" style="width:220px">
        <kt-number-input
          locale="fr-FR"
          step="0.01"
          value="1234.5"
          .formatOptions=${{ style: 'currency', currency: 'EUR' }}
        ></kt-number-input>
      </kt-label-input>
    </div>`,

  'kt-bottom-nav': () =>
    html`<div
      style="max-width:390px;border:1px solid var(--border-subtle);border-radius:var(--border-radius-card);overflow:hidden"
    >
      <div class="muted" style="padding:24px;min-height:120px">The page</div>
      <kt-bottom-nav
        active-href="#/home"
        .items=${[
          { label: 'Home', href: '#/home', icon: 'house' },
          { label: 'Inbox', href: '#/inbox', icon: 'inbox', badge: '4' },
          { label: 'Search', href: '#/search', icon: 'search' },
          { label: 'Settings', href: '#/settings', icon: 'settings' },
        ]}
        @kt-navigate=${(event: Event) => event.preventDefault()}
      ></kt-bottom-nav>
    </div>`,

  'kt-slider': () =>
    html`<div class="demo-stack" style="max-width:420px">
      <kt-slider label="Volume" value="40" show-value></kt-slider>
      <kt-slider
        label="Budget"
        range
        min="0"
        max="5000"
        step="100"
        value="800/3200"
        show-value
        .format=${(n: number) => `$${n.toLocaleString('en-US')}`}
      ></kt-slider>
    </div>`,

  'kt-rating': () =>
    html`<div class="demo-stack">
      <kt-rating label="Your rating" value="4"></kt-rating>
      <kt-rating label="Average of 128 reviews" readonly value="4.3" size="small"></kt-rating>
      <kt-rating label="Unavailable" disabled value="2"></kt-rating>
    </div>`,

  'kt-toggle': () =>
    html`<div class="demo-stack">
      <kt-toggle checked>Notifications</kt-toggle>
      <kt-toggle size="small">Compact rows</kt-toggle>
      <kt-toggle disabled>Unavailable</kt-toggle>
    </div>`,

  'kt-calendar': () =>
    html`<div class="demo-row" style="align-items:flex-start;gap:32px">
      <kt-calendar value="2026-09-25"></kt-calendar>
      <kt-calendar range months="2" value="2026-09-07/2026-09-18"></kt-calendar>
    </div>`,

  'kt-date-input': () =>
    html`<div class="demo-stack" style="max-width:320px">
      <kt-date-input label="Date of birth" max="2026-12-31"></kt-date-input>
      <kt-date-input label="Due date" calendar value="2026-09-25"></kt-date-input>
    </div>`,

  'kt-time-input': () =>
    html`<div class="demo-row">
      <kt-time-input label="Starts at" hour-cycle="h23" value="14:30" step="15"></kt-time-input>
      <kt-time-input label="Starts at" hour-cycle="h12" value="14:30" step="15"></kt-time-input>
      <kt-time-input label="Logged at" hour-cycle="h23" seconds value="09:15:30"></kt-time-input>
    </div>`,

  'kt-date-picker': () =>
    html`<div class="demo-stack" style="max-width:320px">
      <kt-date-picker label="Due date" value="2026-09-25"></kt-date-picker>
      <kt-date-picker range label="Report period" value="2026-09-01/2026-09-25"></kt-date-picker>
    </div>`,

  'kt-checkbox': () =>
    html`<div class="demo-stack">
      <kt-checkbox checked>Send me product updates</kt-checkbox>
      <kt-checkbox indeterminate>Select all regions</kt-checkbox>
      <kt-checkbox required>I accept the terms</kt-checkbox>
      <kt-checkbox disabled>Unavailable</kt-checkbox>
    </div>`,

  'kt-radio-group': () =>
    html`<kt-radio-group label="Billing" name="billing" value="monthly">
      <kt-radio value="monthly">Monthly</kt-radio>
      <kt-radio value="yearly">Yearly — two months free</kt-radio>
      <kt-radio value="custom" disabled>Custom contract</kt-radio>
    </kt-radio-group>`,

  'kt-drag-drop': () =>
    html`<kt-drag-drop accept="image/*" recommended-size="800×400px"></kt-drag-drop>`,

  'kt-header': () =>
    html`<kt-header bordered style="--kt-header-height:56px">
      <strong slot="brand">KANTO</strong>
      <nav class="demo-row" style="gap:16px">
        <a href="#components/kt-header">Docs</a>
        <a href="#components/kt-header">Components</a>
      </nav>
      <kt-button slot="actions" size="small" variant="dark" icon="search">Search</kt-button>
    </kt-header>`,

  'kt-avatar-group': () => {
    const people = [
      'Dana Whitfield',
      'Hank Scorpio',
      'Bill Lumbergh',
      'Gavin Belson',
      'Alice Abernathy',
      'Ron Swanson',
      'Leslie Knope',
    ].map((name) => ({ name }));
    return html`<div class="demo-row" style="gap:32px">
      <kt-avatar-group label="Project members" size="small" .people=${people}></kt-avatar-group>
      <kt-avatar-group label="Project members" .people=${people}></kt-avatar-group>
      <kt-avatar-group
        label="Project members"
        size="large"
        max="3"
        .people=${people}
      ></kt-avatar-group>
    </div>`;
  },

  'kt-copy-button': () =>
    html`<div class="demo-row" style="gap:16px">
      <kt-copy-button value="npm install kanto-ds"></kt-copy-button>
      <kt-copy-button
        value="https://kanto.arnaudmichel.fr"
        variant="primary"
        label="Copy link"
        copied-label="Link copied"
      ></kt-copy-button>
      <kt-copy-button
        value="sk_live_51H8xKanto"
        icon-only
        variant="secondary-no-bg"
        label="Copy the API key"
      ></kt-copy-button>
    </div>`,

  'kt-description-list': () => {
    const items = [
      { term: 'Invoice', detail: 'INV-2041' },
      { term: 'Customer', detail: 'Acme Corp' },
      { term: 'Amount', detail: '$1,200.00' },
      { term: 'Due', detail: 'October 30, 2026' },
      { term: 'Purchase order', detail: '' },
    ];
    return html`<div style="display:grid;gap:32px;max-width:720px">
      <kt-description-list label="Invoice" bordered .items=${items}></kt-description-list>
      <kt-description-list
        label="Invoice, at a glance"
        layout="stacked"
        columns="3"
        .items=${items.slice(0, 3)}
      ></kt-description-list>
    </div>`;
  },

  'kt-auth-form': () => {
    // A pretend back end: any password but "wrong" signs in.
    const send = (event: CustomEvent<KtAuthSubmitDetail>) => {
      const { mode, values } = event.detail;
      event.detail.wait(
        new Promise<void>((resolve, reject) =>
          setTimeout(() => {
            if (mode === 'sign-in' && values.password === 'wrong') {
              reject(new Error('That email and password do not match.'));
            } else {
              resolve();
              if (mode !== 'forgot') toaster.success('Signed in');
            }
          }, 900),
        ),
      );
    };
    return html`<div class="demo-auth">
      <kt-auth-form
        remember
        .providers=${[{ id: 'github', label: 'Continue with GitHub' }]}
        @kt-submit=${send}
      >
        <strong slot="logo" class="wordmark">Northwind</strong>
        <span slot="footer">Try the password “wrong” to see an error.</span>
      </kt-auth-form>
      <kt-auth-form mode="sign-up" heading-level="2" @kt-submit=${send}></kt-auth-form>
      <kt-auth-form mode="code" heading-level="2" @kt-submit=${send}></kt-auth-form>
    </div>`;
  },

  'kt-accordion': () =>
    html`<kt-accordion style="max-width:640px">
      <kt-collapsible heading="How long does shipping take?" open
        >Three to five working days, tracked from the warehouse to your door.</kt-collapsible
      >
      <kt-collapsible heading="Can I return an order?"
        >Within thirty days, unused, for a full refund — no questions asked.</kt-collapsible
      >
      <kt-collapsible heading="What does the warranty cover?"
        >Two years, parts and labour, on everything we sell.</kt-collapsible
      >
    </kt-accordion>`,

  'kt-app-shell': () =>
    html`<kt-app-shell
      breakpoint="640"
      no-landmarks
      style="height:420px;border:var(--border-width) solid var(--border-subtle);border-radius:var(--radius-modal);overflow:hidden"
    >
      <strong slot="header">Northwind</strong>
      <kt-input
        slot="header"
        size="small"
        placeholder="Search"
        icon="search"
        style="max-width:280px;margin-left:auto"
      ></kt-input>
      <kt-avatar slot="header" name="Dana Whitfield" size="small"></kt-avatar>
      <nav slot="sidebar" class="demo-shell-nav" aria-label="Northwind">
        <a href="/components/kt-app-shell/" aria-current="page"
          ><kt-icon name="layout-dashboard" size="16"></kt-icon><span>Overview</span></a
        >
        <a href="/components/kt-app-shell/"
          ><kt-icon name="file-text" size="16"></kt-icon><span>Invoices</span></a
        >
        <a href="/components/kt-app-shell/"
          ><kt-icon name="users" size="16"></kt-icon><span>Customers</span></a
        >
        <a href="/components/kt-app-shell/"
          ><kt-icon name="settings" size="16"></kt-icon><span>Settings</span></a
        >
      </nav>
      <div style="padding:24px;display:grid;gap:16px">
        <h2 style="margin:0;font:var(--font-title-h5)">Overview</h2>
        <div class="demo-row">
          <kt-stat label="Revenue" value="$48,210" delta="+12%" trend="up"></kt-stat>
          <kt-stat label="Invoices sent" value="214" delta="+8%" trend="up"></kt-stat>
        </div>
        <p class="muted">
          Press the panel button to collapse the sidebar to a rail; narrow the window to see it
          become a drawer.
        </p>
      </div>
    </kt-app-shell>`,

  'kt-chat-message': () =>
    html`<div style="display:grid;gap:20px;max-width:680px">
      <kt-chat-message from="user" name="Dana">What changed in revenue this week?</kt-chat-message>
      <kt-chat-message name="Northwind AI" time="09:41">
        <p>Revenue rose <strong>12%</strong> to $48,210, led by three new Team plans.</p>
        <p>Overdue invoices fell from five to three.</p>
        <kt-button slot="actions" size="small" variant="text" icon="copy">Copy</kt-button>
        <kt-button slot="actions" size="small" variant="text" icon="refresh-cw">Retry</kt-button>
      </kt-chat-message>
      <kt-chat-message from="user" name="Dana"
        >Draft a reminder for the overdue ones.</kt-chat-message
      >
      <kt-chat-message name="Northwind AI" thinking></kt-chat-message>
    </div>`,

  'kt-tour': () =>
    html`<div class="demo-row" style="gap:16px">
      <kt-input
        id="tour-search"
        placeholder="Search invoices"
        icon="search"
        style="width:240px"
      ></kt-input>
      <kt-button id="tour-new" icon="plus">New invoice</kt-button>
      <kt-button
        variant="secondary"
        @click=${(event: Event) => {
          const tour = (event.currentTarget as HTMLElement).parentElement!.querySelector(
            'kt-tour',
          )!;
          tour.steps = [
            {
              target: '#tour-search',
              title: 'Search everything',
              body: 'Find any invoice or customer from here.',
            },
            {
              target: '#tour-new',
              title: 'Send an invoice',
              body: 'Pick a customer and an amount, then send.',
            },
            { title: 'You are set', body: 'This tour can start again from the help menu.' },
          ];
          tour.start();
        }}
        >Start the tour</kt-button
      >
      <kt-tour></kt-tour>
    </div>`,

  'kt-tree': () =>
    html`<kt-tree
      label="Files"
      style="max-width:320px"
      selected="button"
      .expanded=${['src', 'components']}
      .items=${[
        {
          id: 'src',
          label: 'src',
          icon: 'folder',
          children: [
            {
              id: 'components',
              label: 'components',
              icon: 'folder',
              children: [
                { id: 'button', label: 'kt-button.ts', icon: 'file' },
                { id: 'input', label: 'kt-input.ts', icon: 'file' },
              ],
            },
            {
              id: 'tokens',
              label: 'tokens',
              icon: 'folder',
              children: [{ id: 'base', label: 'base.css', icon: 'file' }],
            },
            { id: 'index', label: 'index.ts', icon: 'file' },
          ],
        },
        { id: 'readme', label: 'README.md', icon: 'file-text' },
        { id: 'package', label: 'package.json', icon: 'file' },
      ]}
    ></kt-tree>`,

  'kt-user-menu': () =>
    html`<div class="demo-row" style="gap:24px;justify-content:flex-end">
      <kt-user-menu
        name="Dana Whitfield"
        email="dana@northwind.io"
        show-name
        .items=${[
          { id: 'profile', label: 'Profile', icon: 'user' },
          { id: 'settings', label: 'Settings', icon: 'settings' },
          { id: 'billing', label: 'Billing', icon: 'credit-card' },
          { id: 'signout', label: 'Sign out', separator: true, danger: true },
        ]}
        @kt-select=${(event: CustomEvent<{ id: string }>) => toaster.info(`Chose ${event.detail.id}`)}
      ></kt-user-menu>
    </div>`,

  'kt-color-picker': () =>
    html`<div style="display:grid;gap:24px">
      <kt-color-picker
        label="Label colour"
        value="#1f6feb"
        @kt-change=${(event: CustomEvent<{ value: string }>) =>
          toaster.info(`Colour ${event.detail.value}`)}
      ></kt-color-picker>
      <kt-color-picker
        label="Status colour"
        no-custom
        value="#10b981"
        .swatches=${[
          { value: '#e11d48', label: 'Rose' },
          { value: '#f59e0b', label: 'Amber' },
          { value: '#10b981', label: 'Emerald' },
          { value: '#64748b', label: 'Slate' },
        ]}
      ></kt-color-picker>
    </div>`,

  'kt-otp-input': () =>
    html`<div style="display:grid;gap:24px">
      <kt-label-input label="Verification code">
        <kt-otp-input
          label="Verification code"
          @kt-complete=${(event: CustomEvent<{ value: string }>) =>
            toaster.success(`Code ${event.detail.value} entered`)}
        ></kt-otp-input>
      </kt-label-input>
      <kt-otp-input label="Recovery code" length="4" type="alphanumeric" value="K7"></kt-otp-input>
      <kt-otp-input
        label="Expired code"
        value="482913"
        error="That code has expired. Send a new one."
      ></kt-otp-input>
    </div>`,

  'kt-prompt-input': () =>
    html`<div style="display:grid;gap:16px;max-width:640px">
      <kt-prompt-input
        placeholder="Ask Northwind anything"
        @kt-submit=${(event: CustomEvent<{ value: string; wait: (p: Promise<unknown>) => void }>) =>
          event.detail.wait(new Promise((done) => setTimeout(done, 1400)))}
      >
        <kt-button
          slot="actions"
          size="small"
          variant="secondary-no-bg"
          icon="paperclip"
          label="Attach a file"
        ></kt-button>
      </kt-prompt-input>
      <kt-prompt-input submit-on="mod-enter" placeholder="Write a long reply — Cmd+Enter sends">
        <kt-badge slot="attachments" icon="file">q3-report.pdf</kt-badge>
      </kt-prompt-input>
    </div>`,

  'kt-error-page': () =>
    html`<div class="demo-errors">
      <kt-error-page heading-level="2" home-href="/components/kt-error-page/"></kt-error-page>
      <kt-error-page
        kind="error"
        heading-level="2"
        home-href="/components/kt-error-page/"
        @kt-retry=${(event: Event) => {
          event.preventDefault();
          toaster.info('Retrying…');
        }}
        ><span>Request id: 7f3a9c</span></kt-error-page
      >
    </div>`,

  'kt-hero': () =>
    html`<kt-hero
      heading="Invoices that pay themselves"
      lead="Send, chase and reconcile in one place — and get paid on the day you said."
      heading-level="2"
    >
      <a slot="announcement" href="/components/kt-hero/"
        ><kt-badge tone="primary">New</kt-badge> Recurring invoices</a
      >
      <kt-button slot="actions" size="large">Start free</kt-button>
      <kt-button slot="actions" size="large" variant="secondary">Book a demo</kt-button>
      <span slot="note">Free for three months. No card needed.</span>
    </kt-hero>`,

  'kt-feature-grid': () => {
    const features = [
      {
        icon: 'send',
        title: 'Sent in a second',
        description: 'From the quote to the inbox in one click, with the PDF attached.',
      },
      {
        icon: 'refresh-cw',
        title: 'Chased for you',
        description: 'Polite reminders go out on the schedule you set, and stop when it is paid.',
      },
      {
        icon: 'check',
        title: 'Reconciled',
        description: 'Payments are matched to their invoices as they land in the bank.',
      },
    ];
    return html`<kt-feature-grid
      heading="Why teams switch"
      lead="Less chasing, more paid — and the books close themselves."
      .features=${features}
    ></kt-feature-grid>`;
  },

  'kt-cta': () =>
    html`<kt-cta
      heading="Start sending invoices"
      lead="Your first invoice goes out in two minutes — the rest chase themselves."
    >
      <kt-button slot="actions" size="large">Start free</kt-button>
      <kt-button slot="actions" size="large" variant="secondary">Talk to sales</kt-button>
      <span slot="note">Free for three months. No card needed.</span>
    </kt-cta>`,

  'kt-pricing-table': () => {
    const plans = [
      {
        id: 'starter',
        name: 'Starter',
        description: 'For one person getting paid.',
        price: { monthly: 0, yearly: 0 },
        features: ['10 invoices a month', 'Email reminders', 'Card payments'],
      },
      {
        id: 'team',
        name: 'Team',
        description: 'For a team that bills every week.',
        price: { monthly: 29, yearly: 290 },
        features: [
          'Unlimited invoices',
          'Reminders on your schedule',
          'Bank reconciliation',
          'Five seats',
        ],
        featured: true,
        action: 'Start a trial',
      },
      {
        id: 'scale',
        name: 'Scale',
        description: 'For finance teams with rules.',
        price: 'Custom',
        features: ['Everything in Team', 'Approvals', 'SSO and audit log'],
        href: '/components/kt-pricing-table/',
        action: 'Talk to sales',
      },
    ];
    return html`<kt-pricing-table
      heading="Pricing"
      lead="Start free. Pay when it pays for itself."
      yearly-note="Two months free"
      .plans=${plans}
    ></kt-pricing-table>`;
  },

  'kt-testimonials': () => {
    const testimonials = [
      {
        quote: 'We closed September in a day. It used to take the whole first week of October.',
        name: 'Ada Park',
        role: 'CFO, Northwind',
      },
      {
        quote: 'Reminders I never have to write, and clients who pay on time.',
        name: 'Sam Ortiz',
        role: 'Founder, Ortiz Studio',
      },
      {
        quote: 'The bank feed matches itself. I check it on Fridays out of habit.',
        name: 'Lena Brandt',
        role: 'Bookkeeper',
      },
      { quote: 'We switched in an afternoon.', name: 'Tom Achterberg', role: 'Ops lead, Kiln' },
      {
        quote: 'Our customers say the invoices look better than our website.',
        name: 'Mira Sato',
        role: 'Owner, Sato Ceramics',
      },
    ];
    return html`<kt-testimonials
      heading="What teams say"
      lead="From one-person studios to finance teams."
      .testimonials=${testimonials}
    ></kt-testimonials>`;
  },

  'kt-logo-cloud': () =>
    html`<kt-logo-cloud heading="Trusted by finance teams at">
      <svg role="img" aria-label="Northwind" viewBox="0 0 151 28">
        <circle cx="12" cy="14" r="10" fill="currentColor" />
        <text
          x="30"
          y="20"
          fill="currentColor"
          font-family="system-ui, sans-serif"
          font-size="18"
          font-weight="700"
        >
          Northwind
        </text>
      </svg>
      <svg role="img" aria-label="Kiln" viewBox="0 0 86 28">
        <circle cx="12" cy="14" r="10" fill="currentColor" />
        <text
          x="30"
          y="20"
          fill="currentColor"
          font-family="system-ui, sans-serif"
          font-size="18"
          font-weight="700"
        >
          Kiln
        </text>
      </svg>
      <svg role="img" aria-label="Sato" viewBox="0 0 86 28">
        <circle cx="12" cy="14" r="10" fill="currentColor" />
        <text
          x="30"
          y="20"
          fill="currentColor"
          font-family="system-ui, sans-serif"
          font-size="18"
          font-weight="700"
        >
          Sato
        </text>
      </svg>
      <svg role="img" aria-label="Halcyon" viewBox="0 0 125 28">
        <circle cx="12" cy="14" r="10" fill="currentColor" />
        <text
          x="30"
          y="20"
          fill="currentColor"
          font-family="system-ui, sans-serif"
          font-size="18"
          font-weight="700"
        >
          Halcyon
        </text>
      </svg>
      <svg role="img" aria-label="Orbital" viewBox="0 0 138 28">
        <circle cx="12" cy="14" r="10" fill="currentColor" />
        <text
          x="30"
          y="20"
          fill="currentColor"
          font-family="system-ui, sans-serif"
          font-size="18"
          font-weight="700"
        >
          Orbital
        </text>
      </svg>
      <svg role="img" aria-label="Fieldnote" viewBox="0 0 151 28">
        <circle cx="12" cy="14" r="10" fill="currentColor" />
        <text
          x="30"
          y="20"
          fill="currentColor"
          font-family="system-ui, sans-serif"
          font-size="18"
          font-weight="700"
        >
          Fieldnote
        </text>
      </svg>
    </kt-logo-cloud>`,

  'kt-faq': () => {
    const items = [
      {
        question: 'Can I cancel any time?',
        answer:
          'Yes, from Settings, in two clicks. You keep every invoice you sent, and can export them all.',
      },
      {
        question: 'Do you take card payments?',
        answer:
          'Cards, bank transfers and direct debits, in 34 currencies. The money lands in your account in two days.',
      },
      {
        question: 'Can my accountant get in?',
        answer:
          'Invite them as a guest: they see the books and the exports, and cannot send anything.',
      },
      {
        question: 'Is there a contract?',
        answer:
          'No. Monthly plans run month to month; yearly plans are paid up front and refunded pro rata.',
      },
    ];
    return html`<kt-faq
      heading="Questions"
      lead="What teams ask before they switch."
      layout="split"
      open-first
      .items=${items}
    >
      <span slot="note">Something else? <a href="/components/kt-faq/">Ask us</a>.</span>
    </kt-faq>`;
  },

  'kt-post-grid': () => {
    const posts = [
      {
        title: 'A dashboard in an afternoon',
        href: '/components/kt-post-grid/',
        excerpt: 'Charts, stats and a table, from an empty page to a screen the team uses.',
        date: '2026-09-28',
        image: '/dashboard.png',
        author: { name: 'Ada Park' },
        tags: ['Guide'],
      },
      {
        title: 'Anatomy of a component',
        href: '/components/kt-post-grid/',
        excerpt: 'What goes into a button that works with a mouse, a keyboard and a screen reader.',
        date: '2026-09-14',
        image: '/component.png',
        author: { name: 'Sam Ortiz' },
        tags: ['Accessibility'],
      },
      {
        title: 'Your brand in one line',
        href: '/components/kt-post-grid/',
        excerpt: 'A colour, a font and a density: how the tokens carry them everywhere.',
        date: '2026-08-30',
        image: '/guide.png',
        author: { name: 'Lena Brandt' },
        tags: ['Theming'],
      },
    ];
    return html`<kt-post-grid
      heading="From the blog"
      lead="Notes on building interfaces with Kanto."
      .posts=${posts}
    >
      <a slot="more" href="/components/kt-post-grid/">Every post</a>
    </kt-post-grid>`;
  },

  'kt-blog-post': () =>
    html`<kt-blog-post
      heading="A dashboard in an afternoon"
      lead="Charts, stats and a table: from an empty page to a screen the team opens every morning."
      author="Ada Park"
      author-role="Design engineer"
      date="2026-09-28"
      back-href="/components/kt-post-grid/"
      heading-level="2"
      .tags=${['Guide']}
    >
      <img slot="cover" src="/dashboard.png" alt="" />
      <p>
        Most dashboards start as a request in a meeting and end as a spreadsheet nobody opens. This
        one took an afternoon, and the team still uses it.
      </p>
      <h3>Start with the question</h3>
      <p>
        Before a single chart, write down what someone opening the page wants to know. Ours was
        short: are we getting paid on time, and who is late?
      </p>
      <blockquote>A dashboard answers one question well, or several badly.</blockquote>
      <ul>
        <li>Three stats across the top: billed, paid, overdue.</li>
        <li>One chart under them: paid against billed, by week.</li>
        <li>A table of what is late, sorted by how late.</li>
      </ul>
      <p>Everything else waited for someone to ask for it. Nobody did.</p>
      <p slot="end">Next: <a href="/components/kt-blog-post/">Anatomy of a component</a></p>
    </kt-blog-post>`,

  'kt-newsletter': () =>
    html`<kt-newsletter
      heading="Notes, monthly"
      lead="What we shipped, what we learned, and the components on the way."
      @kt-subscribe=${(event: CustomEvent<{ wait: (sending: Promise<unknown>) => void }>) =>
        event.detail.wait(new Promise((resolve) => setTimeout(resolve, 1200)))}
    >
      <span slot="note">One email a month. Unsubscribe in one click.</span>
    </kt-newsletter>`,

  'kt-settings-section': () =>
    html`<div class="demo-settings">
      <kt-settings-section heading="Profile" description="How others see you in the workspace.">
        <kt-label-input label="Name"><kt-input value="Ada Park"></kt-input></kt-label-input>
        <kt-label-input label="Email"
          ><kt-input type="email" value="ada@northwind.com"></kt-input
        ></kt-label-input>
        <span slot="note">Saved 2 minutes ago</span>
        <kt-button slot="actions" variant="secondary">Cancel</kt-button>
        <kt-button slot="actions">Save</kt-button>
      </kt-settings-section>
      <kt-settings-section heading="Notifications" description="What we email you about, and when.">
        <kt-toggle checked>Email me when an invoice is paid</kt-toggle>
        <kt-toggle>Email me a weekly digest</kt-toggle>
        <kt-button slot="actions">Save</kt-button>
      </kt-settings-section>
      <kt-settings-section
        danger
        heading="Delete workspace"
        description="Every invoice, customer and file in it goes, for good."
      >
        <kt-button slot="actions" variant="delete">Delete workspace</kt-button>
      </kt-settings-section>
    </div>`,

  'kt-empty-page': () => {
    const steps = [
      {
        id: 'company',
        title: 'Add your company',
        description: 'Name, address and logo, for the top of every invoice.',
        done: true,
      },
      {
        id: 'customer',
        title: 'Add a customer',
        description: 'Who you bill, and where the invoice goes.',
        action: 'Add customer',
      },
      {
        id: 'invoice',
        title: 'Send your first invoice',
        description: 'From a quote, or from scratch.',
        action: 'New invoice',
      },
      {
        id: 'bank',
        title: 'Connect your bank',
        description: 'So payments match their invoices by themselves.',
        action: 'Connect',
        href: '/components/kt-empty-page/',
      },
    ];
    return html`<kt-empty-page
      heading="Welcome, Ada"
      lead="Four steps, and Northwind is sending invoices."
      heading-level="2"
      .steps=${steps}
    >
      <a slot="actions" href="/components/kt-empty-page/">Skip for now</a>
    </kt-empty-page>`;
  },

  'kt-footer': () => {
    const columns = [
      {
        heading: 'Product',
        links: [
          { label: 'Features', href: '/components/kt-footer/' },
          { label: 'Pricing', href: '/components/kt-footer/' },
          { label: 'Changelog', href: '/components/kt-footer/' },
        ],
      },
      {
        heading: 'Company',
        links: [
          { label: 'About', href: '/components/kt-footer/' },
          { label: 'GitHub', href: 'https://github.com', external: true },
        ],
      },
      {
        heading: 'Help',
        links: [
          { label: 'Documentation', href: '/components/kt-footer/' },
          { label: 'Contact', href: '/components/kt-footer/' },
        ],
      },
    ];
    return html`<div style="display:grid;gap:24px">
      <kt-footer label="Site" .columns=${columns}>
        <strong slot="brand">ACME</strong>
        Invoicing for small teams.
        <kt-button slot="actions" size="small" variant="secondary" icon="mail"
          >Contact us</kt-button
        >
        <span slot="legal">© 2026 Acme. All rights reserved.</span>
      </kt-footer>
      <kt-footer label="Product" variant="simple" .columns=${columns.slice(0, 1)}>
        <strong slot="brand">ACME</strong>
        <span slot="legal">© 2026 Acme</span>
      </kt-footer>
    </div>`;
  },

  'kt-breadcrumb': () => {
    const trail = html`<kt-breadcrumb
      .items=${[
        { label: 'Home', href: '#' },
        { label: 'Entities', href: '#' },
        { label: 'Entity 4812' },
      ]}
    ></kt-breadcrumb>`;
    return trail;
  },

  'kt-sub-menu-navigation': () =>
    html`<kt-sub-menu-navigation
      style="max-width:280px"
      active-href="#nav-general"
      .sections=${[
        {
          title: 'Workspace',
          items: [
            { label: 'Home', href: '#nav-home', icon: 'house' },
            { label: 'Inbox', href: '#nav-inbox', icon: 'inbox', badge: '4' },
            { label: 'Customers', href: '#nav-customers', icon: 'users' },
          ],
        },
        {
          title: 'Administration',
          items: [
            {
              label: 'Settings',
              icon: 'settings',
              children: [
                { label: 'General', href: '#nav-general' },
                {
                  label: 'Members',
                  open: true,
                  children: [
                    { label: 'People', href: '#nav-people' },
                    { label: 'Roles', href: '#nav-roles' },
                  ],
                },
              ],
            },
            { label: 'Logs', href: '#nav-logs', icon: 'scroll-text' },
          ],
        },
      ]}
    ></kt-sub-menu-navigation>`,

  'kt-page-header': () =>
    html`<div class="demo-stack" style="max-width:100%">
      <kt-page-header
        eyebrow="Dashboard"
        heading="Good evening"
        description="An overview of your workspace: recent files, integrations and activity."
      >
        <kt-button slot="actions" variant="dark" icon="upload">Upload a file</kt-button>
        <kt-button slot="actions" icon="plus">New document</kt-button>
      </kt-page-header>
      <kt-page-header level="section" heading="Recently opened">
        <a slot="actions" href="/components/kt-table/">See all files</a>
      </kt-page-header>
    </div>`,

  'kt-meter': () =>
    html`<div class="demo-stack" style="max-width:480px">
      <kt-meter label="Storage" used="25.8 GB used" total="of 983 GB" value="3"></kt-meter>
      <kt-meter
        show-legend
        max=${40}
        .format=${(n: number) => `${n} GB`}
        .segments=${[
          { label: 'Documents', value: 16.1 },
          { label: 'Photos', value: 8.4 },
          { label: 'Video', value: 5.7 },
          { label: 'Other', value: 3.2 },
        ]}
      ></kt-meter>
    </div>`,

  'kt-tabs': () =>
    html`<kt-tabs
      label="Sections"
      .value=${'usage'}
      .tabs=${[
        { value: 'usage', label: 'Usage' },
        { value: 'api', label: 'API', icon: 'code' },
        { value: 'theme', label: 'Theme', disabled: true },
      ]}
    ></kt-tabs>`,

  'kt-segmented-control': () =>
    html`<kt-segmented-control
      label="Period"
      .value=${'week'}
      .options=${[
        { value: 'day', label: 'Day' },
        { value: 'week', label: 'Week' },
        { value: 'month', label: 'Month' },
      ]}
    ></kt-segmented-control>`,

  'kt-toggle-button': () =>
    html`<div class="demo-row">
      <kt-toggle-button icon="bold" label="Bold"></kt-toggle-button>
      <kt-toggle-button variant="secondary" selected>Secondary</kt-toggle-button>
      <kt-toggle-button variant="outline">Outline</kt-toggle-button>
    </div>`,

  'kt-toggle-button-group': () =>
    html`<kt-toggle-button-group label="View">
      <kt-toggle-button value="list" icon="list">List</kt-toggle-button>
      <kt-toggle-button value="grid" icon="layout-grid">Grid</kt-toggle-button>
      <kt-toggle-button value="map" icon="map">Map</kt-toggle-button>
    </kt-toggle-button-group>`,

  'kt-progress-bar': () =>
    html`<div class="demo-stack">
      <kt-progress-bar
        value="64"
        show-value
        show-label
        label="Importing 4,210 rows"
      ></kt-progress-bar>
      <kt-progress-bar
        value="88"
        show-value
        show-label
        label="Rebuilding the index"
        variant="warning"
        striped
        animated
      ></kt-progress-bar>
      <kt-progress-bar value="100" show-value show-label label="Done"></kt-progress-bar>
      <kt-progress-bar value="42" size="small" label="Uploading"></kt-progress-bar>
    </div>`,

  'kt-skeleton': () =>
    html`<div class="demo-stack">
      <kt-skeleton count="3"></kt-skeleton>
      <kt-skeleton variant="circle" width="48px" height="48px"></kt-skeleton>
    </div>`,

  'kt-tooltip': () =>
    html`<kt-tooltip text="Saves and closes the panel">
      <kt-button variant="secondary">Hover me</kt-button>
    </kt-tooltip>`,

  'kt-toast': () =>
    html`<div class="demo-stack">
      <kt-toast variant="success" heading="Entity created" dismissible></kt-toast>
      <kt-toast
        variant="error"
        heading="Could not save"
        description="Try again in a moment."
        dismissible
      ></kt-toast>
    </div>`,

  'kt-toast-container': () =>
    html`<div class="demo-row">
      <kt-button
        variant="success"
        @click=${() => void import('kanto-ds').then((m) => m.toaster.success('Entity created'))}
        >Success toast</kt-button
      >
      <kt-button
        variant="danger"
        @click=${() =>
          void import('kanto-ds').then((m) =>
            m.toaster.error('Could not save', { description: 'Try again in a moment.' }),
          )}
        >Error toast</kt-button
      >
    </div>`,

  'kt-dropdown': () =>
    html`<kt-dropdown
      .options=${[
        { id: 'edit', label: 'Edit' },
        { id: 'duplicate', label: 'Duplicate' },
        { id: 'delete', label: 'Delete' },
      ]}
    >
      <kt-button slot="trigger" variant="dark" icon="chevron-down" icon-position="right"
        >Actions</kt-button
      >
    </kt-dropdown>`,

  'kt-side-panel': () =>
    html`<div class="demo-row">
      <kt-button
        variant="secondary"
        @click=${(e: Event) => {
          const root = (e.target as HTMLElement).closest('.demo-row')!;
          root.querySelector('kt-side-panel')!.open = true;
        }}
        >Open the panel</kt-button
      >
      <kt-side-panel eyebrow="Details" heading="Entity 4812">
        <p style="color:var(--text-muted)">
          Focus is trapped, Escape closes, the page behind is inert.
        </p>
      </kt-side-panel>
    </div>`,

  'kt-confirm-dialog': () =>
    html`<div class="demo-row">
      <kt-button
        variant="delete"
        @click=${(e: Event) => {
          const root = (e.target as HTMLElement).closest('.demo-row')!;
          root.querySelector('kt-confirm-dialog')!.open = true;
        }}
        >Delete…</kt-button
      >
      <kt-confirm-dialog
        heading="Delete this entity?"
        message="This action cannot be undone."
        confirm-label="Delete"
      ></kt-confirm-dialog>
    </div>`,

  'kt-table': tablePreview,

  'kt-carousel': () =>
    html`<kt-carousel label="Plans" per-view="2" style="max-width:560px">
      ${['Starter', 'Team', 'Business', 'Enterprise'].map(
        (name, index) =>
          html`<kt-card>
            <strong slot="header">${name}</strong>
            <p class="muted">Plan ${index + 1} of 4 — swipe, or use the arrows below.</p>
          </kt-card>`,
      )}
    </kt-carousel>`,

  'kt-pagination': () => html`<kt-pagination page="2" total-pages="7"></kt-pagination>`,
};

const GROUP_LABEL: Record<string, string> = {
  core: 'Core',
  forms: 'Forms',
  navigation: 'Navigation',
  feedback: 'Feedback',
  overlays: 'Overlays',
  data: 'Data',
  blocks: 'Blocks',
};

/** Order the sidebar follows — roughly "what you reach for first". */
const GROUP_ORDER = ['core', 'forms', 'navigation', 'feedback', 'overlays', 'data', 'blocks'];

export const COMPONENTS: readonly ComponentEntry[] = Object.entries(docs)
  .map(([path, doc]) => {
    const match = /components\/([a-z]+)\/(kt-[a-z-]+)\//.exec(path);
    const group = match?.[1] ?? 'core';
    const slug = match?.[2] ?? '';

    return {
      slug,
      name: slug,
      group: GROUP_LABEL[group] ?? group,
      doc,
      example:
        EXAMPLES[slug] ?? (() => html`<p class="muted">No live preview for this one yet.</p>`),
      groupKey: group,
    };
  })
  .sort((a, b) => {
    const byGroup = GROUP_ORDER.indexOf(a.groupKey) - GROUP_ORDER.indexOf(b.groupKey);
    return byGroup !== 0 ? byGroup : a.slug.localeCompare(b.slug);
  });
