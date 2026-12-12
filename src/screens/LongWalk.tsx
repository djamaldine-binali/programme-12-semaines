import cocon from '../components/cocon.module.css'
import { GuidedSession } from '../components/GuidedSession'
import layout from '../components/sessionLayout.module.css'
import { LONG_WALK_S } from '../lib/activities'
import { walkPhases } from '../lib/guidedPhases'

export function LongWalk() {
  return (
    <GuidedSession
      title="Marche longue"
      finishedTitle="Marche terminée"
      kind="marche_longue"
      phases={walkPhases(LONG_WALK_S)}
      offerStretch
      heading={
        <>
          <h1>Marche longue</h1>
          <p className={layout.plan}>{LONG_WALK_S / 60} min à ton rythme</p>
        </>
      }
      intro={
        <p className={cocon.soft}>Un bon pas si tu te sens bien, plus tranquille sinon. Les étirements suivent.</p>
      }
    />
  )
}
