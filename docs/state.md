## State Management (SwitchStateManager)

Need to share data between components that live in totally different parts of your app? Say hello to **SwitchStateManager** – a lightweight, event-driven state system. Create a state once, subscribe from anywhere, update from anywhere. No prop drilling, no context providers. Just good ol' reactive state that works.

> [!NOTE]
> Create keys once at boot with `createState` in `app/_layout.js` `init()`. Screens then subscribe with `static { this.useState('key'); }` or `useShared` / `onState`. See [[Hooks|docs/hooks]] for the full cheat sheet.

### The Big Idea

You give each state a unique **identifier** (a string like `'patient-list'` or `'cart-items'`). One component creates it and gets a setter. Other components – anywhere in the tree – can subscribe and get updates. When someone calls `updateState`, every subscriber gets notified.

### Create a state

Call `createState(identifier, initialValue)` once – typically in your layout `init` or a root component. It returns `[getValue, setValue]`. The identifier must be unique.

```javascript title:app/_layout.js – create state at app boot
import { createState } from 'switch-framework';

static async init({ globalStates, renderSplashscreen }) {
  createState('patient-list', []);
  createState('docs-helpful-count', 0);
}
```

### What is static state?

**Static state** means you declare `static { this.useState('counter'); }` at class level. The framework subscribes your component to that state key. When any component calls `updateState('counter', ...)`, your component automatically re-renders.

### useState in static (full re-render)

When your component uses state and should fully re-render when it changes, call `this.useState('counter')` inside `static {}`. Only the state key – no callback. Use `getState('counter')` in `render()` and your methods.

```javascript title:Component with useState in static – full re-render
import { SwitchComponent, Pressable, createProps, getState, updateState } from 'switch-framework';

export class Counter extends SwitchComponent {
  static tag = 'sw-counter';
  static { this.useState('counter'); }

  render() {
    const count = getState('counter') ?? 0;
    return `<sw-pressable data="${createProps({
      title: `Count: ${count}`,
      onClick: () => updateState('counter', (n) => (n ?? 0) + 1)
    })}"></sw-pressable>`;
  }
}
```

### useState in normal areas (callback required)

When you need custom logic on state change (e.g. fine-grained DOM updates), call `useState(identifier, callback)` from `onMount`. Callback is required. Subscriptions are auto-cleaned when the component is destroyed.

```javascript title:useState with callback – fine-grained updates
import { SwitchComponent, useState, updateState } from 'switch-framework';

export class PatientList extends SwitchComponent {
  static tag = 'sw-patient-list';

  onMount() {
    useState('patient-list', (newPatients) => {
      const el = this.shadowRoot?.querySelector('#patient-count');
      if (el) el.textContent = `Patients: ${(newPatients || []).length}`;
    });
  }

  render() {
    return `<span id="patient-count">0</span> <button id="add">Add</button>`;
  }
}
```

### useEffect

Call `useEffect` from `effects()` — not from `onMount()`, and not to remount. You can register several effects. Each one runs after mount and again when a listed state key changes. Use it for I/O (fetch, sync a route into state). Do not call `this.rerender()` or `_renderToShadow()` inside the callback. Update state, then let `onState` or `useShared` follow it.

- `useEffect(fn, [])` — once after mount, cleanup on destroy.
- `useEffect(fn, ['routeParams'])` — mount, then whenever that key changes.
- Several `useEffect` calls in one `effects()` are fine — each has its own deps and cleanup.

```javascript title:effects() — multiple useEffect, no remount
import { SwitchComponent, useEffect, updateState, getState } from 'switch-framework';
import { useParams, useScreenFocus } from 'switch-framework-router';

export class HomeScreen extends SwitchComponent {
  static tag = 'sw-home-screen';

  effects() {
    useEffect(() => {
      loadHomeTags();
    }, []);

    useEffect(() => {
      const key = useParams()?.id || 'All';
      if (getState('home-category') !== key) updateState('home-category', key);
    }, ['routeParams']);

    useScreenFocus(() => {
      if (!(getState('home-pins') || []).length) fetchHomePins({ page: 1 });
    });
  }

  render() {
    return `<tw-home-filters></tw-home-filters><tw-home-pins></tw-home-pins>`;
  }
}
```

### getState in methods and styleSheet

You can call `getState('key')` anywhere – in `render()`, in `styleSheet()`, or in any method. Use it for conditional rendering and conditional styles. No need to pass state as props.

### Lifecycle: onMount and onDestroy

**onMount** runs after each render – initial mount and every rerender. **onDestroy** runs once when the component is removed. Use `this.addOnDestroy(fn)` to register cleanup.

### Update from anywhere (updateState)

`updateState(identifier, newValueOrUpdater)` updates any state by its identifier. Pass a value or an updater function `(old) => new`.

```javascript title:Update state from any component
import { updateState } from 'switch-framework';

updateState('patient-list', (list) => [...list, newPatient]);
updateState('docs-helpful-count', (n) => n + 1);
```

### API summary

- `render()` – override to return HTML.
- `createState(identifier, initialValue)` – create a new state. Throws if identifier already exists.
- `static { this.useState('counter'); }` – subscribe for full re-render.
- `useState(identifier, callback)` – subscribe with callback(s). Auto-unsubscribes on destroy.
- `effects()` – register one or more `useEffect` / `useScreenFocus` calls. I/O only.
- `useEffect(fn, deps)` – call from `effects()`, not `onMount()`. Does not remount.
- `useScreenFocus(fn)` – effect that runs only while this screen is active.
- `onState(key, fn)` – patch the DOM when a key changes. Call from `onMount()`.
- `updateState(identifier, valueOrUpdater)` – update any state by identifier.
- `getState(identifier)` – read current value without subscribing.

**Internal (do not use):** `_runRenderAndMount`. Use `onMount` / `onDestroy` instead of deprecated `connected` / `disconnected`.
