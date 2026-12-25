/* Builds the Beyblade from parts.js and runs the viewer. Y is up, 1 unit = 1 mm,
 * y = 0 is the floor under the tip. */
(function () {
  'use strict';
  const T = THREE;
  const $ = id => document.getElementById(id);
  const view = $('view');

  const renderer = new T.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  view.appendChild(renderer.domElement);

  const scene = new T.Scene();
  scene.background = new T.Color(0x14171c);
  const camera = new T.PerspectiveCamera(35, 1, 0.5, 2000);
  camera.position.set(75, 62, 95);
  const controls = new T.OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 14, 0);

  scene.add(new T.HemisphereLight(0xffffff, 0x30343c, 0.85));
  const sun = new T.DirectionalLight(0xffffff, 0.65);
  sun.position.set(40, 80, 50);
  scene.add(sun);

  const grid = new T.Group();
  grid.add(new T.GridHelper(120, 120, 0x2a3038, 0x222831));
  const major = new T.GridHelper(120, 12, 0x55606e, 0x434c58);
  major.position.y = 0.01;
  grid.add(major);
  scene.add(grid);

  /* ---------- geometry helpers ---------- */
  const lathe = pts => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), 72);

  // Flat outline in the ground plane, extruded upwards from y0 to y0 + h.
  function slab(outline, holeR, y0, h) {
    const shape = new T.Shape(outline);
    const hole = new T.Path();
    hole.absarc(0, 0, holeR, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    const g = new T.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 48 });
    g.rotateX(-Math.PI / 2);
    g.translate(0, y0, 0);
    return g;
  }

  // Outline whose radius depends on the angle: f(t) with t in 0..1 over one of n repeats.
  function radial(n, steps, f) {
    const pts = [];
    for (let i = 0; i < n * steps; i++) {
      const a = (i / (n * steps)) * Math.PI * 2;
      const r = f((i % steps) / steps);
      pts.push(new T.Vector2(Math.cos(a) * r, Math.sin(a) * r));
    }
    return pts;
  }

  /* ---------- the parts ---------- */
  const value = {};
  BEY.parts.forEach(p => {
    value[p.id] = {};
    Object.keys(p.dims).forEach(k => { value[p.id][k] = p.dims[k].v; });
  });
  const b = value['1'], r = value['2'], t = value['3'];

  const gearY = t.tipHeight;
  const collarY = gearY + t.gearHeight;
  const ratchetY = collarY + t.collarHeight;   // ratchet rests on the bit collar
  const bladeY = ratchetY + r.height;          // blade rests on the ratchet
  const shaftTop = ratchetY + t.shaftLength;

  const geometry = {};

  // 3.1 flat tip
  geometry['3.1'] = [lathe([
    [0, 0], [t.tipDiameter / 2 - 0.4, 0], [t.tipDiameter / 2, 0.4],
    [t.tipDiameter / 2 * 0.85, t.tipHeight], [0, t.tipHeight]])];

  // 3.2 gear
  const gr = t.gearDiameter / 2;
  geometry['3.2'] = [slab(
    radial(t.gearTeeth, 12, u => (u < 0.5 ? gr : gr - 1)), 0.01, gearY, t.gearHeight)];

  // 3.3 collar + shaft
  geometry['3.3'] = [lathe([
    [0, collarY], [t.collarDiameter / 2, collarY], [t.collarDiameter / 2, ratchetY],
    [t.shaftDiameter / 2, ratchetY], [t.shaftDiameter / 2, shaftTop - 0.5],
    [t.shaftDiameter / 2 - 0.5, shaftTop], [0, shaftTop]])];

  // 2.1 ratchet ring with protrusions
  const inner = r.ringDiameter / 2, outer = r.protrusionDiameter / 2;
  geometry['2.1'] = [slab(
    radial(r.protrusions, 48, u => (u < 0.35 ? inner + (outer - inner) * Math.min(1, u / 0.25) : inner)),
    r.holeDiameter / 2, ratchetY, r.height)];

  // 2.2 tabs standing on the ratchet, hidden inside the blade
  geometry['2.2'] = [0, 1, 2].map(i => {
    const g = new T.BoxGeometry(3.5, r.tabHeight, 1.4);
    g.translate(0, bladeY + r.tabHeight / 2, 0);
    g.translate(0, 0, (r.holeDiameter / 2 + r.ringDiameter / 2) / 2);
    g.rotateY(i * Math.PI * 2 / 3 + Math.PI / 3);
    return g;
  });

  // 1.1 attack ring: three swept wings
  const br = b.diameter / 2, bodyR = b.bodyDiameter / 2;
  geometry['1.1'] = [slab(
    radial(3, 64, u => {
      const base = bodyR + 1.5, span = br - base;
      if (u < 0.55) return base + span * Math.pow(u / 0.55, 2.2) * 0.75;   // back of the blade
      if (u < 0.62) return base + span * 0.35;                             // notch
      if (u < 0.86) return base + span * (0.55 + 0.45 * (u - 0.62) / 0.24); // point
      return base;
    }),
    bodyR, bladeY + 2, b.ringHeight)];

  // 1.2 centre body with the socket the bit shaft goes into
  const sr = b.socketDiameter / 2;
  geometry['1.2'] = [lathe([
    [sr, bladeY], [bodyR - 4, bladeY], [bodyR, bladeY + 2], [bodyR, bladeY + 2 + b.ringHeight],
    [bodyR * 0.65, bladeY + b.bodyHeight - 1], [bodyR * 0.45, bladeY + b.bodyHeight],
    [0, bladeY + b.bodyHeight], [0, bladeY + b.socketDepth], [sr, bladeY + b.socketDepth], [sr, bladeY]])];

  // Where each number label sits, and how far each piece moves when exploded.
  const anchor = {
    '1.1': [br * 0.86, bladeY + 2 + b.ringHeight, br * 0.3],
    '1.2': [0, bladeY + b.bodyHeight, 0],
    '2.1': [outer * 0.95, ratchetY + r.height / 2, 0],
    '2.2': [0, bladeY + r.tabHeight, -(r.holeDiameter / 2 + r.ringDiameter / 2) / 2],
    '3.1': [t.tipDiameter / 2, 0.8, 0],
    '3.2': [-gr, gearY + t.gearHeight / 2, 0],
    '3.3': [-t.collarDiameter / 2, ratchetY, 0]
  };
  const lift = { '1.1': 34, '1.2': 45, '2.1': 20, '2.2': 24, '3.1': 0, '3.2': 5, '3.3': 10 };

  const assembly = new T.Group();
  scene.add(assembly);
  const items = [];
  BEY.parts.forEach(p => p.subs.forEach(s => {
    const mat = new T.MeshStandardMaterial({
      color: s.color, roughness: s.metal ? 0.35 : 0.6, metalness: s.metal ? 0.55 : 0.05,
      side: T.DoubleSide
    });
    const group = new T.Group();
    const edgeMat = new T.LineBasicMaterial({ color: 0x0b0d10, transparent: true, opacity: 0.45 });
    geometry[s.id].forEach(g => {
      const mesh = new T.Mesh(g, mat);
      mesh.userData.id = s.id;
      group.add(mesh);
      group.add(new T.LineSegments(new T.EdgesGeometry(g, 30), edgeMat));
    });
    assembly.add(group);

    const label = document.createElement('button');
    label.className = 'label';
    label.textContent = s.id;
    label.title = s.name;
    label.onclick = () => select(s.id);
    view.appendChild(label);
    items.push({ part: p, sub: s, group: group, mat: mat, edgeMat: edgeMat, label: label, visible: true });
  }));

  /* ---------- side list and details ---------- */
  let selected = null;
  const rows = {};
  BEY.parts.forEach(p => {
    const box = document.createElement('div');
    box.className = 'part';
    const head = document.createElement('label');
    head.innerHTML = '<input type="checkbox" checked><b>' + p.id + '</b> ' + p.name;
    head.querySelector('input').onchange = e => {
      items.filter(i => i.part === p).forEach(i => { i.visible = e.target.checked; i.group.visible = i.visible; });
    };
    box.appendChild(head);
    p.subs.forEach(s => {
      const row = document.createElement('button');
      row.className = 'row';
      row.innerHTML = '<b>' + s.id + '</b> ' + s.name;
      row.onclick = () => select(s.id);
      rows[s.id] = row;
      box.appendChild(row);
    });
    $('list').appendChild(box);
  });

  const unit = key => (key === 'protrusions' || key === 'gearTeeth' ? '' : ' mm');
  const nice = key => key.replace(/([A-Z])/g, ' $1').toLowerCase();
  const tag = src => {
    if (!src) return '<span class="est">estimated</span>';
    if (/^https?:/.test(src)) return '<a class="src" target="_blank" rel="noopener" href="' + src + '">sourced</a>';
    return '<span class="src">' + src + '</span>';
  };

  function select(id) {
    selected = selected === id ? null : id;
    items.forEach(i => {
      const on = i.sub.id === selected;
      i.mat.emissive.setHex(on ? 0x6a5a10 : 0x000000);
      i.label.classList.toggle('on', on);
      rows[i.sub.id].classList.toggle('on', on);
    });
    const item = items.find(i => i.sub.id === selected);
    if (!item) { $('info').innerHTML = 'Click a part or a number.'; return; }
    const p = item.part, s = item.sub;
    $('info').innerHTML = '<h3>' + s.id + ' ' + s.name + '</h3><p>' + p.note + '</p><table>' +
      s.dims.map(k => '<tr><td>' + nice(k) + '</td><td>' + p.dims[k].v + unit(k) + '</td><td>' + tag(p.dims[k].src) + '</td></tr>').join('') +
      '<tr><td>weight of whole part ' + p.id + '</td><td>' + p.weight.v + ' g</td><td>' + tag(p.weight.src) + '</td></tr></table>';
  }

  /* ---------- view controls ---------- */
  let explode = 0;
  function setExplode(v) {
    // Keep the whole stack in frame: raise the view and back away as it opens.
    const dy = (v - explode) * 20;
    const zoom = (1 + 0.45 * v) / (1 + 0.45 * explode);
    camera.position.sub(controls.target).multiplyScalar(zoom);
    controls.target.y += dy;
    camera.position.add(controls.target);
    explode = v;
    items.forEach(i => { i.group.position.y = v * lift[i.sub.id]; });
  }
  function setXray(on) {
    items.forEach(i => {
      i.mat.transparent = on;
      i.mat.opacity = on ? 0.22 : 1;
      i.mat.depthWrite = !on;
      i.mat.needsUpdate = true;
      i.edgeMat.opacity = on ? 0.7 : 0.45;
      i.edgeMat.color.setHex(on ? 0x9fb4cc : 0x0b0d10);
    });
  }
  $('explode').oninput = e => setExplode(+e.target.value);
  $('xray').onchange = e => setXray(e.target.checked);
  $('labels').onchange = e => { view.classList.toggle('nolabels', !e.target.checked); };
  $('grid').onchange = e => { grid.visible = e.target.checked; };
  $('reset').onclick = () => {
    camera.position.set(75, 62, 95);
    controls.target.set(0, 14, 0);
    explode = 0;
    $('explode').value = 0;
    setExplode(0);
    assembly.rotation.y = 0;
    $('spin').checked = false;
  };

  // Click (not drag) on the model selects a part.
  let down = null;
  const ray = new T.Raycaster();
  renderer.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 4) return;
    const box = renderer.domElement.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2(
      ((e.clientX - box.left) / box.width) * 2 - 1,
      -((e.clientY - box.top) / box.height) * 2 + 1), camera);
    const meshes = [];
    items.filter(i => i.visible).forEach(i => i.group.children.forEach(c => { if (c.isMesh) meshes.push(c); }));
    const hit = ray.intersectObjects(meshes)[0];
    if (hit && hit.object.userData.id !== selected) select(hit.object.userData.id);
  });

  /* ---------- your own STL parts ---------- */
  let added = 0;
  function addStl(buffer, name) {
    let g;
    try { g = new T.STLLoader().parse(buffer); } catch (err) { g = null; }
    if (!g || !g.attributes.position || !g.attributes.position.count) {
      alertLine('Could not read ' + name + ' as an STL file.');
      return;
    }
    g.computeBoundingBox();
    const c = g.boundingBox.getCenter(new T.Vector3());
    g.translate(-c.x, -c.y, -c.z);
    const size = g.boundingBox.getSize(new T.Vector3());
    g.computeVertexNormals();
    const mesh = new T.Mesh(g, new T.MeshStandardMaterial({ color: 0xb05fd0, transparent: true, opacity: 0.85 }));
    mesh.rotation.x = -Math.PI / 2; // STL files are usually Z-up
    mesh.position.set(40 + added * 8, size.z / 2, 0);
    scene.add(mesh);
    added++;

    const box = document.createElement('div');
    box.className = 'part stl';
    const title = document.createElement('b');
    title.textContent = 'A' + added + ' ' + name;
    const info = document.createElement('small');
    info.textContent = 'size in file: ' + [size.x, size.y, size.z].map(n => n.toFixed(1)).join(' x ') + ' (read as mm)';
    box.append(title, info);
    const field = (label, start, step, apply) => {
      const l = document.createElement('label');
      l.textContent = label;
      const input = document.createElement('input');
      input.type = 'number';
      input.step = step;
      input.value = Math.round(start * 100) / 100;
      input.oninput = () => { const n = parseFloat(input.value); if (isFinite(n)) apply(n); };
      l.appendChild(input);
      box.appendChild(l);
    };
    ['x', 'y', 'z'].forEach(a => field('move ' + a, mesh.position[a], 0.5, n => { mesh.position[a] = n; }));
    ['x', 'y', 'z'].forEach(a => field('turn ' + a, T.MathUtils.radToDeg(mesh.rotation[a]), 15, n => { mesh.rotation[a] = T.MathUtils.degToRad(n); }));
    field('scale', 1, 0.1, n => { if (n > 0) mesh.scale.setScalar(n); });
    const remove = document.createElement('button');
    remove.textContent = 'Remove';
    remove.onclick = () => { scene.remove(mesh); g.dispose(); mesh.material.dispose(); box.remove(); };
    box.appendChild(remove);
    $('added').appendChild(box);
  }
  function alertLine(text) {
    const p = document.createElement('p');
    p.className = 'est';
    p.textContent = text;
    $('added').appendChild(p);
  }
  $('stl').onchange = e => {
    Array.from(e.target.files).forEach(f => f.arrayBuffer().then(buf => addStl(buf, f.name)));
    e.target.value = '';
  };

  /* ---------- render loop ---------- */
  function resize() {
    const w = view.clientWidth, h = view.clientHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  const v = new T.Vector3();
  let last = null;
  function frame(now) {
    const dt = last === null ? 0 : (now - last) / 1000;
    last = now;
    if ($('spin').checked) assembly.rotation.y += dt * 2.5;
    controls.update();
    renderer.render(scene, camera);
    assembly.updateMatrixWorld();
    items.forEach(i => {
      const a = anchor[i.sub.id];
      v.set(a[0], a[1], a[2]);
      i.group.localToWorld(v).project(camera);
      i.label.hidden = !i.visible || v.z > 1;
      i.label.style.left = ((v.x + 1) / 2) * view.clientWidth + 'px';
      i.label.style.top = ((1 - v.y) / 2) * view.clientHeight + 'px';
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // URL options, e.g. index.html?explode=1&xray=1&sel=3.2
  const q = new URLSearchParams(location.search);
  if (q.has('explode')) { $('explode').value = q.get('explode'); setExplode(+q.get('explode')); }
  if (q.has('xray')) { $('xray').checked = true; setXray(true); }
  if (q.has('sel') && rows[q.get('sel')]) select(q.get('sel'));

  window.viewer = { addStl: addStl };
})();
