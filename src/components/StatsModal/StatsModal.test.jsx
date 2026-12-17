import { fireEvent, render, screen } from '@testing-library/react';
import StatsModal from './StatsModal';

const gameStats = {
  winDistribution: [1, 4, 2, 0, 0, 0],
  gamesFailed: 1,
  currentStreak: 3,
  bestStreak: 5,
  totalGames: 8,
  successRate: 88,
};

describe('StatsModal', () => {
  const setup = (overrides = {}) => {
    const props = {
      isOpen: true,
      onClose: jest.fn(),
      gameStats,
      numberOfGuessesMade: 3,
      isGameWon: false,
      isGameLost: false,
      isHardMode: false,
      guesses: [],
      showAlert: jest.fn(),
      ...overrides,
    };
    const { container } = render(<StatsModal {...props} />);
    return { props, container };
  };

  it('shows the player statistics', () => {
    setup();

    const statValue = label =>
      screen.getByText(label).parentElement.querySelector('h3');
    expect(statValue('Played')).toHaveTextContent('8');
    expect(statValue('Win Rate %')).toHaveTextContent('88');
    expect(statValue('Current Streak')).toHaveTextContent('3');
    expect(statValue('Best Streak')).toHaveTextContent('5');
  });

  it('draws the guess distribution scaled to the most common result', () => {
    const { container } = setup();

    const bars = container.querySelectorAll('.line');
    expect(bars).toHaveLength(6);
    expect([...bars].map(bar => bar.textContent)).toEqual([
      '1',
      '4',
      '2',
      '0',
      '0',
      '0',
    ]);
    expect(bars[1]).toHaveStyle({ width: '98%' });
    expect(bars[3]).toHaveStyle({ width: '8%' });
  });

  it("highlights today's number of guesses", () => {
    const { container } = setup({ numberOfGuessesMade: 3 });

    const bars = container.querySelectorAll('.line');
    expect(bars[2]).toHaveClass('blue');
    expect(bars[0]).toHaveClass('gray');
    expect(container.querySelectorAll('.blue')).toHaveLength(1);
  });

  it('hides the countdown and share button while the game is in progress', () => {
    setup();

    expect(screen.queryByText('Next word in')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Share' })
    ).not.toBeInTheDocument();
  });

  it('shares the result and confirms it once the game is over', () => {
    const writeText = jest.fn();
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    const { props } = setup({ isGameWon: true, guesses: ['ABCDE'] });

    expect(screen.getByText('Next word in')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Share' }));

    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('1/6'));
    expect(props.showAlert).toHaveBeenCalledWith(
      'Game copied to clipboard',
      'success'
    );
  });
});
