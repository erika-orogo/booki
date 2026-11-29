import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

describe('narrow screen', () => {
  it('stacks the shelf and the book page below 640px', () => {
    const css = readFileSync(new URL('./main.css', import.meta.url), 'utf8')
    const rule = css.slice(css.indexOf('@media (max-width: 640px)'))

    expect(rule).toContain('.shelf-row')
    expect(rule).toContain('.book-row')
    expect(rule).toMatch(/flex-direction:\s*column/)
  })
})
