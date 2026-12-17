import { act, renderHook } from '@testing-library/react';
import useLocalStorage from './useLocalStorage';

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('useLocalStorage', () => {
  it('returns the initial value when nothing is stored', () => {
    const { result } = renderHook(() => useLocalStorage('key', { a: 1 }));

    expect(result.current[0]).toEqual({ a: 1 });
  });

  it('reads the stored JSON value', () => {
    window.localStorage.setItem('key', JSON.stringify(['ABC']));

    const { result } = renderHook(() => useLocalStorage('key', []));

    expect(result.current[0]).toEqual(['ABC']);
  });

  it('persists a new value to state and localStorage', () => {
    const { result } = renderHook(() => useLocalStorage('key', false));

    act(() => result.current[1](true));

    expect(result.current[0]).toBe(true);
    expect(window.localStorage.getItem('key')).toBe('true');
  });

  it('accepts an updater function like useState', () => {
    const { result } = renderHook(() => useLocalStorage('count', 1));

    act(() => result.current[1](n => n + 1));

    expect(result.current[0]).toBe(2);
    expect(window.localStorage.getItem('count')).toBe('2');
  });

  it('falls back to the initial value when the stored value is invalid', () => {
    jest.spyOn(console, 'log').mockImplementation(() => {});
    window.localStorage.setItem('key', '{not json');

    const { result } = renderHook(() => useLocalStorage('key', 'fallback'));

    expect(result.current[0]).toBe('fallback');
    expect(console.log).toHaveBeenCalled();
  });

  it('keeps the state when localStorage cannot be written', () => {
    jest.spyOn(console, 'log').mockImplementation(() => {});
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota exceeded');
    });
    const { result } = renderHook(() => useLocalStorage('key', 0));

    act(() => result.current[1](5));

    expect(result.current[0]).toBe(5);
    expect(console.log).toHaveBeenCalled();
  });
});
