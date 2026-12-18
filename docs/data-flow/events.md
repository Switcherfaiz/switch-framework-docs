## Event props

Every class that extends **SwitchComponent** accepts the same host event props. Pass them through `createProps` from a parent or from `functionalities.js`. You do **not** need `this.listener('click')` for a whole-host click, and you do **not** need to declare `onClick()` on the class unless you want extra widget behavior.

Clicks inside shadow **retarget** to the host, so `onClick` on a card or a suggestion fires when the user presses the inner button.

### What runs

1. If the **subclass** implements `onClick` (etc.), that method runs first — stopPropagation, Enter-to-submit, icons.
2. If `createProps({ onClick })` passed a **function**, that runs next (state updates live here).
3. If there is no class method, only the prop runs.
4. If there is no prop, only the class method runs.

Do **not** call `this.getProps().onClick?.(e)` from the class method unless you intend to run it twice. The framework already invokes the prop.

Listeners are attached only when a prop function or a subclass method exists — unused names cost nothing.

`onMount`, `onDestroy`, and `onState` are **lifecycle**, not event props.

### Default on every SwitchComponent

```params-table
{
  "title": "Host event props (all components)",
  "params": [
    { "name": "onClick / onPress", "type": "function", "description": "click on :host (composed from shadow)" },
    { "name": "onDoubleClick", "type": "function", "description": "dblclick" },
    { "name": "onRightClick / onContextMenu", "type": "function", "description": "contextmenu (preventDefault)" },
    { "name": "onLongPress / onLongPressed", "type": "function", "description": "pointer hold ~500ms" },
    { "name": "onFocus / onBlur", "type": "function", "description": "focusin / focusout" },
    { "name": "onChange / onInput", "type": "function", "description": "change / input bubbling to the host" },
    { "name": "onChangeText", "type": "(text, event) => void", "description": "input; first arg is the field string" },
    { "name": "onSubmit", "type": "function", "description": "form submit (preventDefault)" },
    { "name": "onKeyDown", "type": "function", "description": "keydown on :host (Input binds #field instead)" }
  ]
}
```

```javascript title:Parent / functionalities — no class method needed
return \`<tw-save-button data="\${createProps({
  title: 'Save',
  onClick: () => savePinOrPickBoard(this, { pinId, boardStateKey, pinImg, savedKey })
})}"></tw-save-button>\`;
```

```javascript title:Optional class method (widget only)
export class TwSaveButton extends SwButton {
  static tag = 'tw-save-button';
  onClick(e) {
    e?.stopPropagation?.();
  }
}
```

Native inner nodes (`.like-btn`) still use `this.listener('.like-btn', 'click', …)` or a small child component with its own `onClick`. `onState` stays for DOM patching when a key changes (like-count, Saved label) without a full remount.

### Publish extra names

Subclass `static eventProps` overrides the selector/event for a name, or adds media names. Merged subclass → SwitchComponent.

```javascript
static eventProps = {
  onPlay: { event: 'play', selector: '#vid' },
  onKeyDown: { event: 'keydown', selector: '#field' }
};
```

### Component-specific (not on every host)

```params-table
{
  "title": "Button — extra",
  "params": [
    { "name": "Pressable", "type": "class / sw-pressable", "description": "Click wrap + slot; SwButton extends it" },
    { "name": "title / label", "type": "string", "description": "Slot fallback text" },
    { "name": "disabled", "type": "boolean", "description": "Skips event props" },
    { "name": "type", "type": "string", "description": "button | submit | reset" },
    { "name": "renderChild()", "type": "method", "description": "Inner HTML (icons + label)" }
  ]
}
```

```params-table
{
  "title": "Input — extra",
  "params": [
    { "name": "class / tag", "type": "Input / sw-input", "description": "Extend Input; SwInput is an alias" },
    { "name": "value / valueState", "type": "string", "description": "Literal text, or state key for live text" },
    { "name": "placeholder / placeholderState", "type": "string", "description": "Literal or key" },
    { "name": "multiline", "type": "boolean | state key", "description": "Textarea. Also static multiline / multilineState" },
    { "name": "rows / type / disabled", "type": "number | string | boolean", "description": "Same resolve order as FlatList" },
    { "name": "onKeyDown", "type": "function", "description": "Bound on #field, not :host" },
    { "name": "renderChild()", "type": "method", "description": "Chrome beside the field, not the typed value" }
  ]
}
```

```params-table
{
  "title": "FlatList / ScrollView — extra",
  "params": [
    { "name": "data / dataState", "type": "array | state key", "description": "Items; patches in place" },
    { "name": "loading / error / refreshing", "type": "boolean | state key", "description": "Chrome flags" },
    { "name": "onEndReached", "type": "method", "description": "Scroll threshold — not a host click" },
    { "name": "onRefresh", "type": "method", "description": "Pull to refresh" },
    { "name": "onScroll", "type": "method", "description": "Viewport scroll (internal port)" },
    { "name": "renderItem()", "type": "method", "description": "Row HTML" }
  ]
}
```

```params-table
{
  "title": "Modal — extra",
  "params": [
    { "name": "visible / visibleState", "type": "boolean | state key", "description": "Open flag" },
    { "name": "onRequestClose", "type": "method", "description": "Back / Escape / overlay" }
  ]
}
```

Host events still apply on list and modal hosts (`onClick` on the list chrome, etc.). List callbacks like `onEndReached` stay methods because they are not DOM events on `:host`.

See [[Props|docs/data-flow/props]], [[Button|docs/components/button]], [[Input|docs/components/input]], [[FlatList|docs/components/flatlist]].
