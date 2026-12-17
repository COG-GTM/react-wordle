import { fireEvent, render, screen } from '@testing-library/react';
import Header from './Header';

describe('Header', () => {
  const setup = () => {
    const props = {
      setIsInfoModalOpen: jest.fn(),
      setIsStatsModalOpen: jest.fn(),
      setIsSettingsModalOpen: jest.fn(),
    };
    render(<Header {...props} />);
    return { props, buttons: screen.getAllByRole('button') };
  };

  it('shows the game title', () => {
    setup();

    expect(screen.getByRole('heading', { name: 'WORDLE' })).toBeInTheDocument();
  });

  it('opens the info, stats and settings modals from its buttons', () => {
    const { props, buttons } = setup();
    expect(buttons).toHaveLength(3);

    fireEvent.click(buttons[0]);
    expect(props.setIsInfoModalOpen).toHaveBeenCalledWith(true);

    fireEvent.click(buttons[1]);
    expect(props.setIsStatsModalOpen).toHaveBeenCalledWith(true);

    fireEvent.click(buttons[2]);
    expect(props.setIsSettingsModalOpen).toHaveBeenCalledWith(true);
  });
});
