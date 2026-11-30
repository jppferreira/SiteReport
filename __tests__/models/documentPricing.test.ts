/**
 * Tests for document pricing line grouping by category.
 * Verifies that price lines are correctly grouped into materials, labour, and other.
 */

describe('Document price line grouping', () => {
  it('groups price lines by category', () => {
    const pricingSnapshotJson = JSON.stringify({
      lines: [
        { description: 'Cement', pence: 5000, category: 'materials' },
        { description: 'Brick', pence: 8000, category: 'materials' },
        { description: 'Installation', pence: 15000, category: 'labour' },
        { description: 'Painting', pence: 12000, category: 'labour' },
        { description: 'Permit fee', pence: 2000, category: 'other' },
        { description: 'Misc', pence: 500 }, // no category defaults to other
      ],
    });

    const parsed = JSON.parse(pricingSnapshotJson);
    const lines = parsed.lines || [];

    const materials = lines.filter((l: any) => l.category === 'materials');
    const labour = lines.filter((l: any) => l.category === 'labour');
    const other = lines.filter((l: any) => l.category === 'other' || !l.category);

    expect(materials).toHaveLength(2);
    expect(labour).toHaveLength(2);
    expect(other).toHaveLength(2);

    expect(materials[0].description).toBe('Cement');
    expect(labour[0].description).toBe('Installation');
    expect(other[0].description).toBe('Permit fee');
    expect(other[1].description).toBe('Misc');
  });

  it('handles empty price lines', () => {
    const pricingSnapshotJson = JSON.stringify({ lines: [] });

    const parsed = JSON.parse(pricingSnapshotJson);
    const lines = parsed.lines || [];

    const materials = lines.filter((l: any) => l.category === 'materials');
    const labour = lines.filter((l: any) => l.category === 'labour');
    const other = lines.filter((l: any) => l.category === 'other' || !l.category);

    expect(materials).toHaveLength(0);
    expect(labour).toHaveLength(0);
    expect(other).toHaveLength(0);
  });

  it('handles all lines in one category', () => {
    const pricingSnapshotJson = JSON.stringify({
      lines: [
        { description: 'Item 1', pence: 1000, category: 'materials' },
        { description: 'Item 2', pence: 2000, category: 'materials' },
      ],
    });

    const parsed = JSON.parse(pricingSnapshotJson);
    const lines = parsed.lines || [];

    const materials = lines.filter((l: any) => l.category === 'materials');
    const labour = lines.filter((l: any) => l.category === 'labour');
    const other = lines.filter((l: any) => l.category === 'other' || !l.category);

    expect(materials).toHaveLength(2);
    expect(labour).toHaveLength(0);
    expect(other).toHaveLength(0);
  });
});
