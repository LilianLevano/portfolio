<script setup>
import { useI18n } from '../i18n/index.js'
import SkillIcon from './SkillIcon.vue'

const { t } = useI18n()

// Order matters for the bento layout (see grid rules below). Texts, and the
// optional chips under a skill, live in src/i18n under skills.items.<id>.
const skills = [
  { id: 'communication', icons: ['communication'] },
  { id: 'javascript', icons: ['javascript'] },
  { id: 'phpLaravel', icons: ['php', 'laravel'] },
  { id: 'spring', icons: ['spring'] },
  { id: 'webdev', icons: ['webdev'] },
  { id: 'git', icons: ['git'] },
  { id: 'docker', icons: ['docker'] },
  { id: 'mysql', icons: ['database'] },
  { id: 'sqlite', icons: ['database'] },
]

const variants = ['up', 'scale', 'up', 'scale', 'up', 'left', 'right', 'left', 'right']

// What I am learning right now, one card each. Texts live in src/i18n under
// skills.learning.items.<id>; each id is also the name of its icon.
const learning = ['react', 'dotnet', 'express', 'n8n']

// t() returns the key itself when a skill has no chips.
function chips(id) {
  const list = t(`skills.items.${id}.chips`)
  return Array.isArray(list) ? list : []
}
</script>

<template>
  <section id="skills" class="section skills" aria-labelledby="skills-title">
    <div class="container">
      <header class="section-head" v-reveal="'up'">
        <p class="kicker">02 · {{ t('skills.kicker') }}</p>
        <h2 id="skills-title" class="section-title">{{ t('skills.title') }}</h2>
        <p class="section-intro">{{ t('skills.intro') }}</p>
      </header>

      <ul class="skills__grid">
        <li
          v-for="(skill, i) in skills"
          :key="skill.id"
          class="skill"
          :class="`skill--${skill.id}`"
          tabindex="0"
          v-reveal="variants[i]"
        >
          <span class="skill__icons">
            <SkillIcon v-for="icon in skill.icons" :key="icon" :name="icon" :uid="skill.id" />
          </span>
          <span class="skill__text">
            <h3 class="skill__name">{{ t(`skills.items.${skill.id}.name`) }}</h3>
            <span class="skill__tag">{{ t(`skills.items.${skill.id}.tag`) }}</span>
            <span v-if="chips(skill.id).length" class="skill__chips">
              <span v-for="chip in chips(skill.id)" :key="chip" class="skill__chip">{{ chip }}</span>
            </span>
            <span v-if="skill.id === 'communication'" class="skill__note">
              {{ t('skills.items.communication.note') }}
            </span>
          </span>

          <span v-if="skill.id === 'communication'" class="talk" aria-hidden="true">
            <span class="talk__bubble">…</span>
            <span class="talk__bubble">?</span>
            <span class="talk__bubble">!</span>
          </span>
        </li>
      </ul>

      <div class="learning">
        <header class="learning__head" v-reveal="'up'">
          <p class="learning__status">
            <span class="learning__dot" aria-hidden="true"></span>
            {{ t('skills.learning.status') }}
          </p>
          <h3 id="learning-title" class="learning__title">{{ t('skills.learning.title') }}</h3>
          <p class="learning__intro">{{ t('skills.learning.intro') }}</p>
        </header>

        <ul class="learning__grid" aria-labelledby="learning-title">
          <li
            v-for="(id, i) in learning"
            :key="id"
            v-reveal="'up'"
            :style="{ '--reveal-delay': `${i * 90}ms` }"
          >
            <div class="learn" :class="`learn--${id}`" tabindex="0">
              <span class="learn__icon">
                <SkillIcon :name="id" :uid="`learn-${id}`" />
              </span>
              <div class="learn__text">
                <h4 class="learn__name">{{ t(`skills.learning.items.${id}.name`) }}</h4>
                <span class="learn__tag">{{ t(`skills.learning.items.${id}.tag`) }}</span>
              </div>
              <span class="learn__bar" aria-hidden="true"></span>
            </div>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>

<style scoped>
.skills {
  background: var(--ink-2);
  border-block: 1px solid var(--line);
}

.skills__grid {
  display: grid;
  gap: 1rem;
}

.skill {
  --accent: var(--cream);
  --glow: transparent;
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 2rem;
  min-height: 11rem;
  padding: 1.5rem;
  border: 1px solid var(--line);
  border-radius: 16px;
  background: var(--ink);
  overflow: hidden;
  outline: none;
  transition:
    border-color 0.35s var(--ease-out),
    box-shadow 0.35s var(--ease-out),
    transform 0.35s var(--ease-out),
    opacity 0.8s var(--ease-out);
}

/* Every effect below is triggered by hover AND keyboard focus. */
.skill:hover,
.skill:focus-visible {
  border-color: var(--accent);
  box-shadow: 0 0 0 1px var(--accent), 0 0 28px var(--glow);
  transform: translateY(-4px);
}

.skill:focus-visible {
  outline: 3px solid var(--accent);
  outline-offset: 4px;
}

.skill__icons {
  display: flex;
  gap: 0.75rem;
  color: var(--accent);
}

.skill__icons :deep(.icon) {
  transition: transform 0.45s var(--ease-out), filter 0.45s var(--ease-out);
}

.skill__text {
  display: grid;
  gap: 0.35rem;
}

.skill__name {
  font-size: 1.45rem;
}

.skill__tag {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--cream-dim);
  transition: color 0.3s;
}

.skill:hover .skill__tag,
.skill:focus-visible .skill__tag {
  color: var(--accent-text, var(--accent));
}

.skill__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin-top: 0.4rem;
}

.skill__chip {
  padding: 0.1rem 0.55rem;
  border: 1px solid var(--line);
  border-radius: 999px;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  line-height: 1.6;
  color: var(--cream);
  transition: border-color 0.3s;
}

.skill:hover .skill__chip,
.skill:focus-visible .skill__chip {
  border-color: var(--accent);
}

/* --- Communication: the featured tile, speech bubbles appear --- */
.skill--communication {
  --accent: var(--cream);
  --glow: rgb(200 29 37 / 0.55);
  background: var(--red);
  border-color: var(--red);
  min-height: 15rem;
}

.skill--communication .skill__name {
  font-size: clamp(1.9rem, 4vw, 2.75rem);
  font-style: italic;
}

.skill--communication .skill__tag,
.skill--communication:hover .skill__tag,
.skill--communication:focus-visible .skill__tag {
  color: var(--cream);
}

.skill__note {
  max-width: 26rem;
  margin-top: 0.5rem;
  font-size: 1rem;
  line-height: 1.5;
}

.skill--communication .skill__icons :deep(.icon) {
  width: 4rem;
  height: 4rem;
}

.talk {
  position: absolute;
  top: 1.5rem;
  right: 1.5rem;
  display: flex;
  gap: 0.5rem;
}

.talk__bubble {
  display: grid;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50% 50% 50% 4px;
  background: var(--cream);
  color: var(--red);
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 1.2rem;
  opacity: 0;
  transform: translateY(0.75rem) scale(0.4);
  transition:
    opacity 0.3s var(--ease-out),
    transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.talk__bubble:nth-child(2) {
  background: var(--ink);
  color: var(--cream);
  transition-delay: 0.1s;
}

.talk__bubble:nth-child(3) {
  transition-delay: 0.2s;
}

.skill--communication:hover .talk__bubble,
.skill--communication:focus-visible .talk__bubble {
  opacity: 1;
  transform: none;
}

.skill--communication:hover :deep(.bubble-b),
.skill--communication:focus-visible :deep(.bubble-b) {
  animation: chat 0.9s ease-in-out infinite alternate;
  transform-box: fill-box;
  transform-origin: bottom right;
}

@keyframes chat {
  to {
    transform: rotate(-6deg) scale(1.05);
  }
}

/* --- JavaScript: yellow neon, logo pops --- */
.skill--javascript {
  --accent: #f7df1e;
  --glow: rgb(247 223 30 / 0.45);
}

.skill--javascript:hover .skill__icons :deep(.icon),
.skill--javascript:focus-visible .skill__icons :deep(.icon) {
  transform: scale(1.22) rotate(-6deg);
  filter: drop-shadow(0 0 10px rgb(247 223 30 / 0.9));
}

.skill--javascript:hover .skill__name,
.skill--javascript:focus-visible .skill__name {
  color: #fff6a8;
  text-shadow: 0 0 12px rgb(247 223 30 / 0.7);
}

/* --- PHP / Laravel: purple-blue accents + pulsing red Laravel edge --- */
.skill--phpLaravel {
  --accent: #8892bf;
  --accent-text: #aab2dc;
  --glow: rgb(136 146 191 / 0.45);
}

.skill--phpLaravel:hover,
.skill--phpLaravel:focus-visible {
  background: linear-gradient(160deg, rgb(136 146 191 / 0.14), var(--ink) 60%);
  animation: laravel-pulse 1.4s ease-in-out infinite;
}

.skill--phpLaravel:hover .skill__icons :deep(.icon--php),
.skill--phpLaravel:focus-visible .skill__icons :deep(.icon--php) {
  transform: translateX(4px) rotate(-8deg);
}

.skill--phpLaravel:hover .skill__icons :deep(.icon--laravel),
.skill--phpLaravel:focus-visible .skill__icons :deep(.icon--laravel) {
  filter: drop-shadow(0 0 8px rgb(255 45 32 / 0.85));
}

@keyframes laravel-pulse {
  50% {
    box-shadow: 0 0 0 1px var(--accent), 0 0 0 5px rgb(255 45 32 / 0.35), 0 0 24px rgb(255 45 32 / 0.35);
  }
}

/* --- Java Spring Boot: green accents, spring bounce, leaf sprouts, ring spins --- */
.skill--spring {
  --accent: #6db33f;
  --accent-text: #8fd162;
  --glow: rgb(109 179 63 / 0.4);
}

.skill--spring :deep(.spring-leaf) {
  transform-box: fill-box;
  transform-origin: 0% 100%;
  transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), fill-opacity 0.4s;
}

.skill--spring :deep(.spring-ring) {
  transform-box: fill-box;
  transform-origin: center;
  stroke-dasharray: 100 20;
}

.skill--spring:hover .skill__icons :deep(.icon),
.skill--spring:focus-visible .skill__icons :deep(.icon) {
  animation: boing 0.9s cubic-bezier(0.28, 0.84, 0.42, 1);
  filter: drop-shadow(0 0 10px rgb(109 179 63 / 0.85));
}

.skill--spring:hover :deep(.spring-leaf),
.skill--spring:focus-visible :deep(.spring-leaf) {
  transform: scale(1.15) rotate(-12deg);
  fill-opacity: 0.6;
}

.skill--spring:hover :deep(.spring-ring),
.skill--spring:focus-visible :deep(.spring-ring) {
  animation: spring-spin 2.4s linear infinite;
}

@keyframes spring-spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes boing {
  0% { transform: translateY(0) scale(1, 1); }
  20% { transform: translateY(0) scale(1.15, 0.8); }
  45% { transform: translateY(-14px) scale(0.9, 1.12); }
  65% { transform: translateY(0) scale(1.08, 0.92); }
  82% { transform: translateY(-4px) scale(0.98, 1.03); }
  100% { transform: translateY(0) scale(1, 1); }
}

/* --- Web development: browser window pops, brackets spread, slash blinks --- */
.skill--webdev {
  --accent: var(--red-bright);
  --glow: rgb(255 90 95 / 0.35);
}

.skill--webdev :deep(.code-left),
.skill--webdev :deep(.code-right),
.skill--webdev :deep(.code-slash) {
  transform-box: fill-box;
  transform-origin: center;
  transition: transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.skill--webdev:hover .skill__icons :deep(.icon),
.skill--webdev:focus-visible .skill__icons :deep(.icon) {
  transform: scale(1.12) translateY(-2px);
  filter: drop-shadow(0 0 10px rgb(255 90 95 / 0.8));
}

.skill--webdev:hover :deep(.code-left),
.skill--webdev:focus-visible :deep(.code-left) {
  transform: translateX(-3px);
}

.skill--webdev:hover :deep(.code-right),
.skill--webdev:focus-visible :deep(.code-right) {
  transform: translateX(3px);
}

.skill--webdev:hover :deep(.code-slash),
.skill--webdev:focus-visible :deep(.code-slash) {
  animation: slash-blink 0.8s steps(1) infinite;
}

@keyframes slash-blink {
  50% {
    opacity: 0.15;
  }
}

/* --- Git & GitHub: orange accents, the branch draws itself and merges --- */
.skill--git {
  --accent: #f05032;
  --accent-text: #ff8a70;
  --glow: rgb(240 80 50 / 0.4);
}

.skill--git :deep(.git-branch) {
  stroke-dasharray: 40;
  stroke-dashoffset: 0;
}

.skill--git:hover :deep(.git-branch),
.skill--git:focus-visible :deep(.git-branch) {
  animation: git-draw 1.2s var(--ease-out);
}

.skill--git:hover :deep(.git-merge),
.skill--git:focus-visible :deep(.git-merge) {
  animation: git-pop 1.2s var(--ease-out);
  transform-box: fill-box;
  transform-origin: center;
}

.skill--git:hover .skill__icons :deep(.icon),
.skill--git:focus-visible .skill__icons :deep(.icon) {
  filter: drop-shadow(0 0 10px rgb(240 80 50 / 0.75));
}

@keyframes git-draw {
  from { stroke-dashoffset: 40; }
}

@keyframes git-pop {
  0%, 70% { transform: scale(0.4); }
  85% { transform: scale(1.5); }
  100% { transform: scale(1); }
}

/* --- Docker & deployment: blue accents, the containers stack up one by one --- */
.skill--docker {
  --accent: #2496ed;
  --accent-text: #7cc4ff;
  --glow: rgb(36 150 237 / 0.4);
}

.skill--docker .skill__icons {
  color: var(--accent-text);
}

.skill--docker:hover :deep(.box),
.skill--docker:focus-visible :deep(.box) {
  animation: box-drop 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) both;
  animation-delay: calc(var(--n) * 0.08s);
}

.skill--docker:hover .skill__icons :deep(.icon),
.skill--docker:focus-visible .skill__icons :deep(.icon) {
  filter: drop-shadow(0 0 10px rgb(36 150 237 / 0.8));
}

@keyframes box-drop {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
}

/* --- MySQL / SQLite: blue tones, database icon fills up --- */
.skill--mysql {
  --accent: #4479a1;
  --accent-text: #8ab8e0;
  --glow: rgb(68 121 161 / 0.5);
}

.skill--sqlite {
  --accent: #3fa9f5;
  --accent-text: #8fd0ff;
  --glow: rgb(63 169 245 / 0.4);
}

.skill--mysql .skill__icons,
.skill--sqlite .skill__icons {
  color: var(--accent-text);
}

.skill--mysql:hover :deep(.db-fill),
.skill--mysql:focus-visible :deep(.db-fill),
.skill--sqlite:hover :deep(.db-fill),
.skill--sqlite:focus-visible :deep(.db-fill) {
  transform: scaleY(1);
}

/* ===== Learning: its own block under the grid, one card per technology ===== */
.learning {
  margin-top: clamp(3.5rem, 8vw, 5.5rem);
  padding-top: clamp(2.5rem, 6vw, 3.5rem);
  border-top: 1px solid var(--line);
}

.learning__head {
  display: grid;
  justify-items: start;
  gap: 0.75rem;
  max-width: 36rem;
  margin-bottom: clamp(1.75rem, 4vw, 2.5rem);
}

/* Violet "in progress" badge with a pulsing dot. */
.learning__status {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.3rem 0.8rem;
  border: 1px solid rgb(180 140 255 / 0.45);
  border-radius: 999px;
  background: rgb(180 140 255 / 0.08);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #cdb2ff;
}

.learning__dot {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background: #b48cff;
  animation: learning-pulse 1.8s ease-out infinite;
}

@keyframes learning-pulse {
  0% {
    box-shadow: 0 0 0 0 rgb(180 140 255 / 0.7);
  }
  80%,
  100% {
    box-shadow: 0 0 0 0.45rem rgb(180 140 255 / 0);
  }
}

.learning__title {
  font-size: clamp(1.75rem, 4vw, 2.4rem);
}

.learning__intro {
  color: var(--cream-dim);
}

.learning__grid {
  display: grid;
  gap: 1rem;
}

.learning__grid > li {
  display: flex;
}

/* A dashed edge says "under construction"; it turns solid on hover and focus. */
.learn {
  --accent: var(--cream);
  --accent-text: var(--accent);
  --glow: transparent;
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  padding: 1.4rem;
  border: 1px dashed var(--line);
  border-radius: 16px;
  background: var(--ink);
  overflow: hidden;
  outline: none;
  transition:
    border-color 0.35s var(--ease-out),
    box-shadow 0.35s var(--ease-out),
    transform 0.35s var(--ease-out);
}

.learn:hover,
.learn:focus-visible {
  border-style: solid;
  border-color: var(--accent);
  box-shadow: 0 0 0 1px var(--accent), 0 0 24px var(--glow);
  transform: translateY(-4px);
}

.learn:focus-visible {
  outline: 3px solid var(--accent);
  outline-offset: 4px;
}

.learn__icon {
  display: flex;
  color: var(--accent-text);
}

.learn__icon :deep(.icon) {
  transition: transform 0.45s var(--ease-out), filter 0.45s var(--ease-out);
}

.learn:hover .learn__icon :deep(.icon),
.learn:focus-visible .learn__icon :deep(.icon) {
  filter: drop-shadow(0 0 10px var(--glow));
}

.learn__text {
  display: grid;
  gap: 0.3rem;
}

.learn__name {
  margin: 0;
  font-family: var(--font-display);
  font-size: 1.3rem;
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.02em;
}

.learn__tag {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--cream-dim);
  transition: color 0.3s;
}

.learn:hover .learn__tag,
.learn:focus-visible .learn__tag {
  color: var(--accent-text);
}

/* An indeterminate loading bar runs along the bottom edge: still learning,
   with no level or percentage claimed. */
.learn__bar {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 45%;
  height: 3px;
  background: linear-gradient(90deg, transparent, var(--accent-text), transparent);
  opacity: 0;
  transform: translateX(-100%);
  transition: opacity 0.3s;
}

.learn:hover .learn__bar,
.learn:focus-visible .learn__bar {
  opacity: 1;
  animation: learn-load 1.4s ease-in-out infinite;
}

@keyframes learn-load {
  to {
    transform: translateX(225%);
  }
}

/* React: cyan, the orbits spin around the core */
.learn--react {
  --accent: #61dafb;
  --glow: rgb(97 218 251 / 0.4);
}

.learn--react:hover :deep(.react-orbits),
.learn--react:focus-visible :deep(.react-orbits) {
  animation: orbit 4s linear infinite;
}

@keyframes orbit {
  to {
    transform: rotate(360deg);
  }
}

/* .NET (C#): purple, the badge pops */
.learn--dotnet {
  --accent: #7c5cff;
  --accent-text: #a891ff;
  --glow: rgb(124 92 255 / 0.45);
}

.learn--dotnet:hover .learn__icon :deep(.icon),
.learn--dotnet:focus-visible .learn__icon :deep(.icon) {
  transform: scale(1.15) rotate(-5deg);
}

/* Express.js: plain cream like its wordmark, a cursor blinks after "ex" */
.learn--express {
  --glow: rgb(243 235 223 / 0.25);
}

.learn--express:hover :deep(.ex-cursor),
.learn--express:focus-visible :deep(.ex-cursor) {
  animation: cursor-blink 0.9s steps(1) infinite;
}

@keyframes cursor-blink {
  50% {
    opacity: 1;
  }
}

/* n8n: pink, a signal runs through the workflow from node to node */
.learn--n8n {
  --accent: #ea4b71;
  --accent-text: #ff7d9b;
  --glow: rgb(234 75 113 / 0.4);
}

.learn--n8n:hover :deep(.n8n-node),
.learn--n8n:focus-visible :deep(.n8n-node) {
  animation: node-flow 1.5s ease-in-out infinite;
  animation-delay: calc(var(--n) * 0.25s);
}

.learn--n8n:hover :deep(.n8n-link),
.learn--n8n:focus-visible :deep(.n8n-link) {
  animation: link-draw 1.5s ease-in-out infinite;
  animation-delay: calc(var(--n) * 0.25s);
}

@keyframes node-flow {
  0%,
  60%,
  100% {
    fill: var(--ink);
  }
  25% {
    fill: #ea4b71;
  }
}

@keyframes link-draw {
  0% {
    stroke-dashoffset: 20;
  }
  40%,
  100% {
    stroke-dashoffset: 0;
  }
}

/* --- Layout --- */
/* Phones: icon beside the text, so the long list stays short. */
@media (max-width: 39.99rem) {
  .skill:not(.skill--communication) {
    flex-direction: row;
    justify-content: flex-start;
    align-items: center;
    gap: 1.25rem;
    min-height: 0;
    padding: 1.15rem 1.25rem;
  }

  .skill:not(.skill--communication) .skill__icons {
    flex: none;
  }

  .skill:not(.skill--communication) .skill__icons :deep(.icon) {
    width: 2.5rem;
    height: 2.5rem;
  }

  .skill__name {
    font-size: 1.3rem;
  }

  .learn {
    flex-direction: row;
    align-items: center;
    gap: 1.25rem;
    padding: 1.15rem 1.25rem;
  }

  .learn__icon :deep(.icon) {
    width: 2.5rem;
    height: 2.5rem;
  }
}

@media (min-width: 40rem) {
  .skills__grid,
  .learning__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .skill--communication {
    grid-column: span 2;
  }
}

@media (min-width: 60rem) {
  .skills__grid,
  .learning__grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  .skill--communication {
    grid-column: 1 / span 2;
    grid-row: span 2;
  }

  .skill--git,
  .skill--docker,
  .skill--mysql,
  .skill--sqlite {
    grid-column: span 2;
    flex-direction: row;
    justify-content: flex-start;
    align-items: center;
    gap: 1.5rem;
    min-height: 8rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .skill:hover,
  .skill:focus-visible,
  .learn:hover,
  .learn:focus-visible {
    transform: none;
    animation: none;
  }

  .learning__dot {
    animation: none;
  }
}
</style>
