import { ChevronRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import { CheckInCard } from '../components/CheckInCard'
import cocon from '../components/cocon.module.css'
import { CycleSettings } from '../components/CycleSettings'
import { ScreenHeader } from '../components/ScreenHeader'
import { program } from '../data/program'
import { describeCompleteWeeks, startedWeeks } from '../lib/progress'
import { currentSubscription, REMINDER_HOURS } from '../lib/push'
import { sessionContext } from '../lib/schedule'
import { useToday } from '../lib/useToday'
import { useWater } from '../lib/useWater'
import { formatLitres } from '../lib/water'
import { useAppState } from '../state/appStateContext'

function useRemindersOn(): boolean {
  const [on, setOn] = useState(false)
  useEffect(() => {
    void currentSubscription().then((subscription) => setOn(subscription !== null))
  }, [])
  return on
}

export function Me() {
  const { state } = useAppState()
  const today = useToday()
  const water = useWater(today)
  const remindersOn = useRemindersOn()
  const { week } = sessionContext(state.startDate, today)

  let waterDetail: string | undefined
  if (water.ready) {
    const reminders = remindersOn ? `, rappels de ${REMINDER_HOURS[0]} h à ${REMINDER_HOURS.at(-1)} h` : ''
    waterDetail = `${formatLitres(water.goalMl)} par jour${reminders}`
  }
  const links = [
    {
      href: '#/suivi',
      title: 'Suivi des séances',
      detail: state.startDate ? describeCompleteWeeks(startedWeeks(state.startDate, today, state.log)) : undefined,
    },
    { href: '#/eau', title: 'Eau', detail: waterDetail },
    { href: '#/reglages', title: 'Réglages', detail: 'Repos, sons, thème, sauvegarde' },
  ]

  return (
    <>
      <ScreenHeader title="Moi" subtitle="Ton cycle, ton bilan, tes rappels" />
      <div className={cocon.sheet}>
        <CycleSettings />

        {state.startDate && <CheckInCard checkIns={state.checkIns} week={week} />}

        <nav className={cocon.section} aria-label="Suivi, eau et réglages">
          <ul className={cocon.list}>
            {links.map((link) => (
              <li key={link.href}>
                <a href={link.href} className={cocon.rowLink}>
                  <span className={cocon.rowText}>
                    <span className={cocon.rowTitle}>{link.title}</span>
                    {link.detail && <span className={cocon.rowDetail}>{link.detail}</span>}
                  </span>
                  <ChevronRight size={18} aria-hidden="true" className={cocon.chevron} />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <section className={cocon.section} aria-labelledby="daily-title">
          <h2 id="daily-title">Au quotidien</h2>
          <ul className={cocon.list}>
            {program.daily_life.map((tip) => (
              <li key={tip.title} className={cocon.row}>
                <p className={cocon.rowTitle}>{tip.title}</p>
                <p className={cocon.soft}>{tip.text}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}
