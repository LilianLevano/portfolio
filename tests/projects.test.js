import { describe, it, expect } from 'vitest'
import { readdirSync } from 'node:fs'
import { messages, LOCALES } from '../src/i18n/index.js'
import { PROJECTS } from '../src/data/links.js'
import { stepAngle, radiusFactor, snapAngle, frontIndex, angleFor, facing } from '../src/utils/ring.js'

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

  it('has a title, type and description (and at most a note) for every project in every language', () => {
    for (const locale of LOCALES) {
      for (const { id } of PROJECTS) {
        const keys = Object.keys(messages[locale].projects.items[id] ?? {})
        expect(keys, `${locale}: ${id}`).toEqual(expect.arrayContaining(['title', 'type', 'description']))
        expect(['title', 'type', 'description', 'note'], `${locale}: ${id}`).toEqual(expect.arrayContaining(keys))
      }
    }
  })
})

describe('ring geometry', () => {
  it('spreads the cards evenly around the circle', () => {
    expect(stepAngle(4)).toBe(90)
    expect(stepAngle(10)).toBe(36)
  })

  it('puts a single card on the axis', () => {
    expect(radiusFactor(0)).toBe(0)
    expect(radiusFactor(1)).toBe(0)
  })

  it('moves cards further out as projects are added, without overlap', () => {
    for (let count = 3; count <= 40; count++) {
      // The side of the polygon the cards sit on must be wider than one card.
      const side = 2 * radiusFactor(count) * Math.tan(Math.PI / count)
      expect(side, `${count} cards`).toBeGreaterThan(1)
      expect(radiusFactor(count + 1)).toBeGreaterThanOrEqual(radiusFactor(count))
    }
  })

  it('finds the card in front, also past a full turn or backwards', () => {
    expect(frontIndex(0, 4)).toBe(0)
    expect(frontIndex(44, 4)).toBe(0)
    expect(frontIndex(46, 4)).toBe(1)
    expect(frontIndex(-90, 4)).toBe(3)
    expect(frontIndex(720 + 180, 4)).toBe(2)
  })

  it('snaps to the nearest card', () => {
    expect(snapAngle(44, 4)).toBe(0)
    expect(snapAngle(46, 4)).toBe(90)
    expect(snapAngle(-46, 4)).toBe(-90)
  })

  it('turns the short way round to a card', () => {
    expect(angleFor(0, 350, 4)).toBe(360)
    expect(angleFor(3, 0, 4)).toBe(-90)
    expect(angleFor(1, 1000, 4)).toBe(1170)
  })

  it('knows how much each card faces the visitor', () => {
    expect(facing(0, 0, 4)).toBe(1)
    expect(facing(1, 0, 4)).toBeCloseTo(0)
    expect(facing(2, 0, 4)).toBe(0)
    expect(facing(1, 90, 4)).toBe(1)
  })
})
