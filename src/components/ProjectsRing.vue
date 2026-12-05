<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from '../i18n/index.js'
import { PROJECTS } from '../data/links.js'
import { stepAngle, radiusFactor, snapAngle, frontIndex, angleFor, facing } from '../utils/ring.js'

const { t } = useI18n()

const count = PROJECTS.length
const STEP = stepAngle(count)
const SPIN = 8 / 1000 // degrees per millisecond: one full turn every 45 seconds
const HOLD = 6000 // after a click, swipe or key press, wait this long before spinning again
const STIFFNESS = 0.00006 // spring that turns the ring to a chosen card
const DAMPING = 2 * Math.sqrt(STIFFNESS) // critically damped: no wobble
const ACCENTS = ['red', 'ink', 'cream']

const stage = ref(null)
const ring = ref(null)
const cardEls = []
const front = ref(0)
const playing = ref(true)
const isDragging = ref(false)
const announcement = ref('')

const title = (project) => t(`projects.items.${project.id}.title`)
const pad = (n) => String(n).padStart(2, '0')
const accent = (project, i) => project.accent ?? ACCENTS[i % ACCENTS.length]
const position = (i) => t('projects.position').replace('{n}', i + 1).replace('{total}', count)

// Header screenshots: src/assets/projects/<project id>.webp (or .png, .jpg, .avif).
// Vite finds them at build time, so adding a file is enough.
const SHOTS = Object.fromEntries(
  Object.entries(
    import.meta.glob('../assets/projects/*.{webp,png,jpg,jpeg,avif}', { eager: true, import: 'default' }),
  ).map(([path, url]) => [path.split('/').pop().replace(/\.[^.]+$/, ''), url]),
)
const shot = (project) => SHOTS[project.id]

// Optional short notice per project; t() returns the key itself when there is none.
function note(project) {
  const key = `projects.items.${project.id}.note`
  const text = t(key)
  return text === key ? '' : text
}

// "https://pagestock.lilianlevano.com/" → "pagestock.lilianlevano.com"
function address(url) {
  const { host, pathname } = new URL(url)
  return (host + pathname).replace(/\/$/, '')
}

// ---------- Motion ----------
// The angle lives outside Vue's reactivity: it changes every frame and is
// written straight to the DOM. Only the front card index is reactive.
let angle = 0
let velocity = 0
let target = null
let frame = 0
let last = 0
let wasSpinning = false
let hovered = false
let keyboardInside = false
let inView = false
let holdUntil = 0
let holdTimer = 0
let drag = null
let dragging = false
let suppressClick = false
let reducedMotion = false
let motionQuery = null
let observer = null

function shouldSpin(now) {
  return count > 1 && playing.value && inView && !hovered && !keyboardInside && !dragging && now >= holdUntil
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(tick)
}

function tick(now) {
  frame = 0
  let dt = last ? Math.min(now - last, 64) : 16
  last = now
  const spinning = shouldSpin(now)

  // When the ring stops on its own, turn the nearest project to face the visitor.
  if (wasSpinning && !spinning && target === null && !dragging) target = snapAngle(angle, count)
  wasSpinning = spinning

  if (!dragging) {
    if (spinning) target = null
    if (target !== null && reducedMotion) {
      angle = target
      velocity = 0
    }
    for (; dt > 0; dt -= 8) {
      const h = Math.min(dt, 8)
      if (spinning) velocity += (SPIN - velocity) * Math.min(1, h / 450)
      else if (target !== null) velocity += (STIFFNESS * (target - angle) - DAMPING * velocity) * h
      else velocity = 0
      angle += velocity * h
    }
    if (target !== null && Math.abs(target - angle) < 0.02 && Math.abs(velocity) < 0.0005) {
      angle = target
      velocity = 0
      target = null
    }
  }

  render()
  if (spinning || dragging || target !== null) schedule()
  else last = 0
}

function render() {
  if (!ring.value) return
  ring.value.style.transform = `rotateY(${-angle}deg)`
  cardEls.forEach((el, i) => {
    const f = facing(i, angle, count)
    el.style.opacity = (0.3 + 0.7 * f * f).toFixed(3)
  })
  const i = frontIndex(angle, count)
  if (i !== front.value) front.value = i
}

function hold() {
  holdUntil = performance.now() + HOLD
  clearTimeout(holdTimer)
  holdTimer = setTimeout(schedule, HOLD + 20)
}

function say(i) {
  announcement.value = `${position(i)}: ${title(PROJECTS[i])}`
}

function turnTo(angleTarget) {
  target = angleTarget
  hold()
  schedule()
}

function goTo(index, { announce = true } = {}) {
  if (count < 2) return
  const i = ((index % count) + count) % count
  turnTo(angleFor(i, target ?? angle, count))
  if (announce) say(i)
}

// Counts from where a previous press is heading, so quick presses add up.
function step(delta) {
  if (count < 2) return
  const next = snapAngle(target ?? angle, count) + delta * STEP
  turnTo(next)
  say(frontIndex(next, count))
}

function togglePlay() {
  playing.value = !playing.value
  if (playing.value) {
    holdUntil = 0
    clearTimeout(holdTimer)
  }
  schedule()
}

// ---------- Input ----------
// Hovering or keyboard focus on the ring stops it, so a card can be read.
function onPointerEnter(event) {
  if (event.pointerType !== 'mouse') return
  hovered = true
  schedule()
}

function onPointerLeave(event) {
  if (event.pointerType !== 'mouse') return
  hovered = false
  schedule()
}

function isKeyboardFocus(el) {
  try {
    return el.matches(':focus-visible')
  } catch {
    return false
  }
}

function onFocusIn(event) {
  keyboardInside = isKeyboardFocus(event.target)
  schedule()
}

function onFocusOut(event) {
  if (stage.value?.contains(event.relatedTarget)) return
  keyboardInside = false
  schedule()
}

// Tabbing to a link on another card turns that card to the front.
function onCardFocus(i, event) {
  if (i !== front.value && isKeyboardFocus(event.target)) goTo(i, { announce: false })
}

// Links on side cards do not take clicks (see CSS): the click turns the card first.
function onCardClick(i) {
  if (i !== front.value) goTo(i)
}

function onKeydown(event) {
  if (event.target !== stage.value) return
  const delta = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
  if (delta) step(delta)
  else if (event.key === 'Home') goTo(0)
  else if (event.key === 'End') goTo(count - 1)
  else return
  event.preventDefault()
}

// Drag or swipe sideways to turn the ring; vertical swipes keep scrolling the page.
function onPointerDown(event) {
  suppressClick = false
  if (count < 2 || (event.pointerType === 'mouse' && event.button !== 0)) return
  drag = {
    id: event.pointerId,
    x: event.clientX,
    y: event.clientY,
    start: angle,
    lastX: event.clientX,
    lastT: event.timeStamp,
    speed: 0,
    perPx: STEP / (cardEls[0]?.offsetWidth || 320),
  }
}

function onPointerMove(event) {
  if (!drag || event.pointerId !== drag.id) return
  if (!dragging) {
    const dx = event.clientX - drag.x
    if (Math.abs(dx) < 8) return
    if (Math.abs(event.clientY - drag.y) > Math.abs(dx)) {
      drag = null
      return
    }
    dragging = true
    isDragging.value = true
    target = null
    velocity = 0
    drag.x = event.clientX
    drag.start = angle
    stage.value.setPointerCapture?.(event.pointerId)
  }
  angle = drag.start - (event.clientX - drag.x) * drag.perPx
  const dt = event.timeStamp - drag.lastT
  if (dt > 0) {
    const speed = (-(event.clientX - drag.lastX) * drag.perPx) / dt
    drag.speed = drag.speed * 0.6 + speed * 0.4
  }
  drag.lastX = event.clientX
  drag.lastT = event.timeStamp
  schedule()
}

function onPointerUp(event) {
  if (!drag || event.pointerId !== drag.id) return
  if (dragging) {
    dragging = false
    isDragging.value = false
    suppressClick = true
    // A quick flick carries on a little before settling on a card.
    velocity = drag.speed
    const next = snapAngle(angle + drag.speed * 300, count)
    turnTo(next)
    say(frontIndex(next, count))
  }
  drag = null
}

// A drag must not also open the link it started on.
function onClickCapture(event) {
  if (!suppressClick) return
  suppressClick = false
  event.preventDefault()
  event.stopPropagation()
}

function onMotionChange() {
  reducedMotion = motionQuery.matches
  if (reducedMotion) playing.value = false
  schedule()
}

onMounted(() => {
  motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)') ?? null
  reducedMotion = motionQuery?.matches ?? false
  motionQuery?.addEventListener?.('change', onMotionChange)
  playing.value = !reducedMotion

  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting
        schedule()
      },
      { threshold: 0.2 },
    )
    observer.observe(stage.value)
  } else {
    inView = true
  }
  render()
  schedule()
})

onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  clearTimeout(holdTimer)
  observer?.disconnect()
  motionQuery?.removeEventListener?.('change', onMotionChange)
})
</script>

<template>
  <div
    class="orbit"
    role="region"
    :aria-roledescription="t('projects.carousel')"
    aria-labelledby="projects-title"
    :style="{ '--rf': radiusFactor(count), '--step': `${STEP}deg` }"
  >
    <div
      ref="stage"
      class="orbit__stage"
      :class="{ 'is-dragging': isDragging, 'is-single': count < 2 }"
      role="group"
      :tabindex="count > 1 ? 0 : null"
      :aria-label="t('projects.stage')"
      @keydown="onKeydown"
      @pointerenter="onPointerEnter"
      @pointerleave="onPointerLeave"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
      @focusin="onFocusIn"
      @focusout="onFocusOut"
      @click.capture="onClickCapture"
      @dragstart.prevent
    >
      <div class="orbit__pivot">
        <ul ref="ring" class="orbit__ring">
          <li
            v-for="(project, i) in PROJECTS"
            :key="project.id"
            :ref="(el) => (cardEls[i] = el)"
            class="card"
            :class="[`card--${accent(project, i)}`, { 'is-front': i === front }]"
            :style="{ '--i': i }"
            @focusin="onCardFocus(i, $event)"
            @click="onCardClick(i)"
          >
            <article class="window" :aria-labelledby="`project-${project.id}`">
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

              <div class="cover" :class="{ 'cover--shot': shot(project) }">
                <img v-if="shot(project)" class="cover__img" :src="shot(project)" alt="" loading="lazy" decoding="async" />
                <template v-else>
                  <div class="cover__page" aria-hidden="true">
                    <span class="cover__nav"><span></span><span></span><span></span></span>
                    <span class="cover__line cover__line--h"></span>
                    <span class="cover__line"></span>
                    <span class="cover__line cover__line--short"></span>
                  </div>
                  <span class="cover__num" aria-hidden="true">{{ pad(i + 1) }}</span>
                </template>
                <span v-if="project.site" class="cover__live">
                  <span class="cover__pulse" aria-hidden="true"></span>{{ t('projects.online') }}
                </span>
              </div>

              <div class="window__body">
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

                <ul class="card__stack" :aria-label="t('projects.stackLabel')">
                  <li v-for="tech in project.stack" :key="tech">{{ tech }}</li>
                </ul>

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
            </article>
          </li>
        </ul>
      </div>
    </div>

    <div v-if="count > 1" class="orbit__nav">
      <p class="orbit__count" aria-hidden="true">
        <strong>{{ pad(front + 1) }}</strong> / {{ pad(count) }}
      </p>

      <div class="orbit__picks" role="group" :aria-label="t('projects.pick')">
        <button
          v-for="(project, i) in PROJECTS"
          :key="project.id"
          type="button"
          class="orbit__pick"
          :aria-current="i === front ? 'true' : null"
          @click="goTo(i)"
        >
          {{ title(project) }}
        </button>
      </div>

      <div class="orbit__buttons">
        <button type="button" class="orbit__btn" :aria-label="t('projects.prev')" @click="step(-1)">
          <svg viewBox="0 0 10 10" aria-hidden="true" focusable="false"><path d="M7 1 2 5l5 4z" /></svg>
        </button>
        <button
          type="button"
          class="orbit__btn"
          :aria-label="playing ? t('projects.pause') : t('projects.play')"
          @click="togglePlay"
        >
          <svg v-if="playing" viewBox="0 0 10 10" aria-hidden="true" focusable="false">
            <path d="M2 1h2v8H2zM6 1h2v8H6z" />
          </svg>
          <svg v-else viewBox="0 0 10 10" aria-hidden="true" focusable="false"><path d="m3 1 5 4-5 4z" /></svg>
        </button>
        <button type="button" class="orbit__btn" :aria-label="t('projects.next')" @click="step(1)">
          <svg viewBox="0 0 10 10" aria-hidden="true" focusable="false"><path d="m3 1 5 4-5 4z" /></svg>
        </button>
      </div>
    </div>

    <p class="visually-hidden" aria-live="polite">{{ announcement }}</p>
  </div>
</template>

<style scoped>
/* ---------- The ring ----------
   stage (perspective) > pivot (pushed back by the radius) > ring (turned by JS)
   > cards (each turned to its own angle and moved out to the radius). */
.orbit {
  --card-w: min(21rem, 82vw);
  --radius: calc(var(--card-w) * var(--rf));
}

.orbit__stage {
  position: relative;
  padding-block: 1rem 6rem;
  perspective: calc(var(--card-w) * 4.5);
  perspective-origin: 50% 30%;
  touch-action: pan-y;
  cursor: grab;
  -webkit-user-select: none;
  user-select: none;
}

.orbit__stage.is-dragging {
  cursor: grabbing;
}

.orbit__stage.is-single {
  cursor: auto;
  padding-bottom: 2rem;
}

.orbit__stage:focus-visible {
  outline-offset: -3px;
}

/* Red glow on the floor, under the ring. */
.orbit__stage::before {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 0;
  width: min(56rem, 150%);
  height: 9rem;
  translate: -50% 0;
  background: radial-gradient(closest-side, rgb(200 29 37 / 0.3), transparent);
  pointer-events: none;
}

.orbit__pivot {
  transform-style: preserve-3d;
  transform: translateZ(calc(var(--radius) * -1));
}

.orbit__ring {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  width: var(--card-w);
  margin-inline: auto;
  transform-style: preserve-3d;
}

/* Two circles lying on the floor; their dashes show the ring turning. */
.orbit__ring::before,
.orbit__ring::after {
  content: '';
  position: absolute;
  left: 50%;
  top: calc(100% + 1.75rem);
  aspect-ratio: 1;
  border-radius: 50%;
  transform: translate(-50%, -50%) rotateX(90deg);
  pointer-events: none;
}

.orbit__ring::before {
  width: calc(var(--radius) * 2 + var(--card-w) * 0.55);
  border: 2px dashed rgb(255 90 95 / 0.45);
  background: radial-gradient(closest-side, rgb(200 29 37 / 0.22), rgb(200 29 37 / 0.05) 75%, transparent);
}

.orbit__ring::after {
  width: calc(var(--radius) * 2 + var(--card-w) * 0.15);
  border: 1px solid rgb(243 235 223 / 0.18);
}

.is-single .orbit__ring::before,
.is-single .orbit__ring::after {
  display: none;
}

/* All cards share one grid cell, so the ring is as tall as the tallest card. */
.card {
  grid-area: 1 / 1;
  min-width: 0;
  transform: rotateY(calc(var(--i) * var(--step))) translateZ(var(--radius));
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden;
}

.card:not(.is-front) {
  cursor: pointer;
}

.card:not(.is-front) a {
  pointer-events: none;
}

/* ---------- A card: a small browser window ---------- */
.window {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--ink-2);
  box-shadow: 0 1.5rem 3rem -1.5rem rgb(0 0 0 / 0.9);
  transition:
    border-color 0.4s var(--ease-out),
    box-shadow 0.4s var(--ease-out);
}

.is-front .window {
  border-color: var(--red-bright);
  box-shadow:
    0 0 0 1px var(--red-bright),
    0 2rem 4rem -1.5rem rgb(200 29 37 / 0.55);
}

.window__bar {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.55rem 0.75rem;
  border-bottom: 1px solid var(--line);
  background: var(--ink-3);
}

.window__dots {
  display: flex;
  gap: 0.3rem;
}

.window__dots span {
  width: 0.55rem;
  height: 0.55rem;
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
  padding: 0.2rem 0.65rem;
  border-radius: 999px;
  background: var(--ink);
  color: var(--cream-dim);
  font-family: var(--font-mono);
  font-size: 0.7rem;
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
.cover {
  position: relative;
  height: 7rem;
  overflow: hidden;
  color: var(--cream);
  background:
    radial-gradient(circle at 85% 15%, rgb(255 90 95 / 0.25), transparent 55%),
    var(--ink-3);
}

.card--red .cover {
  background: linear-gradient(135deg, var(--red-deep), var(--red) 70%, #e0403f);
}

.card--cream .cover {
  color: var(--ink);
  background: var(--cream);
}

.cover__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top center;
}

/* Darkens the bottom of a screenshot so the "online" badge stays readable. */
.cover--shot::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgb(14 12 11 / 0.55), transparent 55%);
  pointer-events: none;
}

.cover--shot .cover__live {
  z-index: 1;
}

.cover__page {
  position: absolute;
  inset: 0.85rem 1rem;
  display: grid;
  align-content: start;
  gap: 0.45rem;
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
  height: 0.35rem;
  border-radius: 999px;
  background: currentColor;
}

.cover__line--h {
  width: 40%;
  height: 0.7rem;
}

.cover__line--short {
  width: 30%;
}

.cover__num {
  position: absolute;
  right: 0.85rem;
  bottom: -0.6rem;
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 4.5rem;
  line-height: 1;
  color: transparent;
  -webkit-text-stroke: 1.5px currentColor;
  opacity: 0.8;
}

.cover__live {
  position: absolute;
  left: 0.85rem;
  bottom: 0.7rem;
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.25rem 0.65rem;
  border-radius: 999px;
  background: rgb(14 12 11 / 0.8);
  color: var(--cream);
  font-family: var(--font-mono);
  font-size: 0.68rem;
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
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.55rem;
  padding: 1rem 1.15rem 1.15rem;
}

.card__type {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.05em;
  line-height: 1.4;
  text-transform: uppercase;
  color: var(--red-bright);
}

.card__title {
  font-size: 1.65rem;
  overflow-wrap: anywhere;
}

.card__desc {
  color: var(--cream-dim);
  font-size: 0.9rem;
  line-height: 1.55;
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
  font-size: 0.82rem;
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

.card__stack {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.card__stack li {
  padding: 0.15rem 0.55rem;
  border: 1px solid var(--line);
  border-radius: 999px;
  font-family: var(--font-mono);
  font-size: 0.66rem;
  color: var(--cream);
}

.card__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem 1rem;
  margin-top: auto;
  padding-top: 0.6rem;
}

.card__visit {
  min-height: 2.75rem;
  padding: 0.55rem 1.1rem;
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
  font-size: 0.85rem;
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

/* ---------- Controls ---------- */
.orbit__nav {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 1rem 1.5rem;
}

.orbit__count {
  font-family: var(--font-display);
  font-size: 1.1rem;
  color: var(--cream-dim);
}

.orbit__count strong {
  font-size: 1.9rem;
  font-weight: 800;
  color: var(--red-bright);
}

.orbit__picks {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.4rem;
}

.orbit__pick {
  min-height: 2.25rem;
  padding: 0.3rem 0.85rem;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: none;
  color: var(--cream-dim);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  cursor: pointer;
  transition:
    border-color 0.25s,
    color 0.25s,
    background-color 0.25s;
}

.orbit__pick:hover {
  border-color: var(--cream-dim);
  color: var(--cream);
}

.orbit__pick[aria-current='true'] {
  border-color: var(--red-bright);
  background: rgb(200 29 37 / 0.2);
  color: var(--cream);
}

.orbit__buttons {
  display: flex;
  gap: 0.5rem;
}

.orbit__btn {
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  padding: 0;
  border: 1px solid var(--line);
  border-radius: 50%;
  background: var(--ink-2);
  color: var(--cream);
  cursor: pointer;
  transition:
    border-color 0.25s,
    color 0.25s;
}

.orbit__btn svg {
  width: 0.8rem;
  fill: currentColor;
}

.orbit__btn:hover,
.orbit__btn:focus-visible {
  border-color: var(--red-bright);
  color: var(--red-bright);
}

@media (min-width: 48rem) {
  .orbit__nav {
    display: grid;
    grid-template-columns: auto 1fr auto;
  }
}
</style>
