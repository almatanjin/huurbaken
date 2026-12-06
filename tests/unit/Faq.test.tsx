import { describe, expect, it } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import en from '../../messages/en.json';
import Faq from '@/components/Faq';

describe('Faq', () => {
  const setup = () => render(<NextIntlClientProvider locale="en" messages={en}><Faq /></NextIntlClientProvider>);

  it('renders all six questions with the first one open', () => {
    setup();
    const buttons = screen.getAllByRole('button', { expanded: undefined }).filter((b) => b.hasAttribute('aria-expanded'));
    expect(buttons).toHaveLength(6);
    expect(buttons[0]).toHaveAttribute('aria-expanded', 'true');
    expect(buttons[1]).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens one answer at a time and links the answer to its question', () => {
    setup();
    const q2 = screen.getByRole('button', { name: /How do you set the price/ });
    fireEvent.click(q2);
    expect(q2).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: /Do my tenants have to leave/ })).toHaveAttribute('aria-expanded', 'false');
    const panel = document.getElementById(q2.getAttribute('aria-controls')!);
    expect(panel).toHaveTextContent('rent roll');
  });

  it('closes an open answer when clicked again', () => {
    setup();
    const q1 = screen.getByRole('button', { name: /Do my tenants have to leave/ });
    fireEvent.click(q1);
    expect(q1).toHaveAttribute('aria-expanded', 'false');
  });
});
