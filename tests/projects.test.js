import { describe, it, expect } from 'vitest'
import { readdirSync } from 'node:fs'
import { messages, LOCALES } from '../src/i18n/index.js'
import { PROJECTS, CV, EMAIL, LINKS, DEMO_ACCOUNT } from '../src/data/links.js'
import { existsSync } from 'node:fs'

describe('projects data', () => {
  it('gives every project a unique id', () => {
    const ids = PROJECTS.map((p) => p.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('gives every project a site or a repository, as https links', () => {
    for (const project of PROJECTS) {
      const links = [project.site, project.repo].filter(Boolean)
      expect(links.length, project.id).toBeGreaterThan(0)
      for (const link of links) expect(new URL(link).protocol, `${project.id}: ${link}`).toBe('https:')
    }
  })

  it('names every screenshot in src/assets/projects after a project', () => {
    const ids = PROJECTS.map((p) => p.id)
    const shots = readdirSync(new URL('../src/assets/projects/', import.meta.url)).filter((file) =>
      /\.(webp|png|jpe?g|avif)$/i.test(file),
    )
    for (const file of shots) expect(ids, file).toContain(file.replace(/\.[^.]+$/, ''))
  })

  it('shows the demo account only on projects with a live site', () => {
    expect(DEMO_ACCOUNT.email).toMatch(/^[^@\s]+@[^@\s]+\.[a-z]+$/)
    expect(DEMO_ACCOUNT.password.length).toBeGreaterThan(0)
    for (const project of PROJECTS.filter((p) => p.demo)) {
      expect(project.site, project.id).toMatch(/^https:\/\//)
    }
  })

  it('has a title, type and description (plus only known optional texts) for every project in every language', () => {
    for (const locale of LOCALES) {
      for (const { id } of PROJECTS) {
        const keys = Object.keys(messages[locale].projects.items[id] ?? {})
        expect(keys, `${locale}: ${id}`).toEqual(expect.arrayContaining(['title', 'type', 'description']))
        expect(['title', 'type', 'description', 'note', 'role', 'challenge', 'learned'], `${locale}: ${id}`).toEqual(
          expect.arrayContaining(keys),
        )
      }
    }
  })
})

describe('contact data', () => {
  it('has a CV file in public/ for every language of the site', () => {
    for (const locale of LOCALES) {
      expect(CV[locale], locale).toMatch(/^\/cv\/.+\.pdf$/)
      expect(existsSync(new URL(`../public${CV[locale]}`, import.meta.url)), CV[locale]).toBe(true)
    }
  })

  it('links the e-mail address', () => {
    expect(LINKS.email).toBe(`mailto:${EMAIL}`)
  })
})
