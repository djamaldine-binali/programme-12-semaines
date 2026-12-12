import cocon from '../components/cocon.module.css'
import { ScreenHeader } from '../components/ScreenHeader'
import { meals } from '../data/meals'
import { forServings } from '../lib/meals'
import { goBack } from '../lib/router'
import { useAppState } from '../state/appStateContext'
import styles from './Meals.module.css'
import { ServingsChoice } from './ServingsChoice'

// A recipe opens from Today or from Kitchen: go back to whichever it was.
const back = { onClick: () => goBack('/repas') }

export function Recipe({ id }: { id: string }) {
  const { state } = useAppState()
  const servings = state.settings.servings

  if (!Object.hasOwn(meals.recipes, id)) {
    return (
      <>
        <ScreenHeader back={back} title="Recette introuvable" />
        <div className={cocon.sheet}>
          <a href="#/repas" className={cocon.button}>
            Voir les repas de la semaine
          </a>
        </div>
      </>
    )
  }

  const recipe = meals.recipes[id]
  const details = [`${recipe.minutes} min`, recipe.equipment].filter(Boolean).join(', ')

  return (
    <>
      <ScreenHeader back={back} eyebrow={details} title={recipe.title} />

      <article className={cocon.sheet}>
        <div className={cocon.section}>
          <ServingsChoice />
          {recipe.yield && <p className={`${cocon.soft} ${styles.yield}`}>{forServings(recipe.yield, servings)}</p>}
        </div>

        <section className={cocon.section} aria-labelledby="ingredients-title">
          <h2 id="ingredients-title">Ingrédients</h2>
          <ul className={cocon.list}>
            {recipe.ingredients.map((ingredient) => (
              <li key={ingredient.one} className={cocon.row}>
                {forServings(ingredient, servings)}
              </li>
            ))}
          </ul>
        </section>

        {recipe.steps.length > 0 && (
          <section className={cocon.section} aria-labelledby="steps-title">
            <h2 id="steps-title">Étapes</h2>
            <ol className={styles.steps}>
              {recipe.steps.map((step) => (
                <li key={step}>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {recipe.note && <p className={`${cocon.note} ${styles.after}`}>{recipe.note}</p>}
      </article>
    </>
  )
}
