import type { DriveStep } from 'driver.js';

const DEFAULT_STEPS: DriveStep[] = [
  {
    element: 'aside',
    popover: {
      title: 'Workspace Navigation',
      description: 'Jump across Dashboards, Apps, UI Kit, and Enterprise modules — or press B to collapse.'
    }
  },
  {
    element: 'header',
    popover: {
      title: 'Command Palette & Theme Studio',
      description: 'Press ⌘K for instant search, or toggle Light / Dark / Semi-Dark themes and fonts anytime.'
    }
  },
  {
    element: 'main',
    popover: {
      title: 'Live Workspace Canvas',
      description: 'Interactive ECharts, TanStack Table v9, Floating UI overlays, and Zod-validated forms.'
    }
  }
];

/**
 * Dynamically loads driver.js on demand (0 kB initial bundle cost)
 * and runs a clean interactive onboarding tour.
 */
export async function startDashboardTour(customSteps?: DriveStep[]): Promise<void> {
  if (typeof window === 'undefined') return;
  const [{ driver }] = await Promise.all([import('driver.js'), import('driver.js/dist/driver.css')]);
  const steps = (customSteps ?? DEFAULT_STEPS).filter(
    (s) => !s.element || (typeof s.element === 'string' && document.querySelector(s.element))
  );
  const instance = driver({
    showProgress: true,
    animate: true,
    smoothScroll: true,
    steps
  });
  instance.drive();
}
