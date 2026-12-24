// Rote-memorization terms. Definitions MUST be verbatim; wrap cloze keywords in 【】.
(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.subjects = APP.subjects || {};
  const S = (APP.subjects['__SID__'] = APP.subjects['__SID__'] || {});

  S.terms = [
    {
      id: 't01',
      type: 'term',
      chapter: 'ch1',
      title: '示例术语',
      page: 'P1',
      def: '这里逐字粘贴原文定义，并用【关键词】标注挖空词。',
      img: null,
      imgCaption: '无图',
      mnemonic: null,                              // { text, source: '补充' }
      example: null,                               // { text, source: '补充' }
      confusion: null,                             // { text, source: '补充' }
      supplement: null,                            // { text, source: '复习纲要' }
      flag: '',                                    // 'x' if crossed out in notes
      verify: false,
      verifyNote: ''
    }
  ];

  if (typeof module !== 'undefined' && module.exports) module.exports = S.terms;
})(typeof window !== 'undefined' ? window : globalThis);
