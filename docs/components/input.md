## Input

`Input` is a built-in like [[FlatList|docs/components/flatlist]] and [[Pressable|docs/components/button]]. Import `Input` from `switch-framework`. The tag is **`<sw-input>`**. `SwInput` is a compatibility alias of the same class.

```javascript
import { Input, registerComponent } from 'switch-framework';

export class TwSearchField extends Input {
  static tag = 'tw-search-field';
}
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

```javascript title:Class default — comment field
import { Input, registerComponent } from 'switch-framework';

export class TwCommentField extends Input {
  static tag = 'tw-comment-field';
  static multiline = true;

  onKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      this.getProps().onSubmit?.(e);
    }
  }
}

registerComponent(TwCommentField);
```

```javascript title:Instance — search field
createProps({
  placeholder: 'Search',
  valueState: 'search',
  onChangeText: (text) => updateState('search', text),
  onSubmit: () => this.runSearch()
})
```

```javascript title:renderChild — chrome only
renderChild() {
  return '<span class="switch_icon_magnifying_glass"></span>';
}
```

Host [[event props|docs/data-flow/events]] apply. Input **overrides** `onKeyDown` / `onChangeText` onto `#field`. A subclass `onKeyDown` (Enter submit) runs before the prop. Do not call `getProps().onKeyDown` from that method unless you want it twice.

```params-table
{
  "title": "Input props / statics",
  "params": [
    { "name": "class / tag", "type": "Input / sw-input", "description": "Extend Input; SwInput is an alias" },
    { "name": "value", "type": "string", "description": "Literal text in the field" },
    { "name": "valueState", "type": "string", "description": "State key for the text" },
    { "name": "placeholder / placeholderState", "type": "string", "description": "Literal, or key via placeholderState" },
    { "name": "type", "type": "string", "description": "Native input type when not multiline" },
    { "name": "multiline", "type": "boolean | state key", "description": "Textarea. Also static multiline / multilineState" },
    { "name": "rows", "type": "number", "description": "Textarea rows" },
    { "name": "disabled", "type": "boolean | state key", "description": "Disables the field" },
    { "name": "styleSheet", "type": "string", "description": "Extra CSS merged last" },
    { "name": "onChangeText", "type": "(text: string, event) => void", "description": "First arg is the string; bound on the field" },
    { "name": "onChange / onInput / onFocus / onBlur / onSubmit", "type": "function", "description": "Host events" },
    { "name": "onKeyDown", "type": "function", "description": "keydown on #field" },
    { "name": "renderChild()", "type": "method", "description": "Chrome beside the field" }
  ]
}
```
