/**
 * patches/web_optimizations/gpu.js - Isolate layout for lists and avoid
 * unnecessary GPU layer promotion that can exhaust WebView tile memory.
 */
function installGpu(doc) {
  try {
    if (!doc.querySelector('style[data-agy="gpu-acceleration"]')) {
      var gpu = doc.createElement('style');
      gpu.setAttribute('data-agy', 'gpu-acceleration');
      // Avoid forcing transform: translateZ(0) on main/scroll containers:
      // Chromium already composites overflow scrollers, and extra forced
      // layers bloat tile memory on Android 10 (API 29). Never promote
      // inline <code>/<pre>: per-element layers explode on Mali and saturate RenderThread.
      var css =
        'main, [data-testid="chat-container"], .scrollable {' +
        ' -webkit-overflow-scrolling: touch; }' +
        '[role="listitem"], .message-row, .artifact-viewer {' +
        ' contain: layout style; }' +
        '*{ -webkit-tap-highlight-color: transparent; }';

      // Android 10 (API 29) WebView has tighter Chromium tile/RenderSurface budgets:
      // drop backdrop-filter, mask-image, and will-change promotions so
      // cc/tiles/tile_manager.cc does not exceed tile memory limits and drop frames.
      var isApi29 = false;
      try {
        isApi29 = (typeof window !== 'undefined' && window.__AG_SDK_INT__ === 29)
          || (typeof navigator !== 'undefined' && /Android 10\b/.test(navigator.userAgent || ''));
      } catch (e2) {}
      if (isApi29) {
        css +=
          ' *, *::before, *::after {' +
          ' -webkit-backdrop-filter: none !important;' +
          ' backdrop-filter: none !important;' +
          ' -webkit-mask-image: none !important;' +
          ' mask-image: none !important;' +
          ' will-change: auto !important; }' +
          ' body[data-agy-theme] .surface-glass,' +
          ' body[data-agy-theme] .agy-fastpick.surface-glass,' +
          ' body[data-agy-theme] .quick-input-widget.surface-glass,' +
          ' body[data-agy-theme] .surface-composer > .surface-composer-card {' +
          ' background: var(--card) !important; }' +
          ' [data-testid="conversation-view"] > .flex-grow {' +
          ' display: flex !important; flex-direction: column !important; }' +
          ' [data-autoscroll-overlay-host] {' +
          ' display: flex !important; flex-direction: column !important;' +
          ' flex: 1 1 0% !important; min-height: 0 !important; }' +
          ' [data-testid="autoscroll-viewport"] {' +
          ' container-type: normal !important; }';
      }

      gpu.textContent = css;
      (doc.head || doc.documentElement).appendChild(gpu);
    }
  } catch (e) {}
}
