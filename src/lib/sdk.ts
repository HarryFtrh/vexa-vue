import { createVexaClient, loadLocale } from '@vexa/sdk';
import { useTenant } from '@/composables/useTenant';
import router from '@/router';

const { tenant } = useTenant();

export const vexaClient = createVexaClient({
  baseUrl: import.meta.env.VITE_API_URL || '',
  apiPrefix: import.meta.env.VITE_API_PREFIX,
  authPrefix: import.meta.env.VITE_AUTH_PREFIX,
  getTenant: () => ({ ...tenant }),
  getToken: () => (typeof window !== 'undefined' ? window.localStorage.getItem('vexa-auth-token') : null),
  getLocale: () => loadLocale(),
  onHttpError: (status) => {
    if (typeof window === 'undefined') return;
    const currentPath = window.location.pathname;
    if (status === 401 && !currentPath.startsWith('/auth/')) {
      router.push({ path: '/auth/login', query: { redirect: currentPath } });
    } else if (status === 403 && currentPath !== '/errors/403') {
      router.push('/errors/403');
    } else if (status === 503 && currentPath !== '/errors/503') {
      router.push('/errors/503');
    }
  }
});
