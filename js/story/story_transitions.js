// ==========================================
// ПЕРЕХОДЫ МЕЖДУ ГЛАВАМИ (js/story/story_transitions.js)
// Маршрутизатор сюжета: срабатывает после смерти боссов
// и переключает состояния глав (деревня -> Мидлок).
// Данные слайдов лежат в story_data.js.
// ==========================================

// === УХОД ИЗ ДЕРЕВНИ (СТАРОСТА ЗАБИРАЕТ КОЛЬЦО, ДАЁТ АМУЛЕТ) ===

window.tryGoToMidlock = function() {
    try {
        // === ПОБОЧНАЯ ИСТОРИЯ: пока деревня горит, уехать в Мидлок нельзя ===
        if (window.burningVillageActive) return;
        const diagScreen = document.getElementById('dialogue-screen');
        if(!diagScreen) return;
        diagScreen.style.display = 'flex';
        diagScreen.style.background = "rgba(0, 0, 0, 0.85)";
        setTimeout(() => { diagScreen.style.opacity = '1'; }, 50);

        if (typeof currentEliteBossIndex !== 'undefined' && currentEliteBossIndex > 5) {
            window.showMidlockTransitionStep(1);
        } else {
            let avFile = (typeof getCurrentAvatarFile === 'function') ? getCurrentAvatarFile() : 'icons/rumis.jpg';
            window.setDialoguePortrait(avFile, '', '#00b3ff');

            let spk = document.getElementById('dlg-speaker'); 
            let pNameEl = document.getElementById('profile-player-name');
            if(spk) { spk.innerText = pNameEl ? pNameEl.innerText : "Герой"; spk.style.color = '#00b3ff'; }
            
            let txt = document.getElementById('dlg-text'); 
            if(txt) txt.innerText = 'Я не готов двигаться дальше. Надо восстановить деревню и одолеть некроманта.';

            const options = document.getElementById('dlg-options'); 
            if(options) {
                options.innerHTML = '';
                let btn = document.createElement('button'); 
                btn.className = 'dialogue-btn'; 
                btn.innerText = 'Вернуться к делам'; 
                btn.onclick = () => {
                    midlockLocked = true;
                    saveGame();
                    diagScreen.style.opacity = '0'; 
                    setTimeout(() => { 
                        diagScreen.style.display = 'none'; 
                        if (typeof updateMainCards === 'function') updateMainCards(); 
                    }, 500);
                }; 
                options.appendChild(btn);
            }
        }
    } catch(e) { console.error("Ошибка tryGoToMidlock:", e); }
};

window.showMidlockTransitionStep = function(step) {
    try {
        const speaker = document.getElementById('dlg-speaker'); 
        const text = document.getElementById('dlg-text');
        const options = document.getElementById('dlg-options'); 
        let pNameEl = document.getElementById('profile-player-name');
        const playerName = pNameEl ? pNameEl.innerText : "Герой";
        if(!options) return;
        options.innerHTML = '';

        let hasRing = false;
        if (typeof playerEquipped !== 'undefined' && playerEquipped && playerEquipped.ring === 'ring_necromancer') hasRing = true;
        if (typeof playerInventory !== 'undefined' && playerInventory && Array.isArray(playerInventory.equip) && playerInventory.equip.includes('ring_necromancer')) hasRing = true;

        if (step === 1) {
            let avFile = (typeof getCurrentAvatarFile === 'function') ? getCurrentAvatarFile() : 'icons/rumis.jpg';
            window.setDialoguePortrait(avFile, '', '#00b3ff');
            
            if(speaker) { speaker.innerText = playerName; speaker.style.color = '#00b3ff'; }
            if(text) text.innerText = 'Теперь пора двигаться дальше.';
            
            let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Далее'; 
            btn.onclick = () => hasRing ? window.showMidlockTransitionStep(2) : window.showMidlockTransitionStep(4); 
            options.appendChild(btn);
        } 
        else if (step === 2) {
            let elderIcon = (typeof bossDialogueIcons !== 'undefined' && bossDialogueIcons['elder']) ? bossDialogueIcons['elder'] : 'icons/elder.png';
            window.setDialoguePortrait(elderIcon, '', '#a6a6a6');
            
            if(speaker) { speaker.innerText = 'Староста'; speaker.style.color = '#ccc'; }
            if(text) text.innerText = 'Господин, подождите! Я вижу у вас кольцо этого чудовища... Прошу, отдайте его мне как знак победы над злом, чтобы мы сохранили его в назидание потомкам. Обещаю, я дам вам взамен нашу семейную реликвию.';
            
            let btnGive = document.createElement('button'); btnGive.className = 'dialogue-btn'; btnGive.innerText = 'Хорошо, держи. Оно мне ни к чему.'; 
            btnGive.onclick = () => window.showMidlockTransitionStep(3); 
            
            let btnKeep = document.createElement('button'); btnKeep.className = 'dialogue-btn'; btnKeep.innerText = 'Нет. Это мой трофей, он останется у меня.'; 
            btnKeep.onclick = () => window.showMidlockTransitionStep(4); 
            
            options.appendChild(btnGive); options.appendChild(btnKeep);
        } 
        else if (step === 3) {
            if (playerEquipped && playerEquipped.ring === 'ring_necromancer') playerEquipped.ring = null;
            else if (playerInventory && Array.isArray(playerInventory.equip)) {
                let idx = playerInventory.equip.indexOf('ring_necromancer');
                if (idx > -1) playerInventory.equip.splice(idx, 1);
            }
            if (playerInventory && Array.isArray(playerInventory.equip)) {
                playerInventory.equip.push('amulet_elder_cross');
            }
            saveGame();
            
            if(speaker) speaker.innerText = 'Староста';
            if(text) text.innerText = 'Безмерно благодарен! Как и обещал, вот Крест Старосты. Он защитит вас.';
            
            let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Спасибо.'; 
            // === ПОБОЧНАЯ ИСТОРИЯ: перед прощанием играется вставка с пожаром ===
            btn.onclick = () => { if (window.fireInterludeDone) window.showMidlockTransitionStep(5); else window.startFireInterlude(); }; options.appendChild(btn);
        }
        else if (step === 4) {
            if(speaker) speaker.innerText = 'Староста';
            if(text) text.innerText = hasRing ? 'Как скажете, господин. Ваше право.' : 'Я хотел бы отблагодарить вас...';
            
            let btn = document.createElement('button'); btn.className = 'dialogue-btn'; btn.innerText = 'Далее'; 
            // === ПОБОЧНАЯ ИСТОРИЯ: перед прощанием играется вставка с пожаром ===
            btn.onclick = () => { if (window.fireInterludeDone) window.showMidlockTransitionStep(5); else window.startFireInterlude(); }; options.appendChild(btn);
        }
        else if (step === 5) {
            if(speaker) speaker.innerText = 'Староста';
            if(text) text.innerText = 'Смотрите, что я ещё нашёл! Это кристалл связи из поместья нашего бывшего хозяина. С его помощью вы сможете связаться со мной в любое время. Это фамильная ценность моего бывшего лорда. Берегите себя!';
            
            let btnWarm = document.createElement('button'); btnWarm.className = 'dialogue-btn'; btnWarm.style.color = '#00ffcc'; 
            btnWarm.innerText = 'Прощай, старый друг. Береги деревню. (Тепло попрощаться)'; 
            btnWarm.onclick = () => {
                playerRighteousness = (typeof playerRighteousness !== 'undefined' ? playerRighteousness : 0) + 1;
                hasCommunicationCrystal = true;
                window.hasCommunicationCrystal = true;
                saveGame(); window.closeDialogueView(true); window.startMidlockCutscene();
            }; 
            
            let btnCold = document.createElement('button'); btnCold.className = 'dialogue-btn'; btnCold.style.color = '#ff4d4d'; 
            btnCold.innerText = 'Молча забрать кристалл и уйти. (Проигнорировать)'; 
            btnCold.onclick = () => {
                playerApostasy = (typeof playerApostasy !== 'undefined' ? playerApostasy : 0) + 1;
                hasCommunicationCrystal = true;
                window.hasCommunicationCrystal = true;
                saveGame(); window.closeDialogueView(true); window.startMidlockCutscene();
            }; 
            
            options.appendChild(btnWarm); options.appendChild(btnCold);
        }
    } catch(e) { console.error("Ошибка showMidlockTransitionStep:", e); }
};

// === ОБЩИЙ РЕНДЕР СЛАЙДОВ КАТСЦЕН ===

window.renderStorySlide = function(data, nextHandler, finalHandler) {
    // Аудит 27.11: запоминаем массив ТЕКУЩЕЙ катсцены — обработчик клика в
    // story_core.js берёт отсюда следующий слайд, а не глобал пролога (из-за
    // чего на долю секунды мигала картинка с драконом в каждой концовке).
    window.__activeSlideData = (typeof data !== 'undefined' && data) ? data : null;
    const storyContainer = document.getElementById('story-container');
    const image = document.getElementById('story-image');
    const text = document.getElementById('story-text');
    const hint = document.getElementById('continue-hint');
    const leftPanel = document.getElementById('left-panel');
    const rightPanel = document.getElementById('right-panel');
    if (!storyContainer || !image || !text || !hint) return;

    // Аудит 24.11: катсцена может стартовать после пропуска/другого слайд-шоу,
    // когда слой книги остался прозрачным — тогда виден только пергамент и текст.
    // Гарантируем, что разворот книги виден, перед показом любого слайда.
    const bookIntro = document.getElementById('book-intro');
    const openLayer = document.getElementById('book-open-layer');
    if (bookIntro) { bookIntro.style.display = 'none'; bookIntro.classList.remove('opening'); }
    if (openLayer) openLayer.style.opacity = '1';
    ['left-panel', 'right-panel', 'flip-leaf'].forEach(function (id) {
        const el = document.getElementById(id);
        if (el) el.style.opacity = '1';
    });

    // Полноэкранный слайд (data.full): картинка на всю ширину, текст скрыт,
    // подсказка «нажмите» остаётся внизу оверлеем (она внутри right-panel).
    if (leftPanel && rightPanel) {
        if (data.full) {
            if (storyContainer) storyContainer.style.position = 'relative';
            leftPanel.style.flex = '1 1 100%';
            rightPanel.style.display = 'flex';
            rightPanel.style.position = 'absolute';
            rightPanel.style.left = '0';
            rightPanel.style.right = '0';
            rightPanel.style.bottom = '16px';
            rightPanel.style.top = 'auto';
            rightPanel.style.background = 'transparent';
            rightPanel.style.boxShadow = 'none';
            rightPanel.style.border = 'none';
            rightPanel.style.pointerEvents = 'none';
            rightPanel.style.alignItems = 'center';
            rightPanel.style.justifyContent = 'center';
            leftPanel.classList.add('story-full');
            rightPanel.classList.add('story-full');
            if (text) text.style.display = 'none';
        } else {
            leftPanel.classList.remove('story-full');
            rightPanel.classList.remove('story-full');
            leftPanel.style.flex = '';
            rightPanel.style.display = '';
            rightPanel.style.position = '';
            rightPanel.style.left = '';
            rightPanel.style.right = '';
            rightPanel.style.bottom = '';
            rightPanel.style.top = '';
            rightPanel.style.background = '';
            rightPanel.style.boxShadow = '';
            rightPanel.style.border = '';
            rightPanel.style.pointerEvents = '';
            rightPanel.style.alignItems = '';
            rightPanel.style.justifyContent = '';
            if (text) text.style.display = '';
        }
    }

    image.style.opacity = '0';
    text.style.opacity = '0';
    hint.style.opacity = '0';
    hint.innerHTML = 'Нажмите на экран, чтобы продолжить';
    // Двойной фолбэк: арт → фолбэк-фон → тёмный градиент (не битая картинка).
    image.onerror = () => {
        image.onerror = null;
        if (data.fallback) {
            image.src = data.fallback;
            image.onerror = () => {
                image.onerror = null;
                image.style.display = 'none';
                if (leftPanel) leftPanel.style.background = 'linear-gradient(180deg,#141020,#0c1018)';
            };
        } else {
            image.style.display = 'none';
            if (leftPanel) leftPanel.style.background = 'linear-gradient(180deg,#141020,#0c1018)';
        }
    };
    image.style.display = '';
    if (leftPanel) leftPanel.style.background = '';
    // Аудит 27.11: fit:'contain' — показать картинку целиком (напр. трое
    // инквизиторов, у которых обрезались улыбки по краям при object-fit:cover).
    image.style.setProperty('object-fit', data.fit === 'contain' ? 'contain' : 'cover', 'important');
    image.src = data.img;
    const __slideText = data.text || '';
    text.innerText = (window.GameLang && typeof window.GameLang.phrase === 'function') ? window.GameLang.phrase(__slideText) : __slideText;

    // Аудит 26.11: «проявление» текста катсцены — плавное появление строк
    // с лёгким затемнением/сдвигом (анимация перезапускается каждый слайд).
    text.classList.remove('story-text-reveal');
    void text.offsetWidth;
    text.classList.add('story-text-reveal');

    setTimeout(() => {
        image.style.opacity = '1';
        text.style.opacity = '1';
        hint.style.opacity = '1';
        window.isTransitioning = false;
    }, 50);
};

// === ПОБЕДА НАД НЕКРОМАНТОМ (КОНЕЦ ГЛАВЫ 1) ===

window.showNecromancerVictorySlide = function() {
    const data = window.necromancerVictoryData[window.currentIndex];
    if (!data) {
        const hint = document.getElementById('continue-hint');
        if (hint) {
            hint.innerHTML = '<button class="dialogue-btn glint-btn" id="start-midlock-button">Отправиться в Мидлок</button>';
            hint.style.opacity = '1';
            const button = document.getElementById('start-midlock-button');
            if (button) {
                button.onclick = event => {
                    event.stopPropagation();
                    window.startMidlockJourney();
                };
            }
        }
        window.isTransitioning = false;
        return;
    }
    window.renderStorySlide(data);
};

window.startNecromancerVictoryCutscene = function() {
    const hub = document.getElementById('game-hub');
    if (hub) hub.style.display = 'none';
    const storyContainer = document.getElementById('story-container');
    if (storyContainer) {
        storyContainer.style.background = '#000';
        storyContainer.style.display = 'flex';
        storyContainer.style.opacity = '1';
    }
    const skipButton = document.getElementById('skip-btn');
    if (skipButton) skipButton.style.display = 'none';
    window.currentIndex = 0;
    window.activeCutscene = 'necro_defeat';
    window.showNecromancerVictorySlide();
};

// === ПРИБЫТИЕ В МИДЛОК (НАЧАЛО ГЛАВЫ 2) ===

window.startMidlockJourney = function() {
    window.midlockLocked = false;
    window.midlockIntroDone = true;
    window.roadsUnlocked = true;
    if (typeof midlockLocked !== 'undefined') midlockLocked = false;
    if (typeof midlockIntroDone !== 'undefined') midlockIntroDone = true;
    if (typeof roadsUnlocked !== 'undefined') roadsUnlocked = true;
    if (typeof window.saveGame === 'function') window.saveGame();

    const storyContainer = document.getElementById('story-container');
    if (storyContainer) storyContainer.style.display = 'none';
    const diagScreen = document.getElementById('dialogue-screen');
    if (diagScreen) {
        if (diagScreen.parentElement !== document.body) document.body.appendChild(diagScreen);
        diagScreen.style.position = 'fixed';
        diagScreen.style.inset = '0';
        diagScreen.style.display = 'flex';
        diagScreen.style.opacity = '1';
        diagScreen.style.zIndex = '100000';
    }
    if (typeof window.showMidlockTransitionStep === 'function') window.showMidlockTransitionStep(1);
};

window.startMidlockCutscene = function() {
    const hub = document.getElementById('game-hub');
    if (hub) hub.style.display = 'none';
    const storyContainer = document.getElementById('story-container');
    if (storyContainer) {
        storyContainer.style.background = '#000';
        storyContainer.style.display = 'flex';
        storyContainer.style.opacity = '1';
    }
    const skipButton = document.getElementById('skip-btn');
    if (skipButton) skipButton.style.display = 'none';
    window.currentIndex = 0;
    window.activeCutscene = 'midlock_arrival';
    window.showMidlockArrivalSlide();
};

window.showMidlockArrivalSlide = function() {
    const data = window.midlockArrivalData[window.currentIndex];
    if (!data) {
        const storyContainer = document.getElementById('story-container');
        if (storyContainer) {
            storyContainer.style.display = 'none';
            storyContainer.style.background = '';
        }
        window.activeCutscene = null;
        window.midlockIntroDone = true;
        if (typeof midlockIntroDone !== 'undefined') midlockIntroDone = true;
        if (typeof window.saveGame === 'function') window.saveGame();
        const hub = document.getElementById('game-hub');
        if (hub) {
            hub.style.display = 'flex';
            hub.style.opacity = '1';
        }
        if (typeof window.updateMainCards === 'function') window.updateMainCards();
        if (typeof window.updateDynamicBackground === 'function') window.updateDynamicBackground();
        return;
    }
    window.renderStorySlide(data);
};

// === ТОЧКА ВХОДА ПОСЛЕ ПОБЕДЫ НАД БОССОМ ===
// УДАЛЕНЫ ДУБЛИКАТЫ: в старом story_midlock.js эта функция, startMidlockJourney
// и startMidlockCutscene были определены по два раза. Работали только вторые
// (нижние) версии — они и перенесены сюда без изменений поведения.
window.triggerStoryAfterBattle = function(enemyId) {
    if (enemyId !== 'necromancer') return;
    // Аудит 25.11: раньше выход был при уже true chapter1Complete — после F5 в окне
    // победы флаг сохранялся, а катсцена не восстанавливалась и терялась навсегда.
    // Теперь катсцену показываем, пока не завершён переход в Мидлок (midlockIntroDone).
    if (window.activeCutscene === 'necro_defeat') return;
    if (window.chapter1Complete && window.midlockIntroDone) return;
    window.chapter1Complete = true;
    if (typeof chapter1Complete !== 'undefined') chapter1Complete = true;
    if (window.AudioController) window.AudioController.stop();
    if (typeof window.saveGame === 'function') window.saveGame();
    const blackScreen = document.getElementById('black-screen-ending');
    if (blackScreen) blackScreen.style.display = 'none';
    window.startNecromancerVictoryCutscene();
};

// === ЛЕГАСИ: РАННЕЕ ВСТУПЛЕНИЕ В МИДЛОК ===
// Сохранено для совместимости: ветка activeCutscene === 'midlock'
// в обработчике клика (story_core.js) всё ещё вызывает эту функцию.
// Сейчас в это состояние никто не переходит — живой путь использует
// activeCutscene === 'midlock_arrival' и showMidlockArrivalSlide.
window.showMidlockSlide = function() {
    if (typeof window.midlockIntroData === 'undefined') return;
    if (window.currentIndex >= window.midlockIntroData.length) { 
        const storyContainer = document.getElementById('story-container');
        if(storyContainer) storyContainer.style.display = 'none';
        
        midlockIntroDone = true;
        saveGame();

        const hub = document.getElementById('game-hub');
        if(hub) {
            hub.style.display = 'flex'; 
            setTimeout(() => { 
                hub.style.opacity = '1'; 
                if (typeof updateMainCards === 'function') updateMainCards(); 
            }, 50);
        }
        return; 
    }
    
    const currentSlide = window.midlockIntroData[window.currentIndex];
    const imgElement = document.getElementById('story-image');
    if(imgElement) {
        imgElement.onerror = currentSlide.fallback ? () => { imgElement.onerror = null; imgElement.src = currentSlide.fallback; } : null;
        imgElement.src = currentSlide.img;
    }
    let txt = document.getElementById('story-text');
    if(txt) txt.innerText = currentSlide.text;
    
    setTimeout(() => { 
        if(imgElement) imgElement.style.opacity = '1'; 
        if(txt) txt.style.opacity = '1'; 
        let hint = document.getElementById('continue-hint');
        if(hint) hint.style.opacity = '1'; 
        window.isTransitioning = false; 
    }, 50);
};

// === АЛЬТЕРНАТИВНЫЙ ФИНАЛ ГЛАВЫ 1 (вызывается из combat_end.js) ===
// Важно: эта версия должна грузиться ПОСЛЕ story_core.js, потому что
// перекрывает одноимённую функцию оттуда. Отличия от версии в core:
// unlockDialogueScroll, перенос экрана в body и zIndex 100000.
window.startEndingCutscene = function() {
    let diag = document.getElementById('dialogue-screen');
    if (typeof window.unlockDialogueScroll === 'function') window.unlockDialogueScroll();
    if (diag) {
        if (diag.parentElement !== document.body) document.body.appendChild(diag);
        diag.style.position = 'fixed';
        diag.style.inset = '0';
        diag.style.display = 'flex';
        diag.style.opacity = '1';
        diag.style.zIndex = '100000';
    }

    document.getElementById('dlg-speaker').innerText = 'Система';
    document.getElementById('dlg-text').innerText = 'Некромант повержен. Пелена тьмы, закрывавшая пути из деревни, рассеивается. Дороги Галмонда снова открыты, а впереди вас ждёт разрушенный Мидлок...';

    const transPortrait = document.getElementById('dlg-portrait');
    if (transPortrait) { transPortrait.innerHTML = ''; transPortrait.style.opacity = '0'; }

    document.getElementById('dlg-options').innerHTML = `
        <button class="dialogue-btn" onclick="window.transitionToMidlock()">Отправиться в Мидлок</button>
    `;
};
