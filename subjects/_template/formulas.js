// Formula wall entries (KaTeX + plain-text fallback). Leave the array empty if none.
(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.subjects = APP.subjects || {};
  const S = (APP.subjects['__SID__'] = APP.subjects['__SID__'] || {});

  S.formulas = [
    // {
    //   id: 'f01', type: 'formula', chapter: 'ch1', name: '牛顿第二定律',
    //   latex: 'F = ma', lhsLatex: 'F', rhsLatex: 'ma', plain: 'F = m·a',
    //   symbols: [{ sym: 'F', meaning: '合外力', unit: 'N' }], condition: '惯性参考系'
    // }
  ];

  if (typeof module !== 'undefined' && module.exports) module.exports = S.formulas;
})(typeof window !== 'undefined' ? window : globalThis);
