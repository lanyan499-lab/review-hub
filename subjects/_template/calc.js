// Calculation templates: original problem + randomized params + 5-step solution.
// Set manifest.hasCalc = false and keep this array empty if the subject has no calc questions.
(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.subjects = APP.subjects || {};
  const S = (APP.subjects['__SID__'] = APP.subjects['__SID__'] || {});

  S.calc = [
    // {
    //   id: 'k01', type: 'calc', chapter: 'ch1', page: 'P1',
    //   original: { stem: '起跳离地重心速度 2 m/s，求重心腾起最大高度', params: { v: 2 }, answer: 0.204, unit: 'm' },
    //   params: { v: { min: 1.5, max: 4, step: 0.1 } },
    //   stem: (p) => `起跳离地重心速度 ${p.v} m/s，求重心腾起最大高度`,
    //   solve: (p, g = 9.8) => ({
    //     answer: (p.v * p.v) / (2 * g), unit: 'm',
    //     steps: [`已知 v=${p.v} m/s, g=${g}`, 'h = v² / 2g', `h = ${p.v}² / (2×${g})`,
    //             `h ≈ ${((p.v * p.v) / (2 * g)).toFixed(3)}`, '单位：m']
    //   })
    // }
  ];

  if (typeof module !== 'undefined' && module.exports) module.exports = S.calc;
})(typeof window !== 'undefined' ? window : globalThis);
