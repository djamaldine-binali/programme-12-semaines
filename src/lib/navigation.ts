import { program } from '../data/program'

export type ScreenEnter = 'fade' | 'push' | 'back' | 'sheet'

const sessionRoutes = [
  ...Object.keys(program.sessions).map((id) => `/seance/${id}`),
  '/course',
  '/course/facile',
  '/marche',
  '/routine/posture',
  '/routine/etirements',
]

const childRoutes = ['/bibliotheque', '/repas/courses', '/repas/placard', '/suivi', '/bilan', '/eau', '/reglages']

/** Full-screen routes, without the tab bar. */
export function isSessionRoute(route: string): boolean {
  return sessionRoutes.includes(route) || /^\/eau\/rappel\/\d+$/.test(route)
}

/** 0 for a tab, 1 for a screen pushed from a tab, 2 for a screen pushed from that one. Unknown routes show Today. */
export function routeDepth(route: string): number {
  if (/^\/bibliotheque\/./.test(route)) return 2
  if (childRoutes.includes(route) || route.startsWith('/repas/recette/')) return 1
  return 0
}

export function screenEnter(from: string, to: string): ScreenEnter {
  if (isSessionRoute(to)) return 'sheet'
  if (isSessionRoute(from)) return 'fade'
  const fromDepth = routeDepth(from)
  const toDepth = routeDepth(to)
  if (toDepth > fromDepth) return 'push'
  if (toDepth < fromDepth) return 'back'
  return 'fade'
}

export type TabId = 'today' | 'sessions' | 'kitchen' | 'me'

interface Tab {
  id: TabId
  label: string
  /** The first path is the tab target, the others are screens that belong to it. */
  paths: string[]
}

export const tabs: Tab[] = [
  { id: 'today', label: "Aujourd'hui", paths: ['/'] },
  { id: 'sessions', label: 'Séances', paths: ['/programme', '/bibliotheque'] },
  { id: 'kitchen', label: 'Cuisine', paths: ['/repas'] },
  { id: 'me', label: 'Moi', paths: ['/moi', '/suivi', '/bilan', '/eau', '/reglages'] },
]

/** Unknown routes show Today, so its tab stays active. */
export function activeTab(route: string): TabId {
  return tabs.find((tab) => tab.paths.some((path) => route === path || route.startsWith(`${path}/`)))?.id ?? 'today'
}
