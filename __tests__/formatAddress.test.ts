import { formatAddress } from '../features/places/formatAddress';

describe('formatAddress', () => {
  test('drops city, state, ZIP and country for Manhattan (Google spelling)', () => {
    expect(formatAddress('2880 Broadway, New York, NY 10025, USA')).toBe('2880 Broadway');
  });

  test('drops "New York, New York 10027" and "United States" (Mapbox spelling)', () => {
    expect(formatAddress('2911 Broadway, New York, New York 10027, United States')).toBe('2911 Broadway');
  });

  test('keeps an outer borough name but drops its state and ZIP', () => {
    expect(formatAddress('1 Bedford Ave, Brooklyn, NY 11211, USA')).toBe('1 Bedford Ave, Brooklyn');
  });

  test('outside New York only the country goes', () => {
    expect(formatAddress('10 Main St, Boston, MA 02108, USA')).toBe('10 Main St, Boston, MA 02108');
  });

  test('a New York State town that is not NYC keeps its city and state', () => {
    expect(formatAddress('5 Elm St, Albany, NY 12207, USA')).toBe('5 Elm St, Albany, NY 12207');
  });

  test('never returns an empty string for a non-empty address', () => {
    expect(formatAddress('New York, NY, USA')).toBe('New York');
  });

  test('empty and missing addresses return an empty string', () => {
    expect(formatAddress('')).toBe('');
    expect(formatAddress(null)).toBe('');
    expect(formatAddress(undefined)).toBe('');
  });

  test('a single segment is returned as is', () => {
    expect(formatAddress('Washington Square Park')).toBe('Washington Square Park');
  });
});
