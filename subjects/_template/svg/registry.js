// Placeholder so the subject loads before any diagram exists.
// Regenerate with: node <skill>/scripts/build_svg_registry.js <hub_dir> --subject __SID__
(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.subjects = APP.subjects || {};
  const S = (APP.subjects['__SID__'] = APP.subjects['__SID__'] || {});
  const svgs = {};
  S.svgs = {
    map: svgs,
    get: function (f) { return (f && svgs[f]) || ''; },
    hasReal: function (f) { return Boolean(f && svgs[f]); },
    list: []
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = S.svgs;
})(typeof window !== 'undefined' ? window : globalThis);
