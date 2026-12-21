import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import giftService from '../../services/giftService'
import GiftListForm from './GiftListForm'

vi.mock('../../services/giftService', () => ({
  default: {
    createList: vi.fn(),
    getList: vi.fn(),
    updateList: vi.fn(),
  },
}))

const renderCreateForm = () =>
  render(
    <MemoryRouter initialEntries={['/lists/new']}>
      <Routes>
        <Route path="/lists/new" element={<GiftListForm />} />
      </Routes>
    </MemoryRouter>,
  )

describe('GiftListForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    giftService.createList.mockResolvedValue({ data: { data: { id: 'list-1' } } })
  })

  it('creates a list with the same visibility and expiry fields', async () => {
    const user = userEvent.setup()
    renderCreateForm()

    expect(screen.getByRole('heading', { name: 'List details' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Cover and delivery' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Sharing and visibility' })).toBeInTheDocument()

    await user.type(screen.getByRole('textbox', { name: 'Title' }), 'My birthday')
    await user.selectOptions(screen.getByRole('combobox', { name: 'Occasion' }), 'birthday')
    await user.click(screen.getByRole('checkbox', { name: /keep this list active/i }))
    await user.click(screen.getByRole('checkbox', { name: /keep this list open indefinitely/i }))
    expect(screen.getByLabelText('Expires at')).toBeInTheDocument()
    await user.type(screen.getByLabelText('Expires at'), '2027-01-10T12:30')
    await user.click(screen.getByRole('button', { name: 'Create list' }))

    await waitFor(() => expect(giftService.createList).toHaveBeenCalledWith(expect.objectContaining({
      title: 'My birthday',
      occasion_type: 'birthday',
      is_active: false,
      never_expires: false,
      expires_at: expect.any(String),
    })))
  })

  it('updates the public header preview from list fields', async () => {
    const user = userEvent.setup()
    renderCreateForm()

    const preview = screen.getByRole('complementary', { name: 'Live list preview' })
    await user.type(screen.getByRole('textbox', { name: 'Title' }), 'A cozy new home')
    await user.selectOptions(screen.getByRole('combobox', { name: 'Occasion' }), 'housewarming')
    await user.type(screen.getByRole('textbox', { name: 'Description' }), 'A few useful things for our new place.')

    expect(within(preview).getByText('Housewarming')).toBeInTheDocument()
    expect(within(preview).getByRole('heading', { name: 'A cozy new home' })).toBeInTheDocument()
    expect(within(preview).getByText('A few useful things for our new place.')).toBeInTheDocument()
  })
})
