import { deleteDiaryEntry, diaryToText, listEntries, loadDiary, saveDiaryEntry, yearsWithEntries } from '../diary'
import { RAMADAN_STORAGE_PREFIX, clearRamadanData, loadConfirmedStart, loadPlan, saveConfirmedStart, savePlan, storageKey } from '../storage'
import { newPlan } from '../readingPlan'

beforeEach(() => localStorage.clear())

describe('diary storage', () => {
  it('saves a day note and a month reflection separately', () => {
    expect(saveDiaryEntry('u1', 1448, 3, 'day three')).toBe(true)
    expect(saveDiaryEntry('u1', 1448, 'month', 'whole month')).toBe(true)
    const d = loadDiary('u1', 1448)
    expect(d.days[3].text).toBe('day three')
    expect(d.month?.text).toBe('whole month')
    expect(listEntries(d).map((e) => e.target)).toEqual(['month', 3])
  })
  it('keeps users and years apart, and guests apart from accounts', () => {
    saveDiaryEntry('u1', 1448, 1, 'mine')
    saveDiaryEntry(null, 1448, 1, 'guest')
    saveDiaryEntry('u1', 1449, 1, 'next year')
    expect(loadDiary('u2', 1448).days[1]).toBeUndefined()
    expect(loadDiary(null, 1448).days[1].text).toBe('guest')
    expect(loadDiary('u1', 1448).days[1].text).toBe('mine')
    expect(yearsWithEntries('u1')).toEqual([1449, 1448])
    expect(yearsWithEntries('u2')).toEqual([])
  })
  it('empty text and delete both remove the entry', () => {
    saveDiaryEntry('u1', 1448, 2, 'x')
    saveDiaryEntry('u1', 1448, 2, '   ')
    expect(loadDiary('u1', 1448).days[2]).toBeUndefined()
    saveDiaryEntry('u1', 1448, 4, 'y')
    expect(deleteDiaryEntry('u1', 1448, 4)).toBe(true)
    expect(listEntries(loadDiary('u1', 1448))).toEqual([])
  })
  it('does not lose other entries when one is saved', () => {
    saveDiaryEntry('u1', 1448, 1, 'a')
    saveDiaryEntry('u1', 1448, 2, 'b')
    expect(Object.keys(loadDiary('u1', 1448).days)).toEqual(['1', '2'])
  })
  it('reports failure when the browser refuses the write', () => {
    const spy = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError')
    })
    expect(saveDiaryEntry('u1', 1448, 1, 'a')).toBe(false)
    spy.mockRestore()
  })
  it('backs up unreadable data before replacing it', () => {
    const key = storageKey('diary', 'u1', 1448)
    localStorage.setItem(key, '{broken')
    expect(loadDiary('u1', 1448).days).toEqual({})
    saveDiaryEntry('u1', 1448, 1, 'fresh')
    expect(JSON.parse(localStorage.getItem(`${key}:unreadable-backup`)!)).toBe('{broken')
  })
  it('ignores malformed entries', () => {
    localStorage.setItem(storageKey('diary', 'u1', 1448), JSON.stringify({ days: { 99: { text: 'x', updatedAt: 1 }, 2: { text: 5 }, 3: { text: 'ok', updatedAt: 1 } }, month: 'no' }))
    expect(Object.keys(loadDiary('u1', 1448).days)).toEqual(['3'])
  })
  it('builds a plain text download only from the user\u2019s entries', () => {
    saveDiaryEntry('u1', 1448, 2, 'second day')
    saveDiaryEntry('u1', 1448, 'month', 'reflection')
    const t = diaryToText(loadDiary('u1', 1448), 1448)
    expect(t).toContain('Month reflection\nreflection')
    expect(t).toContain('Day 2\nsecond day')
  })
})

describe('plan and start storage', () => {
  it('round-trips a plan and rejects a corrupt one', () => {
    const plan = { ...newPlan(15, 29), done: [1, 2] }
    expect(savePlan('u1', 1448, plan)).toBe(true)
    expect(loadPlan('u1', 1448)).toEqual(plan)
    localStorage.setItem(storageKey('plan', 'u1', 1448), JSON.stringify({ goalJuz: 7 }))
    expect(loadPlan('u1', 1448)).toBeNull()
  })
  it('stores a confirmed start only when valid', () => {
    saveConfirmedStart(1448, { startYmd: '2027-02-09', length: 29 })
    expect(loadConfirmedStart(1448)).toEqual({ startYmd: '2027-02-09', length: 29 })
    localStorage.setItem(storageKey('start', 'device', 1449), JSON.stringify({ startYmd: '2027-13-40', length: 31 }))
    expect(loadConfirmedStart(1449)).toBeNull()
  })
  it('account deletion clears every Ramadan key and nothing else', () => {
    saveDiaryEntry('u1', 1448, 1, 'a')
    savePlan(null, 1448, newPlan(30, 30))
    localStorage.setItem('location_lat', '1')
    clearRamadanData()
    expect(Object.keys(localStorage).filter((k) => k.startsWith(RAMADAN_STORAGE_PREFIX))).toEqual([])
    expect(localStorage.getItem('location_lat')).toBe('1')
  })
})
