import { act, render } from '@testing-library/react';
import { solution } from 'lib/words';
import { MAX_CHALLENGES, MAX_WORD_LENGTH } from 'constants/settings';
import Grid from './Grid';

const getRows = container => container.firstChild.children;

describe('Grid', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('renders an empty board before the first guess', () => {
    const { container } = render(
      <Grid
        currentGuess=""
        guesses={[]}
        isJiggling={false}
        setIsJiggling={jest.fn()}
      />
    );

    const rows = getRows(container);
    expect(rows).toHaveLength(MAX_CHALLENGES);
    expect(container.querySelectorAll('.cell')).toHaveLength(
      MAX_CHALLENGES * MAX_WORD_LENGTH
    );
    expect(container.querySelectorAll('.fill')).toHaveLength(0);
  });

  it('shows completed guesses with their statuses and the current guess', () => {
    const { container } = render(
      <Grid
        currentGuess={['A', 'B']}
        guesses={[solution.toUpperCase()]}
        isJiggling={false}
        setIsJiggling={jest.fn()}
      />
    );

    const [completedRow, currentRow] = getRows(container);
    expect(getRows(container)).toHaveLength(MAX_CHALLENGES);
    expect(completedRow).toHaveTextContent(solution.toUpperCase());
    expect(completedRow.querySelectorAll('.correct')).toHaveLength(
      MAX_WORD_LENGTH
    );
    expect(completedRow.querySelectorAll('.reveal')).toHaveLength(
      MAX_WORD_LENGTH
    );
    expect(currentRow).toHaveTextContent('AB');
    expect(currentRow.querySelectorAll('.fill')).toHaveLength(2);
  });

  it('drops the current row once every guess is used', () => {
    const guesses = Array(MAX_CHALLENGES).fill(solution.toUpperCase());

    const { container } = render(
      <Grid
        currentGuess={[]}
        guesses={guesses}
        isJiggling={false}
        setIsJiggling={jest.fn()}
      />
    );

    expect(getRows(container)).toHaveLength(MAX_CHALLENGES);
    expect(container.querySelectorAll('.reveal')).toHaveLength(
      MAX_CHALLENGES * MAX_WORD_LENGTH
    );
  });

  it('shakes the current row and stops after 500ms', () => {
    jest.useFakeTimers();
    const setIsJiggling = jest.fn();

    const { container } = render(
      <Grid
        currentGuess={['A']}
        guesses={[]}
        isJiggling
        setIsJiggling={setIsJiggling}
      />
    );

    expect(getRows(container)[0]).toHaveClass('jiggle');
    expect(setIsJiggling).not.toHaveBeenCalled();

    act(() => jest.advanceTimersByTime(500));

    expect(setIsJiggling).toHaveBeenCalledWith(false);
  });
});
