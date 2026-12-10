'use strict';
/* ===========================================
   SCENES
   One hook per scene: HOOK[id](step, previousStepOr-1).
   Everything is derived from the step number, so going backwards just works.
   =========================================== */
const MACH = ['#93A4FF', '#C9D3FF', '#FFFFFF'], WARM = ['#FF8A3D', '#FFB877', '#FFE2C4'], LOVE = ['#FF9EB5', '#FFD166', '#FFF3C4'],
    FEST = ['#FF8A3D', '#FF9EB5', '#FFD166', '#7BE0A0', '#93A4FF'], RED = ['#FF4D5E', '#FF8A8A', '#93A4FF'];
const BG_CALM = [[.16, .2, .55], [.6, .25, .08], .5];
const dust = (a = .16, cols = MACH) => Orb.to({ mode: 'ambient', a, cols, kick: 26 });

/* ---------- 1 · title ---------- */
HOOK['s-title'] = () => { BG.to(...BG_CALM); Orb.to({ mode: 'sphere', x: 1540, y: 410, r: 232, spin: .22, spark: true }); };

/* ---------- 2 · prologue: vibe coding as imagined, and half an hour later ---------- */
(() => {
    const TALK = [['a', 'Refactoring ingestion into an event-sourced pipeline.'], ['b', 'Agreed. Sharding the vector index; adding a CRDT merge.'], ['u', 'wait, what is a CRDT?'], ['a', 'Swapped the ORM for raw SQL. p95 latency −41%.'],
        ['b', 'Rebased onto your branch. Auth now on OIDC + PKCE.'], ['a', 'Memoized the DAG scheduler. Idempotency keys in.'], ['u', 'um… which files?'], ['b', 'Approved. Merging 214 files.'],
        ['a', 'All tests green. Shipping v47.'], ['b', 'Canary healthy. Rolling out to 100%.'], ['u', 'is this still my app?'], ['a', 'Next: migrating state to a write-ahead log.']];
    const chat = $('#chat'), think = $('#think');
    const say = (who, txt) => {
        if (who === 'u') { think.innerHTML = `<p>${txt}</p>`; return; }
        chat.insertAdjacentHTML('beforeend', `<div class="msg ${who}">${txt}</div>`); while (chat.children.length > 2) chat.firstChild.remove();
    };
    HOOK['s-prologue'] = s => {
        chat.innerHTML = ''; think.innerHTML = '';
        if (s === 0) { BG.to([.08, .36, .3], [.14, .2, .5], .5); dust(.2); }   /* imagined: I give the orders, the AI obeys */
        else {           /* after half an hour: it all works; the agents talk to each other, far over my head */
            BG.to([.1, .16, .5], [.05, .3, .34], .7); dust(.3, MACH);
            const fmt = v => v.toLocaleString('en-US');
            count($('#st1'), 128, 2481, 9000, v => '✓ ' + fmt(v) + ' tests passed');
            count($('#st2'), 1, 47, 9000, v => '✓ deployed v' + v);
            count($('#st4'), 212, 18402, 9000, v => '+' + fmt(v) + ' lines');
            let k = 0; const step = () => { const m = TALK[k % TALK.length]; say(m[0], m[1]); k++; };
            step(); step(); T.every(1500, step);
        }
    };
})();

/* ---------- 3 · three questions ---------- */
HOOK['s-agenda'] = s => { BG.to(...BG_CALM); Orb.to({ mode: 'shape', shape: ['book', 'chart', 'pencil'][s], x: 1640, y: 540, r: 215, cols: s === 2 ? WARM : MACH }); };

/* ---------- 4 · learn ---------- */
(() => {
    /* lanes of messages */
    const R = rng(8);
    $$('.lane').forEach(l => { let h = ''; for (let i = 0; i < 6; i++) h += `<i style="width:${44 + R() * 70 | 0}px;--k:${(i / 6 + R() * .08).toFixed(3)}"></i>`; l.innerHTML = h; });

    /* the island of knowns */
    const cv = $('#cv-map'), c = cv.getContext('2d'), CX = 860, CY = 450, nodes = [], qs = [], Rm = rng(4);
    for (let tries = 0; nodes.length < 96 && tries < 9000; tries++) {
        const a = Rm() * 6.283, r = Math.sqrt(Rm()) * 330, x = CX + Math.cos(a) * r * 1.25, y = CY + Math.sin(a) * r * .86;
        if (nodes.every(n => Math.hypot(n.x - x, n.y - y) > 40)) nodes.push({ x, y, d: Math.hypot((x - CX) / 1.25, (y - CY) / .86) });
    }
    nodes.sort((a, b) => a.d - b.d);
    nodes.forEach((n, i) => { n.e = nodes.slice(0, i).map((m, j) => [Math.hypot(m.x - n.x, m.y - n.y), j]).sort((a, b) => a[0] - b[0]).slice(0, 2).map(e => e[1]); });
    for (let tries = 0; qs.length < 90 && tries < 9000; tries++) {
        const x = 60 + Rm() * 1800, y = 110 + Rm() * 650, d = Math.hypot((x - CX) / 1.25, (y - CY) / .86);
        if (d > 80 && qs.every(q => Math.hypot(q.x - x, q.y - y) > 62)) qs.push({ x, y, d, k: Rm() });
    }
    function drawMap(t0) {
        return t => {
            const p = ease(clamp((t - t0 - .6) / 6.5)), rad = 46 + 320 * p, n = Math.round(4 + p * (nodes.length - 4));
            c.clearRect(0, 0, 1920, 1080);
            c.save(); c.translate(CX, CY); c.scale(1.25, .86);
            const g = c.createRadialGradient(0, 0, 0, 0, 0, rad + 90); g.addColorStop(0, 'rgba(255,170,100,.2)'); g.addColorStop(.75, 'rgba(255,138,61,.07)'); g.addColorStop(1, 'rgba(255,138,61,0)');
            c.fillStyle = g; c.beginPath(); c.arc(0, 0, rad + 90, 0, 6.283); c.fill();
            c.setLineDash([5, 12]); c.lineWidth = 1.6; c.strokeStyle = 'rgba(255,138,61,.6)'; c.beginPath(); c.arc(0, 0, rad + 26, t * .05, t * .05 + 6.283); c.stroke();
            c.restore(); c.setLineDash([]);
            c.lineWidth = 1.4;
            for (let i = 1; i < n; i++) for (const j of nodes[i].e) { c.strokeStyle = `rgba(255,214,180,${i > n - 10 ? .65 : .26})`; c.beginPath(); c.moveTo(nodes[i].x, nodes[i].y); c.lineTo(nodes[j].x, nodes[j].y); c.stroke(); }
            for (let i = 0; i < n; i++) {
                const fresh = i > n - 10 && p < 1, tw = .6 + .4 * Math.sin(t * 2 + i);
                c.fillStyle = fresh ? '#FF8A3D' : `rgba(255,236,220,${.55 + .35 * tw})`; c.beginPath(); c.arc(nodes[i].x, nodes[i].y, fresh ? 7 : 4.2, 0, 6.283); c.fill();
            }
            c.textAlign = 'center'; c.textBaseline = 'middle';
            for (const q of qs) {
                const edge = q.d - rad;   /* just beyond the frontier = questions you can now actually ask */
                if (edge < 10) continue;
                const near = edge < 110, a = near ? .95 : .13 + .06 * Math.sin(t * 1.3 + q.k * 20);
                c.font = `${near ? 700 : 400} ${near ? 40 : 28}px "Atkinson Hyperlegible Mono", monospace`;
                c.fillStyle = near ? `rgba(255,138,61,${a})` : `rgba(201,211,255,${a})`;
                c.fillText('?', q.x, q.y + Math.sin(t * .8 + q.k * 30) * 5);
            }
        };
    }
    const G = { 2: [88, 14], 3: [96, 12], 4: [74, 62], 5: [74, 62], 6: [80, 76], 7: [86, 86], 8: [94, 95] };
    let gF = 0, gA = 0;
    HOOK['s-learn'] = s => {
        BG.to(...(s === 1 ? [[.5, .22, .08], [.1, .12, .4], .42] : BG_CALM));
        if (s === 0) Orb.to({ mode: 'shape', shape: 'book', x: 1530, y: 470, r: 240 });
        else if (s === 1) { dust(.08); T.frame(drawMap(performance.now() / 1000)); }
        else if (s === 5) Orb.to({ mode: 'sphere', el: '.orb-slot', r: 66, spin: .5 });
        else if (s === 6) Orb.to({ mode: 'shape', shape: 'q', x: 990, y: 352, r: 140 });
        else if (s === 8) Orb.to({ mode: 'sphere', x: 330, y: 172, r: 48, spin: .4, a: .8 });
        else Orb.to({ mode: 'sphere', x: s === 7 ? 1205 : 1000, y: 410, r: s === 7 ? 120 : 138, spin: s === 7 ? .1 : s === 4 ? .12 : .6, a: s === 4 ? .5 : 1 });
        const g = G[s];
        if (g) {
            const el = $('#gauges'); el.style.setProperty('--f', g[0]); el.style.setProperty('--a', g[1]); el.classList.toggle('gap', g[0] - g[1] > 30);
            count($('#gF'), gF, g[0], 1500); count($('#gA'), gA, g[1], 1500); gF = g[0]; gA = g[1];
        } else { gF = gA = 0; const el = $('#gauges'); el.style.setProperty('--f', 0); el.style.setProperty('--a', 0); el.classList.remove('gap'); }
    };
})();

/* ---------- 5 · work ---------- */
(() => {
    /* flattery */
    const P = [['Brilliant!', 1090, 112, 64, -6, 'gold'], ['Great question!', 1280, 660, 54, 4, 'pink'], ['Genius!', 1540, 190, 72, 8, 'gold'], ['What a fantastic insight!', 760, 690, 46, -3, 'pink'],
        ['Perfect!', 1610, 570, 60, -8, 'gold'], ['Love it!', 900, 250, 50, 6, 'pink'], ['So smart!', 120, 690, 56, 5, 'gold'], ['10 / 10', 1660, 372, 54, 10, 'pink'],
        ['Bold move!', 470, 640, 48, -7, 'gold'], ['Exactly right!', 1420, 96, 44, -4, 'pink'], ['Publish it!', 1500, 720, 50, -5, 'gold']];
    $('#praise').innerHTML = P.map((p, i) => `<span style="left:${p[1]}px;top:${p[2]}px;font-size:${p[3]}px;--r:${p[4]}deg;--c:${COL[p[5]]};--d:${(2.1 + i * .14).toFixed(2)}s">${p[0]}</span>`).join('');
    const Q = 'My plan: skip the control group.';

    /* the anticipation experiment */
    const X = x => 70 + x * 990, Y = y => 540 - y * 500, guess = x => .12 + .74 * Math.pow(x, .62), honest = x => .14 + .36 * (1 - Math.exp(-3.2 * x));
    const path = f => { let d = ''; for (let i = 0; i <= 40; i++) { const x = i / 40; d += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(f(x)).toFixed(1); } return d; };
    const R = rng(31), pts = [];
    for (let i = 0; i < 38; i++) { const x = clamp((i + .5) / 38 + (R() - .5) * .02, .01, .99), n = R() - .5; pts.push({ x, h: honest(x) + n * .1, g: guess(x) + n * .022 }); }
    $('#cGuess').setAttribute('d', path(guess)); $('#cGuess').setAttribute('pathLength', 1);
    $('#cFit').setAttribute('d', path(honest)); $('#cFit').setAttribute('pathLength', 1);
    let gp = path(guess); for (let i = 40; i >= 0; i--) { const x = i / 40; gp += 'L' + X(x).toFixed(1) + ' ' + Y(honest(x)).toFixed(1); }
    $('#cGap').setAttribute('d', gp + 'Z');
    $('#cPts').innerHTML = pts.map(() => '<circle r="8"/>').join('');
    const dots = $$('#cPts circle'); let pp = 0;
    const place = v => { pp = v; dots.forEach((d, i) => { d.setAttribute('cx', X(pts[i].x)); d.setAttribute('cy', Y(lerp(pts[i].h, pts[i].g, clamp(v * 1.25 - (i % 5) * .05)))); }); };
    const slide = (to, delay, ms) => { const from = pp; T.after(delay, () => { const t0 = performance.now(); T.frame(() => place(lerp(from, to, ease(clamp((performance.now() - t0) / ms))))); }); };
    place(0);

    HOOK['s-work'] = (s, prev) => {
        BG.to(...(s === 1 ? [[.6, .42, .1], [.6, .16, .3], .8] : s === 4 ? [[.55, .3, .08], [.5, .12, .22], .6] : BG_CALM));
        const q = $('#sycQ');
        if (s === 0) Orb.to({ mode: 'shape', shape: 'chart', x: 1530, y: 470, r: 240 });
        else if (s === 1) {
            Orb.to({ mode: 'sphere', x: 1470, y: 440, r: 150, spin: .5 });
            type(q, Q, 24); T.after(1700, () => Orb.to({ mode: 'shape', shape: 'heart', x: 1470, y: 440, r: 215, cols: LOVE, kick: 9 }));
        }
        else if (s === 2) { q.textContent = Q; Orb.to({ mode: 'sphere', x: 196, y: 398, r: 62, spin: .35 }); }
        else if (s === 3) { place(0); Orb.to({ mode: 'sphere', x: 1545, y: 420, r: 92, spin: 1.5 }); }
        else if (s === 4) { place(0); slide(1, 1400, 1900); Orb.to({ mode: 'sphere', x: 1545, y: 420, r: 80, spin: .6 }); T.after(3000, () => Orb.to({ mode: 'shape', shape: 'heart', x: 1545, y: 520, r: 86, a: .6, cols: LOVE, kick: 5 })); }
        else if (s === 5) { if (prev === 4) slide(0, 300, 1500); else place(0); Orb.to({ mode: 'sphere', x: 1545, y: 620, r: 74, spin: .35 }); }
        else if (s === 6) { place(0); dust(.1); }
        else if (s === 7) { place(0); Orb.to({ mode: 'sphere', x: 1690, y: 305, r: 58, spin: .4 }); }
    };
})();

/* ---------- 6 · write ---------- */
(() => {
    /* the tangle of thought: u = 0 knotted … 1 pulled straight */
    const N = 240, tp = $('#tPath'); let u = 0;
    function tangle(t) {
        let d = '', lx, ly;
        for (let i = 0; i < N; i++) {
            const k = i / (N - 1), ui = ease(clamp(u * 1.7 - (1 - k) * .7));
            const mx = 420 + 250 * Math.sin(i * .131 + 1 + t * .12) + 120 * Math.sin(i * .37 + 2 - t * .09), my = 395 + 170 * Math.cos(i * .117 + t * .1) + 95 * Math.sin(i * .29 + 1 + t * .07);
            const x = lerp(mx, 40 + k * 740, ui), y = lerp(my, 395 + Math.sin(k * 9 + t) * 4, ui);
            if (!i) d = `M${x.toFixed(1)} ${y.toFixed(1)}`; else d += `Q${lx.toFixed(1)} ${ly.toFixed(1)} ${((lx + x) / 2).toFixed(1)} ${((ly + y) / 2).toFixed(1)}`;
            lx = x; ly = y;
        }
        tp.setAttribute('d', d);
    }
    const lines = $('#pgLines'), R = rng(12);
    const SLOP = ['In today’s <mark>rapidly evolving landscape</mark>,', 'let’s <mark>delve</mark> into the rich <mark>tapestry</mark> of', 0, 'It’s not just X — <mark>it’s Y.</mark>', 0, 'This is a <mark>testament</mark> to the power of', 0, 'In conclusion, it is <mark>important to note</mark>', 0, 0];
    const fill = s => {
        let h = '';
        if (s === 1) for (let i = 0; i < 9; i++) h += `<div class="pl h" style="width:${45 + R() * 50 | 0}%;--r:${(R() * 1.6 - .8).toFixed(1)}deg;--d:${(1 + i * .5).toFixed(2)}s"></div>`;
        if (s === 2) SLOP.forEach((l, i) => { h += l ? `<div class="pt-slop" style="--d:${(i * .09).toFixed(2)}s">${l}</div>` : `<div class="pl a" style="width:${60 + R() * 38 | 0}%;--d:${(i * .09).toFixed(2)}s"></div>`; });
        if (s === 3) ['Key message', 'Key argument 1', 'Key argument 2'].forEach((kx, i) => {
            h += `<div class="pt-key" style="--d:${(.5 + i * .7).toFixed(2)}s">${kx}<small>yours</small></div>`;
            for (let j = 0; j < 3; j++) h += `<div class="pl a" style="width:${55 + R() * 42 | 0}%;--d:${(2.6 + i * .2 + j * .08).toFixed(2)}s"></div>`;
        });
        lines.innerHTML = h;
    };
    const draft = $$('#draft p'); draft.forEach((p, i) => p.style.setProperty('--r', [-1.5, 1, -.8][i] + 'deg'));
    const setDraft = clean => draft.forEach(p => { p.classList.toggle('clean', clean); p.textContent = clean ? p.dataset.c : p.dataset.m; });
    const R2 = rng(3);
    $('#paras').innerHTML = Array.from({ length: 5 }, (_, i) => `<div class="para" style="--i:${i}">${Array.from({ length: 3 }, (_, j) => `<i style="--w:${j === 2 ? 35 + R2() * 40 | 0 : 80 + R2() * 20 | 0}%"></i>`).join('')}</div>`).join('');

    /* the scale */
    $('#panFaces').innerHTML = [['pink', -128], ['ok', 0], ['gold', 128]].map((f, i) => `<g transform="translate(${f[1]} 104)">${faceG(f[0], 62, 40 + i * 9)}</g>`).join('');
    const R3 = rng(77); $('.aidots').innerHTML = Array.from({ length: 46 }, () => { const a = R3() * 6.283, r = Math.sqrt(R3()) * 44; return `<circle cx="${(Math.cos(a) * r).toFixed(1)}" cy="${(112 + Math.sin(a) * r).toFixed(1)}" r="2.2"/>`; }).join('');
    boilAll();
    let ang = 0, av = 0;
    const setScale = a => {
        const r = a * Math.PI / 180, cx = 960, cy = 300, L = 420;
        $('#beam').setAttribute('transform', `rotate(${a} ${cx} ${cy})`);
        $('#panL').setAttribute('transform', `translate(${cx - Math.cos(r) * L} ${cy - Math.sin(r) * L})`);
        $('#panR').setAttribute('transform', `translate(${cx + Math.cos(r) * L} ${cy + Math.sin(r) * L})`);
    };
    setScale(0);
    const PERS = ['your target audience', 'a skeptical reviewer', 'a busy journal editor', 'a first-year student'];

    /* word counts under the two chat windows, taken from the text itself */
    $$('.chatw').forEach(w => { const n = e => $(e, w).textContent.trim().split(/\s+/).length; $('.wp', w).textContent = `prompt ${n('.cm.u')} words`; $('.wo', w).textContent = `output ${n('.cm.a')} words`; });
    HOOK['s-write'] = (s, prev) => {
        BG.to(...(s === 2 ? [[.2, .2, .28], [.4, .1, .14], .5] : s === 9 ? [[.5, .24, .1], [.16, .2, .5], .55] : BG_CALM));
        if (s === 0) Orb.to({ mode: 'shape', shape: 'pencil', x: 1530, y: 470, r: 240, cols: WARM });
        else if (s >= 1 && s <= 3) {
            dust(.1); fill(s);
            const target = { 1: 1, 2: 0, 3: .82 }[s], st = $('#tState'), delay = s === 1 ? 1 : .2, rate = s === 1 ? .2 : .7, t0 = performance.now() / 1000;
            if (prev === -1) u = s === 1 ? 0 : s === 2 ? .3 : 0;
            T.frame((t, dt) => {
                if (t - t0 > delay) u += clamp(target - u, -rate * dt, rate * dt);
                tangle(t);
                st.textContent = s === 2 ? (u < .05 ? 'still tangled' : 'tangling again…') : u > .8 ? (s === 3 ? 'clear where it counts' : 'clear') : u > .1 ? 'untangling…' : 'tangled';
            });
        }
        else if (s === 4) {
            Orb.to({ mode: 'sphere', x: 1585, y: 330, r: 120, spin: 1.1 }); $('#drfTag').textContent = 'your free writing';
            if (prev === 5) { setDraft(true); $('#drfTag').textContent = 'cleaned up by AI'; }
            else { setDraft(false); draft.forEach((p, i) => T.after(2400 + i * 650, () => { p.classList.add('clean'); scramble(p, p.dataset.c, 1100); })); T.after(2400, () => { $('#drfTag').textContent = 'cleaned up by AI'; }); }
        }
        else if (s === 5) {
            setDraft(true); $('#drfTag').textContent = 'cleaned up by AI';
            Orb.to({ mode: 'sphere', x: 1585, y: 250, r: 96, spin: .3, cols: ['#93A4FF', '#C9D3FF', '#FF8A8A'] });
            let k = 0; $('#persona').textContent = PERS[0]; T.every(2600, () => { $('#persona').textContent = PERS[++k % PERS.length]; });
        }
        else if (s >= 6 && s <= 8) dust(.12, s === 7 ? WARM : MACH);
        else if (s === 9) {
            dust(.08); ang = 0; av = 0; setScale(0);
            const t0 = performance.now();
            T.frame((t, dt) => { if (performance.now() - t0 < 900) return; av += (12 - ang) * 26 * dt; av *= Math.pow(.07, dt); ang += av * dt; setScale(ang); });
        }
    };
})();

/* ---------- 7 · closing ---------- */
HOOK['s-close'] = s => {
    if (s === 0) { BG.to([.5, .2, .5], [.75, .36, .1], .95); Orb.to({ mode: 'flow', a: .9, cols: FEST, kick: 14 }); }
    else if (s === 1) { BG.to([.55, .3, .1], [.2, .2, .55], .75); Orb.to({ mode: 'shape', shape: 'star', x: 1590, y: 520, r: 235, cols: ['#FF8A3D', '#FFD166', '#FFE2C4'] }); }
    else {
        BG.to([.1, .1, .2], [.3, .12, .04], .3); Orb.to({ mode: 'flow', a: .35, cols: MACH });
        T.after(2600, () => Orb.to({ mode: 'point', el: '#youDot', r: 15, cols: WARM, a: 1 }));
    }
};

/* ---------- 8 · thank you ---------- */
HOOK['s-thanks'] = () => { BG.to(...BG_CALM); dust(.3, ['#93A4FF', '#FF8A3D', '#FFFFFF']); };

(document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(boot, boot);
