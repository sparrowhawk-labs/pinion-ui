// Default oxlint settings for pinion-ui's semantic color mode.
// An app spreads this into its own lint config.
import { fileURLToPath } from 'node:url';

const semanticMode = {
    jsPlugins: [fileURLToPath(new URL('./index.js', import.meta.url))],
    rules: { 'pinion/no-raw-color': 'warn' },
};

export default semanticMode;
export { semanticMode };
