import { readAvatar, readMotion } from './model.js';
import { Stage } from './stage.js';
import { setupReference } from './reference.js';
import {
  $,
  all,
  activate,
  paint,
  el,
  poses,
  buttonIcon,
  expressions,
  parts,
  toggle,
  range,
  message,
} from './ui.js';

const opts = {
  speed: 1,
  playing: true,
  physics: true,
  blink: true,
  follow: false,
  shadow: true,
  grid: true,
  rig: false,
  colliders: false,
  style: 'anime',
  outline: true,
  angle: -36,
  strength: 2.05,
};
let stage,
  roster = [],
  serial = 0,
  selected = '',
  local = null,
  controller;
const model = $('#models');
const reference = setupReference();
function play(on) {
  opts.playing = on;
  document.body.classList.toggle('paused', !on);
  $('#live').textContent = on ? '实时预览' : '已暂停';
  buttonIcon($('#play'), on ? 'Pause' : 'Play', on ? '暂停' : '播放');
}
function afterLoad(a) {
  $('#format').textContent = 'VRM 1.0  /  ' + a.height.toFixed(2) + ' m';
  $('#bones').textContent = a.bones.length;
  $('#keys').textContent = a.raw.size;
  $('#pieces').textContent = a.parts.size;
  $('#imported').hidden = true;
  const springs = !!a.springs?.joints.size;
  for (const [id, available, note] of [
    ['physics', springs, springs ? a.springCount + ' 条弹簧链' : '无弹簧链'],
    ['colliders', !!a.colliders.children.length, a.colliders.children.length + ' 个'],
    ['follow', !!a.vrm.lookAt, ''],
    ['blink', a.presets.includes('blink'), ''],
  ]) {
    const input = $('#' + id);
    input.disabled = !available;
    input.checked = available && opts[id];
    input.previousElementSibling.textContent = note;
  }
  activate('[data-motion]', 'motion', a.motion.mode);
  expressions(a);
  parts(a);
  $('#scroll').scrollTop = 0;
}
async function load(file, index) {
  const token = ++serial;
  controller?.abort();
  controller = new AbortController();
  const isMotion = file?.name.toLowerCase().endsWith('.vrma');
  message(isMotion ? '正在读取动作…' : '正在载入角色…', 0);
  try {
    if (file && !/\.vrma?$/i.test(file.name)) throw Error('请选择 .vrm 或 .vrma 文件');
    let bytes;
    if (file) bytes = await file.arrayBuffer();
    else {
      const item = roster[index];
      if (!/^models\/[^\\/]+\.vrm$/i.test(item?.file)) throw Error('角色清单路径无效');
      const response = await fetch('models/' + encodeURIComponent(item.file.slice(7)), {
        signal: controller.signal,
      });
      if (!response.ok) throw Error('找不到 ' + item.file);
      bytes = await response.arrayBuffer();
    }
    if (token !== serial) return;
    if (isMotion) {
      if (!stage.avatar) throw Error('请先打开角色');
      const clip = await readMotion(bytes);
      if (token !== serial) return;
      stage.avatar.motion.load(clip);
      if (!stage.manual && stage.view === 'full') stage.focus('full');
      $('#imported span').textContent = file.name;
      $('#imported').hidden = false;
      activate('[data-motion]', 'motion', 'vrma');
      play(true);
      $('[data-tab="motion"]').click();
    } else {
      const avatar = await readAvatar(bytes);
      if (token !== serial) {
        avatar.dispose();
        return;
      }
      stage.setAvatar(avatar);
      if (file) {
        local = file;
        model.querySelector('[value="local"]')?.remove();
        model.add(new Option('本地 · ' + file.name, 'local'));
        index = 'local';
      }
      model.value = selected = String(index);
      afterLoad(avatar);
      reference.bind(file ? null : roster[index]);
    }
    message('');
  } catch (error) {
    if (token !== serial) return;
    if (selected) model.value = selected;
    message('载入失败 · ' + error.message, 6200);
  }
}
function controls() {
  poses();
  for (const btn of all('[data-tab]'))
    btn.onclick = () => {
      activate('[data-tab]', 'tab', btn.dataset.tab);
      all('#scroll>section').forEach((section) => (section.hidden = section.id !== btn.dataset.tab));
      $('#scroll').scrollTop = 0;
    };
  for (const btn of all('[data-mode]'))
    btn.onclick = () => {
      activate('[data-mode]', 'mode', btn.dataset.mode);
      $('#raw').hidden = btn.dataset.mode !== 'raw';
      $('#preset').hidden = btn.dataset.mode !== 'preset';
    };
  for (const btn of all('[data-motion]'))
    btn.onclick = () => {
      if (!stage.avatar) return;
      const mode = btn.dataset.motion;
      stage.avatar.motion.start(mode);
      activate('[data-motion]', 'motion', mode);
      if (!stage.manual && stage.view === 'full') stage.focus('full');
    };
  for (const btn of all('[data-view]')) btn.onclick = () => stage.focus(btn.dataset.view);
  $('#reset-camera').onclick = () => stage.focus('full');
  $('#play').onclick = () => play(!opts.playing);
  range($('#speed'), '播放速度', 'rate', opts.speed, (n) => (opts.speed = n), {
    min: 0.25,
    max: 2,
    step: 0.05,
    format: (n) => n.toFixed(2) + '×',
  });
  toggle('#automation', '弹簧物理', 'Wind', 'physics', opts);
  toggle('#automation', '自动眨眼', 'Eye', 'blink', opts);
  toggle('#automation', '视线跟随', 'Crosshair', 'follow', opts);
  toggle('#helpers', '地面阴影', 'Sunrise', 'shadow', opts);
  toggle('#helpers', '参考网格', 'Grid2X2', 'grid', opts);
  toggle('#ink', '纤细描边', 'PenTool', 'outline', opts, () => stage.avatar?.setStyle(opts));
  for (const button of all('[data-style]'))
    button.onclick = () => {
      opts.style = button.dataset.style;
      activate('[data-style]', 'style', opts.style);
      $('#outline').disabled = opts.style !== 'anime';
      $('#outline').checked = opts.style === 'anime' && opts.outline;
      stage.avatar?.setStyle(opts);
    };
  toggle('#helpers', '骨骼显示', 'Network', 'rig', opts);
  toggle('#helpers', '碰撞体', 'CircleDashed', 'colliders', opts);
  range($('#lights'), '主光角度', 'angle', opts.angle, (n) => (opts.angle = n), {
    min: -180,
    max: 180,
    step: 1,
    format: (n) => n + '°',
  });
  range($('#lights'), '主光强度', 'strength', opts.strength, (n) => (opts.strength = n), {
    min: 0,
    max: 5,
    step: 0.05,
    format: (n) => n.toFixed(2),
  });
  for (const [key, name, color] of [
    ['gray', '浅灰', '#d5dce2'],
    ['white', '纯白', '#fff'],
    ['dark', '深灰', '#36404b'],
  ]) {
    for (const id of ['#swatches', '#colors']) {
      const chip = el('span', { className: 'swatch' });
      chip.style.setProperty('--chip', color);
      const btn = el('button', { title: name }, chip, id === '#colors' ? name : '');
      btn.dataset.color = key;
      btn.setAttribute('aria-label', name);
      btn.onclick = () => {
        activate('[data-color]', 'color', key);
        $('#stage').dataset.bg = key;
        stage.grid.material.uniforms.ink.value.set(key === 'dark' ? 0xbac9d3 : 0x75889a);
      };
      $(id).append(btn);
    }
  }
  $('[data-color="gray"]').click();
  $('#fold').onclick = () => {
    if (reference.coversPanel()) {
      reference.show(false);
      if (!document.body.classList.contains('folded')) return;
    }
    const folded = document.body.classList.toggle('folded');
    buttonIcon(
      $('#fold'),
      folded ? 'PanelRightOpen' : 'PanelRightClose',
      folded ? '展开控制栏' : '收起控制栏'
    );
    $('#fold').setAttribute('aria-expanded', String(!folded));
  };
  $('#expand').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if ($('#stage').requestFullscreen) await $('#stage').requestFullscreen();
      else $('#fold').click();
    } catch {
      message('浏览器暂不支持全屏，可收起控制栏');
    }
  };
  document.onfullscreenchange = () =>
    buttonIcon(
      $('#expand'),
      document.fullscreenElement ? 'Minimize' : 'Maximize',
      document.fullscreenElement ? '退出全屏' : '全屏预览'
    );
  model.onchange = () => load(model.value === 'local' ? local : null, model.value);
  for (const id of ['open', 'open-motion'])
    $('#' + id).onclick = () => {
      $('#file').accept = id === 'open' ? '.vrm,.vrma' : '.vrma';
      $('#file').click();
    };
  $('#file').onchange = (e) => {
    const file = e.target.files[0];
    if (file) load(file);
    e.target.value = '';
  };
  document.addEventListener('dragover', (e) => {
    e.preventDefault();
    $('#drop').hidden = false;
  });
  document.addEventListener('dragleave', (e) => {
    if (!e.relatedTarget) $('#drop').hidden = true;
  });
  document.addEventListener('drop', (e) => {
    e.preventDefault();
    $('#drop').hidden = true;
    const file = e.dataTransfer.files[0];
    if (file) load(file);
  });
  document.addEventListener('keydown', (e) => {
    if (
      e.target.closest('input,button,select,summary,#paper') ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      e.repeat
    )
      return;
    if (e.code === 'Space') {
      e.preventDefault();
      play(!opts.playing);
    }
    if (e.key === '0') stage.focus('full');
    if (e.key >= '1' && e.key <= '5') all('[data-view]')[Number(e.key) - 1]?.click();
  });
  paint();
}
async function main() {
  try {
    stage = new Stage(opts);
    if (new URLSearchParams(location.search).has('qa')) window.qaStage = stage;
    controls();
    const res = await fetch('roster.json', { cache: 'no-store' });
    roster = await res.json();
    roster.forEach((entry, i) => model.add(new Option(entry.name, String(i))));
    if (roster.length) await load(null, 0);
    else message('拖入 .vrm 或点击打开文件', 0);
  } catch (err) {
    message('初始化失败 · ' + err.message, 0);
    console.error(err);
  }
}
main();
