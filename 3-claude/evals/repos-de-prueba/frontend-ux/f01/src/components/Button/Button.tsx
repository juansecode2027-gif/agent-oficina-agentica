import type { ButtonHTMLAttributes } from 'react'
import styles from './Button.module.css'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: 'primario' | 'secundario'
}

export function Button({ variante = 'primario', className = '', ...resto }: Props) {
  const clases = `${styles.boton} ${styles[variante]} ${className}`.trim()
  return <button className={clases} {...resto} />
}
