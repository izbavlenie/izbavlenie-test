// ============================================================
// COMBAT FX (25.11, пасс 5 — 31.12.2026): тряска, вспышка, цифры урона
// и критов, отклик карточки защитника, «призрачная» полоса HP,
// тёплые искры каста/щита, пульс низкого HP, акцент победы/поражения.
// Работает поверх существующего UI: отслеживает изменение HP через
// обёртку updateBattleUI и logBattle. Никакой игровой логики
// не меняет — только визуал.
// ============================================================

(function () {
    const N = {
        prevPlayerHp: null,
        prevEnemyHp: null,
        vignette: null,
        lowHpOverlay: null,
        flashT: 0,
        shakeT: 0,
        critUntil: 0,
        critTarget: null,
        shieldAt: 0,
        healAtPlayer: 0,
        healAtEnemy: 0,
        wasActive: false,
        resultAt: 0
    };

    const GHOST_BARS = [
        { barId: 'player-hp-bar', ghostId: 'player-hp-ghost' },
        { barId: 'enemy-hp-bar', ghostId: 'enemy-hp-ghost' },
        { barId: 'battle-novariy-hp-bar', ghostId: 'battle-novariy-hp-ghost' }
    ];

    function battleTab() { return document.getElementById('tab-battle'); }

    function nowMs() {
        return (window.performance && typeof window.performance.now === 'function')
            ? window.performance.now()
            : Date.now();
    }

    function reducedMotion() {
        return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    }

    function getCard(iconId) {
        const icon = document.getElementById(iconId);
        if (!icon) return null;
        return (icon.closest ? icon.closest('.battle-entity-card') : null);
    }

    function ensureVignette() {
        const tab = battleTab();
        if (!tab) return null;
        if (N.vignette && N.vignette.parentNode === tab) return N.vignette;
        let v = document.getElementById('battle-hp-vignette');
        if (!v) {
            v = document.createElement('div');
            v.id = 'battle-hp-vignette';
            v.className = 'battle-hp-vignette';
        }
        tab.appendChild(v);
        N.vignette = v;
        return v;
    }

    function ensureLowHpOverlay() {
        const tab = battleTab();
        if (!tab) return null;
        if (N.lowHpOverlay && N.lowHpOverlay.parentNode === tab) return N.lowHpOverlay;
        let v = document.getElementById('battle-low-hp-overlay');
        if (!v) {
            v = document.createElement('div');
            v.id = 'battle-low-hp-overlay';
            v.className = 'battle-low-hp-overlay';
        }
        tab.appendChild(v);
        N.lowHpOverlay = v;
        return v;
    }

    // === Виньетка: чем меньше HP, тем уже «световая зона» вокруг поля боя ===
    function updateVignette() {
        const v = ensureVignette();
        if (!v) return;
        const hp = Number(window.battleState && window.battleState.playerHp) || 0;
        const max = Number(window.battleState && window.battleState.playerMaxHp) || 1;
        const pct = Math.max(0, Math.min(1, hp / max));
        // 100% HP → почти прозрачно; 0% → сильное сжатие к центру.
        const spread = Math.round((1 - pct) * 130);
        const blur = Math.round(30 + (1 - pct) * 90);
        const alpha = (0.18 + (1 - pct) * 0.62).toFixed(3);
        v.style.boxShadow = 'inset 0 0 ' + blur + 'px ' + spread + 'px rgba(0,0,0,' + alpha + ')';
    }

    // === Пульс низкого HP (<= 30%) ===
    function setLowHpState(low) {
        const overlay = ensureLowHpOverlay();
        if (overlay) overlay.classList.toggle('on', !!low);
        const tab = battleTab();
        if (tab) tab.classList.toggle('battle-low-hp', !!low);
        const card = getCard('battle-player-icon');
        if (card) card.classList.toggle('fx-low-hp', !!low);
    }

    // === Тряска поля боя: лёгкая / тяжёлая ===
    function shake(heavy) {
        const tab = battleTab();
        if (!tab) return;
        const cls = heavy ? 'battle-shake-heavy' : 'battle-shake-light';
        tab.classList.remove('battle-shake-light', 'battle-shake-heavy');
        void tab.offsetWidth; // reflow — перезапуск анимации при частых ударах
        tab.classList.add(cls);
        clearTimeout(N.shakeT);
        N.shakeT = setTimeout(function () { tab.classList.remove(cls); }, heavy ? 420 : 240);
    }

    // === Вспышка по краям (красная при уроне игроку) ===
    function flash() {
        const tab = battleTab();
        if (!tab) return;
        let f = document.getElementById('battle-damage-flash');
        if (!f) {
            f = document.createElement('div');
            f.id = 'battle-damage-flash';
            f.className = 'battle-damage-flash';
            tab.appendChild(f);
        }
        f.classList.remove('battle-flash-on');
        void f.offsetWidth;
        f.classList.add('battle-flash-on');
        clearTimeout(N.flashT);
        N.flashT = setTimeout(function () { f.classList.remove('battle-flash-on'); }, 340);
    }

    // === Перезапускаемый класс-эффект на элементе ===
    function flashClass(el, cls, ms) {
        if (!el) return;
        el.classList.remove(cls);
        void el.offsetWidth;
        el.classList.add(cls);
        if (!el.__fxTimers) el.__fxTimers = {};
        clearTimeout(el.__fxTimers[cls]);
        el.__fxTimers[cls] = setTimeout(function () { el.classList.remove(cls); }, ms);
    }

    // === Отклик карточки защитника: дрожь + вспышка ===
    function hitCard(side, dmg, crit) {
        const card = getCard(side === 'player' ? 'battle-player-icon' : 'battle-enemy-icon-container');
        if (!card) return;
        const hitCls = side === 'player' ? 'fx-card-hit-player' : 'fx-card-hit-enemy';
        card.classList.remove('fx-card-hit-player', 'fx-card-hit-enemy', 'fx-card-crit');
        void card.offsetWidth;
        card.classList.add(hitCls);
        if (crit) card.classList.add('fx-card-crit');
        clearTimeout(card.__fxHitT);
        card.__fxHitT = setTimeout(function () {
            card.classList.remove('fx-card-hit-player', 'fx-card-hit-enemy', 'fx-card-crit');
        }, crit ? 560 : 380);
    }

    // === «Призрачная» полоса HP: держит старую ширину и догоняет новую ===
    function ensureGhost(bar) {
        const channel = bar && bar.parentNode;
        if (!channel) return null;
        let ghost = null;
        for (let i = 0; i < channel.children.length; i++) {
            if (channel.children[i].classList && channel.children[i].classList.contains('battle-ghost-bar')) {
                ghost = channel.children[i];
                break;
            }
        }
        if (!ghost) {
            ghost = document.createElement('div');
            ghost.className = 'battle-ghost-bar';
            ghost.setAttribute('aria-hidden', 'true');
            channel.insertBefore(ghost, channel.firstChild);
        }
        return ghost;
    }

    function prepareBars() {
        const list = [];
        for (let i = 0; i < GHOST_BARS.length; i++) {
            const cfg = GHOST_BARS[i];
            const bar = document.getElementById(cfg.barId);
            if (!bar) continue;
            const ghost = ensureGhost(bar);
            if (!ghost) continue;
            const prev = parseFloat(bar.style.width);
            list.push({ bar: bar, ghost: ghost, prev: isNaN(prev) ? 0 : prev });
        }
        return list;
    }

    function applyBars(list) {
        for (let i = 0; i < list.length; i++) {
            const item = list[i];
            const newW = parseFloat(item.bar.style.width);
            if (isNaN(newW)) continue;
            const ghost = item.ghost;
            if (newW < item.prev - 0.05) {
                // Урон: призрак мгновенно занимает старую ширину и плавно опаздывает.
                ghost.style.transition = 'none';
                ghost.style.width = item.prev + '%';
                void ghost.offsetWidth;
                ghost.style.transition = '';
                ghost.style.width = newW + '%';
            } else if (newW > item.prev + 0.05) {
                // Лечение/рост: призрак догоняет сразу, без следа.
                ghost.style.transition = 'none';
                ghost.style.width = newW + '%';
            }
        }
    }

    // === Всплывающая цифра урона/лечения/крита над иконкой ===
    function floatNumber(targetId, amount, kind, opts) {
        opts = opts || {};
        const target = document.getElementById(targetId);
        if (!target || !amount || amount <= 0) return;
        const tab = battleTab();
        if (!tab) return;
        const tabRect = tab.getBoundingClientRect();
        const card = getCard(targetId);
        const r = (card || target).getBoundingClientRect();
        const el = document.createElement('div');
        const isCrit = !!opts.crit;
        const isHeal = !!opts.heal;
        el.className = 'battle-float-num ' + (kind === 'player' ? 'float-player' : 'float-enemy');
        if (isCrit) el.classList.add('float-crit');
        if (isHeal) el.classList.add('float-heal');
        if (!isCrit && !isHeal && amount >= 250) el.classList.add('float-big');
        if (isCrit) {
            const critTag = (window.GameLang && typeof window.GameLang.phrase === 'function')
                ? window.GameLang.phrase('КРИТ!')
                : 'КРИТ!';
            el.innerHTML = '−' + Math.round(amount) + '<span class="float-tag">' + critTag + '</span>';
        } else {
            el.textContent = (isHeal ? '+' : '−') + Math.round(amount);
        }
        const jitter = (Math.random() * 14 - 7);
        el.style.left = (r.left - tabRect.left + r.width * 0.62 + jitter + (tab.scrollLeft || 0)) + 'px';
        el.style.top = (r.top - tabRect.top + 2 + (tab.scrollTop || 0)) + 'px';
        tab.appendChild(el);
        setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, isCrit ? 1200 : (isHeal ? 1000 : 980));
    }

    // === Тёплые искры (каст/щит/лечение) ===
    function spawnSparks(target, tone) {
        if (!target || reducedMotion()) return;
        const tab = battleTab();
        if (!tab) return;
        const tabRect = tab.getBoundingClientRect();
        const r = target.getBoundingClientRect();
        const layer = document.createElement('div');
        layer.className = 'battle-spark-layer';
        layer.setAttribute('aria-hidden', 'true');
        layer.style.left = (r.left - tabRect.left + r.width / 2 + (tab.scrollLeft || 0)) + 'px';
        layer.style.top = (r.top - tabRect.top + r.height / 2 + (tab.scrollTop || 0)) + 'px';
        const core = document.createElement('div');
        core.className = 'battle-spark-core core-' + tone;
        layer.appendChild(core);
        const count = tone === 'shield' ? 18 : (tone === 'cast' ? 14 : 12);
        for (let i = 0; i < count; i++) {
            const p = document.createElement('i');
            p.className = 'battle-spark spark-' + tone;
            const ang = (Math.PI * 2 * i / count) + (Math.random() * 0.5 - 0.25);
            const dist = (tone === 'shield' ? 30 : 24) + Math.random() * (tone === 'shield' ? 28 : 28);
            p.style.setProperty('--dx', (Math.cos(ang) * dist).toFixed(1) + 'px');
            p.style.setProperty('--dy', (Math.sin(ang) * dist - (tone === 'heal' ? 20 : 8)).toFixed(1) + 'px');
            p.style.setProperty('--sz', (3 + Math.random() * 3.2).toFixed(2) + 'px');
            p.style.animationDelay = Math.round(Math.random() * 70) + 'ms';
            layer.appendChild(p);
        }
        tab.appendChild(layer);
        setTimeout(function () { if (layer.parentNode) layer.parentNode.removeChild(layer); }, 1050);
    }

    // === Тёплое кольцо щита вокруг цели ===
    function spawnRing(target, tone) {
        if (!target || reducedMotion()) return;
        const tab = battleTab();
        if (!tab) return;
        const tabRect = tab.getBoundingClientRect();
        const r = target.getBoundingClientRect();
        const ring = document.createElement('div');
        ring.className = 'battle-shield-ring ring-' + tone;
        ring.setAttribute('aria-hidden', 'true');
        ring.style.left = (r.left - tabRect.left + r.width / 2 + (tab.scrollLeft || 0)) + 'px';
        ring.style.top = (r.top - tabRect.top + r.height / 2 + (tab.scrollTop || 0)) + 'px';
        tab.appendChild(ring);
        setTimeout(function () { if (ring.parentNode) ring.parentNode.removeChild(ring); }, 850);
    }

    function castFx(isShield) {
        const icon = document.getElementById('battle-player-icon');
        if (!icon) return;
        const card = getCard('battle-player-icon');
        if (isShield) {
            shieldFx();
        } else {
            if (card) flashClass(card, 'fx-cast', 420);
            spawnSparks(icon, 'cast');
        }
    }

    function shieldFx() {
        const t = nowMs();
        if (t - N.shieldAt < 180) return;
        N.shieldAt = t;
        const icon = document.getElementById('battle-player-icon');
        const card = getCard('battle-player-icon');
        if (!card) return;
        flashClass(card, 'fx-shielded', 720);
        spawnRing(icon || card, 'shield');
        spawnSparks(icon || card, 'shield');
    }

    function healFx(side, amount) {
        if (!amount || amount < 1) return;
        const t = nowMs();
        const iconId = side === 'player' ? 'battle-player-icon' : 'battle-enemy-icon-container';
        const target = document.getElementById(iconId);
        if (!target) return;
        if (side === 'player') {
            if (t - N.healAtPlayer < 180) return;
            N.healAtPlayer = t;
        } else {
            if (t - N.healAtEnemy < 180) return;
            N.healAtEnemy = t;
        }
        const card = getCard(iconId);
        if (card) flashClass(card, 'fx-healed', 540);
        spawnRing(target, 'heal');
        spawnSparks(target, 'heal');
        floatNumber(iconId, amount, side, { heal: true });
    }

    // === Крит: помечаем по логу боя, применяем к следующему урону ===
    function consumeCrit(side) {
        const t = nowMs();
        if (t > N.critUntil) return false;
        if (N.critTarget && N.critTarget !== side) return false;
        N.critUntil = 0;
        N.critTarget = null;
        return true;
    }

    function hookLogBattle() {
        const orig = window.logBattle;
        if (typeof orig !== 'function' || orig.__fxWrapped) return;
        const wrapped = function (text, color) {
            const res = orig.apply(this, arguments);
            try {
                const plain = String(text == null ? '' : text).replace(/<[^>]*>/g, ' ');
                if (/крит|crit/i.test(plain)) {
                    N.critUntil = nowMs() + 1600;
                    N.critTarget = /враг наносит|кровопийца|враг.*удар|враг.*атак|enemy deals|bloodsucker/i.test(plain) ? 'player' : null;
                }
                const shieldLog = /щит выдержал|барьер поглотил|константа поглотила|защита полностью блокирует|щит поглотил|поглощает весь урон|щит отчаянного озарения|элементарный щит|абсолютная константа|the shield withstood|the barrier absorbed|the constant absorbed|the defense fully blocks|the shield absorbed|absorbs all damage|shield of desperate insight|elemental shield|absolute constant/i;
                if (shieldLog.test(plain) && !/щит страха|shield of fear/i.test(plain)) {
                    shieldFx();
                }
            } catch (e) { /* лог не должен ломать бой */ }
            return res;
        };
        wrapped.__fxWrapped = true;
        window.logBattle = wrapped;
    }

    // === Обёртка castSpell: тёплые искры при успешном касте ===
    function hookCastSpell() {
        const orig = window.castSpell;
        if (typeof orig !== 'function' || orig.__fxWrapped) return;
        const wrapped = function (spellId) {
            const st = window.battleState;
            const before = st ? {
                cd: Number(st.spellCooldown) || 0,
                mana: Number(st.mana) || 0,
                php: Number(st.playerHp) || 0,
                ehp: Number(st.enemyHp) || 0,
                shield: Number(st.shieldEndTime) || 0
            } : null;
            const res = orig.apply(this, arguments);
            try {
                const now = window.battleState;
                if (st && before && now && now.active) {
                    const cast = (Number(now.spellCooldown) || 0) !== before.cd
                        || (Number(now.mana) || 0) !== before.mana
                        || (Number(now.playerHp) || 0) !== before.php
                        || (Number(now.enemyHp) || 0) !== before.ehp
                        || (Number(now.shieldEndTime) || 0) !== before.shield;
                    if (cast) {
                        const id = String(spellId || '');
                        const isShield = /shield|constanta|barrier|ward|barto_faith/i.test(id);
                        castFx(isShield);
                    }
                }
            } catch (e) { /* эффекты не должны ломать каст */ }
            return res;
        };
        wrapped.__fxWrapped = true;
        window.castSpell = wrapped;
    }

    // === Акцент победы / поражения ===
    function playResultAccent(kind) {
        const tab = battleTab();
        if (!tab) return;
        const old = document.getElementById('battle-result-accent');
        if (old && old.parentNode) old.parentNode.removeChild(old);
        const el = document.createElement('div');
        el.id = 'battle-result-accent';
        el.className = 'battle-result-accent result-' + kind;
        el.setAttribute('aria-hidden', 'true');
        tab.appendChild(el);
        setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 1250);
    }

    function maybePlayResult() {
        const t = nowMs();
        if (t - N.resultAt < 1200) return;
        const st = window.battleState || {};
        const php = Number(st.playerHp) || 0;
        const ehp = Number(st.enemyHp) || 0;
        let kind = null;
        if (php <= 0) kind = 'defeat';
        else if (ehp <= 0) kind = 'victory';
        if (!kind) {
            setLowHpState(false);
            return;
        }
        N.resultAt = t;
        setLowHpState(false);
        playResultAccent(kind);
    }

    function hookCheckBattleEnd() {
        const orig = window.checkBattleEnd;
        if (typeof orig !== 'function' || orig.__fxWrapped) return;
        const wrapped = function () {
            const wasActive = !!(window.battleState && window.battleState.active);
            if (wasActive) N.wasActive = true;
            const res = orig.apply(this, arguments);
            try {
                if (wasActive && window.battleState && !window.battleState.active) {
                    N.wasActive = false;
                    maybePlayResult();
                }
            } catch (e) { /* эффекты не должны ломать конец боя */ }
            return res;
        };
        wrapped.__fxWrapped = true;
        window.checkBattleEnd = wrapped;
    }

    // === Обёртка updateBattleUI: сравниваем HP и запускаем эффекты ===
    function hookUpdate() {
        const orig = window.updateBattleUI;
        if (typeof orig !== 'function' || orig.__fxWrapped) return;
        const wrapped = function () {
            const bars = prepareBars();
            orig.apply(this, arguments);
            applyBars(bars);
            try {
                const st = window.battleState || {};
                if (!st.active) {
                    if (N.wasActive) {
                        N.wasActive = false;
                        maybePlayResult();
                    } else {
                        setLowHpState(false);
                    }
                    return;
                }
                N.wasActive = true;
                const php = Number(st.playerHp) || 0;
                const ehp = Number(st.enemyHp) || 0;
                const maxP = Number(st.playerMaxHp) || 1;

                if (N.prevPlayerHp !== null && php < N.prevPlayerHp - 0.5) {
                    const dmg = N.prevPlayerHp - php;
                    const crit = consumeCrit('player');
                    shake(dmg >= 300 || crit);
                    flash();
                    hitCard('player', dmg, crit);
                    floatNumber('battle-player-icon', dmg, 'player', { crit: crit });
                    if (window.SoundManager) window.SoundManager.playSpell('physical');
                } else if (N.prevPlayerHp !== null && php > N.prevPlayerHp + 0.5) {
                    healFx('player', php - N.prevPlayerHp);
                }

                if (N.prevEnemyHp !== null && ehp < N.prevEnemyHp - 0.5) {
                    const dmg = N.prevEnemyHp - ehp;
                    const crit = consumeCrit('enemy');
                    hitCard('enemy', dmg, crit);
                    // по врагу — лёгкая тряска только при крите/большом уроне
                    if (dmg >= 500 || crit) { shake(true); if (window.SoundManager) window.SoundManager.playSpell('fire'); }
                    floatNumber('battle-enemy-icon-container', dmg, 'enemy', { crit: crit });
                } else if (N.prevEnemyHp !== null && ehp > N.prevEnemyHp + 0.5) {
                    healFx('enemy', ehp - N.prevEnemyHp);
                }

                N.prevPlayerHp = php;
                N.prevEnemyHp = ehp;
                updateVignette();
                setLowHpState(php > 0 && php / maxP <= 0.3);
            } catch (e) { /* эффекты не должны ломать бой */ }
        };
        wrapped.__fxWrapped = true;
        window.updateBattleUI = wrapped;
    }

    // === «ПРОСЫПАНИЕ» ЭКРАНА БОЯ: мозаика собирается за доли секунды ===
    function playMosaicAwaken() {
        const tab = battleTab();
        if (!tab) return;
        const old = document.getElementById('battle-mosaic');
        if (old && old.parentNode) old.parentNode.removeChild(old);
        const mosaic = document.createElement('div');
        mosaic.id = 'battle-mosaic';
        mosaic.className = 'battle-mosaic';
        const COLS = 8, ROWS = 12;
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                const cell = document.createElement('div');
                cell.className = 'battle-mosaic-cell';
                // Волна: ячейки исчезают по диагонали (delay по сумме координат).
                cell.style.animationDelay = ((r + c) * 18) + 'ms';
                mosaic.appendChild(cell);
            }
        }
        tab.appendChild(mosaic);
        setTimeout(function () { if (mosaic.parentNode) mosaic.parentNode.removeChild(mosaic); }, 1200);
    }
    // Публичная точка: battle_intro вызывает её в момент снятия затемнения,
    // чтобы мозаика проигралась именно тогда, когда бой становится виден.
    window.playBattleMosaic = playMosaicAwaken;

    // Сбрасываем «предыдущие» значения при старте нового боя, чтобы
    // первый апдейт не выдал ложный урон от старого сейва.
    function hookStartBattle() {
        const origStart = window.startBattle;
        if (typeof origStart !== 'function' || origStart.__fxWrapped) return;
        const wrappedStart = function () {
            N.prevPlayerHp = null;
            N.prevEnemyHp = null;
            N.critUntil = 0;
            N.critTarget = null;
            N.resultAt = 0;
            N.healAtPlayer = 0;
            N.healAtEnemy = 0;
            const oldAccent = document.getElementById('battle-result-accent');
            if (oldAccent && oldAccent.parentNode) oldAccent.parentNode.removeChild(oldAccent);
            const oldLow = document.getElementById('battle-low-hp-overlay');
            if (oldLow) oldLow.classList.remove('on');
            const pCard = getCard('battle-player-icon');
            if (pCard) pCard.classList.remove('fx-low-hp');
            // Звук «гула боя» и подстройка цвета частиц под врага.
            if (window.SoundManager) window.SoundManager.playSpell('dark');
            if (window.AmbientFX && typeof window.AmbientFX.autoMode === 'function') window.AmbientFX.autoMode();
            // Мозаика запускается только battle_intro в момент снятия затемнения —
            // здесь она была бы под оверлеем и просто мешала (два вызова на бой).
            const res = origStart.apply(this, arguments);
            N.wasActive = !!(window.battleState && window.battleState.active);
            return res;
        };
        wrappedStart.__fxWrapped = true;
        window.startBattle = wrappedStart;
    }

    // === 10) Виньетка настроения: включаем mood-dark, когда фон диалога очень тёмный ===
    function watchMood() {
        const dlg = document.getElementById('dialogue-screen');
        if (!dlg || dlg.__moodWatched) return;
        dlg.__moodWatched = true;
        const apply = function () {
            const bg = (dlg.style.background || '').toLowerCase().replace(/\s+/g, '');
            const veryDark = /rgba\(0,0,0,0\.(9[0-9]|[1-9])/.test(bg) || /rgba\(4,4,8/.test(bg) || /#0[0-9a-f]{5}/.test(bg);
            const open = dlg.style.display === 'flex';
            if (open && veryDark) document.body.classList.add('mood-dark');
            else document.body.classList.remove('mood-dark');
        };
        if (typeof MutationObserver === 'function') {
            new MutationObserver(apply).observe(dlg, { attributes: true, attributeFilter: ['style'] });
        }
    }

    function initFx() {
        hookLogBattle();
        hookCastSpell();
        hookCheckBattleEnd();
        hookStartBattle();
        hookUpdate();
        updateVignette();
        watchMood();
    }

    if (document.readyState === 'loading') {
        initFx();
        document.addEventListener('DOMContentLoaded', initFx);
    } else {
        initFx();
    }
})();
