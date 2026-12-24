(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});

  APP.registry = [
    {
      id: 'biomech',
      name: '运动生物力学',
      color: '#2563eb',
      icon: 'activity',
      files: ['manifest', 'terms', 'principles', 'choice_points', 'formulas', 'calc', 'mnemonics', 'svg/registry']
    }
    // 新增科目时在此追加一行，详见 README.md
  ];

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = APP.registry;
  }
})(typeof window !== 'undefined' ? window : globalThis);
