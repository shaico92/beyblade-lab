/* BX-01 Dran Sword 3-60F - every part and dimension in one place.
 * Units: mm and grams. Edit a `v` and reload the page: the model follows.
 * src: null means ESTIMATED (my guess, not measured). A URL means a page said so.
 * When you measure a real one, put the number in `v` and set src to "measured".
 */
(function () {
  const DB = 'https://www.beybxdb.com/beyblades/takara-tomy-beyblade-x/';
  const est = v => ({ v: v, src: null });
  const from = (v, src) => ({ v: v, src: src });

  window.BEY = {
    name: 'BX-01 Dran Sword 3-60F',
    totalWeight: 'Listed as 43.2 g (first mould) or 44.1 g (retailer)',
    parts: [
      {
        id: '1', name: 'Blade: Dran Sword', color: 0x2f6fd6,
        weight: from('34.5 - 35.3', DB + 'dran-sword-3-60f'),
        note: 'Top part. Carries most of the weight and does the hitting.',
        dims: {
          diameter: est(48),
          ringHeight: est(5),
          bodyDiameter: est(32),
          bodyHeight: est(9.5),
          socketDiameter: est(7.4),
          socketDepth: est(4.2)
        },
        subs: [
          { id: '1.1', name: 'Attack ring (3 sword wings)', color: 0xb9c3cf, metal: true, dims: ['diameter', 'ringHeight'] },
          { id: '1.2', name: 'Centre body', color: 0x2f6fd6, dims: ['bodyDiameter', 'bodyHeight', 'socketDiameter', 'socketDepth'] }
        ]
      },
      {
        id: '2', name: 'Ratchet: 3-60', color: 0xd9902b,
        weight: from('6.3', 'https://beybase.com/beyblade-part-weights-database/'),
        note: 'Middle part. 3 = three protrusions, 60 = about 6.0 mm high.',
        dims: {
          height: from(6.0, 'https://monkeemods.com/beyblade/blog/beyblade-x-ratchet-3-60-guide'),
          protrusions: from(3, 'https://monkeemods.com/beyblade/blog/beyblade-x-ratchet-3-60-guide'),
          ringDiameter: est(22),
          protrusionDiameter: est(27),
          holeDiameter: est(9),
          tabHeight: est(2)
        },
        subs: [
          { id: '2.1', name: 'Ring with protrusions', color: 0xd9902b, dims: ['height', 'protrusions', 'ringDiameter', 'protrusionDiameter', 'holeDiameter'] },
          { id: '2.2', name: 'Lock tabs (shape and position guessed)', color: 0xf2c265, dims: ['tabHeight'] }
        ]
      },
      {
        id: '3', name: 'Bit: Flat (F)', color: 0x3f4752,
        weight: from('2.2 - 2.3', DB + 'dran-sword-3-60f-bx-22'),
        note: 'Bottom part. Its shaft goes up through the ratchet into the blade. Its gear catches the stadium rail.',
        dims: {
          tipDiameter: est(6.5),
          tipHeight: est(2.5),
          gearDiameter: est(12),
          gearTeeth: est(12),
          gearHeight: est(2.5),
          collarDiameter: est(13),
          collarHeight: est(2),
          shaftDiameter: est(7),
          shaftLength: est(10)
        },
        subs: [
          { id: '3.1', name: 'Flat tip', color: 0xd84a4a, dims: ['tipDiameter', 'tipHeight'] },
          { id: '3.2', name: 'Gear', color: 0x58b368, dims: ['gearDiameter', 'gearTeeth', 'gearHeight'] },
          { id: '3.3', name: 'Collar and shaft', color: 0x59636f, dims: ['collarDiameter', 'collarHeight', 'shaftDiameter', 'shaftLength'] }
        ]
      }
    ]
  };
})();
