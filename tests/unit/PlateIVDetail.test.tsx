import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { PlateIVDetail } from '@/plates/PlateIVDetail'

function temperatureSlider(): HTMLInputElement {
  return screen.getByLabelText('Temperature') as HTMLInputElement
}

function topPSlider(): HTMLInputElement {
  return screen.getByLabelText('Top-p') as HTMLInputElement
}

/** One station card; the sounding below repeats some of its words and numbers. */
function station(n: number) {
  const card = document.querySelector<HTMLElement>(`[data-station="s${n}"]`)
  if (!card) throw new Error(`no station ${n}`)
  return within(card)
}

describe('PlateIVDetail — The Passage, Sounded', () => {
  afterEach(() => vi.restoreAllMocks())

  it('renders the canonical title row, lede and footer', () => {
    render(<PlateIVDetail />)
    expect(screen.getByText('PLATE IV · DETAIL')).toBeInTheDocument()
    expect(screen.getByText('The Passage, Sounded')).toBeInTheDocument()
    expect(screen.getByText('EXAMPLE · 1 PROMPT')).toBeInTheDocument()
    expect(screen.getByText('“What is a token?”')).toBeInTheDocument()
    expect(screen.getByText('ONE LAP OF MANY')).toBeInTheDocument()
  })

  it('renders the seven station cards with the worked prompt content', () => {
    render(<PlateIVDetail />)
    for (let n = 1; n <= 7; n++) {
      expect(screen.getByText(`ST. 0${n}`)).toBeInTheDocument()
    }
    // ST. 01 Prompt
    expect(screen.getByText('"What is a token?"')).toBeInTheDocument()
    expect(screen.getByText('raw input · 18 chars')).toBeInTheDocument()
    // ST. 02 Tokenization — chips + BPE ids. 'is'/'a'/'?' also label the
    // attention matrix, so assert the chip render specifically (text-sheet ink).
    for (const text of ['What', 'is', 'a', 'token', '?']) {
      const chips = screen.getAllByText(text).filter((el) => el.className.includes('text-sheet'))
      expect(chips).toHaveLength(1)
    }
    for (const id of ['3923', '374', '264', '4037', '30']) {
      expect(screen.getByText(id)).toBeInTheDocument()
    }
    // ST. 03 Embedding
    expect(screen.getByText(/first 32 of 4096 dims/)).toBeInTheDocument()
    // ST. 04 Attention
    expect(screen.getByText('each token weighs the ones before it')).toBeInTheDocument()
    expect(screen.getByText('rows attend to columns · causal mask')).toBeInTheDocument()
    // ST. 07 Output
    expect(
      screen.getByText(/A token is the smallest piece of text a model reads/),
    ).toBeInTheDocument()
    expect(screen.getByText('first token · 84 t/s')).toBeInTheDocument()
    // ST. 05 Prediction
    expect(screen.getByText(/logits → odds over the vocabulary/)).toBeInTheDocument()
  })

  it('draws the 32-bar embedding strip and the 5×5 attention matrix', () => {
    const { container } = render(<PlateIVDetail />)
    const dimBars = container.querySelectorAll('[data-station="s3"] [class*="h-[22px]"]')
    expect(dimBars).toHaveLength(32)
    const attentionCells = container.querySelectorAll('[data-station="s4"] [class*="h-[22px]"]')
    expect(attentionCells).toHaveLength(25)
  })

  it('joins the seven stations in order with dashed gold routes', () => {
    const { container } = render(<PlateIVDetail />)
    const routes = Array.from(container.querySelectorAll('path[data-from]'))
    expect(routes.map((el) => [el.getAttribute('data-from'), el.getAttribute('data-to')])).toEqual([
      ['s1', 's2'],
      ['s2', 's3'],
      ['s3', 's4'],
      ['s4', 's5'],
      ['s5', 's6'],
      ['s6', 's7'],
    ])
    for (const route of routes) {
      expect(route).toHaveClass('stroke-gold')
      expect(route).toHaveAttribute('stroke-dasharray', '2 7')
    }
  })

  it('renders the controls with spec ranges and defaults', () => {
    render(<PlateIVDetail />)
    const temp = temperatureSlider()
    expect(temp).toHaveAttribute('min', '0')
    expect(temp).toHaveAttribute('max', '1.5')
    expect(temp).toHaveAttribute('step', '0.05')
    expect(temp.value).toBe('0.7')
    const top = topPSlider()
    expect(top).toHaveAttribute('min', '0.1')
    expect(top).toHaveAttribute('max', '1')
    expect(top).toHaveAttribute('step', '0.05')
    expect(top.value).toBe('0.95')
    expect(screen.getByRole('radio', { name: 'SAMPLING' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'GREEDY' })).not.toBeChecked()
  })

  it('renders the default distribution (T=0.70, top-p=0.95, sampling)', () => {
    render(<PlateIVDetail />)
    // Readouts
    expect(screen.getByText('0.70')).toBeInTheDocument()
    expect(screen.getByText('0.95')).toBeInTheDocument()
    // Prediction card: ranked rows with 2dp probabilities
    for (const p of ['0.63', '0.23', '0.06', '0.03', '0.02', '0.01']) {
      expect(station(5).getByText(p)).toBeInTheDocument()
    }
    for (const tok of ['"A"', '"The"', '"In"', '"Each"', '"Tokens"', '"Think"']) {
      expect(station(5).getByText(tok)).toBeInTheDocument()
    }
    expect(station(7).getByText('"A"')).toBeInTheDocument()
    // decodeStr in the prediction subtitle
    expect(station(5).getByText('SAMPLING')).toBeInTheDocument()
    // Nucleus note appears on both the prediction and sampling cards.
    expect(screen.getAllByText('4 tokens in nucleus (top-p)')).toHaveLength(2)
    // Sampling card drawn token
    expect(screen.getByText('→ drawn: "A"')).toBeInTheDocument()
  })

  it('recomputes instantly when temperature slides to 0 (clamped to 0.05)', () => {
    render(<PlateIVDetail />)
    fireEvent.change(temperatureSlider(), { target: { value: '0' } })
    expect(screen.getByText('0.05')).toBeInTheDocument()
    expect(station(5).getByText('1.00')).toBeInTheDocument()
    expect(station(5).getAllByText('0.00')).toHaveLength(5)
    expect(screen.getAllByText('1 token in nucleus (top-p)')).toHaveLength(2)
  })

  it('narrows the nucleus when top-p slides down', () => {
    render(<PlateIVDetail />)
    fireEvent.change(topPSlider(), { target: { value: '0.3' } })
    expect(screen.getAllByText('1 token in nucleus (top-p)')).toHaveLength(2)
    fireEvent.change(topPSlider(), { target: { value: '0.65' } })
    expect(screen.getAllByText('2 tokens in nucleus (top-p)')).toHaveLength(2)
  })

  it('draws a real token and lets the output follow it', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.8)
    render(<PlateIVDetail />)
    fireEvent.click(screen.getByRole('button', { name: 'DRAW TOKEN' }))
    expect(screen.getByText('→ drawn: "The"')).toBeInTheDocument()
    expect(screen.getByText(/The token is the basic unit of text/)).toBeInTheDocument()
    expect(screen.getByText('last draws · "The"')).toBeInTheDocument()
    // Greedy ignores the draw and clears the history.
    fireEvent.click(screen.getByRole('radio', { name: 'GREEDY' }))
    expect(screen.getByText('→ drawn: "A"')).toBeInTheDocument()
    expect(screen.getByText('last draws · none yet')).toBeInTheDocument()
  })

  it('switches to greedy decode and back to sampling', () => {
    render(<PlateIVDetail />)
    const greedyChip = screen.getByRole('radio', { name: 'GREEDY' })
    fireEvent.click(greedyChip)
    expect(greedyChip).toBeChecked()
    expect(screen.getByText('GREEDY · argmax')).toBeInTheDocument()
    expect(screen.getAllByText('1 token · greedy decode')).toHaveLength(2)
    // Top-p readout shows the em dash while greedy.
    expect(screen.getByText('—')).toBeInTheDocument()
    expect(screen.getByText('→ drawn: "A"')).toBeInTheDocument()

    const samplingChip = screen.getByRole('radio', { name: 'SAMPLING' })
    fireEvent.click(samplingChip)
    expect(samplingChip).toBeChecked()
    expect(screen.getAllByText('4 tokens in nucleus (top-p)')).toHaveLength(2)
    expect(screen.getByText('0.95')).toBeInTheDocument()
  })

  it('works from raw scores to shares in the sounding', () => {
    render(<PlateIVDetail />)
    const rows = screen
      .getAllByRole('row', { hidden: true })
      .map((row) => Array.from(row.children).map((cell) => cell.textContent))
    expect(rows).toEqual([
      ['token', 'score', '÷ 0.7', 'exp', 'share'],
      ['"A"', '3.0', '4.29', '72.7', '63.5%'],
      ['"The"', '2.3', '3.29', '26.7', '23.4%'],
      ['"In"', '1.4', '2.00', '7.4', '6.5%'],
      ['"Each"', '0.9', '1.29', '3.6', '3.2%'],
      ['"Tokens"', '0.7', '1.00', '2.7', '2.4%'],
      ['"Think"', '0.2', '0.29', '1.3', '1.2%'],
    ])
    expect(screen.getByText(/at 0.2, “A” takes 97%/)).toBeInTheDocument()
    expect(screen.getByText(/it takes only 39%/)).toBeInTheDocument()
  })
})
