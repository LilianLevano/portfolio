# Lilian Levano – portfolio

Statische portfoliosite van Lilian Levano.
Gebouwd met Vue 3, Vite en JavaScript. Geen backend, geen accounts, geen API-sleutels.

## Vereisten

- Node.js 24 LTS (zie `.nvmrc`)
- Docker met Docker Compose, alleen om de site op de server te draaien

## Commando's

```bash
npm install       # dependencies installeren (gebruikt package-lock.json)
npm run dev       # ontwikkelserver op http://localhost:5173
npm run build     # productiebuild naar dist/
npm run preview   # productiebuild lokaal bekijken op http://localhost:4173
npm test          # unit tests (Vitest): vertalingen, taalkeuze en projectdata
```

## Talen

De site bestaat in het Nederlands (standaard), het Frans en het Engels.
De taal kiezen gaat met de knoppen in de header, of met een link:

- `https://lilianlevano.com/?lang=nl`
- `https://lilianlevano.com/?lang=fr`
- `https://lilianlevano.com/?lang=en`

Een `?lang=`-link gaat voor op een taal die de bezoeker eerder koos. Na een
wissel toont de adresbalk de gekozen taal, zodat een gekopieerde link die taal houdt.

## Structuur

- `src/components/`: secties (`HeroSection`, `AboutSection`, `SkillsSection`,
  `ProjectsSection`, `InterestsSection`, `ContactSection`) plus `SiteHeader`,
  `SiteFooter`, `LanguageSwitcher`, `SkillIcon`, `GamesCarousel` en `ProjectCards`
  (de projectkaarten, die in 3D kantelen onder de muis)
- `src/i18n/`: alle teksten in `nl.js`, `fr.js` en `en.js`; `index.js` kiest de taal
  (`?lang=`, dan `localStorage`, dan Nederlands) en zet `<html lang>`, titel en meta description
- `src/data/links.js`: projectlinks, technieken, gamecovers, de goedgekeurde contactgegevens
  (e-mail, LinkedIn, GitHub), het cv per taal en het demo-account voor de adminpanelen
- `public/cv/`: het cv als pdf in het Nederlands, Frans en Engels; de site linkt het cv
  in de taal die de bezoeker leest
- `src/assets/projects/`: screenshots van de projecten (zie de README in die map)
- `src/directives/reveal.js`: scroll-animaties met IntersectionObserver
  (uitgeschakeld bij `prefers-reduced-motion`)

## Een project toevoegen

1. Voeg een object toe aan `PROJECTS` in `src/data/links.js`: `id`, `site` (live
   website, de hoofdknop) en/of `repo` (GitHub), `stack`, en optioneel `accent`.
   Heeft de site een adminpaneel, zet dan `demo: true`: de kaart toont het
   demo-account uit `DEMO_ACCOUNT` (hetzelfde voor al mijn sites), met kopieerknoppen.
   Een screenshot van de header gaat naar `src/assets/projects/<id>.webp`
   (zie de README in die map).
2. Zet de teksten onder `projects.items.<id>` in `src/i18n/nl.js`, `fr.js` en `en.js`:
   `title`, `type`, `description` en optioneel `note` (een korte vermelding op de kaart)
   en `role`, `challenge`, `learned` (mijn rol, de uitdaging, wat ik leerde).
3. `npm test` controleert dat elke taal de teksten heeft. De kaarten staan in een
   raster van twee kolommen (één op een smal scherm).

## Een skill toevoegen

Voeg de skill toe aan de lijst in `src/components/SkillsSection.vue` (met een icoon
uit `SkillIcon.vue`) en zet `name`, `tag` en optioneel `chips` onder
`skills.items.<id>` in de drie taalbestanden.

## Deploy

De site draait in Docker op een eigen server, achter Cloudflare:

```bash
docker compose up -d --build
```

De `Dockerfile` bouwt de site met Node 24 (`npm ci` en `npm run build`) en serveert
`dist/` met nginx. `docker-compose.yml` publiceert die op poort 8002 van de server;
Cloudflare verbindt het domein met die poort.
