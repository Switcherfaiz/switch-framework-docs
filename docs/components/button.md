## Button and Pressable

**Pressable** (`<sw-pressable>`, class `Pressable`) is the generic press wrap — like React Native `Pressable` and like [[`<sw-link>`|docs/router]]. The **host** gets [[event props|docs/data-flow/events]] (`onClick`, `onLongPress`, …).

Put content in either place:

- Write HTML **between** the tags. That light-DOM content is the slot child.
- Or pass `children` (HTML), `title`, or `label` on `createProps`.

**SwButton** (`<sw-button>`) **extends Pressable**. It is the filled pill (`.sw-button`). `Button` is an alias of `SwButton`. Keep `sw-button` for pills, `sw-pressable` for custom chrome.

A class that **extends** `Pressable` paints with **`render()`**, the same as any other SwitchComponent. Override listener methods such as `onClick` or `onLongPress` on the class when the widget needs its own press behavior.

Do not nest another interactive (`<sw-link>`) inside a Pressable that also has `onClick`. Either the wrap handles the press, or the child is the link.

```javascript title:Pressable — slot children preview:liveview
import { SwitchComponent, Pressable, createProps, useState } from 'switch-framework';

export class LikeDemo extends SwitchComponent {
  static tag = 'sw-like-demo';

  render() {
    const [liked, setLiked] = useState(false);
    return `
      <sw-pressable data="${createProps({
        ariaLabel: 'Like',
        onClick: () => setLiked((v) => !v),
        styleSheet: `
          .sw-pressable {
            gap: 8px;
            padding: 10px 16px;
            border-radius: 999px;
            background: #111;
            color: #fff;
            font-weight: 650;
          }
        `
      })}">
        <span class="switch_icon_heart"></span>
        <span>${liked ? 'Liked' : 'Like'}</span>
      </sw-pressable>
    `;
  }

  styleSheet() {
    return `
      @import url('/switch-framework-icons/style.css');
      sw-pressable { color: #fff; }
    `;
  }
}
```

```javascript title:Pressable — children prop preview:liveview
import { SwitchComponent, Pressable, createProps } from 'switch-framework';

export class ChildPropDemo extends SwitchComponent {
  static tag = 'sw-child-prop-demo';

  render() {
    return `
      <sw-pressable data="${createProps({
        ariaLabel: 'Save',
        children: '<span class="switch_icon_bookmark"></span><span>Save</span>',
        onClick: () => {},
        styleSheet: `
          .sw-pressable {
            gap: 8px;
            padding: 10px 16px;
            border-radius: 12px;
            background: #e60023;
            color: #fff;
            font-weight: 700;
          }
        `
      })}"></sw-pressable>
    `;
  }

  styleSheet() {
    return `@import url('/switch-framework-icons/style.css');`;
  }
}
```

```javascript title:App widget extending Pressable preview:liveview
import { SwitchComponent, Pressable, createProps, registerComponent } from 'switch-framework';

class TwActionButton extends Pressable {
  static tag = 'tw-action-button';

  onClick(e) {
    e?.stopPropagation?.();
  }

  render() {
    const { icon = 'heart', label = 'Save' } = this.getProps() || {};
    return `
      <div class="sw-pressable">
        <span class="switch_icon_${icon}"></span>
        <span>${label}</span>
      </div>
    `;
  }

  styleSheet() {
    return `
      @import url('/switch-framework-icons/style.css');
      .sw-pressable {
        gap: 8px;
        padding: 10px 16px;
        border-radius: 12px;
        background: #e60023;
        color: #fff;
        font-weight: 700;
      }
    `;
  }
}

registerComponent(TwActionButton);

export class ActionDemo extends SwitchComponent {
  static tag = 'sw-action-demo';

  render() {
    return `<tw-action-button data="${createProps({
      icon: 'bookmark',
      label: 'Save',
      onClick: () => {}
    })}"></tw-action-button>`;
  }
}
```

```javascript title:Filled pill preview:liveview
import { SwitchComponent, SwButton, createProps, useState } from 'switch-framework';

export class SaveDemo extends SwitchComponent {
  static tag = 'sw-save-demo';

  render() {
    const [saved, setSaved] = useState(false);
    return `<sw-button data="${createProps({
      title: saved ? 'Saved' : 'Save',
      onClick: () => setSaved(true)
    })}"></sw-button>`;
  }
}
```

Host events: class method first (optional), then the prop. Do not call `getProps().onClick` from the method unless you want it twice.

Style mix (React Native `style={[styles.base, props.style]}`):

1. `Pressable` / `SwButton.styleSheet()` — built-in defaults
2. Subclass `styleSheet()`
3. `createProps({ styleSheet })` — last

### Properties

```params-table
{
  "title": "Pressable and SwButton properties",
  "params": [
    { "name": "Pressable / sw-pressable", "type": "class / tag", "description": "Generic press wrap. Import Pressable from switch-framework. Content comes from slot children, the children prop, or title / label." },
    { "name": "SwButton / Button / sw-button", "type": "class / tag", "description": "Filled pill that extends Pressable. Button is an alias of SwButton." },
    { "name": "children", "type": "string (HTML)", "description": "Fallback HTML when the tag has no light-DOM children. Same HTML rules as render()." },
    { "name": "title", "type": "string", "description": "Fallback text when the tag is empty and children is not set. Also used as aria-label when ariaLabel is missing." },
    { "name": "label", "type": "string", "description": "Same fallback as title when title is not set." },
    { "name": "ariaLabel", "type": "string", "description": "Accessible name written to the host aria-label." },
    { "name": "disabled", "type": "boolean", "description": "Blocks event props, removes keyboard focus, and lowers opacity. SwButton also sets the inner button disabled." },
    { "name": "type", "type": "button | submit | reset", "description": "SwButton only. Inner button type. Anything else becomes button." },
    { "name": "styleSheet", "type": "string", "description": "Extra CSS merged last, after the built-in sheet and any subclass sheet." }
  ]
}
```

### Events

```params-table
{
  "title": "Pressable and SwButton events",
  "params": [
    { "name": "onClick / onPress", "type": "function", "description": "Runs when the host is clicked. Shadow clicks retarget to the host." },
    { "name": "onDoubleClick", "type": "function", "description": "Runs on double-click." },
    { "name": "onRightClick / onContextMenu", "type": "function", "description": "Runs on context menu and calls preventDefault." },
    { "name": "onLongPress / onLongPressed", "type": "function", "description": "Runs after the pointer is held about 500ms." },
    { "name": "onPressIn / onPressOut", "type": "function", "description": "Runs on pointerdown / pointerup on the host." },
    { "name": "onHoverIn / onHoverOut", "type": "function", "description": "Runs on pointerenter / pointerleave on the host." },
    { "name": "onFocus / onBlur", "type": "function", "description": "Runs when focus enters or leaves the host." },
    { "name": "onKeyDown", "type": "function", "description": "Runs on keydown. Pressable already maps Enter and Space to a click." },
    { "name": "disabled", "type": "boolean", "description": "When true, none of these event props run." }
  ]
}
```

### Methods

```params-table
{
  "title": "Pressable and SwButton methods",
  "params": [
    { "name": "render()", "type": "method", "description": "Paints the host. Pressable wraps a slot in .sw-pressable. A subclass overrides render() to draw icon + label chrome." },
    { "name": "onClick / onPress / onLongPress / …", "type": "method", "description": "Empty listener hooks on Pressable. Override the ones the widget needs. The matching createProps function still runs after the method." },
    { "name": "onKeyDown(event)", "type": "method", "description": "Pressable turns Enter and Space into this.click(). A subclass method runs before the onKeyDown prop." },
    { "name": "styleSheet()", "type": "method", "description": "Built-in CSS. Pressable styles .sw-pressable. SwButton styles .sw-button. A subclass can add rules; the framework already merges the parent sheet." },
    { "name": "getProps()", "type": "method", "description": "Reads the object passed through createProps on that instance, including function props such as onClick." }
  ]
}
```
