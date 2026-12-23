import { createApp, h, ref } from 'vue';

createApp({
  setup() {
    const n = ref(0);
    setTimeout(() => { n.value = 1; }, 40);
    return () => h('section', { 'data-renders': n.value }, [h('div', { id: 'slot', innerHTML: window.SNIPPET })]);
  },
}).mount('#app');
