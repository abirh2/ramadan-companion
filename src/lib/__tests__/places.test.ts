import { formatCuisine, formatTagValue } from '../places'

describe('place label formatters', () => {
  it('formats cuisine and OSM tag values for display', () => {
    expect(formatCuisine('middle_eastern;kebab')).toBe('Middle eastern, kebab')
    expect(formatCuisine(undefined)).toBe('')
    expect(formatTagValue('sunni_hanafi')).toBe('Sunni hanafi')
  })
})
