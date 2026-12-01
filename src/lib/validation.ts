import dayjs from 'dayjs';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.')
});

export function validateLogin(input: {
  email: string;
  password: string;
}):
  { ok: true; data: { email: string; password: string } } | { ok: false; errors: Record<string, string[]> } {
  const result = loginSchema.safeParse(input);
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

export function formatDate(value: string | Date, pattern = 'MMM D, YYYY'): string {
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format(pattern) : String(value);
}
