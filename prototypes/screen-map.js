/* screen-map.js — a zoomable, clickable screen map for HTML phone prototypes.
 *
 * ScreenMap.mount({
 *   container: Element,                 // where the map goes (give it a height, e.g. 70vh)
 *   nodes: [{ id, col, row, title, origin?, desc, functionality:[], logic:'', render:()=>html }],
 *   edges: [{ from, to, label, route?:'h'|'v'|'up'|'over', lift?:number, auto?:bool }],
 *   phone: { width:402, height:874 },   // the prototype's screen size in CSS px
 *   phoneClass: '', phoneStyle: '',      // put the thumbnails inside the prototype's CSS context
 *   origins: { figma:'From Figma', new:'New first pass' },  // legend chip labels, optional
 *   originShort: { figma:'Figma', new:'New' },              // chip labels on cards, optional
 *   mountLive: (node, host) => cleanupFn // optional: put the real, interactive prototype into host
 *                                        // (use ScreenMap.fitPhone(el, host) to size it; see below)
 * }) -> { redraw(), setZoom(z), fit(), open(id), close() }
 *
 * Routes: h = side to side (default), v = card bottom → card top, up = card top → card bottom,
 * over = arc above the row (lift = height in px). auto:true draws a dashed green "system" arrow.
 */
(function (g) {
  const STYLE = `
.smap{display:flex;flex-direction:column;gap:10px;height:100%;min-height:0;font-family:inherit}
.smap-bar{display:flex;align-items:center;gap:14px;flex-wrap:wrap;font-size:13px;color:#6f6a6a}
.smap-legend{display:flex;gap:16px;flex-wrap:wrap;align-items:center}
.smap-legend span{display:inline-flex;align-items:center;gap:8px}
.smap-chip{display:inline-flex;align-items:center;font-size:11px;font-weight:500;padding:2px 8px;border-radius:999px;background:rgba(0,0,0,.06);color:#6f6a6a;white-space:nowrap}
.smap-chip.figma{background:#e3e9f0;color:#3a4f66}.smap-chip.new{background:#f1e6d6;color:#7a5622}
.smap-zoom{margin-left:auto;display:flex;align-items:center;gap:4px;background:rgba(0,0,0,.05);border-radius:999px;padding:3px}
.smap-zoom button{font:inherit;font-size:14px;border:0;background:none;color:#282828;min-width:32px;height:30px;border-radius:999px;cursor:pointer;padding:0 10px}
.smap-zoom button:hover{background:#fff}
.smap-zoom output{min-width:46px;text-align:center;font-variant-numeric:tabular-nums;color:#282828}
.smap-vp{position:relative;flex:1;min-height:0;overflow:auto;background:#fff;border:1px solid rgba(0,0,0,.09);border-radius:16px;overscroll-behavior:contain}
.smap-sizer{position:relative}
.smap-canvas{position:absolute;left:0;top:0;transform-origin:0 0;display:grid;align-items:start;width:max-content}
.smap-node{background:#faf9f8;border:1px solid rgba(0,0,0,.09);border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:8px;position:relative;z-index:2}
.smap-node .fh{display:flex;align-items:baseline;justify-content:space-between;gap:8px}
.smap-node h4{margin:0;font-size:15px;font-weight:500;letter-spacing:-.01em;color:#282828}
.smap-phone{position:relative;align-self:center;margin:4px 0 6px;border-radius:22px;overflow:hidden;cursor:zoom-in;
  box-shadow:0 0 0 4px #1e1e1e,0 6px 16px rgba(0,0,0,.15);flex-shrink:0;transition:transform .15s,box-shadow .15s;border:0;padding:0;background:none;display:block}
.smap-phone:hover,.smap-phone:focus-visible{transform:translateY(-2px);box-shadow:0 0 0 4px #1e1e1e,0 0 0 7px rgba(1,122,254,.45),0 10px 22px rgba(0,0,0,.18);outline:none}
.smap-phone .smap-hint{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);z-index:5;font-size:11px;font-weight:500;color:#fff;background:rgba(20,20,20,.78);padding:4px 9px;border-radius:999px;white-space:nowrap;opacity:0;transition:opacity .15s;pointer-events:none}
.smap-phone:hover .smap-hint,.smap-phone:focus-visible .smap-hint{opacity:1}
.smap-screen{position:absolute;left:0;top:0;transform-origin:0 0;pointer-events:none}
.smap-node p{margin:0;font-size:13px;line-height:19px;color:#282828}
.smap-k{font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:#6f6a6a;font-weight:500;margin-top:4px}
.smap-node ul,.smap-lb-notes ul{margin:0;padding-left:16px;font-size:13px;line-height:19px;color:#6f6a6a}
.smap-node pre,.smap-lb-notes pre{margin:0;font-family:ui-monospace,'SF Mono',Menlo,monospace;font-size:11.5px;line-height:17px;background:#efedeb;border-radius:8px;padding:8px 10px;white-space:pre-wrap;color:#3a3a3a}
.smap-edges{position:absolute;left:0;top:0;pointer-events:none;z-index:1;overflow:visible}
.smap-label{position:absolute;z-index:3;transform:translate(-50%,-50%);font-size:11.5px;line-height:15px;padding:3px 9px;border-radius:999px;background:#fff;
  border:1px solid rgba(0,0,0,.14);white-space:nowrap;color:#282828;box-shadow:0 1px 2px rgba(0,0,0,.05)}
.smap-label.auto{background:#e8f4ed;border-color:#a9d4ba;color:#14532d}
.smap-lb{position:fixed;inset:0;z-index:1000;background:rgba(24,22,22,.62);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:24px}
.smap-lb-panel{position:relative;display:grid;grid-template-columns:auto 360px;max-width:100%;max-height:100%;border-radius:24px;overflow:hidden;background:#f7f6f4;box-shadow:0 30px 80px rgba(0,0,0,.35)}
.smap-lb-stage{display:flex;align-items:center;justify-content:center;padding:32px 40px;background:#e4e1de;min-width:0;min-height:0}
.smap-lb-notes{display:flex;flex-direction:column;gap:12px;overflow:auto;min-height:0;padding:28px 28px 24px;border-left:1px solid rgba(0,0,0,.07)}
.smap-lb-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}
.smap-lb-notes h3{margin:0;font-size:24px;line-height:30px;font-weight:500;letter-spacing:-.02em;color:#282828}
.smap-lb-notes p{margin:0;font-size:15px;line-height:22px;color:#282828}
.smap-lb-nav{display:flex;gap:6px}
.smap-lb-nav button,.smap-lb-x{font:inherit;font-size:13px;font-weight:500;border:0;border-radius:999px;height:34px;padding:0 14px;background:rgba(0,0,0,.07);color:#282828;cursor:pointer}
.smap-lb-nav button:hover,.smap-lb-x:hover{background:rgba(0,0,0,.12)}
.smap-lb-x{width:34px;padding:0;font-size:18px;line-height:34px}
.smap-lb-meta{display:flex;align-items:center;gap:8px;color:#6f6a6a;font-size:12px}
.smap-lb-note{font-size:12px;line-height:18px;color:#6f6a6a;margin-top:auto;padding-top:12px;border-top:1px solid rgba(0,0,0,.07)}
.smap-fit{position:relative;flex-shrink:0}
@media (max-width:820px){.smap-lb{padding:12px}.smap-lb-panel{grid-template-columns:minmax(0,1fr);overflow:auto}.smap-lb-notes{border-left:0;border-top:1px solid rgba(0,0,0,.07)}}
@media (prefers-reduced-motion:reduce){.smap-phone{transition:none}}`;

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function mount(cfg) {
    const o = Object.assign({ phone: { width: 402, height: 874 }, thumb: 0.3408, colW: 260, colGap: 112, rowGap: 56, padTop: 150, padX: 48,
      origins: { figma: 'From Figma', new: 'New first pass' }, phoneClass: '', phoneStyle: '' }, cfg);
    if (!document.getElementById('smap-css')) { const st = document.createElement('style'); st.id = 'smap-css'; st.textContent = STYLE; document.head.appendChild(st); }
    const ids = new Set(o.nodes.map(n => n.id));
    o.edges.forEach(e => { if (!ids.has(e.from) || !ids.has(e.to)) console.warn('[screen-map] edge points at a missing screen:', e); });
    o.nodes.forEach(n => {
      const inn = o.edges.some(e => e.to === n.id), out = o.edges.some(e => e.from === n.id);
      if (!inn && !out) console.warn('[screen-map] screen has no way in or out:', n.id);
    });
    const cols = Math.max(...o.nodes.map(n => n.col)) + 1;
    const tw = Math.round(o.phone.width * o.thumb), th = Math.round(o.phone.height * o.thumb);
    const root = o.container;
    root.innerHTML = `<div class="smap">
      <div class="smap-bar">
        <div class="smap-legend">
          <span><svg width="34" height="8" aria-hidden="true"><path d="M1 4H30" stroke="#282828" stroke-width="1.5"/><path d="M27 1l4 3-4 3" stroke="#282828" stroke-width="1.5" fill="none"/></svg>Person taps</span>
          <span><svg width="34" height="8" aria-hidden="true"><path d="M1 4H30" stroke="#15803d" stroke-width="1.5" stroke-dasharray="4 3"/><path d="M27 1l4 3-4 3" stroke="#15803d" stroke-width="1.5" fill="none"/></svg>System triggers it</span>
          ${Object.entries(o.origins).map(([k, v]) => `<span class="smap-chip ${esc(k)}">${esc(v)}</span>`).join('')}
          <span>Click a screen to open it full size and use it.</span>
        </div>
        <div class="smap-zoom" role="group" aria-label="Zoom">
          <button data-z="-" aria-label="Zoom out">−</button><output>100%</output><button data-z="+" aria-label="Zoom in">+</button><button data-z="fit">Fit</button><button data-z="1">100%</button>
        </div>
      </div>
      <div class="smap-vp" tabindex="0" aria-label="Screen map"><div class="smap-sizer"><div class="smap-canvas"></div></div></div>
    </div>`;
    const vp = root.querySelector('.smap-vp'), sizer = root.querySelector('.smap-sizer'), cv = root.querySelector('.smap-canvas'), out = root.querySelector('.smap-zoom output');
    cv.style.cssText += `grid-template-columns:repeat(${cols},${o.colW}px);column-gap:${o.colGap}px;row-gap:${o.rowGap}px;padding:${o.padTop}px ${o.padX}px 56px`;
    cv.innerHTML = o.nodes.map(n => `<article class="smap-node" data-n="${esc(n.id)}" style="grid-column:${n.col + 1};grid-row:${n.row + 1}">
        <div class="fh"><h4>${esc(n.title)}</h4>${n.origin ? `<span class="smap-chip ${esc(n.origin)}">${esc((o.originShort || {})[n.origin] || o.origins[n.origin] || n.origin)}</span>` : ''}</div>
        <div class="smap-phone" role="button" tabindex="0" data-open="${esc(n.id)}" style="width:${tw}px;height:${th}px" aria-label="Open ${esc(n.title)} full size">
          <div class="smap-screen ${esc(o.phoneClass)}" style="width:${o.phone.width}px;height:${o.phone.height}px;transform:scale(${o.thumb});${esc(o.phoneStyle)}">${n.render ? n.render() : ''}</div>
          <span class="smap-hint">Open and use</span></div>
        <p>${esc(n.desc || '')}</p>
        ${n.functionality && n.functionality.length ? `<div class="smap-k">Functionality</div><ul>${n.functionality.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        ${n.logic ? `<div class="smap-k">Logic</div><pre>${esc(n.logic)}</pre>` : ''}
      </article>`).join('') + '<svg class="smap-edges"></svg>';
    const svg = cv.querySelector('.smap-edges');
    let z = 1;

    function setZoom(nz) {
      z = Math.min(2, Math.max(0.25, Math.round(nz * 100) / 100));
      cv.style.transform = `scale(${z})`;
      sizer.style.width = cv.offsetWidth * z + 'px'; sizer.style.height = cv.offsetHeight * z + 'px';
      out.value = Math.round(z * 100) + '%';
    }
    function fit() { if (!cv.offsetWidth) return; setZoom(Math.min(1, (vp.clientWidth - 8) / cv.offsetWidth, (vp.clientHeight - 8) / cv.offsetHeight)); }

    function redraw() {
      if (!cv.offsetWidth) return;
      cv.querySelectorAll('.smap-label').forEach(e => e.remove());
      const W = cv.offsetWidth, H = cv.offsetHeight;
      svg.setAttribute('width', W); svg.setAttribute('height', H);
      const box = id => { const n = cv.querySelector(`[data-n="${CSS.escape(id)}"]`), p = n.querySelector('.smap-phone');
        return { l: n.offsetLeft, r: n.offsetLeft + n.offsetWidth, t: n.offsetTop, b: n.offsetTop + n.offsetHeight, cx: n.offsetLeft + n.offsetWidth / 2, py: n.offsetTop + p.offsetTop + p.offsetHeight / 2 }; };
      const outN = {}, inN = {}, oi = {}, ii = {};
      o.edges.forEach(e => { if ((e.route || 'h') === 'h') { outN[e.from] = (outN[e.from] || 0) + 1; inN[e.to] = (inN[e.to] || 0) + 1; } });
      let paths = '';
      o.edges.forEach(e => {
        if (!ids.has(e.from) || !ids.has(e.to)) return;
        const A = box(e.from), B = box(e.to), route = e.route || 'h'; let d;
        if (route === 'over') { const top = Math.min(A.t, B.t) - (e.lift || 40); d = `M${A.cx},${A.t} C${A.cx},${top} ${B.cx},${top} ${B.cx},${B.t - 6}`; }
        else if (route === 'v') d = `M${A.cx},${A.b} C${A.cx},${A.b + 28} ${B.cx},${B.t - 28} ${B.cx},${B.t - 6}`;
        else if (route === 'up') d = `M${A.cx},${A.t} C${A.cx},${A.t - 28} ${B.cx},${B.b + 28} ${B.cx},${B.b + 6}`;
        else {
          const fwd = B.l > A.r - 1; oi[e.from] = (oi[e.from] || 0) + 1; ii[e.to] = (ii[e.to] || 0) + 1;
          const so = ((oi[e.from] - 1) - (outN[e.from] - 1) / 2) * 34, si = ((ii[e.to] - 1) - (inN[e.to] - 1) / 2) * 34;
          const sx = fwd ? A.r : A.l, sy = A.py + so, dx = fwd ? B.l : B.r, dy = B.py + si, k = Math.max(40, Math.abs(dx - sx) * .5) * (fwd ? 1 : -1);
          d = `M${sx},${sy} C${sx + k},${sy} ${dx - k},${dy} ${dx + (fwd ? -6 : 6)},${dy}`;
        }
        const col = e.auto ? '#15803d' : '#282828';
        paths += `<path d="${d}" fill="none" stroke="${col}" stroke-width="1.5" ${e.auto ? 'stroke-dasharray="5 4"' : ''} marker-end="url(#smap-a${e.auto ? 'g' : 'k'})" data-l="${esc(e.label || '')}" data-auto="${e.auto ? 1 : 0}"/>`;
      });
      const mk = (id, c) => `<marker id="${id}" viewBox="0 0 10 10" refX="4" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L8,5 L0,9" fill="none" stroke="${c}" stroke-width="1.6"/></marker>`;
      svg.innerHTML = `<defs>${mk('smap-ak', '#282828')}${mk('smap-ag', '#15803d')}</defs>${paths}`;
      svg.querySelectorAll('path[data-l]').forEach(p => {
        if (!p.dataset.l) return; const pt = p.getPointAtLength(p.getTotalLength() / 2);
        const el = document.createElement('span'); el.className = 'smap-label' + (p.dataset.auto === '1' ? ' auto' : ''); el.textContent = p.dataset.l;
        el.style.left = pt.x + 'px'; el.style.top = pt.y + 'px'; cv.appendChild(el);
      });
      setZoom(z);
    }

    root.querySelector('.smap-zoom').addEventListener('click', ev => {
      const b = ev.target.closest('[data-z]'); if (!b) return; const v = b.dataset.z;
      if (v === '+') setZoom(z * 1.2); else if (v === '-') setZoom(z / 1.2); else if (v === 'fit') fit(); else setZoom(1);
    });
    vp.addEventListener('wheel', ev => {
      if (!(ev.ctrlKey || ev.metaKey)) return; ev.preventDefault();
      const r = vp.getBoundingClientRect(), mx = ev.clientX - r.left + vp.scrollLeft, my = ev.clientY - r.top + vp.scrollTop, before = z;
      setZoom(z * Math.exp(-ev.deltaY * 0.0025));
      const f = z / before; vp.scrollLeft = mx * f - (ev.clientX - r.left); vp.scrollTop = my * f - (ev.clientY - r.top);
    }, { passive: false });
    if ('ResizeObserver' in window) new ResizeObserver(() => redraw()).observe(cv);

    /* full-size, interactive view */
    let lb = null, cleanup = null, curIdx = -1;
    function open(id) {
      const i = o.nodes.findIndex(n => n.id === id); if (i < 0) return; close(true); curIdx = i; const n = o.nodes[i];
      lb = document.createElement('div'); lb.className = 'smap-lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', n.title);
      lb.innerHTML = `<div class="smap-lb-panel"><div class="smap-lb-stage"></div><div class="smap-lb-notes">
        <div class="smap-lb-top"><div class="smap-lb-nav"><button data-lb="prev" aria-label="Previous screen">‹ Prev</button><button data-lb="next" aria-label="Next screen">Next ›</button></div>
          <button class="smap-lb-x" data-lb="close" aria-label="Back to map">×</button></div>
        <div class="smap-lb-meta"><span>${i + 1} of ${o.nodes.length}</span>${n.origin ? `<span class="smap-chip ${esc(n.origin)}">${esc(o.origins[n.origin] || n.origin)}</span>` : ''}</div>
        <h3>${esc(n.title)}</h3>
        <p>${esc(n.desc || '')}</p>
        ${n.functionality && n.functionality.length ? `<div class="smap-k">Functionality</div><ul>${n.functionality.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        ${n.logic ? `<div class="smap-k">Logic</div><pre>${esc(n.logic)}</pre>` : ''}
        <div class="smap-lb-note">${o.mountLive ? 'This is the live prototype, started on this screen. Tap through it as usual; Prev and Next restart it on another screen.' : 'A static view of this screen.'} Esc or a click outside returns to the map.</div>
      </div></div>`;
      document.body.appendChild(lb);
      const stage = lb.querySelector('.smap-lb-stage');
      if (o.mountLive) cleanup = o.mountLive(n, stage) || null;
      else {
        const el = document.createElement('div');
        el.innerHTML = `<div style="width:${o.phone.width}px;height:${o.phone.height}px;position:relative;border-radius:48px;overflow:hidden;box-shadow:0 0 0 10px #1e1e1e" class="${esc(o.phoneClass)}"><div style="position:absolute;inset:0;${esc(o.phoneStyle)}">${n.render ? n.render() : ''}</div></div>`;
        cleanup = fitPhone(el, stage, { width: o.phone.width, height: o.phone.height });
      }
      lb.addEventListener('click', ev => {
        const b = ev.target.closest('[data-lb]');
        if (b) { const a = b.dataset.lb; if (a === 'close') close(); if (a === 'prev') open(o.nodes[(curIdx - 1 + o.nodes.length) % o.nodes.length].id); if (a === 'next') open(o.nodes[(curIdx + 1) % o.nodes.length].id); return; }
        if (ev.target === lb) close();
      });
      lb.querySelector('.smap-lb-x').focus();
    }
    function close(silent) {
      if (!lb) return; if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } } cleanup = null;
      lb.remove(); lb = null;
      if (!silent) { const p = cv.querySelector(`[data-open="${CSS.escape(o.nodes[curIdx].id)}"]`); if (p) p.focus(); }
    }
    document.addEventListener('keydown', ev => {
      if (!lb) return;
      if (ev.key === 'Escape') { ev.preventDefault(); close(); }
      if ((ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') && !/INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) {
        ev.preventDefault(); const step = ev.key === 'ArrowRight' ? 1 : -1; open(o.nodes[(curIdx + step + o.nodes.length) % o.nodes.length].id);
      }
    });
    cv.addEventListener('click', ev => { const p = ev.target.closest('[data-open]'); if (p) open(p.dataset.open); });
    cv.addEventListener('keydown', ev => { const p = ev.target.closest('[data-open]'); if (p && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); open(p.dataset.open); } });

    requestAnimationFrame(redraw);
    return { redraw, setZoom, fit, open, close };
  }
  /* Scale a phone element to fit the full-size view without it spilling into the notes.
     el: the phone (or its wrapper) at its natural size; host: the stage element. Returns a restore function:
     call it, then move el back where it lives. ring = room for the phone's bezel shadow. */
  function fitPhone(el, host, opt) {
    const p = Object.assign({ width: 402, height: 874, ring: 12, notesWidth: 360 }, opt);
    const W = p.width + p.ring * 2, H = p.height + p.ring * 2, prev = el.getAttribute('style');
    const sizer = document.createElement('div'); sizer.className = 'smap-fit';
    const place = () => {
      const narrow = window.innerWidth <= 820;
      const availH = window.innerHeight - 48 - 64, availW = window.innerWidth - 48 - 80 - (narrow ? 0 : p.notesWidth);
      const sc = Math.max(0.3, Math.min(1, availH / H, availW / W));
      sizer.style.width = W * sc + 'px'; sizer.style.height = H * sc + 'px';
      el.style.cssText = `position:absolute;left:0;top:0;margin:0;width:${W}px;height:${H}px;padding:${p.ring}px;box-sizing:border-box;transform:scale(${sc});transform-origin:0 0`;
    };
    host.appendChild(sizer); sizer.appendChild(el); place();
    window.addEventListener('resize', place);
    return () => { window.removeEventListener('resize', place); if (prev == null) el.removeAttribute('style'); else el.setAttribute('style', prev); sizer.remove(); };
  }
  g.ScreenMap = { mount, fitPhone };
})(window);
