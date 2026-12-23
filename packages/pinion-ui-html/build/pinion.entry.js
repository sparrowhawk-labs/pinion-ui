// Alpine + the two plugins the components use, started for you.
import Alpine from 'alpinejs';
import collapse from '@alpinejs/collapse';
import focus from '@alpinejs/focus';

if (window.Alpine) {
  // The page already runs its own Alpine: add what is missing, do not start twice.
  window.Alpine.plugin(collapse);
  window.Alpine.plugin(focus);
} else {
  Alpine.plugin(collapse);
  Alpine.plugin(focus);
  window.Alpine = Alpine;
  Alpine.start();
}
