import '@fontsource-variable/public-sans';
import { createApp } from 'vue';
import { VueQueryPlugin, type VueQueryPluginOptions } from '@tanstack/vue-query';
import App from './App.vue';
import router from './router';
import './styles/main.css';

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

createApp(App).use(router).use(VueQueryPlugin, vueQueryOptions).mount('#app');
