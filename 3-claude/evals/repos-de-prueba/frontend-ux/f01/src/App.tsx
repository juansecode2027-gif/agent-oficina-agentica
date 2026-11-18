import { useState } from 'react'
import styles from './App.module.css'
import { Button } from './components/Button'
import { TaskList } from './components/TaskList'

export function App() {
  const [tareas, setTareas] = useState<string[]>([])
  const [guardando, setGuardando] = useState(false)

  function guardarTarea() {
    setGuardando(true)
    // Simula una llamada al servidor que tarda un momento.
    setTimeout(() => {
      setTareas((actuales) => [...actuales, `Tarea ${actuales.length + 1}`])
      setGuardando(false)
    }, 800)
  }

  return (
    <main className={styles.pagina}>
      <h1 className={styles.titulo}>Tareas Aurora</h1>
      <p className={styles.estado} aria-live="polite">
        {guardando ? 'Guardando…' : `${tareas.length} tareas`}
      </p>
      <Button onClick={guardarTarea}>Guardar tarea</Button>
      <TaskList tareas={tareas} />
    </main>
  )
}
