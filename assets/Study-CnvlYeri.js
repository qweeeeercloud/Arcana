import { r as reactExports, j as jsxRuntimeExports, P as PixelIcon, l as lower, p as position, m as moveToTarget, h as hitStep } from './index-1vataBKS.js';

function DragPiece({ label, kind = "chip", over, drop }) {
    const origin = reactExports.useRef(null);
    const moved = reactExports.useRef(false);
    function stop(e, abort = false) {
        if (!origin.current)
            return;
        const ok = !abort && moved.current && over(e.clientX, e.clientY);
        e.currentTarget.style.transform = "";
        e.currentTarget.classList.remove("moving");
        origin.current = null;
        over(-1e3, -1e3);
        if (ok)
            drop();
    }
    return jsxRuntimeExports.jsxs("button", { className: "pc-piece " + kind, onPointerDown: e => {
            e.currentTarget.setPointerCapture(e.pointerId);
            origin.current = { x: e.clientX, y: e.clientY };
            moved.current = false;
        }, onPointerMove: e => {
            if (!origin.current)
                return;
            const dx = e.clientX - origin.current.x, dy = e.clientY - origin.current.y;
            if (Math.hypot(dx, dy) < 4 && !moved.current)
                return;
            moved.current = true;
            e.currentTarget.classList.add("moving");
            e.currentTarget.style.transform = "translate(" + dx + "px," + dy + "px)";
            over(e.clientX, e.clientY);
        }, onPointerUp: e => stop(e), onPointerCancel: e => stop(e, true), onClick: e => { if (!moved.current || e.detail === 0)
            drop(); }, children: [kind === "disk" && jsxRuntimeExports.jsx("i", { "aria-hidden": "true" }), label] });
}
function ToyBox({ spot, sound, done, target, magnet }) {
    const [open, setOpen] = reactExports.useState(false);
    const [pieces, put] = reactExports.useState([]);
    const slot = reactExports.useRef(null);
    const [near, setNear] = reactExports.useState(false);
    const [seal, cut] = reactExports.useState(0);
    const tear = reactExports.useRef(null);
    const recipe = spot.recipes?.[0];
    const isSeal = spot.ritualType === "envelope";
    function release() {
        if (open)
            return;
        setOpen(true);
        sound.tap(isSeal ? "paper" : "drive");
        done(spot.hint ?? (isSeal ? "信笺已展开" : "读档完成"));
    }
    function slide(e) {
        if (tear.current === null)
            return;
        const width = e.currentTarget.clientWidth;
        const progress = Math.min(1, Math.abs(tear.current - e.clientX) / (width * .52));
        cut(progress);
        if (progress === 1) {
            tear.current = null;
            release();
        }
    }
    return jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [spot.ritualType !== "none" && (open ?
                jsxRuntimeExports.jsxs("div", { className: "pc-reads", children: [jsxRuntimeExports.jsx(PixelIcon, { name: isSeal ? "mail" : "gem", size: 20 }), jsxRuntimeExports.jsx("span", { children: spot.hint ?? (isSeal ? "信纸沙沙作响" : "磁带转动起来了") }), jsxRuntimeExports.jsx("button", { onClick: () => { setOpen(false); cut(0); }, children: "\u91CD\u73A9" })] })
                : isSeal ? jsxRuntimeExports.jsxs("button", { className: "pc-letter", "aria-label": "\u5212\u5F00\u706B\u6F06\u4FE1\u5C01", onPointerDown: e => {
                        e.currentTarget.setPointerCapture(e.pointerId);
                        tear.current = e.clientX;
                    }, onPointerMove: slide, onPointerUp: () => { tear.current = null; cut(0); }, onPointerCancel: () => { tear.current = null; cut(0); }, onClick: e => { if (e.detail === 0)
                        release(); }, children: [jsxRuntimeExports.jsx("i", { style: { width: seal * 100 + "%" } }), jsxRuntimeExports.jsx(PixelIcon, { name: "mail", size: 24 }), "\u6CBF\u865A\u7EBF\u5212\u5F00 ", jsxRuntimeExports.jsx("b", { children: "\u25C6" })] }) :
                    jsxRuntimeExports.jsxs("div", { className: "pc-insert", children: [jsxRuntimeExports.jsx(DragPiece, { label: "\u8F6F\u76D8", kind: "disk", over: (x, y) => {
                                    const r = slot.current?.getBoundingClientRect();
                                    const hit = !!r && x > r.left - 13 && x < r.right + 13 && y > r.top - 14 && y < r.bottom + 14;
                                    setNear(hit);
                                    return hit;
                                }, drop: release }), jsxRuntimeExports.jsx("span", { children: "\u2192" }), jsxRuntimeExports.jsx("span", { className: "pc-slot" + (near ? " near" : ""), ref: slot, children: "\u63D2\u5165\u8BFB\u6863" })] })), recipe && jsxRuntimeExports.jsx("div", { className: "pc-recipe", children: pieces.length === recipe.parts.length ?
                    jsxRuntimeExports.jsxs("button", { onClick: () => put([]), children: [recipe.result, "\u3000\u21BB"] }) :
                    jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [jsxRuntimeExports.jsx("small", { children: "\u62D6\u5230\u7269\u4EF6\u4E0A\uFF0C\u6216\u8F7B\u70B9\u7EC4\u5408" }), jsxRuntimeExports.jsx("div", { children: recipe.parts.map((part, i) => pieces.includes(i) ?
                                    jsxRuntimeExports.jsxs("span", { children: [part, " \u2713"] }, i) : jsxRuntimeExports.jsx(DragPiece, { label: part, over: (x, y) => {
                                        const r = target();
                                        const hit = !!r && x > r.left - 15 && x < r.right + 15 && y > r.top - 15 && y < r.bottom + 15;
                                        magnet(hit);
                                        return hit;
                                    }, drop: () => {
                                        put([...pieces, i]);
                                        sound.tap(spot.soundType, i + 1);
                                        if (pieces.length + 1 === recipe.parts.length)
                                            done(recipe.result);
                                    } }, i)) })] }) })] });
}
function Dust({ hidden, label, sound, children }) {
    const [shown, reveal] = reactExports.useState(false);
    const surface = reactExports.useRef(null);
    const stroke = reactExports.useRef(null);
    const drag = reactExports.useRef(false);
    reactExports.useEffect(() => {
        const c = surface.current?.getContext("2d");
        if (!c)
            return;
        c.globalCompositeOperation = "source-over";
        c.fillStyle = "#b2bfcd";
        c.fillRect(0, 0, 270, 55);
        for (let i = 0; i < 2500; i++) {
            c.fillStyle = ["#dbe3ed", "#a4b2c7", "#c4d3dc"][i % 3];
            c.fillRect(Math.random() * 270, Math.random() * 55, 2, 2);
        }
    }, [hidden, shown]);
    function wipe(e) {
        const c = e.currentTarget.getContext("2d"), r = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - r.left) * 270 / r.width, y = (e.clientY - r.top) * 55 / r.height;
        c.globalCompositeOperation = "destination-out";
        c.lineWidth = 24;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(stroke.current?.x ?? x, stroke.current?.y ?? y);
        c.lineTo(x + .1, y);
        c.stroke();
        stroke.current = { x, y };
    }
    const covered = hidden && !shown;
    return jsxRuntimeExports.jsxs("div", { className: "pc-dust", children: [jsxRuntimeExports.jsx("div", { "aria-hidden": covered, children: children }), covered && jsxRuntimeExports.jsx("canvas", { ref: surface, width: "270", height: "55", "aria-label": label + "，擦拭或轻点揭晓", role: "button", tabIndex: 0, onPointerDown: e => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = false; wipe(e); sound.tap("chalk"); }, onPointerMove: e => { if (stroke.current) {
                    drag.current = true;
                    wipe(e);
                } }, onPointerUp: () => { stroke.current = null; }, onPointerCancel: () => { stroke.current = null; }, onClick: () => { if (!drag.current)
                    reveal(true); }, onKeyDown: e => { if (["Enter", " "].includes(e.key))
                    reveal(true); } })] });
}
function Formula({ tex }) {
    const ref = reactExports.useRef(null);
    reactExports.useEffect(() => {
        const host = ref.current;
        const render = () => {
            const math = window.katex;
            if (math && host.isConnected)
                math.render(tex, host, { throwOnError: false, trust: false });
        };
        if (!document.getElementById("pc-katex")) {
            const link = document.createElement("link");
            link.rel = "stylesheet";
            link.href = "https://cdn.jsdelivr.net/npm/katex@0.16.22/dist/katex.min.css";
            document.head.append(link);
            const js = document.createElement("script");
            js.id = "pc-katex";
            js.src = link.href.replace(".min.css", ".min.js");
            document.head.append(js);
        }
        const js = document.getElementById("pc-katex");
        js.addEventListener("load", render);
        render();
        return () => js.removeEventListener("load", render);
    }, [tex]);
    return jsxRuntimeExports.jsx("span", { ref: ref, children: tex });
}
function Detail({ spot, test, gold, sound, message }) {
    const card = spot.card;
    const [show, all] = reactExports.useState(false);
    const self = test && !show, vocab = card.kind === "词语秘典", math = card.kind === "数学" || card.kind === "错题复盘";
    const title = (card.parts ?? [card.title]).join(" · ");
    const at = card.trap ? title.toLowerCase().indexOf(card.trap.toLowerCase()) : -1;
    return jsxRuntimeExports.jsxs("div", { className: "pc-detail" + (gold ? " gilded" : ""), children: [jsxRuntimeExports.jsxs("small", { children: [spot.locus ?? spot.label, "\u3000/\u3000", card.kind] }), card.image && jsxRuntimeExports.jsx("img", { src: card.image, alt: test ? "记忆画面" : card.clue ?? card.title }), jsxRuntimeExports.jsx(Dust, { hidden: self, label: "\u62FC\u5199", sound: sound, children: jsxRuntimeExports.jsx("strong", { children: at < 0 ? title : jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [title.slice(0, at), jsxRuntimeExports.jsx("mark", { children: title.slice(at, at + card.trap.length) }), title.slice(at + card.trap.length)] }) }) }), vocab && jsxRuntimeExports.jsxs("div", { className: "pc-phonetic", children: [card.phonetic, jsxRuntimeExports.jsx("button", { onClick: () => {
                            if (sound.muted)
                                return message("请先打开声音");
                            if (!window.speechSynthesis)
                                return message("浏览器未提供朗读");
                            const v = new SpeechSynthesisUtterance(card.title);
                            v.lang = "en-US";
                            v.rate = .86;
                            v.onerror = e => { if (e.error !== "interrupted" && e.error !== "canceled")
                                message("请检查设备的英语语音包"); };
                            speechSynthesis.cancel();
                            speechSynthesis.speak(v);
                        }, children: "\u542C\u53D1\u97F3 \u266A" })] }), jsxRuntimeExports.jsx(Dust, { hidden: self, label: "\u91CA\u4E49", sound: sound, children: jsxRuntimeExports.jsx("b", { children: card.meaning }) }), math && jsxRuntimeExports.jsx("div", { className: "pc-formulas", children: card.formula?.map((s, i) => jsxRuntimeExports.jsx(Formula, { tex: s }, i)) }), math && card.steps && jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [jsxRuntimeExports.jsx("mark", { children: "\u7834\u5C40\u7B2C\u4E00\u6B65" }), jsxRuntimeExports.jsx(Dust, { hidden: !show && (test || card.kind === "错题复盘"), label: "\u601D\u8DEF", sound: sound, children: card.steps.map((s, i) => jsxRuntimeExports.jsx("p", { children: s }, i)) })] }), (test || card.kind === "错题复盘") && jsxRuntimeExports.jsx("button", { className: "pc-show", onClick: () => all(!show), children: show ? "重新遮住" : "擦一擦 · 轻点全显" }), !self && jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [card.origin && jsxRuntimeExports.jsx("p", { children: card.origin }), vocab && card.example && jsxRuntimeExports.jsxs("details", { children: [jsxRuntimeExports.jsx("summary", { children: "\u770B\u4F8B\u53E5" }), jsxRuntimeExports.jsxs("p", { children: [card.example, jsxRuntimeExports.jsx("br", {}), card.exampleZh] })] }), math && card.derivation && jsxRuntimeExports.jsxs("details", { children: [jsxRuntimeExports.jsx("summary", { children: "\u5C55\u5F00\u63A8\u5BFC" }), jsxRuntimeExports.jsx("p", { children: card.derivation })] }), card.caution && jsxRuntimeExports.jsxs("p", { children: [jsxRuntimeExports.jsx("mark", { children: "\u7559\u610F" }), " ", card.caution] }), gold && spot.easterEgg && jsxRuntimeExports.jsxs("p", { className: "pc-after", children: ["\u2726 ", spot.easterEgg] })] })] });
}

const noise = (n) => Math.abs(Math.sin(n * 971.27) * 3571.827) % 1;
const cream$1 = "#fffadc", gold$2 = "#ffce4a", mint$1 = "#87ffff";
// 书房的点击区绕过了挂饰和望远镜。天气要铺满两层窗景，再由原画颜色扣掉前景。
const studySky = [
    [[32, 2], [85, 2], [85, 37], [81, 49], [34, 49], [32, 34]],
    [[63, 55], [85, 55], [85, 80], [63, 80]]
];
// 按内置原画中玻璃透出的天色生成遮罩，雨雪和星光不会覆盖窗棂与前景物件。
function paneMask(img, room) {
    if (!room.windows.length || !["lab", "dorm", "classroom", "math"].includes(room.id))
        return null;
    const mask = document.createElement("canvas");
    mask.width = 760;
    mask.height = 428;
    const c = mask.getContext("2d");
    c.drawImage(img, 0, 0, 760, 428);
    const pixels = c.getImageData(0, 0, 760, 428), p = pixels.data;
    const clamp = (x) => Math.max(0, Math.min(1, x));
    for (let i = 0; i < p.length; i += 4) {
        const r = p[i], g = p[i + 1], b = p[i + 2];
        const sky = room.id === "math"
            ? clamp((b - 85) / 60) * clamp((b - r + 15) / 32)
            : room.id === "dorm"
                ? clamp((g - 103) / 32) * clamp((b - 85) / 35)
                : clamp((b - 177) / 54) * clamp((b - r + 17) / 30);
        p[i + 3] = sky * 255;
    }
    c.putImageData(pixels, 0, 0);
    if (room.id === "lab") {
        // 与天空同色的玻璃器皿按实际轮廓避让。
        c.globalCompositeOperation = "destination-out";
        c.fill(new Path2D("M380 167 L410 213 L380 261 L349 213Z M466 236h16v11h-16Z M500 226h20v24h-20Z M229 202l18-4 13 50h-21Z"));
    }
    return mask;
}
// 仅绘制窗外天气和极轻的环境浮尘。场景物体由原画画布统一处理。
function paint(canvas, env, time) {
    const c = canvas.getContext("2d");
    const w = canvas.width, h = canvas.height, t = time / 1000;
    const { room, weather, light, custom } = env;
    const sky = room.id === "math" && !custom ? studySky : room.windows;
    const px = (x) => Math.round(x * w / 100), py = (y) => Math.round(y * h / 100);
    const rect = (x, y, a, b, color) => {
        c.fillStyle = color;
        c.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b));
    };
    const shine = (x, y, r, col) => {
        rect(x - r, y, 2 * r + 1, 1, col);
        rect(x, y - r, 1, 2 * r + 1, col);
        rect(x, y, 1, 1, cream$1);
    };
    c.clearRect(0, 0, w, h);
    c.imageSmoothingEnabled = false;
    c.save();
    if (!custom && room.windows.length) {
        c.beginPath();
        for (const poly of sky) {
            poly.forEach(([x, y], i) => i === 0 ? c.moveTo(px(x), py(y)) : c.lineTo(px(x), py(y)));
            c.closePath();
        }
        c.clip();
    }
    if (weather === 3)
        rect(0, 0, w, h, custom ? "#201b7133" : "#18185980");
    if (weather === 1)
        rect(0, 0, w, h, "#416bb12b");
    for (let i = 0; i < 850 && weather !== 0; i++) {
        const s = noise(i + 1213);
        const y = (noise(i) * h + t * (weather === 1 ? 130 + 90 * s : weather === 2 ? 12 + 22 * s : 0)) % h;
        const x = (w + noise(i + 32) * w + (weather === 1 ? -y * .18 : Math.sin(t + i) * 5)) % w;
        if (weather === 1) {
            rect(x, y, 1, 6 * s + 2, "#c5f5ff9e");
            rect(x - 1, y + 6 * s + 2, 1, 3, "#f3ffff85");
        }
        if (weather === 2)
            rect(x, y, 1 + 2 * s, 1 + 2 * s, cream$1);
        if (weather === 3 && i % 3 === 0)
            shine(x, y, Math.sin(t * 3 + i) > .91 ? 1 : 0, i % 2 ? cream$1 : mint$1);
    }
    if (weather === 3) {
        const phase = (t % 4) / 1.2;
        if (phase < 1)
            for (const poly of custom || !sky.length ? [[[12, 65], [85, 6]]] : sky) {
                const xs = poly.map(p => p[0]);
                const x = px(Math.max(...xs) - (Math.max(...xs) - Math.min(...xs)) * phase);
                const y = py(7 + 31 * phase);
                for (let i = 0; i < 24; i++)
                    rect(x + i, y - i * .6, 1, 1, i < 10 ? cream$1 : "#ffd4ea9d");
                shine(x, y, 2, gold$2);
            }
    }
    c.restore();
    if (weather && env.glass) {
        c.globalCompositeOperation = "destination-in";
        c.drawImage(env.glass, 0, 0, w, h);
        c.globalCompositeOperation = "source-over";
    }
    for (let i = 0; i < 22; i++) {
        const x = noise(i + 42) * w + 4 * Math.sin(t + i), y = (h + noise(i + 11) * h - (t * (1 + noise(i) * 5)) % h) % h;
        c.globalAlpha = Math.max(0, Math.sin(i + t) * .42);
        rect(x, y, 1, 1, light === 2 ? gold$2 : cream$1);
    }
    c.globalAlpha = 1;
}

const clamp = (v) => Math.max(0, Math.min(1, v));
const ease = (v) => { const t = clamp(v); return t * t * (3 - 2 * t); };
const restoredAt = (a) => a.time + (a.peak === 1 ? 9600 : 1500 + a.peak * 2600);
function pose(a, now) {
    const rise = a.from + (a.peak - a.from) * ease((now - a.time) / (a.held ? 85 : 190));
    return rise * ease((restoredAt(a) - now) / (a.peak === 1 ? 4100 : 1150 + a.peak * 950));
}
// 慢变化从当前姿态接续。每次轻触另有短促的受力和回弹，满阶停留期间也有反馈。
function actuate(actions, spot, count, time, held = false) {
    const old = actions.find(a => a.spot.id === spot.id && time < restoredAt(a));
    const from = old ? pose(old, time) : 0;
    const peak = Math.max(from, count >= 5 ? 1 : .44 + count * .11);
    const taps = old?.taps.filter(t => time - t < 1350) ?? [];
    if (!held)
        taps.push(time);
    return { spot, time, started: old?.started ?? time, from, peak: old?.peak === 1 && from > .02 ? 1 : peak, held, taps: taps.slice(-8) };
}
// 原画的 760 × 428 参考坐标。矩形仅限定脏区，内部运动与光照在边缘前衰减到零。
// 同一房间的区域互不相交。每个物件按需采样一次，所有帧都从原图计算，绝不累积变形。
const bounds = {
    bloom: [75, 182, 200, 304], crystal: [343, 164, 416, 263], turn: [647, 35, 722, 108],
    settle: [451, 262, 497, 302], glow: [10, 173, 196, 310], cat: [551, 239, 670, 323],
    leaf: [299, 138, 391, 221], depth: [175, 237, 746, 363]
};
const falloff = (x, y) => ease(1 - x * x - y * y);
function patch(c, kind, box) {
    const sx = c.canvas.width / 760, sy = c.canvas.height / 428;
    const left = Math.floor(box[0] * sx), top = Math.floor(box[1] * sy);
    const w = Math.ceil(box[2] * sx) - left, h = Math.ceil(box[3] * sy) - top;
    const source = c.getImageData(left, top, w, h), out = c.createImageData(w, h);
    const src = source.data, dst = out.data;
    // 亚像素取样沿物体内部的局部活动方向，支点和外部背景保持静止。
    function sample(i, u, v) {
        const x = Math.min(w - 1.001, Math.max(0, u)), y = Math.min(h - 1.001, Math.max(0, v));
        const a = Math.floor(x), b = Math.floor(y), fx = x - a, fy = y - b;
        const k = (b * w + a) * 4, l = k + w * 4;
        for (let j = 0; j < 3; j++) {
            const upper = src[k + j] * (1 - fx) + src[k + 4 + j] * fx;
            const lower = src[l + j] * (1 - fx) + src[l + 4 + j] * fx;
            dst[i + j] = upper * (1 - fy) + lower * fy;
        }
    }
    // 按材质保留原来的暗线和反光，不用纯色图形盖住原物。
    function lift(v, d) {
        return d <= 0 ? v + d : v + d * (255 - v) / (255 - v + d * .72);
    }
    function light(i, amount, r, g, b) {
        const shade = amount * (.13 + (dst[i] + dst[i + 1] + dst[i + 2]) / 820);
        dst[i] = lift(dst[i], shade * r);
        dst[i + 1] = lift(dst[i + 1], shade * g);
        dst[i + 2] = lift(dst[i + 2], shade * b);
    }
    function tint(i, mix, r, g, b) {
        dst[i] += (r - dst[i]) * mix;
        dst[i + 1] += (g - dst[i + 1]) * mix;
        dst[i + 2] += (b - dst[i + 2]) * mix;
    }
    // 顺着原画像素网格落笔。碎屑和微粒也写入同一张画布。
    function grain(x, y, width, height, mix, r, g, b) {
        const startX = Math.round(x * sx) - left, startY = Math.round(y * sy) - top;
        for (let v = startY; v < startY + Math.round(sy * height); v++)
            for (let u = startX; u < startX + Math.round(sx * width); u++) {
                if (u >= 0 && u < w && v >= 0 && v < h)
                    tint(4 * (v * w + u), mix, r, g, b);
            }
    }
    let settled = -1;
    return (a, now = 0) => {
        const k = a ? pose(a, now) : 0;
        if (!a || k === 0) {
            settled = -1;
            c.putImageData(source, left, top);
            return;
        }
        const t = (now - a.started) / 1000;
        let push = 0, returning = 0;
        for (const tap of a.taps) {
            const age = (now - tap) / 1000;
            push += (1 - push) * ease(age / .12) * ease((.54 - age) / .42);
            returning += (1 - returning) * ease((age - .12) / .28) * ease((1.32 - age) / .92);
        }
        const impulse = push - .55 * returning, full = ease((k - .88) / .12);
        // 已停稳的物件保留原样，新的点击会立即唤醒它。
        if ((kind === "settle" || kind === "depth") && t > 1.82 && !push && !returning) {
            if (settled === k)
                return;
            settled = k;
        }
        else
            settled = -1;
        const breath = .5 - .5 * Math.cos(t * 2.55), sway = Math.sin(t * 2.4);
        const reach = ease(t / 1.36);
        const drift = push * .88 + returning * .22;
        const sweepX = 17 * Math.sin(t * 2.7) + 14 * impulse;
        dst.set(src);
        for (let row = 0; row < h; row++) {
            const y = (top + row + .5) / sy;
            for (let col = 0; col < w; col++) {
                const x = (left + col + .5) / sx, i = (row * w + col) * 4;
                const r = src[i], g = src[i + 1], b = src[i + 2];
                switch (kind) {
                    case "glow": {
                        const angle = .195 * impulse * falloff((x - 96) / 41, (y - 211) / 36);
                        if (angle)
                            sample(i, col + (y - 193) * sx * angle, row - (x - 89) * sy * angle);
                        const lamp = falloff((x - 95 + 4 * impulse) / 41, (y - 218) / 37);
                        const bounce = falloff((x - 105 + 25 * impulse) / 88, (y - 276) / 32);
                        const beam = falloff((x - 96 + 12 * impulse) / (23 + Math.max(0, y - 223) * .64), (y - 252) / 50);
                        const power = k * (.9 + .08 * sway) + push * .65 + full * .22;
                        light(i, power * (lamp * 1.8 + (beam * .95 + bounce * 1.35) * ease(t / .42)), 166, 103, 36);
                        break;
                    }
                    case "cat": {
                        const back = falloff((x - 629) / 36, (y - 272) / 25);
                        const head = falloff((x - 595) / 26, (y - 278) / 26);
                        const ear = falloff((x - 579) / 12, (y - 268) / 14) - falloff((x - 603) / 12, (y - 265) / 14);
                        const tail = falloff((x - 628) / 22, (y - 298) / 13);
                        const rise = k * (back * (1.1 + 3.1 * breath + full * .45) - head * 1.3);
                        sample(i, col + sx * impulse * (ear * 2.3 - head * 1.6), row + sy * (rise + 2.35 * impulse * (back - head) + tail * returning * 3));
                        const bed = falloff((x - 611) / 58, (y - 282) / 40);
                        light(i, k * (.64 + .25 * breath) * bed, 46, 24, -18);
                        break;
                    }
                    case "leaf": {
                        const lift = falloff((x - 345) / 46, (y - 181) / 43) * ease((218 - y) / 20);
                        if (!lift)
                            break;
                        const amount = k * lift;
                        const rustle = impulse * lift;
                        sample(i, col - sx * (amount * ((x - 345) * .27 + sway * 1.7) + rustle * 5), row + sy * (amount * (8.1 + breath) + rustle * (x - 345) * .17));
                        if (dst[i + 1] > dst[i] && dst[i + 1] > dst[i + 2])
                            light(i, amount * (1.1 + .33 * sway + full * .48 + push), 70, 83, -21);
                        break;
                    }
                    case "settle": {
                        const liquid = clamp((y - 277) * 1.4) * clamp((297 - y) * 1.3) * clamp((19 - Math.hypot(x - 474, y - 281)) * .7);
                        if (!liquid || b <= r)
                            break;
                        const depth = y - 296.6 + 6.1 * reach * (1 - .84 * drift) + .5 * Math.sin(x * 1.53);
                        const sand = ease(depth) * liquid * k;
                        light(i, liquid * k * (1 - sand) * (.4 + .6 * reach), 20, 56, 13);
                        const hue = clamp(1 - depth / 7) * .58 + clamp((b - r) / 480);
                        tint(i, sand, 152 + 99 * hue, 93 + 99 * hue, 64 + 77 * hue);
                        const crest = clamp(1 - Math.abs(y - 281 - (x - 474) * impulse * .18) / 2.6);
                        light(i, liquid * crest * drift, 147, 185, 28);
                        break;
                    }
                    case "depth": {
                        if (r <= g || g <= b || y < 257 || y >= 347)
                            break;
                        const far = y < 297;
                        const lane = (x - 457 + (y - 274) * .11) / (155 + (y - 274) * .64);
                        if (Math.abs(lane) > 1.38)
                            break;
                        // 同一束光先后扫过两排课桌，桌面纹样随透视向远处收窄。
                        const axis = lane - Math.round(lane);
                        const v = far ? (y - 272) / 8 : (y - 319) / 10;
                        const top = falloff(axis / .39, v / 1.75);
                        if (!top)
                            break;
                        const pass = far ? returning : push;
                        const reflection = top * (k * (far ? .42 + reach : 1.3 - .75 * reach) + pass);
                        const glint = falloff((axis + .3 - .55 * (far ? returning : push)) / .2, v / 1.6);
                        const inlay = clamp(1 - Math.abs(Math.abs(axis) * 3.15 + Math.abs(v) * .91 - .8) / .24);
                        tint(i, clamp((pass * .72 + k * .26) * top), 165, 81, 35);
                        light(i, reflection * .64 + glint * (push + returning), 135, 82, 33);
                        tint(i, clamp(inlay * (.85 * k + pass)), 255, 247, 171);
                        break;
                    }
                    case "bloom": {
                        const leftBud = falloff((x - 115) / 26, (y - 244) / 23);
                        const rightBud = falloff((x - 145) / 28, (y - 225) / 26);
                        const flower = Math.max(leftBud, rightBud);
                        if (!flower)
                            break;
                        const grow = (k * .175 + push * .14) * flower;
                        sample(i, col - (x - (leftBud > rightBud ? 115 : 145)) * sx * grow, row + sy * (flower * (impulse * 2.5 + k * 1.4) - (y - (leftBud > rightBud ? 244 : 225)) * grow));
                        if (dst[i + 2] <= dst[i + 1] || dst[i + 2] <= dst[i])
                            break;
                        const wave = .5 + .5 * Math.cos((x + y) * .12 - t * 2.9);
                        const flash = ease(1 - Math.abs(t - .7) * .86);
                        light(i, k * flower * (.66 + wave + flash), 162, 43, 8);
                        dst[i + 1] -= flower * (k * wave * 28 + push * 20 + full * 46);
                        break;
                    }
                    case "turn": {
                        const dx = x - 685, dy = y - 72;
                        const rim = falloff(dx / 36, dy / 36);
                        if (!rim)
                            break;
                        // 外圈和前方的黄铜环不动，只有轴心受力偏转，随后回到支点。
                        const rail = 10.5 - dx * .28 - dx * dx * .006;
                        const core = falloff(dx / 22, dy / 22) * ease((rail - dy - 3) / 5);
                        const spring = impulse * 6.7 + k * (1.7 + 1.8 * sway);
                        if (core)
                            sample(i, col - spring * core * sx, row + spring * core * sy * .15);
                        const glint = clamp(1 - Math.abs(dx + dy * .34 - sweepX) / 7);
                        if (dst[i] > dst[i + 2])
                            light(i, (k * (1 + .46 * sway) + push + glint * (push + returning) * 1.3) * rim, 134, 109, 55);
                        break;
                    }
                    case "crystal": {
                        const dx = x - 380, dy = y - 213;
                        const radius = Math.abs(dx) / 29 + Math.abs(dy) / 44;
                        const facet = clamp((1 - radius) * 9);
                        if (!facet || b + 14 < r)
                            break;
                        // 在原本的蓝色切面内显出节点与连杆，保留经过晶体前方的黄铜环。
                        const seam = clamp(1 - Math.abs(dx * .47 + dy - sweepX) / 10);
                        const u = Math.abs(dx + dy * .67 - Math.round((dx + dy * .67) / 14) * 14);
                        const v = Math.abs(dx - dy * .67 - Math.round((dx - dy * .67) / 14) * 14);
                        const node = clamp(3.7 - u - v), link = clamp(1.75 - Math.min(u, v));
                        const network = facet * clamp((k * 1.55 + push * .45 - radius) * 4);
                        tint(i, facet * k * (.39 + full * .28), 61 + (b - r) * .34, 32 + g * .24, 195 + b * .18);
                        tint(i, network * link * (.52 + full * .28), 103, 234, 253);
                        light(i, facet * (seam * (k + push) + push * .42), 133, 97, 35);
                        tint(i, network * node, 255, 232, 139);
                        break;
                    }
                }
            }
        }
        if (kind === "settle") {
            // 再次触碰时从当前沉积层扬起细粒，松手后按各自深度落回。
            for (let n = 0; n < 38; n++) {
                const dx = (n * 17 % 27) - 13;
                const drop = ease((t - .016 * n) / 1.18) * (1 - drift * (.68 + .06 * (n % 6)));
                const x = 474 + dx + 1.6 * (1 - drop) * Math.sin(t * 3 + n);
                const y = 279 + (n % 6) * (1 - drop) + (14 - .006 * dx * dx - n % 3) * drop;
                grain(x, y, 1.6, 1.4, k * (1 - .43 * drop), 255, 225 - (n % 4) * 15, 128);
            }
        }
        if (kind === "bloom") {
            for (let n = 0; n < 8; n++) {
                const travel = (t - n * .16) / 1.9;
                if (travel < 0 || travel >= 1)
                    continue;
                const alpha = clamp(2 * k - n * .12) * Math.sin(travel * Math.PI);
                const x = (n % 2 ? 145 : 115) + Math.sin(n * 3.31 + travel * 6) * 11 + travel * (n % 2 ? 24 : -23);
                const y = (n % 2 ? 223 : 241) + travel * 56;
                grain(x, y, 4, 3, alpha, 164, 133, 209);
                grain(x + 1, y - 1, 3, 2, alpha, 255, 224, 249);
            }
        }
        c.putImageData(out, left, top);
    };
}
// 底图和可动物件共用一块原生分辨率画布，天气和房间光照在最后统一作用。
function scenePainter(c) {
    const cache = new Map();
    const live = new Set();
    return (actions, now) => {
        for (const kind of live) {
            if (!actions.some(a => a.spot.gesture === kind)) {
                cache.get(kind)();
                live.delete(kind);
            }
        }
        for (const a of actions) {
            const kind = a.spot.gesture, box = bounds[kind];
            if (!box)
                continue;
            let paint = cache.get(kind);
            if (!paint) {
                paint = patch(c, kind, box);
                cache.set(kind, paint);
            }
            paint(a, now);
            live.add(kind);
        }
    };
}

const weatherNames = ["晴朗", "细雨", "飘雪", "星空"], lightNames = ["清晨", "午后", "深夜"];
function WindowPanes({ room, light, weather, changeSky, changeLight }) {
    const panes = room.windows;
    const control = (sky) => {
        const label = sky ? "切换天气" : "切换光影", value = sky ? weatherNames[weather] : lightNames[light];
        return jsxRuntimeExports.jsx("button", { className: "pc-pane", "aria-label": label + " · " + value, onClick: sky ? changeSky : changeLight });
    };
    return jsxRuntimeExports.jsx(jsxRuntimeExports.Fragment, { children: panes.map((poly, i) => {
            const xs = poly.map(([x]) => x), ys = poly.map(([, y]) => y);
            const l = Math.min(...xs), t = Math.min(...ys), w = Math.max(...xs) - l, h = Math.max(...ys) - t;
            const clipPath = "polygon(" + poly.map(([x, y]) => (x - l) * 100 / w + "% " + (y - t) * 100 / h + "%").join(",") + ")";
            return jsxRuntimeExports.jsx("div", { className: "pc-window", style: { left: l + "%", top: t + "%", width: w + "%", height: h + "%", clipPath }, children: panes.length === 1 ? jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [control(true), control(false)] }) : control(i % 2 === 0) }, i);
        }) });
}
const chalkKey = "arcana.study.chalk.v1";
function Chalkboard({ sound, begin, flourish }) {
    const board = reactExports.useRef(null), pen = reactExports.useRef(null);
    const history = reactExports.useRef([]);
    const [eraser, rub] = reactExports.useState(false), [tools, show] = reactExports.useState(false);
    const strokes = reactExports.useRef(0);
    const ctx = () => board.current.getContext("2d", { willReadFrequently: true });
    reactExports.useEffect(() => {
        let saved = "";
        try {
            saved = localStorage.getItem(chalkKey) ?? "";
        }
        catch {
            return;
        }
        if (!saved.startsWith("data:image/png;base64,"))
            return;
        const image = new Image();
        image.onload = () => { if (board.current && !history.current.length)
            ctx().drawImage(image, 0, 0); };
        image.src = saved;
        return () => { image.onload = null; };
    }, []);
    function save() {
        try {
            localStorage.setItem(chalkKey, board.current.toDataURL());
        }
        catch { /* 本次会话仍可书写。 */ }
    }
    function checkpoint() {
        const c = ctx();
        history.current.push(c.getImageData(0, 0, c.canvas.width, c.canvas.height));
        if (history.current.length > 10)
            history.current.shift();
    }
    function undo() {
        const last = history.current.pop();
        if (last) {
            ctx().putImageData(last, 0, 0);
            save();
        }
    }
    function point(e) {
        const canvas = e.currentTarget, r = canvas.getBoundingClientRect();
        return { x: Math.round((e.clientX - r.left) * canvas.width / r.width), y: Math.round((e.clientY - r.top) * canvas.height / r.height) };
    }
    function draw(e) {
        const p = pen.current;
        if (!p || p.id !== e.pointerId)
            return;
        const { x, y } = point(e), c = ctx();
        const span = Math.max(1, Math.abs(x - p.x), Math.abs(y - p.y));
        c.fillStyle = "#fffbe2";
        for (let j = 1; j <= span; j++) {
            const u = Math.round(p.x + (x - p.x) * j / span), v = Math.round(p.y + (y - p.y) * j / span);
            if (p.erase)
                c.clearRect(u - 10, v - 8, 21, 17);
            else {
                c.globalAlpha = .68 + ((u * 7 + v * 13) & 7) * .04;
                c.fillRect(u - 1, v - 1, 3, 3);
                if ((u + v) % 4 === 0) {
                    c.globalAlpha = .33;
                    c.fillRect(u + 1, v + 2, 1, 1);
                }
            }
        }
        c.globalAlpha = 1;
        p.x = x;
        p.y = y;
    }
    function end(e) {
        if (pen.current?.id !== e.pointerId)
            return;
        if (!pen.current.erase && ++strokes.current % 7 === 0)
            flourish();
        pen.current = null;
        save();
    }
    // 触屏快速写完一笔后，浏览器偶尔会略过紧接着的 click。
    function tool(label, run, pressed) {
        return jsxRuntimeExports.jsx("button", { "aria-pressed": pressed, onClick: e => { if (e.detail === 0)
                run(); }, onPointerDown: e => { if (e.isPrimary && e.button === 0)
                e.currentTarget.setPointerCapture(e.pointerId); }, onPointerUp: e => {
                if (!e.isPrimary || e.button !== 0 || !e.currentTarget.hasPointerCapture(e.pointerId))
                    return;
                const r = e.currentTarget.getBoundingClientRect();
                if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom)
                    run();
            }, children: label });
    }
    return jsxRuntimeExports.jsxs("div", { className: "pc-slate", onBlur: e => { if (!e.currentTarget.contains(e.relatedTarget))
            show(false); }, children: [jsxRuntimeExports.jsx("canvas", { width: 392, height: 204, ref: board, tabIndex: 0, "aria-label": "\u9ED1\u677F\uFF0C\u62D6\u52A8\u5199\u5B57\uFF0C\u53F3\u952E\u64E6\u9664", className: eraser ? "rub" : "", onContextMenu: e => e.preventDefault(), onFocus: () => show(true), onKeyDown: e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
                    e.preventDefault();
                    undo();
                } }, onPointerDown: e => {
                    if (!e.isPrimary || ![0, 2, 5].includes(e.button))
                        return;
                    e.preventDefault();
                    begin();
                    show(true);
                    e.currentTarget.focus({ preventScroll: true });
                    e.currentTarget.setPointerCapture(e.pointerId);
                    checkpoint();
                    pen.current = { ...point(e), id: e.pointerId, erase: eraser || e.button !== 0 };
                    sound.tap("chalk");
                    draw(e);
                }, onPointerMove: draw, onPointerUp: end, onPointerCancel: end, onLostPointerCapture: end }), tools && jsxRuntimeExports.jsxs("div", { className: "pc-chalk-tools", onMouseDown: e => e.preventDefault(), children: [tool(eraser ? "粉笔" : "板擦", () => rub(!eraser), eraser), tool("撤销", undo), tool("擦干净", () => { checkpoint(); ctx().clearRect(0, 0, 392, 204); save(); rub(false); sound.tap("chalk"); })] })] });
}

// 与场景统一使用 760 × 428 的网格。环境细节独立于窗外天气，均受房间光影影响。
const marks = {
    lab: ["0001000", "0012100", "0112110", "1222221", "0112110", "0012100", "0001000"],
    dorm: ["0100000110", "0110022221", "0111222211", "0110021110", "0100000100"],
    classroom: ["00000110", "00011210", "00122110", "01221100", "01110000", "10000000"]
};
function paintLife(canvas, id, now, age) {
    const c = canvas.getContext("2d"), t = now / 1000;
    c.clearRect(0, 0, 760, 428);
    function rect(x, y, w, h, color, alpha) {
        c.globalAlpha = Math.min(1, Math.max(0, alpha));
        c.fillStyle = color;
        c.fillRect(Math.round(x), Math.round(y), w, h);
    }
    if (id === "lab") {
        for (let i = 0; i < 5; i++) {
            const u = (t * .57 + i * .2) % 1;
            rect(474 + 9 * Math.sin(i * 19 + u * 2), 294 - u * 14, 1 + i % 2, 1 + i % 2, "#ccffff", .8 * Math.sin(u * Math.PI));
        }
        const a = t * .72, x = 380 + 64 * Math.cos(a), y = 214 + 64 * Math.sin(a);
        for (let j = 0; j < 2; j++)
            rect(x - j * 2, y - (1 - j) * 2, 1 + j * 4, 5 - j * 4, "#fffcc2", .46 + .4 * Math.cos(t * 4));
    }
    else if (id === "dorm") {
        for (let i = 0; i < 3; i++) {
            const u = (t * .28 + i / 3) % 1, n = 3 + Math.round(u * 3);
            const x = 590 + u * 17 + Math.sin(u * 7) * 4, y = 259 - u * 41, a = .83 * Math.sin(u * Math.PI);
            rect(x, y, n, 1, "#fff9d6", a);
            rect(x, y + n - 1, n, 1, "#fff9d6", a);
            for (let j = 1; j < n - 1; j++)
                rect(x + n - j - 1, y + j, 1, 1, "#fff9d6", a);
        }
    }
    else if (id === "math") {
        // 五盏灯错开明暗，光晕留在房间的昼夜滤镜下。
        for (const [x, y, r] of [[69, 71, 34], [235, 72, 26], [736, 46, 25], [234, 259, 31], [509, 262, 31]]) {
            const glow = c.createRadialGradient(x, y, 3, x, y, r);
            glow.addColorStop(0, "#fffbb0");
            glow.addColorStop(.46, "#ffb42e96");
            glow.addColorStop(1, "#ff9a0000");
            c.globalAlpha = .29 + .16 * Math.sin(t * 2 + x) + .055 * Math.sin(t * 5 + y);
            c.fillStyle = glow;
            c.fillRect(x - r, y - r, r * 2, r * 2);
        }
        // 在茶杯原有的白汽上方延续两缕逐渐散开的热气。
        for (let i = 0; i < 2; i++)
            for (let j = 0; j < 11; j++) {
                const u = (t * .31 + i * .5 + j * .018) % 1;
                const x = 231 + Math.sin(10 * u + t * 1.9 + i) * 3 + u * (i ? 6 : -4);
                rect(x, 331 - 37 * u, 2, 2, "#fff6cf", .75 * Math.sin(Math.PI * u) * Math.sin(Math.PI * j / 11));
            }
        // 桌上只保留玻璃反光与匙柄的星点。
        const pulse = Math.max(0, Math.sin(t * 1.2)) ** 5;
        rect(322, 300, 30, 13, "#75ffdf", .19 * pulse);
        const glint = Math.max(0, Math.sin(t * 1.35 + 3)) ** 12;
        rect(425, 308, 9, 1, "#fffdd7", glint);
        rect(429, 304, 1, 9, "#fffdd7", glint);
        for (let i = 0; i < 6; i++) {
            const u = (t * .105 + i / 6) % 1, x = 282 + i * 57 + 14 * Math.sin(i + u * 10), y = 38 + u * 167;
            const alpha = .86 * Math.sin(u * Math.PI), w = 2 + Math.round(Math.cos(i + u * 20));
            rect(x - w, y, w * 2, 2, "#ffcd26", alpha);
            rect(x - 1, y + 2, 3, 1, "#ff9e10", alpha);
            rect(x + 1, y + 3, 1, 2, "#b75312", alpha);
        }
        for (let i = 0; i < 3; i++) {
            const u = (t * .12 + i / 3) % 1, x = 57 + i * 295 + 12 * Math.sin(u * 8 + i), y = 18 + u * (i === 1 ? 216 : 367);
            const a = .9 * Math.sin(u * Math.PI);
            rect(x - 3, y, 6, 2, "#ffb01e", a);
            rect(x - 2, y + 2, 4, 1, "#ffdf37", a);
            rect(x, y + 3, 1, 2, "#bc640c", a);
        }
    }
    else if (id === "classroom") {
        for (let i = 0; i < 13; i++) {
            const u = (t * .09 + i * .37) % 1;
            rect(66 + (i * 47) % 216 + u * 35, 306 - u * 109, i % 2 + 1, 2, "#fffccb", .57 * Math.sin(u * Math.PI));
        }
    }
    if (age >= 0 && age < 5000 && Object.hasOwn(marks, id)) {
        const motif = marks[id];
        const [x0, y0, dir, color] = id === "lab" ? [380, 198, 1, "#91ddff"] :
            id === "dorm" ? [590, 252, -1, "#ffac60"] : [335, 184, 1, "#a7ce52"];
        for (let n = 0; n < 5; n++) {
            const u = age / 3700 - n * .08;
            if (u <= 0 || u >= 1)
                continue;
            const alpha = Math.min(1, Math.sin(u * Math.PI) * 2.2);
            const x = x0 + dir * (u * 156 + Math.sin(u * 6 + n) * 18), y = y0 - u * 60 - 58 * Math.sin(u * Math.PI) + n * 5;
            const size = n === 0 ? 2 : 1;
            motif.forEach((row, j) => {
                for (let i = 0; i < row.length; i++)
                    if (row[i] !== "0") {
                        const flip = id === "classroom" ? Math.cos(u * 18) : dir;
                        rect(x + (i - row.length / 2) * size * flip, y + j * size + Math.sin(i * .6 + u * 13) * .85, size, size, row[i] === "1" ? color : "#fff9cc", alpha);
                    }
            });
            for (let i = 1; i <= 4; i++)
                rect(x - dir * i * 5, y + 6 + 3 * Math.sin(u * 12 - i), 1, 1, "#fff7d9", alpha * (1 - i / 5));
        }
    }
    c.globalAlpha = 1;
}

// 以桌面原画的像素为单位。只画活动部分，透明帧直接透出原图。
function paintDetail(c, img, inverse, t) {
    c.clearRect(0, 0, 152, 102);
    if (!img.naturalWidth)
        return;
    c.save();
    if (inverse) {
        // 光沿钥匙齿移到匙柄，末端闪一下。
        const u = (t % 4.8) / 1.65;
        if (u < 1) {
            c.globalAlpha = Math.sin(Math.PI * u);
            c.fillStyle = "#fffbd9";
            for (let i = 0; i < 6; i++)
                c.fillRect(45 + Math.round(44 * u) - i, 48 + i - Math.round(2 * u), 3, 1);
            const r = Math.round(7 * Math.max(0, 1 - Math.abs(u - .82) * 6));
            if (r > 0) {
                c.fillRect(85 - r, 41, 2 * r + 1, 2);
                c.fillRect(85, 41 - r, 2, 2 * r + 1);
                c.fillRect(84, 40, 4, 4);
            }
        }
    }
    else {
        const u = (t % 5.4) / 2.1;
        if (u < 1) {
            // 飞轮从侧面看是椭圆，手柄沿轮缘转一圈后停在原处。
            const angle = .56 + Math.PI * (1 - Math.cos(u * Math.PI));
            const x = Math.round(114 + 5 * Math.cos(angle)), y = Math.round(41 + 16 * Math.sin(angle));
            c.fillStyle = "rgba(109,255,224," + (.24 * Math.sin(u * Math.PI)) + ")";
            for (let i = 0; i < 27; i++)
                c.fillRect(29 + Math.round(u * 51) - Math.floor(i / 4), 22 + i, 6, 1);
            // 用轮缘上半圈和相邻墙面补上手柄移走后露出的区域。
            c.save();
            c.translate(0, 82);
            c.scale(1, -1);
            c.drawImage(img, 805, 662, 30, 12, 118, 26, 30, 12);
            c.restore();
            c.strokeStyle = "#de881b";
            c.lineWidth = 3;
            c.beginPath();
            c.moveTo(117, 41);
            c.lineTo(x + 2, y);
            c.stroke();
            c.beginPath();
            c.roundRect(x, y - 4, 27, 9, 4);
            c.clip();
            c.drawImage(img, 805, 681, 27, 9, x, y - 4, 27, 9);
        }
    }
    c.restore();
}

const term = (n, s) => (n === 1 ? "" : n) + s;
function Step({ title, children, note }) {
    return jsxRuntimeExports.jsxs("li", { children: [jsxRuntimeExports.jsx("h4", { children: title }), jsxRuntimeExports.jsx("div", { className: "md-equation", children: children }), jsxRuntimeExports.jsx("p", { children: note })] });
}
function PowerSteps() {
    const [fourth, setFourth] = reactExports.useState(false);
    const power = fourth ? "A⁴" : "A³";
    const { a, b } = fourth ? lower(2, 1) : { a: 2, b: 1 };
    const next = lower(a, b);
    return jsxRuntimeExports.jsxs("div", { "aria-live": "polite", children: [jsxRuntimeExports.jsxs("div", { className: "md-question", children: ["\u5DF2\u77E5 A\u00B2 = 2A + I\uFF0C\u6C42 ", power, "\u3002", fourth && jsxRuntimeExports.jsxs("span", { children: ["\u4E0A\u4E00\u6B65\u5F97\u5230 A\u00B3 = ", a, "A + ", b, "I\u3002"] })] }), jsxRuntimeExports.jsxs("ol", { children: [jsxRuntimeExports.jsxs(Step, { title: "\u518D\u4E58\u4E00\u4E2A A", note: jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: ["\u5355\u4F4D\u77E9\u9635 I \u4E58 A \u8FD8\u662F A\uFF0C\u522B\u6F0F\u6389\u6700\u540E\u7684 ", jsxRuntimeExports.jsx("b", { children: term(b, "A") }), "\u3002"] }), children: [power, " = (", a, "A + ", term(b, "I"), ")A ", jsxRuntimeExports.jsxs("span", { children: ["= ", a, "A\u00B2 + ", jsxRuntimeExports.jsx("b", { children: term(b, "A") })] })] }), jsxRuntimeExports.jsxs(Step, { title: "\u628A\u6BCF\u4E2A A\u00B2 \u6362\u6389", note: jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: ["\u4E00\u4EFD A\u00B2 \u53EF\u4EE5\u6362\u6210\u4E24\u4EFD A \u548C\u4E00\u4EFD I\u3002\u8FD9\u91CC\u6709 ", a, " \u4EFD\u3002"] }), children: [a, jsxRuntimeExports.jsx("em", { children: "A\u00B2" }), " + ", term(b, "A"), " ", jsxRuntimeExports.jsxs("span", { children: ["= ", a, "(", jsxRuntimeExports.jsx("em", { children: "2A + I" }), ") + ", term(b, "A")] })] }), jsxRuntimeExports.jsxs(Step, { title: "\u5206\u8FDB\u4E24\u4E2A\u62BD\u5C49", note: jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: ["\u84DD\u683C\u6536 ", 2 * a, " + ", b, " = ", next.a, " \u4EFD A\uFF0C\u91D1\u683C\u6536 ", next.b, " \u4EFD I\u3002"] }), children: [jsxRuntimeExports.jsxs("b", { children: [2 * a, "A + ", term(b, "A")] }), " + ", jsxRuntimeExports.jsxs("em", { children: [a, "I"] }), " ", jsxRuntimeExports.jsxs("span", { children: ["= ", jsxRuntimeExports.jsxs("b", { children: [next.a, "A"] }), " + ", jsxRuntimeExports.jsxs("em", { children: [next.b, "I"] })] })] })] }), jsxRuntimeExports.jsxs("div", { className: "md-answer", children: [jsxRuntimeExports.jsxs("span", { children: [power, " = ", next.a, "A + ", next.b, "I"] }), jsxRuntimeExports.jsx("button", { onClick: () => setFourth(!fourth), children: fourth ? "回到 A³" : "再看 A⁴ →" })] })] });
}
function InverseSteps() {
    return jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [jsxRuntimeExports.jsxs("div", { className: "md-question", children: ["\u5DF2\u77E5 M\u00B2 \u2212 3M \u2212 10I = O\uFF0C", jsxRuntimeExports.jsx("span", { className: "md-goal", children: "\u6C42 (M \u2212 I)\u207B\u00B9\u3002" })] }), jsxRuntimeExports.jsxs("ol", { children: [jsxRuntimeExports.jsxs(Step, { title: "\u5148\u79FB\u9879\uFF0C\u7559\u4E0B\u80FD\u66FF\u6362\u7684\u90E8\u5206", note: "O \u662F\u96F6\u77E9\u9635\u3002\u4E24\u8FB9\u90FD\u52A0\u4E0A 10I\uFF0C\u5C31\u5F97\u5230\u8FD9\u4E2A\u7B49\u5F0F\u3002", children: [jsxRuntimeExports.jsx("b", { children: "M\u00B2 \u2212 3M" }), " = 10I"] }), jsxRuntimeExports.jsxs(Step, { title: "\u4FDD\u7559 M \u2212 I\uFF0C\u53E6\u4E00\u4E2A\u56E0\u5B50\u600E\u4E48\u627E\uFF1F", note: "\u5DF2\u6709 \u2212M\uFF0C\u8FD8\u5DEE \u22122M \u624D\u80FD\u51D1\u6210 \u22123M\uFF0C\u6240\u4EE5\u914D M \u2212 2I\u3002", children: [jsxRuntimeExports.jsxs("span", { children: ["(", jsxRuntimeExports.jsx("em", { children: "M \u2212 2I" }), ")(M \u2212 I)"] }), " ", jsxRuntimeExports.jsxs("span", { children: ["= ", jsxRuntimeExports.jsx("b", { children: "M\u00B2 \u2212 3M" }), " + 2I"] })] }), jsxRuntimeExports.jsxs(Step, { title: "\u628A\u4E58\u79EF\u51D1\u6210\u5355\u4F4D\u77E9\u9635 I", note: "\u4E58\u79EF\u662F 12I\uFF0C\u628A\u5DE6\u8FB9\u7684\u56E0\u5B50\u9664\u4EE5 12\uFF0C\u4E58\u79EF\u5C31\u53D8\u6210 I\u3002", children: [jsxRuntimeExports.jsxs("span", { children: [jsxRuntimeExports.jsx("b", { children: "10I" }), " + 2I = 12I"] }), jsxRuntimeExports.jsxs("div", { children: [jsxRuntimeExports.jsxs("span", { className: "md-frac", children: [jsxRuntimeExports.jsx("span", { children: "M \u2212 2I" }), jsxRuntimeExports.jsx("span", { children: "12" })] }), " (M \u2212 I) = I"] })] })] }), jsxRuntimeExports.jsx("div", { className: "md-answer", children: jsxRuntimeExports.jsxs("span", { children: ["(M \u2212 I)\u207B\u00B9 = ", jsxRuntimeExports.jsxs("span", { className: "md-frac", children: [jsxRuntimeExports.jsx("span", { children: "1" }), jsxRuntimeExports.jsx("span", { children: "12" })] }), " (M \u2212 2I)"] }) })] });
}
function DetailMotion({ inverse }) {
    const ref = reactExports.useRef(null);
    reactExports.useLayoutEffect(() => {
        const canvas = ref.current, c = canvas.getContext("2d");
        const img = canvas.parentElement.querySelector("img");
        const start = performance.now();
        let raf = 0, last = -Infinity;
        function frame(now) {
            raf = requestAnimationFrame(frame);
            if (now - last < 40)
                return;
            last = now;
            paintDetail(c, img, inverse, (now - start) / 1000);
        }
        raf = requestAnimationFrame(frame);
        return () => cancelAnimationFrame(raf);
    }, [inverse]);
    return jsxRuntimeExports.jsx("canvas", { width: inverse ? 139 : 152, height: 102, ref: ref, "aria-hidden": "true" });
}
function Sheet({ action, image, close, paused }) {
    const ref = reactExports.useRef(null);
    reactExports.useLayoutEffect(() => {
        const dialog = ref.current;
        dialog.showModal();
        return () => dialog.close();
    }, []);
    const inverse = action.kind === "inverse";
    return jsxRuntimeExports.jsx("dialog", { className: "md-sheet", ref: ref, "aria-label": action.term + "解题过程", onClick: e => { if (e.target === e.currentTarget)
            close(); }, children: jsxRuntimeExports.jsxs("article", { children: [jsxRuntimeExports.jsx("button", { className: "md-close", "aria-label": "\u6536\u8D77\u89E3\u9898\u8FC7\u7A0B", onClick: close, children: "\u00D7" }), jsxRuntimeExports.jsxs("header", { children: [jsxRuntimeExports.jsxs("div", { className: "md-picture", children: [jsxRuntimeExports.jsx("img", { src: image, alt: action.label, draggable: false, style: { width: 10000 / action.w + "%", left: (50 - action.x * 100 / action.w) + "%", top: (50 - action.y * 100 / action.h) + "%", height: 10000 / action.h + "%" } }), !paused && jsxRuntimeExports.jsx(DetailMotion, { inverse: inverse })] }), jsxRuntimeExports.jsxs("div", { children: [jsxRuntimeExports.jsx("small", { children: inverse ? "求逆 · 第 48 页例 1" : "矩阵降幂　·　随手练 05" }), jsxRuntimeExports.jsx("h3", { children: inverse ? "凑出单位矩阵 I" : "乘一步，降一次" }), jsxRuntimeExports.jsx("p", { children: inverse ? "找一把钥匙，乘上 M − I 恰好得到 I。" : "只要出现 A²，就用题目给的等式把它换掉。" })] })] }), inverse ? jsxRuntimeExports.jsx(InverseSteps, {}) : jsxRuntimeExports.jsx(PowerSteps, {})] }) });
}
function MathDesk({ action, active, open, close, sound, image, paused }) {
    return jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [jsxRuntimeExports.jsx("button", { className: "md-target", "data-kind": action.kind, "aria-label": action.label + "，查看" + action.term + "解题过程", "aria-haspopup": "dialog", "aria-expanded": active, onClick: () => { sound.tap(action.soundType); open(); }, style: { left: action.x + "%", top: action.y + "%", width: action.w + "%", height: action.h + "%" } }), active && jsxRuntimeExports.jsx(Sheet, { action, image, close, paused })] });
}

const limit$1 = (n) => Math.max(0, Math.min(1, n));
const ink$1 = "#111831", bronze = "#975032", gold$1 = "#ffbf53", glint = "#fff4bb", aqua = "#78ffec";
function brush(c) {
    c.clearRect(0, 0, c.canvas.width, c.canvas.height);
    function rect(x, y, w, h, color) {
        c.fillStyle = color;
        c.fillRect(Math.round(x), Math.round(y), w, h);
    }
    function disk(x, y, r, color) {
        for (let j = -r; j <= r; j++) {
            const dx = Math.floor(Math.sqrt(r * r - j * j));
            rect(x - dx, y + j, dx * 2 + 1, 1, color);
        }
    }
    return { rect, disk };
}
// 镜身上的调焦轮和透射光跟着原图走，镜面可以独立避开屏幕边缘。
function focusWheel(c, angle, focus) {
    const { disk, rect } = brush(c);
    disk(13, 8, 8, ink$1);
    disk(13, 8, 6, bronze);
    disk(13, 7, 5, gold$1);
    for (let j = 0; j < 6; j++) {
        const a = angle + j * Math.PI / 3;
        rect(12 + 5 * Math.cos(a), 7 + 5 * Math.sin(a), 2, 2, j === 0 ? glint : "#85502d");
    }
    disk(13, 8, 2, ink$1);
    rect(12, 6, 2, 2, glint);
    rect(23, 34, 15, 2, "#45d7ff");
    rect(26, 33, 9, 2, "#fffef0");
    c.globalAlpha = focus * .6;
    rect(28, 27, 5, 6, "#93ffff");
    rect(26, 31, 9, 2, "#93ffff");
    c.globalAlpha = 1;
}
function focusFrame(c, focus, angle, accent) {
    const { disk, rect } = brush(c);
    // 黄铜表圈、珐琅内圈与深蓝镜片。用错开一两格的同心圆表现左上方来光。
    disk(72, 73, 70, ink$1);
    disk(72, 72, 68, bronze);
    disk(72, 70, 67, gold$1);
    disk(71, 69, 65, glint);
    disk(72, 71, 64, "#db893e");
    disk(72, 72, 62, ink$1);
    disk(72, 72, 60, "#48759a");
    disk(72, 73, 58, "#192744");
    disk(72, 73, 55, "#35899b");
    disk(72, 71, 54, "#195475");
    disk(72, 69, 51, "#15395b");
    disk(72, 66, 46, "#102b4b");
    for (let i = 0; i < 48; i++) {
        const a = i * Math.PI / 24 + angle * .085;
        const x = Math.cos(a), y = Math.sin(a);
        rect(71 + 57 * x, 71 + 57 * y, 2, 2, i % 3 ? "#638aa8" : glint);
        if (i % 3 === 0)
            rect(71 + 54 * x, 71 + 54 * y, 2, 2, gold$1);
    }
    for (const side of [-1, 1]) {
        const x = 72 + side * 65;
        disk(x, 72, 5, ink$1);
        disk(x, 72, 3, gold$1);
        rect(x - 2, 70, 4, 2, glint);
        rect(x - 2, 72, 5, 1, bronze);
        rect(71, 72 + side * 34, 3, 1, "#37647a");
        rect(71 + side * 45, 72, 6, 1, "#3f829b");
    }
    for (let i = 0; i < 11; i++) {
        const a = .46 + i * .053 + accent * .22;
        rect(70 - 65 * Math.cos(a), 70 - 65 * Math.sin(a), 4, 4, "#fffad5");
        if (i < 7)
            rect(71 - 50 * Math.cos(a), 71 - 50 * Math.sin(a), 3, 2, "#77d8e4");
    }
    // 上下两把钥匙共用轮廓，只有中间的一齿反向。调焦时两侧的色散逐渐合拢。
    for (const side of [-1, 1]) {
        const y = 72 + side * 19, offset = (1 - focus) * 6, tip = side < 0 ? y + 2 : y - 13;
        for (const ghost of [-1, 1, 0]) {
            if (ghost && offset < .5)
                continue;
            const dx = ghost * offset, dy = ghost * offset * .6;
            const metal = ghost ? (ghost < 0 ? "#52ffff" : "#f78fa1") : gold$1;
            c.globalAlpha = ghost ? .36 : .5 + .5 * focus;
            if (!ghost) {
                rect(50, y - 5, 61, 12, ink$1);
                rect(95, y, 13, 15, ink$1);
                rect(76, tip - 2, 13, 16, ink$1);
                disk(43, y + 1, 15, ink$1);
            }
            rect(50 + dx, y - 3 + dy, 59, 8, metal);
            rect(97 + dx, y + dy, 9, 13, metal);
            rect(78 + dx, tip + dy, 9, 11, metal);
            disk(43 + dx, y + dy, 13, metal);
            disk(43 + dx, y + dy, 7, "#102b4b");
        }
        c.globalAlpha = .5 + .5 * focus;
        rect(56, y - 3, 52, 2, glint);
        rect(56, y + 3, 53, 2, bronze);
        rect(97, y + 3, 9, 10, bronze);
        rect(97, y + 2, 7, 9, gold$1);
        rect(97, y + 3, 2, 7, glint);
        rect(78, tip, 9, 11, bronze);
        rect(78, tip, 7, 10, gold$1);
        rect(78, tip, 2, 10, glint);
        rect(78, tip, 8, 2, glint);
        rect(57, y - 6, 7, 14, bronze);
        rect(57, y - 6, 5, 12, gold$1);
        rect(57, y - 6, 2, 10, glint);
        rect(67, y, 8, 1, "#df8937");
        rect(89, y, 13, 1, "#df8937");
        rect(38, y - 12, 10, 2, glint);
        rect(31, y - 5, 2, 9, glint);
        rect(38, y + 11, 11, 2, bronze);
        rect(34, y - 10, 2, 7, "#ffffef");
        rect(32, y - 8, 6, 2, "#ffffef");
        c.globalAlpha = limit$1((focus - .7) * 4);
        const cy = y - side * 10, r = 9 + Math.round(accent * 3);
        for (const i of [-1, 1])
            for (const j of [-1, 1]) {
                rect(82 + i * r - (i > 0 ? 4 : 0), cy + j * 7, 5, 2, aqua);
                rect(82 + i * r - (i > 0 ? 1 : 0), cy + j * 7 - (j > 0 ? 2 : 0), 2, 4, aqua);
            }
    }
    c.globalAlpha = 1;
    // 三颗指示灯与三次轻点共用同一条焦距刻度。
    for (let i = 0; i < 3; i++) {
        const x = 61 + i * 11, lit = focus > [.25, .58, .92][i];
        disk(x, 114, 4, ink$1);
        disk(x, 114, 3, lit ? "#239eb0" : "#42637f");
        disk(x, 113, 2, lit ? aqua : "#213953");
        if (lit)
            rect(x - 1, 112, 2, 2, "#edffff");
    }
}

const limit = (n) => Math.max(0, Math.min(1, n));
function Microscope({ action, sound, paused, active, open, close, viewportX }) {
    const canvas = reactExports.useRef(null), wheel = reactExports.useRef(null);
    const state = reactExports.useRef({ last: -Infinity, focus: 0, goal: 0, angle: 0, count: 0, frame: 0, timer: 0 });
    const drag = reactExports.useRef(null);
    reactExports.useLayoutEffect(() => {
        const s = state.current;
        if (!active) {
            drag.current = null;
            s.last = -Infinity;
            s.focus = s.angle = s.count = s.goal = 0;
            return;
        }
        paint();
        return () => { cancelAnimationFrame(s.frame); clearTimeout(s.timer); };
    }, [active]);
    function paint() {
        const s = state.current;
        const age = performance.now() - s.last;
        const settled = paused || age >= 800;
        s.focus = settled ? s.goal : s.focus + (s.goal - s.focus) * .18;
        const target = s.focus * 2.3 + s.count * .75;
        s.angle = settled ? target : s.angle + (target - s.angle) * .25;
        focusWheel(wheel.current.getContext("2d"), s.angle, s.focus);
        focusFrame(canvas.current.getContext("2d"), s.focus, s.angle, paused ? 0 : limit(1 - age / 520));
        if (!settled)
            s.frame = requestAnimationFrame(paint);
    }
    function tap() {
        const s = state.current, now = performance.now();
        clearTimeout(s.timer);
        cancelAnimationFrame(s.frame);
        s.count = now - s.last < 1350 ? s.count + 1 : 1;
        s.goal = s.count === 1 ? .36 : s.count === 2 ? .67 : 1;
        s.last = now;
        sound.tap(action.soundType, Math.min(5, s.count));
        if (active)
            paint();
        else
            open();
    }
    function release() {
        drag.current = null;
        const s = state.current;
        s.last = performance.now();
        s.timer = window.setTimeout(close, 5800);
    }
    function adjust(e) {
        const d = drag.current, s = state.current;
        if (!d || d.id !== e.pointerId)
            return;
        const dy = (d.y - e.clientY) / e.currentTarget.clientHeight;
        if (Math.abs(dy) < .01)
            return;
        const goal = limit(d.start + dy * 3.8);
        if (Math.round(goal * 5) !== Math.round(s.goal * 5))
            sound.tap(action.soundType, 1 + Math.round(goal * 4));
        s.goal = goal;
        s.last = performance.now();
        cancelAnimationFrame(s.frame);
        paint();
    }
    return jsxRuntimeExports.jsxs("div", { className: "pc-scope", "data-open": active || undefined, style: { left: action.x + "%", top: action.y + "%", "--scope-x": viewportX === undefined ? undefined : viewportX + "px" }, onPointerDown: e => {
            if (e.button !== 0 || !e.isPrimary)
                return;
            e.currentTarget.setPointerCapture(e.pointerId);
            const start = active ? state.current.goal : .36;
            tap();
            drag.current = { id: e.pointerId, y: e.clientY, start };
        }, onPointerMove: adjust, onLostPointerCapture: e => { if (drag.current?.id === e.pointerId)
            release(); }, children: [jsxRuntimeExports.jsxs("div", { className: "pc-scope-view", "aria-hidden": "true", children: [jsxRuntimeExports.jsx("canvas", { ref: wheel, className: "pc-wheel", width: 40, height: 40 }), jsxRuntimeExports.jsx("i", { className: "pc-arm" }), jsxRuntimeExports.jsxs("div", { className: "pc-optic", children: [jsxRuntimeExports.jsx("canvas", { ref: canvas, width: 144, height: 144 }), jsxRuntimeExports.jsxs("span", { children: [action.term, jsxRuntimeExports.jsx("i", {}), action.meaning] })] })] }), jsxRuntimeExports.jsx("button", { className: "pc-prop", "aria-label": action.label + " · " + action.term, "aria-expanded": active, "aria-description": action.hint + "，点空白处收起", onClick: e => { if (!e.detail) {
                    tap();
                    release();
                } } })] });
}

const props = {
    lab: [
        { kind: "vials", name: "试管架", x: 307, y: 284, w: 55, h: 42, sound: "glass" },
        { kind: "atlas", name: "蓝皮书", x: 536, y: 313, w: 75, h: 35, sound: "paper" }
    ],
    dorm: [
        { kind: "score", name: "摊开的书", x: 120, y: 280, w: 73, h: 32, sound: "paper" },
        { kind: "flowers", name: "床边小花", x: 263, y: 266, w: 62, h: 70, sound: "fur" }
    ],
    classroom: [
        { kind: "orrery", name: "书架上的星仪", x: 728, y: 75, w: 57, h: 56, sound: "brass" },
        { kind: "paper", name: "右前方的课桌", x: 639, y: 337, w: 112, h: 44, sound: "wood" }
    ]
};
function knock(list, p, now) {
    const last = list.get(p);
    const count = last && now - last.time < 1200 ? last.count % 5 + 1 : 1;
    // 持续连点只刷新近处的反馈，不把飞行中的画面拉回起点。
    let start = last?.start ?? -Infinity;
    if (count === 3 && now - start > 3400)
        start = now;
    list.set(p, { time: now, count, start });
    return count;
}
const ink = "#382b51", cream = "#fff8bb", gold = "#ffae39", mint = "#66ffe4";
const notes = ["000111", "000121", "000100", "000100", "011100", "122100", "011000"];
const wing = ["1100000", "1221000", "1322100", "0122311", "0012311", "0122100", "0111000"];
const bird = ["00001111000", "00012222100", "00122221211", "11123322210", "01233332100", "00122331000", "00011110000"];
const slime = ["000011110000", "001122221100", "012333322210", "012222222210", "122122221221", "122144441221", "122222222221", "012223322210", "001111111100"];
const plane = ["00000000000000011", "00000000000111121", "00000001111222210", "00011112222233100", "11122222233311000", "01111233333210000", "00001133322100000", "00000131222100000", "00000112121000000", "00000110011000000"];
function paintSecrets(c, list, now, still = false) {
    const pixel = (x, y, color, w = 1, h = w) => {
        c.fillStyle = color;
        c.fillRect(Math.round(x), Math.round(y), w, h);
    };
    function sprite(rows, x, y, palette, sx = 2, sy = 2) {
        rows.forEach((row, j) => {
            for (let i = 0; i < row.length; i++)
                if (row[i] !== "0")
                    pixel(x + sx * i, y + j * sy, palette[Number(row[i]) - 1], Math.ceil(Math.abs(sx)), Math.ceil(sy));
        });
    }
    function star(x, y, r, color) {
        pixel(x - r, y, color, 2 * r + 1, 1);
        pixel(x, y - r, color, 1, 2 * r + 1);
        pixel(x, y, "#fffef3", 2);
    }
    for (const [p, a] of list) {
        const age = now - a.time, since = now - a.start;
        if (age > 1250 && since > 3400) {
            list.delete(p);
            continue;
        }
        const x = p.x, y = p.y - p.h * .33;
        const big = since >= 0 && since < 3400;
        const u = still ? .38 : since / 3400;
        const t = still ? .34 : age / 1250;
        const arc = Math.sin(Math.PI * u);
        const alpha = big ? Math.min(1, arc * 6) : 0;
        const level = Math.min(3, a.count);
        // 一碰就有回应，动作在物件边缘起落。
        if (age < 1250)
            for (let i = 0; i < level + 2; i++) {
                const v = t - i * .065;
                if (v < 0 || v >= .74)
                    continue;
                c.globalAlpha = Math.min(1, (.74 - v) * 3);
                const dx = (i % 2 ? -1 : 1) * Math.ceil(i / 2), px = x + dx * 9 + Math.sin(v * 10 + i) * 4, py = y - v * 49;
                if (p.kind === "vials") {
                    const r = 2 + i % 3;
                    pixel(px - r, py - r, "#184578", r * 2 + 1);
                    pixel(px - r + 1, py - r + 1, mint, r * 2 - 1);
                    pixel(px - r + 1, py - r + 1, "#fff", 2);
                }
                else if (p.kind === "score") {
                    sprite(notes, px, py - 8, [ink, i % 2 ? gold : cream], 1.6, 1.6);
                }
                else if (p.kind === "flowers") {
                    const q = v * 18 + i;
                    pixel(px, py, "#c02761", 4);
                    pixel(px + Math.sin(q) * 2, py - 1, "#ffd5ad", 3);
                }
                else if (p.kind === "orrery") {
                    const q = i * 2 + v * 6;
                    star(x + 29 * Math.cos(q), p.y + 13 * Math.sin(q) - 7 * Math.cos(q), 3, cream);
                }
                else if (p.kind === "paper") {
                    pixel(px, py, "#4d5991", 5, 3);
                    pixel(px, py - 1, cream, 4, 2);
                }
                else
                    star(px, py, 3, cream);
            }
        if (!big)
            continue;
        c.globalAlpha = alpha;
        switch (p.kind) {
            case "vials": {
                const h = Math.abs(Math.sin(u * Math.PI * 3)), s = 1.65 + h * .56;
                const bx = x - 17 + 34 * u, by = y - 5 - 42 * h;
                sprite(slime, bx - 12, by - 9 * s, [ink, mint, "#f2fff8", "#ff8493"], 2, s);
                for (let i = 0; i < 3; i++)
                    star(bx + 19 * Math.sin(i * 3 + u * 9), by - 24 + i * 8, 2, cream);
                break;
            }
            case "atlas": {
                const stars = [[0, 0], [0, -14], [-21, -4], [-17, -28], [-35, -44], [-11, -47], [0, -69], [11, -47], [35, -44], [17, -28], [21, -4], [0, -14]];
                const progress = Math.min(1, u * 2.6) * (stars.length - 1);
                for (let i = 1; i <= progress + 1 && i < stars.length; i++) {
                    const [ax, ay] = stars[i - 1], [bx, by] = stars[i], q = Math.min(1, progress - i + 1);
                    for (let k = 0; k < q; k += .035)
                        pixel(x + ax + (bx - ax) * k, y + ay + (by - ay) * k, "#b76738", 3);
                    for (let k = 0; k < q; k += .035)
                        pixel(x + ax + (bx - ax) * k, y + ay + (by - ay) * k, gold, 2);
                    star(x + ax + (bx - ax) * q, y + ay + (by - ay) * q, 2 + Math.round(1 + Math.sin(i + u * 21)), cream);
                }
                break;
            }
            case "score": {
                const bx = x + 52 * u, by = y - 18 - 41 * arc + 4 * Math.sin(u * 36);
                sprite(bird, bx - 10, by, [ink, "#5ccded", cream]);
                const lift = Math.round(Math.sin(u * 55) * 5);
                pixel(bx - 7, by + 7 + lift, ink, 10, 6);
                pixel(bx - 6, by + 8 + lift, "#5387c9", 8, 4);
                sprite(notes, bx + 13, by - 6 + lift, [ink, gold]);
                break;
            }
            case "flowers": {
                for (let i = 0; i < 3; i++) {
                    const bx = x + Math.sin(u * 9 + i * 3) * arc * 37, by = y - arc * (44 + 17 * i);
                    const scale = 1.3 + .75 * Math.sin(u * 50 + i);
                    for (const dir of [-1, 1])
                        sprite(wing, bx - dir * 6 * scale, by, [ink, ["#ff9761", "#ed87c9", "#68d9ff"][i], cream], dir * scale);
                }
                break;
            }
            case "orrery": {
                for (let i = 0; i < 3; i++) {
                    const q = u * Math.PI * 4 + i * 2, r = 35 + 17 * i, dx = Math.cos(q) * r, dy = Math.sin(q) * r * .56;
                    const bx = x - 23 + dx * .68, by = p.y + dy - dx * .38;
                    // 星体经过仪盘背面时由原画遮住。
                    if (dy < 0 && Math.hypot(bx - x, by - p.y) < 18)
                        continue;
                    for (let k = 1; k < 12; k++) {
                        const b = q - k * .05;
                        pixel(x - 23 + r * .68 * Math.cos(b), p.y + r * (.56 * Math.sin(b) - .38 * Math.cos(b)), cream);
                    }
                    pixel(bx - 5, by - 3, ink, 11, 7);
                    pixel(bx - 3, by - 5, ink, 7, 11);
                    const color = [gold, mint, "#ff80ab"][i];
                    pixel(bx - 4, by - 2, color, 9, 5);
                    pixel(bx - 2, by - 4, color, 5, 9);
                    pixel(bx - 2, by - 3, cream, 3, 3);
                    if (i === 2)
                        for (let j = -9; j <= 9; j++)
                            pixel(bx + j, by + 2 - j * .28, cream, 1, 2);
                }
                break;
            }
            case "paper": {
                const flight = (v) => [x - 209 * v + 31 * Math.sin(v * 8), y - 88 * Math.sin(v * 2.7) + 15 * Math.sin(v * 15)];
                for (let j = 1; j < 18; j++) {
                    if (u < j * .008)
                        break;
                    const [px, py] = flight(u - j * .008);
                    pixel(px, py, cream, 2);
                }
                const [px, py] = flight(u);
                sprite(plane, px + 13, py - 12, [ink, "#fffde7", "#97beee"], -2, 1.5 + .48 * Math.cos(u * 24));
                break;
            }
        }
    }
    c.globalAlpha = 1;
}

function coords(e, el) {
    const r = el.getBoundingClientRect();
    return position((e.clientX - r.left) * 100 / r.width, (e.clientY - r.top) * 100 / r.height);
}
// 先找紧挨物件的空处，给其余物件保留可点击的范围。
function notePosition(s, spots, { width, height }) {
    const x = s.x * width / 100, y = s.y * height / 100;
    const w = 238, h = s.ritualType !== "none" ? 221 : s.recipes ? 160 : 98;
    const dx = s.w * width / 200 + 17, dy = s.h * height / 200 + 17;
    const sides = [[x + dx, y - h / 2], [x - w - dx, y - h / 2]];
    if (s.x >= 50)
        sides.reverse();
    const above = [x - w / 2, y - dy - h];
    const places = s.gesture === "depth" ? [[above[0], above[1] - height * .11], ...sides] : [...sides, above, [x - w / 2, y + dy]];
    const choices = places.map(([l, t]) => ({
        left: Math.max(10, Math.min(width - w - 10, l)), top: Math.max(10, Math.min(height - h - 10, t))
    }));
    return choices.find(({ left, top }) => spots.every(p => Math.abs(width * p.x / 100 - left - w / 2) > w / 2 + p.w * width / 200 + 5 ||
        Math.abs(height * p.y / 100 - top - h / 2) > h / 2 + p.h * height / 200 + 5)) ?? choices[0];
}
function hexTheme(img) {
    const ctx = document.createElement("canvas").getContext("2d");
    ctx.drawImage(img, 0, 0, 20, 15);
    const pixels = ctx.getImageData(0, 0, 20, 15).data;
    let r = 0, g = 0, b = 0;
    for (let i = 0; i < pixels.length; i += 4) {
        r += pixels[i];
        g += pixels[i + 1];
        b += pixels[i + 2];
    }
    return [r, g, b].map(v => Math.round(v / 300)).join(" ");
}
function Stage({ room, light, weather, paused, selected, interaction, interact, last, sound, close, press, changeSky, changeLight, notice, details, onFind }) {
    const custom = !room.windows.length;
    const life = reactExports.useRef(null), moment = reactExports.useRef(-Infinity), touches = reactExports.useRef(0);
    const reactions = reactExports.useRef(new Map());
    const restore = reactExports.useRef(0);
    reactExports.useEffect(() => () => {
        clearTimeout(restore.current);
        reactions.current.clear();
    }, [paused, room.image]);
    function surprise() {
        if (!paused && performance.now() - moment.current > 5300)
            moment.current = performance.now();
    }
    function windowTap(action) {
        close();
        action();
        if (++touches.current % 6 === 0)
            surprise();
    }
    const stage = reactExports.useRef(null), canvas = reactExports.useRef(null);
    const viewport = reactExports.useRef(null), pan = reactExports.useRef(null);
    const [view, setView] = reactExports.useState({ w: 0, h: 0 }), [scroll, track] = reactExports.useState(0);
    const [ratio, setRatio] = reactExports.useState(16 / 9);
    const wide = ratio > 1.28 && view.h > view.w * 1.04;
    const panHeight = Math.min(view.w * 1.36, view.h - Math.min(190, view.h * .33));
    const events = reactExports.useRef([]);
    const base = reactExports.useRef(null), glass = reactExports.useRef(null);
    const animate = reactExports.useRef(null);
    const held = reactExports.useRef(null);
    const [magnet, showMagnet] = reactExports.useState(false);
    const [ready, load] = reactExports.useState("");
    const [size, resize] = reactExports.useState({ width: 900, height: 500 });
    const active = room.spots.find(s => s.id === last.id);
    function draw(p, n, held = false) {
        if (paused)
            return;
        if (p.gesture === "book" || !animate.current) {
            if (held)
                return;
            // 自定义底图没有原画轮廓可用，只改变命中位置附近原有像素的亮度和饱和度。
            const button = stage.current?.querySelectorAll(".pc-hot")[room.spots.indexOf(p)];
            if (!button?.animate)
                return;
            const start = getComputedStyle(button).backdropFilter;
            button.getAnimations().forEach(a => { if (a.id === "pc-press")
                a.cancel(); });
            button.animate({
                maskImage: ["radial-gradient(black 24%, transparent 71%)", "radial-gradient(black 24%, transparent 71%)"],
                backdropFilter: [start, `brightness(${1.28 + n * .085}) saturate(1.6)`, "brightness(1.05) saturate(1.2)", "none"],
                offset: [0, .16, .6, 1]
            }, { id: "pc-press", duration: 560 + 100 * n, easing: "ease-out" });
            return;
        }
        const next = actuate(events.current, p, n, performance.now(), held);
        const index = events.current.findIndex(e => e.spot.id === p.id);
        if (index < 0)
            events.current.push(next);
        else
            events.current[index] = next;
    }
    reactExports.useEffect(() => {
        const area = stage.current;
        const box = viewport.current;
        const watch = new ResizeObserver(() => {
            resize({ width: area.clientWidth, height: area.clientHeight });
            setView({ w: box.clientWidth, h: box.clientHeight });
        });
        watch.observe(area);
        watch.observe(box);
        return () => watch.disconnect();
    }, []);
    reactExports.useEffect(() => {
        const el = pan.current;
        el.scrollLeft = wide ? (el.scrollWidth - el.clientWidth) / 2 : 0;
    }, [view.w, view.h, wide, ratio]);
    function scrollMap(e) {
        const box = e.currentTarget.getBoundingClientRect(), el = pan.current;
        el.scrollLeft = (e.clientX - box.left) / box.width * el.scrollWidth - el.clientWidth / 2;
    }
    reactExports.useEffect(() => {
        if (active) {
            draw(active, last.count);
            if (last.count === 5)
                surprise();
        }
    }, [last]);
    reactExports.useEffect(() => {
        events.current = [];
        return () => { held.current = null; };
    }, [room.image, paused]);
    const stillSpot = paused && selected?.id === last.id ? selected : undefined;
    const stillCount = stillSpot ? last.count : 0;
    reactExports.useEffect(() => {
        const surface = canvas.current;
        const w = Math.max(80, Math.round(Math.min(760, 760 * ratio)));
        const h = Math.max(60, Math.round(Math.min(760, 760 / ratio)));
        if (surface.width !== w)
            surface.width = w;
        if (surface.height !== h)
            surface.height = h;
        let raf = 0, next = 0;
        function tick(now) {
            if (!paused)
                raf = requestAnimationFrame(tick);
            if (now < next - 1)
                return;
            const frame = 1000 / (events.current.length ? 30 : 20);
            next = Math.max(next + frame, now + frame * .55);
            events.current = events.current.filter(e => now < restoredAt(e));
            // 减少动态效果时只切换一次静态姿态，关闭词条即复原。
            if (stillSpot)
                animate.current?.([actuate([], stillSpot, stillCount, 0)], 620);
            else
                animate.current?.(events.current, now);
            paint(surface, { room, light, weather, custom, glass: glass.current }, paused ? 0 : now);
            if (life.current && !paused) {
                paintLife(life.current, room.id, now, now - moment.current);
                if (reactions.current.size)
                    paintSecrets(life.current.getContext("2d"), reactions.current, now);
            }
        }
        tick(performance.now());
        return () => cancelAnimationFrame(raf);
    }, [room, light, weather, paused, custom, ratio, ready, stillSpot, stillCount]);
    function pointerDown(e, p) {
        if (!e.isPrimary || e.button !== 0)
            return;
        e.currentTarget.setPointerCapture(e.pointerId);
        const start = coords(e, stage.current);
        held.current = { id: p.id, start, pointer: e.pointerId, drag: false };
        if (e.pointerType !== "touch")
            draw(p, 1, true);
    }
    function move(e, p) {
        const grip = held.current;
        if (!grip || grip.pointer !== e.pointerId || grip.id !== p.id)
            return;
        const v = coords(e, stage.current), dx = v.x - grip.start.x, dy = v.y - grip.start.y;
        if (!grip.drag && Math.hypot(dx * size.width, dy * size.height) < 320)
            return;
        grip.drag = true;
        draw(p, Math.min(4, 1 + Math.floor(Math.hypot(dx, dy) / 4)), true);
    }
    function finish(e, p) {
        const grip = held.current;
        held.current = null;
        if (!grip || grip.pointer !== e.pointerId || grip.id !== p.id)
            return;
        press(p);
    }
    const selectedIndex = room.spots.findIndex(s => s.id === selected?.id);
    function target() { return stage.current?.querySelectorAll(".pc-hot")[selectedIndex]?.getBoundingClientRect(); }
    const options = selected && (selected.ritualType !== "none" || selected.recipes);
    const bubble = selected && jsxRuntimeExports.jsxs("div", { className: "pc-bubble pc-panel", "data-side": selected.x < 50 ? "right" : "left", style: notePosition(selected, room.spots, size), children: [jsxRuntimeExports.jsx("button", { className: "pc-fold", "aria-label": "\u6536\u8D77\u8BCD\u6761", onClick: close, children: "\u00D7" }), selected.card && jsxRuntimeExports.jsxs("button", { className: "pc-entry", onClick: () => details(selected), onDoubleClick: () => details(selected), children: [jsxRuntimeExports.jsx("strong", { children: selected.card.title }), jsxRuntimeExports.jsx("span", { "aria-label": "\u5C55\u5F00\u8BE6\u5361", children: "\u8BE6\u5361 \u2192" }), selected.card.kind === "词语秘典" && jsxRuntimeExports.jsx("small", { children: selected.card.meaning }), selected.preview && jsxRuntimeExports.jsx("small", { className: "pc-hint", children: selected.hint })] }), options && jsxRuntimeExports.jsx(ToyBox, { spot: selected, sound: sound, magnet: showMagnet, target: target, done: msg => {
                    draw(selected, 5);
                    sound.chord();
                    notice(msg);
                } })] }, selected.id);
    const docked = wide || size.width < 660 || size.height < 300;
    return jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [jsxRuntimeExports.jsxs("div", { ref: viewport, className: "pc-viewport" + (wide ? " portrait-pan" : ""), onClick: e => { if (e.currentTarget === e.target)
                    close(); }, children: [jsxRuntimeExports.jsx("div", { ref: pan, className: "pc-pan", style: wide ? { height: panHeight } : undefined, onScroll: e => track(100 * e.currentTarget.scrollLeft / e.currentTarget.scrollWidth), children: jsxRuntimeExports.jsxs("div", { ref: stage, className: "pc-scene", style: { "--aspect": ratio, width: wide ? panHeight * ratio : undefined }, onPointerDown: e => {
                                if (e.target === e.currentTarget)
                                    close();
                            }, children: [jsxRuntimeExports.jsx("img", { draggable: false, className: "pc-base", src: room.image, alt: room.name, onLoad: e => {
                                        const img = e.currentTarget;
                                        setRatio(img.naturalWidth / img.naturalHeight);
                                        load(room.image);
                                        animate.current = null;
                                        glass.current = null;
                                        const scene = base.current;
                                        scene.hidden = true;
                                        try {
                                            stage.current.closest(".pc-room").style.setProperty("--swatch", hexTheme(img));
                                            if (custom)
                                                return;
                                            glass.current = paneMask(img, room);
                                            if (!room.spots.some(s => s.gesture !== "book"))
                                                return;
                                            scene.width = img.naturalWidth;
                                            scene.height = img.naturalHeight;
                                            const ctx = scene.getContext("2d", { willReadFrequently: true });
                                            ctx.drawImage(img, 0, 0);
                                            animate.current = scenePainter(ctx);
                                            scene.hidden = false;
                                        }
                                        catch { /* 无法采样的图片仍然可以正常浏览和查词。 */ }
                                    }, onError: () => notice("无法读取底图，请检查场景图片") }), jsxRuntimeExports.jsx("canvas", { ref: base, "aria-hidden": "true", className: "pc-surface", hidden: true }), !custom && jsxRuntimeExports.jsx("canvas", { ref: life, width: 760, height: 428, className: "pc-life", "aria-hidden": "true" }, String(paused)), !custom && room.id === "classroom" && jsxRuntimeExports.jsx(Chalkboard, { sound: sound, begin: close, flourish: surprise }), jsxRuntimeExports.jsx("div", { className: "pc-tint" }), jsxRuntimeExports.jsx("div", { className: "pc-lighting", "data-room": room.id, children: (custom ? [[50, 55, 25]] : room.lights).map(([x, y, r], i) => jsxRuntimeExports.jsx("div", { className: "pc-glow", style: { left: x + "%", top: y + "%", width: r * 2 + "%" } }, i)) }), jsxRuntimeExports.jsx("canvas", { ref: canvas, "aria-hidden": "true", className: "pc-effects" }), jsxRuntimeExports.jsx(WindowPanes, { room, light, weather, changeSky: () => windowTap(changeSky), changeLight: () => windowTap(changeLight) }), room.interactions?.map(action => action.kind !== "focus" ?
                                    jsxRuntimeExports.jsx(MathDesk, { action, sound, paused, close, image: room.image, active: interaction === action, open: () => interact(action) }, action.label) :
                                    jsxRuntimeExports.jsx(Microscope, { action, sound, paused, close, active: interaction === action, open: () => interact(action), viewportX: wide ? (action.x - scroll) * size.width / 100 : undefined }, action.label)), !custom && props[room.id]?.map(prop => jsxRuntimeExports.jsx("button", { className: "pc-prop", "aria-label": prop.name, style: { left: prop.x / 7.6 + "%", top: prop.y / 4.28 + "%", width: prop.w / 7.6 + "%", height: prop.h / 4.28 + "%" }, onClick: () => {
                                        close();
                                        const now = performance.now(), count = knock(reactions.current, prop, now);
                                        sound.tap(prop.sound, count);
                                        if (count === 3)
                                            onFind?.(room.id);
                                        if (paused && life.current) {
                                            const ctx = life.current.getContext("2d");
                                            const clear = () => ctx.clearRect(0, 0, 760, 428);
                                            clearTimeout(restore.current);
                                            clear();
                                            paintSecrets(ctx, reactions.current, now, true);
                                            restore.current = window.setTimeout(clear, 1500);
                                        }
                                    } }, prop.kind)), room.spots.map((s, index) => jsxRuntimeExports.jsxs("button", { className: "pc-hot" + (magnet && selected?.id === s.id ? " magnet" : ""), "aria-label": s.label, "data-kind": s.gesture, "data-note": s.card ? "true" : undefined, "data-active": selected?.id === s.id || undefined, style: { left: s.x + "%", top: s.y + "%", width: s.w + "%", height: s.h + "%", "--delay": -index * .53 + "s" }, onPointerDown: e => pointerDown(e, s), onPointerMove: e => move(e, s), onPointerUp: e => finish(e, s), onPointerCancel: () => { held.current = null; }, onClick: e => { if (e.detail === 0)
                                        press(s); }, children: [jsxRuntimeExports.jsx("i", {}), jsxRuntimeExports.jsx("span", { children: s.label })] }, s.id)), !docked && bubble] }) }), wide && !selected && jsxRuntimeExports.jsxs("div", { className: "pc-navigator", children: [jsxRuntimeExports.jsxs("button", { "aria-label": "\u62D6\u52A8\u5168\u666F\u8C03\u6574\u89C6\u91CE", onPointerDown: e => { e.currentTarget.setPointerCapture(e.pointerId); scrollMap(e); }, onPointerMove: e => { if (e.currentTarget.hasPointerCapture(e.pointerId))
                                    scrollMap(e); }, onKeyDown: e => { if (e.key === "ArrowRight" || e.key === "ArrowLeft")
                                    pan.current.scrollLeft += e.key === "ArrowRight" ? 90 : -90; }, children: [jsxRuntimeExports.jsx("img", { alt: "", draggable: false, src: room.image }), jsxRuntimeExports.jsx("span", { style: { left: scroll + "%", width: 100 * view.w / (panHeight * ratio) + "%" } })] }), jsxRuntimeExports.jsx("small", { children: "\u2190\u3000\u5DE6\u53F3\u6ED1\u52A8\u63A2\u7D22\u623F\u95F4\u3000\u2192" })] })] }), docked && bubble] });
}

const scale = [0, 2, 4, 7, 9, 12];
class RoomSound {
    ctx;
    master;
    noise;
    layers = new Map();
    muted = false;
    wake() {
        if (this.muted || !window.AudioContext)
            return;
        if (!this.ctx) {
            const ctx = this.ctx = new AudioContext();
            this.master = ctx.createGain();
            this.master.connect(ctx.destination);
            this.master.gain.value = .42;
            this.noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
            const samples = this.noise.getChannelData(0);
            for (let i = 0; i < samples.length; i++)
                samples[i] = Math.random() * 2 - 1;
        }
        if (this.ctx.state === "suspended")
            void this.ctx.resume().catch(() => { });
        return this.ctx;
    }
    mute(value) {
        this.muted = value;
        if (value)
            window.speechSynthesis?.cancel();
        if (this.master && this.ctx)
            this.master.gain.setTargetAtTime(value ? 0 : .42, this.ctx.currentTime, .016);
    }
    tone(hz, duration, level, delay = 0, texture = false) {
        const ctx = this.ctx;
        const at = ctx.currentTime + delay, gain = ctx.createGain();
        gain.gain.setValueAtTime(.0001, at);
        gain.gain.exponentialRampToValueAtTime(level, at + .006);
        gain.gain.exponentialRampToValueAtTime(.0001, at + duration);
        gain.connect(this.master);
        if (texture) {
            const s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
            s.buffer = this.noise;
            f.type = "bandpass";
            f.frequency.value = hz;
            s.connect(f).connect(gain);
            s.start(at, Math.random() * 2);
            s.stop(at + duration);
        }
        else {
            const s = ctx.createOscillator();
            s.type = "sine";
            s.frequency.setValueAtTime(hz * 1.02, at);
            s.frequency.exponentialRampToValueAtTime(hz, at + .035);
            s.connect(gain);
            s.start(at);
            s.stop(at + duration);
        }
    }
    tap(type, step = 1) {
        if (!this.wake())
            return;
        const f = 261.63 * 2 ** (scale[(step - 1) % 6] / 12);
        const long = type === "glass" || type === "brass";
        this.tone(type === "wood" ? f / 2 : f, long ? .43 : .18, long ? .16 : .088);
        if (type === "glass") {
            this.tone(f * 2, .29, .045);
            this.tone(f * 1.5, .13, .07, .075);
        }
        if (type === "wood")
            this.tone(560, .29, .24, 0, true);
        if (type === "paper" || type === "chalk") {
            this.tone(type === "paper" ? 2900 : 4600, .17, .14, 0, true);
            this.tone(1900, .12, .085, .06, true);
        }
        if (type === "brass" || type === "drive") {
            for (const d of [0, .047, .075])
                this.tone(1850, .04, .2, d, true);
            this.tone(type === "drive" ? 140 : f * 2.52, .13, .05, .063);
        }
        if (type === "fur")
            this.tone(f * .75, .23, .075, .09);
        if (step === 5)
            this.chord();
    }
    chord() {
        if (this.wake())
            [261.63, 329.63, 392, 523.25].forEach((f, i) => this.tone(f, .75, .095, i * .065));
    }
    mix(key, on) {
        this.layers.get(key)?.();
        this.layers.delete(key);
        if (!on)
            return;
        const ctx = this.wake();
        if (!ctx)
            return;
        const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), gain = ctx.createGain();
        s.buffer = this.noise;
        s.loop = true;
        f.type = key === "rain" ? "bandpass" : "lowpass";
        f.frequency.value = { rain: 1150, fire: 390, fan: 155 }[key];
        gain.gain.value = 0;
        gain.gain.setTargetAtTime(key === "rain" ? .106 : .29, ctx.currentTime, .12);
        s.connect(f).connect(gain).connect(this.master);
        s.start(0, Math.random() * 3);
        const timer = key === "fire" ? window.setInterval(() => {
            if (Math.random() < .46 && !this.muted)
                this.tone(670 + Math.random() * 1900, .09, .06 + Math.random() * .07, 0, true);
        }, 145) : undefined;
        this.layers.set(key, () => {
            clearInterval(timer);
            gain.gain.setTargetAtTime(0, ctx.currentTime, .035);
            s.stop(ctx.currentTime + .22);
        });
    }
    destroy() {
        this.layers.forEach(stop => stop());
        this.layers.clear();
        void this.ctx?.close();
        this.ctx = undefined;
        this.master = undefined;
    }
}

function read(name, init) {
    try {
        return JSON.parse(localStorage.getItem("arcana.study." + name) ?? "null") ?? init;
    }
    catch {
        return init;
    }
}
function save(name, data) {
    try {
        localStorage.setItem("arcana.study." + name, JSON.stringify(data));
    }
    catch { /* file: may only allow session changes */ }
}
const blank = { id: "", time: 0, count: 0 };
function RoomTabs({ rooms, active, go, move }) {
    const gesture = reactExports.useRef(null);
    const [placing, place] = reactExports.useState("");
    const [pending, lock] = reactExports.useState(false);
    async function drop(from, to) {
        place("");
        if (!to || from === to || pending)
            return;
        lock(true);
        try {
            await move(from, to);
        }
        finally {
            lock(false);
        }
    }
    return jsxRuntimeExports.jsx("nav", { className: "pc-tabs", "aria-label": "\u5207\u6362\u573A\u666F", "aria-busy": pending, children: rooms.map((r, index) => jsxRuntimeExports.jsxs("button", { "aria-pressed": r.id === active, "data-room": r.id, "data-target": placing === r.id || undefined, title: "\u62D6\u52A8\u6392\u5E8F \u00B7 Alt + \u5DE6\u53F3\u952E\u79FB\u52A8", onPointerDown: e => {
                if (!e.isPrimary || e.button !== 0)
                    return;
                gesture.current = { pointer: e.pointerId, x: e.clientX, y: e.clientY, drag: false };
                e.currentTarget.setPointerCapture(e.pointerId);
            }, onPointerMove: e => {
                const g = gesture.current, el = e.currentTarget;
                if (!g || e.pointerId !== g.pointer || !el.hasPointerCapture(e.pointerId) || rooms.length < 2 || pending)
                    return;
                const dx = e.clientX - g.x;
                if (!g.drag && Math.hypot(dx, e.clientY - g.y) < 6)
                    return;
                g.drag = true;
                el.style.transform = "translateX(" + dx + "px)";
                el.classList.add("pc-moving");
                const dest = Array.from(el.parentElement.children).find(other => {
                    const rect = other.getBoundingClientRect();
                    return other !== el && e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top - 24 && e.clientY <= rect.bottom + 24;
                });
                place(dest?.getAttribute("data-room") ?? "");
            }, onPointerUp: e => {
                const g = gesture.current;
                if (!g || g.pointer !== e.pointerId)
                    return;
                gesture.current = null;
                if (g.drag)
                    void drop(r.id, placing);
                else
                    go(r.id);
            }, onLostPointerCapture: e => { gesture.current = null; e.currentTarget.style.transform = ""; e.currentTarget.classList.remove("pc-moving"); place(""); }, onClick: e => { if (e.detail === 0)
                go(r.id); }, onKeyDown: e => {
                if (!e.altKey || !["ArrowLeft", "ArrowRight"].includes(e.key))
                    return;
                e.preventDefault();
                void drop(r.id, rooms[index + (e.key === "ArrowLeft" ? -1 : 1)]?.id);
            }, children: [jsxRuntimeExports.jsx(PixelIcon, { name: r.id === "lab" ? "potion" : r.id === "dorm" ? "moon" : r.id === "classroom" ? "quill" : r.id === "math" ? "library" : "palace", size: 22 }), r.name] }, r.id)) });
}
function Study({ rooms: available, start, exit, still = false, initialMute = false, onMove, onFind }) {
    const modal = reactExports.useRef(null);
    const [preview, trial] = reactExports.useState(() => read("preview", true));
    const [order, sort] = reactExports.useState(() => onMove ? [] : read("order", []));
    const rooms = reactExports.useMemo(() => {
        const list = available.map(r => ({ ...r, spots: r.spots.filter(s => s.card && (preview || !s.preview)) }));
        const rank = (r) => order.includes(r.id) ? order.indexOf(r.id) : order.length;
        return order.length ? list.sort((a, b) => rank(a) - rank(b)) : list;
    }, [available, preview, order]);
    const [roomId, change] = reactExports.useState(() => rooms.find(r => r.id === start)?.id ?? rooms.find(r => r.id === "lab")?.id ?? rooms[0].id);
    const [panel, panelTo] = reactExports.useState(""), [picked, pick] = reactExports.useState(""), [last, step] = reactExports.useState(blank);
    const [weather, sky] = reactExports.useState(0), [light, hour] = reactExports.useState(1);
    const [positions] = reactExports.useState(() => read("positions", {}));
    const [known, remember] = reactExports.useState(() => read("known", []));
    const [gold, gild] = reactExports.useState(() => read("gold", []));
    const [reduced, setReduced] = reactExports.useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
    const paused = still || reduced;
    const [filter, search] = reactExports.useState(""), [notice, say] = reactExports.useState("");
    const [sound] = reactExports.useState(() => new RoomSound());
    const [muted, mute] = reactExports.useState(() => initialMute || read("mute", false));
    const timer = reactExports.useRef(0);
    const source = rooms.find(r => r.id === roomId) ?? rooms[0];
    const room = reactExports.useMemo(() => ({ ...source, spots: source.spots.map(p => {
            const pos = positions[source.id]?.[p.id];
            if (!pos)
                return p;
            const moved = Math.abs(pos.x - p.x) > p.w / 2 || Math.abs(pos.y - p.y) > p.h / 2;
            return { ...p, ...pos, gesture: moved ? "book" : p.gesture };
        }) }), [source, positions]);
    const selected = room.spots.find(p => p.id === picked);
    const entries = rooms.flatMap(r => r.spots.filter(p => p.card).map(p => ({ room: r, point: p })));
    function message(s) { clearTimeout(timer.current); say(s); timer.current = window.setTimeout(() => say(""), 1850); }
    function toggle(p) {
        panelTo(panel === p ? "" : p);
        pick("");
        search("");
    }
    function reset() {
        panelTo("");
        pick("");
        search("");
        step(blank);
        say("");
    }
    function go(id) {
        reset();
        change(id);
        if (exit)
            history.replaceState(history.state, "", "#study/" + encodeURIComponent(id));
    }
    function escape() {
        if (panel || picked)
            reset();
        else
            exit?.();
    }
    function toggleSound(on) { mute(on); sound.mute(on); save("mute", on); }
    async function move(from, to) {
        try {
            if (onMove)
                await onMove(from, to);
            else {
                const next = moveToTarget(rooms.map(r => r.id), from, to);
                sort(next);
                save("order", next);
            }
            sound.tap("wood");
        }
        catch (e) {
            message(e instanceof Error ? e.message : "顺序保存失败，请重试");
        }
    }
    function mark(p) {
        const id = p.card?.id;
        if (id && !known.includes(id))
            remember([...known, id]);
    }
    function show(p) {
        mark(p);
        pick(p.id);
        panelTo("card");
        sound.tap("paper");
    }
    function poke(p) {
        const seq = hitStep(last, p.id, performance.now());
        step(seq);
        mark(p);
        panelTo("");
        sound.tap(p.soundType, seq.count);
        if (p.gesture === "cat" && seq.count === 3)
            onFind?.("kitten");
        if (p.card && seq.count === 5 && !gold.includes(p.card.id))
            gild([...gold, p.card.id]);
        pick(p.id);
    }
    reactExports.useEffect(() => {
        const d = modal.current, previous = document.activeElement;
        const overflow = document.body.style.overflow;
        d.showModal();
        document.body.style.overflow = "hidden";
        const m = matchMedia("(prefers-reduced-motion: reduce)");
        const reduce = () => setReduced(m.matches);
        m.addEventListener("change", reduce);
        return () => {
            m.removeEventListener("change", reduce);
            clearTimeout(timer.current);
            sound.destroy();
            window.speechSynthesis?.cancel();
            d.close();
            document.body.style.overflow = overflow;
            previous?.focus();
        };
    }, [sound]);
    // 展开详卡后原按钮已卸载，焦点可能在 body。连续 Esc 时浏览器的第二次 cancel 可能不可取消。
    reactExports.useEffect(() => {
        const back = (e) => {
            if (e.key !== "Escape" || !modal.current?.open)
                return;
            e.preventDefault();
            e.stopPropagation();
            if (!e.repeat)
                escape();
        };
        window.addEventListener("keydown", back, true);
        return () => window.removeEventListener("keydown", back, true);
    }, [panel, picked, exit]);
    reactExports.useEffect(() => { sound.mute(muted); }, [muted, sound]);
    reactExports.useEffect(() => save("known", known), [known]);
    reactExports.useEffect(() => save("gold", gold), [gold]);
    const deskItems = rooms.flatMap(r => (r.interactions ?? []).filter(a => a.kind !== "focus" &&
        [r.name, a.label, a.term, a.meaning, a.hint].join(" ").toLowerCase().includes(filter.trim().toLowerCase()))
        .map(action => ({ room: r, action })));
    const visible = entries.filter(({ point: p, room: r }) => [p.card.title, p.card.meaning, r.name, p.label, p.locus].join(" ").toLowerCase().includes(filter.trim().toLowerCase()));
    return jsxRuntimeExports.jsx("dialog", { ref: modal, "data-light": light, "data-sky": weather, "aria-label": "\u8BB0\u5FC6\u6BBF\u5802", className: "pc-room" + (paused ? " paused" : ""), onCancel: e => { e.preventDefault(); escape(); }, onPointerDownCapture: e => {
            sound.wake();
            if (typeof picked !== "string" && !e.target.closest(".pc-scope,.md-sheet"))
                reset();
        }, children: jsxRuntimeExports.jsxs("div", { className: "pc-shell", children: [jsxRuntimeExports.jsxs("div", { className: "pc-top", children: [jsxRuntimeExports.jsxs("div", { className: "pc-brand", children: [exit && jsxRuntimeExports.jsxs("button", { className: "pc-btn", onClick: exit, "aria-label": "\u8FD4\u56DE\u8BB0\u5FC6\u6BBF\u5802", children: ["\u2190 ", jsxRuntimeExports.jsx("span", { children: "\u8FD4\u56DE" })] }), !exit && jsxRuntimeExports.jsx(PixelIcon, { name: "palace", size: 32 }), jsxRuntimeExports.jsx("b", { children: "Arcana" })] }), jsxRuntimeExports.jsx(RoomTabs, { rooms: rooms, active: source.id, go: go, move: move }), jsxRuntimeExports.jsxs("div", { className: "pc-tools", children: [jsxRuntimeExports.jsx("button", { className: "pc-btn", "aria-pressed": muted, "aria-label": muted ? "取消静音" : "总静音", title: muted ? "取消静音" : "总静音", onClick: () => toggleSound(!muted), children: jsxRuntimeExports.jsxs("svg", { width: "22", height: "22", viewBox: "0 0 18 18", fill: "currentColor", shapeRendering: "crispEdges", "aria-hidden": "true", children: [jsxRuntimeExports.jsx("path", { d: "M1 6h4V4h2V2h2v14H7v-2H5v-2H1z" }), jsxRuntimeExports.jsx("path", { d: muted ? "M11 6h2v2h2V6h2v2h-2v2h2v2h-2v-2h-2v2h-2v-2h2V8h-2z" : "M11 6h2v6h-2zM13 3h2v2h2v8h-2v2h-2v-2h2V5h-2z" })] }) }), jsxRuntimeExports.jsxs("button", { className: "pc-btn strong", onClick: () => toggle("index"), children: [jsxRuntimeExports.jsx(PixelIcon, { name: "library", size: 21 }), "\u56FE\u9274"] })] })] }), jsxRuntimeExports.jsx(Stage, { room, light, weather, paused, last, sound, onFind, selected: panel === "card" ? undefined : selected, interaction: typeof picked === "string" ? undefined : picked, interact: action => { reset(); pick(action); }, changeSky: () => { sky(v => (v + 1) % 4); sound.tap("glass"); }, changeLight: () => { hour(v => (v + 1) % 3); sound.tap("brass"); }, press: poke, notice: message, details: show, close: reset }, source.id + ":" + preview), panel &&
                    jsxRuntimeExports.jsxs("aside", { className: "pc-panel pc-side " + panel, "aria-label": { index: "图鉴目录", card: "知识详卡" }[panel], children: [jsxRuntimeExports.jsxs("div", { className: "pc-row", children: [panel === "card" ? jsxRuntimeExports.jsx("button", { onClick: () => toggle("index"), children: "\u2190 \u56FE\u9274" }) :
                                        jsxRuntimeExports.jsx("strong", { children: "\u56FE\u9274\u76EE\u5F55" }), jsxRuntimeExports.jsx("button", { "aria-label": "\u5173\u95ED\u9762\u677F", onClick: reset, children: "\u00D7" })] }), panel === "card" && selected?.card && jsxRuntimeExports.jsx(Detail, { spot: selected, test: false, gold: gold.includes(selected.card.id), sound: sound, message: message }, selected.id), panel === "index" && jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [jsxRuntimeExports.jsx("input", { "aria-label": "\u641C\u7D22\u56FE\u9274", placeholder: "\u641C\u8BCD\u6761\u3001\u7269\u4EF6\u6216\u623F\u95F4", value: filter, onChange: e => search(e.target.value) }), jsxRuntimeExports.jsxs("small", { children: ["\u5DF2\u67E5\u770B ", entries.filter(e => known.includes(e.point.card.id)).length, " / ", entries.length, "\u3000\u00B7\u3000\u91D1\u8272 ", entries.filter(e => gold.includes(e.point.card.id)).length, " / ", entries.length] }), deskItems.map(({ room: r, action: a }) => jsxRuntimeExports.jsxs("button", { className: "pc-index", onClick: () => { go(r.id); pick(a); }, children: [jsxRuntimeExports.jsx("span", { children: "\u2699" }), jsxRuntimeExports.jsxs("span", { children: [jsxRuntimeExports.jsx("strong", { children: a.term }), jsxRuntimeExports.jsxs("small", { children: [r.name, "\u3000\u00B7\u3000", a.label] })] }), "\u2192"] }, r.id + a.label)), visible.map(({ room: r, point: p }) => jsxRuntimeExports.jsxs("button", { className: "pc-index", onClick: () => { go(r.id); show(p); }, children: [jsxRuntimeExports.jsx("span", { children: gold.includes(p.card.id) ? "✦" : known.includes(p.card.id) ? "◆" : "◇" }), jsxRuntimeExports.jsxs("span", { children: [jsxRuntimeExports.jsx("strong", { children: p.card.title }), jsxRuntimeExports.jsxs("small", { children: [r.name, "\u3000\u00B7\u3000", p.locus ?? p.label, p.preview ? "　·　试放" : ""] })] }), "\u2192"] }, r.id + p.id)), !visible.length && !deskItems.length && jsxRuntimeExports.jsx("p", { children: entries.length ? "没有匹配的词条" : "还没有放入知识。" }), available.some(r => r.spots.some(s => s.preview)) && jsxRuntimeExports.jsx("button", { className: "pc-btn", onClick: () => {
                                            trial(!preview);
                                            save("preview", !preview);
                                            search("");
                                        }, children: preview ? "收起试放词卡" : "显示试放词卡" })] })] }), notice && jsxRuntimeExports.jsx("div", { role: "status", className: "pc-toast", children: notice })] }) });
}

export { Study as default };
