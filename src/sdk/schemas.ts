import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Format email tidak valid.'),
  password: z.string().min(4, 'Password minimal 4 karakter.'),
  rememberMe: z.boolean().optional()
});

export const createUserSchema = z.object({
  name: z.string().trim().min(2, 'Nama lengkap minimal 2 karakter.'),
  email: z.string().trim().email('Format email tidak valid.'),
  role: z.enum(['Admin', 'Editor', 'Author', 'Maintainer', 'Subscriber']),
  plan: z.enum(['Enterprise', 'Team', 'Company', 'Basic']),
  status: z.enum(['Active', 'Pending', 'Inactive']).optional(),
  country: z.string().trim().min(2).optional()
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, 'Token reset wajib ada.'),
    email: z.string().trim().email('Format email tidak valid.'),
    password: z.string().min(8, 'Password minimal 8 karakter.'),
    password_confirmation: z.string().min(8, 'Konfirmasi password wajib diisi.')
  })
  .refine((v) => v.password === v.password_confirmation, {
    path: ['password_confirmation'],
    message: 'Konfirmasi password tidak cocok.'
  });

export const webhookSchema = z.object({
  url: z
    .string()
    .trim()
    .url('URL webhook tidak valid.')
    .refine((u) => u.startsWith('https://') || u.startsWith('http://'), {
      message: 'Gunakan URL https:// atau http://'
    }),
  events: z.array(z.string().min(1)).min(1, 'Pilih minimal 1 event webhook.')
});

export type ValidationResult<T> =
  { ok: true; data: T } | { ok: false; message: string; errors: Record<string, string[]> };

/**
 * Validate arbitrary form data with a Zod schema and return errors in the exact
 * `Record<string, string[]>` shape used by standard REST / Laravel / Go HTTP 422 responses.
 */
export function validateWithZod<T>(schema: z.ZodType<T>, input: unknown): ValidationResult<T> {
  const parsed = schema.safeParse(input);
  if (parsed.success) {
    return { ok: true, data: parsed.data };
  }
  const errors: Record<string, string[]> = {};
  for (const issue of parsed.error.issues) {
    const key = issue.path.length > 0 ? issue.path.join('.') : '_form';
    if (!errors[key]) errors[key] = [];
    errors[key].push(issue.message);
  }
  const firstMsg = parsed.error.issues[0]?.message ?? 'Validasi gagal.';
  return { ok: false, message: firstMsg, errors };
}
