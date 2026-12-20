## Tutorial: Reactive Button

This tutorial builds a button that updates when state changes. One pressable keeps a **local** count. The other pressable writes a **shared** total that any component can read. Each click also pulses the button so you can see the press.

### The component

Call `useState(0)` in `render()` for a count that belongs only to this component. Call `useShared('total-clicks', 0)` for a number stored on a shared key. Put the click on `<sw-pressable>` with `createProps({ onClick })`. `Pressable`, `createProps`, `useState`, and `useShared` come from `switch-framework`.

When the user clicks **Count**, only this component’s local number changes. When the user clicks **Shared**, the shared key changes, and every component that called `useShared('total-clicks')` redraws.

```javascript title:components/Counter.js preview:liveview
import { SwitchComponent, Pressable, createProps, useShared, useState } from 'switch-framework';

const pill = (background) => `
  .sw-pressable {
    padding: 14px 28px;
    font-size: 18px;
    border-radius: 12px;
    background: ${background};
    color: #fff;
    font-weight: 700;
  }
`;

export class Counter extends SwitchComponent {
  static tag = 'sw-counter';

  pulse(which) {
    this._pulse = which;
  }

  bump() {
    const which = this._pulse;
    this._pulse = '';
    if (!which) return;
    const host = this.select(`sw-pressable.${which}`);
    const node = host?.shadowRoot?.querySelector('.sw-pressable') || host;
    if (!node) return;
    if (typeof node.animate === 'function') {
      node.animate(
        [{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }],
        { duration: 280, easing: 'ease-out' }
      );
      return;
    }
    node.classList.remove('bump');
    void node.offsetWidth;
    node.classList.add('bump');
  }

  onUpdate() {
    this.bump();
  }

  render() {
    const [total, setTotal] = useShared('total-clicks', 0);
    const [count, setCount] = useState(0);

    return `
      <div class="row">
        <sw-pressable class="count" data="${createProps({
          title: `Count: ${count}`,
          onClick: () => {
            this.pulse('count');
            setCount((n) => n + 1);
          },
          styleSheet: pill('#4f46e5')
        })}"></sw-pressable>
        <sw-pressable class="shared" data="${createProps({
          title: `Shared: ${total}`,
          onClick: () => {
            this.pulse('shared');
            setTotal((t) => t + 1);
          },
          styleSheet: pill('#0f766e')
        })}"></sw-pressable>
      </div>
    `;
  }

  styleSheet() {
    return `<style>
      :host {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        min-height: 120px;
      }
      .row { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; }
    </style>`;
  }
}
```

### Key concepts

- `useState(0)` – Local count. Only this component redraws when it changes.
- `useShared('total-clicks', 0)` – Shared total. The key is created if it is missing. Any other component that calls `useShared('total-clicks')` sees the same number.
- `<sw-pressable>` with `createProps({ onClick })` – The pressable is the button. `onClick` runs on the host. Import `Pressable` and `createProps` from `switch-framework`.
- Pulse – After the click, `onUpdate` scales the pressed button so the tap is visible.

**Try it:** Click **Run** on the code block to open the live preview. Click **Count** — only that label changes, and the button pulses. Click **Shared** — the shared label changes, and that button pulses too.
