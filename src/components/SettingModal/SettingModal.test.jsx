import { fireEvent, render, screen } from '@testing-library/react';
import SettingModal from './SettingModal';

describe('SettingModal', () => {
  const setup = (overrides = {}) => {
    const props = {
      isOpen: true,
      onClose: jest.fn(),
      isHardMode: false,
      isDarkMode: true,
      isHighContrastMode: false,
      setIsHardMode: jest.fn(),
      setIsDarkMode: jest.fn(),
      setIsHighContrastMode: jest.fn(),
      backgroundColor: '',
      setBackgroundColor: jest.fn(),
      ...overrides,
    };
    const { container } = render(<SettingModal {...props} />);
    return { props, container, switches: screen.getAllByRole('checkbox') };
  };

  it('lists every setting with its description', () => {
    setup();

    expect(screen.getByText('Setting')).toBeInTheDocument();
    expect(screen.getByText('Hard Mode')).toBeInTheDocument();
    expect(
      screen.getByText('Any revealed hints must be used in subsequent guesses')
    ).toBeInTheDocument();
    expect(screen.getByText('Dark Mode')).toBeInTheDocument();
    expect(screen.getByText('High Contrast Mode')).toBeInTheDocument();
    expect(screen.getByText('For improved color vision')).toBeInTheDocument();
  });

  it('reflects the current setting values in its switches', () => {
    const { switches } = setup();

    expect(switches).toHaveLength(3);
    expect(switches[0]).not.toBeChecked();
    expect(switches[1]).toBeChecked();
    expect(switches[2]).not.toBeChecked();
  });

  it('toggles each setting from its switch', () => {
    const { props, switches } = setup();

    fireEvent.click(switches[0]);
    expect(props.setIsHardMode).toHaveBeenCalledTimes(1);

    fireEvent.click(switches[1]);
    expect(props.setIsDarkMode).toHaveBeenCalledTimes(1);

    fireEvent.click(switches[2]);
    expect(props.setIsHighContrastMode).toHaveBeenCalledTimes(1);
  });

  it('toggles a setting when its switch label is clicked', () => {
    const { props, container } = setup();

    fireEvent.click(container.querySelectorAll('label')[2]);

    expect(props.setIsHighContrastMode).toHaveBeenCalledTimes(1);
  });

  it('shows the theme default background color when none is set', () => {
    setup();

    expect(screen.getByLabelText('Background color')).toHaveValue('#191919');
    expect(screen.queryByText('Reset')).not.toBeInTheDocument();
  });

  it('sets a custom background color from the color picker', () => {
    const { props } = setup();

    fireEvent.change(screen.getByLabelText('Background color'), {
      target: { value: '#3366ff' },
    });

    expect(props.setBackgroundColor).toHaveBeenCalledWith('#3366ff');
  });

  it('clears the override when the theme default color is picked', () => {
    const { props } = setup({ backgroundColor: '#3366ff' });

    fireEvent.change(screen.getByLabelText('Background color'), {
      target: { value: '#191919' },
    });

    expect(props.setBackgroundColor).toHaveBeenCalledWith('');
  });

  it('resets a custom background color', () => {
    const { props } = setup({ backgroundColor: '#3366ff' });

    expect(screen.getByLabelText('Background color')).toHaveValue('#3366ff');
    fireEvent.click(screen.getByText('Reset'));

    expect(props.setBackgroundColor).toHaveBeenCalledWith('');
  });

  it('renders nothing when closed', () => {
    render(
      <SettingModal
        isOpen={false}
        onClose={jest.fn()}
        setIsHardMode={jest.fn()}
        setIsDarkMode={jest.fn()}
        setIsHighContrastMode={jest.fn()}
      />
    );

    expect(screen.queryByText('Hard Mode')).not.toBeInTheDocument();
  });
});
