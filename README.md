# Lilian Levano – portfolio

Statische portfoliosite van Lilian Levano.
Gebouwd met Vue 3, Vite en JavaScript. Geen backend, geen accounts, geen API-sleutels.

## Vereisten

- Node.js 24 LTS (zie `.nvmrc`)

## Commando's

```bash
npm install       # dependencies installeren (gebruikt package-lock.json)
npm run dev       # ontwikkelserver op http://localhost:5173
npm run build     # productiebuild naar dist/
npm run preview   # productiebuild lokaal bekijken op http://localhost:4173
npm test          # unit tests (Vitest) voor de vertaallogica
```

## Structuur

- `src/components/`: secties (`HeroSection`, `AboutSection`, `SkillsSection`,
  `ProjectsSection`, `InterestsSection`, `ContactSection`) plus `SiteHeader`,
  `SiteFooter`, `LanguageSwitcher`, `SkillIcon`, `GamesCarousel` en `ProjectsRing`
  (de draaiende 3D-ring met de projecten)
- `src/utils/ring.js`: de geometrie van die ring (straal, hoeken, kaart vooraan)
- `src/i18n/`: alle teksten in `nl.js` (standaard), `fr.js` en `en.js`; `index.js`
  bewaart de taalkeuze in `localStorage` en zet `<html lang>`, titel en meta description
- `src/data/links.js`: projectlinks, technieken, gamecovers en de goedgekeurde contactlinks
- `src/directives/reveal.js`: scroll-animaties met IntersectionObserver
  (uitgeschakeld bij `prefers-reduced-motion`)

## Een project toevoegen

1. Voeg een object toe aan `PROJECTS` in `src/data/links.js`: `id`, `site` (live
   website, de hoofdknop) en/of `repo` (GitHub), `stack`, en optioneel `accent`.
   Een screenshot van de header gaat naar `src/assets/projects/<id>.webp`
   (zie de README in die map).
2. Zet de teksten onder `projects.items.<id>` in `src/i18n/nl.js`, `fr.js` en `en.js`:
   `title`, `type`, `description` en optioneel `note` (een korte vermelding op de kaart).
3. `npm test` controleert dat elke taal de teksten heeft. De ring past zijn straal
   automatisch aan het aantal projecten aan.

## Deploy

Netlify: build command `npm run build`, publish directory `dist`.
