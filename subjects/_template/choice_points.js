// Choice-question points, handcrafted MCQs, true/false and fill-in banks.
(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.subjects = APP.subjects || {};
  const S = (APP.subjects['__SID__'] = APP.subjects['__SID__'] || {});

  S.choicePoints = [
    {
      id: 'c01',
      type: 'choice',
      chapter: 'ch1',
      title: '示例选择考点',
      page: 'P1',
      content: '考点原文（逐字）。',
      mcq: [
        { stem: '示例题干？', options: ['选项A', '选项B', '选项C', '选项D'], answer: 0, explain: '解析' }
      ]
    }
  ];
  S.trueFalseBank = [];   // { id, chapter, statement, answer: true|false, explain }
  S.fillBank = [];        // { id, chapter, stem: '……___……', answer: '…', explain }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { choicePoints: S.choicePoints, trueFalseBank: S.trueFalseBank, fillBank: S.fillBank };
  }
})(typeof window !== 'undefined' ? window : globalThis);
