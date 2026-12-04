/** The semantic mode's default oxlint setting: the pinion plugin and its rule as a warning. */
export interface SemanticMode {
    jsPlugins: string[];
    rules: { 'pinion/no-raw-color': 'warn' };
}

declare const semanticMode: SemanticMode;
export default semanticMode;
export { semanticMode };
