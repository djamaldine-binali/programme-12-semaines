import cocon from '../components/cocon.module.css'

interface ChoiceGroupProps<T extends string | number> {
  legend: string
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
  /** One option per line, for answers too long to sit side by side. */
  stacked?: boolean
}

export function ChoiceGroup<T extends string | number>({
  legend,
  options,
  value,
  onChange,
  stacked = false,
}: ChoiceGroupProps<T>) {
  const radios = options.map((option) => (
    <label key={option.value} className={stacked ? cocon.radioRow : cocon.segment}>
      <input
        type="radio"
        name={legend}
        className={stacked ? undefined : 'visually-hidden'}
        checked={option.value === value}
        onChange={() => onChange(option.value)}
      />
      {option.label}
    </label>
  ))

  return (
    <fieldset className={cocon.choices}>
      <legend>{legend}</legend>
      {stacked ? (
        <ul className={cocon.list}>
          {radios.map((radio) => (
            <li key={radio.key}>{radio}</li>
          ))}
        </ul>
      ) : (
        <div className={cocon.segmented}>{radios}</div>
      )}
    </fieldset>
  )
}
