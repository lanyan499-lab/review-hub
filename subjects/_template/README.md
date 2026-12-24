# Subject template

1. Copy this folder to `<hub>/subjects/<sid>/`.
2. Replace `__SID__` (subject id, lowercase ascii) and `__NAME__` (display name) in every file.
3. Fill the data files verbatim (see SKILL.md Principle 1). Keep empty arrays rather than deleting files.
4. Put diagrams in `svg/*.svg`, then run
   `node <skill>/scripts/build_svg_registry.js <hub> --subject <sid>`.
5. Append to `<hub>/subjects/registry.js`:
   ```js
   { id: '<sid>', name: '<名称>', color: '#0d9488', icon: 'book',
     files: ['manifest', 'terms', 'principles', 'choice_points', 'formulas', 'calc', 'mnemonics', 'svg/registry'] }
   ```
6. Run `node <skill>/scripts/audit_offline_site.js <hub>`.
