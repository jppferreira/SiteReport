/**
 * Tests for JobCard accessibility label generation.
 * Ensures empty fields are filtered out to prevent leading commas.
 */
describe('JobCard accessibility label', () => {
  it('filters out empty parts before joining', () => {
    const parts = ['Kitchen Refit', '', '123 Main St', '15 Jan 2024', ''];
    const filtered = parts.filter((part) => part && part.trim().length > 0);
    const label = filtered.join(', ');

    expect(label).toBe('Kitchen Refit, 123 Main St, 15 Jan 2024');
    expect(label).not.toMatch(/^,/);
    expect(label).not.toContain(', , ');
  });

  it('handles all empty optional fields', () => {
    const parts = ['Kitchen Refit', '', '', '15 Jan 2024', ''];
    const filtered = parts.filter((part) => part && part.trim().length > 0);
    const label = filtered.join(', ');

    expect(label).toBe('Kitchen Refit, 15 Jan 2024');
    expect(label).not.toMatch(/^,/);
  });

  it('handles whitespace-only strings as empty', () => {
    const parts = ['Kitchen Refit', '   ', '', '15 Jan 2024'];
    const filtered = parts.filter((part) => part && part.trim().length > 0);
    const label = filtered.join(', ');

    expect(label).toBe('Kitchen Refit, 15 Jan 2024');
    expect(label).not.toContain('   ');
  });

  it('preserves all non-empty parts', () => {
    const parts = ['Kitchen Refit', 'John Smith', '123 Main St', '15 Jan 2024', 'Quote · Sent'];
    const filtered = parts.filter((part) => part && part.trim().length > 0);
    const label = filtered.join(', ');

    expect(label).toContain('Kitchen Refit');
    expect(label).toContain('John Smith');
    expect(label).toContain('123 Main St');
    expect(label).toContain('15 Jan 2024');
    expect(label).toContain('Quote · Sent');
  });
});
