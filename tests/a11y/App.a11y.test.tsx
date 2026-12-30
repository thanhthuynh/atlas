import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { Site } from '@/App'

/** One pass over every plate takes about 3 s alone, and twice that on a busy machine. */
const TIMEOUT = 20_000

describe('App shell a11y', () => {
  it(
    'has no axe violations (serious/critical)',
    async () => {
      const { container } = render(<Site />)

      const results = await axe(container, {
        rules: { 'color-contrast': { enabled: false } },
      })

      expect(results).toHaveNoViolations()
    },
    TIMEOUT,
  )
})
