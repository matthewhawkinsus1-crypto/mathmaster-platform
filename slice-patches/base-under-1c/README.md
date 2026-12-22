# The patches under SV-1c, joined

The screens and question lanes' patches (SV-3-1 to SV-4-2b, 05-A on SV-4, 05-C), cut again so that plain
`git apply --index` takes them in order on main `32a5b9bb4` after SV-0, TV-1 and T-1 (tree `bf8594bc34a3`). They end at
tree `35261e67ff3bfc3d31b75a075ef60c33c4f49d8b`, SV-1c's base. The lanes' own files stay the source.

The one rule used where neighbours meet: keep both. Both sides' rows stay in `scripts/lib/ciAreas.mjs`, the browser-gate
workflow and the switch-ledger records; a record's row with the same key is kept once.
