// Subject manifest template. Replace every __SID__ / __NAME__ placeholder.
(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.subjects = APP.subjects || {};
  const S = (APP.subjects['__SID__'] = APP.subjects['__SID__'] || {});

  S.manifest = {
    id: '__SID__',
    name: '__NAME__',
    // Chapters in study order (the 14-day plan introduces new cards in this order).
    chapters: [
      { id: 'ch1', name: '第一章' }
    ],
    // Which item types exist; drives the chapter page segmented control.
    itemTypes: ['term', 'principle', 'choice', 'formula', 'calc'],
    // Target exam structure; drives 仿真卷 and plan day D12.
    examBlueprint: { term: 10, choice: 10, short: 5, calc: 0 },
    hasCalc: false
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = S.manifest;
})(typeof window !== 'undefined' ? window : globalThis);
