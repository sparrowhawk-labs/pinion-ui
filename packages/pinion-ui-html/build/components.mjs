// One entry per public component (reference/components/*.md). `blade` is the
// source of truth: build/render.php expands it to the HTML people copy.
//   group  heading in the gallery
//   note   shown above the snippet when something must be edited by hand
const btn = (label, extra = '') => `<x-button ${extra}>${label}</x-button>`;

export const components = [
  // ── Actions & form ─────────────────────────────────────────────────────
  { slug: 'button', group: 'Form', blade: `<x-button color="primary">Save changes</x-button>` },
  { slug: 'button-group', group: 'Form', blade: `<div x-data="{ range: 'Week' }"><x-button-group aria-label="Range">
    <x-button appearance="outline" color="neutral" aria-pressed="false" x-bind:aria-pressed="range === 'Day'" x-on:click="range = 'Day'">Day</x-button>
    <x-button appearance="outline" color="neutral" aria-pressed="true" x-bind:aria-pressed="range === 'Week'" x-on:click="range = 'Week'">Week</x-button>
    <x-button appearance="outline" color="neutral" aria-pressed="false" x-bind:aria-pressed="range === 'Month'" x-on:click="range = 'Month'">Month</x-button>
</x-button-group></div>` },
  { slug: 'segmented', group: 'Form', blade: `<x-segmented aria-label="View" :options="[['value'=>'list','label'=>'List'],['value'=>'grid','label'=>'Grid']]" />` },
  { slug: 'input', group: 'Form', blade: `<x-input id="email" name="email" type="email" label="Email" placeholder="you@example.com" hint="We never share it." />` },
  { slug: 'textarea', group: 'Form', blade: `<x-textarea id="message" name="message" label="Message" rows="3" placeholder="Write something" />` },
  { slug: 'select', group: 'Form', blade: `<x-select id="plan" name="plan" label="Plan"><option value="free">Free</option><option value="team">Team</option></x-select>` },
  { slug: 'checkbox', group: 'Form', blade: `<x-checkbox id="agree" name="agree" value="1" label="I agree to the terms" />` },
  { slug: 'radio', group: 'Form', blade: `<div><x-radio id="size-s" name="size" value="s" label="Small" checked /><x-radio id="size-l" name="size" value="l" label="Large" /></div>` },
  { slug: 'radio-group', group: 'Form', blade: `<x-radio-group name="tier" label="Tier" :options="['free'=>'Free','pro'=>'Pro','team'=>'Team']" value="pro" />` },
  { slug: 'toggle', group: 'Form', blade: `<x-toggle id="alerts" name="alerts" value="1" label="Email alerts" />` },
  { slug: 'file-upload', group: 'Form', blade: `<x-file-upload appearance="dropzone" id="photos" name="photos" label="Photos" description="PNG or JPG" accept="image/png,image/jpeg" multiple />` },
  { slug: 'rating', group: 'Form', blade: `<x-rating name="score" :value="3" />` },
  { slug: 'range-slider', group: 'Form', blade: `<x-range-slider id="volume" name="volume" label="Volume" :min="0" :max="100" :value="40" showValue />` },
  { slug: 'input-number', group: 'Form', blade: `<x-input-number id="qty" name="qty" label="Quantity" :value="1" :min="0" :max="10" />` },
  { slug: 'input-group', group: 'Form', blade: `<x-input-group><x-input id="q" name="q" placeholder="Search" /><x-button color="primary">Go</x-button></x-input-group>` },
  { slug: 'pin-input', group: 'Form', blade: `<x-pin-input id="otp" name="otp" label="Code" :length="4" />` },
  // ── Data display ───────────────────────────────────────────────────────
  { slug: 'card', group: 'Data display', blade: `<x-card>
    <x-slot:header><h3 class="font-bold">Starter</h3></x-slot:header>
    <p class="text-sm text-base-content/70">For side projects and small teams.</p>
    <x-slot:footer><x-button color="primary" size="sm">Choose</x-button></x-slot:footer>
</x-card>` },
  { slug: 'badge', group: 'Data display', blade: `<x-badge color="success">Active</x-badge>` },
  { slug: 'avatar', group: 'Data display', blade: `<x-avatar initials="AT" color="primary" appearance="solid" />` },
  { slug: 'avatar-group', group: 'Data display', blade: `<x-avatar-group>
    <x-avatar initials="AT" color="primary" appearance="solid" />
    <x-avatar initials="MN" color="secondary" appearance="solid" />
    <x-avatar initials="KK" color="accent" appearance="solid" />
</x-avatar-group>` },
  { slug: 'accordion', group: 'Data display', blade: `<x-accordion>
    <x-accordion-item name="ship" title="When will it ship?">Within two business days.</x-accordion-item>
    <x-accordion-item name="refund" title="Can I get a refund?">Yes, within 30 days.</x-accordion-item>
</x-accordion>`,
    note: 'Add a question: copy one whole <div x-data="{ item: \'ship\' }"> … </div>, change the word ship to any new word, then change the question and the answer. One answer stays open at a time. No JavaScript wanted? Use collapse instead.' },
  { slug: 'collapse', group: 'Data display', blade: `<x-collapse title="Show details">These are the details.</x-collapse>` },
  { slug: 'divider', group: 'Data display', blade: `<x-divider>or</x-divider>` },
  { slug: 'kbd', group: 'Data display', blade: `<x-kbd>Esc</x-kbd>` },
  { slug: 'table', group: 'Data display', blade: `<x-table>
    <x-slot:head><x-table.th>Workspace</x-table.th><x-table.th numeric>Members</x-table.th></x-slot:head>
    <tr><x-table.td>Acme</x-table.td><x-table.td numeric>18</x-table.td></tr>
    <tr><x-table.td>Globex</x-table.td><x-table.td numeric>7</x-table.td></tr>
</x-table>` },
  { slug: 'table-scroll', group: 'Data display', blade: `<x-table-scroll><table class="w-[900px] text-sm"><tr><td>One</td><td>Two</td><td>Three</td><td>Four</td></tr></table></x-table-scroll>` },
  { slug: 'terminal', group: 'Data display', blade: `<x-terminal :lines="[['prompt'=>'$','text'=>'npm run build'],['prompt'=>'','text'=>'done','typed'=>false]]" />` },
  { slug: 'timeline', group: 'Data display', blade: `<x-timeline :items="[
    ['title'=>'Order received','time'=>'09:12','desc'=>'Thank you','state'=>'done'],
    ['title'=>'Shipped','time'=>'14:00','desc'=>'On the way','state'=>'current'],
]" />` },
  { slug: 'stat', group: 'Data display', blade: `<x-stat label="Revenue" value="$12k" />` },
  { slug: 'stat-group', group: 'Data display', blade: `<x-stat-group>
    <x-stat :wrapped="false" label="Revenue" value="$12k" />
    <x-stat :wrapped="false" label="Orders" value="248" />
</x-stat-group>` },
  { slug: 'indicator', group: 'Data display', blade: `<x-indicator><x-slot:badge><x-badge color="error" size="xs">3</x-badge></x-slot:badge><x-button appearance="outline" color="neutral">Inbox</x-button></x-indicator>` },
  { slug: 'positioning-map', group: 'Data display', blade: `<x-positioning-map :points="[['x'=>20,'y'=>30,'label'=>'Us'],['x'=>70,'y'=>65,'label'=>'Rival']]" :x-labels="['budget','premium']" :y-labels="['simple','rich']" active="Us" />` },
  // ── Feedback ───────────────────────────────────────────────────────────
  { slug: 'alert', group: 'Feedback', blade: `<x-alert color="success" title="Saved" dismissible>Your changes are live.</x-alert>` },
  { slug: 'progress', group: 'Feedback', blade: `<x-progress :value="60" :max="100" />` },
  { slug: 'skeleton', group: 'Feedback', blade: `<x-skeleton class="h-4 w-48" />` },
  { slug: 'spinner', group: 'Feedback', blade: `<x-spinner color="primary" />` },
  { slug: 'notification-system', group: 'Feedback', blade: `<div><x-notification-system /><x-button x-data x-on:click="$dispatch('notify', { type: 'success', content: 'Saved' })">Show toast</x-button></div>` },
  // ── Navigation ─────────────────────────────────────────────────────────
  { slug: 'tabs', group: 'Navigation', blade: `<x-tabs>
    <x-tab name="overview" label="Overview"><p class="text-sm">Overview panel.</p></x-tab>
    <x-tab name="specs" label="Specs"><p class="text-sm">Specs panel.</p></x-tab>
</x-tabs>`,
    note: 'Add a tab: copy a button and the panel after it, and give both the same new data-pn-tab word.' },
  { slug: 'menu-item', group: 'Navigation', blade: `<x-menu-item href="#home" active>Dashboard</x-menu-item>` },
  { slug: 'menu-divider', group: 'Navigation', blade: `<div><x-menu-item href="#a">Profile</x-menu-item><x-menu-divider /><x-menu-item href="#b">Log out</x-menu-item></div>` },
  { slug: 'dropdown', group: 'Navigation', blade: `<x-dropdown label="Account" position="bottom-start"><x-menu-item href="#profile">Profile</x-menu-item><x-menu-item href="#logout">Log out</x-menu-item></x-dropdown>` },
  { slug: 'breadcrumb', group: 'Navigation', blade: `<x-breadcrumb :items="[['label'=>'Home','url'=>'#home'],['label'=>'Docs','url'=>'#docs'],['label'=>'Tabs']]" />` },
  { slug: 'sidebar', group: 'Navigation', blade: `<x-sidebar id="menu"><x-slot:trigger><x-button appearance="outline" color="neutral">Open menu</x-button></x-slot:trigger><x-menu-item href="#home" active>Dashboard</x-menu-item><x-menu-item href="#settings">Settings</x-menu-item></x-sidebar>` },
  { slug: 'stepper', group: 'Navigation', blade: `<x-stepper :items="[['label'=>'Sign up','state'=>'done'],['label'=>'Verify','state'=>'current'],['label'=>'Invite','state'=>'upcoming']]" />` },
  { slug: 'pagination', group: 'Navigation', blade: `<x-pagination.full :current="2" :last="9" :total="90" :perPage="10" baseUrl="/list" />`,
    note: 'Page numbers, “…” and the highlighted page are computed on the server. Render them yourself for each page.' },
  { slug: 'pagination-simple', group: 'Navigation', blade: `<x-pagination.simple :current="2" :last="9" :total="90" :perPage="10" baseUrl="/list" />`,
    note: 'The current page and the “11–20” text are computed on the server. Render them yourself for each page.' },
  { slug: 'lang-switcher', group: 'Navigation', blade: `<div class="flex justify-end"><x-lang-switcher current="en" :locales="[['code'=>'en','label'=>'EN','href'=>'/en'],['code'=>'ja','label'=>'JA','href'=>'/ja']]" /></div>`,
    note: 'The highlighted language is computed on the server. Move the highlight by hand on each language’s page.' },
  // ── Overlay ────────────────────────────────────────────────────────────
  { slug: 'modal', group: 'Overlay', blade: `<x-modal id="confirm" title="Delete project?"><x-slot:trigger><x-button color="error">Delete</x-button></x-slot:trigger><p class="text-sm">This cannot be undone.</p><x-slot:actions><x-button appearance="outline" color="neutral" x-on:click="open = false">Cancel</x-button><x-button color="error" x-on:click="open = false; $dispatch('confirm-yes')">Delete</x-button></x-slot:actions></x-modal>`,
    note: 'To open it from your own button: onclick="window.dispatchEvent(new CustomEvent(\'open-modal-confirm\'))". To run your code when a visitor presses the red button: window.addEventListener("confirm-yes", () => { … }).', guide: ['Ask before deleting a table row', 'ask-before-deleting-a-table-row'] },
  { slug: 'tooltip', group: 'Overlay', blade: `<x-tooltip text="Copied to clipboard"><x-button appearance="outline" color="neutral">Hover me</x-button></x-tooltip>` },
  { slug: 'popover', group: 'Overlay', blade: `<x-popover><x-slot:triggerSlot><x-button appearance="outline" color="neutral">Help</x-button></x-slot:triggerSlot><p class="text-sm">Use the email you signed up with.</p></x-popover>` },
  // ── Look & page ────────────────────────────────────────────────────────
  { slug: 'theme-switcher', group: 'Look & page', blade: `<x-theme-switcher :themes="['pinion','pinion-dark']" />` },
  { slug: 'theme-tune-switcher', group: 'Look & page', blade: `<div class="flex justify-end"><x-theme-tune-switcher position="inline" :storage="false" /></div>` },
  { slug: 'settings-switcher', group: 'Look & page', blade: `<div class="flex justify-end"><x-settings-switcher :storage="false" /></div>` },
  { slug: 'backdrop', group: 'Look & page', blade: `<div class="relative isolate overflow-hidden h-40"><x-backdrop pattern="grid-s" local /></div>` },
  { slug: 'section-hero', group: 'Look & page', blade: `<x-section.hero title="Ship faster" subtitle="A UI kit that changes its whole look with one attribute." />` },
  { slug: 'look-head', group: 'Look & page', blade: `<x-look-head />`,
    note: 'Reads its defaults from Laravel config at render time.' },
];
