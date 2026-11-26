// Quran and Ayah Types

export interface QuranEdition {
  identifier: string // e.g., 'en.asad', 'quran-uthmani'
  language: string // e.g., 'en', 'ar'
  name: string // e.g., 'Asad', 'القرآن الكريم'
  englishName: string // e.g., 'Muhammad Asad'
  format: 'text' | 'audio'
  type: 'translation' | 'quran' | 'tafsir' | 'transliteration'
  direction: 'ltr' | 'rtl'
}

export interface QuranSurah {
  number: number // Surah number (1-114)
  name: string // Arabic name
  englishName: string // English name
  englishNameTranslation: string // English meaning
  numberOfAyahs: number
  revelationType: 'Meccan' | 'Medinan'
}

export interface QuranAyah {
  number: number // Global ayah number (1-6236)
  text: string // Arabic or translated text
  edition: QuranEdition
  surah: QuranSurah
  numberInSurah: number // Ayah number within surah
  juz: number
  manzil: number
  page: number
  ruku: number
  hizbQuarter: number
  sajda: boolean
}

// Response from AlQuran Cloud API for single edition
export interface AlQuranCloudSingleResponse {
  code: number
  status: string
  data: QuranAyah
}

// Response from AlQuran Cloud API for multiple editions (single ayah)
export interface AlQuranCloudMultiResponse {
  code: number
  status: string
  data: QuranAyah[]
}

// Surah data with all ayahs (used for full surah endpoint)
export interface QuranSurahData {
  number: number
  name: string
  englishName: string
  englishNameTranslation: string
  revelationType: 'Meccan' | 'Medinan'
  numberOfAyahs: number
  ayahs: QuranAyah[]
  edition: QuranEdition
}

// Response from AlQuran Cloud API for multiple editions (full surah)
export interface AlQuranCloudSurahMultiResponse {
  code: number
  status: string
  data: QuranSurahData[]
}

// Our formatted response from /api/quran
export interface DailyQuranResponse {
  arabic: QuranAyah
  translation: QuranAyah
  surah: QuranSurah
  ayahNumber: number // Global ayah number
  numberInSurah: number // Ayah number within surah
}

// Translation preference types
export type QuranTranslationId = 
  | 'en.asad'      // Muhammad Asad (default)
  | 'en.sahih'     // Sahih International
  | 'en.pickthall' // Marmaduke Pickthall
  | 'en.yusufali'  // Abdullah Yusuf Ali

export interface QuranTranslation {
  id: QuranTranslationId
  name: string
  translator: string
  description?: string
}

export const QURAN_TRANSLATIONS: QuranTranslation[] = [
  { 
    id: 'en.asad', 
    name: 'Muhammad Asad', 
    translator: 'Muhammad Asad',
    description: 'Contemporary, explanatory translation'
  },
  { 
    id: 'en.sahih', 
    name: 'Sahih International', 
    translator: 'Sahih International',
    description: 'Clear, modern English'
  },
  { 
    id: 'en.pickthall', 
    name: 'Pickthall', 
    translator: 'Marmaduke Pickthall',
    description: 'Classic English translation'
  },
  { 
    id: 'en.yusufali', 
    name: 'Yusuf Ali', 
    translator: 'Abdullah Yusuf Ali',
    description: 'Traditional, widely-used'
  },
]

// Favorite item data structure
export interface QuranFavoriteData {
  ayahNumber: number
  numberInSurah: number
  surahNumber: number
  surahName: string
  arabicText: string
  translationText: string
  translationId: QuranTranslationId
}

// Full Surah Response (for Quran Browser)
export interface FullSurahResponse {
  surah: QuranSurah
  ayahs: AyahPair[]
  translation: QuranTranslationId
  /** Bismillah shown as a header before ayah 1. Absent for surahs 1 and 9, or if it could not be separated. */
  bismillah?: string
}

// Ayah pair (Arabic + Transliteration + Translation)
export interface AyahPair {
  numberInSurah: number
  globalNumber: number
  arabic: QuranAyah
  transliteration: QuranAyah
  translation: QuranAyah
}

// Bookmark data structure
export interface BookmarkData {
  id?: string
  user_id: string
  surah_number: number
  ayah_number: number
  created_at?: string
  updated_at?: string
}

// Juz data (from quranData.ts)
export interface JuzData {
  number: number
  startSurah: number
  startAyah: number
  endSurah: number
  endAyah: number
}

// Audio Recitation Types (V1.2)

// Audio edition/reciter definition
export interface QuranAudioEdition {
  identifier: string // e.g., 'ar.alafasy'
  name: string // Arabic name
  englishName: string // e.g., 'Alafasy'
  language: string // e.g., 'ar'
}

// Reciter preference type - only includes reciters with verified CDN audio files
export type QuranReciterId = 
  | 'ar.alafasy'            // Mishary Alafasy (default)
  | 'ar.husary'             // Mahmoud Khalil Al-Hussary
  | 'ar.husarymujawwad'     // Mahmoud Khalil Al-Hussary (Mujawwad style)
  | 'ar.shaatree'           // Abu Bakr Ash-Shaatree
  | 'ar.mahermuaiqly'       // Maher Al Muaiqly
  | 'ar.minshawi'           // Muhammad Siddiq Al-Minshawi

// Tafsir Types (V1.2)

// Translated name structure from Quran.com API
export interface TafsirTranslatedName {
  name: string
  language_name: string
}

// Tafsir resource definition from Quran.com API
export interface TafsirResource {
  id: number
  name: string
  author_name: string
  slug: string
  language_name: string
  translated_name: TafsirTranslatedName
}

// Response from Quran.com API for tafsir list
export interface QuranComTafsirListResponse {
  tafsirs: TafsirResource[]
}

// Tafsir content from Quran.com API
export interface TafsirContent {
  verses: {
    [key: string]: {
      id: number
    }
  }
  resource_id: number
  resource_name: string
  language_id: number
  slug: string
  translated_name: TafsirTranslatedName
  text: string // HTML formatted text
}

// Response from Quran.com API for tafsir content
export interface QuranComTafsirContentResponse {
  tafsir: TafsirContent
}

// Default tafsir ID (Ibn Kathir - English)
export const DEFAULT_TAFSIR_ID = 169

