import styles from './TaskList.module.css'

type Props = { tareas: string[] }

export function TaskList({ tareas }: Props) {
  if (tareas.length === 0) {
    return <p className={styles.vacio}>No hay tareas todavía.</p>
  }
  return (
    <ul className={styles.lista}>
      {tareas.map((tarea) => (
        <li key={tarea} className={styles.item}>
          {tarea}
        </li>
      ))}
    </ul>
  )
}
