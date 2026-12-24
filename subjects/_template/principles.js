// Short-answer / essay items and big application problems (subtype: 'app').
(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.subjects = APP.subjects || {};
  const S = (APP.subjects['__SID__'] = APP.subjects['__SID__'] || {});

  S.principles = [
    {
      id: 'p01',
      type: 'principle',
      chapter: 'ch1',
      title: '示例简答题干',
      page: 'P1',
      img: null,
      imgCaption: '无图',
      points: ['得分要点 1', '得分要点 2'],
      verify: false
    }
  ];

  if (typeof module !== 'undefined' && module.exports) module.exports = S.principles;
})(typeof window !== 'undefined' ? window : globalThis);
