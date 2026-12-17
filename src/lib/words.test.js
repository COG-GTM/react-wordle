import { WORDS } from 'constants/wordList';

const EPOCH_MS = new Date(2022, 0).valueOf();
const MS_IN_DAY = 86400000;

// lib/words picks the solution from Date.now() when it is first imported,
// so load a fresh copy of the module for the chosen day.
const loadWordsOnDay = dayIndex => {
  jest
    .spyOn(Date, 'now')
    .mockReturnValue(EPOCH_MS + dayIndex * MS_IN_DAY + MS_IN_DAY / 2);
  let words;
  jest.isolateModules(() => {
    words = require('./words');
  });
  return words;
};

afterEach(() => {
  jest.restoreAllMocks();
});

describe('getWordOfDay', () => {
  it('returns the first word on the game epoch day', () => {
    const { getWordOfDay } = loadWordsOnDay(0);

    expect(getWordOfDay()).toEqual({
      solution: WORDS[0],
      solutionIndex: 0,
      tomorrow: EPOCH_MS + MS_IN_DAY,
    });
  });

  it('advances one word per day', () => {
    const words = loadWordsOnDay(1);

    expect(words.solution).toBe('there');
    expect(words.solutionIndex).toBe(1);
    expect(words.tomorrow).toBe(EPOCH_MS + 2 * MS_IN_DAY);
  });

  it('wraps around the word list once every word has been used', () => {
    const { solution, solutionIndex } = loadWordsOnDay(WORDS.length + 2);

    expect(solutionIndex).toBe(WORDS.length + 2);
    expect(solution).toBe(WORDS[2]);
  });
});

describe('isWordValid', () => {
  const { isWordValid } = loadWordsOnDay(1);

  it('accepts solution words regardless of case', () => {
    expect(isWordValid('THERE')).toBe(true);
    expect(isWordValid('which')).toBe(true);
  });

  it('accepts words that are only in the valid guesses list', () => {
    expect(isWordValid('aahed')).toBe(true);
  });

  it('rejects unknown words', () => {
    expect(isWordValid('zzzzz')).toBe(false);
    expect(isWordValid('abc')).toBe(false);
  });
});

describe('getGuessStatuses (solution "there")', () => {
  let getGuessStatuses;
  beforeEach(() => {
    ({ getGuessStatuses } = loadWordsOnDay(1));
  });

  it('marks every letter correct for the solution', () => {
    expect(getGuessStatuses('THERE')).toEqual(Array(5).fill('correct'));
  });

  it('marks letters that are not in the solution absent', () => {
    expect(getGuessStatuses('BUMPY')).toEqual(Array(5).fill('absent'));
  });

  it('only counts each solution letter once for duplicates', () => {
    // the last E is correct, the first E takes the remaining E,
    // so the second E has nothing left to match
    expect(getGuessStatuses('EERIE')).toEqual([
      'present',
      'absent',
      'present',
      'absent',
      'correct',
    ]);
  });
});

describe('getStatuses (solution "there")', () => {
  it('returns the best known status for every guessed letter', () => {
    const { getStatuses } = loadWordsOnDay(1);

    expect(getStatuses(['EERIE'])).toEqual({
      E: 'correct',
      R: 'present',
      I: 'absent',
    });
  });

  it('never downgrades a letter that was already correct', () => {
    const { getStatuses } = loadWordsOnDay(1);

    const statuses = getStatuses(['THERE', 'EERIE']);

    expect(statuses.R).toBe('correct');
    expect(statuses.E).toBe('correct');
    expect(statuses.I).toBe('absent');
  });

  it('returns an empty object before any guess', () => {
    const { getStatuses } = loadWordsOnDay(1);

    expect(getStatuses([])).toEqual({});
  });
});

describe('findFirstUnusedReveal (hard mode, solution "there")', () => {
  let findFirstUnusedReveal;
  beforeEach(() => {
    ({ findFirstUnusedReveal } = loadWordsOnDay(1));
  });

  it('allows any word before the first guess', () => {
    expect(findFirstUnusedReveal('BUMPY', [])).toBe(false);
  });

  it('requires correct letters to stay in place', () => {
    expect(findFirstUnusedReveal('TOWER', ['THOSE'])).toBe(
      'Must use H in position 2'
    );
  });

  it('requires present letters to be reused', () => {
    expect(findFirstUnusedReveal('STOLE', ['EERIE'])).toBe(
      'Guess must contain R'
    );
  });

  it('requires every revealed copy of a duplicate letter', () => {
    expect(findFirstUnusedReveal('RIDGE', ['EERIE'])).toBe(
      'Guess must contain E'
    );
  });

  it('accepts a guess that uses every revealed letter', () => {
    expect(findFirstUnusedReveal('THREE', ['THOSE'])).toBe(false);
  });
});

describe('addStatsForCompletedGame', () => {
  const { addStatsForCompletedGame } = loadWordsOnDay(1);
  const makeStats = () => ({
    winDistribution: [0, 1, 0, 0, 0, 0],
    gamesFailed: 1,
    currentStreak: 1,
    bestStreak: 1,
    totalGames: 2,
    successRate: 50,
  });

  it('records a win in the distribution and extends the streak', () => {
    const stats = addStatsForCompletedGame(makeStats(), 2);

    expect(stats.totalGames).toBe(3);
    expect(stats.winDistribution).toEqual([0, 1, 1, 0, 0, 0]);
    expect(stats.currentStreak).toBe(2);
    expect(stats.bestStreak).toBe(2);
    expect(stats.gamesFailed).toBe(1);
    expect(stats.successRate).toBe(67);
  });

  it('keeps the best streak when the current streak is shorter', () => {
    const stats = addStatsForCompletedGame(
      { ...makeStats(), currentStreak: 0, bestStreak: 5 },
      0
    );

    expect(stats.currentStreak).toBe(1);
    expect(stats.bestStreak).toBe(5);
  });

  it('records a loss and resets the streak', () => {
    const stats = addStatsForCompletedGame(makeStats(), 6);

    expect(stats.totalGames).toBe(3);
    expect(stats.gamesFailed).toBe(2);
    expect(stats.currentStreak).toBe(0);
    expect(stats.bestStreak).toBe(1);
    expect(stats.winDistribution).toEqual([0, 1, 0, 0, 0, 0]);
    expect(stats.successRate).toBe(33);
  });
});

describe('generateEmojiGrid (solution "there")', () => {
  it('renders one emoji row per guess', () => {
    const { generateEmojiGrid } = loadWordsOnDay(1);

    expect(generateEmojiGrid(['EERIE', 'THERE'])).toBe(
      '🟨⬜🟨⬜🟩\n🟩🟩🟩🟩🟩'
    );
  });
});

describe('shareStatus (solution "there")', () => {
  let writeText;
  beforeEach(() => {
    writeText = jest.fn();
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
  });

  it('copies the game number, score, mode and grid to the clipboard', () => {
    const { shareStatus } = loadWordsOnDay(1);

    shareStatus(['EERIE', 'THERE'], false, true);

    const text = writeText.mock.calls[0][0];
    expect(text).toContain('Wordle Game\n#1');
    expect(text).toContain('2/6');
    expect(text).toContain('Hard Mode');
    expect(text).toMatch(/🟨⬜🟨⬜🟩\n🟩🟩🟩🟩🟩$/);
  });

  it('shows X as the score for a lost game', () => {
    const { shareStatus } = loadWordsOnDay(1);

    shareStatus(['EERIE'], true, false);

    const text = writeText.mock.calls[0][0];
    expect(text).toContain('X/6');
    expect(text).not.toContain('Hard Mode');
  });
});
