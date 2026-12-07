export type ScreenEnter = 'fade' | 'push' | 'back' | 'sheet'

const sessionRoutes = [
  '/seance/A',
  '/seance/B',
  '/course',
  '/fractionne',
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
