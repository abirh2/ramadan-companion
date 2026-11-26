import {
  fetchBismillahReference,
  stripBismillahPrefix,
  surahHasBismillahHeader,
} from '@/lib/bismillah'

// FIXTURES: placeholder strings only. They are NOT Quran text.
const REF = 'FIXTURE-BISMILLAH'
const AYAH = 'FIXTURE-AYAH-ONE'

describe('surahHasBismillahHeader', () => {
  it.each([
    [1, false],
    [2, true],
    [9, false],
    [10, true],
    [114, true],
  ])('surah %i -> %s', (surah, expected) => {
    expect(surahHasBismillahHeader(surah)).toBe(expected)
  })
})

describe('stripBismillahPrefix', () => {
  it('removes the prefix and one following space from ayah 1', () => {
    expect(stripBismillahPrefix(`${REF} ${AYAH}`, 2, 1, REF)).toBe(AYAH)
  })

  it('leaves surah 1 and surah 9 untouched', () => {
    expect(stripBismillahPrefix(`${REF} ${AYAH}`, 1, 1, REF)).toBe(`${REF} ${AYAH}`)
    expect(stripBismillahPrefix(`${REF} ${AYAH}`, 9, 1, REF)).toBe(`${REF} ${AYAH}`)
  })

  it('leaves later ayahs untouched', () => {
    expect(stripBismillahPrefix(`${REF} ${AYAH}`, 2, 2, REF)).toBe(`${REF} ${AYAH}`)
  })

  it('leaves text untouched when it does not start with the exact prefix', () => {
    expect(stripBismillahPrefix(AYAH, 2, 1, REF)).toBe(AYAH)
    expect(stripBismillahPrefix(`${REF}X ${AYAH}`, 2, 1, REF)).toBe(`${REF}X ${AYAH}`)
  })

  it('matches on base letters when only diacritics differ, keeping the remainder as is', () => {
    // FIXTURE: placeholder Latin letters plus a combining mark stand in for a diacritic difference.
    const ref = 'ab cd'
    expect(stripBismillahPrefix('a\u0651b cd REST-1 REST-2', 2, 1, ref)).toBe('REST-1 REST-2')
  })

  it('leaves text untouched when no reference is available', () => {
    expect(stripBismillahPrefix(`${REF} ${AYAH}`, 2, 1, null)).toBe(`${REF} ${AYAH}`)
  })
})

describe('fetchBismillahReference', () => {
  const originalFetch = global.fetch
  afterEach(() => {
    global.fetch = originalFetch
  })

  it('returns the upstream text with only the byte-order mark removed', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: { text: `\ufeff${REF}` } }),
    }) as unknown as typeof fetch
    await expect(fetchBismillahReference()).resolves.toBe(REF)
  })

  it('returns null on a failed response or network error', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false }) as unknown as typeof fetch
    await expect(fetchBismillahReference()).resolves.toBeNull()
    global.fetch = jest.fn().mockRejectedValue(new Error('down')) as unknown as typeof fetch
    await expect(fetchBismillahReference()).resolves.toBeNull()
  })
})
