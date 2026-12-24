(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.subjects = APP.subjects || {};
  const S = (APP.subjects.conditioning = APP.subjects.conditioning || {});

  S.calc = [];

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = S.calc;
  }
})(typeof window !== 'undefined' ? window : globalThis);
