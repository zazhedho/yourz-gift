import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import giftService from '../../services/giftService'
import PublicGiftList from './PublicGiftList'

vi.mock('./ReservationForm', () => ({
  default: ({ onReserved }) => <button onClick={() => onReserved(1)} type="button">Complete mock reservation</button>,
}))

vi.mock('../../services/giftService', () => ({
  default: {
    getPublicList: vi.fn(),
    listPublicItems: vi.fn(),
  },
}))

const renderPublicList = () => render(
  <MemoryRouter initialEntries={['/public/QFEEK2']}>
    <Routes>
      <Route path="/public/:code" element={<PublicGiftList />} />
    </Routes>
  </MemoryRouter>,
)

describe('PublicGiftList', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    giftService.getPublicList.mockResolvedValue({
      data: {
        data: {
          title: "ZZ's Wedding",
          occasion_type: 'wedding',
          owner_name: 'Zaqia & Zaidus',
        },
      },
    })
    giftService.listPublicItems.mockResolvedValue({
      data: {
        data: [
          { id: 'older', name: 'Older gift', quantity: 1, quantity_remaining: 1, priority: 0, created_at: '2026-08-01T10:00:00Z' },
          { id: 'newer', name: 'Newer gift', quantity: 1, quantity_remaining: 1, priority: 0, created_at: '2026-08-14T10:00:00Z' },
        ],
      },
    })
  })

  it('shows the owner name beside the occasion', async () => {
    renderPublicList()

    expect(await screen.findByText(/by Zaqia & Zaidus/)).toBeInTheDocument()
  })

  it('peels only when a reservation fully reserves the gift', async () => {
    const item = { id: 'gift-1', name: 'A small lamp', quantity: 2, quantity_remaining: 2, priority: 0 }
    const otherItem = { id: 'gift-2', name: 'A small book', quantity: 1, quantity_remaining: 1, priority: 1 }
    giftService.listPublicItems
      .mockResolvedValueOnce({ data: { data: [item, otherItem] } })
      .mockResolvedValueOnce({ data: { data: [{ ...item, quantity_remaining: 1 }, otherItem] } })
      .mockResolvedValueOnce({ data: { data: [{ ...item, quantity_remaining: 0 }, otherItem] } })
    const user = userEvent.setup()
    renderPublicList()

    await screen.findByText('2 left')
    const giftCard = screen.getByRole('heading', { name: 'A small lamp' }).closest('.gift-detail-item')
    const stickerFill = giftCard.style.getPropertyValue('--gift-sticker-fill')
    await user.click(within(giftCard).getByRole('button', { name: 'Reserve' }))
    await user.click(await screen.findByRole('button', { name: 'Complete mock reservation' }))
    expect(giftCard).not.toHaveClass('gift-detail-item--reserved')
    expect(giftCard.querySelector('.gift-detail-item__peel-layer')).not.toBeInTheDocument()

    await within(giftCard).findByText('1 left')
    await user.click(within(giftCard).getByRole('button', { name: 'Reserve' }))
    await user.click(await screen.findByRole('button', { name: 'Complete mock reservation' }))
    expect(giftCard).toHaveClass('gift-detail-item--reserved')
    expect(giftCard.style.getPropertyValue('--gift-sticker-fill')).toBe(stickerFill)
    const peelLayer = giftCard.querySelector('.gift-detail-item__peel-layer')
    expect(peelLayer).toBeInTheDocument()

    fireEvent.animationEnd(peelLayer)
    await waitFor(() => expect(giftCard.querySelector('.gift-detail-item__peel-layer')).not.toBeInTheDocument())
    await waitFor(() => expect(giftService.listPublicItems).toHaveBeenCalledTimes(3))
  })

  it('shows a missing-list message only for a 404 response', async () => {
    giftService.getPublicList.mockRejectedValueOnce({ response: { status: 404 } })
    renderPublicList()

    expect(await screen.findByRole('heading', { name: 'List not found' })).toBeInTheDocument()
    expect(screen.getByText(/owner may have removed it/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Go to Yourz Gift' })).toHaveAttribute('href', '/')
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument()
  })

  it('keeps the empty-list message guest-facing and switches to search guidance when needed', async () => {
    giftService.listPublicItems.mockResolvedValueOnce({ data: { data: [] } })
    const user = userEvent.setup()
    renderPublicList()

    expect(await screen.findByRole('heading', { name: 'No gifts yet' })).toBeInTheDocument()
    expect(screen.getByText('The owner hasn’t added any gifts to this list yet.')).toBeInTheDocument()
    expect(screen.queryByText(/add gift items/i)).not.toBeInTheDocument()

    await user.type(screen.getByRole('textbox', { name: 'Search' }), 'crib')
    expect(await screen.findByRole('heading', { name: 'No gifts match your search' })).toBeInTheDocument()
    expect(screen.getByText('Try a different search term.')).toBeInTheDocument()
  })

  it('keeps a long gift readable without an image or price', async () => {
    giftService.listPublicItems.mockResolvedValueOnce({
      data: {
        data: [{
          id: 'gift-long',
          name: 'A thoughtfully chosen handmade wooden rocking chair for the nursery',
          description: 'A long description with the colour, finish, dimensions, delivery notes, and other details a guest may need before choosing this gift. The preview should stay short while keeping the full information available in the card.',
          quantity: 2,
          quantity_remaining: 2,
          priority: 0,
        }],
      },
    })
    renderPublicList()

    const giftName = await screen.findByRole('heading', { name: 'A thoughtfully chosen handmade wooden rocking chair for the nursery' })
    const giftCard = giftName.closest('.gift-detail-item')
    expect(giftCard).toHaveTextContent('2 left')
    expect(giftCard).toHaveTextContent('A long description with the colour, finish, dimensions')
    expect(giftCard).toHaveTextContent('manual item')
    expect(giftCard).not.toHaveTextContent('IDR')
  })

  it('offers a retry when the list cannot be loaded', async () => {
    giftService.getPublicList.mockRejectedValueOnce(new Error('Network unavailable'))
    giftService.getPublicList.mockResolvedValueOnce({ data: { data: { title: 'A new list' } } })
    const user = userEvent.setup()
    renderPublicList()

    expect(await screen.findByRole('heading', { name: 'This list couldn’t be loaded' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('heading', { name: 'A new list' })).toBeInTheDocument()
  })

  it('sorts items by newest without refetching', async () => {
    const user = userEvent.setup()
    renderPublicList()

    const sort = await screen.findByLabelText('Sort by')
    expect([...document.querySelectorAll('.gift-detail-item h2')].map((node) => node.textContent)).toEqual([
      'Older gift',
      'Newer gift',
    ])

    await user.selectOptions(sort, 'newest')

    expect([...document.querySelectorAll('.gift-detail-item h2')].map((node) => node.textContent)).toEqual([
      'Newer gift',
      'Older gift',
    ])
    expect(giftService.listPublicItems).toHaveBeenCalledTimes(1)
  })

  it('sorts items by name without refetching', async () => {
    const user = userEvent.setup()
    renderPublicList()

    const sort = await screen.findByLabelText('Sort by')
    await user.selectOptions(sort, 'name')

    expect([...document.querySelectorAll('.gift-detail-item h2')].map((node) => node.textContent)).toEqual([
      'Newer gift',
      'Older gift',
    ])
    expect(giftService.listPublicItems).toHaveBeenCalledTimes(1)
  })

  it('flattens the description preview but preserves line breaks in Read more', async () => {
    const description = 'First line\n\nSecond line\nThird line'
    giftService.getPublicList.mockResolvedValueOnce({
      data: {
        data: { title: "ZZ's Wedding", description, occasion_type: 'wedding' },
      },
    })
    renderPublicList()

    await screen.findByText("ZZ's Wedding")
    expect(document.querySelector('.gift-detail-hero__copy > p').textContent).toBe('First line Second line Third line')

    await userEvent.click(screen.getByRole('button', { name: 'Read more' }))
    expect(screen.getByRole('dialog', { name: 'Gift list description' }).querySelector('p').textContent).toBe(description)
  })
})
