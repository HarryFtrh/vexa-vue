import dayjs from 'dayjs';
import { z, type ZodType } from 'zod';

export type ValidationResult<T> = { ok: true; data: T } | { ok: false; errors: Record<string, string[]> };

function runSchema<T>(schema: ZodType<T>, input: unknown): ValidationResult<T> {
  const result = schema.safeParse(input);
  if (result.success) {
    return { ok: true, data: result.data };
  }
  const errors: Record<string, string[]> = {};
  for (const issue of result.error.issues) {
    const key = String(issue.path[0] ?? '_form');
    if (!errors[key]) errors[key] = [];
    errors[key].push(issue.message);
  }
  return { ok: false, errors };
}

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.')
});

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Full name must be at least 2 characters.'),
  email: z.string().trim().email('Please enter a valid work email address.'),
  password: z.string().min(8, 'Password must be at least 8 characters.')
});

const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.')
});

const resetPasswordSchema = z
  .object({
    password: z.string().min(8, 'New password must be at least 8 characters.'),
    confirm: z.string().min(1, 'Please confirm your new password.')
  })
  .refine((data) => data.password === data.confirm, {
    path: ['confirm'],
    message: 'Passwords do not match.'
  });

const twoFactorSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Enter the 6-digit verification code.')
});

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const composeEmailSchema = z.object({
  to: z
    .string()
    .trim()
    .min(1, 'Recipient email is required.')
    .regex(EMAIL_REGEX, 'Please enter a valid recipient email address (e.g. name@domain.com).'),
  subject: z.string().trim().min(2, 'Subject must be at least 2 characters.'),
  body: z.string().trim().min(3, 'Message body must be at least 3 characters.')
});

const calendarEventSchema = z.object({
  title: z.string().trim().min(2, 'Event title must be at least 2 characters.'),
  date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Please select a valid date (YYYY-MM-DD).')
});

export function validateLogin(input: { email: string; password: string }) {
  return runSchema(loginSchema, input);
}

export function validateRegister(input: { name: string; email: string; password: string }) {
  return runSchema(registerSchema, input);
}

export function validateForgotPassword(input: { email: string }) {
  return runSchema(forgotPasswordSchema, input);
}

export function validateResetPassword(input: { password: string; confirm: string }) {
  return runSchema(resetPasswordSchema, input);
}

export function validateTwoFactor(input: { code: string }) {
  return runSchema(twoFactorSchema, input);
}

export function validateComposeEmail(input: { to: string; subject: string; body: string }) {
  return runSchema(composeEmailSchema, input);
}

export function validateCalendarEvent(input: { title: string; date: string }) {
  return runSchema(calendarEventSchema, input);
}

export function formatDate(value: string | Date, pattern = 'MMM D, YYYY'): string {
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format(pattern) : String(value);
}
