import { render, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import authService from '../../services/authService'
import Sessions from './Sessions'

vi.mock('../../services/authService', () => ({
  default: {
    listSessions: vi.fn(),
    revokeOtherSessions: vi.fn(),
    revokeSession: vi.fn(),
  },
}))

describe('Sessions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.setItem('session_id', 'session-1')
  })

  it('hides revoke other sessions when only the current session exists', async () => {
    authService.listSessions.mockResolvedValue({
      data: {
        data: {
          sessions: [{
            session_id: 'session-1',
            device_info: 'Chrome on macOS',
            ip: '192.0.2.1',
            last_activity: '2026-12-20T10:00:00Z',
            is_current_session: true,
          }],
          total: 1,
        },
      },
    })

    render(<Sessions />)

    expect(await screen.findByRole('heading', { name: 'Chrome on macOS' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Revoke other sessions' })).not.toBeInTheDocument()
  })

  it('renders multiple sessions and the revoke controls from the API response shape', async () => {
    authService.listSessions.mockResolvedValue({
      data: {
        data: {
          sessions: [
            {
              session_id: 'session-1',
              device_info: 'Chrome on macOS',
              ip: '192.0.2.1',
              last_activity: '2026-12-20T10:00:00Z',
              is_current_session: true,
            },
            {
              session_id: 'session-2',
              device_info: 'Safari on iPhone',
              ip: '192.0.2.2',
              last_activity: '2026-12-19T10:00:00Z',
              is_current_session: false,
            },
          ],
          total: 2,
        },
      },
    })

    render(<Sessions />)

    expect(await screen.findByText('2 active sessions')).toBeInTheDocument()
    const rows = screen.getAllByRole('article')
    expect(rows).toHaveLength(2)
    expect(within(rows[0]).getByText('Current')).toBeInTheDocument()
    expect(within(rows[1]).getByRole('button', { name: 'Revoke session for Safari on iPhone' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Revoke other sessions' })).toBeInTheDocument()
    await waitFor(() => expect(authService.listSessions).toHaveBeenCalledTimes(1))
  })
})
