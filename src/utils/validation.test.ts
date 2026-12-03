import { describe, expect, it } from 'vitest';
import {
  validateCalendarEvent,
  validateComposeEmail,
  validateForgotPassword,
  validateLogin,
  validateRegister,
  validateResetPassword,
  validateTwoFactor
} from './validation';

describe('Zod v4 auth & form validators', () => {
  it('validates login credentials', () => {
    expect(validateLogin({ email: 'harry@vexa.dev', password: 'secret123' }).ok).toBe(true);
    const bad = validateLogin({ email: 'invalid', password: '123' });
    expect(bad.ok).toBe(false);
    if (!bad.ok) {
      expect(bad.errors.email?.length).toBeGreaterThan(0);
      expect(bad.errors.password?.length).toBeGreaterThan(0);
    }
  });

  it('validates registration fields', () => {
    expect(validateRegister({ name: 'Harry', email: 'harry@vexa.dev', password: 'password123' }).ok).toBe(
      true
    );
    const bad = validateRegister({ name: 'A', email: 'nope', password: 'short' });
    expect(bad.ok).toBe(false);
    if (!bad.ok) {
      expect(bad.errors.name).toBeDefined();
      expect(bad.errors.email).toBeDefined();
      expect(bad.errors.password).toBeDefined();
    }
  });

  it('validates forgot & reset password matching', () => {
    expect(validateForgotPassword({ email: 'ops@vexa.dev' }).ok).toBe(true);
    const mismatch = validateResetPassword({ password: 'password123', confirm: 'different123' });
    expect(mismatch.ok).toBe(false);
    if (!mismatch.ok) {
      expect(mismatch.errors.confirm?.[0]).toContain('do not match');
    }
  });

  it('validates 6-digit 2FA codes', () => {
    expect(validateTwoFactor({ code: '482910' }).ok).toBe(true);
    expect(validateTwoFactor({ code: '12ab' }).ok).toBe(false);
  });

  it('validates compose email regex, subject, and body', () => {
    expect(
      validateComposeEmail({ to: 'team@vexa.dev', subject: 'Q4 Report', body: 'Attached summary.' }).ok
    ).toBe(true);
    const bad = validateComposeEmail({ to: 'not-an-email', subject: 'A', body: 'Hi' });
    expect(bad.ok).toBe(false);
    if (!bad.ok) {
      expect(bad.errors.to?.length).toBeGreaterThan(0);
      expect(bad.errors.subject?.length).toBeGreaterThan(0);
      expect(bad.errors.body?.length).toBeGreaterThan(0);
    }
  });

  it('validates calendar event title and ISO date regex', () => {
    expect(validateCalendarEvent({ title: 'Sprint Review', date: '2026-12-03' }).ok).toBe(true);
    const bad = validateCalendarEvent({ title: 'X', date: 'invalid-date' });
    expect(bad.ok).toBe(false);
    if (!bad.ok) {
      expect(bad.errors.title?.length).toBeGreaterThan(0);
      expect(bad.errors.date?.length).toBeGreaterThan(0);
    }
  });
});
