import { describe, expect, it } from 'vitest';
import { leadSchema, validateStep, STEP_FIELDS, normalisePostcode, type LeadInput } from '@/lib/lead';

const valid: LeadInput = {
  propertyType: 'home', postcode: '1017 AB', houseNumber: '24', units: '1',
  rent: '2450', tenants: '3', leaseType: 'indefinite', rentType: 'free',
  condition: 'updating', notes: '', name: 'Jan de Vries', email: 'jan@example.nl',
  phone: '06 12345678', consent: true, locale: 'nl', company: ''
};

describe('lead schema', () => {
  it('accepts a complete, valid lead', () => {
    expect(leadSchema.safeParse(valid).success).toBe(true);
  });
  it('rejects a postcode that is not Dutch', () => {
    expect(leadSchema.safeParse({ ...valid, postcode: '12345' }).success).toBe(false);
  });
  it('accepts a postcode without a space and normalises it', () => {
    expect(normalisePostcode('1017ab')).toBe('1017 AB');
    expect(leadSchema.parse({ ...valid, postcode: '1017ab' }).postcode).toBe('1017 AB');
  });
  it('requires consent', () => {
    expect(leadSchema.safeParse({ ...valid, consent: false }).success).toBe(false);
  });
  it('rejects a filled honeypot field', () => {
    expect(leadSchema.safeParse({ ...valid, company: 'Spam BV' }).success).toBe(false);
  });
  it('rejects an invalid email', () => {
    expect(leadSchema.safeParse({ ...valid, email: 'jan@' }).success).toBe(false);
  });
});

describe('validateStep', () => {
  it('lists each step\'s fields', () => {
    expect(STEP_FIELDS[1]).toEqual(['propertyType', 'postcode', 'houseNumber', 'units']);
    expect(STEP_FIELDS[4]).toEqual(['name', 'email', 'phone', 'consent']);
  });
  it('returns error codes for the fields of one step only', () => {
    const errors = validateStep(1, { ...valid, postcode: '', houseNumber: '', email: 'not-checked-here' });
    expect(errors).toEqual({ postcode: 'required', houseNumber: 'required' });
  });
  it('reports a bad postcode with its own code', () => {
    expect(validateStep(1, { ...valid, postcode: 'ABC' })).toEqual({ postcode: 'postcode' });
  });
  it('step 2 checks that rent and tenants are numbers', () => {
    expect(validateStep(2, { ...valid, rent: 'lots', tenants: 'x' })).toEqual({ rent: 'number', tenants: 'number' });
  });
  it('step 4 checks email, phone and consent', () => {
    expect(validateStep(4, { ...valid, email: 'x', phone: '12', consent: false })).toEqual({ email: 'email', phone: 'phone', consent: 'consent' });
  });
  it('a valid step returns no errors', () => {
    for (const s of [1, 2, 3, 4] as const) expect(validateStep(s, valid)).toEqual({});
  });
});
