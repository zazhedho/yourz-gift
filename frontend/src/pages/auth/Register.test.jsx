import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import Register from './Register'
import authService from '../../services/authService'

vi.mock('../../hooks/useAuth', () => ({
  default: () => ({
    error: '',
    googleLogin: vi.fn(),
    register: vi.fn(),
  }),
}))

vi.mock('../../hooks/useRegisterStatus', () => ({
  default: () => ({
    enabled: true,
    error: '',
    loading: false,
    otp_enabled: true,
    otp_cooldown: 45,
  }),
}))

vi.mock('../../services/authService', () => ({
  default: {
    sendRegisterOTP: vi.fn(),
  },
}))

vi.mock('../../components/common/TurnstileWidget', () => ({
  default: ({ onToken }) => <button type="button" onClick={() => onToken('turnstile-token')}>Mock Turnstile</button>,
}))

describe('Register', () => {
  beforeEach(() => {
    sessionStorage.clear()
    vi.clearAllMocks()
    authService.sendRegisterOTP.mockResolvedValue({ data: { data: { cooldown: 60 } } })
  })

  it('does not show OTP field before requesting OTP', () => {
    render(<Register />, { wrapper: MemoryRouter })

    expect(screen.getByRole('heading', { name: 'Create account' })).toBeInTheDocument()
    expect(screen.queryByLabelText('OTP code')).not.toBeInTheDocument()
  })

  it('moves to verification screen with resend cooldown after OTP request', async () => {
    render(<Register />, { wrapper: MemoryRouter })

    await userEvent.type(screen.getByLabelText('Name'), 'Jane Doe')
    await userEvent.type(screen.getByLabelText('Email'), 'jane@example.com')
    await userEvent.type(screen.getByLabelText('Phone'), '628123456789')
    await userEvent.type(screen.getByLabelText('Password'), 'Password123!')
    await userEvent.type(screen.getByLabelText('Confirm password'), 'Password123!')
    await userEvent.click(screen.getByRole('button', { name: 'Mock Turnstile' }))
    await userEvent.click(screen.getByRole('button', { name: 'Send code' }))

    await waitFor(() => expect(authService.sendRegisterOTP).toHaveBeenCalledWith({
      email: 'jane@example.com',
      phone: '628123456789',
      turnstile_token: 'turnstile-token',
    }))
    expect(screen.getByRole('heading', { name: 'Check your email' })).toBeInTheDocument()
    expect(screen.getByLabelText('OTP code')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Resend in 45s' })).toBeDisabled()
  })

  it('requires a strong matching password before requesting OTP', async () => {
    render(<Register />, { wrapper: MemoryRouter })

    await userEvent.type(screen.getByLabelText('Name'), 'Jane Doe')
    await userEvent.type(screen.getByLabelText('Email'), 'jane@example.com')
    await userEvent.type(screen.getByLabelText('Phone'), '628123456789')
    await userEvent.type(screen.getByLabelText('Password'), 'password123')
    await userEvent.type(screen.getByLabelText('Confirm password'), 'password123')
    await userEvent.click(screen.getByRole('button', { name: 'Send code' }))

    expect(await screen.findByText('Choose a stronger password before continuing.')).toBeInTheDocument()
    expect(authService.sendRegisterOTP).not.toHaveBeenCalled()
  })

  it('can reveal password fields', async () => {
    render(<Register />, { wrapper: MemoryRouter })

    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password')
    await userEvent.click(screen.getByRole('button', { name: 'Show password' }))
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'text')

    expect(screen.getByLabelText('Confirm password')).toHaveAttribute('type', 'password')
    await userEvent.click(screen.getByRole('button', { name: 'Show confirm password' }))
    expect(screen.getByLabelText('Confirm password')).toHaveAttribute('type', 'text')
  })
})
