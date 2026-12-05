<script setup>
import { useI18n } from '../i18n/index.js'
import ProjectsRing from './ProjectsRing.vue'

const { t } = useI18n()
</script>

<template>
  <section id="projects" class="section projects" aria-labelledby="projects-title">
    <div class="container">
      <header class="section-head" v-reveal="'left'">
        <p class="kicker">03 · {{ t('projects.kicker') }}</p>
        <h2 id="projects-title" class="section-title">{{ t('projects.title') }}</h2>
        <p class="section-intro">{{ t('projects.intro') }}</p>
      </header>

      <ProjectsRing v-reveal="'up'" />
    </div>
  </section>
</template>
