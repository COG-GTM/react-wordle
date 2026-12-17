import { VALID_GUESSES } from './validGuesses';
import { WORDS } from './wordList';
import { MAX_WORD_LENGTH } from './settings';

const WORD_PATTERN = new RegExp(`^[a-z]{${MAX_WORD_LENGTH}}$`);

describe('VALID_GUESSES', () => {
  it('only contains lowercase words of the game word length', () => {
    expect(VALID_GUESSES.length).toBeGreaterThan(0);
    expect(VALID_GUESSES.filter(w => !WORD_PATTERN.test(w))).toEqual([]);
  });

  it('has no duplicates', () => {
    expect(new Set(VALID_GUESSES).size).toBe(VALID_GUESSES.length);
  });

  it('is sorted alphabetically', () => {
    expect(VALID_GUESSES).toEqual([...VALID_GUESSES].sort());
  });
});

describe('WORDS', () => {
  it('only contains lowercase words of the game word length', () => {
    expect(WORDS.length).toBeGreaterThan(0);
    expect(WORDS.filter(w => !WORD_PATTERN.test(w))).toEqual([]);
  });

  it('has no duplicate solutions', () => {
    expect(new Set(WORDS).size).toBe(WORDS.length);
  });

  it('includes solutions that are not in VALID_GUESSES', () => {
    const validGuesses = new Set(VALID_GUESSES);

    expect(WORDS.some(w => !validGuesses.has(w))).toBe(true);
  });
});
