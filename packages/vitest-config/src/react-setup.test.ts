// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { createElement } from 'react';
import { describe, expect, it, vi } from 'vitest';

const ownScrollIntoView = () => undefined;
Element.prototype.scrollIntoView = ownScrollIntoView;

await import('./react-setup.ts');

describe('react setup', () => {
  it('adds jest-dom matchers', () => {
    render(createElement('p', null, 'hello'));

    expect(screen.getByText('hello')).toBeInTheDocument();
  });

  it('unmounts what the previous test rendered', () => {
    expect(screen.queryByText('hello')).not.toBeInTheDocument();
  });

  it('adds ResizeObserver when jsdom lacks it', () => {
    const observer = new ResizeObserver(() => undefined);

    expect(() => {
      observer.observe(document.body);
      observer.unobserve(document.body);
      observer.disconnect();
    }).not.toThrow();
  });

  it('opens and closes dialogs', () => {
    const dialog = document.createElement('dialog');
    const onClose = vi.fn();
    dialog.addEventListener('close', onClose);

    dialog.showModal();
    expect(dialog.open).toBe(true);

    dialog.close();
    expect(dialog.open).toBe(false);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('keeps an implementation that already exists', () => {
    expect(Element.prototype.scrollIntoView).toBe(ownScrollIntoView);
  });
});
