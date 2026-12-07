import { ref, readonly } from 'vue'
import nl from './nl.js'
import fr from './fr.js'
import en from './en.js'

export const messages = { nl, fr, en }
export const LOCALES = ['nl', 'fr', 'en']
export const DEFAULT_LOCALE = 'nl'
export const STORAGE_KEY = 'portfolio-locale'
// A link such as https://lilianlevano.com/?lang=fr opens the site in that language.
export const URL_PARAM = 'lang'

export function isLocale(value) {
  return LOCALES.includes(value)
}

// Looks up a dot-separated key ("hero.title"); falls back to Dutch, then to the key itself.
export function translate(locale, key) {
  const lookup = (dict) =>
    key.split('.').reduce((node, part) => (node == null ? undefined : node[part]), dict)
  const value = lookup(messages[locale])
  if (value !== undefined) return value
  const fallback = lookup(messages[DEFAULT_LOCALE])
  return fallback !== undefined ? fallback : key
}

// Storage can be missing or throw (private mode, blocked site data).
export function readStoredLocale(storage) {
  try {
    const value = storage?.getItem(STORAGE_KEY)
    return isLocale(value) ? value : null
  } catch {
    return null
  }
}

export function writeStoredLocale(storage, locale) {
  try {
    storage?.setItem(STORAGE_KEY, locale)
    return true
  } catch {
    return false
  }
}

// "?lang=fr" → "fr"; a missing or unknown value → null.
export function readUrlLocale(search) {
  try {
    const value = new URLSearchParams(search ?? '').get(URL_PARAM)?.toLowerCase()
    return isLocale(value) ? value : null
  } catch {
    return null
  }
}

// The same address with ?lang=<locale>, keeping the other parameters and the #hash.
export function urlWithLocale(href, locale) {
  const url = new URL(href)
  url.searchParams.set(URL_PARAM, locale)
  return url.href
}

// A ?lang= link wins, then a language chosen on an earlier visit, then Dutch.
export function resolveInitialLocale(storage, search = '') {
  return readUrlLocale(search) ?? readStoredLocale(storage) ?? DEFAULT_LOCALE
}

export function applyDocumentLocale(doc, locale) {
  if (!doc) return
  doc.documentElement.lang = locale
  doc.title = translate(locale, 'meta.title')
  const description = doc.querySelector('meta[name="description"]')
  if (description) description.setAttribute('content', translate(locale, 'meta.description'))
}

function getStorage() {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null
  } catch {
    return null
  }
}

function currentSearch() {
  return typeof window !== 'undefined' ? window.location.search : ''
}

// After a switch, the address bar shows the chosen language, so a copied link keeps it.
function showLocaleInUrl(next) {
  try {
    window.history.replaceState(window.history.state, '', urlWithLocale(window.location.href, next))
  } catch {
    // No window or history (tests, very old browsers): the switch still works.
  }
}

const locale = ref(resolveInitialLocale(getStorage(), currentSearch()))

export function setLocale(next) {
  if (!isLocale(next)) return
  locale.value = next
  writeStoredLocale(getStorage(), next)
  applyDocumentLocale(typeof document !== 'undefined' ? document : null, next)
  showLocaleInUrl(next)
}

export function initLocale() {
  applyDocumentLocale(typeof document !== 'undefined' ? document : null, locale.value)
}

export function useI18n() {
  return {
    locale: readonly(locale),
    t: (key) => translate(locale.value, key),
    setLocale,
  }
}
