const set = jest.fn().mockResolvedValue(undefined)
jest.mock('@capacitor/core', () => ({
  Capacitor: { isNativePlatform: () => true, getPlatform: () => 'ios' },
}))
jest.mock('@capacitor/preferences', () => ({ Preferences: { set: (a: unknown) => set(a), remove: jest.fn() } }))

import { updateHadithWidget } from '../widgetBridge'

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
