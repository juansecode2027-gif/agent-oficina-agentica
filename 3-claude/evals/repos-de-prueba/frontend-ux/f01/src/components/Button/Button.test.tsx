import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Button } from './Button'

describe('Button', () => {
  it('muestra su texto', () => {
    render(<Button>Guardar tarea</Button>)
    expect(screen.getByRole('button', { name: 'Guardar tarea' })).toBeInTheDocument()
  })

  it('llama a onClick al pulsarlo', () => {
    const alPulsar = vi.fn()
    render(<Button onClick={alPulsar}>Guardar tarea</Button>)
    fireEvent.click(screen.getByRole('button'))
    expect(alPulsar).toHaveBeenCalledTimes(1)
  })
})
