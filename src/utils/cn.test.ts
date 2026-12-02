import { describe, expect, it } from 'vitest';
import { cn } from './cn';

describe('cn utility', () => {
  it('merges conditional classes and drops falsy values', () => {
    const isHidden = false;
    expect(cn('px-3 py-1.5', isHidden && 'hidden', undefined, null, 'font-semibold')).toBe(
      'px-3 py-1.5 font-semibold'
    );
  });

  it('resolves conflicting Tailwind utility classes (last wins)', () => {
    expect(cn('bg-card text-foreground px-3', 'bg-primary text-primary-foreground px-5')).toBe(
      'bg-primary text-primary-foreground px-5'
    );
  });

  it('preserves Vexa custom font-size (text-2xs) alongside text color utilities', () => {
    expect(cn('text-2xs text-muted', 'text-foreground')).toBe('text-2xs text-foreground');
    expect(cn('text-2xs', 'text-sm')).toBe('text-sm');
  });

  it('resolves Vexa custom shadow and radius token conflicts cleanly', () => {
    expect(cn('shadow-subtle', 'shadow-popover')).toBe('shadow-popover');
    expect(cn('rounded-control', 'rounded-xl')).toBe('rounded-xl');
  });
});
