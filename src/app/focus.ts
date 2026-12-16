export function focusStep(selector = '[data-step]') {
  if (typeof window !== 'undefined')
    requestAnimationFrame(() => document.querySelector<HTMLElement>(selector)?.focus());
}
