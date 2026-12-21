import { describe, expect, it } from 'vitest'
import { cssUrl } from './cssUrl'

describe('cssUrl', () => {
  it('quotes urls with spaces, brackets and parentheses', () => {
    expect(cssUrl('https://cdn.example/a (1)[x].png')).toBe('url("https://cdn.example/a (1)[x].png")')
  })

  it('escapes quotes, backslashes and newlines so the value cannot leave the string', () => {
    expect(cssUrl('a"b\\c\nd')).toBe('url("a\\22 b\\5c c\\a d")')
  })
})
