import {
  createElement,
  Box,
  ChevronDown,
  FolderOpen,
  PanelRightClose,
  Scan,
  UserRound,
  ScanFace,
  View,
  Rotate3D,
  RotateCcw,
  MousePointer2,
  Import,
  Activity,
  Smile,
  Layers,
  Sun,
  FilePlus2,
  Pause,
  Search,
  Eye,
  Bone,
  Blend,
  Boxes,
  Maximize,
  Wind,
  Crosshair,
  Grid2X2,
  CircleDashed,
  PenTool,
  Images,
  Minus,
  Plus,
  X,
  Network,
  CircleDot,
  Sunrise,
  PanelRightOpen,
  Minimize,
  Play,
  ChevronRight,
  FileMusic,
} from 'lucide';

export const $ = (q) => document.querySelector(q);
export const all = (q) => [...document.querySelectorAll(q)];
const icons = {
  Box,
  ChevronDown,
  FolderOpen,
  PanelRightClose,
  Scan,
  UserRound,
  ScanFace,
  View,
  Rotate3D,
  RotateCcw,
  MousePointer2,
  Import,
  Activity,
  Smile,
  Layers,
  Sun,
  FilePlus2,
  Pause,
  Search,
  Eye,
  Bone,
  Blend,
  Boxes,
  Maximize,
  Wind,
  Crosshair,
  Grid2X2,
  CircleDashed,
  PenTool,
  Images,
  Minus,
  Plus,
  X,
  Network,
  CircleDot,
  Sunrise,
  PanelRightOpen,
  Minimize,
  Play,
  ChevronRight,
  FileMusic,
};
export const paint = () =>
  all('i[data-icon]').forEach((node) => {
    const svg = createElement(icons[node.dataset.icon]);
    svg.setAttribute('aria-hidden', 'true');
    node.replaceWith(svg);
  });
export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  Object.assign(node, props);
  node.append(...children);
  return node;
}
export function icon(name) {
  const i = el('i');
  i.dataset.icon = name;
  return i;
}
export function buttonIcon(btn, name, title) {
  btn.replaceChildren(icon(name));
  btn.title = title;
  btn.setAttribute('aria-label', title);
  paint();
}
export function activate(query, attr, value) {
  all(query).forEach((btn) => {
    const yes = btn.dataset[attr] === value;
    btn.classList.toggle('active', yes);
    btn.setAttribute('aria-pressed', String(yes));
  });
}
let timer;
export function message(text, delay = 3000) {
  clearTimeout(timer);
  $('#message').textContent = text;
  $('#message').hidden = !text;
  if (delay) timer = setTimeout(() => ($('#message').hidden = true), delay);
}

export const motions = [
  [
    'idle',
    '呼吸待机',
    18,
    6,
    'M18 12v11m-7 0 2-9 5-2 5 2 2 9M14 32l4-9 4 9',
    'M6 17v-6m-2 2 2-2 2 2m20 6v-6m-2 2 2-2 2 2',
  ],
  ['walk', '自然走路', 20, 6, 'M18 12l-3 10m-7-2 4-6 6-2 4 6 6 1M9 32l6-10 7 3 3 7', 'M4 32h2m22 0h4'],
  ['run', '小跑', 24, 6, 'M21 12l-7 10M6 17l6-6 9 1 4 7 7-5M4 24l6 3 4-5 10 1-3 9', 'M4 7h8M2 12h4'],
  ['wave', '转身挥手', 18, 7, 'M18 13v10m-7 0 2-8 5-2 7 3 3-8M14 32l4-9 4 9', 'M30 3l2 2M8 7l-2 4'],
  [
    'look',
    '左右张望',
    16,
    7,
    'M18 13v10m-7 0 2-8 5-2 5 2 2 8M14 32l4-9 4 9',
    'M9 7H3m3-3L3 7l3 3m18-3h7m-3-3 3 3-3 3',
  ],
  ['tpose', '标准 T 姿', 18, 6, 'M18 12v11M4 14h28M14 32l4-9 4 9', 'M4 10v1m28-1v1'],
];
export function poses() {
  for (const [id, title, x, y, body, detail] of motions) {
    const btn = el('button');
    btn.dataset.motion = id;
    btn.innerHTML =
      '<svg viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round"><circle cx="' +
      x +
      '" cy="' +
      y +
      '" r="3.15" fill="currentColor" stroke="none"/><path d="' +
      body +
      '"/><path d="' +
      detail +
      '" opacity=".65" stroke-width="1.5"/></svg>';
    btn.append(title);
    $('#poses').append(btn);
  }
  const btn = el('button', { id: 'imported', hidden: true }, icon('FileMusic'), el('span'));
  btn.dataset.motion = 'vrma';
  $('#poses').append(btn);
}

export function range(
  parent,
  title,
  id,
  value,
  callback,
  { min = 0, max = 1, step = 0.01, format = (x) => Math.round(x * 100) + '%', trigger = false } = {}
) {
  const input = el('input', { type: 'range', min, max, step, value, id });
  input.setAttribute('aria-label', title);
  const out = el('output');
  const label = el(trigger ? 'button' : 'label', { textContent: title });
  if (trigger) {
    label.title = '点击切换 0% / 100%';
    label.onclick = () => {
      input.value = +input.value ? 0 : 1;
      input.oninput();
    };
  } else label.htmlFor = id;
  const sync = () => {
    const n = Number(input.value);
    out.textContent = format(n);
    input.style.setProperty('--value', ((n - min) / (max - min)) * 100 + '%');
    label.classList.toggle('active', n > 0);
  };
  input.oninput = () => {
    sync();
    callback(Number(input.value));
  };
  sync();
  parent.append(
    el('div', { className: 'range' }, el('div', { className: 'range-title' }, label, out), input)
  );
  return { input, sync };
}
export function toggle(parent, title, picto, id, options, call = () => {}) {
  const input = el('input', { type: 'checkbox', id, checked: options[id] });
  input.setAttribute('role', 'switch');
  input.onchange = () => {
    options[id] = input.checked;
    call(input.checked);
  };
  $(parent).append(
    el('label', { className: 'toggle' }, icon(picto), title, el('span', { className: 'meta' }), input)
  );
}
const names = {
  neutral: '中性',
  happy: '开心',
  angry: '生气',
  sad: '悲伤',
  relaxed: '放松',
  surprised: '惊讶',
  blink: '眨眼',
  blinkLeft: '左眼',
  blinkRight: '右眼',
  aa: '啊',
  ih: '衣',
  ou: '呜',
  ee: '诶',
  oh: '哦',
  lookLeft: '向左',
  lookRight: '向右',
  lookUp: '向上',
  lookDown: '向下',
};
const special = {
  PupilSmall: '缩瞳',
  PupilLarge: '扩瞳',
  GlintOff: '熄眼神光',
  GlintShift: '高光微移',
  SparkOff: '熄眼神光',
  SparkShift: '高光微移',
  Tears: '含泪',
};
const categories = [
  ['瞳孔与眼神光', /^(Pupil|Glint|Spark|Tears)/i],
  ['眉部', /brow/i],
  ['眼部', /^(eye|blink)/i],
  ['嘴部与舌头', /^(mouth|tongue|jaw)/i],
  ['口型音素', /^vrc/i],
  ['复合表情', /^JP_/i],
  ['其他', /.*/],
];

// Draw small expression cues locally, without depending on OS emoji fonts.
const faces = {
  smile: 'M8 9v1m8-1v1M8 14q4 5 8 0',
  laugh: 'M5.5 10q2-4 4 0m5 0q2-4 4 0M8 13h8q-4 10-8 0Z',
  shy: 'M6 9q2 2 4 0m4 0q2 2 4 0M10 15q2 2 4 0M6 13l1-1m1 1 1-1m6 1 1-1m1 1 1-1',
  winkLeft: 'M8 9v1m6 0 4-2m-4 2 4 1M9 14q4 5 7-1',
  winkRight: 'M16 9v1M10 10 6 8m4 2-4 1M8 13q3 6 7 1',
  smirk: 'M6 8l4 1m-2 0v1m6 0 4-1M9 15q5 1 7-2',
  pout: 'M6 8l4 2m4 0 4-2M6 12q-2 1 0 3m12-3q2 1 0 3M10 15q2-2 4 0',
  angry: 'M6 8l4 2m4 0 4-2M8 10v1m8-1v1M9 16q3-4 6 0',
  shock: 'M8 8a1.5 1.8 0 1 0 .1 0m8 0a1.5 1.8 0 1 0 .1 0M12 14a2 2 0 1 0 .1 0',
  tears: 'M6 9l4-2m4 0 4 2M8 10v1m8-1v1M10 16q2-3 4 0M7 13q-2 3 0 3t0-3Z',
  sleepy: 'M6 10h4m4 0h4m-10 0v1m8-1v1M11 16h2M12 5h2l-2 2h2',
  think: 'M6 8h4m-1 0v2m5-3 4-1m-1 3v1M11 15l4-1',
  rest: 'M6 9q2 3 4 0m4 0q2 3 4 0M10 15q2 1 4 0',
  delight: 'M8 7v5m-2-2.5h4M16 7v5m-2-2.5h4M9 14q3 6 6 0Z',
  dark: 'M5 8h14M7 8v3l2-3v3m6-3v3l2-3v3M9 14q3 4 6 0',
};
function faceIcon(id) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = '<circle cx="12" cy="12" r="10"/><path d="' + faces[id] + '"/>';
  return svg;
}

export function expressions(a) {
  const presets = $('#preset'),
    raw = $('#morphs');
  const library = $('#showcase'), status = $('#scene-status'), recipe = $('#recipe');
  const { showcase } = a;
  const capability = showcase.eyeControls ? '原生联动 · 5 项眼控' :
    showcase.native ? '原生联动 · 无独立眼控' : 'VRM 标准映射';
  let recipeOnly = false;
  library.replaceChildren();
  recipe.hidden = true;
  recipe.setAttribute('aria-pressed', 'false');
  recipe.textContent = '只看配方';
  status.textContent = capability;
  presets.replaceChildren();
  raw.replaceChildren();
  $('#query').value = '';
  $('#preset-count').textContent = a.presets.length;
  $('#raw-count').textContent = a.raw.size;
  let next = 0;
  const allInputs = new Map();
  function append(parent, name, isRaw) {
    const zh = isRaw ? special[name] : names[name];
    const label = (zh ? zh + ' · ' : '') + name;
    const { input, sync } = range(
      parent,
      label,
      'expr-' + next++,
      0,
      (n) => {
        showcase.edit(isRaw, name, n);
        if (showcase.selected) {
          activate('[data-scene]', 'scene', '');
          status.textContent = showcase.selected.title + ' · 已微调';
        }
      },
      { trigger: true }
    );
    if (name === 'neutral' && !isRaw) {
      input.previousElementSibling.querySelector('button').onclick = () => {
        $('#zero').click();
        input.value = 1;
        input.oninput();
      };
    }
    input.dataset.key = name;
    const search = (label + (zh ? ' 瞳孔 眼控' : '')).toLowerCase();
    allInputs.set(input, { isRaw, sync, search });
  }
  const rank = Object.keys(names);
  a.presets
    .sort((a, b) => rank.indexOf(a) - rank.indexOf(b))
    .forEach((name) => append(presets, name, false));
  if (a.extras.length) {
    const details = el(
      'details',
      {},
      el('summary', { textContent: '自定义表情' }, el('small', { textContent: a.extras.length }))
    );
    a.extras.forEach((name) => append(details, name, false));
    presets.append(details);
  }
  if (!presets.childElementCount)
    presets.append(el('p', { className: 'empty', textContent: '角色未定义表情预设' }));
  const groups = categories.map(([label, pattern]) => ({ label, pattern, list: [] }));
  for (const key of a.raw.keys()) groups.find((g) => g.pattern.test(key)).list.push(key);
  for (const group of groups.filter((g) => g.list.length)) {
    const details = el(
      'details',
      { open: !raw.childElementCount },
      el('summary', { textContent: group.label }, el('small', { textContent: group.list.length }))
    );
    group.list.forEach((name) => append(details, name, true));
    raw.append(details);
  }
  const missing = el('p', {
    className: 'empty',
    hidden: !!a.raw.size,
    textContent: a.raw.size ? '未找到匹配的形态键' : '角色不含形态键',
  });
  raw.append(missing);
  function filter(only) {
    recipeOnly = only;
    recipe.setAttribute('aria-pressed', String(only));
    recipe.textContent = only ? '显示全部形态键' : '只看配方';
    const query = $('#query').value.toLowerCase().trim();
    let count = 0;
    for (const details of raw.querySelectorAll('details')) {
      let hits = 0;
      for (const input of details.querySelectorAll('input')) {
        const match = only ? showcase.selected.weights.has(input.dataset.key) :
          allInputs.get(input).search.includes(query);
        input.closest('.range').hidden = !match;
        hits += Number(match);
      }
      details.hidden = hits === 0;
      details.open = only || !!query || !count;
      details.querySelector('small').textContent = hits;
      count += hits;
    }
    missing.hidden = !!count;
  }
  $('#query').oninput = () => filter(false);
  recipe.onclick = () => {
    $('[data-mode=raw]').click();
    $('#query').value = '';
    filter(!recipeOnly);
  };
  function reflect(scene) {
    activate('[data-scene]', 'scene', scene?.id);
    recipe.hidden = !scene || !showcase.native;
    for (const [input, { isRaw, sync }] of allInputs) {
      const value = scene && isRaw === showcase.native ? scene.weights.get(input.dataset.key) || 0 : 0;
      if (+input.value !== value) {
        input.value = value;
        sync();
      }
    }
    if (scene || recipeOnly) {
      $('#query').value = '';
      filter(!!scene && recipeOnly);
    }
  }
  for (const scene of showcase.scenes) {
    const disabled = !scene.weights.size;
    const button = el('button', { disabled, title: disabled ? '当前角色缺少所需表情' : scene.title },
      faceIcon(scene.id), scene.title);
    button.dataset.scene = scene.id;
    button.setAttribute('aria-pressed', 'false');
    button.onclick = () => {
      showcase.select(scene, matchMedia('(prefers-reduced-motion: reduce)').matches);
      $(showcase.native ? '[data-mode=raw]' : '[data-mode=preset]').click();
      reflect(scene);
      status.textContent = scene.title + ' · ' + (showcase.native ?
        scene.weights.size + ' 个形态键' : 'VRM 标准映射');
    };
    library.append(button);
  }
  if (!library.querySelector(':enabled')) {
    status.textContent = '此角色没有可映射的标准表情';
  }
  const initial = status.textContent;
  $('#zero').onclick = () => {
    a.clear();
    reflect(null);
    status.textContent = initial;
  };
}
export function parts(a) {
  const panel = $('#meshes');
  panel.replaceChildren();
  const updates = [];
  // The VRM loader flattens wardrobe groups into individual mesh controls.
  // Retain a layer switch for the removable garments, including their trim.
  const layers = [];
  for (const [prefix, label] of [['C', '白大褂'], ['Stole', '披肩'], ['Cloche', '礼帽']]) {
    const groups = [...a.parts.values()].filter((part) => part.name.startsWith('R4.' + prefix + '.'));
    if (!groups.length) continue;
    const items = groups.flatMap((part) => part.items);
    const check = el('input', { type: 'checkbox', checked: true });
    check.dataset.layer = prefix;
    layers.push(() => {
      const count = items.filter((r) => r.mesh.visible).length;
      check.checked = count === items.length;
      check.indeterminate = count > 0 && !check.checked;
    });
    check.onchange = () => {
      items.forEach((r) => (r.mesh.visible = check.checked));
      updates.forEach((sync) => sync());
    };
    panel.append(el('label', { className: 'part' }, icon('Layers'),
      el('strong', { textContent: label }), el('small', { textContent: groups.length + ' 件' }), check));
  }
  const syncLayers = () => layers.forEach((sync) => sync());
  updates.push(syncLayers);
  for (const { name, items } of a.parts.values()) {
    const check = el('input', { type: 'checkbox', checked: true });
    const label = el(
      'label',
      { className: 'part' },
      icon('Box'),
      el('span', { textContent: name }),
      check
    );
    const children = el('div', { className: 'part-list', hidden: true });
    const sync = () => {
      const count = items.filter((r) => r.mesh.visible).length;
      check.checked = count === items.length;
      check.indeterminate = count > 0 && !check.checked;
      [...children.querySelectorAll('input')].forEach(
        (input, i) => (input.checked = items[i].mesh.visible)
      );
    };
    check.onchange = () => {
      items.forEach((r) => (r.mesh.visible = check.checked));
      sync();
      syncLayers();
    };
    if (items.length > 1) {
      const expand = el('button', { className: 'disclose', title: '展开子网格' }, icon('ChevronRight'));
      expand.setAttribute('aria-expanded', 'false');
      expand.onclick = (e) => {
        e.preventDefault();
        children.hidden = !children.hidden;
        expand.setAttribute('aria-expanded', String(!children.hidden));
      };
      label.prepend(expand);
      for (const { mesh, original } of items) {
        const item = el('input', { type: 'checkbox', checked: mesh.visible });
        item.onchange = () => {
          mesh.visible = item.checked;
          sync();
          syncLayers();
        };
        children.append(el('label', { className: 'part' }, original.name || mesh.name, item));
      }
    }
    updates.push(sync);
    panel.append(label, children);
    sync();
  }
  $('#show-all').onclick = () => {
    a.meshes.forEach((r) => (r.mesh.visible = true));
    updates.forEach((fn) => fn());
  };
  $('#part-count').textContent = a.parts.size;
  paint();
}
