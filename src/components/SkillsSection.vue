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
  { id: 'learning', icons: ['learning'] },
  { id: 'docker', icons: ['docker'] },
  { id: 'mysql', icons: ['database'] },
  { id: 'sqlite', icons: ['database'] },
]

const variants = ['up', 'scale', 'up', 'scale', 'up', 'scale', 'up', 'right', 'left', 'right']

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

/* --- Currently learning: violet accents, the loading bar fills up --- */
.skill--learning {
  --accent: #b48cff;
  --accent-text: #cdb2ff;
  --glow: rgb(180 140 255 / 0.4);
}

.skill--learning .skill__icons {
  color: var(--accent-text);
}

.skill--learning:hover :deep(.load-fill),
.skill--learning:focus-visible :deep(.load-fill) {
  transform: scaleX(1);
}

.skill--learning:hover :deep(.load-spark),
.skill--learning:focus-visible :deep(.load-spark) {
  animation: spark 0.8s ease-in-out infinite alternate;
}

.skill--learning:hover .skill__icons :deep(.icon),
.skill--learning:focus-visible .skill__icons :deep(.icon) {
  filter: drop-shadow(0 0 10px rgb(180 140 255 / 0.8));
}

@keyframes spark {
  from {
    opacity: 0.2;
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
}

@media (min-width: 40rem) {
  .skills__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .skill--communication,
  .skill--docker {
    grid-column: span 2;
  }
}

@media (min-width: 60rem) {
  .skills__grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  .skill--communication {
    grid-column: 1 / span 2;
    grid-row: span 2;
  }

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
  .skill:focus-visible {
    transform: none;
    animation: none;
  }
}
</style>
