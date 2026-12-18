// Visualize output coverage for two adjacent half-width cameras.
// In the prototype, direct WebGL drawing truncates x and width separately.
(() => {
  const script = document.currentScript;
  if (!script || !Element.prototype.attachShadow) return;

  const host = document.createElement('section');
  host.setAttribute('aria-label', '分屏像素覆盖演示');
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `
    <style>
      :host {
        display:block; margin:1.4em 0; color:#233949; line-height:1.5;
        font-size:16px; text-align:left; font-variant-numeric:tabular-nums;
        --paper:#f2f6f9; --line:#c9d6df; --ink:#405669; --tile:#fff;
        --active:#233949; --on:#fff; --left:#116875; --right:#aa4d22;
        --bad:#ab3023; --warning:#fce1d9; --ok:#146954; --good:#daf0e5;
      }
      @media (prefers-color-scheme:dark) {
        :host {
          color:#e5edf4; --paper:#1d2731; --line:#425669; --ink:#c3d4df;
          --tile:#273746; --active:#d4eaf5; --on:#152331; --left:#197789;
          --right:#b25529; --bad:#ffb3a1; --warning:#542e2b;
          --ok:#87e5bc; --good:#183f37;
        }
      }
      * {box-sizing:border-box}
      .panel {background:var(--paper); padding:clamp(10px,3vw,22px); border-radius:12px}
      .top {display:flex; align-items:center; justify-content:space-between; gap:8px}
      .modes {display:flex; gap:5px; margin:12px 0 15px}
      button {appearance:none; background:var(--tile); color:var(--ink); font:inherit;
        font-size:clamp(13px,3.7vw,15px); border:1px solid var(--line); border-radius:7px;
        min-height:42px; padding:5px 2px; flex:1; cursor:pointer}
      button[aria-pressed="true"] {color:var(--on); background:var(--active);
        border-color:var(--active); font-weight:600}
      button:focus-visible {outline:3px solid #599be6; outline-offset:2px}
      .size {display:flex; gap:4px}
      .size button {min-width:54px}
      .grid {display:grid; align-items:stretch; gap:clamp(3px,1vw,6px);
        grid-template-columns:max-content repeat(var(--cols),minmax(0,1fr));
        font-size:clamp(12px,3.8vw,15px); color:var(--ink)}
      .grid span {display:grid; place-items:center; border-radius:5px; min-height:24px}
      .grid .label {justify-content:start; white-space:nowrap; padding-right:3px}
      .grid .tile {background:var(--tile); height:clamp(31px,6vw,42px)}
      .grid .left {background:var(--left); color:white}
      .grid .right {background:var(--right); color:white}
      .grid .ok {color:var(--ok); background:var(--good); font-weight:600}
      .grid .bad {color:var(--bad); background:var(--warning); font-weight:700}
      .note {margin-top:16px; font-size:15px; text-align:left}
      @media (max-width:600px) {.note {min-height:3.1em}}
      @media (pointer:coarse) { button {min-height:44px} }
    </style>
    <div class="panel">
      <div class="top">
        <strong>每一列谁来画？</strong>
        <div class="size" role="group" aria-label="窗口宽度">
          <button type="button" data-size="7">7 列</button>
          <button type="button" data-size="8">8 列</button>
        </div>
      </div>
      <div class="modes" role="group" aria-label="选择分屏方式">
        <button type="button" data-mode="right">沙漠缩放</button>
        <button type="button" data-mode="left">雪山缩放</button>
        <button type="button" data-mode="fixed">共用边界</button>
      </div>
      <div class="grid" aria-hidden="true"></div>
      <div class="note" aria-live="polite" aria-atomic="true"></div>
    </div>`;

  const grid = root.querySelector('.grid');
  let width = 7;
  let mode = 'right';
  function draw() {
    const mid = Math.round(width / 2);
    const direct = Math.trunc(width / 2);
    const leftEnd = mode === 'right' ? direct : mid;
    const rightStart = mode === 'left' ? direct : mid;
    const rightEnd = mode === 'left' ? direct + direct : width;
    const cols = Array.from({length: width}, (_, i) => i);
    const left = cols.map(i => i < leftEnd);
    const right = cols.map(i => i >= rightStart && i < rightEnd);
    const hits = cols.map(i => Number(left[i]) + Number(right[i]));

    root.querySelectorAll('button').forEach(button => {
      const {size, mode: key} = button.dataset;
      button.setAttribute('aria-pressed', String(size ? Number(size) === width : mode === key));
    });
    grid.style.setProperty('--cols', width);
    grid.replaceChildren();
    function row(label, text, color) {
      for (const i of [-1, ...cols]) {
        const cell = document.createElement('span');
        cell.className = i < 0 ? 'label' : color(i);
        cell.textContent = i < 0 ? label : text(i);
        grid.append(cell);
      }
    }
    row('第几列', i => i + 1, () => '');
    row('雪山 · 左', i => left[i] ? '左' : '', i => left[i] ? 'tile left' : 'tile');
    row('沙漠 · 右', i => right[i] ? '右' : '', i => right[i] ? 'tile right' : 'tile');
    row('覆盖次数', i => hits[i], i => hits[i] === 1 ? 'tile ok' : 'tile bad');

    const counts = '左边画 ' + leftEnd + ' 列，右边画 ' + (rightEnd - rightStart) + ' 列。';
    const exceptions = cols.filter(i => hits[i] !== 1).map(i =>
      '第 ' + (i + 1) + ' 列' + (hits[i] ? '画了两次' : '没人画'));
    root.querySelector('.note').textContent = counts +
      (exceptions.length ? exceptions.join('，') + '。' : '每一列都恰好画了一次。');
  }
  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.size) width = Number(button.dataset.size);
    else mode = button.dataset.mode;
    draw();
  });
  draw();
  script.before(host);
})();
