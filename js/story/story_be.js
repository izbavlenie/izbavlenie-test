// Единый be-движок для сюжетных сцен.
// Заменяет пять локальных копий из story_act2 / story_act3_descent /
// story_act3_failed / story_act3_finale / story_ball_eve.
// Грузится до story-файлов; внутри их IIFE bare-идентификаторы beX
// резолвятся в эти window-функции.
(function () {
    // Фразовый перевод реплик и подписей; при RU или отсутствии словаря — как есть.
    const tr = (s) => (window.GameLang && typeof window.GameLang.phrase === 'function') ? window.GameLang.phrase(s) : s;

    window.beBegin = function () {
        const d = document.getElementById('dialogue-screen');
        if (!d) return false;
        if (typeof window.cancelDialogueClose === 'function') window.cancelDialogueClose();
        d.style.display = 'flex';
        // Обычные диалоги лежат поверх хаба/боя (см. #dialogue-screen:not(.crystal-call)
        // в theme-overrides.css); звонки через кристалл остаются в потоке хаба.
        d.style.zIndex = d.classList.contains('crystal-call') ? '1000' : '100000';
        if (window.__dlgOpenTimer) clearTimeout(window.__dlgOpenTimer);
        window.__dlgOpenTimer = setTimeout(() => { window.__dlgOpenTimer = null; d.style.opacity = '1'; }, 50);
        return true;
    };

    // textColor — необязательный цвет текста реплики (цветные ветки вводного эпизода).
    window.beNarr = function (t, textColor) {
        const portrait = document.getElementById('dlg-portrait');
        const speaker = document.getElementById('dlg-speaker');
        const text = document.getElementById('dlg-text');
        if (portrait) portrait.style.opacity = '0';
        if (speaker) { speaker.innerText = ''; speaker.style.color = '#ccc'; }
        if (text) { text.innerText = tr(t); text.style.color = textColor || ''; }
    };

    // Эмоции Румиса: необязательный второй аргумент с фолбэком на базовый портрет;
    // третий аргумент — цвет текста реплики.
    window.beHero = function (t, emo, textColor) {
        let iconUrl = emo ? 'icons/rumis_' + emo + '.webp' : 'icons/rumis.jpg';
        if (window.introEpisodeActive) {
            // Молодой Румис во сне; пока intro_rumis_* не нарисованы — плейсхолдеры.
            const introMap = {
                concern: 'icons/rumis_concern.webp',
                determined: 'icons/rumis_determined.webp',
                smirk: 'icons/rumis_joy.webp',
                joy: 'icons/rumis_joy.webp',
                rage: 'icons/rumis_rage.webp',
                sorrow: 'icons/rumis_sorrow.webp'
            };
            iconUrl = emo ? (introMap[emo] || 'icons/rumis.jpg') : 'icons/rumis.jpg';
        }
        window.setDialoguePortrait(iconUrl, '', '#00b3ff');
        const speaker = document.getElementById('dlg-speaker');
        const text = document.getElementById('dlg-text');
        if (speaker) {
            if (window.introEpisodeActive) {
                speaker.innerText = tr('Румис');
                speaker.style.color = '#9fd8ff';
            } else {
                speaker.innerText = '';
                speaker.style.color = '#ccc';
            }
        }
        if (text) { text.innerText = tr(t); text.style.color = textColor || ''; }
    };

    // icon может быть пустым — тогда портрет показывает emoji; textColor красит реплику.
    // fallbackIcon — необязательный внешний плейсхолдер, если нового intro_ассета ещё нет.
    window.beSay = function (icon, emoji, color, name, t, textColor, fallbackIcon) {
        window.setDialoguePortrait(icon, emoji, color, fallbackIcon);
        const speaker = document.getElementById('dlg-speaker');
        const text = document.getElementById('dlg-text');
        if (speaker) { speaker.innerText = tr(name); speaker.style.color = color; }
        if (text) { text.innerText = tr(t); text.style.color = textColor || ''; }
    };

    window.beBtn = function (label, fn, color) {
        const options = document.getElementById('dlg-options');
        let b = document.createElement('button');
        b.className = 'dialogue-btn';
        if (label === '...') {
            // Кнопка-заглушка «...» из старых сцен: показываем стрелку вместо многоточия.
            b.classList.add('dialogue-btn-continue');
            b.innerHTML = '<img src="icons/ui_arrow.png" alt="">';
        } else {
            b.innerText = tr(label);
        }
        if (color) b.style.color = color;
        b.onclick = fn;
        options.appendChild(b);
        return b;
    };

    window.beClear = function () { const o = document.getElementById('dlg-options'); if (o) o.innerHTML = ''; };

    window.beClose = function () {
        const d = document.getElementById('dialogue-screen');
        if (d) { d.style.background = ''; d.classList.remove('crystal-call'); }
        window.closeDialogueView(true);
        if (typeof updateMainCards === 'function') updateMainCards();
    };

    window.beBg = function (css) {
        const d = document.getElementById('dialogue-screen');
        if (d) d.style.background = css;
    };

    window.beSave = function () { if (typeof saveGame === 'function') saveGame(); };

    // Фон замка под тёмной вуалью: loc 'court' | 'dorm' | 'guest' | 'vist' | 'church'.
    window.beCastleBg = function (loc) {
        const t = (typeof window.ch3TimeOfDay === 'string' && window.ch3TimeOfDay) || 'day';
        const f = loc === 'court' ? 'castle' : 'castle_' + loc;
        return `linear-gradient(rgba(12, 8, 20, 0.55), rgba(6, 4, 12, 0.78)), url('img/bg_irismond_${f}_${t}.webp') center/cover, url('img/bg_forest.jpg') center/cover`;
    };
})();
