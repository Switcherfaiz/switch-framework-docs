## Input

`Input` is a built-in like [[FlatList|docs/components/flatlist]] and [[Pressable|docs/components/button]]. Import `Input` from `switch-framework`. The tag is **`<sw-input>`**. `SwInput` is a compatibility alias of the same class.

```javascript title:Extend Input preview:liveview
import { Input, registerComponent } from 'switch-framework';

export class TwSearchField extends Input {
  static tag = 'tw-search-field';
  static placeholder = 'Search';

  styleSheet() {
    return `
      :host { max-width: 360px; }
    `;
  }
}

registerComponent(TwSearchField);
```

Inner field class is **`.sw-input-field`**. The control is always **text** (`<input>` or `<textarea>`). HTML is not the value.

**`renderChild()`** is optional chrome **beside** the field (prefix icon). It is not `multiline` and not the typed string. Config lives on props / statics.

### Config: props, static, or state keys

Same resolve order as FlatList. Do **not** put `multiline` inside `renderChild`. State is a **key string**, not a function token.

1. `createProps({ multiline: true })` — literal on that instance  
2. `createProps({ multiline: 'comment-multiline' })` — state key (`updateState('comment-multiline', true)`)  
3. `static multilineState = 'comment-multiline'`  
4. `static multiline = true` — class default  

`value` and `placeholder` passed as those names are always **literals**. Bind live text with **`valueState`** / **`placeholderState`**.

```javascript title:Class default — comment field preview:liveview
import { Input, registerComponent } from 'switch-framework';

export class TwCommentField extends Input {
  static tag = 'tw-comment-field';
  static multiline = true;
  static placeholder = 'Write a comment';

  onKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      this.getProps().onSubmit?.(e);
    }
  }

  styleSheet() {
    return `
      :host { max-width: 360px; }
    `;
  }
}

registerComponent(TwCommentField);
```

`useShared('search')` on the parent would rerender this demo on every keystroke and remount `<sw-input>`, so the field loses focus. Keep the text on a shared key, write it with `updateState`, and patch the typed line with `onState`. The input stays mounted.

```javascript title:Instance — search field preview:liveview
import { SwitchComponent, Input, createProps, updateState, onState, ensureState } from 'switch-framework';

ensureState('search', '');

export class SearchDemo extends SwitchComponent {
  static tag = 'sw-search-demo';

  onMount() {
    onState('search', (query) => {
      const line = this.select('#typed');
      if (line) line.textContent = `Typed: ${query ?? ''}`;
    });
  }

  render() {
    return `
      <sw-input data="${createProps({
        placeholder: 'Search',
        valueState: 'search',
        onChangeText: (text) => updateState('search', text),
        onSubmit: () => {},
        styleSheet: ':host { max-width: 360px; }'
      })}"></sw-input>
      <p id="typed">Typed: </p>
    `;
  }

  styleSheet() {
    return `<style>
      :host { display: block; max-width: 360px; }
    </style>`;
  }
}
```

```javascript title:renderChild — chrome only preview:liveview
import { Input, registerComponent } from 'switch-framework';

export class TwIconField extends Input {
  static tag = 'tw-icon-field';
  static placeholder = 'Search';

  renderChild() {
    return '<span class="switch_icon_magnifying_glass"></span>';
  }

  styleSheet() {
    return `
      :host { max-width: 360px; }
    `;
  }
}

registerComponent(TwIconField);
```

Host [[event props|docs/data-flow/events]] apply. Input **overrides** `onKeyDown` / `onChangeText` onto `#field`. A subclass `onKeyDown` (Enter submit) runs before the prop. Do not call `getProps().onKeyDown` from that method unless you want it twice.

### Properties

```params-table
{
  "title": "Input properties and statics",
  "params": [
    { "name": "Input / SwInput / sw-input", "type": "class / tag", "description": "Built-in text field. Extend Input the same way you extend FlatList. SwInput is an alias." },
    { "name": "value", "type": "string", "description": "Literal text in the field. This name is never treated as a state key." },
    { "name": "valueState", "type": "string", "description": "State key for live text. Also static valueState. When the key changes, the field value is patched." },
    { "name": "placeholder", "type": "string", "description": "Literal placeholder. This name is never treated as a state key." },
    { "name": "placeholderState", "type": "string", "description": "State key for the placeholder. Also static placeholderState." },
    { "name": "type", "type": "string", "description": "Native input type when the field is not multiline. Default text. Also static type / typeState." },
    { "name": "multiline", "type": "boolean | state key", "description": "When true, the control is a textarea. Also static multiline / multilineState." },
    { "name": "rows", "type": "number", "description": "Textarea rows. Default 1. Also static rows / rowsState." },
    { "name": "disabled", "type": "boolean | state key", "description": "Disables the field. Also static disabled / disabledState." },
    { "name": "name", "type": "string", "description": "Native field name. Also static name." },
    { "name": "styleSheet", "type": "string", "description": "Extra CSS merged last. The inner control class is .sw-input-field." }
  ]
}
```

### Events

```params-table
{
  "title": "Input events",
  "params": [
    { "name": "onChangeText", "type": "(text, event) => void", "description": "Runs on input. The first argument is the field string. Bound on #field." },
    { "name": "onKeyDown", "type": "function", "description": "Runs on keydown on #field, not on the host. A subclass onKeyDown runs first." },
    { "name": "onChange / onInput", "type": "function", "description": "Host change / input events bubbling from the field." },
    { "name": "onFocus / onBlur", "type": "function", "description": "Runs when focus enters or leaves the host." },
    { "name": "onSubmit", "type": "function", "description": "Runs on form submit. The built-in form always calls preventDefault." },
    { "name": "onClick / onPress", "type": "function", "description": "Host click, same as every SwitchComponent." }
  ]
}
```

### Methods

```params-table
{
  "title": "Input methods",
  "params": [
    { "name": "field()", "type": "method", "description": "Returns the inner #field input or textarea." },
    { "name": "renderChild()", "type": "method", "description": "Optional HTML beside the field, such as a prefix icon. It is not the typed value." },
    { "name": "onKeyDown(event)", "type": "method", "description": "Override for widget keys such as Enter-to-submit. The onKeyDown prop still runs after the method." },
    { "name": "styleSheet()", "type": "method", "description": "Built-in CSS for the form shell and .sw-input-field." },
    { "name": "getProps()", "type": "method", "description": "Reads createProps for that instance, including onChangeText and onSubmit functions." }
  ]
}
```
