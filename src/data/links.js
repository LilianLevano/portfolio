// Approved public contact details only. No phone number on the page itself
// (the CVs do carry one).
export const EMAIL = 'lilian.levano6@gmail.com'

export const LINKS = {
  email: `mailto:${EMAIL}`,
  linkedin: 'https://www.linkedin.com/in/lilian-levano-3a1bb33b8',
  github: 'https://github.com/LilianLevano',
}

// The CV in each language of the site, in public/cv/. The site links the one
// matching the language the visitor is reading.
export const CV = {
  nl: '/cv/CV_lilian_levano_nl.pdf',
  fr: '/cv/CV_lilian_levano_fr.pdf',
  en: '/cv/CV_lilian_levano_en.pdf',
}

// Demo account I created for visitors on my sites that have an admin area.
// It is public on purpose: the cards of projects with `demo: true` show it.
export const DEMO_ACCOUNT = { email: 'testadmin@test.com', password: 'Password1234' }

// Projects shown as 3D cards, in this order. Texts live in src/i18n; this
// file only holds language-independent data.
//
// To add a project: add an entry below, then its title, type and description
// under projects.items.<id> in src/i18n/nl.js, fr.js and en.js (npm test checks
// that every language has them). Optional there: `note`, a short notice on the
// card, and `role`, `challenge` and `learned`, shown as a small list.
//   site     live website: the card's main button (optional)
//   repo     GitHub repository: secondary link (optional, but give site or repo)
//   stack    techniques, shown as tags
//   accent   'red' | 'ink' | 'cream', colours the card's cover (optional)
//   demo     true when the site has an admin area: the card shows DEMO_ACCOUNT
// A screenshot of the site's header goes in src/assets/projects/<id>.webp
// (or .png/.jpg/.avif); without one the card shows a drawn page instead.
export const PROJECTS = [
  {
    id: 'pagestock',
    site: 'https://pagestock.lilianlevano.com/',
    repo: 'https://github.com/LilianLevano/pagestock',
    stack: ['Java', 'Spring Boot', 'Spring Security', 'JWT', 'MySQL', 'Laravel', 'Blade', 'Tailwind CSS'],
    accent: 'red',
    demo: true,
  },
  {
    id: 'comichub',
    site: 'https://comichub.lilianlevano.com/',
    repo: 'https://github.com/LilianLevano/comichub',
    stack: ['PHP', 'Laravel', 'Blade', 'SQLite', 'Tailwind CSS'],
    accent: 'ink',
    demo: true,
  },
  {
    id: 'telify',
    site: 'https://telify.lilianlevano.com/',
    repo: 'https://github.com/LilianLevano/StaticWebProjectWebShop',
    stack: ['HTML', 'CSS', 'Responsive design'],
    accent: 'cream',
  },
  {
    id: 'brussels',
    site: 'https://brusselsexplorer.lilianlevano.com/',
    repo:'https://github.com/LilianLevano/Project-Dynamic-Web',
    stack: ['HTML', 'CSS', 'JavaScript', 'Fetch API', 'LocalStorage', 'Open data'],
    accent: 'ink',
  },
  {
    // Not online: only the code on GitHub.
    id: 'aquafin',
    repo: 'https://github.com/LilianLevano/aquafin-bestelapp',
    stack: ['PHP', 'Laravel', 'MySQL', 'Tailwind CSS'],
    accent: 'red',
  },
]

// Game covers in public/ (width/height are the files' own pixel sizes).
export const GAMES = [
  { id: 'zomboid', cover: '/zomboid.jpg', width: 191, height: 263 },
  { id: 'overwatch', cover: '/Overwatch_cover_art.jpg', width: 250, height: 357 },
  { id: 'lastOfUs', cover: '/thelastofus.jpg', width: 1200, height: 1800 },
  { id: 'arkham', cover: '/batman-arkham-game.jpg', width: 1920, height: 1080 },
  { id: 'zelda', cover: '/zelda.webp', width: 945, height: 1417 },
]
