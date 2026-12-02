import { html } from 'htm/preact';
import { DCLogic } from './dc.js';
const KEYS = ['`','1','2','3','4','5','6','7','8','9','0','-','=','⌫',
  '⇥','Q','W','E','R','T','Y','U','I','O','P','[',']','\\',
  '⇪','A','S','D','F','G','H','J','K','L',';',"'",'#','↵',
  '⇧','Z','X','C','V','B','N','M',',','.','/','?','⇧','↑',
  'fn','⌃','⌥','⌘','GoBanana','⌘','←','↓','→'];
class Component extends DCLogic {
  componentDidMount() {
    this._t = setInterval(() => {
      const st = this.state || {};
      if (st.screen !== 'desk' || st.lid !== 'open' || st.won || st.failed) return;
      const left = (st.left == null ? 180 : st.left) - 1;
      if (left <= 0) this.setState({ left: 0, failed: true, win: '' });
      else this.setState({ left });
    }, 1000);
  }
  componentWillUnmount() { clearInterval(this._t); clearTimeout(this._m); clearTimeout(this._o); }
  renderVals() {
    const st = this.state || {};
    const s = st.screen || 'lock';
    const lid = st.lid || 'closed';
    const w = st.win || '';
    const left = st.left == null ? 180 : st.left;

    // puzzle 1: shredded strips
    const order = st.order || [2, 0, 3, 1];
    const sel = st.sel == null ? -1 : st.sel;
    const briefDone = order.join() === '0,1,2,3';
    const strips = order.map((orig, pos) => ({
      off: -orig * 118,
      ring: briefDone ? '#FFD600' : (pos === sel ? '#FFD600' : '#2a2a2a'),
      pick: () => {
        if (briefDone) return;
        if (sel === -1) return this.setState({ sel: pos });
        const o = order.slice(); const t = o[sel]; o[sel] = o[pos]; o[pos] = t;
        this.setState({ order: o, sel: -1 });
      }
    }));

    // puzzle 2: memory
    const syms = ['/', '●', '▲', '■', '◆', '+'];
    const deck = [0, 3, 1, 5, 2, 4, 4, 1, 5, 0, 3, 2];
    const flip = st.flip || [];
    const matched = st.matched || [];
    const trashDone = matched.length === 12;
    const cards = deck.map((sym, i) => {
      const up = flip.indexOf(i) > -1 || matched.indexOf(i) > -1;
      const isM = matched.indexOf(i) > -1;
      return {
        face: up ? syms[sym] : '',
        bg: isM ? '#FFD600' : (up ? '#F4F4F4' : '#1c1c1c'),
        fg: '#0B0B0B',
        pick: () => {
          if (up || flip.length >= 2) return;
          const f = flip.concat([i]);
          if (f.length < 2) return this.setState({ flip: f });
          if (deck[f[0]] === deck[f[1]]) return this.setState({ flip: [], matched: matched.concat(f) });
          this.setState({ flip: f });
          this._m = setTimeout(() => this.setState({ flip: [] }), 700);
        }
      };
    });

    // puzzle 3: rotate tiles
    const rots = st.rots || [1, 0, 3, 2, 1, 3, 0, 2, 1];
    const moodDone = rots.every((r) => r % 4 === 0);
    const tiles = rots.map((r, i) => ({
      x: -(i % 3) * 130, y: -Math.floor(i / 3) * 130, deg: r * 90,
      pick: () => { if (moodDone) return; const n = rots.slice(); n[i] = n[i] + 1; this.setState({ rots: n }); }
    }));

    // door
    const dv = st.dv || [5, 5, 5];
    const dials = dv.map((v, i) => ({
      v,
      up: () => { const n = dv.slice(); n[i] = (v + 1) % 10; this.setState({ dv: n }); },
      down: () => { const n = dv.slice(); n[i] = (v + 9) % 10; this.setState({ dv: n }); }
    }));
    const allDone = briefDone && trashDone && moodDone;

    const mmss = (x) => String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0');
    const gone = 180 - left;
    const clock = (gone >= 180 ? '9:00:00' : '8:' + String(57 + Math.floor(gone / 60)).padStart(2, '0') + ':' + String(gone % 60).padStart(2, '0')) + ' ص';
    const tText = mmss(left);
    const tColor = left <= 60 ? '#FFD600' : '#F4F4F4';
    const tClass = left <= 30 ? 'pulse' : '';
    const ping = left <= 20 ? 'خلاص بيبدون بدونك!!' : left <= 45 ? 'يسألون عن نواف… وش أقول لهم؟' : left <= 90 ? 'دخلوا غرفة الاجتماع' : left <= 150 ? 'العميل وصل الاستقبال' : '';
    const open = (x) => () => this.setState({ win: x, toast: '' });
    const prog = lid === 'closed'
      ? (st.opening ? 1 : Math.min((st.drag || 0) / 260, 1))
      : (st.closing ? 0 : 1 - Math.min((st.cdrag || 0) / 260, 1));
    const openLid = () => { this.setState({ opening: true, dragging: false }); this._o = setTimeout(() => this.setState({ lid: 'open', opening: false, drag: 0 }), 950); };
    const closeLid = () => { this.setState({ closing: true, dragging: false }); this._o = setTimeout(() => this.setState({ lid: 'closed', closing: false, cdrag: 0 }), 950); };
    const objective = !briefDone ? 'افتح BRIEFS: البريف انفرم.'
      : !trashDone ? 'افتح Trash: الفكرة تكسّرت.'
      : !moodDone ? 'افتح MOODBOARD: الصورة ملخبطة.'
      : !st.won ? 'معك ٣ أرقام. افتح STUDIO_B.' : 'لقيت نواف.';
    const titles = { port: 'PORTFOLIO / أعمالنا', brief: 'BRIEFS / مدى_بريف.pdf', trash: 'Trash', mood: 'MOODBOARD / مدى.board', door: 'STUDIO_B / door.lock', end: 'STUDIO_B' };

    return {
      isLock: s === 'lock', isDesk: s === 'desk',
      showLid: lid === 'closed',
      showGrip: lid === 'open' && !st.closing,
      grabbing: !!st.cgrab,
      lidA: -90 * (1 - prog),
      wY: Math.round(250 + 270 * prog * prog),
      wS: 0.5 + 0.18 * prog,
      wT: -(56 - 44 * prog),
      kb: KEYS.map((l, i) => ({ l, span: l === 'GoBanana' ? 6 : 1, cap: i === 41 ? '#FFD600' : 'linear-gradient(#232325,#18181a)', side: i === 41 ? '#b39600' : '#0c0c0d', ink: i === 41 ? '#0B0B0B' : '#8e8e93' })),
      logoPE: lid === 'closed' ? 'auto' : 'none',
      lidTrans: st.dragging ? 'none' : 'transform .9s cubic-bezier(.2,.7,.2,1), opacity .9s ease',
      lidDown: (e) => { this._y0 = e.clientY; this.setState({ drag: 0, dragging: true }); },
      lidMove: (e) => { if (this._y0 == null) return; this.setState({ drag: Math.max(0, this._y0 - e.clientY) }); },
      lidUp: () => { if (this._y0 == null) return; this._y0 = null; if ((st.drag || 0) > 90) openLid(); else this.setState({ drag: 0, dragging: false }); },
      openLid,
      gripDown: (e) => { this._c0 = e.clientY; this.setState({ cdrag: 0, dragging: true, cgrab: true }); },
      gripMove: (e) => { if (this._c0 == null) return; this.setState({ cdrag: Math.max(0, e.clientY - this._c0) }); },
      gripUp: () => { if (this._c0 == null) return; this._c0 = null; if ((st.cdrag || 0) > 70) { this.setState({ cgrab: false }); closeLid(); } else this.setState({ cdrag: 0, dragging: false, cgrab: false }); },
      unlock: () => this.setState({ screen: 'desk', win: 'brief', left: 180 }),
      restart: () => this.setState({ screen: 'lock', win: '', left: 180, failed: false, won: false, toast: '', order: null, sel: null, flip: [], matched: [], rots: null, dv: null }),
      failed: !!st.failed, left,
      clock, clockColor: left <= 60 ? '#FFD600' : '#cfcfcf',
      tText, tColor, tClass, tPct: Math.round(left / 180 * 100),
      hasPing: !!ping && !st.won, ping, urgent: left <= 30 && !st.won && !st.failed,
      slots: [
        { label: 'الإنسايت', digit: briefDone ? '0' : '?', bg: briefDone ? '#FFD600' : '#1c1c1c', fg: briefDone ? '#0B0B0B' : '#9a9a9a' },
        { label: 'الفكرة', digit: trashDone ? '6' : '?', bg: trashDone ? '#FFD600' : '#1c1c1c', fg: trashDone ? '#0B0B0B' : '#9a9a9a' },
        { label: 'اللوك والشعار', digit: moodDone ? '7' : '?', bg: moodDone ? '#FFD600' : '#1c1c1c', fg: moodDone ? '#0B0B0B' : '#9a9a9a' }
      ],
      objective,
      hasToast: !!st.toast, toast: st.toast || '',
      icons: [
        { name: 'BRIEFS', fill: '#3a3a3a', open: open('brief'), done: briefDone },
        { name: 'Trash', fill: '#555555', open: open('trash'), done: trashDone },
        { name: 'MOODBOARD', fill: '#3a3a3a', open: open('mood'), done: moodDone },
        ...(st.won && left >= 60 ? [{ name: 'PORTFOLIO', fill: '#FFD600', open: open('port'), done: false }] : []),
        { name: 'STUDIO_B', fill: allDone ? '#FFD600' : '#222222', open: st.won ? open('end') : (allDone ? open('door') : () => this.setState({ toast: 'الباب مقفل. تحتاج ٣ أرقام.' })), done: !!st.won }
      ],
      hasWin: !!w, winTitle: titles[w] || '',
      closeWin: () => this.setState({ win: '' }),
      wBrief: w === 'brief', wTrash: w === 'trash', wMood: w === 'mood', wDoor: w === 'door', wEnd: w === 'end', wPort: w === 'port',
      early: !!st.won && left >= 60, late: !!st.won && left < 60,
      openPort: open('port'),
      works: [
        { tag: 'هوية بصرية', bg: '#0B0B0B', fg: '#F4F4F4', sl: '#FFD600' },
        { tag: 'تصوير منتجات', bg: '#F4F4F4', fg: '#0B0B0B', sl: '#0B0B0B' },
        { tag: 'حملة سوشال', bg: '#FFD600', fg: '#0B0B0B', sl: '#0B0B0B' },
        { tag: 'مودلز وأزياء', bg: '#1c1c1c', fg: '#F4F4F4', sl: '#FFD600' },
        { tag: 'تجهيز المساحة', bg: '#F4F4F4', fg: '#0B0B0B', sl: '#FFD600' },
        { tag: 'إدارة المحتوى', bg: '#0B0B0B', fg: '#F4F4F4', sl: '#F4F4F4' }
      ],
      strips, briefDone, cards, trashDone, tiles, moodDone, dials,
      tryDoor: () => dv.join('') === '067' ? this.setState({ won: true, win: 'end' }) : this.setState({ toast: 'الباب ما انفتح. رتّب الأرقام زي ما جمعتها.' })
    };
  }
}
Component.prototype.template = function (v) { return html`<div style="width:1280px;height:800px;box-sizing:border-box;background:#0B0B0B;font-family:'IBM Plex Sans Arabic',sans-serif;color:#F4F4F4;display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden;position:relative;perspective:3200px;perspective-origin:50% 45%">
<div style="position:absolute;left:640px;top:0;width:0;height:0;transform-style:preserve-3d">
<div style=${`position:absolute;left:0;top:0;transform-style:preserve-3d;transform:translateY(${v.wY}px) scale(${v.wS}) rotateX(${v.wT}deg);transition:${v.lidTrans}`}>
<div aria-hidden="true" style="position:absolute;left:-640px;top:26px;width:1280px;height:780px;transform-origin:50% 0;transform:rotateX(90deg);background:radial-gradient(ellipse at 50% 50%,rgba(0,0,0,.9),transparent 70%);filter:blur(20px)"></div>
<div aria-hidden="true" style="position:absolute;left:-580px;top:0;width:1160px;height:700px;transform-origin:50% 0;transform:rotateX(90deg);background:linear-gradient(180deg,#2b2b2d,#232325);border-radius:4px 4px 26px 26px;box-shadow:inset 0 0 0 1px #3a3a3c;transform-style:preserve-3d">
<div dir="ltr" style="position:absolute;top:60px;left:110px;width:940px;display:grid;grid-template-columns:repeat(14,minmax(0,1fr));gap:9px;transform-style:preserve-3d">
${(v.kb || []).map((k, i1) => html`<span style=${`grid-column:span ${k.span};height:48px;display:block;position:relative;transform-style:preserve-3d`}><span style=${`position:absolute;inset:0;transform:translateZ(9px);background:${k.cap};border-radius:7px;box-shadow:inset 0 1px 0 #333336;display:flex;align-items:center;justify-content:center;font-family:Inter,sans-serif;font-size:15px;font-weight:600;color:${k.ink}`}>${k.l}</span><span style=${`position:absolute;left:2px;right:2px;bottom:0;height:9px;transform-origin:50% 100%;transform:rotateX(-90deg);background:${k.side};border-radius:0 0 5px 5px;display:block`}></span></span>`)}
</div>
<div style="position:absolute;bottom:50px;left:50%;width:440px;height:230px;margin-left:-220px;background:#28282a;border:1px solid #3a3a3c;border-radius:16px"></div>
</div>
<div aria-hidden="true" style="position:absolute;left:-580px;top:0;width:1160px;height:26px;transform:translateZ(700px);background:linear-gradient(180deg,#3a3a3c,#1b1b1c);border-radius:0 0 14px 14px"><span style="position:absolute;left:50%;top:0;width:150px;height:8px;margin-left:-75px;background:#141414;border-radius:0 0 8px 8px;display:block"></span></div>
<div style=${`position:absolute;left:-560px;top:-694px;width:1120px;height:680px;transform-origin:50% 100%;transform:rotateX(${v.lidA}deg);transform-style:preserve-3d;transition:${v.lidTrans}`}>
<div aria-hidden="true" style="position:absolute;inset:0;transform:rotateX(180deg) translateZ(1px);backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:10px 10px 26px 26px;background:linear-gradient(160deg,#3a3a3d 0%,#28282a 45%,#1e1e20 100%);box-shadow:inset 0 0 0 1px #4a4a4d;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px">
<span dir="ltr" style="display:flex;align-items:center;gap:18px"><span class="lat" style="font-size:110px;font-weight:900;letter-spacing:-.02em;color:#F4F4F4;line-height:1">Go</span><span style="width:26px;height:120px;background:#FFD600;transform:skewX(-23deg);display:inline-block"></span><span class="lat" style="font-size:110px;font-weight:900;letter-spacing:-.02em;color:#F4F4F4;line-height:1">Banana</span></span>
<span class="lat" style="font-size:16px;font-weight:600;letter-spacing:.4em;color:#9a9a9a">CREATIVE AGENCY</span>
</div>
<div aria-hidden="true" style="position:absolute;left:0;top:0;width:1120px;height:16px;transform-origin:50% 0;transform:rotateX(90deg);background:linear-gradient(#4a4a4d,#2a2a2c);border-radius:8px"></div>
<div style="position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden">
<div style="width:1120px;height:680px;background:#1a1a1a;border:1px solid #2e2e2e;border-radius:26px 26px 10px 10px;box-sizing:border-box;padding:16px;position:relative">
${v.showGrip ? html`<div onPointerDown=${v.gripDown} title="اسحب لتحت عشان تسكّره" style="position:absolute;left:300px;right:300px;top:-4px;height:26px;z-index:8;cursor:ns-resize;touch-action:none;user-select:none;display:flex;align-items:center;justify-content:center"><span aria-hidden="true" style="width:110px;height:6px;border-radius:3px;background:#5a5a5e;display:block"></span></div>` : null}
<div style="width:100%;height:100%;background:#050505;border-radius:10px;position:relative;overflow:hidden">

<div style="position:absolute;top:0;left:0;right:0;height:28px;background:#141414;display:flex;align-items:center;justify-content:space-between;padding:0 14px;font-size:12px;color:#cfcfcf;z-index:5">
<span style="display:flex;gap:16px;align-items:center"><span aria-hidden="true" style="width:4px;height:14px;background:#FFD600;transform:skewX(-23deg);display:inline-block"></span><b>Finder</b><span>ملف</span><span>تعديل</span></span>
<span style="display:flex;gap:14px;align-items:center"><span style=${`color:${v.clockColor};font-weight:700`}>${v.clock}</span><span class="mono" dir="ltr">BATT 15%</span></span>
</div>

${v.isLock ? html`
<div style="position:absolute;inset:0;background:radial-gradient(circle at 25% 30%,#1c1c1c,#050505 60%);display:flex;align-items:center;justify-content:center">
<div aria-hidden="true" style="position:absolute;left:120px;top:-60px;width:90px;height:760px;background:#FFD600;transform:skewX(-23deg);opacity:.85"></div>
<div style="width:540px;display:flex;flex-direction:column;gap:14px;align-items:center;text-align:center;position:relative">
<div class="lat" style="font-size:92px;font-weight:900;line-height:1">8:57</div>
<h1 style="margin:0;font-size:34px">هذا اللابتوب ضايع.</h1>
<p style="margin:0;font-size:16px;color:#cfcfcf">إذا لقيته، رجّعه لـ GoBanana. — نواف، الكرييتف دايركتور</p>
<div style="display:flex;flex-direction:column;gap:8px;width:100%;text-align:right">
<div style="background:rgba(30,30,30,.94);border:1px solid #2a2a2a;border-radius:12px;padding:10px 14px;font-size:14px"><b style="color:#FFD600">نواف · ٢:٠٧ ص</b> باقي شي بسيط.</div>
<div style="background:rgba(30,30,30,.94);border:1px solid #2a2a2a;border-radius:12px;padding:10px 14px;font-size:14px"><b style="color:#FFD600">ريم · الحين</b> العميل وصل! الاجتماع بعد ٣ دقايق ونواف مختفي!!</div>
</div>
<p style="margin:0;font-size:15px;color:#FFD600">معك ٣ دقايق بس. حل ٣ ألغاز، اجمع ٣ أرقام، وافتح باب استديو B.</p>
<button type="button" onClick=${v.unlock} style="background:#FFD600;color:#0B0B0B;border:0;border-radius:999px;padding:12px 30px;font-weight:700;font-size:16px">ابدأ</button>
</div>
</div>
` : null}

${v.isDesk ? html`
<div style="position:absolute;inset:28px 0 0 0;background:#0B0B0B">
<div aria-hidden="true" style="position:absolute;left:180px;top:-40px;width:140px;height:760px;background:#FFD600;transform:skewX(-23deg);opacity:.06"></div>
${v.urgent ? html`<div aria-hidden="true" class="slow" style="position:absolute;inset:0;box-shadow:inset 0 0 0 4px #FFD600,inset 0 0 80px rgba(255,214,0,.25);pointer-events:none;z-index:3"></div>` : null}

<div style="position:absolute;top:18px;left:18px;width:240px;background:#121212;border:1px solid #2a2a2a;border-radius:14px;padding:16px;box-sizing:border-box;display:flex;flex-direction:column;gap:12px">
<div style="display:flex;flex-direction:column;gap:6px">
<span style="font-size:13px;color:#9a9a9a">اجتماع العميل يبدأ بعد</span>
<span class=${`mono ${v.tClass}`} dir="ltr" style=${`font-size:54px;font-weight:700;line-height:1;color:${v.tColor};text-align:right`}>${v.tText}</span>
<div style="height:6px;background:#262626;border-radius:3px;overflow:hidden"><div style=${`height:6px;width:${v.tPct}%;background:${v.tColor};transition:width 1s linear`}></div></div>
</div>
${v.hasPing ? html`<div style="background:#1e1e1e;border:1px solid #FFD600;border-radius:8px;padding:8px 10px;font-size:13px;line-height:1.6"><b style="color:#FFD600">ريم:</b> ${v.ping}</div>` : null}
<div style="display:flex;flex-direction:column;gap:6px">
${(v.slots || []).map((p, i2) => html`
<div style=${`display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:8px;background:${p.bg};color:${p.fg};font-size:14px`}><b>${p.label}</b><span class="mono" style="margin-right:auto;font-size:18px;font-weight:700">${p.digit}</span></div>
`)}
</div>
<div style="border-top:1px solid #2a2a2a;padding-top:10px;font-size:13px;line-height:1.7;color:#cfcfcf"><b style="color:#FFD600">التالي:</b> ${v.objective}</div>
${v.hasToast ? html`<div style="background:#F4F4F4;color:#0B0B0B;border-radius:8px;padding:8px 10px;font-size:13px;font-weight:700">${v.toast}</div>` : null}
</div>

<div style="position:absolute;top:18px;right:18px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;width:210px">
${(v.icons || []).map((ic, i3) => html`
<button type="button" class="ic" onClick=${ic.open} style="background:none;border:0;border-radius:10px;padding:10px 4px;color:#F4F4F4;display:flex;flex-direction:column;align-items:center;gap:6px;position:relative">
<svg width="52" height="42" viewBox="0 0 54 44" aria-hidden="true"><path d="M2 8a4 4 0 0 1 4-4h14l5 5h23a4 4 0 0 1 4 4v25a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z" fill=${ic.fill}></path></svg>
<span class="mono" dir="ltr" style="font-size:12px">${ic.name}</span>
${ic.done ? html`<span style="position:absolute;top:4px;left:22px;background:#FFD600;color:#0B0B0B;border-radius:999px;font-size:11px;font-weight:700;padding:0 6px">✓</span>` : null}
</button>
`)}
</div>

${v.hasWin ? html`
<div style="position:absolute;top:18px;left:278px;width:560px;height:600px;background:#141414;border:1px solid #2e2e2e;border-radius:12px;box-shadow:0 30px 60px rgba(0,0,0,.6);display:flex;flex-direction:column;overflow:hidden;z-index:2">
<div style="height:36px;flex-shrink:0;display:flex;align-items:center;justify-content:space-between;padding:0 12px;background:#1c1c1c;border-bottom:1px solid #2a2a2a">
<span class="mono" dir="ltr" style="font-size:13px;color:#cfcfcf">${v.winTitle}</span>
<button type="button" onClick=${v.closeWin} aria-label="إغلاق" style="width:30px;height:30px;background:none;border:0;color:#cfcfcf;font-size:18px">×</button>
</div>
<div style="flex-grow:1;padding:14px 20px;position:relative;display:flex;flex-direction:column;gap:10px;align-items:center">

${v.wBrief ? html`
<h2 style="margin:0;font-size:22px;align-self:stretch">البريف انفرم.</h2>
<p style="margin:0;font-size:14px;color:#9a9a9a;align-self:stretch">اضغط على شريحتين عشان تبدّل مكانهم، لين تركب الصفحة.</p>
<div dir="ltr" style="display:flex;gap:4px">
${(v.strips || []).map((s, i4) => html`
<button type="button" onClick=${s.pick} aria-label="شريحة" style=${`width:118px;height:230px;position:relative;overflow:hidden;border:0;outline:3px solid ${s.ring};outline-offset:-3px;border-radius:4px;background:#F4F4F4`}>
<span style=${`position:absolute;top:0;left:${s.off}px;width:472px;height:230px;display:block;background:#F4F4F4;color:#0B0B0B`}>
<span aria-hidden="true" style="position:absolute;left:30px;top:-20px;width:46px;height:280px;background:#FFD600;transform:skewX(-23deg);display:block"></span>
<span class="mono" style="position:absolute;top:18px;right:22px;font-size:12px;font-weight:700">INSIGHT · مَدى</span>
<span dir="rtl" style="position:absolute;top:58px;right:22px;width:330px;text-align:right;font-family:'IBM Plex Sans Arabic',sans-serif;font-size:34px;font-weight:700;line-height:1.3">الناس تتذكر العطر من اللي حولهم.</span>
<span class="lat" style="position:absolute;bottom:16px;right:22px;font-size:12px;font-weight:800;letter-spacing:.1em">GOBANANA / 01</span>
</span>
</button>
`)}
</div>
${v.briefDone ? html`<div style="background:#FFD600;color:#0B0B0B;border-radius:10px;padding:10px 16px;font-weight:700;display:flex;gap:12px;align-items:center">ركبت الإنسايت. الرقم الأول: <span class="mono" style="font-size:26px">0</span></div>` : null}
` : null}

${v.wTrash ? html`
<h2 style="margin:0;font-size:22px;align-self:stretch">الفكرة انحذفت وتكسّرت.</h2>
<p style="margin:0;font-size:14px;color:#9a9a9a;align-self:stretch">طابق كل قطعتين متشابهتين عشان ترجع الفكرة.</p>
<div dir="ltr" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;width:460px">
${(v.cards || []).map((c, i5) => html`
<button type="button" onClick=${c.pick} aria-label="بطاقة" style=${`height:92px;border-radius:10px;border:1px solid #333;background:${c.bg};color:${c.fg};font-size:34px;font-weight:900;display:flex;align-items:center;justify-content:center`} class="lat">${c.face}</button>
`)}
</div>
${v.trashDone ? html`<div style="background:#FFD600;color:#0B0B0B;border-radius:10px;padding:10px 16px;font-weight:700;display:flex;gap:12px;align-items:center">رجعت الفكرة: نصوّر اللي التفتوا، مو العطر. الرقم الثاني: <span class="mono" style="font-size:26px">6</span></div>` : null}
` : null}

${v.wMood ? html`
<h2 style="margin:0;font-size:22px;align-self:stretch">المودبورد ملخبط.</h2>
<p style="margin:0;font-size:14px;color:#9a9a9a;align-self:stretch">اضغط على أي مربع يلف. عدّلها كلها لين تطلع الصورة.</p>
<div dir="ltr" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:3px;width:390px">
${(v.tiles || []).map((t, i6) => html`
<button type="button" onClick=${t.pick} aria-label="مربع" class="tl" style=${`width:128px;height:128px;position:relative;overflow:hidden;border:0;background:#0B0B0B;transform:rotate(${t.deg}deg)`}>
<span style=${`position:absolute;left:${t.x}px;top:${t.y}px;width:390px;height:390px;display:block;background:radial-gradient(circle at 70% 30%,#2a2a2a,#0B0B0B 60%)`}>
<span aria-hidden="true" style="position:absolute;left:150px;top:-40px;width:80px;height:480px;background:#FFD600;transform:skewX(-23deg);display:block"></span>
<span dir="rtl" style="position:absolute;top:26px;right:24px;font-family:'IBM Plex Sans Arabic',sans-serif;font-size:30px;font-weight:700;color:#F4F4F4">عطر ما ينشاف…</span>
<span dir="rtl" style="position:absolute;bottom:40px;left:24px;font-family:'IBM Plex Sans Arabic',sans-serif;font-size:44px;font-weight:700;color:#F4F4F4">ينحس.</span>
<span class="mono" style="position:absolute;bottom:14px;right:20px;font-size:11px;color:#9a9a9a">MOODBOARD · مَدى</span>
</span>
</button>
`)}
</div>
${v.moodDone ? html`<div style="background:#FFD600;color:#0B0B0B;border-radius:10px;padding:10px 16px;font-weight:700;display:flex;gap:12px;align-items:center">طلع اللوك والشعار. الرقم الثالث: <span class="mono" style="font-size:26px">7</span></div>` : null}
` : null}

${v.wDoor ? html`
<h2 style="margin:0;font-size:22px;align-self:stretch">باب استديو B</h2>
<p style="margin:0;font-size:14px;color:#9a9a9a;align-self:stretch">آخر بطاقة دخول: نواف · ٢:٣١ ص. القفل يبي ٣ أرقام بالترتيب.</p>
<div dir="ltr" style="display:flex;gap:18px;margin-top:20px">
${(v.dials || []).map((d, i7) => html`
<div style="display:flex;flex-direction:column;align-items:center;gap:8px">
<button type="button" onClick=${d.up} aria-label="زيادة" style="width:80px;height:44px;background:#1c1c1c;border:1px solid #333;border-radius:10px;color:#F4F4F4;font-size:18px">▲</button>
<div class="mono" style="width:80px;height:100px;background:#0B0B0B;border:2px solid #FFD600;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:52px;font-weight:700">${d.v}</div>
<button type="button" onClick=${d.down} aria-label="نقص" style="width:80px;height:44px;background:#1c1c1c;border:1px solid #333;border-radius:10px;color:#F4F4F4;font-size:18px">▼</button>
</div>
`)}
</div>
<button type="button" onClick=${v.tryDoor} style="margin-top:18px;background:#FFD600;color:#0B0B0B;border:0;border-radius:999px;padding:12px 34px;font-weight:700;font-size:16px">افتح الباب</button>
` : null}

${v.wPort ? html`
<div style="align-self:stretch;display:flex;justify-content:space-between;align-items:baseline"><h2 style="margin:0;font-size:22px">أعمال GoBanana</h2><span style="font-size:13px;color:#FFD600">مكافأة لأنك خلّصت بدري</span></div>
<div style="align-self:stretch;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px">
${(v.works || []).map((wk, i8) => html`
<div style="background:#1a1a1a;border:1px solid #2a2a2a;border-radius:12px;overflow:hidden;display:flex;flex-direction:column">
<div style=${`height:120px;background:${wk.bg};position:relative;overflow:hidden`}><span aria-hidden="true" style=${`position:absolute;left:30px;top:-10px;width:16px;height:150px;background:${wk.sl};transform:skewX(-23deg);display:block`}></span><span style=${`position:absolute;bottom:10px;right:12px;font-size:12px;font-weight:700;color:${wk.fg}`}>[صورة المشروع]</span></div>
<div style="padding:10px 12px;display:flex;flex-direction:column;gap:2px"><b style="font-size:14px">[اسم المشروع]</b><span style="font-size:12px;color:#9a9a9a">${wk.tag} · [العميل]</span></div>
</div>
`)}
</div>
<a href="#" class="lat" dir="ltr" style="align-self:flex-start;margin-top:auto;background:#FFD600;color:#0B0B0B;text-decoration:none;font-weight:800;padding:11px 24px;border-radius:999px;font-size:14px;letter-spacing:.04em">LET'S CREATE →</a>
` : null}

${v.wEnd ? html`
<div style="position:absolute;inset:0;background:#0B0B0B;padding:24px 28px;display:flex;flex-direction:column;gap:12px;overflow:hidden">
<div aria-hidden="true" style="position:absolute;left:30px;top:-40px;width:50px;height:640px;background:#FFD600;transform:skewX(-23deg)"></div>
<span class="mono" dir="ltr" style="font-size:12px;color:#FFD600;align-self:flex-end">STUDIO_B · DOOR OPEN</span>
<p style="margin:0;font-size:17px;line-height:1.7;max-width:410px">لقيته. نواف كان في استديو B طول الليل يجهّز إطلاقنا. وإنت جهّزت اجتماع العميل بداله:</p>
<div style="background:#F4F4F4;color:#0B0B0B;border-radius:10px;padding:12px 14px;font-size:14px;line-height:1.8;max-width:410px"><b>الإنسايت:</b> الناس تتذكر العطر من اللي حولهم.<br /><b>الفكرة:</b> نصوّر اللي التفتوا، مو العطر.<br /><b>الشعار:</b> عطر ما ينشاف… ينحس.</div>
<h2 class="lat" dir="ltr" style="margin:0;font-size:34px;font-weight:900;line-height:1;text-align:right">IDEAS THAT<br />MOVE PEOPLE.</h2>
<p style="margin:0;font-size:14px;color:#cfcfcf">خلّصتها وباقي <b class="mono" style="color:#FFD600">${v.tText}</b>. GoBanana تنطلق [تاريخ الإطلاق]. كودك: <b class="mono">[الكود]</b></p>
${v.early ? html`<button type="button" onClick=${v.openPort} style="align-self:flex-start;background:#F4F4F4;color:#0B0B0B;border:0;border-radius:10px;padding:10px 14px;font-size:14px;font-weight:700;text-align:right">خلّصت بدري! انفتح لك ملف أعمالنا ←</button>` : null}
${v.late ? html`<div style="display:flex;gap:10px;align-items:center;font-size:13px;color:#cfcfcf">خلّصها وباقي دقيقة أو أكثر عشان ينفتح لك ملف أعمالنا. <button type="button" onClick=${v.restart} style="background:none;border:1px solid #FFD600;color:#FFD600;border-radius:999px;padding:6px 14px;font-size:13px;white-space:nowrap">العب مرة ثانية</button></div>` : null}
<a href="#" class="lat" dir="ltr" style="align-self:flex-start;margin-top:auto;background:#FFD600;color:#0B0B0B;text-decoration:none;font-weight:800;padding:11px 24px;border-radius:999px;font-size:14px;letter-spacing:.04em">LET'S CREATE →</a>
</div>
` : null}

</div>
</div>
` : null}

${v.failed ? html`
<div style="position:absolute;inset:0;background:rgba(5,5,5,.94);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;z-index:4;text-align:center">
<div class="lat" style="font-size:80px;font-weight:900">9:00</div>
<h2 style="margin:0;font-size:30px">فات اجتماع العميل. العميل مشى.</h2>
<button type="button" onClick=${v.restart} style="background:#FFD600;color:#0B0B0B;border:0;border-radius:999px;padding:12px 28px;font-weight:700;font-size:15px">حاول مرة ثانية</button>
</div>
` : null}
</div>
` : null}

</div>
</div>
</div>
</div>
</div>
</div>
${v.showLid ? html`
<div onPointerDown=${v.lidDown} onPointerMove=${v.lidMove} onPointerUp=${v.lidUp} onPointerLeave=${v.lidUp} style="position:absolute;inset:0;z-index:30;cursor:grab;touch-action:none;user-select:none">
<button type="button" onClick=${v.openLid} style="position:absolute;bottom:40px;left:50%;transform:translateX(-50%);background:none;border:0;color:#F4F4F4;display:flex;flex-direction:column;align-items:center;gap:6px;font-size:16px">
<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#FFD600" stroke-width="2.5" aria-hidden="true"><path d="M6 15l6-6 6 6"></path></svg>
<span>اسحب لفوق عشان تفتحه</span>
</button>
</div>
` : null}
${v.grabbing ? html`
<div onPointerMove=${v.gripMove} onPointerUp=${v.gripUp} onPointerLeave=${v.gripUp} style="position:absolute;inset:0;z-index:40;cursor:ns-resize;touch-action:none;user-select:none"></div>
` : null}
</div>`; };
export default Component;