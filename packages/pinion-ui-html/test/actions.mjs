// What a person does with each component, and what must be true afterwards.
// A component without an entry has nothing to operate: being visible is enough.
const vis = (l) => l.isVisible();
const txt = (p, t) => p.getByText(t, { exact: true });
const settle = (p, ms = 350) => p.waitForTimeout(ms);

export const actions = {
  segmented: async (p) => { await p.getByRole('tab', { name: 'Grid' }).click(); return (await p.getByRole('tab', { name: 'Grid' }).getAttribute('aria-selected')) === 'true'; },
  input: async (p) => { await p.getByLabel('Email').fill('a@example.com'); return (await p.getByLabel('Email').inputValue()) === 'a@example.com'; },
  textarea: async (p) => { await p.getByLabel('Message').fill('hello'); return (await p.getByLabel('Message').inputValue()) === 'hello'; },
  select: async (p) => {
    const native = p.locator('select');
    if (await native.count() && await vis(native.first())) { await native.first().selectOption('team'); return (await native.first().inputValue()) === 'team'; }
    await p.getByRole('combobox').or(p.locator('button')).first().click(); await settle(p);
    await p.getByRole('option', { name: 'Team' }).click(); return (await p.locator('[name=plan]').inputValue()) === 'team';
  },
  checkbox: async (p) => { await txt(p, 'I agree to the terms').click(); return p.locator('#agree').isChecked(); },
  radio: async (p) => { await txt(p, 'Large').click(); return p.locator('#size-l').isChecked(); },
  'radio-group': async (p) => { await txt(p, 'Team').click(); return p.locator('input[value=team]').isChecked(); },
  toggle: async (p) => { await txt(p, 'Email alerts').click(); return p.locator('#alerts').isChecked(); },
  'file-upload': async (p) => { await p.locator('input[type=file]').setInputFiles({ name: 'me.png', mimeType: 'image/png', buffer: Buffer.from('x') }); await settle(p); return vis(p.getByText('me.png').first()); },
  rating: async (p) => { const five = p.locator('input[type=radio]').last(); await five.check({ force: true }); return five.isChecked(); },
  'range-slider': async (p) => { await p.locator('#volume').fill('70'); await settle(p, 100); return (await p.locator('body').innerText()).includes('70'); },
  'input-number': async (p) => { await p.locator('#slot button').last().click(); return (await p.locator('#qty').inputValue()) === '2'; },
  'input-group': async (p) => { await p.getByPlaceholder('Search').fill('x'); return vis(p.getByRole('button', { name: 'Go' })); },
  'pin-input': async (p) => { await p.locator('#slot input:visible').first().click(); await p.keyboard.type('1234', { delay: 20 }); await settle(p, 100); return (await p.locator('input[name=otp]').inputValue()) === '1234'; },
  accordion: async (p) => { await p.getByRole('button', { name: 'When will it ship?' }).click(); await settle(p, 500); return vis(p.getByText('Within two business days.')); },
  collapse: async (p) => { const h = () => p.getByText('These are the details.').evaluate((e) => { let n = e; while (n && getComputedStyle(n).overflow !== 'hidden') n = n.parentElement; return (n ?? e).getBoundingClientRect().height; }); const before = await h(); await txt(p, 'Show details').click(); await settle(p, 500); return before < 2 && (await h()) > 10; },
  'table-scroll': async (p) => { await p.setViewportSize({ width: 420, height: 600 }); await settle(p); const b = p.locator('#slot button:visible').last(); if (!(await b.count())) return false; await b.click(); await settle(p, 700); return (await p.locator('#slot table').evaluate((t) => { let n = t; while (n && n.scrollWidth <= n.clientWidth) n = n.parentElement; return n?.scrollLeft ?? 0; })) > 0; },
  terminal: async (p) => { await p.getByText('done').first().waitFor({ state: 'visible', timeout: 6000 }).catch(() => {}); return (await p.locator('body').innerText()).includes('npm run build'); },
  'positioning-map': async (p) => vis(txt(p, 'Rival').first()),
  alert: async (p) => { await p.locator('#slot button').click(); await settle(p); return !(await vis(p.getByText('Your changes are live.'))); },
  'notification-system': async (p) => { await p.getByRole('button', { name: 'Show toast' }).click(); await settle(p); return vis(p.getByText('Saved', { exact: true }).first()); },
  tabs: async (p) => { const first = await vis(p.getByText('Overview panel.')); await p.getByRole('tab', { name: 'Specs' }).click(); await settle(p); return first && await vis(p.getByText('Specs panel.')) && !(await vis(p.getByText('Overview panel.'))); },
  dropdown: async (p) => { await p.getByRole('button', { name: 'Account' }).click(); await settle(p); const open = await vis(txt(p, 'Log out')); await p.keyboard.press('Escape'); await settle(p); return open && !(await vis(txt(p, 'Log out'))); },
  sidebar: async (p) => { await p.getByRole('button', { name: 'Open menu' }).click(); await settle(p, 500); const open = await vis(txt(p, 'Settings')); await p.keyboard.press('Escape'); await settle(p, 500); return open && !(await vis(txt(p, 'Settings'))); },
  modal: async (p) => { await p.getByRole('button', { name: 'Delete', exact: true }).click(); await settle(p); const open = await vis(p.getByText('This cannot be undone.')); await p.keyboard.press('Escape'); await settle(p); return open && !(await vis(p.getByText('This cannot be undone.'))); },
  tooltip: async (p) => { await p.getByRole('button', { name: 'Hover me' }).hover(); await settle(p, 500); return vis(p.getByText('Copied to clipboard')); },
  popover: async (p) => { await p.getByRole('button', { name: 'Help' }).click(); await settle(p); return vis(p.getByText('Use the email you signed up with.')); },
  'theme-switcher': async (p) => { const t = () => p.evaluate(() => document.documentElement.dataset.theme); const b = await t(); await p.locator('#slot button').first().click(); await settle(p); const items = p.locator('#slot button:visible'); if ((await t()) === b && await items.count() > 1) { await items.last().click(); await settle(p); } return (await t()) !== b; },
  'theme-tune-switcher': async (p) => { const look = () => p.evaluate(() => document.documentElement.dataset.theme + '|' + document.documentElement.dataset.tune); const b = await look(); await p.getByRole('button', { name: 'Theme', exact: true }).click(); await settle(p); await p.locator('[role=option]:visible').nth(4).click(); await settle(p); return (await look()) !== b; },
  'settings-switcher': async (p) => { const look = () => p.evaluate(() => document.documentElement.dataset.theme + '|' + document.documentElement.dataset.tune); const b = await look(); await p.locator('#slot button:visible').first().click(); await settle(p); const n = await p.locator('#slot button:visible').count(); for (let i = 1; i < Math.min(n, 9) && (await look()) === b; i++) { await p.locator('#slot button:visible').nth(i).click({ timeout: 1000 }).catch(() => {}); await settle(p, 200); const o = p.locator('[role=option]:visible'); if (await o.count() > 3) { await o.nth(3).click({ timeout: 1000 }).catch(() => {}); await settle(p, 200); } } return (await look()) !== b; },
  'lang-switcher': async (p) => { await p.locator('#slot button:visible').first().click(); await settle(p); return vis(p.locator('a[href="/ja"]').first()); },
};

// Things a static page cannot do because the answer comes from the server on every request.
// `visit` opens the page the component itself links to; true = the component kept up.
export const server = {
  pagination: { href: '/list?page=3', kept: async (p) => (await p.locator('[aria-current=page]').first().innerText()).trim() === '3' },
  'pagination-simple': { href: '/list?page=3', kept: async (p) => (await p.locator('body').innerText()).includes('21') },
  'lang-switcher': { href: '/ja', kept: async (p) => (await p.locator('#slot button').first().innerText()).includes('JA') },
};
