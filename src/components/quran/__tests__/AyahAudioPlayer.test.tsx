import { act, render, screen, waitFor } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { AyahAudioPlayer } from '../AyahAudioPlayer'
import { getAyahAudioUrl } from '@/lib/quranAudio'

// -----------------------------------------------------------------------------
// Mock Audio API
//
// The mock records the src assigned and the preload value set by the component
// so the tests can assert the audio source is built from getAyahAudioUrl and
// that preload is 'none' (Requirement 11.1). Instances are tracked so a test
// can drive the 'error' event to exercise the audio-error state (Requirement
// 11.5).
// -----------------------------------------------------------------------------
class MockAudio {
  src = ''
  preload = 'auto'
  paused = true
  ended = false
  playCalls = 0
  pauseCalls = 0
  private listeners: { [key: string]: (() => void)[] } = {}

  constructor(src?: string) {
    if (src) this.src = src
    MockAudio.instances.push(this)
  }

  static instances: MockAudio[] = []
  static reset() {
    MockAudio.instances = []
  }

  addEventListener(event: string, callback: () => void) {
    if (!this.listeners[event]) {
      this.listeners[event] = []
    }
    this.listeners[event].push(callback)
  }

  removeEventListener(event: string, callback: () => void) {
    if (this.listeners[event]) {
      this.listeners[event] = this.listeners[event].filter(cb => cb !== callback)
    }
  }

  play() {
    this.playCalls += 1
    this.paused = false
    this.trigger('canplay')
    return Promise.resolve()
  }

  pause() {
    this.pauseCalls += 1
    this.paused = true
  }

  trigger(event: string) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(cb => cb())
    }
  }
}

global.Audio = MockAudio as unknown as typeof Audio

describe('AyahAudioPlayer', () => {
  beforeEach(() => {
    MockAudio.reset()
    jest.clearAllMocks()
  })

  // Requirement 11.1: audio source is built from getAyahAudioUrl(globalNumber,
  // reciter), and preload is 'none' to avoid eager network use.
  it('builds the audio source on first play, not on mount, with preload none', async () => {
    const user = userEvent.setup()
    render(<AyahAudioPlayer globalAyahNumber={262} reciter="ar.husary" />)
    expect(MockAudio.instances).toHaveLength(0)
    await user.click(screen.getByRole('button', { name: /play recitation/i }))
    const audio = MockAudio.instances[0]
    expect(audio.src).toBe(getAyahAudioUrl(262, 'ar.husary'))
    expect(audio.preload).toBe('none')
  })

  // Requirement 11.4 / 16.4: the initial (paused) state exposes a Play icon
  // toggle whose accessible name is "Play recitation". State is conveyed by an
  // icon plus accessible text, not by a visible text label.
  it('renders a play toggle with an accessible name and icon, no visible text label', () => {
    render(<AyahAudioPlayer globalAyahNumber={262} reciter="ar.alafasy" />)

    const button = screen.getByRole('button', { name: /play recitation/i })
    expect(button).toBeInTheDocument()
    expect(button).toHaveAttribute('aria-label', 'Play recitation')

    // Accessible text is present for assistive tech, but only visually hidden.
    const srText = button.querySelector('.sr-only')
    expect(srText).toHaveTextContent('Play recitation')

    // Icon-only: an svg icon is rendered and marked decorative.
    const icon = button.querySelector('svg')
    expect(icon).toBeInTheDocument()
    expect(icon).toHaveAttribute('aria-hidden', 'true')
  })

  // Requirement 11.2 / 11.4: activating the listen action toggles to a playing
  // state whose accessible name becomes "Pause recitation".
  it('toggles to a pause state with a pause-recitation accessible name when activated', async () => {
    const user = userEvent.setup()
    render(<AyahAudioPlayer globalAyahNumber={262} reciter="ar.alafasy" />)

    const playButton = screen.getByRole('button', { name: /play recitation/i })
    await user.click(playButton)

    await waitFor(() => {
      const pauseButton = screen.getByRole('button', { name: /pause recitation/i })
      expect(pauseButton).toBeInTheDocument()
      expect(pauseButton).toHaveAttribute('aria-label', 'Pause recitation')
    })

    expect(MockAudio.instances[0].playCalls).toBe(1)
  })

  // Requirement 11.2: activating again pauses playback and restores the play
  // accessible name.
  it('returns to the play state and pauses audio on a second activation', async () => {
    const user = userEvent.setup()
    render(<AyahAudioPlayer globalAyahNumber={262} reciter="ar.alafasy" />)

    const button = screen.getByRole('button', { name: /play recitation/i })
    await user.click(button)

    await screen.findByRole('button', { name: /pause recitation/i })
    await user.click(screen.getByRole('button', { name: /pause recitation/i }))

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: /play recitation/i })
      ).toBeInTheDocument()
    })
    expect(MockAudio.instances[0].pauseCalls).toBeGreaterThanOrEqual(1)
  })

  // Audio error: the button stays enabled as a retry and a live region says why.
  it('shows a retry state with a status message when loading fails', async () => {
    const user = userEvent.setup()
    render(<AyahAudioPlayer globalAyahNumber={262} reciter="ar.alafasy" />)
    await user.click(screen.getByRole('button', { name: /play recitation/i }))
    act(() => {
      MockAudio.instances[0].trigger('error')
    })
    const retry = await screen.findByRole('button', { name: /audio failed. retry/i })
    expect(retry).toBeEnabled()
    expect(screen.getByRole('status')).toHaveTextContent(/audio failed/i)
    await user.click(retry)
    expect(MockAudio.instances[0].playCalls).toBe(2)
  })

  it('pauses the ayah that is playing when another ayah starts', async () => {
    const user = userEvent.setup()
    render(
      <>
        <AyahAudioPlayer globalAyahNumber={1} reciter="ar.alafasy" />
        <AyahAudioPlayer globalAyahNumber={2} reciter="ar.alafasy" />
      </>
    )
    const [first, second] = screen.getAllByRole('button', { name: /play recitation/i })
    await user.click(first)
    await user.click(second)
    expect(MockAudio.instances[0].paused).toBe(true)
    expect(MockAudio.instances[1].paused).toBe(false)
  })

  // Requirement 11.3 / 11.6 / 16.6: verify the loading branch directly by
  // observing the loading accessible name and the reduced-motion static
  // indicator while the play() promise is still pending.
  it('renders a loading indicator and a static reduced-motion indicator while loading', async () => {
    // Make play() hang so the component stays in the loading state.
    let resolvePlay: () => void = () => {}
    const pending = new Promise<void>(resolve => {
      resolvePlay = resolve
    })
    const originalPlay = MockAudio.prototype.play
    MockAudio.prototype.play = function (this: MockAudio) {
      this.playCalls += 1
      // Do not resolve immediately; keep the component in the loading branch.
      return pending
    } as unknown as typeof MockAudio.prototype.play

    try {
      const user = userEvent.setup()
      render(<AyahAudioPlayer globalAyahNumber={262} reciter="ar.alafasy" />)

      await user.click(screen.getByRole('button', { name: /play recitation/i }))

      const loadingButton = await screen.findByRole('button', {
        name: /loading recitation/i,
      })
      expect(loadingButton).toBeInTheDocument()
      expect(loadingButton).toHaveAttribute('aria-disabled', 'true')

      // Animated spinner: present but hidden under reduced-motion.
      // Note: SVG elements expose className as SVGAnimatedString, so read the
      // class attribute string directly rather than the className property.
      const animated = loadingButton.querySelector('.animate-spin')
      expect(animated).toBeInTheDocument()
      expect(animated?.getAttribute('class')).toContain('motion-reduce:hidden')

      // Static indicator: shown under reduced-motion, hidden otherwise.
      const staticIndicator = loadingButton.querySelector('.motion-reduce\\:block')
      expect(staticIndicator).toBeInTheDocument()
      expect(staticIndicator?.getAttribute('class')).toContain('hidden')

      // Accessible text still reflects the loading state.
      expect(loadingButton.querySelector('.sr-only')).toHaveTextContent(
        'Loading recitation'
      )
    } finally {
      resolvePlay()
      MockAudio.prototype.play = originalPlay
    }
  })

  it('rebuilds the audio source when the reciter changes', async () => {
    const user = userEvent.setup()
    const { rerender } = render(
      <AyahAudioPlayer globalAyahNumber={262} reciter="ar.alafasy" />
    )
    await user.click(screen.getByRole('button', { name: /play recitation/i }))
    expect(MockAudio.instances[0].src).toBe(getAyahAudioUrl(262, 'ar.alafasy'))
    rerender(<AyahAudioPlayer globalAyahNumber={262} reciter="ar.husary" />)
    await user.click(screen.getByRole('button', { name: /play recitation/i }))
    const latest = MockAudio.instances[MockAudio.instances.length - 1]
    expect(latest.src).toBe(getAyahAudioUrl(262, 'ar.husary'))
  })

  it('cleans up audio on unmount', async () => {
    const user = userEvent.setup()
    const { unmount } = render(
      <AyahAudioPlayer globalAyahNumber={262} reciter="ar.alafasy" />
    )
    await user.click(screen.getByRole('button', { name: /play recitation/i }))
    const audio = MockAudio.instances[0]
    unmount()
    expect(audio.pauseCalls).toBeGreaterThanOrEqual(1)
    expect(audio.src).toBe('')
  })

  it('applies a custom className when provided', () => {
    render(
      <AyahAudioPlayer
        globalAyahNumber={262}
        reciter="ar.alafasy"
        className="custom-class"
      />
    )

    const button = screen.getByRole('button', { name: /play recitation/i })
    expect(button).toHaveClass('custom-class')
  })

  it('is not disabled in the initial play state', () => {
    render(<AyahAudioPlayer globalAyahNumber={262} reciter="ar.alafasy" />)

    const button = screen.getByRole('button', { name: /play recitation/i })
    expect(button).not.toBeDisabled()
  })
})
