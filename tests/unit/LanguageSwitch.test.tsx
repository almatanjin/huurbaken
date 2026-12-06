import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import en from '../../messages/en.json';

vi.mock('@/i18n/navigation', () => ({
  usePathname: () => '/privacy',
  Link: ({ href, locale, children, ...rest }: { href: string; locale?: string; children: React.ReactNode }) => (
    <a href={`/${locale}${href === '/' ? '' : href}`} {...rest}>{children}</a>
  )
}));

import LanguageSwitch from '@/components/LanguageSwitch';

describe('LanguageSwitch', () => {
  it('links to the same page in both languages and marks the current one', () => {
    render(<NextIntlClientProvider locale="en" messages={en}><LanguageSwitch /></NextIntlClientProvider>);
    const group = screen.getByRole('group', { name: 'Language' });
    expect(group).toBeInTheDocument();
    const nlLink = screen.getByRole('link', { name: 'Nederlands' });
    const enLink = screen.getByRole('link', { name: 'English' });
    expect(nlLink).toHaveAttribute('href', '/nl/privacy');
    expect(nlLink).toHaveAttribute('hreflang', 'nl');
    expect(enLink).toHaveAttribute('aria-current', 'true');
    expect(nlLink).not.toHaveAttribute('aria-current');
  });
});
