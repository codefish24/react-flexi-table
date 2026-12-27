import { describe, it, expect } from 'vitest';
import { toCsv } from './csv';

const COLUMNS = [
  { key: 'name', title: 'Name' },
  { key: 'note', title: 'Note' },
];

describe('toCsv', () => {
  it('writes a header row and data rows', () => {
    expect(toCsv([{ name: 'Alice', note: 'hi' }], COLUMNS)).toBe('Name,Note\r\nAlice,hi');
  });

  it('quotes commas, quotes and newlines', () => {
    const csv = toCsv([{ name: 'Doe, Jane', note: 'say "hi"\nbye' }], COLUMNS);
    expect(csv.split('\r\n')[1]).toBe('"Doe, Jane","say ""hi""\nbye"');
  });

  it('neutralises spreadsheet formulas', () => {
    const csv = toCsv([{ name: '=HYPERLINK("x")', note: '@SUM(A1)' }], COLUMNS);
    expect(csv.split('\r\n')[1]).toBe(`"'=HYPERLINK(""x"")",'@SUM(A1)`);
  });

  it('keeps negative numbers as numbers', () => {
    expect(toCsv([{ name: -5, note: null }], COLUMNS).split('\r\n')[1]).toBe('-5,');
  });

  it('honours exportable and exportValue', () => {
    const cols = [
      { key: 'name', title: 'Name', exportValue: (v) => v.toUpperCase() },
      { key: 'note', title: 'Note', exportable: false },
    ];
    expect(toCsv([{ name: 'bob', note: 'x' }], cols)).toBe('Name\r\nBOB');
  });
});
