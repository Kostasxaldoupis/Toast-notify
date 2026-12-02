import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { toast } from '../toast';

const q = (sel: string) => document.querySelector(sel);

describe('toast', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('creates a toast element in the DOM', () => {
    toast('hello', 'success');
    expect(q('.toast-success')).toBeTruthy();
    expect(document.body.textContent).toContain('hello');
  });

  it('defaults to info type', () => {
    toast('hello');
    expect(q('.toast-info')).toBeTruthy();
  });

  it('defaults to top-right position', () => {
    toast('x', 'info');
    expect(q('.toast-top-right')).toBeTruthy();
  });

  it('respects the position option', () => {
    toast('x', 'info', { position: 'bottom-left' });
    expect(q('.toast-bottom-left')).toBeTruthy();
  });

  it('renders an icon per type', () => {
    toast('x', 'error');
    expect(q('.toast-error .toast-icon svg')).toBeTruthy();
  });

  it('shows close button when dismissible', () => {
    toast('x', 'info');
    expect(q('.toast-close')).toBeTruthy();
  });

  it('hides close button when not dismissible', () => {
    toast('x', 'info', { dismissible: false });
    expect(q('.toast-close')).toBeFalsy();
  });

  it('auto-dismisses after duration', () => {
    vi.useFakeTimers();
    toast('x', 'info', { duration: 1000 });
    expect(q('.toast')).toBeTruthy();

    vi.advanceTimersByTime(1000);   // fires dismiss
    vi.advanceTimersByTime(400);    // fires removal fallback
    expect(q('.toast')).toBeFalsy();
  });

  it('returns a dismiss function', () => {
    vi.useFakeTimers();
    const dismiss = toast('x', 'info');
    expect(typeof dismiss).toBe('function');

    dismiss();
    vi.advanceTimersByTime(400);
    expect(q('.toast')).toBeFalsy();
  });

  it('stacks multiple toasts', () => {
    toast('a', 'success');
    toast('b', 'error');
    toast('c', 'info');
    expect(document.querySelectorAll('.toast').length).toBe(3);
  });
});