import { render, screen } from '@testing-library/react'
import { SurahList } from '../SurahList'

jest.mock('@/hooks/useQuranBookmarks', () => ({
  useQuranBookmarks: () => ({ getBookmark: () => undefined }),
}))

describe('SurahList spelling-tolerant search', () => {
  it.each([
    ['Baqarah', '/quran/2'],
    ['Fatihah', '/quran/1'],
    ['Yasin', '/quran/36'],
    ['Rahman', '/quran/55'],
    ['الفاتحة', '/quran/1'],
  ])('finds %s', (query, href) => {
    render(<SurahList searchQuery={query} />)
    expect(screen.getAllByRole('link').map((a) => a.getAttribute('href'))).toContain(href)
  })
})
