import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import FloatingStickers from './FloatingStickers'

describe('FloatingStickers', () => {
  it('hides its decorative layer from assistive technology and renders sticker shapes', () => {
    const { container } = render(<FloatingStickers />)
    const layer = container.firstElementChild

    expect(layer).toHaveAttribute('aria-hidden', 'true')
    expect(layer.querySelectorAll('.floating-stickers__shape')).toHaveLength(6)
    expect(layer.querySelectorAll('svg')).toHaveLength(6)
  })
})
