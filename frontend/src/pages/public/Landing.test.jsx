import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'

import Landing from './Landing'

vi.mock('../../hooks/useAuth', () => ({ default: () => ({ user: null }) }))

describe('Landing', () => {
  it('shows the sticker sequence and natural copy', () => {
    const { container } = render(
      <MemoryRouter>
        <Landing />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: 'Nobody buys the same gift twice.' })).toBeInTheDocument()
    expect(screen.getByText('See what’s taken')).toBeInTheDocument()
    expect(screen.getByText('Reserved by Dina')).toBeInTheDocument()
    expect(screen.getByText('A sample list, made for imagining.')).toBeInTheDocument()
    expect(screen.queryByText('Watch one peel')).not.toBeInTheDocument()
    expect(container.querySelector('.landing-sheet__heading')).not.toBeInTheDocument()
    expect(container.querySelector('.landing-sticker--book')).toBeInTheDocument()
    expect(container.querySelector('.landing-sticker--ghost')).toBeInTheDocument()

    const sequence = screen.getByLabelText('How Yourz Gift works')
    expect(sequence.querySelectorAll('article')).toHaveLength(3)
    expect(within(sequence).getByText('Still waiting')).toBeInTheDocument()
  })
})
