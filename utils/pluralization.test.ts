import { pluralize, pluralizeWord } from './pluralization';

describe('pluralize', () => {
  it('returns singular form for count of 1', () => {
    expect(pluralize(1, 'photo')).toBe('1 photo');
    expect(pluralize(1, 'size')).toBe('1 size');
  });

  it('returns plural form for count of 0', () => {
    expect(pluralize(0, 'photo')).toBe('0 photos');
    expect(pluralize(0, 'size')).toBe('0 sizes');
  });

  it('returns plural form for count > 1', () => {
    expect(pluralize(2, 'photo')).toBe('2 photos');
    expect(pluralize(14, 'photo')).toBe('14 photos');
  });

  it('uses custom plural form when provided', () => {
    expect(pluralize(0, 'entry', 'entries')).toBe('0 entries');
    expect(pluralize(2, 'entry', 'entries')).toBe('2 entries');
  });
});

describe('pluralizeWord', () => {
  it('returns singular word for count of 1', () => {
    expect(pluralizeWord(1, 'photo')).toBe('photo');
    expect(pluralizeWord(1, 'size')).toBe('size');
  });

  it('returns plural word for count != 1', () => {
    expect(pluralizeWord(0, 'photo')).toBe('photos');
    expect(pluralizeWord(2, 'photo')).toBe('photos');
  });

  it('uses custom plural when provided', () => {
    expect(pluralizeWord(2, 'entry', 'entries')).toBe('entries');
  });
});
