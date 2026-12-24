// Memory aids. Every entry is a supplement, so source must be '补充'.
(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.subjects = APP.subjects || {};
  const S = (APP.subjects['__SID__'] = APP.subjects['__SID__'] || {});

  S.mnemonics = [
    // { id: 'm01', target: 't01', text: '一平二省三速度', source: '补充' }
  ];

  if (typeof module !== 'undefined' && module.exports) module.exports = S.mnemonics;
})(typeof window !== 'undefined' ? window : globalThis);
