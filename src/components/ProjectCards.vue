<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from '../i18n/index.js'
import { PROJECTS, DEMO_ACCOUNT } from '../data/links.js'

const { t } = useI18n()

const ACCENTS = ['red', 'ink', 'cream']
const MAX_TILT = 9 // degrees, for a card about 26rem wide; wider cards tilt less sideways
const FOCUS_TILT = { x: 0.62, y: 0.38 } // where a keyboard focus "holds" the card

const title = (project) => t(`projects.items.${project.id}.title`)
const pad = (n) => String(n).padStart(2, '0')
const accent = (project, i) => project.accent ?? ACCENTS[i % ACCENTS.length]

// Header screenshots: src/assets/projects/<project id>.webp (or .png, .jpg, .avif).
// Vite finds them at build time, so adding a file is enough.
const SHOTS = Object.fromEntries(
  Object.entries(
    import.meta.glob('../assets/projects/*.{webp,png,jpg,jpeg,avif}', { eager: true, import: 'default' }),
  ).map(([path, url]) => [path.split('/').pop().replace(/\.[^.]+$/, ''), url]),
)
const shot = (project) => SHOTS[project.id]

// Optional texts per project; t() returns the key itself when there is none.
function optional(project, field) {
  const key = `projects.items.${project.id}.${field}`
  const text = t(key)
  return text === key ? '' : text
}

const note = (project) => optional(project, 'note')

// My role, the challenge and what I learned, for the projects that have them.
const DETAILS = ['role', 'challenge', 'learned']
function details(project) {
  return DETAILS.map((field) => ({ field, label: t(`projects.${field}Label`), text: optional(project, field) })).filter(
    (detail) => detail.text,
  )
}

// ---------- Demo account ----------
// Shown on the cards of sites with an admin area (demo: true in src/data/links.js),
// with a button to copy each value.
const DEMO_FIELDS = [
  { field: 'email', copyLabel: 'copyEmail' },
  { field: 'password', copyLabel: 'copyPassword' },
]
const copied = ref('') // "<project id>:<field>" of the value copied last
let copiedTimer = 0

const isCopied = (project, field) => copied.value === `${project.id}:${field}`

async function copyValue(project, field, event) {
  const code = event.currentTarget.parentElement.querySelector('code')
  try {
    await navigator.clipboard.writeText(DEMO_ACCOUNT[field])
  } catch {
    // No clipboard access (older browser, page not on https): select the value
    // instead, so Ctrl+C copies it.
    const range = document.createRange()
    range.selectNodeContents(code)
    window.getSelection()?.removeAllRanges()
    window.getSelection()?.addRange(range)
    return
  }
  copied.value = `${project.id}:${field}`
  clearTimeout(copiedTimer)
  copiedTimer = setTimeout(() => (copied.value = ''), 2000)
}

// "https://pagestock.lilianlevano.com/" → "pagestock.lilianlevano.com"
function address(url) {
  const { host, pathname } = new URL(url)
  return (host + pathname).replace(/\/$/, '')
}

// ---------- 3D tilt ----------
// A card leans towards the mouse, its layers lift off at different depths and
// a light follows the pointer. Touch screens get a scroll-driven tilt in CSS
// instead; reduced motion turns all of it off.
let reducedMotion = false
let motionQuery = null
let frame = 0
let pending = null

function setTilt(el, x, y) {
  const sideways = Math.min(1, 420 / (el.offsetWidth || 420))
  const rx = (0.5 - y) * 2 * MAX_TILT
  const ry = (x - 0.5) * 2 * MAX_TILT * sideways
  el.style.setProperty('--rx', `${rx.toFixed(2)}deg`)
  el.style.setProperty('--ry', `${ry.toFixed(2)}deg`)
  el.style.setProperty('--sx', (-ry).toFixed(2))
  el.style.setProperty('--sy', rx.toFixed(2))
  el.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`)
  el.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`)
}

function flush() {
  frame = 0
  if (!pending) return
  const { el, clientX, clientY } = pending
  pending = null
  // The parent is not transformed, so its box gives steady coordinates.
  const box = el.parentElement.getBoundingClientRect()
  setTilt(el, (clientX - box.left) / box.width, (clientY - box.top) / box.height)
}

function onPointerMove(event) {
  if (event.pointerType !== 'mouse' || reducedMotion) return
  const el = event.currentTarget
  el.classList.add('is-active', 'is-tracking')
  pending = { el, clientX: event.clientX, clientY: event.clientY }
  if (!frame) frame = requestAnimationFrame(flush)
}

function onPointerLeave(event) {
  if (event.pointerType !== 'mouse') return
  const el = event.currentTarget
  pending = null
  el.classList.remove('is-tracking')
  if (el.classList.contains('is-focus')) setTilt(el, FOCUS_TILT.x, FOCUS_TILT.y)
  else el.classList.remove('is-active')
}

function isKeyboardFocus(el) {
  try {
    return el.matches(':focus-visible')
  } catch {
    return false
  }
}

// Tabbing into a card tilts it a little, so keyboard users see the depth too.
function onFocusIn(event) {
  if (reducedMotion || !isKeyboardFocus(event.target)) return
  const el = event.currentTarget
  el.classList.add('is-active', 'is-focus')
  if (!el.classList.contains('is-tracking')) setTilt(el, FOCUS_TILT.x, FOCUS_TILT.y)
}

function onFocusOut(event) {
  const el = event.currentTarget
  if (el.contains(event.relatedTarget)) return
  el.classList.remove('is-focus')
  if (!el.classList.contains('is-tracking')) el.classList.remove('is-active')
}

function onMotionChange() {
  reducedMotion = motionQuery.matches
}

onMounted(() => {
  motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)') ?? null
  reducedMotion = motionQuery?.matches ?? false
  motionQuery?.addEventListener?.('change', onMotionChange)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  clearTimeout(copiedTimer)
  motionQuery?.removeEventListener?.('change', onMotionChange)
})
</script>

<template>
  <div class="deck">
    <ul class="deck__grid">
      <li
        v-for="(project, i) in PROJECTS"
        :key="project.id"
        class="project"
        :class="`project--${accent(project, i)}`"
        v-reveal="'flip'"
        :style="{ '--reveal-delay': `${(i % 2) * 140}ms` }"
      >
        <article
          class="tilt"
          :aria-labelledby="`project-${project.id}`"
          @pointermove="onPointerMove"
          @pointerleave="onPointerLeave"
          @focusin="onFocusIn"
          @focusout="onFocusOut"
        >
          <div class="window">
            <div class="window__bar">
              <span class="window__dots" aria-hidden="true"><span></span><span></span><span></span></span>
              <span class="window__address">
                <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                  <rect x="3" y="7" width="10" height="7" rx="1.5" />
                  <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
                </svg>
                <span class="window__url">{{ address(project.site ?? project.repo) }}</span>
              </span>
            </div>

            <div class="shot">
              <div class="cover" :class="{ 'cover--shot': shot(project) }">
                <img
                  v-if="shot(project)"
                  class="cover__img"
                  :src="shot(project)"
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
                <div v-else class="cover__page" aria-hidden="true">
                  <span class="cover__nav"><span></span><span></span><span></span></span>
                  <span class="cover__line cover__line--h"></span>
                  <span class="cover__line"></span>
                  <span class="cover__line cover__line--short"></span>
                </div>
              </div>
              <span v-if="project.site" class="cover__live">
                <span class="cover__pulse" aria-hidden="true"></span>{{ t('projects.online') }}
              </span>
            </div>

            <div class="window__body">
              <span class="card__num" aria-hidden="true">{{ pad(i + 1) }}</span>
              <p class="card__type">{{ t(`projects.items.${project.id}.type`) }}</p>
              <h3 :id="`project-${project.id}`" class="card__title">{{ title(project) }}</h3>
              <p class="card__desc">{{ t(`projects.items.${project.id}.description`) }}</p>
              <p v-if="note(project)" class="card__note">
                <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                  <circle cx="8" cy="8" r="6.5" />
                  <path d="M8 7.2v4M8 4.8v.01" />
                </svg>
                {{ note(project) }}
              </p>

              <dl v-if="details(project).length" class="card__details">
                <div v-for="detail in details(project)" :key="detail.field" class="card__detail">
                  <dt>{{ detail.label }}</dt>
                  <dd>{{ detail.text }}</dd>
                </div>
              </dl>

              <ul class="card__stack" :aria-label="t('projects.stackLabel')">
                <li v-for="tech in project.stack" :key="tech">{{ tech }}</li>
              </ul>

              <div v-if="project.demo" class="card__demo">
                <p class="card__demo-title">
                  <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                    <circle cx="5" cy="11" r="2.75" />
                    <path d="M7 9l6.5-6.5M11 4.5l1.8 1.8M9.3 6.2l1.3 1.3" />
                  </svg>
                  {{ t('projects.demo.title') }}
                </p>
                <dl class="card__demo-list">
                  <div v-for="{ field, copyLabel } in DEMO_FIELDS" :key="field" class="card__demo-row">
                    <dt>{{ t(`projects.demo.${field}`) }}</dt>
                    <dd>
                      <code>{{ DEMO_ACCOUNT[field] }}</code>
                      <button
                        type="button"
                        class="card__copy"
                        :class="{ 'is-copied': isCopied(project, field) }"
                        @click="copyValue(project, field, $event)"
                      >
                        <svg v-if="isCopied(project, field)" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                          <path d="M3.5 8.5l3 3 6-7" />
                        </svg>
                        <svg v-else viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                          <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
                          <path d="M10.5 3.5V3A1.5 1.5 0 0 0 9 1.5H4A1.5 1.5 0 0 0 2.5 3v5A1.5 1.5 0 0 0 4 9.5h.5" />
                        </svg>
                        <span class="visually-hidden">{{ t(`projects.demo.${copyLabel}`) }}</span>
                      </button>
                      <span class="card__copied" aria-live="polite">{{
                        isCopied(project, field) ? t('projects.demo.copied') : ''
                      }}</span>
                    </dd>
                  </div>
                </dl>
                <p class="card__demo-shared">{{ t('projects.demo.shared') }}</p>
              </div>

              <div class="card__actions">
                <a
                  v-if="project.site"
                  class="btn btn--primary card__visit"
                  :href="project.site"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {{ t('projects.liveLink') }}
                  <span class="visually-hidden">: {{ title(project) }} {{ t('projects.newTab') }}</span>
                  <span class="arrow" aria-hidden="true">↗</span>
                </a>
                <a
                  v-if="project.repo"
                  :class="project.site ? 'card__repo' : 'btn card__visit'"
                  :href="project.repo"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <svg class="card__github" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path
                      d="M9 19c-4 1.3-4-2-6-2.5M15 21v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"
                    />
                  </svg>
                  <span class="card__repo-label">{{ t('projects.link') }}</span>
                  <span class="visually-hidden">: {{ title(project) }} {{ t('projects.newTab') }}</span>
                  <span class="arrow" aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          </div>

          <span class="glare" aria-hidden="true"></span>
        </article>
      </li>
    </ul>
  </div>
</template>

<style scoped>
/* ---------- The deck: every project visible at once, on a 3D floor ---------- */
.deck {
  position: relative;
  padding-bottom: 3rem;
}

/* A red grid floor in perspective under the cards, fading out at the edges. */
.deck::before {
  content: '';
  position: absolute;
  left: -15%;
  right: -15%;
  bottom: -4rem;
  height: 26rem;
  background-image:
    linear-gradient(to right, rgb(255 90 95 / 0.22) 1px, transparent 1px),
    linear-gradient(to bottom, rgb(255 90 95 / 0.22) 1px, transparent 1px);
  background-size: 3.5rem 3.5rem;
  transform: perspective(28rem) rotateX(62deg);
  transform-origin: 50% 100%;
  -webkit-mask-image: radial-gradient(ellipse 60% 85% at 50% 100%, #000 25%, transparent 75%);
  mask-image: radial-gradient(ellipse 60% 85% at 50% 100%, #000 25%, transparent 75%);
  pointer-events: none;
}

/* Red glow on the floor. */
.deck::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: -2rem;
  width: min(60rem, 140%);
  height: 12rem;
  translate: -50% 0;
  background: radial-gradient(closest-side, rgb(200 29 37 / 0.32), transparent);
  pointer-events: none;
}

.deck__grid {
  position: relative;
  z-index: 1;
  display: grid;
  gap: clamp(1.5rem, 3vw, 2.25rem);
}

@media (min-width: 48rem) {
  .deck__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  /* With an odd number of projects, the last card sits centred on its own row. */
  .project:last-child:nth-child(odd) {
    grid-column: 1 / -1;
    justify-self: center;
    width: calc(50% - clamp(1.5rem, 3vw, 2.25rem) / 2);
  }
}

.project {
  min-width: 0;
  perspective: 1100px;
}

/* Entrance: the card tips forward out of the floor, like a card being dealt.
   The tilt sits on the window, not on the observed <li>, so the scroll
   observer measures the card at its real size. */
.project.reveal:not(.is-visible) .window {
  transform: perspective(1200px) rotateX(38deg) translateY(3.5rem) scale(0.94);
}

/* ---------- The tilting card ---------- */
.tilt {
  --rx: 0deg;
  --ry: 0deg;
  --sx: 0;
  --sy: 0;
  --gx: 50%;
  --gy: 0%;
  position: relative;
  height: 100%;
  border-radius: 16px;
  transform-style: preserve-3d;
  transition: transform 0.7s var(--ease-out);
}

.tilt.is-active {
  transform: rotateX(var(--rx)) rotateY(var(--ry));
}

.tilt.is-tracking {
  transition-duration: 0.15s;
}

/* The layers that lift off the card when it tilts. At rest nothing is in 3D,
   so the text stays sharp. */
.window,
.window__body,
.shot {
  transform-style: preserve-3d;
}

.card__num,
.card__title,
.card__details,
.card__stack,
.card__demo,
.card__actions,
.cover__live {
  transition: transform 0.7s var(--ease-out);
}

.is-active .card__num {
  transform: translateZ(70px);
}

.is-active .card__title {
  transform: translateZ(42px);
}

.is-active .cover__live {
  transform: translateZ(54px);
}

.is-active .card__details {
  transform: translateZ(14px);
}

.is-active .card__stack {
  transform: translateZ(22px);
}

.is-active .card__demo {
  transform: translateZ(28px);
}

.is-active .card__actions {
  transform: translateZ(34px);
}

/* Light that follows the pointer across the card. */
.glare {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: radial-gradient(circle at var(--gx) var(--gy), rgb(255 235 225 / 0.16), transparent 48%);
  opacity: 0;
  transform: translateZ(1px);
  transition: opacity 0.5s var(--ease-out);
  pointer-events: none;
}

.is-active .glare {
  opacity: 1;
}

/* ---------- A card: a browser window ---------- */
.window {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  border: 1px solid var(--line);
  border-radius: 16px;
  background: var(--ink-2);
  box-shadow: 0 1.5rem 3rem -1.5rem rgb(0 0 0 / 0.9);
  transform-origin: 50% 100%;
  transition:
    transform 1s var(--ease-out) var(--reveal-delay, 0ms),
    border-color 0.4s var(--ease-out),
    box-shadow 0.4s var(--ease-out);
}

/* The shadow falls away from the side that lifts. */
.is-active .window {
  border-color: var(--red-bright);
  box-shadow:
    0 0 0 1px var(--red-bright),
    calc(var(--sx) * 2.5px) calc(var(--sy) * 2.5px + 2rem) 4rem -1.25rem rgb(200 29 37 / 0.6);
}

.window__bar {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.6rem 0.85rem;
  border-bottom: 1px solid var(--line);
  border-radius: 15px 15px 0 0;
  background: var(--ink-3);
}

.window__dots {
  display: flex;
  gap: 0.3rem;
}

.window__dots span {
  width: 0.6rem;
  height: 0.6rem;
  border-radius: 50%;
  background: var(--line);
}

.window__dots span:first-child {
  background: var(--red-bright);
}

.window__address {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 0.4rem;
  min-width: 0;
  padding: 0.2rem 0.7rem;
  border-radius: 999px;
  background: var(--ink);
  color: var(--cream-dim);
  font-family: var(--font-mono);
  font-size: 0.72rem;
}

.window__address svg {
  flex: none;
  width: 0.75rem;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.5;
}

.window__url {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Cover: a screenshot when there is one, otherwise a drawn page. */
.shot {
  position: relative;
}

.cover {
  position: relative;
  aspect-ratio: 16 / 7;
  overflow: hidden;
  color: var(--cream);
  background:
    radial-gradient(circle at 85% 15%, rgb(255 90 95 / 0.25), transparent 55%),
    var(--ink-3);
}

.project--red .cover:not(.cover--shot) {
  background: linear-gradient(135deg, var(--red-deep), var(--red) 70%, #e0403f);
}

.project--cream .cover:not(.cover--shot) {
  color: var(--ink);
  background: var(--cream);
}

.cover__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top center;
  transition: transform 0.9s var(--ease-out);
}

.is-active .cover__img {
  transform: scale(1.04);
}

/* Darkens the bottom of a screenshot so the "online" badge stays readable. */
.cover--shot::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgb(14 12 11 / 0.6), transparent 50%);
  pointer-events: none;
}

.cover__page {
  position: absolute;
  inset: 1rem 1.25rem;
  display: grid;
  align-content: start;
  gap: 0.5rem;
  opacity: 0.35;
}

.cover__nav {
  display: flex;
  justify-content: flex-end;
  gap: 0.3rem;
  margin-bottom: 0.35rem;
}

.cover__nav span {
  width: 1.4rem;
  height: 0.3rem;
  border-radius: 999px;
  background: currentColor;
}

.cover__line {
  width: 55%;
  height: 0.4rem;
  border-radius: 999px;
  background: currentColor;
}

.cover__line--h {
  width: 40%;
  height: 0.8rem;
}

.cover__line--short {
  width: 30%;
}

.cover__live {
  position: absolute;
  left: 0.9rem;
  bottom: 0.8rem;
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.25rem 0.7rem;
  border-radius: 999px;
  background: rgb(14 12 11 / 0.85);
  color: var(--cream);
  font-family: var(--font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.cover__pulse {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background: var(--red-bright);
  animation: pulse 1.8s ease-out infinite;
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgb(255 90 95 / 0.7);
  }
  100% {
    box-shadow: 0 0 0 0.5rem rgb(255 90 95 / 0);
  }
}

.window__body {
  position: relative;
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.6rem;
  padding: 1.25rem 1.35rem 1.35rem;
}

/* Big outlined project number in the corner. */
.card__num {
  position: absolute;
  top: 0.4rem;
  right: 1rem;
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 3.4rem;
  line-height: 1;
  color: transparent;
  -webkit-text-stroke: 1.5px rgb(255 90 95 / 0.55);
  pointer-events: none;
}

.card__type {
  padding-right: 4.5rem;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.05em;
  line-height: 1.45;
  text-transform: uppercase;
  color: var(--red-bright);
}

.card__title {
  font-size: clamp(1.6rem, 3vw, 2rem);
  overflow-wrap: anywhere;
}

.card__desc {
  color: var(--cream-dim);
  font-size: 0.95rem;
  line-height: 1.6;
}

.card__note {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  padding: 0.45rem 0.65rem;
  border-left: 2px solid var(--red-bright);
  border-radius: 0 6px 6px 0;
  background: rgb(200 29 37 / 0.14);
  color: var(--cream);
  font-size: 0.85rem;
  line-height: 1.45;
}

.card__note svg {
  flex: none;
  width: 0.95rem;
  margin-top: 0.12rem;
  fill: none;
  stroke: var(--red-bright);
  stroke-width: 1.6;
  stroke-linecap: round;
}

.card__details {
  display: grid;
  margin: 0.15rem 0 0.2rem;
  border-top: 1px solid var(--line);
}

.card__detail {
  display: grid;
  gap: 0.1rem;
  padding: 0.5rem 0;
  border-bottom: 1px solid var(--line);
}

.card__detail dt {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--red-bright);
}

.card__detail dd {
  margin: 0;
  color: var(--cream);
  font-size: 0.88rem;
  line-height: 1.5;
}

@media (min-width: 30rem) {
  .card__detail {
    grid-template-columns: 7.5rem minmax(0, 1fr);
    gap: 1rem;
    align-items: baseline;
  }
}

.card__stack {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.card__stack li {
  padding: 0.15rem 0.6rem;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--ink-2);
  font-family: var(--font-mono);
  font-size: 0.7rem;
  color: var(--cream);
}

/* Demo account: a dashed "access card" with the login and copy buttons. */
/* Sits at the bottom with the buttons, so both cards of a row line up. */
.card__demo {
  display: grid;
  gap: 0.45rem;
  margin-top: auto;
  padding: 0.7rem 0.85rem 0.75rem;
  border: 1px dashed rgb(255 90 95 / 0.5);
  border-radius: 10px;
  background: rgb(14 12 11 / 0.55);
}

.card__demo-title {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--red-bright);
}

.card__demo-title svg {
  flex: none;
  width: 0.95rem;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.5;
  stroke-linecap: round;
}

.card__demo-list {
  display: grid;
  gap: 0.15rem;
  margin: 0;
}

.card__demo-row {
  display: grid;
  align-items: center;
}

.card__demo-row dt {
  color: var(--cream-dim);
  font-size: 0.75rem;
}

.card__demo-row dd {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  min-width: 0;
  margin: 0;
}

.card__demo-row code {
  min-width: 0;
  overflow-wrap: anywhere;
  color: var(--cream);
  font-family: var(--font-mono);
  font-size: 0.85rem;
  user-select: all;
}

@media (min-width: 30rem) {
  .card__demo-row {
    grid-template-columns: 7.5rem minmax(0, 1fr);
    gap: 1rem;
  }
}

.card__copy {
  display: inline-grid;
  flex: none;
  place-items: center;
  width: 2rem;
  height: 2rem;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 6px;
  background: none;
  color: var(--cream-dim);
  cursor: pointer;
  transition:
    color 0.2s var(--ease-out),
    border-color 0.2s var(--ease-out),
    background-color 0.2s var(--ease-out);
}

.card__copy:hover,
.card__copy:focus-visible {
  border-color: var(--line);
  background: var(--ink-3);
  color: var(--cream);
}

.card__copy.is-copied {
  color: var(--red-bright);
}

.card__copy svg {
  width: 1rem;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.card__copied {
  color: var(--red-bright);
  font-family: var(--font-mono);
  font-size: 0.7rem;
}

.card__demo-shared {
  color: var(--cream-dim);
  font-size: 0.75rem;
  line-height: 1.45;
}

.card__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem 1.1rem;
  margin-top: auto;
  padding-top: 0.75rem;
}

.card__demo + .card__actions {
  margin-top: 0;
  padding-top: 0.35rem;
}

.card__visit {
  min-height: 2.75rem;
  padding: 0.55rem 1.15rem;
  font-size: 0.95rem;
}

.card__visit:hover,
.card__visit:focus-visible {
  transform: none;
}

.card__visit .arrow,
.card__repo .arrow {
  transition: transform 0.25s var(--ease-out);
}

.card__visit:hover .arrow,
.card__visit:focus-visible .arrow,
.card__repo:hover .arrow,
.card__repo:focus-visible .arrow {
  transform: translate(3px, -3px);
}

.card__github {
  flex: none;
  width: 1.05rem;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.card__repo {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 2.75rem;
  color: var(--cream-dim);
  font-size: 0.875rem;
  font-weight: 700;
  text-decoration: none;
}

.card__repo:hover,
.card__repo:focus-visible {
  color: var(--cream);
}

.card__repo:hover .card__repo-label,
.card__repo:focus-visible .card__repo-label {
  text-decoration: underline;
  text-underline-offset: 3px;
}

/* ---------- Touch screens: the cards straighten up as they scroll in ---------- */
@media (hover: none) and (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .tilt {
      transform-origin: 50% 100%;
      animation: scroll-tilt linear both;
      animation-timeline: view();
      animation-range: entry 10% cover 40%;
    }
  }
}

@keyframes scroll-tilt {
  from {
    transform: rotateX(24deg) scale(0.94);
  }
  to {
    transform: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .project.reveal:not(.is-visible) .window,
  .tilt.is-active,
  .is-active .card__num,
  .is-active .card__title,
  .is-active .card__details,
  .is-active .cover__live,
  .is-active .card__stack,
  .is-active .card__demo,
  .is-active .card__actions,
  .is-active .cover__img {
    transform: none;
  }
}
</style>
