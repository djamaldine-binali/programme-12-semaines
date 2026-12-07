import { ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import cocon from './cocon.module.css'

type Back = { label: string; href: string } | { label: string; onClick: () => void }

interface ScreenHeaderProps {
  title: ReactNode
  eyebrow?: ReactNode
  subtitle?: ReactNode
  /** A child screen starts with a round back button to its parent. */
  back?: Back
  className?: string
  children?: ReactNode
}

export function ScreenHeader({ title, eyebrow, subtitle, back, className, children }: ScreenHeaderProps) {
  const backIcon = <ChevronLeft size={22} aria-hidden="true" />
  const backLabel = back && `Retour à ${back.label}`

  return (
    <header className={className ? `${cocon.header} ${className}` : cocon.header}>
      {back &&
        ('href' in back ? (
          <a href={back.href} className={cocon.back} aria-label={backLabel}>
            {backIcon}
          </a>
        ) : (
          <button type="button" className={cocon.back} aria-label={backLabel} onClick={back.onClick}>
            {backIcon}
          </button>
        ))}
      {eyebrow && <p className={cocon.eyebrow}>{eyebrow}</p>}
      <h1 className={back ? cocon.childTitle : undefined}>{title}</h1>
      {subtitle && <p className={cocon.subtitle}>{subtitle}</p>}
      {children}
    </header>
  )
}
