// v-reveal="'left'" — fades an element in when it scrolls into view.
// Variants (up, left, right, scale, clip) are styled in src/styles/main.css.
let observer = null

// Share of an element that must be on screen before it fades in.
const MIN_RATIO = 0.15

// Chrome and Edge measure the 'clip' variant through its own clip-path, which
// hides it completely until it is revealed: its ratio stays 0. It is shown as
// soon as it enters the screen instead.
function shouldReveal(entry) {
  if (!entry.isIntersecting) return false
  return entry.intersectionRatio >= MIN_RATIO || entry.target.classList.contains('reveal--clip')
}

function getObserver() {
  if (observer) return observer
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (shouldReveal(entry)) {
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      }
    },
    { threshold: [0, MIN_RATIO], rootMargin: '0px 0px -8% 0px' },
  )
  return observer
}

function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

export const reveal = {
  mounted(el, binding) {
    el.classList.add('reveal', `reveal--${binding.value || 'up'}`)
    if (binding.modifiers.delay) el.style.setProperty('--reveal-delay', '120ms')
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      el.classList.add('is-visible')
      return
    }
    getObserver().observe(el)
  },
  unmounted(el) {
    observer?.unobserve(el)
  },
}
