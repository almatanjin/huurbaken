import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import en from '../../messages/en.json';
import nl from '../../messages/nl.json';
import OfferForm from '@/components/OfferForm';

const renderForm = (locale: 'en' | 'nl' = 'en') =>
  render(
    <NextIntlClientProvider locale={locale} messages={locale === 'en' ? en : nl}>
      <OfferForm />
    </NextIntlClientProvider>
  );

const next = () => fireEvent.click(screen.getByRole('button', { name: /^Next/ }));

describe('OfferForm', () => {
  beforeEach(() => vi.restoreAllMocks());

  it('starts on step 1 with the property type cards', () => {
    renderForm();
    expect(screen.getByText('Step 1 of 4')).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Rented home' })).toHaveAttribute('aria-checked', 'true');
  });

  it('shows errors and stays on step 1 when postcode and number are missing', () => {
    renderForm();
    next();
    expect(screen.getByText('Step 1 of 4')).toBeInTheDocument();
    expect(screen.getAllByText('Please fill this in.')).toHaveLength(2);
    expect(screen.getByLabelText('Postcode')).toHaveAttribute('aria-invalid', 'true');
  });

  it('lets you pick a property type with the keyboard-reachable radio buttons', () => {
    renderForm();
    fireEvent.click(screen.getByRole('radio', { name: 'Portfolio' }));
    expect(screen.getByRole('radio', { name: 'Portfolio' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('radio', { name: 'Rented home' })).toHaveAttribute('aria-checked', 'false');
  });

  it('walks through all four steps and submits the lead', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    renderForm();
    fireEvent.change(screen.getByLabelText('Postcode'), { target: { value: '1017ab' } });
    fireEvent.change(screen.getByLabelText('House number'), { target: { value: '24' } });
    next();
    expect(screen.getByText('Step 2 of 4')).toBeInTheDocument();
    next();
    expect(screen.getByText('Step 3 of 4')).toBeInTheDocument();
    next();
    expect(screen.getByText('Step 4 of 4')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Jan de Vries' } });
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'jan@example.nl' } });
    fireEvent.change(screen.getByLabelText('Phone'), { target: { value: '06 12345678' } });
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: 'Request my offer' }));
    await waitFor(() => expect(screen.getByText('Thank you')).toBeInTheDocument());
    const body = JSON.parse((fetchMock.mock.calls[0][1] as RequestInit).body as string);
    expect(fetchMock.mock.calls[0][0]).toBe('/api/lead');
    expect(body).toMatchObject({ postcode: '1017ab', houseNumber: '24', name: 'Jan de Vries', consent: true, locale: 'en' });
  });

  it('goes back a step without losing what was typed', () => {
    renderForm();
    fireEvent.change(screen.getByLabelText('Postcode'), { target: { value: '1017 AB' } });
    fireEvent.change(screen.getByLabelText('House number'), { target: { value: '24' } });
    next();
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByLabelText('Postcode')).toHaveValue('1017 AB');
  });

  it('shows a server error message when sending fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}', { status: 500 }));
    renderForm();
    fireEvent.change(screen.getByLabelText('Postcode'), { target: { value: '1017 AB' } });
    fireEvent.change(screen.getByLabelText('House number'), { target: { value: '24' } });
    next(); next(); next();
    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Jan' } });
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'jan@example.nl' } });
    fireEvent.change(screen.getByLabelText('Phone'), { target: { value: '0612345678' } });
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: 'Request my offer' }));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong'));
  });

  it('is fully translated in Dutch', () => {
    renderForm('nl');
    expect(screen.getByText('Stap 1 van 4')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Volgende/ })).toBeInTheDocument();
  });
});
