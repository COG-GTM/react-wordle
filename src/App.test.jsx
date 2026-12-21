import { render, screen } from '@testing-library/react';
import { AlertProvider } from 'context/AlertContext';
import App from './App';

test('renders wordle header', () => {
  render(
    <AlertProvider>
      <App />
    </AlertProvider>
  );
  const heading = screen.getByText(/wordle/i);
  expect(heading).toBeInTheDocument();
});

test('applies the stored custom background color to the page', () => {
  window.localStorage.setItem('background-color', JSON.stringify('#3366ff'));

  const { unmount } = render(
    <AlertProvider>
      <App />
    </AlertProvider>
  );

  expect(document.body.style.getPropertyValue('--color-background')).toBe(
    '#3366ff'
  );

  unmount();
  expect(document.body.style.getPropertyValue('--color-background')).toBe('');
  window.localStorage.clear();
});
