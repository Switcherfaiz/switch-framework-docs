## Lazy loading

Lazy loading means the first screen appears without waiting for every later page, chart, or image. The user opens Home and sees Home. Settings, a heavy chart, or an off-screen photo can arrive when they are actually needed.

Switch uses a built-in host, **`<sw-lazy>`**, for widgets that should arrive later. That host is the suspense boundary: it shows a fallback, loads the module, then mounts the new tag **inside itself**. The rest of the page stays mounted, so a field the user already typed in keeps its text.

### What you see

- The first page paints with the screens that page needs.
- Opening another route still shows that page. After the first visit, going back is immediate because the screen stays ready.
- A long list draws the rows on screen first. More rows appear as you scroll.
- An image below the fold can wait until it is near the viewport.
- A heavy widget shows the fallback, then the real tag, without wiping the inputs around it.

### Load a widget with `<sw-lazy>`

Import `lazy` from `switch-framework` when you want a cached loader. Pass that loader, or a `src` path, through `createProps`. Put a note in the field, then load the chart. The typed text stays.

```javascript title:Keep typed text while a chart loads preview:liveview
import { SwitchComponent, Pressable, createProps, lazy } from 'switch-framework';

const ReportChart = lazy(() => import('/codes/lazy-report-chart.js'));

export class ReportsScreen extends SwitchComponent {
  static tag = 'sw-reports-screen';

  render() {
    return `
      <label class="note">
        Note
        <input id="note" placeholder="Type something first" />
      </label>
      <sw-pressable data="${createProps({
        title: 'Load chart',
        onClick: () => this.select('#chart')?.load(),
        styleSheet: `
          .sw-pressable {
            padding: 12px 20px;
            border-radius: 999px;
            background: #4f46e5;
            color: #fff;
            font-weight: 700;
          }
        `
      })}"></sw-pressable>
      <sw-lazy id="chart" data="${createProps({
        load: ReportChart,
        when: 'manual',
        fallback: '<div style="height:72px;display:grid;place-items:center;border-radius:12px;background:#f3f4f6;color:#9ca3af;font-size:13px">Chart not loaded yet</div>'
      })}"></sw-lazy>
    `;
  }

  styleSheet() {
    return `
      :host { display: grid; gap: 12px; max-width: 420px; }
      .note { display: grid; gap: 6px; font-weight: 650; }
      input {
        font: inherit;
        padding: 10px 12px;
        border-radius: 10px;
        border: 1px solid #ddd;
      }
    `;
  }
}
```

In a real app the chart file lives next to the other components, for example `import('/components/ReportChart/index.js')`. The module must export a class with `static tag`.

`when` controls the start:

- `mount` (default) — load as soon as the tag is on the page
- `visible` — load when the tag nears the viewport
- `manual` — wait for `.load()` on that `<sw-lazy>` instance

You can also skip `lazy()` and pass the path. This example loads as soon as the tag mounts:

```javascript title:Load a chart from a module path preview:liveview
import { SwitchComponent, createProps } from 'switch-framework';

export class SrcChartScreen extends SwitchComponent {
  static tag = 'sw-src-chart-screen';

  render() {
    return `
      <sw-lazy data="${createProps({
        src: '/codes/lazy-report-chart.js',
        fallback: 'Loading chart…'
      })}"></sw-lazy>
    `;
  }
}
```

Slot content between `<sw-lazy>…</sw-lazy>` is the fallback when `fallback` is not set. In an app, point `src` at the real component file, for example `/components/ReportChart/index.js`.

### Load when the widget is on screen

```javascript title:Load the chart when it becomes visible preview:liveview
import { SwitchComponent, createProps, lazy } from 'switch-framework';

const ReportChart = lazy(() => import('/codes/lazy-report-chart.js'));

export class VisibleChartScreen extends SwitchComponent {
  static tag = 'sw-visible-chart-screen';

  render() {
    return `
      <p>Scroll down. The chart loads when the host is near the viewport.</p>
      <div class="spacer">Keep scrolling</div>
      <sw-lazy data="${createProps({
        load: ReportChart,
        when: 'visible',
        fallback: 'Chart will load here'
      })}"></sw-lazy>
    `;
  }

  styleSheet() {
    return `
      :host { display: block; }
      .spacer {
        height: 220px;
        display: grid;
        place-items: center;
        margin: 16px 0;
        border-radius: 12px;
        background: #f3f4f6;
        color: #4b5563;
        font-weight: 650;
      }
    `;
  }
}
```

### Real-world: open a panel on click

A common pattern in apps is opening a heavy panel only when the user asks for it — a user profile card, a comments drawer, a share sheet. Use `when: 'manual'` and call `.load()` from the button handler. Pass any HTML as `fallback` — here a small pulsing placeholder built inline.

```javascript title:Lazy profile panel opened on click preview:liveview
import { SwitchComponent, createProps, lazy } from 'switch-framework';

const ReportChart = lazy(() => import('/codes/lazy-report-chart.js'));

const skeletonFallback = `
  <style>
    @keyframes lz-pulse { 0%,100%{opacity:1} 50%{opacity:.35} }
    .lz-skel { background:#e5e7eb; border-radius:10px; animation:lz-pulse 1.4s ease-in-out infinite; }
  </style>
  <div class="lz-skel" style="height:72px;width:100%"></div>
`;

export class ProfilePage extends SwitchComponent {
  static tag = 'sw-profile-page';

  render() {
    return `
      <div class="card">
        <div class="avatar"></div>
        <div class="info">
          <div class="name">Alice Chen</div>
          <div class="handle">@alice</div>
        </div>
        <sw-pressable data="${createProps({
          title: 'View stats',
          onClick: () => this.select('#stats-panel')?.load(),
          styleSheet: `
            .sw-pressable {
              padding: 8px 16px; border-radius: 999px;
              background: #111; color: #fff; font-size: 13px; font-weight: 700;
            }
          `
        })}"></sw-pressable>
      </div>
      <sw-lazy id="stats-panel" data="${createProps({
        load: ReportChart,
        when: 'manual',
        fallback: skeletonFallback
      })}"></sw-lazy>
    `;
  }

  styleSheet() {
    return `
      :host { display: grid; gap: 12px; max-width: 400px; }
      .card {
        display: flex; align-items: center; gap: 12px;
        background: #f9fafb; padding: 16px; border-radius: 14px;
      }
      .avatar {
        width: 44px; height: 44px; border-radius: 50%;
        background: linear-gradient(135deg, #6366f1, #8b5cf6);
        flex-shrink: 0;
      }
      .name { font-weight: 700; font-size: 15px; }
      .handle { font-size: 13px; color: #6b7280; }
      .info { flex: 1; }
    `;
  }
}
```

The `fallback` is plain HTML — you can drop in any component, any inline styles, or even a full skeleton component you wrote yourself.

### Real-world: dashboard with multiple lazy panels

Load several independent panels in parallel. Each `<sw-lazy>` is its own boundary so a slow panel never blocks the others.

```javascript title:Dashboard with three lazy panels loading in parallel preview:liveview
import { SwitchComponent, registerComponent, createProps, lazy } from 'switch-framework';

const ReportChart = lazy(() => import('/codes/lazy-report-chart.js'));

/* Reusable skeleton component — lives in your components folder in a real app */
class PanelSkeleton extends SwitchComponent {
  static tag = 'sw-panel-skeleton';
  render() {
    return `
      <div class="line l1"></div>
      <div class="line l2"></div>
    `;
  }
  styleSheet() {
    return `
      @keyframes sk-pulse { 0%,100%{opacity:1} 50%{opacity:.3} }
      :host { display: grid; gap: 8px; padding: 4px 0; }
      .line { background: #e5e7eb; border-radius: 6px; animation: sk-pulse 1.4s ease-in-out infinite; }
      .l1 { height: 14px; width: 60%; }
      .l2 { height: 60px; width: 100%; border-radius: 10px; }
    `;
  }
}
registerComponent(PanelSkeleton);

export class DashboardScreen extends SwitchComponent {
  static tag = 'sw-dashboard-screen';

  render() {
    return `
      <div class="dash-title">Dashboard</div>
      <div class="panels">
        <div class="panel">
          <div class="panel-label">Weekly views</div>
          <sw-lazy data="${createProps({ load: ReportChart, when: 'mount', fallback: '<sw-panel-skeleton></sw-panel-skeleton>' })}"></sw-lazy>
        </div>
        <div class="panel">
          <div class="panel-label">Monthly reach</div>
          <sw-lazy data="${createProps({ load: ReportChart, when: 'mount', fallback: '<sw-panel-skeleton></sw-panel-skeleton>' })}"></sw-lazy>
        </div>
        <div class="panel">
          <div class="panel-label">Engagement</div>
          <sw-lazy data="${createProps({ load: ReportChart, when: 'mount', fallback: '<sw-panel-skeleton></sw-panel-skeleton>' })}"></sw-lazy>
        </div>
      </div>
    `;
  }

  styleSheet() {
    return `
      :host { display: block; max-width: 480px; }
      .dash-title { font-weight: 700; font-size: 17px; margin-bottom: 14px; }
      .panels { display: grid; gap: 12px; }
      .panel { background: #f9fafb; border-radius: 14px; padding: 14px 16px; }
      .panel-label { font-size: 12px; font-weight: 650; color: #6b7280; margin-bottom: 10px; text-transform: uppercase; letter-spacing: 0.04em; }
    `;
  }
}
```

Each panel's `load` prop points to the same `lazy()` reference — the module is downloaded once and shared. The skeleton component is a normal `SwitchComponent` and can live in `/components/PanelSkeleton/index.js` in your app.

### What stays automatic

Visited screens stay mounted and hide when you leave, so returning to a page does not rebuild it from scratch. That keep-alive is about showing the page again. It does not by itself skip downloading a screen file that was already imported at startup.

Lists can skip drawing off-screen rows. Turn on virtualized rows for a long [[FlatList|docs/components/flatlist]]. Put `loading="lazy"` on images that start off screen.

**Keep the first route small.** Import the screens the first page needs. Leave screens the user has not opened out of that first download when you can.

**Load an extra package after a click.** An allowlisted package can be imported when the user asks for that feature. See [[Importing packages|docs/external-dependencies]].

### Why not rerender the page when the file arrives

`render()` replaces that component’s HTML. If the reports page called `this.rerender()` after `import()`, every child would mount again — including the note field — and the typed text would disappear.

`<sw-lazy>` avoids that. Only the lazy host redraws. Shared keys still work for data. Use them for the chart’s numbers after it is on screen. Do not use a parent `useShared` just to swap “Loading…” for the chart.

`this.paint(selector, html)` can also replace one region without a full rerender. `<sw-lazy>` is the ready-made version of that idea for module loading.

### Properties

```params-table
{
  "title": "sw-lazy properties",
  "params": [
    { "name": "load", "type": "function | lazy() result", "description": "Loader that returns import(). Prefer lazy(() => import('/path.js')) so two hosts share one download." },
    { "name": "src", "type": "string", "description": "Module URL. Used when load is not set." },
    { "name": "when", "type": "mount | visible | manual", "description": "When to start. Default mount. manual waits for .load()." },
    { "name": "fallback", "type": "string (HTML)", "description": "Shown until the module is ready. Slot children are used when this is empty." },
    { "name": "exportName", "type": "string", "description": "Named export to mount. Default is default export, then the first class with static tag." },
    { "name": "childProps", "type": "createProps string", "description": "Optional data payload written onto the mounted child." },
    { "name": "onLoad", "type": "function", "description": "Runs after the child class is mounted. First argument is the class." },
    { "name": "onError", "type": "function", "description": "Runs if the import or export check fails." }
  ]
}
```

### Methods

```params-table
{
  "title": "lazy loading methods",
  "params": [
    { "name": "lazy(loader)", "type": "function", "description": "Wraps () => import('…') and caches the module. Pass the result as load on sw-lazy." },
    { "name": "sw-lazy.load()", "type": "method", "description": "Starts the import. Safe to call more than once. Used with when: 'manual'." }
  ]
}
```
