// One A → B replacement. Each pair counts addModel / removeModel calls.
// The row for endFrame shows the saved values, before the next collection window.
(() => {
  const script = document.currentScript;
  if (!script || !Element.prototype.attachShadow) return;

  const steps = [
    ['A 离场', '脚本移走旧模型 A。两边都记下了一次移除。', 0, 1],
    ['B 第一次进场', '添加组件时，B 已经进了场景的名单。', 1, 1],
    ['B 暂时离场', '给 B 设置网格时，引擎先把它从名单里摘下来。', 1, 2],
    ['B 回到场上', '重挂完成。只换了一个模型，添加和移除却已经各调用两次。', 2, 2],
    ['采集器开始这一帧', '走到 beginFrame()，旧版清零。新版只填上帧号，保留之前的记录。', 2, 2],
    ['帧末，保存结果', '后面没再换模型。旧版写下两个 0，新版保留了四次调用。', 2, 2],
  ];
  const host = document.createElement('section');
  host.setAttribute('aria-label', '逐步回放 Native 采集器的计数变化');
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `
    <style>
      :host {display:block; margin:1.6em 0; text-align:left; line-height:1.55;
        font-size:16px; color:#233347; --dim:#536478; --line:#d6dee7; --paper:#f6f9fb;
        --old:#a64519; --new:#00695d; --card:white; --button:#15564f; --ink:white}
      @media (prefers-color-scheme:dark) {
        :host {color:#e0e9f3; --dim:#b0bfd0; --line:#465365; --paper:#202933;
          --old:#ffb782; --new:#78decd; --card:#283543; --button:#89ddcf; --ink:#173836}
      }
      .box {padding:clamp(12px,3vw,22px); border:1px solid var(--line); border-radius:12px; background:var(--paper)}
      .row {display:flex; align-items:center; justify-content:space-between; gap:10px}
      .top {font-size:14px; color:var(--dim)}
      .track {height:4px; background:var(--line); margin:12px 0 16px; border-radius:2px}
      .track div {height:100%; background:var(--new); border-radius:2px}
      strong {font-size:18px}
      .note {min-height:3.1em; margin:4px 0 12px; font-size:15px}
      .count {flex:1; background:var(--card); padding:10px 0; border-radius:8px; text-align:center; font-size:14px}
      b {display:block; font-size:24px; font-variant-numeric:tabular-nums}
      .old {color:var(--old)} .new {color:var(--new)}
      .caption {font-size:13px; text-align:center; color:var(--dim); margin:6px 0 16px}
      button {font:inherit; font-size:15px; cursor:pointer; color:inherit; background:var(--card);
        border:1px solid var(--line); padding:9px 16px; border-radius:7px; min-height:44px}
      button:last-child {background:var(--button); color:var(--ink); border-color:transparent}
      button:disabled {opacity:.45; cursor:default}
      button:focus-visible {outline:2px solid var(--new); outline-offset:3px}
      @media (max-width:480px) {.note{min-height:4.65em}}
    </style>
    <div class="box">
      <div class="row top"><span>Native · 慢放一次替换</span><span id="index"></span></div>
      <div class="track"><div id="bar"></div></div>
      <div aria-live="polite" aria-atomic="true">
        <strong id="title"></strong>
        <div class="note" id="note"></div>
        <div class="row">
          <div class="count">旧采集器<b class="old" id="old"></b></div>
          <div class="count">改后采集器<b class="new" id="fixed"></b></div>
        </div>
        <div class="caption">添加次数 / 移除次数，按函数调用计</div>
      </div>
      <div class="row"><button type="button" id="prev">上一步</button>
        <button type="button" id="next"></button></div>
    </div>`;

  const byId = id => root.getElementById(id);
  let index = 0;
  function show(i) {
    index = i;
    const [title, note, adds, removes] = steps[i];
    const counts = adds + ' / ' + removes;
    byId('title').textContent = title;
    byId('note').textContent = note;
    byId('index').textContent = (i + 1) + ' / ' + steps.length;
    byId('bar').style.width = (i + 1) / steps.length * 100 + '%';
    byId('old').textContent = i < 4 ? counts : '0 / 0';
    byId('fixed').textContent = counts;
    byId('prev').disabled = i === 0;
    byId('next').textContent = i === steps.length - 1 ? '从头再看' : '下一步 →';
  }
  byId('prev').onclick = () => show(index - 1);
  byId('next').onclick = () => show((index + 1) % steps.length);
  show(0);
  script.before(host);
})();
