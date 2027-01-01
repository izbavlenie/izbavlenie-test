// Карта иконок боссов для интро (когда в последней реплике портрет не показан).
window.BATTLE_INTRO_ICONS = {
    bandit: 'icons/mage_dialogue.png',
    elite: 'icons/necromage.jpg',
    girl: 'icons/alicia_helmet.png',
    bloodsucker: 'icons/spirit_bloodsucker.png',
    gerard_boss: 'icons/gerard.png',
    galdik_child: 'icons/galdik_child.jpg',
    galdik_fake: 'icons/marmas.jpg',
    galdik_madness: 'icons/galdik_hysteria.jpg',
    galdik_pair: 'icons/galdik.png',
    inq_soldier: 'icons/inq_soldier.png',
    glouk: 'icons/glouk.webp',
    galdik_intro: 'icons/galdik_ball.png',
    ball_noble: 'icons/ball_noble.png',
    cassian_gray: 'icons/cassian_gray.png',
    spirit: 'icons/spirit_weak.png',
    spencer_javelins: 'icons/spencer.png',
    durrian_sparring: 'icons/sect_durrian.png',
    necro_memory_soldier: 'icons/necromage.jpg',
    lucian_soldier: 'icons/lucian.png',
    baron_steizer: 'icons/baron_steizer.png',
    tutorial_dragon: 'icons/ghost_dialogue.jpg',
    light_wisp: 'icons/sect_lina.png',
    light_seraph: 'icons/sect_lina.png',
    light_aegis: 'icons/sect_lina.png'
};

// Универсальный вход: интро → бой. speaker: 'player' (иконка вниз) / 'enemy' (вверх).
window.introThenBattle = function (enemyType, speaker, iconOverride, storyBattle) {
    const spk = speaker === 'player' ? 'player' : 'enemy';
    // Для реплики героя НЕ берём иконку из карты врагов — иначе бандитовский
    // портрет старика летит в ячейку игрока. Пустая строка → playBattleIntro
    // возьмёт getCurrentAvatarFile() (реальный аватар Румиса).
    const icon = spk === 'player' ? '' : (iconOverride || (window.BATTLE_INTRO_ICONS[enemyType] || ''));
    if (typeof window.playBattleIntro === 'function') {
        window.playBattleIntro({
            speaker: spk,
            iconSrc: icon,
            onReady: function () { if (typeof window.startBattle === 'function') window.startBattle(enemyType, storyBattle); }
        });
    } else if (typeof window.startBattle === 'function') window.startBattle(enemyType, storyBattle);
};

// ============================================================
// BATTLE INTRO (прототип 24.11): «как в Undertale».
// Перед боем фокусируемся на иконке говорящего, держим ~1с,
// затем она улетает ровно в свою боевую иконку (игрока/врага),
// и только после этого убирается затемнение — бой уже идёт.
// Пока подключено только к бою с Некромантом ( реплика героя).
// ============================================================

window.playBattleIntro = function (opts) {
    try {
        opts = opts || {};
        const speaker = opts.speaker === 'enemy' ? 'enemy' : 'player';
        const onReady = typeof opts.onReady === 'function' ? opts.onReady : function () {};
        const onDone = typeof opts.onDone === 'function' ? opts.onDone : function () {};
        // Аудит 25.11: укоротили интро (было 2400 мс + 320 мс затухание ≈ 2.8 с —
        // иконка уже приземлилась, а поле боя всё ещё под затемнением).
        const DUR = Number(opts.duration) > 0 ? Number(opts.duration) : 1500;
        const FADE = 220;
        let iconSrc = opts.iconSrc || '';
        if (!iconSrc) {
            iconSrc = (typeof window.getCurrentAvatarFile === 'function')
                ? window.getCurrentAvatarFile() : 'icons/rumis.jpg';
        }

        const old = document.getElementById('battle-intro-overlay');
        if (old && old.parentNode) old.parentNode.removeChild(old);

        const overlay = document.createElement('div');
        overlay.id = 'battle-intro-overlay';
        overlay.innerHTML =
            '<div id="battle-intro-glow"></div>' +
            '<div id="battle-intro-icon"><img src="' + iconSrc + '" alt=""></div>' +
            '<div class="bi-lid bi-top"></div><div class="bi-lid bi-bot"></div>';
        document.body.appendChild(overlay);

        // Поднимаем бой ПОД затемнением: так его иконки уже в DOM и у них
        // реальные координаты, куда мы и будем лететь.
        onReady();

        const icon = document.getElementById('battle-intro-icon');
        const glow = document.getElementById('battle-intro-glow');

        // Небольшая пауза, чтобы макет боя успел применить display/layout.
        setTimeout(function () {
            let dx = 0, dy = 0, scaleEnd = 0.35;
            const target = speaker === 'enemy'
                ? document.getElementById('battle-enemy-icon-container')
                : document.getElementById('battle-player-icon');
            if (target && icon) {
                const t = target.getBoundingClientRect();
                const i = icon.getBoundingClientRect();
                const cx = i.left + i.width / 2;
                const cy = i.top + i.height / 2;
                dx = (t.left + t.width / 2) - cx;
                dy = (t.top + t.height / 2) - cy;
                scaleEnd = (t.width || 50) / (i.width || 1);
            }

            if (icon && icon.animate) {
                icon.animate([
                    { transform: 'scale(0.7)', opacity: 0, offset: 0 },
                    { transform: 'scale(1.9)', opacity: 1, offset: 0.21 },
                    { transform: 'scale(2.0)', opacity: 1, offset: 0.62 },
                    { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + scaleEnd + ')', opacity: 0.95, offset: 1 }
                ], { duration: DUR, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
            }
            if (glow && glow.animate) {
                glow.animate([
                    { opacity: 0, transform: 'scale(0.8)', offset: 0 },
                    { opacity: 0.85, transform: 'scale(1.3)', offset: 0.32 },
                    { opacity: 0.7, transform: 'scale(1.35)', offset: 0.62 },
                    { opacity: 0, transform: 'scale(1.1)', offset: 1 }
                ], { duration: DUR, easing: 'ease-out', fill: 'forwards' });
            }

            // Иконка приземлилась — плавно проявляем бой и гарантированно
            // снимаем оверлей по таймеру (на onfinish анимации полагаться нельзя:
            // в headless / при фоновой вкладке событие может не наступить).
            setTimeout(function () {
                // Аудит 26.11: мозаику создаём ПОД затемнением, чтобы при снятии
                // оверлея экран сразу показывал мозаику (иначе было: бой →
                // мозаика → бой — двойное «прогружение»). Мозаика сама растворяется
                // и раскрывает бой — это единственный переход.
                if (typeof window.playBattleMosaic === 'function') window.playBattleMosaic();
                if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
                onDone();
            }, DUR + 40);
        }, 60);
    } catch (e) {
        console.error('playBattleIntro:', e);
        const overlay = document.getElementById('battle-intro-overlay');
        if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
        if (typeof opts.onReady === 'function') opts.onReady();
        if (typeof opts.onDone === 'function') opts.onDone();
    }
};
