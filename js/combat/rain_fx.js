// ============================================================================
// Canvas-дождь для боёв с Галдиком (galdik_madness / galdik_pair).
// Капли рисуются ТОЛЬКО в боковых полосах (левее/правее центральной колонки
// .hub-container, max-width 420px). Внутри боевого поля — чисто.
// Управление: window.startStormRain() / window.stopStormRain().
// ============================================================================

(function () {

    const CENTER_MAX = 420;   // ширина центральной колонки
    const SIDE_PAD = 20;      // отступ от колонки

    class StormRainEffect {
        constructor(canvas) {
            this.canvas = canvas;
            this.ctx = canvas.getContext('2d');
            this.wind = -2.5;
            this.dropCount = 120;
            this.drops = [];
            this.splashes = [];
            this.init();
        }

        sideBounds() {
            const w = this.canvas.width;
            const leftEdge = Math.max(0, (w - CENTER_MAX) / 2 - SIDE_PAD);
            const rightEdge = Math.min(w, (w + CENTER_MAX) / 2 + SIDE_PAD);
            return { leftEdge, rightEdge };
        }

        randomX() {
            const { leftEdge, rightEdge } = this.sideBounds();
            const w = this.canvas.width;
            const side = Math.random() < 0.5;
            if (side) {
                return Math.random() * leftEdge - 60;
            } else {
                return rightEdge + Math.random() * (w - rightEdge + 60);
            }
        }

        init() {
            this.drops = [];
            for (let i = 0; i < this.dropCount; i++) {
                this.drops.push(this.createDrop(true));
            }
        }

        createDrop(randomY = false) {
            const layer = Math.random() < 0.65 ? 'far' : 'near';
            return {
                x: this.randomX(),
                y: randomY ? Math.random() * this.canvas.height : -30,
                layer: layer,
                speed: layer === 'far' ? 14 + Math.random() * 4 : 24 + Math.random() * 6,
                len: layer === 'far' ? 12 + Math.random() * 8 : 25 + Math.random() * 12,
                thickness: layer === 'far' ? 1 : 1.8,
                baseAlpha: layer === 'far' ? 0.22 : 0.45
            };
        }

        addSplash(x, y) {
            const count = 1 + Math.floor(Math.random() * 2);
            for (let i = 0; i < count; i++) {
                this.splashes.push({
                    x: x,
                    y: y,
                    vx: (Math.random() - 0.5) * 3 + this.wind * 0.3,
                    vy: -(Math.random() * 3 + 1),
                    alpha: 0.5,
                    radius: Math.random() * 1.5 + 0.5
                });
            }
        }

        update(dt = 1) {
            const h = this.canvas.height;
            const groundLevel = h * 0.82;
            const { leftEdge, rightEdge } = this.sideBounds();

            for (let i = 0; i < this.drops.length; i++) {
                const d = this.drops[i];
                d.x += this.wind * (d.speed / 20) * dt;
                d.y += d.speed * dt;

                if (d.layer === 'near' && d.y >= groundLevel && Math.random() < 0.2) {
                    this.addSplash(d.x, groundLevel + (Math.random() * 40 - 20));
                    this.drops[i] = this.createDrop();
                    continue;
                }

                if (d.y > h || d.x < -150 || d.x > this.canvas.width + 150 ||
                    (d.x > leftEdge && d.x < rightEdge)) {
                    this.drops[i] = this.createDrop();
                }
            }

            for (let i = this.splashes.length - 1; i >= 0; i--) {
                const s = this.splashes[i];
                s.x += s.vx * dt;
                s.y += s.vy * dt;
                s.vy += 0.2 * dt;
                s.alpha -= 0.06 * dt;
                if (s.alpha <= 0) {
                    this.splashes.splice(i, 1);
                }
            }
        }

        render(layer = 'near') {
            const ctx = this.ctx;
            const { leftEdge, rightEdge } = this.sideBounds();
            ctx.save();
            ctx.lineCap = 'round';

            for (const d of this.drops) {
                if (d.layer !== layer) continue;
                if (d.x >= leftEdge && d.x <= rightEdge) continue;
                const inLeft = d.x < leftEdge;
                ctx.strokeStyle = inLeft
                    ? `rgba(255, 225, 150, ${d.baseAlpha * 1.3})`
                    : `rgba(255, 225, 150, ${d.baseAlpha * 1.3})`;
                ctx.lineWidth = d.thickness;
                ctx.beginPath();
                ctx.moveTo(d.x, d.y);
                ctx.lineTo(d.x + this.wind * (d.len / 20), d.y + d.len);
                ctx.stroke();
            }

            if (layer === 'near') {
                for (const s of this.splashes) {
                    if (s.x >= leftEdge && s.x <= rightEdge) continue;
                    ctx.fillStyle = `rgba(255, 230, 160, ${s.alpha})`;
                    ctx.beginPath();
                    ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            ctx.restore();
        }
    }

    let canvas = null;
    let ctx = null;
    let rain = null;
    let rafId = null;
    let running = false;

    function ensureCanvas() {
        if (canvas) return;
        canvas = document.createElement('canvas');
        canvas.id = 'storm-rain-canvas';
        canvas.style.cssText = 'position:fixed; inset:0; width:100%; height:100%; pointer-events:none; z-index:90; display:none;';
        document.body.appendChild(canvas);
        ctx = canvas.getContext('2d');
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);
    }

    function resizeCanvas() {
        if (!canvas) return;
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        if (rain) {
            rain.canvas = canvas;
            rain.init();
        }
    }

    function loop() {
        if (!running) return;
        rain.update();
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        rain.render('far');
        rain.render('near');
        rafId = requestAnimationFrame(loop);
    }

    window.startStormRain = function () {
        try {
            ensureCanvas();
            if (running) return;
            canvas.style.display = 'block';
            rain = new StormRainEffect(canvas);
            running = true;
            loop();
        } catch (e) { console.error('startStormRain:', e); }
    };

    window.stopStormRain = function () {
        try {
            running = false;
            if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
            if (canvas) {
                canvas.style.display = 'none';
                if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
            }
        } catch (e) { console.error('stopStormRain:', e); }
    };

})();
