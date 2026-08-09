// Font size presets
export const FONT_SIZE_PRESETS = {
  sm: { wrapper: '0.8125rem', header: '0.6875rem', body: '0.75rem' },     // 13px, 11px, 12px
  md: { wrapper: '0.875rem', header: '0.75rem', body: '0.8125rem' },      // 14px, 12px, 13px (default)
  lg: { wrapper: '1rem', header: '0.875rem', body: '0.9375rem' },         // 16px, 14px, 15px
};

export function resolveFontSize(fontSize) {
  if (typeof fontSize === 'string' && FONT_SIZE_PRESETS[fontSize]) {
    return FONT_SIZE_PRESETS[fontSize];
  }
  if (typeof fontSize === 'object' && fontSize !== null) {
    return {
      wrapper: fontSize.wrapper || FONT_SIZE_PRESETS.md.wrapper,
      header: fontSize.header || FONT_SIZE_PRESETS.md.header,
      body: fontSize.body || FONT_SIZE_PRESETS.md.body,
    };
  }
  return FONT_SIZE_PRESETS.md;
}
