'use strict';
/* ===========================================
   CORE ENGINE
   Stage scaling, step navigation, kinetic text, the shader backdrop,
   and the particle "orb" that plays the AI throughout the talk.
   =========================================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const stage = $('#stage');
let SCALE = 1;
const COL = { hum: '#FF8A3D', mach: '#93A4FF', ok: '#7BE0A0', gold: '#FFD166', pink: '#FF9EB5', err: '#FF4D5E', bone: '#F2EEE6' };
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const rng = seed => () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

/* ---------- fixed 1920×1080 stage, scaled as a whole ---------- */
function fit() {
    SCALE = Math.min(innerWidth / 1920, innerHeight / 1080);
    stage.style.transform = `translate(${(innerWidth - 1920 * SCALE) / 2}px,${(innerHeight - 1080 * SCALE) / 2}px) scale(${SCALE})`;
}
addEventListener('resize', fit); fit();
/* centre of an element in stage coordinates */
function at(el) {
    if (typeof el === 'string') el = $(el);
    const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect();
    return { x: (r.left + r.width / 2 - s.left) / SCALE, y: (r.top + r.height / 2 - s.top) / SCALE, w: r.width / SCALE, h: r.height / SCALE };
}

/* ---------- timers that die with the step that started them ---------- */
const T = {
    ids: [], frames: [],
    after(ms, fn) { this.ids.push(setTimeout(fn, ms)); },
    every(ms, fn) { this.ids.push(setInterval(fn, ms)); },
    frame(fn) { this.frames.push(fn); },
    clear() { this.ids.forEach(i => { clearTimeout(i); clearInterval(i); }); this.ids = []; this.frames = []; }
};
function count(el, a, b, ms, fmt = v => v) {
    const t0 = performance.now();
    T.frame(() => { const p = clamp((performance.now() - t0) / ms); el.textContent = fmt(Math.round(lerp(a, b, 1 - Math.pow(1 - p, 3)))); });
}
function type(el, text, cps = 26, done) {
    el.textContent = ''; let i = 0;
    T.every(1000 / cps, () => { if (i < text.length) { el.textContent = text.slice(0, ++i); if (i === text.length && done) done(); } });
}
function scramble(el, to, ms = 1200) {
    const from = el.textContent, L = Math.max(from.length, to.length), ch = 'abcdefghijklmnopqrstuvwxyz?!≠→', t0 = performance.now();
    let fin = false;
    T.frame(() => {
        if (fin) return;
        const p = clamp((performance.now() - t0) / ms); let s = '';
        for (let i = 0; i < L; i++) { const th = i / L * .7; s += p > th + .3 ? (to[i] || '') : p > th ? ch[Math.random() * ch.length | 0] : (from[i] || ''); }
        el.textContent = s; if (p >= 1) { el.textContent = to; fin = true; }
    });
}

/* ---------- hand-drawn people ---------- */
function wobble(r, seed, n = 14, amp = .07) {
    const R = rng(seed), p = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, rr = r * (1 + (R() - .5) * 2 * amp); p.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
    const mid = (a, b) => [((a[0] + b[0]) / 2).toFixed(1), ((a[1] + b[1]) / 2).toFixed(1)];
    let d = 'M' + mid(p[n - 1], p[0]).join(' ');
    for (let i = 0; i < n; i++) d += `Q${p[i][0].toFixed(1)} ${p[i][1].toFixed(1)} ${mid(p[i], p[(i + 1) % n]).join(' ')}`;
    return d + 'Z';
}
/* Hand-drawn people in the crayon style of the version-1 illustrations. Each colour key is one person,
   with their own skin, hair, eyes and mouth; drawn in a 200-unit box and scaled to radius r. */
const PEOPLE = {
    hum:  { skin: '#F6CFAE', hair: '#8A5A3C', top: '#FF8A3D', style: 'curly', eyes: 'dot',  mouth: 'smile' },
    pink: { skin: '#F9DCC4', hair: '#B5613B', top: '#FF9EB5', style: 'bun',   eyes: 'lash', mouth: 'open' },
    ok:   { skin: '#EBB98F', hair: '#5B5364', top: '#7BE0A0', style: 'bowl',  eyes: 'dot',  mouth: 'side', glasses: true },
    gold: { skin: '#C98E62', hair: '#7A4E6E', top: '#FFD166', style: 'long',  eyes: 'arc',  mouth: 'grin' },
};
function faceG(color, r, seed = 7) {
    const P = PEOPLE[color] || PEOPLE.hum, INK = '#3A2A22', R = rng(seed), st = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    const both = (d, fill) => `<path d="${d}" fill="${fill}" ${st}/><path d="${d}" fill="url(#crayon)"/>`;
    let back = '', front = '';
    if (P.style === 'curly') {
        let c = '';
        for (let i = 0; i < 11; i++) { const a = (200 + i * 14) * Math.PI / 180, d = 52 + R() * 6; c += `<circle cx="${(Math.cos(a) * d).toFixed(1)}" cy="${(-8 + Math.sin(a) * d).toFixed(1)}" r="${(19 + R() * 8).toFixed(1)}"/>`; }
        front = `<g fill="${P.hair}" ${st}>${c}</g><ellipse cx="0" cy="-54" rx="46" ry="22" fill="${P.hair}"/><g fill="url(#crayon)">${c}</g>`
            + `<path d="M-30 -62q8 -10 16 0M6 -70q9 -9 16 2M-52 -30q-6 -10 4 -14M40 -44q10 -4 12 6" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>`;
    } else if (P.style === 'bowl') {
        front = both('M-63 -2Q-72 -74 0 -74Q72 -74 63 -2L56 -8Q52 -34 34 -38L-34 -38Q-52 -34 -56 -8Z', P.hair)
            + `<path d="M-20 -38v-14M0 -38v-18M20 -38v-13" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" opacity=".5"/>`;
    } else if (P.style === 'bun') {
        back = `<circle cx="36" cy="-80" r="23" fill="${P.hair}" ${st}/><circle cx="36" cy="-80" r="23" fill="url(#crayon)"/><path d="M26 -88q10 -8 20 2M24 -76q12 8 24 0" fill="none" stroke="${INK}" stroke-width="2" opacity=".5" stroke-linecap="round"/>`;
        front = both('M-63 -4Q-72 -73 0 -73Q72 -73 63 -4Q58 -40 22 -52Q-18 -48 -44 -30Q-56 -22 -63 -4Z', P.hair);
    } else {
        back = both('M-70 -10Q-78 -82 0 -82Q78 -82 70 -10Q80 44 66 82L-66 82Q-80 44 -70 -10Z', P.hair);
        front = both('M0 -73Q-68 -76 -64 2Q-46 -42 0 -58Q46 -42 64 2Q68 -76 0 -73Z', P.hair);
    }
    const eye = x => P.eyes === 'arc' ? `<path class="eye" d="M${x - 9} -3Q${x} -15 ${x + 9} -3" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`
        : `<g class="eye"><ellipse cx="${x}" cy="-6" rx="5.5" ry="7.5" fill="${INK}"/><circle cx="${x + 1.8}" cy="-8.6" r="1.8" fill="#fff"/>${P.eyes === 'lash' ? `<path d="M${x + (x < 0 ? -5.5 : 5.5)} -8l${x < 0 ? -6 : 6} -2.5" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>` : ''}</g>`;
    const mouth = { smile: `<path d="M-12 20Q0 33 12 20" fill="none" ${st} stroke-width="3.4"/>`, open: `<path d="M-11 18Q0 41 11 18Z" fill="#C8523F" ${st}/>`,
        side: `<path d="M-5 23Q6 31 15 20" fill="none" ${st} stroke-width="3.4"/>`, grin: `<path d="M-15 17Q0 40 15 17Z" fill="#fff" ${st}/>` }[P.mouth];
    const glasses = P.glasses ? `<g fill="rgba(255,255,255,.16)" ${st}><circle cx="-22" cy="-6" r="15.5"/><circle cx="22" cy="-6" r="15.5"/><path d="M-6.5 -8Q0 -12 6.5 -8M-37 -9L-58 -14M37 -9L58 -14" fill="none"/></g>` : '';
    const brows = P.style === 'curly' ? `<path d="M-30 -24q8 -5 15 -1M15 -25q8 -4 15 1" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>` : '';
    return `<g transform="scale(${(r / 100).toFixed(3)})"><g class="boil">${back}`
        + both('M-82 104Q-82 66 -40 58Q-20 54 -16 56Q0 72 16 56Q20 54 40 58Q82 66 82 104Z', P.top)
        + `<path d="M-16 42L-16 58Q0 72 16 58L16 42Z" fill="${P.skin}" ${st}/>`
        + `<circle cx="-59" cy="-4" r="10" fill="${P.skin}" ${st}/><circle cx="59" cy="-4" r="10" fill="${P.skin}" ${st}/>`
        + `<g transform="translate(0 -8)"><path d="${wobble(60, seed, 14, .025)}" fill="${P.skin}" ${st}/></g>`
        + `<circle cx="-37" cy="14" r="11" fill="#F0655A" opacity=".42"/><circle cx="37" cy="14" r="11" fill="#F0655A" opacity=".42"/>`
        + `${mouth}${brows}${front}</g>${eye(-22)}${eye(22)}${glasses}</g>`;
}
$$('i.face').forEach((el, k) => {
    const r = +el.dataset.r || 60;
    el.innerHTML = `<svg width="${r * 2}" height="${r * 2}" viewBox="${-r} ${-r} ${r * 2} ${r * 2}">${faceG(el.dataset.c, r, 11 + k * 7)}</svg>`;
});
/* every human mark "boils" like a pencil-test animation */
function boilAll() { $$('.boil').forEach(e => e.setAttribute('filter', 'url(#boil)')); }
setInterval(() => $('#boilT').setAttribute('seed', 1 + (Math.random() * 90 | 0)), 150);

/* ---------- kinetic text: split into words ---------- */
function split(el) {
    let i = 0; el._src = el.innerHTML;
    const walk = n => [...n.childNodes].forEach(c => {
        if (c.nodeType === 3) {
            const f = document.createDocumentFragment();
            c.textContent.split(/([ \n\t]+)/).forEach(t => {
                if (!t) return;
                if (/^[ \n\t]+$/.test(t)) return f.append(' ');
                const s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', i++); s.textContent = t; f.append(s);
            });
            c.replaceWith(f);
        } else if (c.nodeType === 1 && c.tagName !== 'BR' && !c.classList.contains('dot')) walk(c);
    });
    walk(el);
}

/* ---------- inline editing (E): edits are remembered per original text ---------- */
const Edit = {
    key: 'deck2-edits:' + location.pathname, els: [], on: false,
    init() {
        this.els = $$('.cap,.kin,.t-sub,.t-by,.q,.lbl p');
        let saved = {}; try { saved = JSON.parse(localStorage.getItem(this.key) || '{}'); } catch (e) {}
        this.els.forEach(el => { el._orig = el.innerHTML; if (saved[el._orig] != null) el.innerHTML = saved[el._orig]; if (el.matches('.cap,.kin')) split(el); });
    },
    toggle() {
        this.on = !this.on; document.body.classList.toggle('editing', this.on);
        this.els.forEach(el => {
            if (this.on) { if (el._src != null) el.innerHTML = el._src; el.contentEditable = 'true'; }
            else { el.removeAttribute('contenteditable'); if (el.matches('.cap,.kin')) split(el); }
        });
        if (!this.on) this.save();
    },
    save() {
        const out = {};
        this.els.forEach(el => { const cur = el._src != null ? el._src : el.innerHTML; if (cur !== el._orig) out[el._orig] = cur; });
        try { localStorage.setItem(this.key, JSON.stringify(out)); } catch (e) {}
    }
};

/* ===========================================
   BACKDROP: slow domain-warped noise, tinted per scene (WebGL)
   =========================================== */
const BG = (() => {
    const cv = $('#bg'), gl = cv.getContext('webgl', { antialias: false, alpha: false });
    const cur = { A: [.16, .2, .55], B: [.6, .25, .08], E: .5 }, tgt = { A: [.16, .2, .55], B: [.6, .25, .08], E: .5 };
    let U = null;
    if (gl) {
        const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
        const p = gl.createProgram();
        gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
        gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `precision highp float;uniform vec2 R;uniform float T;uniform vec3 A;uniform vec3 B;uniform float E;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){vec2 uv=gl_FragCoord.xy/R;vec2 p=(uv-.5)*vec2(R.x/R.y,1.)*1.5;float t=T*.035;
vec2 q=vec2(fbm(p+t),fbm(p+vec2(5.2,1.3)-t));float f=fbm(p+2.4*q+vec2(t*.7,-t*.4));
vec3 c=vec3(.022,.025,.04)+A*pow(f,2.4)*E*1.7+B*pow(q.x,3.2)*E*1.1;
c*=1.-1.15*dot(uv-.5,uv-.5);gl_FragColor=vec4(c,1.);}`));
        gl.linkProgram(p); gl.useProgram(p);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        U = { R: gl.getUniformLocation(p, 'R'), T: gl.getUniformLocation(p, 'T'), A: gl.getUniformLocation(p, 'A'), B: gl.getUniformLocation(p, 'B'), E: gl.getUniformLocation(p, 'E') };
        gl.uniform2f(U.R, cv.width, cv.height);
    }
    return {
        to(A, B, E) { tgt.A = A; tgt.B = B; tgt.E = E; },
        draw(t, dt) {
            if (!gl) return;
            const k = 1 - Math.exp(-dt * 1.6);
            for (let i = 0; i < 3; i++) { cur.A[i] = lerp(cur.A[i], tgt.A[i], k); cur.B[i] = lerp(cur.B[i], tgt.B[i], k); }
            cur.E = lerp(cur.E, tgt.E, k);
            gl.uniform1f(U.T, t); gl.uniform3fv(U.A, cur.A); gl.uniform3fv(U.B, cur.B); gl.uniform1f(U.E, cur.E);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        }
    };
})();
/* film grain */
(() => {
    const c = document.createElement('canvas'); c.width = c.height = 220; const x = c.getContext('2d'), d = x.createImageData(220, 220);
    for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    x.putImageData(d, 0, 0); $('#grain').style.backgroundImage = `url(${c.toDataURL()})`;
})();

/* ===========================================
   THE ORB: 4,200 particles that become whatever the AI is doing
   modes: sphere · shape · point · flow · ambient
   =========================================== */
const SHAPES = {
    q(x, u) { x.font = `800 ${u * 2.3}px "Atkinson Hyperlegible Next", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', 0, u * .1); },
    heart(x, u) { x.beginPath(); for (let i = 0; i <= 80; i++) { const t = i / 80 * Math.PI * 2, s = u / 17.5; x.lineTo(16 * Math.pow(Math.sin(t), 3) * s, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * s - u * .08); } x.fill(); },
    star(x, u) {
        const sp = (cx, cy, R) => { x.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 - Math.PI / 2, r = i % 2 ? R * .2 : R; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath(); x.fill(); };
        sp(-u * .12, u * .08, u * .86); sp(u * .62, -u * .62, u * .34); sp(u * .7, u * .55, u * .2);
    },
    book(x, u) {
        x.lineWidth = u * .085; x.beginPath();
        x.moveTo(0, -u * .5); x.quadraticCurveTo(-u * .5, -u * .78, -u * .96, -u * .5); x.lineTo(-u * .96, u * .5); x.quadraticCurveTo(-u * .5, u * .24, 0, u * .56);
        x.quadraticCurveTo(u * .5, u * .24, u * .96, u * .5); x.lineTo(u * .96, -u * .5); x.quadraticCurveTo(u * .5, -u * .78, 0, -u * .5); x.lineTo(0, u * .56); x.stroke();
        x.lineWidth = u * .05; x.beginPath();
        for (let i = 0; i < 3; i++) { const y = -u * .28 + i * u * .24; x.moveTo(-u * .76, y); x.quadraticCurveTo(-u * .46, y - u * .14, -u * .18, y + u * .04); x.moveTo(u * .18, y + u * .04); x.quadraticCurveTo(u * .46, y - u * .14, u * .76, y); }
        x.stroke();
    },
    chart(x, u) {
        x.lineWidth = u * .08; x.beginPath(); x.moveTo(-u * .85, -u * .8); x.lineTo(-u * .85, u * .78); x.lineTo(u * .9, u * .78); x.stroke();
        [.3, .52, .44, .86, 1.16].forEach((h, i) => x.fillRect(-u * .62 + i * u * .3, u * .64 - h * u, u * .19, h * u));
        x.lineWidth = u * .06; x.beginPath(); x.moveTo(-u * .6, u * .05); x.lineTo(-u * .05, -u * .28); x.lineTo(u * .2, -u * .12); x.lineTo(u * .82, -u * .82); x.stroke();
        x.beginPath(); x.moveTo(u * .86, -u * .88); x.lineTo(u * .56, -u * .8); x.lineTo(u * .78, -u * .58); x.closePath(); x.fill();
    },
    pencil(x, u) {
        x.save(); x.rotate(-Math.PI / 4); x.lineWidth = u * .08;
        x.strokeRect(-u * .5, -u * .2, u * 1.4, u * .4);
        x.beginPath(); x.moveTo(-u * .5, -u * .2); x.lineTo(-u * .95, 0); x.lineTo(-u * .5, u * .2); x.stroke();
        x.beginPath(); x.moveTo(-u * .95, 0); x.lineTo(-u * .74, -u * .09); x.lineTo(-u * .74, u * .09); x.closePath(); x.fill();
        x.fillRect(u * .66, -u * .2, u * .24, u * .4); x.restore();
        x.lineWidth = u * .06; x.beginPath(); x.moveTo(-u * .6, u * .78);
        for (let i = 0; i <= 30; i++) x.lineTo(-u * .6 + i / 30 * u * 1.3, u * .8 + Math.sin(i * .9) * u * .08);
        x.stroke();
    }
};
const SH = {};
function sample(draw, n = 2600) {
    const s = 280, c = document.createElement('canvas'); c.width = c.height = s;
    const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = x.strokeStyle = '#fff'; x.lineCap = x.lineJoin = 'round'; x.translate(s / 2, s / 2); draw(x, s / 2 * .9);
    const d = x.getImageData(0, 0, s, s).data, pts = [];
    for (let i = 0; i < s * s; i++) if (d[i * 4 + 3] > 120) pts.push((i % s) / s * 2 - 1, (i / s | 0) / s * 2 - 1);
    const out = new Float32Array(n * 2), R = rng(5);
    for (let i = 0; i < n; i++) { const k = (R() * pts.length / 2 | 0) * 2; out[i * 2] = pts[k] + (R() - .5) * .014; out[i * 2 + 1] = pts[k + 1] + (R() - .5) * .014; }
    return out;
}
const Orb = (() => {
    const N = 4200, NC = 5, cv = $('#fx'), c = cv.getContext('2d');
    const px = new Float32Array(N), py = new Float32Array(N), vx = new Float32Array(N), vy = new Float32Array(N),
        th = new Float32Array(N), ph = new Float32Array(N), kk = new Float32Array(N), sz = new Float32Array(N), ci = new Uint8Array(N);
    const R = rng(99);
    for (let i = 0; i < N; i++) { px[i] = R() * 1920; py[i] = R() * 1080; th[i] = R() * Math.PI * 2; ph[i] = Math.acos(2 * R() - 1); kk[i] = R(); ci[i] = R() * NC | 0; }
    const cur = { x: 960, y: 540, r: 200, a: 0 };
    let tgt = { mode: 'ambient', x: 960, y: 540, r: 200, a: .3, spin: .25, cols: ['#93A4FF'] };
    const pal = Array.from({ length: NC }, () => [147, 164, 255]); let palT = pal.map(p => p.slice());
    function to(cfg) {
        tgt = Object.assign({ mode: 'sphere', x: 960, y: 540, r: 200, a: 1, spin: .25, cols: ['#93A4FF', '#C9D3FF', '#FFFFFF'] }, cfg);
        if (cfg.el) { const p = at(cfg.el); tgt.x = p.x; tgt.y = p.y; }
        palT = Array.from({ length: NC }, (_, j) => hex(tgt.cols[j % tgt.cols.length]));
        if (tgt.mode === 'shape' && !SH[tgt.shape]) SH[tgt.shape] = sample(SHAPES[tgt.shape]);
        if (cfg.kick) for (let i = 0; i < N; i++) { const a = R() * 6.283, s = R() * cfg.kick; vx[i] += Math.cos(a) * s; vy[i] += Math.sin(a) * s; }
    }
    function draw(t, dt) {
        const f = dt * 60, k = 1 - Math.exp(-dt * 4.5), m = tgt.mode, sp = m === 'shape' ? SH[tgt.shape] : null, damp = Math.pow(.84, f);
        cur.x = lerp(cur.x, tgt.x, k); cur.y = lerp(cur.y, tgt.y, k); cur.r = lerp(cur.r, tgt.r, k); cur.a = lerp(cur.a, tgt.a, k);
        for (let j = 0; j < NC; j++) for (let q = 0; q < 3; q++) pal[j][q] = lerp(pal[j][q], palT[j][q], k);
        c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, 1920, 1080); c.globalCompositeOperation = 'lighter';
        if (m === 'sphere' || m === 'shape' || m === 'point') {
            const gr = m === 'point' ? 130 + 40 * Math.sin(t * 5.2) : cur.r * 1.7, g = c.createRadialGradient(cur.x, cur.y, 0, cur.x, cur.y, gr), p0 = pal[0];
            g.addColorStop(0, `rgba(${p0[0] | 0},${p0[1] | 0},${p0[2] | 0},${(m === 'point' ? .5 : .16) * cur.a})`); g.addColorStop(1, 'rgba(0,0,0,0)');
            c.fillStyle = g; c.fillRect(cur.x - gr, cur.y - gr, gr * 2, gr * 2);
        }
        for (let i = 0; i < N; i++) {
            let tx, ty;
            if (m === 'sphere') {
                const a = th[i] + t * tgt.spin, s = Math.sin(ph[i]), X = s * Math.cos(a), Y = Math.cos(ph[i]), Z = s * Math.sin(a);
                tx = cur.x + cur.r * X; ty = cur.y + cur.r * (Y * .95 - Z * .3); sz[i] = 1.1 + 1.6 * ((Z * .95 + Y * .3) * .5 + .5);
            } else if (m === 'shape') {
                const j = (i % (sp.length / 2)) * 2;
                tx = cur.x + cur.r * sp[j] + Math.sin(t * 1.7 + kk[i] * 40) * 2.5; ty = cur.y + cur.r * sp[j + 1] + Math.cos(t * 1.3 + kk[i] * 30) * 2.5; sz[i] = 1.5 + kk[i] * 1.3;
            } else if (m === 'point') {
                const rr = cur.r * (.15 + kk[i] * kk[i] * 2.2) * (1 + .3 * Math.sin(t * 5.2)), a = th[i] + t * (.6 + kk[i] * 1.6);
                tx = cur.x + Math.cos(a) * rr; ty = cur.y + Math.sin(a) * rr * .9; sz[i] = 1.2 + kk[i] * 1.2;
            }
            if (tx === undefined) {   /* free: follow a slow curl of sine fields */
                const fl = m === 'flow', v = fl ? 70 + 190 * kk[i] : 6 + 20 * kk[i];
                const ang = (Math.sin(px[i] * .0035 + t * .25) + Math.cos(py[i] * .0045 - t * .2) + Math.sin((px[i] + py[i]) * .0025 + t * .15)) * 2.2 + kk[i] * .8;
                vx[i] += (Math.cos(ang) * v / 60 - vx[i]) * .05 * f; vy[i] += (Math.sin(ang) * v / 60 - vy[i]) * .05 * f;
                px[i] += vx[i] * f; py[i] += vy[i] * f; sz[i] = fl ? 1.4 + kk[i] * 2.8 : .9 + kk[i] * 1.5;
                if (px[i] < -20) px[i] += 1960; else if (px[i] > 1940) px[i] -= 1960;
                if (py[i] < -20) py[i] += 1120; else if (py[i] > 1100) py[i] -= 1120;
            } else {
                const K = (.03 + .06 * kk[i]) * f;
                vx[i] = (vx[i] + (tx - px[i]) * K) * damp; vy[i] = (vy[i] + (ty - py[i]) * K) * damp; px[i] += vx[i] * f; py[i] += vy[i] * f;
            }
        }
        c.globalAlpha = clamp(cur.a) * .85 * (m === 'sphere' ? clamp(cur.r / 150, .38, 1) : 1);
        for (let j = 0; j < NC; j++) {
            c.fillStyle = `rgb(${pal[j][0] | 0},${pal[j][1] | 0},${pal[j][2] | 0})`;
            for (let i = 0; i < N; i++) if (ci[i] === j) c.fillRect(px[i], py[i], sz[i], sz[i]);
        }
        if (tgt.spark) {   /* the human: one warm spark in orbit around the machine */
            c.globalAlpha = clamp(cur.a);
            for (let q = 0; q < 26; q++) {
                const a = t * .8 - q * .035, sx = cur.x + Math.cos(a) * cur.r * 1.32, sy = cur.y + Math.sin(a) * cur.r * .42 + Math.cos(a) * cur.r * .22, r = 11 * (1 - q / 26);
                c.fillStyle = `rgba(255,138,61,${.9 * (1 - q / 26)})`; c.beginPath(); c.arc(sx, sy, r, 0, 6.283); c.fill();
            }
        }
        c.globalAlpha = 1;
    }
    return { to, draw };
})();

/* ===========================================
   NAVIGATION
   Each scene has N steps. Elements declare when they are visible:
   data-on="2" (from step 2) · "2-4" · "=3" (only step 3) · "2-4,6-8"
   =========================================== */
const scenes = $$('.scene').map(el => ({ el, id: el.id, n: +el.dataset.steps || 1 }));
const TOTAL = scenes.reduce((a, s) => a + s.n, 0);
const HOOK = {};
let I = -1, S = 0, HOLD = false;   // HOLD freezes navigation (used when testing)
function match(expr, s) {
    return expr.split(',').some(p => {
        p = p.trim(); if (p[0] === '=') return s === +p.slice(1);
        const m = p.split('-'); return m.length === 1 ? s >= +m[0] : s >= +m[0] && (m[1] === '' || s <= +m[1]);
    });
}
function go(i, s) {
    i = clamp(i, 0, scenes.length - 1); s = clamp(s, 0, scenes[i].n - 1);
    const prev = i === I ? S : -1; I = i; S = s; T.clear();
    scenes.forEach((sc, k) => {
        sc.el.classList.toggle('active', k === i);
        if (k !== i) { $$('.on,.cur', sc.el).forEach(e => e.classList.remove('on', 'cur')); sc.el.removeAttribute('data-step'); }
    });
    const sc = scenes[i]; sc.el.dataset.step = s;
    $$('[data-on]', sc.el).forEach(e => e.classList.toggle('on', match(e.dataset.on, s)));
    $$('[data-cur]', sc.el).forEach(e => e.classList.toggle('cur', match(e.dataset.cur, s)));
    $('#hudChap').textContent = sc.el.dataset.chap || '';
    $('#hudTicks').innerHTML = sc.n > 1 ? Array.from({ length: sc.n }, (_, k) => `<i class="${k < s ? 'done' : k === s ? 'cur' : ''}"></i>`).join('') : '';
    let before = 0; for (let k = 0; k < i; k++) before += scenes[k].n;
    $('#hudProg').style.width = (before + s + 1) / TOTAL * 100 + '%';
    try { history.replaceState(null, '', '#' + (i + 1) + '.' + s); } catch (e) {}
    if (HOOK[sc.id]) HOOK[sc.id](s, prev);
}
const next = () => HOLD ? 0 : S < scenes[I].n - 1 ? go(I, S + 1) : I < scenes.length - 1 && go(I + 1, 0);
const prev = () => HOLD ? 0 : S > 0 ? go(I, S - 1) : I > 0 && go(I - 1, scenes[I - 1].n - 1);

addEventListener('keydown', e => {
    if (e.target.isContentEditable) { if (e.key === 'Escape') Edit.toggle(); return; }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (['ArrowRight', 'ArrowDown', ' ', 'PageDown', 'Enter'].includes(k)) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); prev(); }
    else if (k === 'Home') go(0, 0);
    else if (k === 'End') go(scenes.length - 1, 0);
    else if (k === 'e' || k === 'E') Edit.toggle();
    else if (k === 'f' || k === 'F') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); }
});
document.addEventListener('click', e => {
    if (Edit.on || e.target.closest('a[href],button')) return;   // links open, they don't advance
    next();
});
$('#editToggle').addEventListener('click', () => Edit.toggle());
let tx0 = null;
addEventListener('touchstart', e => { tx0 = e.touches[0].clientX; }, { passive: true });
addEventListener('touchend', e => { if (tx0 == null) return; const dx = e.changedTouches[0].clientX - tx0; if (Math.abs(dx) > 50) { dx < 0 ? next() : prev(); } tx0 = null; });
let wheelAt = 0;
addEventListener('wheel', e => { const now = Date.now(); if (now - wheelAt < 900 || Math.abs(e.deltaY) < 30) return; wheelAt = now; e.deltaY > 0 ? next() : prev(); }, { passive: true });

/* one clock for everything */
let lastT = performance.now();
function loop(now) {
    const dt = Math.min(.05, (now - lastT) / 1000); lastT = now; const t = now / 1000;
    BG.draw(t, dt); Orb.draw(t, dt);
    for (const f of T.frames.slice()) f(t, dt);
    requestAnimationFrame(loop);
}
function boot() {
    Edit.init(); boilAll();
    const m = location.hash.match(/^#(\d+)(?:\.(\d+))?/);
    go(m ? +m[1] - 1 : 0, m && m[2] ? +m[2] : 0);
    requestAnimationFrame(loop);
}
