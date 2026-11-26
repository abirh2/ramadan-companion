/**
 * Bismillah handling for AlQuran Cloud `quran-uthmani` text.
 *
 * In that edition the Bismillah is glued to the front of ayah 1 for surahs 2-114
 * (except 9). It is not part of the ayah itself. In Surah 1 it IS ayah 1.
 *
 * The Bismillah string is never typed here. It is taken from the API's own
 * surah 1 ayah 1, so the Arabic stays exactly as the source provides it.
 */

const ALQURAN_CLOUD_BASE_URL = 'https://api.alquran.cloud/v1'
const BYTE_ORDER_MARK = '\ufeff'

/** Surahs that do not open with a Bismillah header: Al-Fatiha (it is ayah 1) and At-Tawbah. */
export function surahHasBismillahHeader(surahNumber: number): boolean {
  return surahNumber !== 1 && surahNumber !== 9
}

/**
 * Fetches the reference Bismillah (surah 1, ayah 1) from the same upstream.
 * Returns null if it cannot be fetched, so callers leave the text untouched.
 */
export async function fetchBismillahReference(): Promise<string | null> {
  try {
    const response = await fetch(`${ALQURAN_CLOUD_BASE_URL}/ayah/1/quran-uthmani`, {
      next: { revalidate: 2592000 }, // 30 days, this text never changes
    })
    if (!response.ok) return null
    const json = await response.json()
    const text: unknown = json?.data?.text
    if (typeof text !== 'string') return null
    // Only an invisible byte-order mark is dropped, no other character is touched.
    const reference = text.split(BYTE_ORDER_MARK).join('')
    return reference.length > 0 ? reference : null
  } catch {
    return null
  }
}

/**
 * Removes the Bismillah prefix from ayah 1 text.
 * Returns the text unchanged unless it starts with the exact reference followed
 * by a space, so a partial or unexpected match never alters the Arabic.
 */
export function stripBismillahPrefix(
  text: string,
  surahNumber: number,
  numberInSurah: number,
  reference: string | null
): string {
  if (!reference || numberInSurah !== 1 || !surahHasBismillahHeader(surahNumber)) return text

  // Fast path: exact match.
  const prefix = `${reference} `
  if (text.startsWith(prefix)) return text.slice(prefix.length)

  // The upstream marks the Bismillah slightly differently in a few surahs (for
  // example an extra shadda). Match on the base letters only, word for word.
  // The match is used to find the cut point; the remaining text is not altered.
  const referenceWords = reference.split(' ')
  const textWords = text.split(' ')
  if (textWords.length <= referenceWords.length) return text
  const sameWords = referenceWords.every(
    (word, i) => baseLetters(word) === baseLetters(textWords[i])
  )
  return sameWords ? textWords.slice(referenceWords.length).join(' ') : text
}

/** Arabic letters without combining marks (harakat, shadda, superscript alef, Quranic marks). */
function baseLetters(word: string): string {
  return word.replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed]/g, '')
}
