import '@fontsource-variable/public-sans';
import { createApp } from 'vue';
import { createPinia } from 'pinia';
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate';
import { VueQueryPlugin, type VueQueryPluginOptions } from '@tanstack/vue-query';
import { abilitiesPlugin } from '@casl/vue';
import { appAbility } from './stores/ability';
import App from './App.vue';
import router from './router';
import './styles/main.css';

const pinia = createPinia();
pinia.use(piniaPluginPersistedstate);

const vueQueryOptions: VueQueryPluginOptions = {
  queryClientConfig: {
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: 1,
        refetchOnWindowFocus: false
      }
    }
  }
};

createApp(App)
  .use(pinia)
  .use(router)
  .use(VueQueryPlugin, vueQueryOptions)
  .use(abilitiesPlugin, appAbility, { useGlobalProperties: true })
  .mount('#app');

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {});
  });
}
