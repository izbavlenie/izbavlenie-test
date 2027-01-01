// Амбиентные частицы поверх фона (аудит 26.11).
// Лёгкий слой парящих пылинок/искр. Цвет зависит от сцены:
//   - standard — нейтральная пыль (хаб/меню)
//   - gwendina — золотистые искры (ветка разгадки/свет)
//   - necro — зелёный туман (некромант)
//   - madness — красные искры (безумие Галдика)
// Ничего не ломает: слой pointer-events:none, при отсутствии DOM просто тихо выходит.
window.AmbientFX = {
    CANVAS_ID: 'ambient-fx-canvas',
    canvas: null,
    ctx: null,
    particles: [],
    mode: 'standard',
    raf: null,

    MODES: {
        standard: { color: '190,205,235', count: 28, speed: 0.16, size: [0.6, 2.2], glow: 0 },
        gwendina: { color: '255,205,110', count: 46, speed: 0.34, size: [0.8, 2.6], glow: 8 },
        necro:    { color: '120,255,180', count: 40, speed: 0.22, size: [1.0, 3.2], glow: 10 },
        madness:  { color: '255,110,90',  count: 52, speed: 0.46, size: [0.8, 2.8], glow: 9 }
    },

    init: function () {
        if (this.canvas) return;
        const c = document.createElement('canvas');
        c.id = this.CANVAS_ID;
        c.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:1;opacity:0.85;';
        document.body.appendChild(c);
        this.canvas = c;
        this.ctx = c.getContext('2d');
        this.resize();
        const self = this;
        window.addEventListener('resize', function () { self.resize(); });
        this.setMode('standard');
        this.loop();
    },

    resize: function () {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.canvas.width = Math.floor(window.innerWidth * dpr);
        this.canvas.height = Math.floor(window.innerHeight * dpr);
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    },

    setMode: function (mode) {
        if (!this.MODES[mode]) mode = 'standard';
        if (this.mode === mode && this.particles.length) return;
        this.mode = mode;
        const cfg = this.MODES[mode];
        this.particles = [];
        for (let i = 0; i < cfg.count; i++) {
            this.particles.push({
                x: Math.random() * window.innerWidth,
                y: Math.random() * window.innerHeight,
                r: cfg.size[0] + Math.random() * (cfg.size[1] - cfg.size[0]),
                vx: (Math.random() - 0.5) * 0.12,
                vy: -cfg.speed * (0.4 + Math.random() * 1.2),
                phase: Math.random() * Math.PI * 2,
                drift: 0.008 + Math.random() * 0.022
            });
        }
    },

    // Подстройка под момент: вызывается из story/hooks при смене локации/боя.
    autoMode: function () {
        const bs = window.battleState || {};
        const et = bs.enemyType || '';
        if (bs.active && (et.indexOf('galdik') === 0 || et === 'mystery_youth')) return this.setMode('madness');
        if (bs.active && (et === 'elite' || et === 'necro_memory_soldier')) return this.setMode('necro');
        if (window.act3RiddleEntry || window.act3MadnessAtWall) return this.setMode('gwendina');
        return this.setMode('standard');
    },

    loop: function () {
        const self = this;
        const cfg = this.MODES[this.mode];
        const ctx = this.ctx;
        if (!ctx) return;
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        for (let i = 0; i < this.particles.length; i++) {
            const p = this.particles[i];
            p.phase += p.drift;
            p.x += p.vx + Math.sin(p.phase) * 0.18;
            p.y += p.vy;
            if (p.y < -6) { p.y = window.innerHeight + 6; p.x = Math.random() * window.innerWidth; }
            if (p.x < -6) p.x = window.innerWidth + 6;
            if (p.x > window.innerWidth + 6) p.x = -6;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(' + cfg.color + ',' + (0.18 + 0.5 * (0.5 + 0.5 * Math.sin(p.phase))) + ')';
            if (cfg.glow) { ctx.shadowBlur = cfg.glow; ctx.shadowColor = 'rgba(' + cfg.color + ',0.7)'; }
            ctx.fill();
            ctx.shadowBlur = 0;
        }
        this.raf = requestAnimationFrame(function () { self.loop(); });
    }
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { window.AmbientFX.init(); });
} else {
    window.AmbientFX.init();
}
