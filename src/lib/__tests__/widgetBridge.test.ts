const set = jest.fn().mockResolvedValue(undefined)
jest.mock('@capacitor/core', () => ({
  Capacitor: { isNativePlatform: () => true, getPlatform: () => 'ios' },
}))
jest.mock('@capacitor/preferences', () => ({ Preferences: { set: (a: unknown) => set(a), remove: jest.fn() } }))

import { truncateForWidget, updateHadithWidget } from '../widgetBridge'

describe('updateHadithWidget grade', () => {
  beforeEach(() => set.mockClear())

  it('writes the real grade', async () => {
    await updateHadithWidget({ arabic: 'a', translation: 't', source: 's', grade: 'Hasan', updatedAt: 'x' })
    expect(set).toHaveBeenCalledWith({ key: 'widget_hadith_grade', value: 'Hasan' })
  })

  it('clears the grade when unknown so the badge is hidden', async () => {
    await updateHadithWidget({ arabic: 'a', translation: 't', source: 's', updatedAt: 'x' })
    expect(set).toHaveBeenCalledWith({ key: 'widget_hadith_grade', value: '' })
  })
})

describe('truncateForWidget', () => {
  it('keeps short text', () => expect(truncateForWidget('short', 50)).toBe('short'))
  it('cuts at a sentence end', () => {
    expect(truncateForWidget('One two three. Four five six seven eight', 25)).toBe('One two three.\u2026')
  })
  it('never splits a word', () => {
    expect(truncateForWidget('alpha beta gamma delta epsilon', 18)).toBe('alpha beta gamma\u2026')
  })
})
