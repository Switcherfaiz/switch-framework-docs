## Button and Pressable

**Pressable** (`<sw-pressable>`, class `Pressable`) is the generic press wrap — like React Native `Pressable` and like [[`<sw-link>`|docs/router]]: the **host** gets [[event props|docs/data-flow/events]] (`onClick`, `onLongPress`, …). Inner view is a **`<slot>`**. Light-DOM children project in; if the tag is empty, `renderChild()` is the slot fallback (title / label text).

**SwButton** (`<sw-button>`) **extends Pressable**. It is the filled pill (`.sw-button`). `Button` is an alias of `SwButton`. Using the name `Pressable` does **not** break `SwButton` — keep `sw-button` for pills, `sw-pressable` for custom chrome.

Do not nest another interactive (`<sw-link>`) inside a Pressable that also has `onClick`. Either the wrap handles the press, or the child is the link.

```javascript title:Pressable — slot children
import { Pressable, createProps } from 'switch-framework';

return \`<sw-pressable data="\${createProps({
  ariaLabel: 'Open',
  onClick: () => this.open()
})}">
  <span class="switch_icon_heart"></span>
  <span>Like</span>
</sw-pressable>\`;
```

```javascript title:App widget extending Pressable
import { Pressable, registerComponent } from 'switch-framework';

export class TwActionButton extends Pressable {
  static tag = 'tw-action-button';

  renderChild() {
    const { icon, label } = this.getProps();
    return \`<span class="ic \${icon}"></span><span class="action-label">\${label}</span>\`;
  }
}

registerComponent(TwActionButton);
```

```javascript title:Filled pill
import { SwButton, createProps } from 'switch-framework';

return \`<sw-button data="\${createProps({
  title: 'Save',
  onClick: () => this.save()
})}"></sw-button>\`;
```

Host events: class method first (optional), then the prop. Do not call `getProps().onClick` from the method unless you want it twice.

Style mix (React Native `style={[styles.base, props.style]}`):

1. `Pressable` / `SwButton.styleSheet()` — built-in defaults
2. Subclass `styleSheet()`
3. `createProps({ styleSheet })` — last

```params-table
{
  "title": "Pressable / Button props",
  "params": [
    { "name": "title | label | children", "type": "string", "description": "Slot fallback text when the tag has no light-DOM children" },
    { "name": "ariaLabel", "type": "string", "description": "Host aria-label" },
    { "name": "disabled", "type": "boolean", "description": "Skips event props" },
    { "name": "type", "type": "string", "description": "SwButton inner button type" },
    { "name": "styleSheet", "type": "string", "description": "Extra CSS merged last" },
    { "name": "onClick | onPress | …", "type": "function", "description": "Host events — see Event props" }
  ]
}
```
