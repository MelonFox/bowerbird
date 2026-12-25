const OPEN_DELAY = 300;
const WARM_WINDOW = 250;
const EXIT_DURATION = 110;
const VIEWPORT_GAP = 8;

let tooltip: HTMLDivElement | undefined;
let activeTrigger: HTMLElement | null = null;
let openTimer: number | undefined;
let closeTimer: number | undefined;
let warmUntil = 0;
let initialized = false;
let triggerObserver: MutationObserver | undefined;

function ensureTooltip() {
  if (tooltip) return tooltip;
  const el = document.createElement('div');
  el.id = 'tooltip';
  el.setAttribute('role', 'tooltip');
  el.setAttribute('popover', 'manual');
  el.dataset.open = 'false';
  el.dataset.instant = 'false';
  document.body.append(el);
  tooltip = el;
  return el;
}

function showPopoverSafe(el: HTMLDivElement) {
  if (typeof el.showPopover !== 'function') return;
  try {
    if (!el.matches(':popover-open')) el.showPopover();
  } catch {
    // Fallback gracefully if top-layer popover API rejects.
  }
}

function hidePopoverSafe(el: HTMLDivElement) {
  if (typeof el.hidePopover !== 'function') return;
  try {
    if (el.matches(':popover-open')) el.hidePopover();
  } catch {
    // Ignore when already closed or detached.
  }
}

function positionTooltip(el: HTMLDivElement, trigger: HTMLElement) {
  const rect = trigger.getBoundingClientRect();
  const tipRect = el.getBoundingClientRect();
  const side = rect.top < 44 ? 'bottom' : 'top';
  const triggerCenterX = rect.left + rect.width / 2;
  const rawLeft = triggerCenterX - tipRect.width / 2;
  const maxLeft = Math.max(VIEWPORT_GAP, window.innerWidth - tipRect.width - VIEWPORT_GAP);
  const left = Math.min(Math.max(rawLeft, VIEWPORT_GAP), maxLeft);
  const top = side === 'bottom' ? rect.bottom + VIEWPORT_GAP : rect.top - tipRect.height - VIEWPORT_GAP;
  const originX = Math.max(0, Math.min(tipRect.width, triggerCenterX - left));

  el.dataset.side = side;
  el.style.left = `${left}px`;
  el.style.top = `${top}px`;
  el.style.transformOrigin = `${originX}px ${side === 'bottom' ? '0%' : '100%'}`;
}

function watchTrigger(trigger: HTMLElement | null) {
  triggerObserver?.disconnect();
  if (!trigger) return;
  if (!triggerObserver) {
    triggerObserver = new MutationObserver(() => {
      if (activeTrigger) syncTooltip(activeTrigger);
    });
  }
  triggerObserver.observe(trigger, { attributes: true, attributeFilter: ['data-tip'] });
}

export function syncTooltip(trigger: HTMLElement) {
  if (!tooltip || activeTrigger !== trigger || tooltip.dataset.open !== 'true') return;
  const text = trigger.dataset.tip;
  if (!text) {
    hide(true);
    return;
  }
  if (tooltip.textContent !== text) {
    tooltip.textContent = text;
    positionTooltip(tooltip, trigger);
  }
}

function show(trigger: HTMLElement, instant: boolean) {
  const text = trigger.dataset.tip;
  if (!text || !trigger.isConnected) return;
  window.clearTimeout(closeTimer);
  const el = ensureTooltip();
  el.textContent = text;
  el.dataset.instant = String(instant);
  showPopoverSafe(el);
  positionTooltip(el, trigger);
  if (instant) {
    el.dataset.open = 'true';
  } else {
    el.dataset.open = 'false';
    void el.offsetWidth;
    el.dataset.open = 'true';
  }
  watchTrigger(trigger);
}

function hide(immediate = false) {
  window.clearTimeout(openTimer);
  window.clearTimeout(closeTimer);
  openTimer = undefined;
  closeTimer = undefined;
  triggerObserver?.disconnect();

  const el = tooltip;
  const wasOpen = el?.dataset.open === 'true';
  activeTrigger = null;
  if (!el) return;

  if (wasOpen) warmUntil = performance.now() + WARM_WINDOW;
  if (immediate || !wasOpen) {
    el.dataset.instant = 'true';
    el.dataset.open = 'false';
    hidePopoverSafe(el);
    return;
  }
  el.dataset.instant = 'false';
  el.dataset.open = 'false';
  closeTimer = window.setTimeout(() => {
    if (el.dataset.open === 'false') hidePopoverSafe(el);
  }, EXIT_DURATION);
}

function scheduleOpen(trigger: HTMLElement) {
  const text = trigger.dataset.tip;
  if (!text) return;
  window.clearTimeout(openTimer);
  window.clearTimeout(closeTimer);

  if (activeTrigger === trigger && tooltip?.dataset.open === 'true') {
    syncTooltip(trigger);
    return;
  }

  const warm = (tooltip?.dataset.open === 'true') || performance.now() < warmUntil;
  activeTrigger = trigger;

  if (warm) {
    show(trigger, true);
  } else {
    openTimer = window.setTimeout(() => {
      if (activeTrigger === trigger) show(trigger, false);
    }, OPEN_DELAY);
  }
}

export function initTooltips() {
  if (initialized) return;
  initialized = true;

  document.addEventListener('pointerover', (event) => {
    if (event.pointerType === 'touch') return;
    const trigger = (event.target as Element | null)?.closest<HTMLElement>('[data-tip]');
    if (!trigger) return;
    if (activeTrigger === trigger && tooltip?.dataset.open === 'true') return;
    scheduleOpen(trigger);
  });

  document.addEventListener('pointerout', (event) => {
    if (!activeTrigger) return;
    const related = event.relatedTarget as Node | null;
    if (related && activeTrigger.contains(related)) return;
    const trigger = (event.target as Element | null)?.closest<HTMLElement>('[data-tip]');
    if (trigger === activeTrigger) hide(false);
  });

  document.addEventListener('focusin', (event) => {
    const trigger = (event.target as Element | null)?.closest<HTMLElement>('[data-tip]');
    if (!trigger || !trigger.matches(':focus-visible')) return;
    scheduleOpen(trigger);
  });

  document.addEventListener('focusout', (event) => {
    if (!activeTrigger) return;
    const related = event.relatedTarget as Node | null;
    if (related && activeTrigger.contains(related)) return;
    hide(false);
  });

  document.addEventListener('pointerdown', () => hide(true), true);
  document.addEventListener('scroll', () => hide(true), true);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') hide(true);
  });
  window.addEventListener('blur', () => hide(true));
}
