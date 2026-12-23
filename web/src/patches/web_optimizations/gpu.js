/**
 * patches/web_optimizations/gpu.js - Conserve Chromium cc::TileManager GPU
 * tile budget on Android WebView (avoid forced translateZ(0), multi-pass
 * backdrop-filter FBOs, and per-row mask-image RenderSurfaces).
 */
function installGpu(doc) {
  try {
    if (!doc.querySelector('style[data-agy="gpu-acceleration"]')) {
      var gpu = doc.createElement('style');
      gpu.setAttribute('data-agy', 'gpu-acceleration');
      gpu.textContent =
        'main, [data-testid="chat-container"], .scrollable {' +
        ' -webkit-overflow-scrolling: touch; }' +
        '[role="listitem"], .message-row, .artifact-viewer {' +
        ' contain: layout style; }' +
        'body[data-agy-theme] .surface-glass,' +
        'body[data-agy-theme] .surface-composer > .surface-composer-card,' +
        'body[data-agy-theme] .agy-fastpick.surface-glass,' +
        'body[data-agy-theme] .quick-input-widget.surface-glass,' +
        'body[data-agy-theme].dark .surface-composer > .surface-composer-card {' +
        ' background: var(--card);' +
        ' -webkit-backdrop-filter: none !important;' +
        ' backdrop-filter: none !important; }' +
        'body[data-agy-theme] :is(.agy-sidebar-row, [data-testid="conversation-row-history"]) .agy-row-actions:not([data-flow-actions="true"])::before,' +
        'body[data-agy-theme] .agy-sidebar-row .agy-row-shortcut-badge::before,' +
        'body[data-agy-theme] .agy-aux-tab .agy-aux-tab-title,' +
        'body[data-agy-theme] .agy-hover-row :is(.agy-hover-label.flex-1, .agy-hover-label ~ span.basis-0) {' +
        ' -webkit-mask-image: none !important;' +
        ' mask-image: none !important; }' +
        '*{ -webkit-tap-highlight-color: transparent; }';
      (doc.head || doc.documentElement).appendChild(gpu);
    }
  } catch (e) {}
}
