/** Shared live-preview shell used by preview.html and CodeBlock run/preview. */

export const LIVE_PREVIEW_STYLESHEETS = [
  '/assets/styles/styles.css',
  '/assets/icons/style.css',
  '/switch-framework-icons/style.css',
];

export const LIVE_PREVIEW_IMPORT_MAP = {
  imports: {
    'switch-framework': '/switch-framework/index.js',
    'switch-framework/': '/switch-framework/',
    'switch-framework/router': '/switch-framework-router/index.js',
    'switch-framework-router': '/switch-framework-router/index.js',
    'switch-framework-router/': '/switch-framework-router/',
    'switch-framework-icons': '/switch-framework-icons/index.js',
    'switch-framework-icons/': '/switch-framework-icons/',
  },
};

export function buildComponentPreviewUrl(code) {
  const encodedCode = btoa(encodeURIComponent(String(code ?? '')));
  const base = window.location.origin;
  const runId = Date.now();
  return `${base}/preview.html?run=${runId}#${encodedCode}`;
}

export function buildLivePreviewHeadHtml() {
  const links = LIVE_PREVIEW_STYLESHEETS
    .map((href) => `<link rel="stylesheet" href="${href}">`)
    .join('\n  ');
  const importMap = JSON.stringify(LIVE_PREVIEW_IMPORT_MAP, null, 2);
  return `${links}
  <script type="importmap">
  ${importMap}
  </script>`;
}

export async function loadGlobalIconSheetForPreview() {
  const { setGlobalComponentSheet } = await import('switch-framework');
  const chunks = [];
  try {
    const res = await fetch('/assets/icons/style.css');
    if (res.ok) {
      let css = await res.text();
      css = css.replace(/url\((['"]?)fonts\//g, 'url($1/assets/icons/fonts/');
      chunks.push(css);
    }
  } catch (_) {}
  try {
    const res = await fetch('/switch-framework-icons/style.css');
    if (res.ok) {
      let css = await res.text();
      css = css.replace(/url\((['"]?)fonts\//g, 'url($1/switch-framework-icons/fonts/');
      chunks.push(css);
    }
  } catch (_) {}
  if (chunks.length) await setGlobalComponentSheet(chunks);
}

function postPreviewError(err, title = 'Preview failed') {
  const message = err?.message || String(err || 'Preview failed');
  try {
    window.parent?.postMessage?.({
      type: 'live-preview-error',
      title,
      message,
      stack: err?.stack || '',
      file: 'preview.html'
    }, '*');
  } catch (_) {}
}

async function reportPreviewError(err, title = 'Preview failed') {
  postPreviewError(err, title);
  try {
    const { reportError } = await import('switch-framework');
    reportError(err, { title, file: 'preview.html' });
  } catch (_) {}
}

function missingCustomTags(root) {
  if (!root) return [];
  const missing = [];
  const walk = (node) => {
    if (!node) return;
    const list = node.querySelectorAll ? node.querySelectorAll('*') : [];
    list.forEach((el) => {
      const tag = el.tagName.toLowerCase();
      if (tag.includes('-') && !customElements.get(tag) && !missing.includes(tag)) missing.push(tag);
      if (el.shadowRoot) walk(el.shadowRoot);
    });
  };
  walk(root);
  return missing;
}

export function bindPreviewErrorBridge() {
  if (typeof window === 'undefined' || window.__swPreviewErrorBridge) return;
  window.__swPreviewErrorBridge = true;
  window.addEventListener('message', async (event) => {
    if (event?.data?.type !== 'live-preview-error') return;
    try {
      const { reportError } = await import('switch-framework');
      const err = new Error(event.data.message || 'Preview failed');
      if (event.data.stack) err.stack = event.data.stack;
      reportError(err, {
        title: event.data.title || 'Preview failed',
        file: event.data.file || 'preview.html'
      });
    } catch (_) {}
  });
}

if (typeof window !== 'undefined') bindPreviewErrorBridge();

export async function mountPreviewComponent(code, rootEl) {
  const root = rootEl || document.getElementById('preview-root');
  if (!code) {
    const err = new Error('No code provided');
    if (root) root.innerHTML = `<div class="preview-error">${err.message}</div>`;
    await reportPreviewError(err);
    return;
  }

  try {
    const { registerFramework, installOverlay } = await import('switch-framework');
    installOverlay();
    registerFramework();
    try {
      await import('switch-framework-icons');
    } catch (_) {}

    // Serve the example as a real HTTP module. Blob URLs cannot import('/path.js'),
    // which broke lazy-load demos that call import() from the preview.
    const stored = await fetch('/preview-store', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code })
    });
    if (!stored.ok) throw new Error('Could not start the live preview module');
    const { id } = await stored.json();
    const mod = await import(`/preview-store/${id}.js`);

    const Export = mod.default || Object.values(mod).find((v) => typeof v === 'function' && v?.tag);

    if (Export?.tag) {
      if (!customElements.get(Export.tag)) customElements.define(Export.tag, Export);
      if (root) root.innerHTML = `<${Export.tag}></${Export.tag}>`;
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const missing = missingCustomTags(root);
      if (missing.length) {
        const err = new Error(`These tags are not registered: ${missing.map((t) => `<${t}>`).join(', ')}. Import the class from switch-framework and call registerFramework(), or give the class a static tag.`);
        if (root) root.insertAdjacentHTML('beforeend', `<div class="preview-error">${err.message}</div>`);
        await reportPreviewError(err, 'Register failed');
      }
    } else if (root) {
      const err = new Error('No component found. Export a class with a static tag that extends SwitchComponent, Pressable, Input, FlatList, ScrollView, or Modal.');
      root.innerHTML = `<div class="preview-error">${err.message}</div>`;
      await reportPreviewError(err);
    }
  } catch (err) {
    if (root) root.innerHTML = `<div class="preview-error">${err.message}</div>`;
    await reportPreviewError(err);
  }
}

export function readPreviewCodeFromHash() {
  const hash = window.location.hash.slice(1);
  if (!hash) return '';
  try {
    return decodeURIComponent(atob(hash));
  } catch (_) {
    return '';
  }
}
