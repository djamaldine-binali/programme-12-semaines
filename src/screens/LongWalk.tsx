import cocon from '../components/cocon.module.css'
import { GuidedSession } from '../components/GuidedSession'
import { program } from '../data/program'
import { LONG_WALK_S } from '../lib/activities'
import { walkPhases } from '../lib/guidedPhases'

export function LongWalk() {
  return (
    <GuidedSession
      title="Marche"
      finishedTitle="Marche terminée"
      kind="marche_longue"
      phases={walkPhases(LONG_WALK_S)}
      offerStretch={false}
      heading={<h1>Marche de {LONG_WALK_S / 60} min</h1>}
      intro={<p className={cocon.soft}>{program.rules.deload_rule}</p>}
    />
  )
}
