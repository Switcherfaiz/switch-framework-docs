## Props

Props are how a parent passes data to a child component in Switch Framework. The parent encodes a JSON-safe object with `createProps()` and places it in the child's `data` attribute; the child reads it back with `this.getProps()`. The framework handles all encoding, decoding, and caching – you never touch `getAttribute()` or the Base64 payload yourself.

### createProps

`createProps(props)` encodes a props object for a component's `data` attribute. It is imported from `switch-framework` and returns an encoded string you place in one attribute.

```javascript title:createProps
import { createProps } from 'switch-framework';

const props = createProps({
  label: 'Country',
  options: [
    { label: 'Rwanda', value: 'Rwanda' },
    { label: 'Kenya', value: 'Kenya' }
  ],
  valueState: 'country-value'
});

// place it in the child's data attribute
return \`<sw-dropdown data="\${props}"></sw-dropdown>\`;
```

JSON-safe values (strings, numbers, booleans, arrays, plain objects, state-key strings) go in the `data` attribute as before. **Functions are allowed in 0.3.1.** They cannot live in HTML, so `createProps` stores them in a same-tab bag and writes a short token into the payload. The child instance restores them in `getProps()`. Three `<sw-button>` tags with three different `onClick` arrows are three instances — each keeps its own function.

```javascript title:Function props (same API)
return \`<sw-button data="\${createProps({
  title: 'Save',
  onClick: () => this.save()
})}"></sw-button>\`;
```

Use an arrow when you need the **parent’s** `this`. The function surviving `createProps` and the arrow capturing `this` are different issues.

State-key callbacks (`onChangeState` + `getState`) still work for older components and for anything that must survive a full SSR HTML dump (tokens are same-tab only).

```params-table
{
  "title": "createProps rules",
  "params": [
    { "name": "plain values", "type": "string | number | boolean", "description": "Encoded as-is and returned by getProps unchanged" },
    { "name": "arrays / objects", "type": "JSON-safe", "description": "Nested structures work as long as every value is JSON-safe" },
    { "name": "state keys", "type": "string", "description": "Names of parent-created states – for shared values, actions, and the older callback-key pattern" },
    { "name": "functions", "type": "function", "description": "Peeled into a same-tab token bag; getProps() on that instance returns the live function. Prefer this over onClickState for in-session SPA callbacks." }
  ]
}
```

### getProps

Inside any `SwitchComponent`, call `this.getProps()` to read the decoded props. It returns `{}` when this instance never received props or the payload is malformed.

The parent still writes `data="${createProps(...)}"`. After the first paint the framework copies that payload onto the instance and **removes the attribute**, so Inspect stays clean. `getProps()` reads the instance copy. Stripping does not remount the component.

```javascript title:Reading props in the child
import { SwitchComponent, getState } from 'switch-framework';

export class Dropdown extends SwitchComponent {
  static tag = 'sw-dropdown';

  render() {
    const { label = 'Select', options = [], valueState } = this.getProps();
    const selected = getState(valueState);
    return \`<p>\${label}: \${selected}</p>\`;
  }
}
```

> [!IMPORTANT]
> `getProps()` is an instance method – it cannot be used in a static block, because the element and its props do not exist at class-definition time.

### Props reactivity

Every `SwitchComponent` observes `data`. The first `data` value is ingested and stripped after paint (one render). A **new** `data` value after mount updates the instance copy, re-renders, then strips again. Use `this.getProps()`, not `getAttribute('data')`.

### Function callbacks (preferred)

The child does not have to declare `onClick`. [[Event props|docs/data-flow/events]] are on **every** `SwitchComponent`. Pass `createProps({ onClick: () => save() })` from `functionalities.js`. If the class also implements `onClick`, the method runs first, then the prop. Do not forward the prop from the method unless you want it twice. Inner native nodes still use `this.listener`.

`renderChild()` on **Button** is inner HTML. On **Input** it is optional chrome beside the field — the typed value is always text. Widget flags (`multiline`, `disabled`) are props or `static multiline = true` / `static multilineState = 'key'`, same as FlatList. **State is a key string** (`valueState: 'search'`). Function tokens are only for callbacks that cannot live in JSON.

Reusable widgets **publish** extra names with `static eventProps` (selector + DOM event). Media events such as `play` do not bubble — bind them on `#vid`, not the shadow root. Put **widget** work in the class `onPlay()` method (it runs first); the parent’s `onPlay` prop runs after. The parent should not rebuild player chrome.

```javascript title:Publishing events on a video player
export class TwVideoPlayer extends SwitchComponent {
  static tag = 'tw-video-player';
  static eventProps = {
    onPlay: { event: 'play', selector: '#vid' },
    onSeek: { event: 'seeking', selector: '#vid' },
    onLoadedData: { event: 'loadeddata', selector: '#vid' }
  };
}
```

```javascript title:Parent passing onPlay
createProps({ src, onPlay: () => this.onVideoPlay() })
```

`play()` / `pause()` on the element stay imperative. `onPlay` is the callback the other way.

Built-ins: [[Button|docs/components/button]] and [[Input|docs/components/input]].

### Callbacks through state keys

Older pattern: the parent stores the callback in a state and passes the key. The child resolves it with `getState(key)` at event time so the parent can replace the callback later. Keep this for library code that has not switched to function props.

```javascript title:Parent – state, callback, and props
import { SwitchComponent, createState, updateState, createProps } from 'switch-framework';

export class SettingsPage extends SwitchComponent {
  static tag = 'sw-settings-page';

  static {
    createState('board-value', 'Home decor');
    createState('board-on-change', null);
  }

  onMount() {
    // Outer arrow = updater, inner arrow = the stored callback
    updateState('board-on-change', () => (value) => {
      console.log('Child selected:', value);
    });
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

```javascript title:Child – resolving the callback at event time
import { SwitchComponent, getState, updateState, useEffect } from 'switch-framework';

export class Dropdown extends SwitchComponent {
  static tag = 'sw-dropdown';

  onMount() {
    const { valueState, onChangeState } = this.getProps();

    // re-render when the parent-owned value changes
    useEffect(null, [valueState]);

    this.listener('#dropdown', 'change', (e) => {
      updateState(valueState, e.target.value);

      const onChange = getState(onChangeState);
      if (typeof onChange === 'function') onChange(e.target.value);
    });
  }
}
```

### State-key prop categories

Reusable library components typically accept a few kinds of state-key props. The parent picks the actual state names, which keeps the component reusable across the whole app:

- `valueState` – parent-owned data the child reads or edits
- `changeState` – a state where the child publishes change payloads
- `actionState` – a counter state the parent increments to command the child (e.g. focus)
- `onChangeState` – a state holding a callback the child resolves and calls

### Rules for reusable components

- Props carry JSON-safe values, optional functions, and state-key strings
- Host events are on every SwitchComponent — see [[Event props|docs/data-flow/events]]. Extra names: `static eventProps`. `onMount` is not an event prop.
- A class `onClick` is optional widget work; the framework already calls the prop after it.
- Give each instance uniquely namespaced state keys when you still use the key pattern
- Document every accepted prop (including published events) so others can reuse your component

See [[Component Setup|docs/components]] for writing components and [[State Management|docs/state]] for the state APIs used by props.
