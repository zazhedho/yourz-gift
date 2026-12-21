import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import giftService from '../../services/giftService'
import GiftItemForm from './GiftItemForm'

vi.mock('../../services/giftService', () => ({
  default: {
    createItem: vi.fn(),
    updateItem: vi.fn(),
  },
}))

const renderAddForm = () =>
  render(
    <MemoryRouter initialEntries={['/lists/list-1/items/new']}>
      <Routes>
        <Route path="/lists/:listId/items/new" element={<GiftItemForm />} />
      </Routes>
    </MemoryRouter>,
  )

describe('GiftItemForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    giftService.createItem.mockResolvedValue({})
  })

  it('renders the shared guest card with live form values and an inert reserve button', async () => {
    const user = userEvent.setup()
    renderAddForm()

    const preview = screen.getByRole('complementary', { name: 'Live gift preview' })
    expect(within(preview).getByText('1 remaining')).toBeInTheDocument()
    expect(within(preview).getByRole('button', { name: 'Reserve' })).toBeDisabled()

    await user.type(screen.getByRole('textbox', { name: 'Gift name' }), 'Soft blanket')
    await user.type(screen.getByRole('textbox', { name: 'Description' }), 'Cream, queen size')
    await user.type(document.querySelector('input[name="price"]'), '125000')
    await user.type(screen.getByRole('textbox', { name: 'Product URL' }), 'https://shop.example.com/soft-blanket')

    expect(preview.querySelector('.gift-detail-item')).toBeInTheDocument()
    expect(within(preview).getByRole('heading', { name: 'Soft blanket' })).toBeInTheDocument()
    expect(within(preview).getByText('Cream, queen size')).toBeInTheDocument()
    expect(within(preview).getByText('IDR 125.000')).toBeInTheDocument()
    expect(within(preview).getByRole('link', { name: 'View online' })).toHaveAttribute('href', 'https://shop.example.com/soft-blanket')
    expect(within(preview).getByRole('button', { name: 'Reserve' })).toBeDisabled()
  })

  it('keeps price and quantity filtering and clamps values on blur', () => {
    renderAddForm()

    const price = document.querySelector('input[name="price"]')
    const quantity = document.querySelector('input[name="quantity"]')
    expect(fireEvent.keyDown(price, { key: '.' })).toBe(false)
    fireEvent.change(quantity, { target: { value: '' } })
    expect(fireEvent.keyDown(quantity, { key: '0' })).toBe(false)

    fireEvent.change(price, { target: { value: '9999999999999' } })
    fireEvent.blur(price)
    expect(price).toHaveValue(999999999999)

    fireEvent.change(quantity, { target: { value: '1000' } })
    fireEvent.blur(quantity)
    expect(quantity).toHaveValue(999)
  })

  it('saves guest visibility and archive state through the existing payload', async () => {
    const user = userEvent.setup()
    renderAddForm()

    await user.type(screen.getByRole('textbox', { name: 'Gift name' }), 'Soft blanket')
    await user.click(screen.getByRole('button', { name: /hidden/i }))
    expect(screen.getByText('Not shown')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /archived/i }))
    expect(screen.getByText('Archived gifts stay out of the guest list.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Add gift' }))

    await waitFor(() => expect(giftService.createItem).toHaveBeenCalledWith('list-1', expect.objectContaining({
      name: 'Soft blanket',
      price: null,
      quantity: 1,
      priority: 0,
      is_active: false,
      is_archived: true,
    })))
  })
})
