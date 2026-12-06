import { z } from 'zod';

export const PROPERTY_TYPES = ['home', 'building', 'portfolio', 'mixed'] as const;
export const LEASE_TYPES = ['indefinite', 'fixed', 'mixed'] as const;
export const RENT_TYPES = ['social', 'mid', 'free', 'unknown'] as const;
export const CONDITIONS = ['good', 'updating', 'renovation', 'unknown'] as const;

const POSTCODE = /^[1-9][0-9]{3}\s?[A-Za-z]{2}$/;
const PHONE = /^\+?[0-9\s()-]{8,20}$/;
const NUMBER = /^\d{1,7}([.,]\d{1,2})?$/;

export const normalisePostcode = (value: string) => {
  const v = value.replace(/\s+/g, '').toUpperCase();
  return v.length === 6 ? `${v.slice(0, 4)} ${v.slice(4)}` : value.trim();
};

const optionalNumber = z.string().trim().refine((v) => v === '' || NUMBER.test(v), 'number');

export const leadSchema = z.object({
  propertyType: z.enum(PROPERTY_TYPES),
  postcode: z.string().trim().regex(POSTCODE, 'postcode').transform(normalisePostcode),
  houseNumber: z.string().trim().min(1, 'required').max(12),
  units: optionalNumber,
  rent: optionalNumber,
  tenants: optionalNumber,
  leaseType: z.enum(LEASE_TYPES),
  rentType: z.enum(RENT_TYPES),
  condition: z.enum(CONDITIONS),
  notes: z.string().max(1000).default(''),
  name: z.string().trim().min(2, 'required').max(120),
  email: z.string().trim().email('email').max(200),
  phone: z.string().trim().regex(PHONE, 'phone'),
  consent: z.literal(true, { message: 'consent' }),
  locale: z.enum(['nl', 'en']),
  /** Honeypot: people never see this field, bots fill it in. */
  company: z.string().max(0).optional().default('')
});

export type Lead = z.output<typeof leadSchema>;
export type LeadInput = {
  propertyType: (typeof PROPERTY_TYPES)[number];
  postcode: string;
  houseNumber: string;
  units: string;
  rent: string;
  tenants: string;
  leaseType: (typeof LEASE_TYPES)[number];
  rentType: (typeof RENT_TYPES)[number];
  condition: (typeof CONDITIONS)[number];
  notes: string;
  name: string;
  email: string;
  phone: string;
  consent: boolean;
  locale: 'nl' | 'en';
  company?: string;
};

export type Step = 1 | 2 | 3 | 4;
export type ErrorCode = 'required' | 'postcode' | 'number' | 'email' | 'phone' | 'consent';

export const STEP_FIELDS: Record<Step, (keyof LeadInput)[]> = {
  1: ['propertyType', 'postcode', 'houseNumber', 'units'],
  2: ['rent', 'tenants', 'leaseType', 'rentType'],
  3: ['condition', 'notes'],
  4: ['name', 'email', 'phone', 'consent']
};

/** Checks one step of the form; returns an error code per invalid field. */
export function validateStep(step: Step, data: LeadInput): Partial<Record<keyof LeadInput, ErrorCode>> {
  const errors: Partial<Record<keyof LeadInput, ErrorCode>> = {};
  const empty = (v: unknown) => typeof v === 'string' && v.trim() === '';
  for (const field of STEP_FIELDS[step]) {
    const value = data[field];
    switch (field) {
      case 'postcode':
        if (empty(value)) errors.postcode = 'required';
        else if (!POSTCODE.test(String(value).trim())) errors.postcode = 'postcode';
        break;
      case 'houseNumber':
      case 'name':
        if (empty(value) || (field === 'name' && String(value).trim().length < 2)) errors[field] = 'required';
        break;
      case 'units':
      case 'rent':
      case 'tenants':
        if (!empty(value) && !NUMBER.test(String(value).trim())) errors[field] = 'number';
        break;
      case 'email':
        if (empty(value)) errors.email = 'required';
        else if (!z.string().email().safeParse(String(value).trim()).success) errors.email = 'email';
        break;
      case 'phone':
        if (empty(value)) errors.phone = 'required';
        else if (!PHONE.test(String(value).trim())) errors.phone = 'phone';
        break;
      case 'consent':
        if (value !== true) errors.consent = 'consent';
        break;
    }
  }
  return errors;
}
