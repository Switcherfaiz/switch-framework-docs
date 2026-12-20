## SwitchComponent

All screens and UI components extend **SwitchComponent**. It provides shadow DOM, a render lifecycle, and `useEffect` for reactive updates. No `customElements.define` needed – use `registerComponents([...])` in your layout and the framework auto-registers classes with a static `tag`.

**Built-in components:** [[Button|docs/components/button]] (`Pressable` / `<sw-pressable>` with slot or `children`; subclasses override `render()`; `SwButton` pill) and [[Input|docs/components/input]] (`class Input`, tag `<sw-input>`, `.sw-input-field`) — `import { Pressable, SwButton, Input } from 'switch-framework'`, extend like FlatList. Host [[event props|docs/data-flow/events]] are on every `SwitchComponent`. [[Lazy loading|docs/lazy-loading]] uses `<sw-lazy>` so a late module does not remount the rest of the page. [[FlatList|docs/components/flatlist]] for row lists, [[ScrollView|docs/components/scrollview]] for a viewport that can host masonry or mixed content without remounting on load-more, [[Modal|docs/components/modal]] for overlays. Nest a Modal tag anywhere — the framework lifts it onto the `.popups` layer so it paints on top.

### Writing a component

Override `render()` and optionally `styleSheet()`. Host clicks use `createProps({ onClick })` — see [[Event props|docs/data-flow/events]]. Use `this.listener()` only for inner native nodes. `static { this.useState('key'); }` or `onState` for reactive updates.

```javascript title:Basic component
import { SwitchComponent } from 'switch-framework';

export class MyButton extends SwitchComponent {
  static tag = 'sw-my-button';

  onClick() {
    console.log('Clicked!');
  }

  render() {
    return `<button class="btn">Click me</button>`;
  }

  styleSheet() {
    return `<style>.btn { padding: 8px 16px; border-radius: 8px; }</style>`;
  }
}
```

### Reactivity with createState and useState

Use `createState(identifier, initialValue)` to create shared state. Use `static { this.useState('key'); }` in your component to subscribe to state changes for automatic re-rendering. No manual unsubscribe needed.

```javascript title:Reactive component with useState
import { SwitchComponent, Pressable, createProps, createState, getState, updateState } from 'switch-framework';

createState('my-counter', 0);

export class Counter extends SwitchComponent {
  static tag = 'sw-counter';
  static { this.useState('my-counter'); }

  render() {
    const count = getState('my-counter') ?? 0;
    return `<sw-pressable data="${createProps({
      title: `Count: ${count}`,
      onClick: () => updateState('my-counter', (n) => (n ?? 0) + 1)
    })}"></sw-pressable>`;
  }
}
```

### useEffect for reactive updates

`useEffect(callback, deps)` subscribes to state keys (e.g. `['activeRoute', 'routeParams']`). When any watched key changes, the callback runs. Use it in `onMount()` and store the unsubscriber via `this.addOnDestroy()`.

```javascript title:useEffect example
import { SwitchComponent, useEffect } from 'switch-framework';

export class MyScreen extends SwitchComponent {
  static tag = 'sw-my-screen';

  onMount() {
    const unsub = this.useEffect(() => {
      this.rerender();
    }, ['activeRoute', 'routeParams']);
    this.addOnDestroy(unsub);
  }

  render() {
    return `<div>Content</div>`;
  }
}
```

### Props with createProps and getProps

Pass props to a child component by encoding them into its `data` attribute with `createProps(props)`. The child reads them with `this.getProps()` – the framework handles decoding and caching internally. Values may be JSON-safe data **or functions** (0.3.1). Functions are restored on that custom-element instance; they are not stored in the HTML attribute. For the full guide, see [[Props|docs/data-flow/props]].

```javascript title:Parent passing props
import { SwitchComponent, createState, createProps, getState } from 'switch-framework';

export class SettingsPage extends SwitchComponent {
  static tag = 'sw-settings-page';

  static {
    createState('board-value', 'Home decor');
    createState('board-on-change', null);
  }

  render() {
    const props = createProps({
      label: 'Default board',
      options: [
        { label: 'Home decor', value: 'Home decor' },
        { label: 'Travel', value: 'Travel' }
      ],
      valueState: 'board-value',
      onChangeState: 'board-on-change'
    });

    return \`<sw-dropdown data="\${props}"></sw-dropdown>\`;
  }
}
```

```javascript title:Child reading props
import { SwitchComponent, getState, updateState, useEffect } from 'switch-framework';

export class Dropdown extends SwitchComponent {
  static tag = 'sw-dropdown';

  render() {
    const { label = 'Select', options = [], valueState } = this.getProps();
    const selected = getState(valueState);
    return \`...\`;
  }

  onMount() {
    const { valueState, onChangeState } = this.getProps();
    useEffect(null, [valueState]);

    this.listener('#dropdown', 'change', (e) => {
      updateState(valueState, e.target.value);

      // Resolve the callback at event time so the parent can replace it later
      const onChange = getState(onChangeState);
      if (typeof onChange === 'function') onChange(e.target.value);
    });
  }
}
```

**Function callbacks.** Pass `onClick: () => this.save()` (or a published name such as `onPlay`) in `createProps`. The child instance receives the live function from `getProps()`. Reserved host names: `onClick` / `onPress`, `onChange`, `onChangeText`, `onInput`, `onFocus`, `onBlur`, `onSubmit`, `onRightClick`. Publish extra names with `static eventProps`. Other events stay `this.listener`.

**Callbacks through state keys.** Older pattern: store the function in a state and pass the key. Assign a callback with an updater (the outer arrow is the updater, the inner arrow is the stored callback):

```javascript title:Storing a callback in state
updateState('board-on-change', () => (value) => {
  console.log('Child selected:', value);
});
```

**Props reactivity.** Every `SwitchComponent` observes its `data` attribute – when the parent renders the child with different props, the child re-renders automatically. The framework never removes or modifies the attribute, so the DOM always shows the props each instance received.

**Rules for reusable components:**

- Props may include functions; they land on that instance via `getProps()`
- Publish event names with `static eventProps`, or use reserved `onClick` / `onChangeText`
- State-key callbacks remain valid for older children
- Give each component instance uniquely namespaced state keys (e.g. `billing-country`, `shipping-country`)
- Document every accepted prop and its state contract so others can reuse your component

### Registering components

Components self-register at the bottom of their own file with `registerComponent(Cls)` – it needs a `static tag` and safely skips tags that are already defined. Screens that use a component just import its file, so layouts never need long registration lists. `registerComponents([...])` still works for registering several classes at once.

```javascript title:Self-registering component
import { SwitchComponent, registerComponent } from 'switch-framework';

export class MyBadge extends SwitchComponent {
  static tag = 'sw-my-badge';
  render() { return \`<span>New</span>\`; }
}

registerComponent(MyBadge);
```

### Not Found Screen

If the framework finds a `+not-found.js` file, it expects a component with `path: '/+not-found'`. That screen is used instead of the framework's default not-found. The router auto-detects it by path – add it to `stackScreens` in your layout.

```javascript title:+not-found.js
import { SwitchComponent } from 'switch-framework';
import { navigate, goBack, getActivePath } from 'switch-framework-router';

export default class extends SwitchComponent {
  static screenName = '+not-found';
  static path = '/+not-found';
  static title = 'Not Found';
  static tag = 'sw-not-found-screen';

  onMount() {
    this.listener('#home', 'click', () => navigate('index'));
    this.listener('#back', 'click', () => goBack());
  }

  render() {
    const path = getActivePath();
    return `<div><button id="home">Go to Home</button><button id="back">Go Back</button><p>${path}</p></div>`;
  }
}
```

**Key points:**

- Use `export default class` – the framework detects not-found by `path: '/+not-found'`
- Import `navigate` and `goBack` from the framework
- Use `getActivePath()` from `switch-framework/router` to show the attempted route
- Use `this.listener()` for delegated event handling
- Add the screen to `stackScreens` in your layout

### Static properties

- `static tag` – Custom element tag (e.g. `'sw-my-component'`)
- `static screenName` – Route identifier for screens (e.g. `'home'`)
- `static path` – URL path for screens (e.g. `'/home'`)
- `static title` – Display title for screens
- `static { this.useState('key'); }` – Subscribe to state for auto re-render

Layout (`stack` vs `tabs`) is inferred from where you register the screen — `stackScreens` or `TabLayout.screens`. Optionally set `static layout`; it must match that registration.

### Methods

- `render()` – Return HTML string. Called automatically when subscribed state changes.
- `styleSheet()` – Return CSS string for component styles.
- `onMount()` – Called when element is connected. Use for setup and listeners.
- `onDestroy()` – Called when element is disconnected. Use for cleanup.
- `this.listener(selector, event, handler)` – Delegated event listener. Safe to call in onMount.
- `this.useEffect(callback, deps)` – Subscribe to state keys. Returns unsubscriber.
- `this.addOnDestroy(fn)` – Register cleanup function called on destroy.
- `this.rerender()` – Manually trigger re-render.
- `this.select(selector)` – Query element in shadow DOM.
- `this.selectAll(selector)` – Query all elements in shadow DOM.
