import { createElement as h, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';

function App() {
  const [n, setN] = useState(0);
  useEffect(() => { const t = setTimeout(() => setN(1), 40); return () => clearTimeout(t); }, []);
  const [html] = useState(() => ({ __html: window.SNIPPET }));
  return h('section', { 'data-renders': n }, h('div', { id: 'slot', dangerouslySetInnerHTML: html }));
}
createRoot(document.getElementById('app')).render(h(App));
