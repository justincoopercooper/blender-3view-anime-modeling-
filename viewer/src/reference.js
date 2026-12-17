import { $, buttonIcon } from './ui.js';

export function setupReference() {
  const panel = $('#reference'),
    toggle = $('#compare'),
    paper = $('#paper'),
    image = $('#sheet');
  const pointers = new Map();
  let src,
    zoom = 1,
    x = 0,
    y = 0,
    drag,
    moved = false;
  const clamp = (n, limit) => Math.min(limit, Math.max(-limit, n));

  function render() {
    const w = paper.clientWidth,
      h = paper.clientHeight;
    if (!w || !h || !image.naturalWidth) return;
    const scale = zoom * Math.min(w / image.naturalWidth, h / image.naturalHeight);
    const iw = image.naturalWidth * scale,
      ih = image.naturalHeight * scale;
    x = clamp(x, Math.max(0, (iw - w) / 2));
    y = clamp(y, Math.max(0, (ih - h) / 2));
    image.style.width = iw + 'px';
    image.style.height = ih + 'px';
    image.style.transform = 'translate(' + ((w - iw) / 2 + x) + 'px,' + ((h - ih) / 2 + y) + 'px)';
    paper.classList.toggle('zoomed', zoom > 1);
    $('#fit').textContent = Math.round(zoom * 100) + '%';
    $('#less').disabled = zoom === 1;
    $('#more').disabled = zoom === 8;
  }
  function rescale(value, px = 0, py = 0) {
    const next = Math.min(8, Math.max(1, value));
    x = px + ((x - px) * next) / zoom;
    y = py + ((y - py) * next) / zoom;
    zoom = next;
    render();
  }
  const fit = () => {
    x = y = 0;
    zoom = 1;
    render();
  };
  const point = (e) => {
    const rect = paper.getBoundingClientRect();
    return { x: e.clientX - rect.x - rect.width / 2, y: e.clientY - rect.y - rect.height / 2 };
  };
  function spread() {
    const [a, b] = pointers.values();
    return b
      ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) }
      : { ...a, d: 0 };
  }
  paper.onpointerdown = (e) => {
    if (e.button !== 0) return;
    paper.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, point(e));
    drag = spread();
    moved = pointers.size > 1;
  };
  paper.onpointermove = (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, point(e));
    const now = spread();
    if (!moved && Math.hypot(now.x - drag.x, now.y - drag.y) < 4) return;
    moved = true;
    x += now.x - drag.x;
    y += now.y - drag.y;
    if (drag.d && now.d) rescale((zoom * now.d) / drag.d, now.x, now.y);
    else render();
    drag = now;
  };
  paper.onpointerup = paper.onpointercancel = (e) => {
    if (!pointers.delete(e.pointerId)) return;
    if (!moved && e.type === 'pointerup') {
      const pt = point(e);
      rescale(zoom > 1 ? 1 : 2.7, pt.x, pt.y);
    }
    if (pointers.size) drag = spread();
  };
  paper.onwheel = (e) => {
    e.preventDefault();
    const pt = point(e);
    rescale(zoom * Math.exp(-e.deltaY * 0.0018), pt.x, pt.y);
  };
  paper.onkeydown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      rescale(zoom === 1 ? 2.7 : 1);
    }
  };
  $('#fit').onclick = fit;
  $('#more').onclick = () => rescale(zoom * 1.5);
  $('#less').onclick = () => rescale(zoom / 1.5);
  const expanded = () => panel.classList.contains('large');
  function enlarge(on) {
    panel.classList.toggle('large', on);
    buttonIcon($('#enlarge'), on ? 'Minimize' : 'Maximize', on ? '恢复对照' : '展开原画');
    fit();
  }
  $('#enlarge').onclick = () => enlarge(!expanded());
  new ResizeObserver(render).observe(paper);
  function show(on) {
    if (on && !src) return;
    if (!on && expanded()) enlarge(false);
    panel.hidden = !on;
    document.body.classList.toggle('comparing', on);
    toggle.setAttribute('aria-expanded', String(on));
    if (on && !image.hasAttribute('src')) {
      image.hidden = true;
      $('#sheet-note').textContent = '正在载入设定图…';
      image.onload = () => {
        $('#sheet-note').textContent = '';
        image.hidden = false;
        fit();
      };
      image.onerror = () => {
        $('#sheet-note').textContent = '无法读取设定图，请检查本地文件';
      };
      image.src = src;
    }
  }
  function bind(entry) {
    const path = entry?.reference;
    const valid = typeof path === 'string' && /^models\/[^\\/:]+\.(?:png|jpe?g|webp)$/i.test(path);
    src = valid ? 'models/' + encodeURIComponent(path.slice(7)) : null;
    const keep = !panel.hidden && valid;
    image.onload = image.onerror = null;
    image.removeAttribute('src');
    image.hidden = true;
    image.alt = valid ? entry.name + ' 设定图' : '';
    toggle.hidden = !valid;
    show(keep);
  }
  toggle.onclick = () => show(panel.hidden);
  $('#dismiss').onclick = () => show(false);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden && !document.fullscreenElement) {
      if (expanded()) enlarge(false);
      else show(false);
    }
  });
  return {
    bind,
    show,
    coversPanel: () => !panel.hidden && (expanded() || matchMedia('(max-width:1120px)').matches),
  };
}
