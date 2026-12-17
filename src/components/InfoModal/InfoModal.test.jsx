import { fireEvent, render, screen } from '@testing-library/react';
import InfoModal from './InfoModal';

describe('InfoModal', () => {
  it('explains the three tile colours when open', () => {
    const { container } = render(<InfoModal isOpen onClose={jest.fn()} />);

    expect(screen.getByText('How to play')).toBeInTheDocument();
    expect(
      screen.getByText(/the letter w is in the word and in the correct spot/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/the letter i is in the word but in the wrong spot/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/the letter u is not in the word in any spot/i)
    ).toBeInTheDocument();
    expect(container.querySelector('.correct')).toHaveTextContent('W');
    expect(container.querySelector('.present')).toHaveTextContent('I');
    expect(container.querySelector('.absent')).toHaveTextContent('U');
  });

  it('renders nothing when closed', () => {
    render(<InfoModal isOpen={false} onClose={jest.fn()} />);

    expect(screen.queryByText('How to play')).not.toBeInTheDocument();
  });

  it('closes from the close button and from a click outside', () => {
    const onClose = jest.fn();
    render(<InfoModal isOpen onClose={onClose} />);

    fireEvent.click(screen.getByRole('button'));
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.mouseDown(document.body);
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
