import { parseDecimalInput, parseIntegerInput } from '../input';

describe('calculator input parsing', () => {
  test('accepts plain and decimal numbers', () => {
    expect(parseDecimalInput('130')).toBe(130);
    expect(parseDecimalInput('7.5')).toBe(7.5);
    expect(parseDecimalInput(' 0.25 ')).toBe(0.25);
    expect(parseDecimalInput('.5')).toBe(0.5);
    expect(parseDecimalInput('7,5')).toBe(7.5);
  });

  test('rejects text, empty values, and mixed input', () => {
    expect(parseDecimalInput('')).toBeNaN();
    expect(parseDecimalInput('abc')).toBeNaN();
    expect(parseDecimalInput('8 cameras')).toBeNaN();
    expect(parseDecimalInput('1.2.3')).toBeNaN();
    expect(parseDecimalInput('1e3')).toBeNaN();
  });

  test('parses whole numbers only', () => {
    expect(parseIntegerInput('8')).toBe(8);
    expect(parseIntegerInput(' -3 ')).toBe(-3);
    expect(parseIntegerInput('7.5')).toBeNaN();
    expect(parseIntegerInput('8abc')).toBeNaN();
    expect(parseIntegerInput('')).toBeNaN();
  });
});
