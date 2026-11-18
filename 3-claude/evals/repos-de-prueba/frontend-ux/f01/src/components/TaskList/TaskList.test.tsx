import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TaskList } from './TaskList'

describe('TaskList', () => {
  it('avisa cuando no hay tareas', () => {
    render(<TaskList tareas={[]} />)
    expect(screen.getByText('No hay tareas todavía.')).toBeInTheDocument()
  })

  it('muestra una fila por tarea', () => {
    render(<TaskList tareas={['Tarea 1', 'Tarea 2']} />)
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
  })
})
