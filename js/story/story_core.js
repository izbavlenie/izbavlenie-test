// ==========================================
// ДВИЖОК СЮЖЕТА И ДИАЛОГОВ (js/story/story_core.js)
// Базовые функции, катсцены, интерактивное обучение
// ==========================================

window.activeCutscene = window.activeCutscene || null;

// Показ текущего слайда катсцены. Общий вход для клика по книге и для
// возобновления после F5 (resumePendingCutscene).
window.showCutsceneSlide = function() {
    if (window.activeCutscene === 'midlock') {
        if (typeof window.showMidlockSlide === 'function') window.showMidlockSlide();
    } else if (window.activeCutscene === 'necro_defeat') {
        if (typeof window.showNecromancerVictorySlide === 'function') window.showNecromancerVictorySlide();
    } else if (window.activeCutscene === 'midlock_arrival') {
        if (typeof window.showMidlockArrivalSlide === 'function') window.showMidlockArrivalSlide();
    } else if (window.activeCutscene === 'galdik_finale_hand' || window.activeCutscene === 'galdik_finale_no') {
        if (typeof window.showGaldikFinaleSlide === 'function') window.showGaldikFinaleSlide();
    } else if (window.activeCutscene === 'act3_madness_curtain') {
        if (typeof window.showAct3MadnessCurtainSlide === 'function') window.showAct3MadnessCurtainSlide();
    } else if (window.activeCutscene === 'act3_escape') {
        if (typeof window.showAct3EscapeSlide === 'function') window.showAct3EscapeSlide();
    } else if (window.activeCutscene === 'act3_pair_reveal') {
        if (typeof window.showAct3PairRevealSlide === 'function') window.showAct3PairRevealSlide();
    } else if (window.activeCutscene === 'act3_departure') {
        if (typeof window.showAct3DepartureSlide === 'function') window.showAct3DepartureSlide();
    } else if (window.activeCutscene === 'act3_desert_end') {
        if (typeof window.showAct3DesertEndSlide === 'function') window.showAct3DesertEndSlide();
    } else if (window.activeCutscene === 'galdik_expulsion') {
        if (typeof window.showGaldikExpulsionSlide === 'function') window.showGaldikExpulsionSlide();
    } else if (window.activeCutscene === 'act2_end') {
        if (typeof window.showAct2EndSlide === 'function') window.showAct2EndSlide();
    } else if (window.activeCutscene === 'ball_jump') {
        if (typeof window.showBallJumpSlide === 'function') window.showBallJumpSlide();
    } else if (window.activeCutscene === 'gerard_a') {
        if (typeof window.showGerardASlide === 'function') window.showGerardASlide();
    } else if (window.activeCutscene === 'gerard_b') {
        if (typeof window.showGerardBSlide === 'function') window.showGerardBSlide();
    } else if (typeof isEndingPhase !== 'undefined' && isEndingPhase) {
        if (typeof window.showEndingSlide === 'function') window.showEndingSlide();
    } else {
        window.showSlide();
    }
};

// Возобновление катсцены после F5: чекпоинт пишется в saveGame, читается в loadGame.
window.resumePendingCutscene = function() {
    const cp = window.__pendingCutsceneResume;
    if (!cp || !cp.name) return false;
    window.__pendingCutsceneResume = null;
    window.activeCutscene = cp.name;
    window.currentIndex = Number(cp.index) || 0;
    const sc = document.getElementById('story-container');
    if (sc) sc.style.display = 'flex';
    const ds = document.getElementById('dialogue-screen');
    if (ds) ds.style.display = 'none';
    const hub = document.getElementById('game-hub');
    if (hub) hub.style.display = 'none';
    try { window.showCutsceneSlide(); } catch (e) { console.error('resumePendingCutscene:', e); return false; }
    return true;
};
window.isTransitioning = window.isTransitioning || false;
window.currentIndex = window.currentIndex || 0;
window.tutorialCompleted = false;
window.dialogueScrollState = null;

window.lockDialogueScroll = function() {
    if (window.dialogueScrollState) return;

    const scrollable = document.querySelector('.scrollable-content');
    window.dialogueScrollState = {
        htmlOverflow: document.documentElement.style.overflow,
        bodyOverflow: document.body.style.overflow,
        contentOverflow: scrollable ? scrollable.style.overflow : '',
        contentScrollTop: scrollable ? scrollable.scrollTop : 0
    };

    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    if (scrollable) {
        scrollable.style.overflow = 'hidden';
        scrollable.scrollTop = scrollable.scrollTop;
    }
};

window.unlockDialogueScroll = function() {
    const state = window.dialogueScrollState;
    if (!state) return;

    document.documentElement.style.overflow = state.htmlOverflow;
    document.body.style.overflow = state.bodyOverflow;
    const scrollable = document.querySelector('.scrollable-content');
    if (scrollable) {
        scrollable.style.overflow = state.contentOverflow;
        scrollable.scrollTop = state.contentScrollTop;
    }
    window.dialogueScrollState = null;
};

window.setDialoguePortrait = function(iconUrl, fallbackEmoji, borderColor, fallbackIcon) {
    const portrait = document.getElementById('dlg-portrait');
    if (!portrait) return;
    portrait.style.opacity = '1';
    
    portrait.style.border = 'none';
    portrait.style.borderRadius = '8px';
    portrait.style.background = 'transparent';
    
    if (borderColor) {
        portrait.style.boxShadow = `0 0 25px ${borderColor}`;
    } else {
        portrait.style.boxShadow = '0 0 15px rgba(0,0,0,0.8)';
    }

    // Пустой iconUrl — портрета нет, скрываем рамку.
    if (!iconUrl) {
        portrait.innerHTML = '';
        portrait.style.opacity = '0';
        return;
    }
    
    // 16.10: onerror — цепочка усечения имени (icons/count_heinrich_angry.webp →
    // icons/count_heinrich.png → ... ): эмоциональные варианты портретов,
    // которых ещё не нарисовано, деградируют в базовый портрет.
    // 28.12: необязательный fallbackIcon (data-fallback) — внешний плейсхолдер
    // для intro_ассетов, если ни вариант эмоции, ни базовый файл не найден.
    const fallbackAttr = fallbackIcon ? ` data-fallback="${fallbackIcon}"` : '';
    const hideImg = `img.style.display='none';img.parentNode.style.opacity='0';`;
    portrait.innerHTML = `
        <img src="${iconUrl}" class="icon-no-frame"${fallbackAttr} 
             onerror="(function(img){var cur=img.getAttribute('src')||'';var fb=img.getAttribute('data-fallback')||'';var seg=cur.split('/');var nm=seg[seg.length-1];var us=nm.lastIndexOf('_');var dot=nm.lastIndexOf('.');if(fb&&cur===fb){${hideImg}return;}if(us>0&&dot>us){seg[seg.length-1]=nm.slice(0,us)+nm.slice(dot);var next=seg.join('/');if(fb&&next===fb){img.setAttribute('data-fallback','');}img.setAttribute('src',next);}else if(fb){img.setAttribute('data-fallback','');img.setAttribute('src',fb);}else{${hideImg}}})(this)" 
             style="display: block; width: 100%; height: 100%; object-fit: cover; transform: scale(1.05); border-radius: 8px;">
    `;
};

window.startPrologueCutscene = function() {
    window.currentIndex = 0;
    window.activeCutscene = null;
    window.isTransitioning = false;
    window.isPrologueActive = true;
    window.tutorialCompleted = false;
    // музыка пролога стартует именно с открытием катсцены (не в главном меню)
    if (window.AudioController) {
        window.AudioController.play('bgm-prologue', true);
    }
    // защита от «лишнего» клика во время открытия книги: пока не показан
    // первый слайд, клик по развороту не должен его пропускать (был баг —
    // второй клик по кнопке «Новая игра» попадал в книгу и листал на pic2)
    window.prologueIntroActive = true;

    const hub = document.getElementById('game-hub');
    if (hub) {
        hub.style.display = 'none';
        hub.style.opacity = '0';
    }

    const globalBg = document.getElementById('global-bg');
    if (globalBg) {
        globalBg.style.opacity = '0';
        globalBg.style.visibility = 'hidden';
    }

    const storyC = document.getElementById('story-container');
    if (storyC) {
        storyC.style.display = 'flex';
        storyC.style.opacity = '1';
    }

    const skipBtn = document.getElementById('skip-btn');
    if (skipBtn) skipBtn.style.display = 'block';

    // открытая пустая книга появляется сразу; первый слайд (картинка + текст)
    // постепенно проступает на ней — без анимации «раскрытия» обложки
    const intro = document.getElementById('book-intro');
    const openLayer = document.getElementById('book-open-layer');
    if (intro) {
        intro.style.display = 'none';
        intro.classList.remove('opening');
    }
    if (openLayer) openLayer.style.opacity = '1';
    ['left-panel', 'right-panel', 'flip-leaf'].forEach(function(id) {
        var e = document.getElementById(id);
        if (e) e.style.opacity = '1';
    });
    // сбрасываем контент в прозрачность, чтобы он проявился плавно (не рывком
    // от прошлой игры) — CSS-transition на img/text делает появление мягким
    ['story-image', 'story-text', 'continue-hint'].forEach(function(id) {
        var e = document.getElementById(id);
        if (e) e.style.opacity = '0';
    });
    // показываем пустой разворот, затем проступает первый слайд
    setTimeout(function() { window.showSlide(); }, 600);
};

window.startGame = function() {
    window.startPrologueCutscene();
};

window.showSlide = function() {
    if (typeof storyData === 'undefined') return;
    if (window.currentIndex >= storyData.length) { 
        window.endPrologue(); 
        return; 
    }
    // первый слайд показан — разблокируем клики по книге
    window.prologueIntroActive = false;
    
    const leaf = document.getElementById('flip-leaf');
    const leafTurning = leaf && leaf.classList.contains('leaf-turning');
    if (leaf && !leafTurning) {
        let leafText = document.getElementById('leaf-text');
        let leafTextBack = document.getElementById('leaf-text-back');
        if (leafText) leafText.innerText = storyData[window.currentIndex].text || '';
        if (leafTextBack) leafTextBack.innerText = (storyData[window.currentIndex + 1] || {}).text || '';
    }

    const currentSlide = storyData[window.currentIndex];
    const storyCn = document.getElementById('story-container');
    if (storyCn) {
        if (currentSlide.final) storyCn.classList.add('final-slide');
        else storyCn.classList.remove('final-slide');
    }
    const imgElement = document.getElementById('story-image');
    if (imgElement) {
        imgElement.onerror = currentSlide.fallback ? () => { imgElement.onerror = null; imgElement.src = currentSlide.fallback; } : null;
        imgElement.src = currentSlide.img;
        // плавная шторка: при перевороте основная картинка остаётся прежней,
        // а новая проступает поверх через #story-image-next (clip-path).
        // Поэтому при leafTurning НЕ трогаем opacity и НЕ меняем src заранее —
        // смена src уже произошла в таймере 520мс, шторка завершит переход.
    }
    // шторка: новая иллюстрация уже установлена на #story-image в 520мс;
    // сюда она нужна только как источник для следующего кадра (префетч ниже).
    // префетч следующей иллюстрации — к перевороту она уже в кэше, без задержки появления
    const nextPreload = storyData[window.currentIndex + 1];
    if (nextPreload) {
        let pi = new Image();
        pi.src = nextPreload.img;
    }
    
    let txt = document.getElementById('story-text');
    if (txt) txt.innerText = currentSlide.text;
    
    if (!leafTurning) {
        setTimeout(() => {
            if (imgElement) imgElement.style.opacity = '1';
            if (txt) txt.style.opacity = '1';
            let hint = document.getElementById('continue-hint');
            if (hint) hint.style.opacity = '1';
            window.isTransitioning = false;
        }, 50);
    }
};

window.startTutorialOfferDialogue = function() {
    let diagScreen = document.getElementById('dialogue-screen');
    if (!diagScreen) return;

    if (diagScreen.parentElement !== document.body) {
        document.body.appendChild(diagScreen);
    }

    diagScreen.style.position = 'fixed';
    diagScreen.style.inset = '0';
    diagScreen.style.zIndex = '100000';
    diagScreen.style.display = 'flex';
    diagScreen.style.background = 'radial-gradient(circle, rgba(5, 10, 25, 0.95) 0%, rgba(2, 3, 6, 0.98) 100%)';
    setTimeout(() => { diagScreen.style.opacity = '1'; }, 50);

    let spiritIcon = (typeof bossDialogueIcons !== 'undefined' && bossDialogueIcons['ghost']) ? bossDialogueIcons['ghost'] : 'icons/ghost_dialogue.jpg';
    window.setDialoguePortrait(spiritIcon, '', '#00ffff');

    const speaker = document.getElementById('dlg-speaker');
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options');

    if (speaker) {
        speaker.innerText = '????';
        speaker.style.color = '#00ffff';
    }
    if (text) {
        text.innerHTML = 'Твоя память угасает, Избавитель... Но прежде чем темные оковы сомкнутся вокруг твоей души, вспомни: каково это — обладать абсолютной мощью? Вспомни, как сокрушил Серебряного дракона на пике своих сил!';
    }
    if (options) {
        options.innerHTML = '';

        let btnBattle = document.createElement('button');
        btnBattle.className = 'dialogue-btn glint-btn';
        btnBattle.style.color = '#ffd700';
        btnBattle.style.fontWeight = 'bold';
        btnBattle.innerText = 'Вспомнить битву с Драконом (Обучение)';
        btnBattle.onclick = () => {
            diagScreen.style.opacity = '0';
            setTimeout(() => {
                diagScreen.style.display = 'none';
                diagScreen.style.zIndex = '60';
                window.startTutorialBattle();
            }, 400);
        };

        let btnSkip = document.createElement('button');
        btnSkip.className = 'dialogue-btn';
        btnSkip.style.color = '#aaa';
        btnSkip.innerText = 'Пропустить воспоминание (Для ветеранов)';
        btnSkip.onclick = () => {
            window.tutorialCompleted = true;
            diagScreen.style.opacity = '0';
            setTimeout(() => {
                diagScreen.style.display = 'none';
                diagScreen.style.zIndex = '60';
                window.currentIndex = 3;
                window.showSlide();
            }, 400);
        };

        options.appendChild(btnBattle);
        options.appendChild(btnSkip);
    }
};

window.startTutorialBattle = function() {
    window.tutorialCompleted = true;
    let storyC = document.getElementById('story-container');
    if (storyC) storyC.style.display = 'none';

    let hub = document.getElementById('game-hub');
    if (hub) {
        hub.style.display = 'flex';
        hub.style.opacity = '1';
    }

    let bg = document.getElementById('global-bg');
    if (bg) {
        bg.src = 'img/bg_dragon_mountains.jpg';
        bg.style.visibility = 'visible';
        bg.style.opacity = '1';
    }

    if (typeof startBattle === 'function') {
        introThenBattle('tutorial_dragon','enemy');
    }
};

window.resumePrologueAfterTutorial = function() {
    let diagScreen = document.getElementById('dialogue-screen');
    if (!diagScreen) return;

    if (diagScreen.parentElement !== document.body) {
        document.body.appendChild(diagScreen);
    }

    diagScreen.style.position = 'fixed';
    diagScreen.style.inset = '0';
    diagScreen.style.zIndex = '100000';
    diagScreen.style.display = 'flex';
    diagScreen.style.background = 'radial-gradient(circle, rgba(20, 0, 0, 0.95) 0%, rgba(2, 2, 4, 0.98) 100%)';
    setTimeout(() => { diagScreen.style.opacity = '1'; }, 50);

    let spiritIcon = (typeof bossDialogueIcons !== 'undefined' && bossDialogueIcons['ghost']) ? bossDialogueIcons['ghost'] : 'icons/ghost_dialogue.jpg';
    window.setDialoguePortrait(spiritIcon, '', '#00ffff');

    const speaker = document.getElementById('dlg-speaker');
    const text = document.getElementById('dlg-text');
    const options = document.getElementById('dlg-options');

    if (speaker) {
        speaker.innerText = 'Таинственный Дух';
        speaker.style.color = '#00ffff';
    }
    if (text) {
        text.innerHTML = 'Славная была победа... Весь континент трепетал перед твоим величием. Но ты ведь помнишь, что ждало тебя в темных коридорах королевского замка? Вернемся же к ночи твоего падения...';
    }
    if (options) {
        options.innerHTML = '';
        let btnReturn = document.createElement('button');
        btnReturn.className = 'dialogue-btn glint-btn';
        btnReturn.style.color = '#ff4d4d';
        btnReturn.style.fontWeight = 'bold';
        btnReturn.innerText = 'Очнуться в замке...';
        btnReturn.onclick = () => {
            diagScreen.style.opacity = '0';
            setTimeout(() => {
                diagScreen.style.display = 'none';
                diagScreen.style.zIndex = '60';

                if (typeof window.endBattleView === 'function') {
                    window.endBattleView();
                }
                if (typeof battleState !== 'undefined') {
                    battleState.active = false;
                    battleState.isTutorial = false;
                }

                let hub = document.getElementById('game-hub');
                if (hub) {
                    hub.style.display = 'none';
                    hub.style.opacity = '0';
                }

                let bg = document.getElementById('global-bg');
                if (bg) bg.style.opacity = '0';

                let storyC = document.getElementById('story-container');
                if (storyC) {
                    storyC.style.display = 'flex';
                    storyC.style.opacity = '1';
                }

                if (window.AudioController) {
                    window.AudioController.play('bgm-prologue', true);
                }

                window.currentIndex = 4;
                window.showSlide();
            }, 500);
        };
        options.appendChild(btnReturn);
    }
};

document.addEventListener('DOMContentLoaded', () => {
    const dialogueScreen = document.getElementById('dialogue-screen');
    if (dialogueScreen && typeof MutationObserver !== 'undefined') {
        const dialogueObserver = new MutationObserver(() => {
            if (getComputedStyle(dialogueScreen).display !== 'none') {
                window.lockDialogueScroll();
            } else {
                window.unlockDialogueScroll();
            }
        });
        dialogueObserver.observe(dialogueScreen, { attributes: true, attributeFilter: ['style', 'class'] });
    }

    const storyContainer = document.getElementById('story-container');
    if (storyContainer) {
        storyContainer.addEventListener('click', (e) => {
            if (e.target.id === 'skip-btn' || window.isTransitioning || window.prologueIntroActive) return;
            
            if (window.currentIndex === 2 && !window.tutorialCompleted && !window.activeCutscene) {
                window.startTutorialOfferDialogue();
                return;
            }

            // 07.12: после последнего слайда клик по странице раньше просто
            // перерисовывал ту же сцену (кнопка «Отправиться в Мидлок» оставалась
            // единственным выходом, и её легко не заметить). Теперь клик по
            // странице тоже продолжает путь.
            if (window.activeCutscene === 'necro_defeat' &&
                window.currentIndex >= (window.necromancerVictoryData || []).length) {
                window.startMidlockJourney();
                return;
            }

            window.isTransitioning = true;
            // Аудит 27.11: используем массив текущей катсцены (не глобал пролога).
            const slideData = window.__activeSlideData || (typeof storyData !== 'undefined' ? storyData : []);
            let leaf = document.getElementById('flip-leaf');
            // драматическая пауза перед финальным разворотом
            let turnDelay = (slideData[window.currentIndex + 1] && slideData[window.currentIndex + 1].final) ? 850 : 0;
            if (leaf) {
                if (turnDelay) leaf.style.animationDelay = turnDelay + 'ms';
                leaf.classList.add('leaf-turning');
            }
            /* тень на нижележащей странице должна уважать ту же драм-паузу,
               что и лист (финальный разворот) — передаём задержку через CSS-переменную */
            var storyBookEl = document.getElementById('story-book');
            if (storyBookEl) {
                storyBookEl.style.setProperty('--leaf-delay', turnDelay + 'ms');
                storyBookEl.classList.add('book-turning');
            }
            // Аудит 26.11: шелест страницы при перевороте книги.
            if (window.SoundManager) window.SoundManager.playUI('tab');
            /* плавная 2D-шторка: новая иллюстрация лежит слоем поверх старой
               и открывается от корешка. Запускаем сразу на клике — за 520мс
               (момент смены src в showSlide) шторка уже прикроет подмену. */
            var nextImg = document.getElementById('story-image-next');
            if (nextImg && slideData[window.currentIndex + 1]) {
                nextImg.src = slideData[window.currentIndex + 1].img;
                nextImg.classList.remove('revealing');
                void nextImg.offsetWidth; /* reflow — перезапуск анимации при быстрых кликах */
                nextImg.classList.add('revealing');
            }
            let hint = document.getElementById('continue-hint');
            if (hint) hint.style.opacity = '0';

            setTimeout(() => {
                window.currentIndex++; 
                window.showCutsceneSlide();
                let leafText = document.getElementById('leaf-text');
                if (leafText) leafText.innerText = (document.getElementById('story-text') || {}).innerText || '';
            }, 520 + turnDelay);
            setTimeout(() => {
                let leaf2 = document.getElementById('flip-leaf');
                if (leaf2) {
                    leaf2.classList.remove('leaf-turning');
                    leaf2.style.animationDelay = '';
                }
                let leafTextBack = document.getElementById('leaf-text-back');
                if (leafTextBack) {
                    if (typeof storyData !== 'undefined' && !window.activeCutscene && storyData[window.currentIndex + 1]) {
                        leafTextBack.innerText = storyData[window.currentIndex + 1].text || '';
                    } else {
                        leafTextBack.innerText = (document.getElementById('story-text') || {}).innerText || '';
                    }
                }
                // шторка дошла до конца: убираем слой, под ним уже новая картинка
                let nextImgR = document.getElementById('story-image-next');
                if (nextImgR) nextImgR.classList.remove('revealing');
                let imgR = document.getElementById('story-image');
                if (imgR) imgR.style.opacity = '1';
                var bookR = document.getElementById('story-book');
                if (bookR) bookR.classList.remove('book-turning');
                let hint2 = document.getElementById('continue-hint');
                if (hint2) hint2.style.opacity = '1';
                window.isTransitioning = false;
            }, 1070 + turnDelay);
        });
    }
});

window.skipPrologue = function(event) {
    if (event) event.stopPropagation(); 
    if (window.isTransitioning) return; 
    
    if (window.activeCutscene === 'midlock' || window.activeCutscene === 'gerard_a' || window.activeCutscene === 'gerard_b' || (typeof isEndingPhase !== 'undefined' && isEndingPhase)) {
        return; 
    }
    
    window.isTransitioning = true;
    window.prologueIntroActive = false;
    let img = document.getElementById('story-image');
    if (img) img.style.opacity = '0';
    let txt = document.getElementById('story-text');
    if (txt) txt.style.opacity = '0';
    let hint = document.getElementById('continue-hint');
    if (hint) hint.style.opacity = '0';
    let btn = document.getElementById('skip-btn');
    if (btn) btn.style.display = 'none';
    let introSkip = document.getElementById('book-intro');
    if (introSkip) introSkip.style.opacity = '0';
    let layerSkip = document.getElementById('book-open-layer');
    if (layerSkip) layerSkip.style.opacity = '1';
    ['left-panel', 'right-panel', 'flip-leaf'].forEach(function(id) {
        var e = document.getElementById(id);
        if (e) e.style.opacity = '1';
    });
    
    if (window.AudioController) {
        window.AudioController.stop();
    }
    
    setTimeout(() => { window.endPrologue(); }, 500);
};

/* переиспользуемый эффект моргания: два морга — под закрытыми веками
   выполняется swapFn (смена сцены), затем веки открываются.
   Используется и при переходе пролог→выбор класса, и при выходе в игру. */
window.playBlinkTransition = function(swapFn) {
    let ov = document.getElementById('blink-overlay');
    if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
    ov = document.createElement('div');
    ov.id = 'blink-overlay';
    ov.innerHTML = '<div class="blink-lid blink-top"></div><div class="blink-lid blink-bottom"></div>';
    document.body.appendChild(ov);
    setTimeout(() => { if (typeof swapFn === 'function') swapFn(); }, 1500);
    setTimeout(() => { if (ov && ov.parentNode) ov.parentNode.removeChild(ov); }, 3500);
};

window.endPrologue = function() {
    let storyC = document.getElementById('story-container');
    if (storyC) storyC.classList.remove('final-slide');

    if (window.AudioController) {
        window.AudioController.stop();
    }

    // эффект моргания: два морга — под закрытыми веками сцена меняется на выбор класса
    window.playBlinkTransition(function() {
        if (storyC) storyC.style.display = 'none';

        let bg = document.getElementById('global-bg');
        if (bg) {
            bg.src = 'img/bg_forest.jpg';
            bg.style.visibility = 'visible';
            bg.style.opacity = '1';
        }

        let pname = document.getElementById('profile-player-name');
        if (pname) pname.innerText = "Избавитель";

        let cScr = document.getElementById('class-screen');
        if (cScr) {
            cScr.style.display = 'flex';
            setTimeout(() => { cScr.style.opacity = '1'; }, 50);
        }
        // Пропуск пролога ставил isTransitioning=true и не снимал его:
        // переход книги уже завершён, экран выбора класса показан.
        window.isTransitioning = false;
        if (typeof isTransitioning !== 'undefined') isTransitioning = false;
    });
};

window.submitName = function() {
    let nameInput = document.getElementById('player-name-input');
    let val = nameInput ? nameInput.value.trim() : "";
    let pname = document.getElementById('profile-player-name');
    
    if (pname) pname.innerText = val === "" ? "Павший" : val;
    
    let nScr = document.getElementById('name-screen');
    if (nScr) nScr.style.opacity = '0';
    
    setTimeout(() => {
        if (nScr) nScr.style.display = 'none';
        if (typeof window.unlockVillagePath === 'function') window.unlockVillagePath();
        if (typeof window.closeDialogueView === 'function') window.closeDialogueView();
    }, 1000);
};

window.selectClass = function(element, className) {
    try {
        document.querySelectorAll('.class-card').forEach(card => card.classList.remove('selected'));
        element.classList.add('selected');
        selectedClass = className;
        const btn = document.getElementById('confirm-class-btn');
        if (btn) {
            btn.style.opacity = '1'; 
            btn.style.pointerEvents = 'auto';
        }
    } catch(e) { console.error("Ошибка выбора класса:", e); }
};

window.finishSetup = function(instantVisual) {
    try {
        if (!selectedClass) return;
        let cName = document.getElementById('profile-player-class');
        if (cName) cName.innerText = selectedClass;
        if (typeof applyClassStats === 'function') applyClassStats(); 

        if (typeof isChangingClass !== 'undefined' && isChangingClass) {
            isChangingClass = false;
            playerHasLibrarySpell = true;
            undeadIntroLost = true;
            let cScr = document.getElementById('class-screen'); 
            if (cScr) cScr.style.opacity = '0';
            setTimeout(() => {
                if (cScr) cScr.style.display = 'none';
                let hub = document.getElementById('game-hub');
                if (hub) { 
                    hub.style.display = 'flex'; 
                    setTimeout(() => { hub.style.opacity = '1'; }, 50); 
                }
                if (typeof updateStatsUI === 'function') updateStatsUI();
                if (typeof renderBattleSpells === 'function') renderBattleSpells();
                saveGame();
                if (typeof showLootAlert === 'function') {
                    showLootAlert(`<b>Вы избрали новый путь: ${selectedClass}!</b><br><small>Тайные знания добавлены в вашу книгу магии.</small>`);
                }
            }, instantVisual ? 0 : 500);
        } else {
            banditDefeated = false;
            let dl = document.getElementById('domain-locked'); 
            if (dl) dl.style.display = 'block';
            let du = document.getElementById('domain-unlocked'); 
            if (du) du.style.display = 'none';
            
            let cScr = document.getElementById('class-screen'); 
            if (cScr) cScr.style.opacity = '0';
            setTimeout(() => {
                if (cScr) cScr.style.display = 'none';
                let hub = document.getElementById('game-hub');
                if (hub) { 
                    hub.style.display = 'flex'; 
                    setTimeout(() => { hub.style.opacity = '1'; }, 50); 
                }
                if (typeof openSubTab === 'function') openSubTab('tab-main');
                if (typeof switchTab === 'function') switchTab('main', document.getElementById('nav-btn-main'));
                
                let bNav = document.querySelector('.bottom-nav');
                if (bNav) bNav.style.display = 'flex';
                let hHeader = document.querySelector('.hub-header');
                if (hHeader) hHeader.style.display = 'block';

                if (typeof updateMainCards === 'function') updateMainCards(); 
                if (typeof updateStatsUI === 'function') updateStatsUI();
                if (typeof updateResourceUI === 'function') updateResourceUI();
                saveGame(); 
                
                setTimeout(() => {
                    if (typeof window.startWakeUpMonologue === 'function') {
                        window.startWakeUpMonologue();
                    }
                }, 800);
                
            }, instantVisual ? 0 : 1000);
        }
    } catch(e) { console.error("Ошибка завершения настройки:", e); }
};

window.closeDialogueView = function(keepBattleActive = false) {
    const diagScreen = document.getElementById('dialogue-screen');
    if (!diagScreen) return;
    // Отменяем отложенное появление (beBegin ставит opacity=1 через 50 мс):
    // иначе быстрый клик по кнопке нового диалога оставлял его на экране.
    if (window.__dlgOpenTimer) {
        clearTimeout(window.__dlgOpenTimer);
        window.__dlgOpenTimer = null;
    }
    diagScreen.style.opacity = '0';
    if (window.__dlgCloseTimer) clearTimeout(window.__dlgCloseTimer);
    window.__dlgCloseTimer = setTimeout(() => {
        window.__dlgCloseTimer = null;
        // 13.12: если за эти 500 мс успела открыться новая сцена (beBegin вернул
        // прозрачность 1), старый таймер не должен гасить свежий диалог.
        if (diagScreen.style.opacity === '1') return;
        diagScreen.style.display = 'none';
        diagScreen.style.zIndex = '60';
        // БАГ (аудит 20.10): класс .crystal-call снимали только три файла
        // (act2/act3_failed) — после звонка хрусталя он оставался на
        // #dialogue-screen навсегда. Все последующие обычные сцены рендерились
        // с z-index 50 и position:absolute вместо fixed/100000, а лут-алерт
        // (z-index 100) перекрывал диалог. Снимаем класс при закрытии.
        diagScreen.classList.remove('crystal-call');
        if (typeof window.unlockDialogueScroll === 'function') window.unlockDialogueScroll();
        if (typeof updateMainCards === 'function') updateMainCards();
        if (!keepBattleActive && typeof endBattleView === 'function') endBattleView();
    }, 500);
};

// Отмена отложенного closeDialogueView: если игрок сразу открывает новую
// сцену, старый setTimeout не должен погасить свежий диалог.
window.cancelDialogueClose = function() {
    if (window.__dlgCloseTimer) {
        clearTimeout(window.__dlgCloseTimer);
        window.__dlgCloseTimer = null;
    }
};

// === ЛЕГАЛЬНАЯ РАЗБЛОКИРОВКА АРЕНЫ И МИДЛОКА ===

// ПЕРЕИМЕНОВАНО: раньше эта функция называлась startElderInterruptDialogue —
// ровно так же, как диалог про охоту в story_midlock.js. Тот файл подключается
// позже и полностью перекрывал эту версию, из-за чего Арена не открывалась
// никогда, а window.unlockArenaFromElder был мёртвым кодом.
// Теперь имя совпадает с тем, что вызывает main.js при достижении 8 уровня.
window.startArenaIntroDialogue = function() {
    let diag = document.getElementById('dialogue-screen');
    if (diag) {
        document.body.appendChild(diag);
        diag.style.display = 'flex';
        diag.style.zIndex = '1000';
        diag.style.opacity = '1';
    }
    
    document.getElementById('dlg-speaker').innerText = 'Староста';
    document.getElementById('dlg-text').innerText = 'Избавитель! Ты безумец! Эта тварь разорвала бы тебя в клочья. Тебе не хватает ни сил, ни опыта. Я расскажу тебе о древней Арене — там ты сможешь отточить свои навыки на фантомах...';
    
    let pIcon = 'icons/fullelder.png';
    document.getElementById('dlg-portrait').innerHTML = `<img src="${pIcon}" style="width:100%;height:100%;object-fit:cover; background:#222;">`;
    
    document.getElementById('dlg-options').innerHTML = `
        <button class="dialogue-btn" onclick="window.unlockArenaFromElder()">Я готов к испытаниям.</button>
    `;
};

window.unlockArenaFromElder = function() {
    let diag = document.getElementById('dialogue-screen');
    if (diag) diag.style.display = 'none';

    window.arenaUnlocked = true;
    if (typeof arenaUnlocked !== 'undefined') arenaUnlocked = true;
    window.arenaGhostIntroDone = true;
    if (typeof arenaGhostIntroDone !== 'undefined') arenaGhostIntroDone = true;
    if (typeof window.saveGame === 'function') window.saveGame();
    
    if (typeof window.showLootAlert === 'function') {
        window.showLootAlert(`<b>НОВЫЙ ПУТЬ: АРЕНА</b><br><br>Староста рассказал вам, как попасть на Арену Фантомов. Теперь вы можете участвовать в рейтинговых боях!`, () => {
            if (typeof window.updateMainCards === 'function') window.updateMainCards();
        });
    }
};

// Старая версия startEndingCutscene удалена: её всё равно перекрывала
// одноимённая функция из story_transitions.js, которая грузится позже.
// transitionToMidlock оставлен здесь — теперь это единственная копия.
window.transitionToMidlock = function() {
    let diag = document.getElementById('dialogue-screen');
    if (diag) diag.style.display = 'none';

    window.roadsUnlocked = true;
    window.midlockIntroDone = true;
    window.midlockLocked = false;
    
    if (typeof window.generateDailyQuests === 'function') {
        window.generateDailyQuests(true);
    }

    if (typeof window.saveGame === 'function') window.saveGame();
    
    if (typeof window.showLootAlert === 'function') {
        window.showLootAlert(`<b>НОВАЯ ГЛАВА: МИДЛОК</b><br><br>Дороги разблокированы! Задания обновлены с учетом новых угроз.`, () => {
            if (typeof window.updateMainCards === 'function') window.updateMainCards();
            if (typeof window.updateDynamicBackground === 'function') window.updateDynamicBackground();
            if (typeof window.playCurrentHubMusic === 'function') window.playCurrentHubMusic();
        });
    }
};

// === КРИСТАЛЛ СВЯЗИ (подарок старосты) ===
// Кнопка btn-crystal-comm в хабе открывает список контактов:
// иконка старосты | «Староста» | кнопка «Связаться».
// Модалка строится динамически по образцу openAvatarSelector.
window.openCrystalCommunication = function() {
    try {
        let modal = document.getElementById('crystal-comm-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'crystal-comm-modal';
            modal.style.cssText = 'position:fixed; top:50%; left:50%; transform:translate(-50%, -50%); background:rgba(10, 14, 28, 0.97); border: 2px solid #00ffff; border-radius:8px; padding:20px; z-index:2000; width: 90%; max-width: 400px; box-shadow: 0 0 25px rgba(0,255,255,0.6);';
            modal.innerHTML = `
                <div style="display:flex; justify-content:space-between; align-items:center; color:#00ffff; font-weight:bold; font-size:1.1rem; margin-bottom:15px;">
                    <span>Кристалл связи</span>
                    <span style="cursor:pointer; color:#ff4d4d; font-size:1.4rem;" onclick="window.closeCrystalCommunication()">×</span>
                </div>
                <div class="menu-list" id="crystal-contacts-list" style="text-align: left;"></div>
            `;
            document.body.appendChild(modal);
        }

        const elderIcon = (typeof bossDialogueIcons !== 'undefined' && bossDialogueIcons['elder']) ? bossDialogueIcons['elder'] : 'icons/elder.png';

        // Входящий сюжетный зов: (2-я глава) активен, пока диалог об амулете
        // не пройден — но с падением Жерара зов погашен навсегда;
        // (3-я глава) зов старосты после побочки гл. 3 — story_elder_call.js.
        const gGoneCore = (window.gerardDefeated === true) || (typeof gerardDefeated !== 'undefined' && gerardDefeated === true);
        const isCallWaitingCh2 = (window.elderCrystalCallReceived === true) && (window.elderAmuletDialogueDone !== true) && !gGoneCore;
        const isCallWaitingCh3 = (window.ch3ElderCallPending === true) && (window.ch3ElderCallDone !== true);
        const isCallWaiting = isCallWaitingCh2 || isCallWaitingCh3;
        const elderBtnClass = isCallWaiting ? 'btn-action glint-btn' : 'btn-action';
        const elderBtnLabel = isCallWaiting ? 'Ответить на зов' : 'Связаться';
        const elderBtnAction = isCallWaitingCh3
            ? 'window.closeCrystalCommunication(); window.startCh3ElderCall()'
            : (isCallWaitingCh2 ? 'window.answerElderCrystalCall()' : 'window.callElderViaCrystal()');
        const elderBtnStyle = isCallWaiting
            ? 'background: linear-gradient(180deg, #006644, #00291a); border-color:#00ff99; color:#00ff99; padding: 6px 12px; font-size: 0.85rem; cursor:pointer; font-weight:bold;'
            : 'background: linear-gradient(180deg, #005566, #002b33); border-color:#00ffff; color:#00ffff; padding: 6px 12px; font-size: 0.85rem; cursor:pointer;';

        const list = document.getElementById('crystal-contacts-list');
        if (list) {
            list.innerHTML = `
                <div class="list-item" style="cursor: default;">
                    <div class="list-icon">
                        <img src="${elderIcon || 'icons/elder.png'}" class="icon-no-frame" alt="Староста">
                    </div>
                    <div class="list-text">Староста</div>
                    <div class="list-status">
                        <div class="${elderBtnClass}" style="${elderBtnStyle}" onclick="${elderBtnAction}">${elderBtnLabel}</div>
                    </div>
                </div>
            `;
        }

        modal.style.display = 'block';
    } catch (e) { console.error("Ошибка openCrystalCommunication:", e); }
};

window.closeCrystalCommunication = function() {
    const modal = document.getElementById('crystal-comm-modal');
    if (modal) modal.style.display = 'none';
};

// Ответ на сюжетный зов старосты (2-я глава, после разблокировки центра Мидлока).
// Закрывает список контактов и передаёт управление диалогу об амулете.
window.answerElderCrystalCall = function() {
    try {
        if (!window.crystalFirstClickDone) {
            window.crystalFirstClickDone = true;
            if (typeof crystalFirstClickDone !== 'undefined') crystalFirstClickDone = true;
            if (typeof window.saveGame === 'function') window.saveGame();
        }

        window.closeCrystalCommunication();

        if (typeof window.startElderAmuletDialogue === 'function') {
            window.startElderAmuletDialogue();
        } else if (typeof startElderAmuletDialogue === 'function') {
            startElderAmuletDialogue();
        }
    } catch (e) { console.error("Ошибка answerElderCrystalCall:", e); }
};

// Попытка связаться со старостой. Пока сюжетных звонков нет — кристалл молчит,
// но ответ подаётся нарративной сценой, а не системным алертом.
// Первый клик дополнительно фиксируется флагом crystalFirstClickDone.
window.callElderViaCrystal = function() {
    try {
        if (!window.crystalFirstClickDone) {
            window.crystalFirstClickDone = true;
            if (typeof crystalFirstClickDone !== 'undefined') crystalFirstClickDone = true;
            if (typeof window.saveGame === 'function') window.saveGame();
        }

        window.closeCrystalCommunication();

        const diagScreen = document.getElementById('dialogue-screen');
        if (diagScreen) {
            diagScreen.style.display = 'flex';
            diagScreen.style.background = 'rgba(0, 0, 0, 0.85)';
            diagScreen.style.zIndex = '1000';
            diagScreen.style.opacity = '1';
        }

        let avFile = (typeof window.getCurrentAvatarFile === 'function') ? window.getCurrentAvatarFile() : 'icons/rumis.jpg';
        if (typeof window.setDialoguePortrait === 'function') {
            window.setDialoguePortrait(avFile, '', '#00b3ff');
        }

        let pNameEl = document.getElementById('profile-player-name');
        const playerName = pNameEl ? pNameEl.innerText : "Герой";

        const speaker = document.getElementById('dlg-speaker');
        if (speaker) { speaker.innerText = playerName; speaker.style.color = '#00b3ff'; }

        const text = document.getElementById('dlg-text');
        if (text) text.innerHTML = '<i>(Кристалл тускло мерцает, но на той стороне лишь звенящая тишина...)</i><br><br>Кристалл пока молчит.';

        const options = document.getElementById('dlg-options');
        if (options) {
            options.innerHTML = '';
            let btn = document.createElement('button');
            btn.className = 'dialogue-btn';
            btn.innerText = 'Убрать кристалл';
            btn.onclick = () => { window.closeDialogueView(true); };
            options.appendChild(btn);
        }
    } catch (e) { console.error("Ошибка callElderViaCrystal:", e); }
};

function startGame() { window.startGame(); }
function showSlide() { window.showSlide(); }
function skipPrologue(e) { window.skipPrologue(e); }
function endPrologue() { window.endPrologue(); }
function submitName() { window.submitName(); }
function selectClass(el, c) { window.selectClass(el, c); }
function finishSetup() { window.finishSetup(); }
function closeDialogueView(k) { window.closeDialogueView(k); }
