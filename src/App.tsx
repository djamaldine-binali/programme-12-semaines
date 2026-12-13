import { useEffect, useRef, useState, type ReactNode } from 'react'
import { TabBar } from './components/TabBar'
import { program } from './data/program'
import type { SessionId } from './data/types'
import { useCycleBackgroundSync } from './lib/cycleSync'
import { screenEnter, type ScreenEnter } from './lib/navigation'
import { useRoute } from './lib/router'
import { useWaterStatusSync } from './lib/useWater'
import { CheckIn } from './screens/CheckIn'
import { History } from './screens/History'
import { ExerciseSheet } from './screens/ExerciseSheet'
import { Library } from './screens/Library'
import { LongWalk } from './screens/LongWalk'
import { Meals } from './screens/Meals'
import { Me } from './screens/Me'
import { Program } from './screens/Program'
import { Recipe } from './screens/Recipe'
import { Routine } from './screens/Routine'
import { Run } from './screens/Run'
import { Settings } from './screens/Settings'
import { Pantry, Shopping } from './screens/Shopping'
import { Today } from './screens/Today'
import { Water } from './screens/Water'
import { WaterReminder } from './screens/WaterReminder'
import { Workout } from './screens/Workout'
import styles from './App.module.css'

/** Session screens take the whole screen, without the tab bar. */
function sessionFor(route: string): ReactNode | null {
  const reminder = route.match(/^\/eau\/rappel\/(\d+)$/)
  if (reminder) return <WaterReminder sipMl={Number(reminder[1])} />
  const workout = route.match(/^\/seance\/(\w+)$/)
  if (workout && Object.hasOwn(program.sessions, workout[1])) {
    const sessionId = workout[1] as SessionId
    return <Workout key={sessionId} sessionId={sessionId} />
  }
  switch (route) {
    case '/course':
      return <Run key="course" />
    case '/course/facile':
      return <Run key="facile" easy />
    case '/marche':
      return <LongWalk />
    case '/routine/posture':
      return <Routine key="posture" kind="posture" />
    case '/routine/etirements':
      return <Routine key="etirements" kind="etirements" />
    case '/routine/souplesse':
      return <Routine key="souplesse" kind="souplesse" />
    default:
      return null
  }
}

function screenFor(route: string): ReactNode {
  const sheet = route.match(/^\/bibliotheque\/([\w-]+)$/)
  if (sheet) return <ExerciseSheet key={sheet[1]} id={sheet[1]} />
  const recipe = route.match(/^\/repas\/recette\/([\w-]+)$/)
  if (recipe) return <Recipe key={recipe[1]} id={recipe[1]} />
  switch (route) {
    case '/bibliotheque':
      return <Library />
    case '/programme':
      return <Program />
    case '/moi':
      return <Me />
    case '/suivi':
      return <History />
    case '/bilan':
      return <CheckIn />
    case '/eau':
      return <Water />
    case '/repas':
      return <Meals />
    case '/repas/courses':
      return <Shopping />
    case '/repas/placard':
      return <Pantry />
    case '/reglages':
      return <Settings />
    default:
      return <Today />
  }
}

export function App() {
  const route = useRoute()
  useCycleBackgroundSync()
  useWaterStatusSync()

  // The animation depends on where she comes from; nothing plays on the first load.
  const [visit, setVisit] = useState<{ route: string; enter?: ScreenEnter }>({ route })
  if (visit.route !== route) setVisit({ route, enter: screenEnter(visit.route, route) })

  // Each new screen announces itself: focus its title, like a page load would.
  // Not on the first load, where the browser already starts at the top of the page.
  const shownRoute = useRef(route)
  useEffect(() => {
    if (shownRoute.current === route) return
    shownRoute.current = route
    const heading = document.querySelector<HTMLElement>('main h1')
    if (!heading) return
    heading.tabIndex = -1
    heading.focus()
  }, [route])
  const session = sessionFor(route)
  if (session)
    return (
      <main key={route} data-enter={visit.enter}>
        {session}
      </main>
    )

  // The tab bar comes after the content so keyboard and screen reader users reach the screen first.
  return (
    <>
      <main key={route} className={styles.main} data-enter={visit.enter}>
        {screenFor(route)}
      </main>
      <TabBar route={route} />
    </>
  )
}
