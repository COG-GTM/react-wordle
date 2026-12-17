import { fireEvent, render, screen } from '@testing-library/react';
import { solution } from 'lib/words';
import Keyboard from './Keyboard';

describe('Keyboard', () => {
  const setup = (guesses = []) => {
    const props = {
      onEnter: jest.fn(),
      onDelete: jest.fn(),
      onKeyDown: jest.fn(),
      guesses,
    };
    render(<Keyboard {...props} />);
    return props;
  };

  it('renders every letter plus the ENTER and DELETE keys', () => {
    setup();

    expect(screen.getAllByRole('button')).toHaveLength(28);
    expect(screen.getByRole('button', { name: 'ENTER' })).toHaveClass('action');
    expect(screen.getByRole('button', { name: 'DELETE' })).toHaveClass(
      'action'
    );
  });

  it('forwards on-screen key clicks', () => {
    const props = setup();

    fireEvent.click(screen.getByRole('button', { name: 'Q' }));
    fireEvent.click(screen.getByRole('button', { name: 'ENTER' }));
    fireEvent.click(screen.getByRole('button', { name: 'DELETE' }));

    expect(props.onKeyDown).toHaveBeenCalledWith('Q');
    expect(props.onEnter).toHaveBeenCalledTimes(1);
    expect(props.onDelete).toHaveBeenCalledTimes(1);
  });

  it('handles physical keyboard input', () => {
    const props = setup();

    fireEvent.keyDown(window, { key: 'a' });
    fireEvent.keyDown(window, { key: 'Enter' });
    fireEvent.keyDown(window, { key: 'Backspace' });
    fireEvent.keyDown(window, { key: '1' });
    fireEvent.keyDown(window, { key: 'Shift' });

    expect(props.onKeyDown).toHaveBeenCalledTimes(1);
    expect(props.onKeyDown).toHaveBeenCalledWith('A');
    expect(props.onEnter).toHaveBeenCalledTimes(1);
    expect(props.onDelete).toHaveBeenCalledTimes(1);
  });

  it('stops listening to the keyboard after unmounting', () => {
    const props = {
      onEnter: jest.fn(),
      onDelete: jest.fn(),
      onKeyDown: jest.fn(),
      guesses: [],
    };
    const { unmount } = render(<Keyboard {...props} />);

    unmount();
    fireEvent.keyDown(window, { key: 'a' });

    expect(props.onKeyDown).not.toHaveBeenCalled();
  });

  it('colours keys by the status of guessed letters', () => {
    const guess = solution.toUpperCase();
    setup([guess]);

    guess.split('').forEach(letter => {
      expect(screen.getByRole('button', { name: letter })).toHaveClass(
        'correct'
      );
    });
    const unguessed = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
      .split('')
      .find(letter => !guess.includes(letter));
    const key = screen.getByRole('button', { name: unguessed });
    expect(key).not.toHaveClass('correct');
    expect(key).not.toHaveClass('present');
    expect(key).not.toHaveClass('absent');
  });
});
