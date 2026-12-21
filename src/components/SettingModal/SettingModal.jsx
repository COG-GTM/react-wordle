import Modal from 'components/Modal';
import Switch from 'components/Switch';
import styles from './SettingModal.module.scss';

const DEFAULT_BACKGROUND = { dark: '#191919', light: '#ffffff' };

const SettingModal = ({
  isOpen,
  onClose,
  isHardMode,
  isDarkMode,
  isHighContrastMode,
  setIsHardMode,
  setIsDarkMode,
  setIsHighContrastMode,
  backgroundColor,
  setBackgroundColor,
}) => {
  const defaultBackground = isDarkMode
    ? DEFAULT_BACKGROUND.dark
    : DEFAULT_BACKGROUND.light;

  return (
    <Modal title="Setting" isOpen={isOpen} onClose={onClose}>
      <Row
        title="Hard Mode"
        desc="Any revealed hints must be used in subsequent guesses"
      >
        <Switch isOn={isHardMode} onToggle={setIsHardMode} />
      </Row>
      <Row title="Dark Mode">
        <Switch isOn={isDarkMode} onToggle={setIsDarkMode} />
      </Row>
      <Row title="High Contrast Mode" desc="For improved color vision">
        <Switch isOn={isHighContrastMode} onToggle={setIsHighContrastMode} />
      </Row>
      <Row title="Background Color" desc="Pick a custom page background">
        {backgroundColor && (
          <button
            type="button"
            className={styles.reset}
            onClick={() => setBackgroundColor('')}
          >
            Reset
          </button>
        )}
        <input
          type="color"
          aria-label="Background color"
          className={styles.colorPicker}
          value={backgroundColor || defaultBackground}
          onChange={e =>
            setBackgroundColor(
              e.target.value === defaultBackground ? '' : e.target.value
            )
          }
        />
      </Row>
    </Modal>
  );
};

const Row = ({ title, desc, children }) => {
  return (
    <div className={styles.row}>
      <div>
        <h2 className={styles.title}>{title}</h2>
        <h3 className={styles.desc}>{desc}</h3>
      </div>
      <div>{children}</div>
    </div>
  );
};

export default SettingModal;
