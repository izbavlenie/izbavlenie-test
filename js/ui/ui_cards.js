/** ui_cards.js — updateMainCards: рендеринг всех карточек главного экрана (все главы и хабы) — выделен из ui_core.js (04.10, рефакторинг структуры). Порядок загрузки: после ui_core.js. */

window.updateMainCards = function() {
    try {
        // === СТРАХОВКА: два активных хаба разом ===
        // Хаб библиотеки живёт ВНУТРИ хаба особняка (openLibraryHub держит
        // manorHubActive), но если открылся любой другой хаб (секта, алхимия,
        // бал, свалка, хижина, ярус замка) — библиотека закрывается, иначе её
        // ветка перехватила бы карточки нового хаба (тот же класс дефекта, что
        // с ballHubActive в openManorHub).
        if (window.libraryHubActive && (window.sectHubActive || window.alchemyHubActive || window.ballHubActive
            || window.dumpHubActive || window.hutHubActive || window.act3FailedHutActive || window.castleTierHubActive)) {
            window.libraryHubActive = false;
        }
        // === КНОПКА КРИСТАЛЛА СВЯЗИ ===
        // Обновляем до выхода по отсутствию контейнера карточек: кнопка живёт
        // в статичном списке вкладки персонажа и не зависит от main-cards-section.
        let crystalBtn = document.getElementById('btn-crystal-comm');
        if (crystalBtn) {
            crystalBtn.style.display = (window.hasCommunicationCrystal === true) ? 'flex' : 'none';

            // Входящий зов от старосты: (гл. 2) горит до завершения диалога об амулете —
            // но с падением Жерара (конец гл. 2) зов погашен навсегда;
            // (гл. 3) зов после побочки — story_elder_call.js.
            let isCallWaiting = (window.elderCrystalCallReceived === true) && (window.elderAmuletDialogueDone !== true)
                && !((window.gerardDefeated === true) || (typeof gerardDefeated !== 'undefined' && gerardDefeated === true));
            isCallWaiting = isCallWaiting || (window.ch3ElderCallPending === true && window.ch3ElderCallDone !== true);
            let crystalLabel = crystalBtn.querySelector('.list-text');
            if (isCallWaiting) {
                crystalBtn.classList.add('glint-btn');
                if (crystalLabel) crystalLabel.innerText = 'Кристалл связи (Входящий зов!)';
            } else {
                crystalBtn.classList.remove('glint-btn');
                if (crystalLabel) crystalLabel.innerText = 'Кристалл связи';
            }
        }

        const container = document.getElementById('main-cards-section');
        if (!container) return;
        container.style.display = 'flex';
        let html = '';
        // do/while(false): ветки свалки и флуда выходят через break,
        // чтобы дойти до общего кода дочерновки (container.innerHTML + меню),
        // минуя остальные карточки района.
        do {
        
        // === ВВОДНЫЙ ЭПИЗОД «Сон»: посторонние карточки района не показываем ===
        if (window.introEpisodeActive) {
            const introStage = window.introEpisodeStage || '';
            const introStageHub = introStage === 'prosp' || introStage === 'spire' || introStage === 'hall'
                || introStage === 'office' || introStage === 'markets';
            if ((window.introBarracksHubActive || window.introStreetHubActive || window.introShopHubActive || introStageHub)
                && typeof window.renderIntroCards === 'function') {
                html += window.renderIntroCards();
            }
            break;
        }
        
        let bDefeated = typeof window.banditDefeated !== 'undefined' ? window.banditDefeated : (typeof banditDefeated !== 'undefined' ? banditDefeated : false);
        let cLoc = window.currentLocation || 'midlock';

        // === ПОБОЧНАЯ ИСТОРИЯ «Огонь в деревне»: карточка таинственного юноши —
        // ВСЕГДА первая, независимо от прогресса (сюжетное окно важнее всего) ===
        let bva = typeof window.burningVillageActive !== 'undefined' ? window.burningVillageActive : (typeof burningVillageActive !== 'undefined' ? burningVillageActive : false);
        if (bva) {
            html += `
                <div class="action-card" style="border-color: #ff6a00; box-shadow: inset 0 0 20px rgba(255,106,0,0.35);">
                    <div class="card-icon" style="font-size: 2rem; border-color:#ff6a00; display: flex; justify-content: center; align-items: center;">
                        <img src="icons/youth.png" class="icon-no-frame" alt="">
                        
                    </div>
                    <div class="card-info">
                        <div class="card-title" style="color:#ff9c6b; font-weight:bold;">Таинственный юноша</div>
                        <div class="card-subtitle" style="color:#fff;">Он стоит посреди пламени</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #6b2a00, #331200); border-color:#ff6a00;" onclick="if(typeof window.startYouthEncounter === 'function') window.startYouthEncounter()">Подойти</div>
                    </div>
                    <div class="arrow-right" style="color:#ff6a00;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
        }

        // === АКТ 3, ФИНАЛ ВЕТКИ НЕРАЗГАДАВШЕГО: после занавеса — одна карточка
        // «Повозка» (край Мглистой Пустыни). Повторное «Задремать» → Глава 4. ===
        if (window.act3CarriageWaiting) {
            // Релиз: когда пророчество уже отыграно, «Задремать» — заглушка
            // (см. act3CarriageSleep), поэтому карточка названа «Продолжение».
            const carrStub = !!window.act3CarriageTalkDone && !!window.act3DesertEndDone;
            const carrTitle = carrStub ? 'Продолжение' : 'Повозка';
            const carrSub = carrStub ? 'Вспомните, как всё было' : 'Край Мглистой Пустыни. Пора двигаться';
            const carrBtn = carrStub ? 'Продолжение' : 'Задремать';
            html += `
                <div class="action-card" style="border-color: #d4af37; box-shadow: inset 0 0 20px rgba(212,175,55,0.25);">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_carriage.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#d4af37; font-weight:bold;">${carrTitle}</div>
                        <div class="card-subtitle" style="color:#fff;">${carrSub}</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#d4af37;" onclick="if(typeof window.act3CarriageSleep === 'function') window.act3CarriageSleep()">${carrBtn}</div>
                    </div>
                </div>`;
            break;
        }

        // === АКТ 3, ВЕТКА РАЗГАДКИ: хаб «край крепостной стены» — карточка
        // «Шагнуть в пустоту» (флаг act3MadnessAtWall; стадия стены живёт ВНЕ
        // ветки act3FailedEntry, поэтому карточка — на верхнем уровне). ===
        // Аудит 28.11: пока финальная цепочка идёт нормально (победа →
        // занавес → дух → Алисия → флешбэк → стена), карточку НЕ показываем —
        // прерывания не было. После F5 __finaleChainRunning сбрасывается, и
        // карточка появляется как точка возврата в цепочку.
        // После завершённого финала (act3FinaleDone) карточка стены больше не нужна.
        if (window.act3MadnessAtWall && !window.__finaleChainRunning && !window.act3FinaleDone) {
            // 28.11: финальная локация (прощание с духом отыграно, флаг
            // act3WallFinaleActive из act3MadnessWallHub) — кнопка «Сделать
            // шаг» завершает главу. До того карточка — точка возврата после F5.
            const wallFinal = !!window.act3WallFinaleActive;
            const wallOnclick = wallFinal
                ? "if(typeof window.act3MadnessChapterEnd === 'function') window.act3MadnessChapterEnd();"
                : "if(typeof window.act3MadnessContinue === 'function') window.act3MadnessContinue(); else if(typeof window.act3MadnessStepOffWall === 'function') window.act3MadnessStepOffWall();";
            // Релиз: точка возврата после F5 названа «Продолжение» — игрок
            // понимает, что катсцена продолжится, а не что его ждёт прыжок.
            const wallTitle = wallFinal ? 'Крепостная стена' : 'Продолжение';
            const wallBtn = wallFinal ? 'Сделать шаг' : 'Продолжение';
            const wallSub = wallFinal ? 'Край Ирисмунда. Внизу — только тьма' : 'Вспомните, как всё было';
            html += `
                <div class="action-card" style="border-color: #7ab8ff; box-shadow: inset 0 0 20px rgba(122,184,255,0.25);">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_wall_night.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#a8d4ff; font-weight:bold;">${wallTitle}</div>
                        <div class="card-subtitle" style="color:#fff;">${wallSub}</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #1a2b4a, #0a1426); border-color:#7ab8ff;" onclick="${wallOnclick}">${wallBtn}</div>
                    </div>
                    <div class="arrow-right" style="color:#7ab8ff;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
            break;
        }

        // === ГЛАВА 3: вход в Ирисмунд после финала главы 2 ===
        let gDone = (typeof window.gerardDefeated !== 'undefined') ? window.gerardDefeated : (typeof gerardDefeated !== 'undefined' ? gerardDefeated : false);
        let irDone = (typeof window.irismondIntroDone !== 'undefined') ? window.irismondIntroDone : false;
        let ch3Reached = irDone || window.irismondGateResult === 'exiled' || window.irismondGateResult === 'passed';
        if (gDone && !irDone && !bva) {
            html += `
                <div class="action-card" style="border-color: #d4af37; box-shadow: inset 0 0 20px rgba(212,175,55,0.3);">
                    <div class="card-icon" style="font-size: 2rem; border-color:#d4af37; display: flex; justify-content: center; align-items: center;">
                        <img src="icons/icon_irismond.webp" class="icon-no-frame" alt="">
                        
                    </div>
                    <div class="card-info">
                        <div class="card-title" style="color:#ffd700; font-weight:bold;">Дорога в Ирисмунд</div>
                        <div class="card-subtitle" style="color:#fff;">Новая глава ждёт</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #aa8800, #554400); border-color:#ffd700;" onclick="if(typeof window.startChapter3Opening === 'function') window.startChapter3Opening()">Отправиться</div>
                    </div>
                    <div class="arrow-right" style="color:#ffd700;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
        } else if (ch3Reached && cLoc !== 'irismond') {
            // Ворота уже пройдены — даём дорогу обратно в Ирисмунд (иначе выхода нет).
            // Показываем даже если флаг gerardDefeated потерялся при перезагрузках.
            html += `
                <div class="action-card" style="border-color: #d4af37; box-shadow: inset 0 0 20px rgba(212,175,55,0.3);">
                    <div class="card-icon" style="font-size: 2rem; border-color:#d4af37; display: flex; justify-content: center; align-items: center;">
                        <img src="icons/icon_irismond.webp" class="icon-no-frame" alt="">
                        
                    </div>
                    <div class="card-info">
                        <div class="card-title" style="color:#ffd700; font-weight:bold;">Ирисмунд</div>
                        <div class="card-subtitle" style="color:#fff;">Продолжение пути</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #aa8800, #554400); border-color:#ffd700;" onclick="window.currentLocation = 'irismond'; if(typeof window.saveGame === 'function') window.saveGame(); if(typeof window.updateMainCards === 'function') window.updateMainCards(); if(typeof window.updateDynamicBackground === 'function') window.updateDynamicBackground(); if(typeof window.playCurrentHubMusic === 'function') window.playCurrentHubMusic();">Отправиться</div>
                    </div>
                    <div class="arrow-right" style="color:#ffd700;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
        }

        if (!bDefeated) {
            html += `<div class="action-card"><div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/mage.png" class="icon-no-frame" alt=""></div><div class="card-info"><div class="card-title">Путь избавителя</div><div class="card-subtitle">Маг-бандит</div><div class="btn-action" onclick="if(typeof window.startBanditEncounter === 'function') window.startBanditEncounter(); else startBattle('bandit');">Подойти</div></div><div class="arrow-right"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div></div><div class="action-card locked-card"><div class="locked-overlay"><div class="locked-badge">Заблокировано</div></div><div class="card-icon"><img src="icons/ui_practice.png" class="ui-icon" alt=""></div><div class="card-info"><div class="card-title">Практика</div><!-- намеренно нечитаемо: реликвия из самых первых прототипов, не «чинить» --><div class="card-subtitle" style="filter: blur(3px); letter-spacing: 4px;">Ангел-привратник</div></div></div>`;
        } else {
            let beast = typeof window.getCurrentBeast === 'function' ? window.getCurrentBeast() : { id: 'unknown', name: "Зверь", icon: "", emoji: "", hp: 100, dmg: 10 };
            let cBossIdx = typeof window.currentEliteBossIndex !== 'undefined' ? window.currentEliteBossIndex : (typeof currentEliteBossIndex !== 'undefined' ? currentEliteBossIndex : 0);
            let mlDone = typeof window.midlockIntroDone !== 'undefined' ? window.midlockIntroDone : (typeof midlockIntroDone !== 'undefined' ? midlockIntroDone : false);
            let elActive = typeof window.elitePhaseActive !== 'undefined' ? window.elitePhaseActive : (typeof elitePhaseActive !== 'undefined' ? elitePhaseActive : false);
            let tIntro = typeof window.townHallIntroDone !== 'undefined' ? window.townHallIntroDone : (typeof townHallIntroDone !== 'undefined' ? townHallIntroDone : false);
            let mLock = typeof window.midlockLocked !== 'undefined' ? window.midlockLocked : (typeof midlockLocked !== 'undefined' ? midlockLocked : false);
            let bHunt = typeof window.beastHuntingUnlocked !== 'undefined' ? window.beastHuntingUnlocked : (typeof beastHuntingUnlocked !== 'undefined' ? beastHuntingUnlocked : false);

            let spiritDone = typeof window.midlockSpiritDefeated !== 'undefined' ? window.midlockSpiritDefeated : (typeof midlockSpiritDefeated !== 'undefined' ? midlockSpiritDefeated : false);
            let girlDone = typeof window.girlEncounterDone !== 'undefined' ? window.girlEncounterDone : (typeof girlEncounterDone !== 'undefined' ? girlEncounterDone : false);
            let firstFearDone = typeof window.aristocratFirstBattleDone !== 'undefined' ? window.aristocratFirstBattleDone : (typeof aristocratFirstBattleDone !== 'undefined' ? aristocratFirstBattleDone : false);
            
            if (cLoc === 'village') {
                // === ХРОНОВОРД (зов старосты гл. 3, story_elder_chronicle.js):
                // после звонка староста ждёт в деревне с находкой. Первая карточка
                // списка — сюжетный зов важнее бытовых. Только для дошедших до
                // главы 3; исчезает, когда отрезок завершён. ===
                let ch3CallDoneV = typeof window.ch3ElderCallDone !== 'undefined' ? window.ch3ElderCallDone : (typeof ch3ElderCallDone !== 'undefined' ? ch3ElderCallDone : false);
                let ch3ChronDoneV = typeof window.elderChronicleDone !== 'undefined' ? window.elderChronicleDone : (typeof elderChronicleDone !== 'undefined' ? elderChronicleDone : false);
                if (ch3Reached && ch3CallDoneV && !ch3ChronDoneV) {
                    html += `
                    <div class="action-card" style="border-color: #c8b273; box-shadow: inset 0 0 20px rgba(200,178,115,0.25);">
                        <div class="card-icon" style="font-size: 2rem; border-color:#c8b273; display: flex; justify-content: center; align-items: center;">
                            <img src="icons/elder.png" class="icon-no-frame" alt="">
                            
                        </div>
                        <div class="card-info">
                            <div class="card-title" style="color:#c8b273; font-weight:bold;">Староста</div>
                            <div class="card-subtitle" style="color:#fff;">Дождался вас · «Хроноворд»</div>
                            <div class="btn-action" style="background: linear-gradient(180deg, #3a3a3a, #1a1a1a); border-color:#c8b273;" onclick="if(typeof window.startElderChronicleScene === 'function') window.startElderChronicleScene()">Поговорить</div>
                        </div>
                        <div class="arrow-right" style="color:#c8b273;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                    </div>`;
                }
                html += `
                <div class="action-card" style="border-color:#7ab35a;">
                    <div class="card-icon" style="font-size:2rem; display:flex; justify-content:center; align-items:center;"><img src="icons/card_village_rebuild.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#9cdd76; font-weight:bold;">Восстановление деревни</div>
                        <div class="card-subtitle" style="color:#fff;">Склад поселения · стройки · припасы</div>
                        <div class="btn-action" style="background:linear-gradient(180deg,#3d7a35,#1f4a1a); border-color:#7ab35a;" onclick="if(typeof window.switchTab === 'function') window.switchTab('domain', document.getElementById('nav-btn-domain'))">Открыть склад</div>
                    </div>
                    <div class="arrow-right" style="color:#7ab35a;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                html += `
                <div class="action-card locked-card">
                    <div class="locked-overlay"><div class="locked-badge">Вдали от Мидлока</div></div>
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;">
                        <img src="icons/midlock_center.png" class="icon-no-frame">
                        
                    </div>
                    <div class="card-info">
                        <div class="card-title">Новые земли</div>
                        <div class="card-subtitle">Центр Мидлока</div>
                        <div class="card-title" style="color: #ff4d4d; margin-top:3px;">Сюжет заблокирован</div>
                    </div>
                    <div class="arrow-right"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                
                if (window.aristocratFirstBattleDone || window.girlEncounterDone || window.midlockIntroDone) html += `
                <div class="action-card" style="border-color: #d4af37; box-shadow: inset 0 0 20px rgba(212,175,55,0.3);">
                    <div class="card-icon" style="font-size: 2rem; border-color:#d4af37; display: flex; justify-content: center; align-items: center;">
                        <img src="icons/icon_amulet_return.png" class="icon-no-frame">
                        
                    </div>
                    <div class="card-info">
                        <div class="card-title" style="color:#ffd700; font-weight:bold;">Амулет возврата</div>
                        <div class="card-subtitle" style="color:#fff;">Вернуться в Мидлок</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #aa8800, #554400); border-color:#ffd700;" onclick="if(typeof window.switchLocation === 'function') window.switchLocation('midlock')">В бой (${typeof window.villageReturnCost === 'function' ? window.villageReturnCost() : 10} <img src="icons/diamond.png" class="ui-icon" style="width:1em;height:1em;vertical-align:middle;">)</div>
                    </div>
                    <div class="arrow-right" style="color:#ffd700;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;

                // === ПОБОЧКА «Магослов в лесу»: староста нашёл зацепку про юношу из огня.
                // Показывается после открытия Амулета возврата, пока сцена не сыграна
                // (отказ от похода карточку сохраняет — можно вернуться позже).
                // Магослов — линия ВТОРОЙ главы: с победой над Жераром огонёк гаснет
                // навсегда, карточка исчезает (староста укоризненно упомянет об этом
                // в сцене «Хроноворда» — story_elder_chronicle.js). ===
                let eClueDone = typeof window.elderClueDone !== 'undefined' ? window.elderClueDone : (typeof elderClueDone !== 'undefined' ? elderClueDone : false);
                let eAmuletOpen = typeof window.elderAmuletDialogueDone !== 'undefined' ? window.elderAmuletDialogueDone : (typeof elderAmuletDialogueDone !== 'undefined' ? elderAmuletDialogueDone : false);
                let gGone = typeof window.gerardDefeated !== 'undefined' ? window.gerardDefeated : (typeof gerardDefeated !== 'undefined' ? gerardDefeated : false);
                if (eAmuletOpen && !eClueDone && !gGone) {
                    html += `
                    <div class="action-card" style="border-color: #a6a6a6; box-shadow: inset 0 0 20px rgba(166,166,166,0.25);">
                        <div class="card-icon" style="font-size: 2rem; border-color:#a6a6a6; display: flex; justify-content: center; align-items: center;">
                            <img src="icons/elder.png" class="icon-no-frame" alt="">
                            
                        </div>
                        <div class="card-info">
                            <div class="card-title" style="color:#dddddd; font-weight:bold;">Староста</div>
                            <div class="card-subtitle" style="color:#fff;">Нашёл зацепку</div>
                            <div class="btn-action" style="background: linear-gradient(180deg, #3a3a3a, #1a1a1a); border-color:#a6a6a6;" onclick="if(typeof window.startElderClueDialogue === 'function') window.startElderClueDialogue()">Поговорить</div>
                        </div>
                        <div class="arrow-right" style="color:#a6a6a6;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                    </div>`;
                }

                if (bHunt) {
                    html += `<div class="action-card"><div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="${beast.icon || 'icons/boar.png'}" class="icon-no-frame" alt=""></div><div class="card-info"><div class="card-title">Охотничьи угодья</div><div class="card-subtitle">${beast.name} (Безопасно)</div><div class="btn-action" onclick="if(typeof window.startBattle === 'function') window.startBattle('beast')">Охотиться</div></div><div class="arrow-right"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div></div>`;
                }
            } else if (cLoc === 'irismond') {
                // Изолированные хабы гл. 3: если рендер упадёт, аварийно
                // возвращаем навигацию и показываем карточку восстановления.
                try {
                if (window.lucianBlindActive) {
                // === СЛЕПОТА ПОСЛЕ ОПЫТА ЛЮЦИАНА: весь UI скрыт «туманом»,
                // остаётся единственная кнопка — поговорить с Люцианом. ===
                html += `
                <div class="action-card" style="border-color: #9fd8ff; opacity: 0.8;">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_veil.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#9fd8ff; font-weight:bold;">Пелена в глазах</div>
                        <div class="card-subtitle" style="color:#fff;">Мир расплывается на три слоя. Где-то в этом мареве — голос Люциана.</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#9fd8ff;" onclick="if(typeof window.ch3LucianClick === 'function') window.ch3LucianClick()">Поговорить с Люцианом</div>
                    </div>
                    <div class="arrow-right" style="color:#9fd8ff;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                } else {
                // Часы Ирисмунда — видны на улицах и во всех изолированных хабах.
                if (typeof window.ch3TimeLabel === 'function') {
                html += `
                <div class="action-card" style="border-color: #3f475c;">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_clock.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#ffd700; font-weight:bold;">Время суток</div>
                        <div class="card-subtitle" style="color:#fff;">${window.ch3TimeIcon()} ${window.ch3TimeLabel()} · День ${window.ch3DayCount || 1}</div>
                    </div>
                    <div class="arrow-right" style="color:#3f475c;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                }
                // === ПОДВОДКА К БАЛУ (story_ball_eve.js): за 3 дня до ballDay
                // Алисия находит героя с новостями. Ждать countRisen нельзя:
                // тогда мягкий дедлайн «бал без выздоровления» недостижим. ===
                let ballAnnounceDay = window.ballAnnounceDay ||
                    (window.ballDay ? Math.max(1, window.ballDay - 3) : 0);
                let ballAnnouncePending = (window.ballDay || 0) > 0 && !window.ballAnnounced &&
                    ballAnnounceDay > 0 && (window.ch3DayCount || 1) >= ballAnnounceDay;
                if (ballAnnouncePending) {
                html += `
                <div class="action-card" style="border-color: #ffccff; box-shadow: inset 0 0 20px rgba(255,204,255,0.3);">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;">
                        <img src="icons/alicia_joy.png" class="icon-no-frame" alt="">
                        
                    </div>
                    <div class="card-info">
                        <div class="card-title" style="color:#ffccff; font-weight:bold;">Алисия разыскивает вас</div>
                        <div class="card-subtitle" style="color:#fff;">Она сияет, как люстра, — кажется, у неё новость</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#ffccff;" onclick="if(typeof window.startBallAnnouncement === 'function') window.startBallAnnouncement()">Выслушать</div>
                    </div>
                    <div class="arrow-right" style="color:#ffccff;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                }
                // === ХРОНОВОРД: староста позвал в родную деревню — карточка ВСЕГДА
                // сразу после часов (сюжетный зов не должен теряться в конце списка).
                // Бесплатная дорога (сюжетный вызов, не телепорт за алмазы). Живёт
                // на улицах Ирисмунда, пока отрезок не завершён. ===
                let ch3CallDoneI = typeof window.ch3ElderCallDone !== 'undefined' ? window.ch3ElderCallDone : (typeof ch3ElderCallDone !== 'undefined' ? ch3ElderCallDone : false);
                let ch3ChronDoneI = typeof window.elderChronicleDone !== 'undefined' ? window.elderChronicleDone : (typeof elderChronicleDone !== 'undefined' ? elderChronicleDone : false);
                if (!window.manorHubActive && !window.sectHubActive && !window.alchemyHubActive && !window.ballHubActive && !window.act2NightLock && !window.castleTierHubActive && ch3CallDoneI && !ch3ChronDoneI) {
                html += `
                <div class="action-card" style="border-color: #c8b273; box-shadow: inset 0 0 20px rgba(200,178,115,0.25);">
                    <div class="card-icon" style="font-size: 2rem; border-color:#c8b273; display: flex; justify-content: center; align-items: center;">
                        <img src="icons/elder.png" class="icon-no-frame" alt="">
                        
                    </div>
                    <div class="card-info">
                        <div class="card-title" style="color:#c8b273; font-weight:bold;">Староста зовёт</div>
                        <div class="card-subtitle" style="color:#fff;">Родная деревня · новые зацепки</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #aa8800, #554400); border-color:#ffd700;" onclick="window.currentLocation = 'village'; if(typeof window.saveGame === 'function') window.saveGame(); if(typeof window.updateMainCards === 'function') window.updateMainCards(); if(typeof window.updateDynamicBackground === 'function') window.updateDynamicBackground(); if(typeof window.playCurrentHubMusic === 'function') window.playCurrentHubMusic();">В путь</div>
                    </div>
                    <div class="arrow-right" style="color:#c8b273;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                }
                if (window.libraryHubActive) {
                    // === ХАБ БИБЛИОТЕКИ (квест Лины «Свечные ножи»): отдельный
                    // хаб ВНУТРИ особняка. Карточка «Библиотека поместья» в хабе
                    // особняка ведёт сюда; выход — обратно в особняк. ===
                    let libQuest = (window.linaKnifeStage === 'active' && window.linaKnifeLead);
                    let libNight = (window.ch3TimeOfDay === 'night');
                    if (libQuest) {
                    let archSub, archBtn;
                    if (!libNight) {
                        archSub = 'День · архивариус Августа Клемента на месте · выкуп 1500 з.';
                        archBtn = 'Зайти к Августе';
                    } else if (window.koveantJointAgreed) {
                        archSub = 'Ночь · Ковеант ждёт у двери архива';
                        archBtn = 'Проникнуть';
                    } else if (window.koveantKeyBought) {
                        archSub = 'Ночь · ключ Ковеанта у вас';
                        archBtn = 'Проникнуть';
                    } else {
                        archSub = 'Ночь · заперто — нужен мастер ключей (Ковеант, Нижний город)';
                        archBtn = 'Проверить замок';
                    }
                    html += `
                    <div class="action-card" style="border-color: #c8b273; box-shadow: inset 0 0 20px rgba(200,178,115,0.25);">
                        <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;">
                            <img src="icons/augusta.png" class="icon-no-frame" alt="">
                            
                        </div>
                        <div class="card-info">
                            <div class="card-title" style="color:#e8d9a0; font-weight:bold;">Архив</div>
                            <div class="card-subtitle" style="color:#fff;">${archSub}</div>
                            <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#c8b273;" onclick="if(typeof window.ch3LibraryClick === 'function') window.ch3LibraryClick()">${archBtn}</div>
                        </div>
                        <div class="arrow-right" style="color:#c8b273;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                    </div>`;
                    }
                    html += `
                    <div class="action-card" style="border-color: #9a8f74;">
                        <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;">
                            <img src="icons/item_magic_book.png" class="icon-no-frame" alt="">
                            
                        </div>
                        <div class="card-info">
                            <div class="card-title" style="color:#c9bda0; font-weight:bold;">Стеллажи</div>
                            <div class="card-subtitle" style="color:#fff;">Пыль, вековая бумага, чужие пометки на полях</div>
                            <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#9a8f74;" onclick="if(typeof window.showLibraryShelvesScene === 'function') window.showLibraryShelvesScene(1)">Осмотреть</div>
                        </div>
                        <div class="arrow-right" style="color:#9a8f74;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                    </div>`;
                    html += `
                    <div class="action-card" style="border-color: #8b6914;">
                        <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_door.png" class="icon-no-frame" alt=""></div>
                        <div class="card-info">
                            <div class="card-title" style="color:#ffd700; font-weight:bold;">Особняк</div>
                            <div class="card-subtitle" style="color:#fff;">Выйти из библиотеки</div>
                            <div class="btn-action" style="background: linear-gradient(180deg, #aa8800, #554400); border-color:#ffd700;" onclick="if(typeof window.closeLibraryHub === 'function') window.closeLibraryHub()">Выйти</div>
                        </div>
                        <div class="arrow-right" style="color:#ffd700;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                    </div>`;
                } else if (window.manorHubActive) {
                    // === ХАБ ОСОБНЯКА: няня, стойка посохов, тайная калитка ===
                    let pInvManor = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
                    pInvManor.consumables = pInvManor.consumables || {};
                    let hasBalmNow = pInvManor.consumables['nanny_balm'] || 0;
                    // Расписание: горожане спят ночью (story_time.js).
                    let nannyAwake = (typeof window.ch3IsCityAwake === 'function') ? window.ch3IsCityAwake() : true;
                    html += `
                    <div class="action-card" style="border-color: #e8c07a;">
                        <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;">
                            <img src="icons/nanny_eleonora.png" class="icon-no-frame" alt="">
                            
                        </div>
                        <div class="card-info">
                            <div class="card-title" style="color:#e8c07a; font-weight:bold;">Няня Элеонора</div>
                            <div class="card-subtitle" style="color:#fff;">${window.ballPhase === 'eve' ? 'На ногах с рассвета: списки, блюда, пригласительные' : (!nannyAwake ? 'Спит. Горожане ложатся с закатом' : (window.nannyQuestMedicineDelivered ? 'Ждёт варева старика для графа' : (hasBalmNow ? 'Ждёт бальзам — вы его нашли' : 'Тревога за больного графа')))}</div>
                            <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#e8c07a;" onclick="window.ch3EveClick('ch3NannyClick','Няня на ногах: списки, блюда, пригласительные')">${nannyAwake ? 'Поговорить' : 'Не будить'}</div>
                        </div>
                        <div class="arrow-right" style="color:#e8c07a;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                    </div>`;
                    let aliciaAwake = (typeof window.ch3IsCityAwake === 'function') ? window.ch3IsCityAwake() : true; // нужен и карточке Каспара ниже
                    // Алисия Ирисмунд — хозяйка дома, в доме до самого бала.
                    // Пока висит приглашение «Алисия разыскивает вас», обычная карточка
                    // Алисии не рендерится — иначе их две, обе с радостным портретом.
                    if (!ballAnnouncePending) {
                    // Спит ночью (горожанка); после пьяного скандала — холодна.
                    // АКТ 2: до предупреждения о родне вместо неё — тревожная карточка.
                    if (!(window.act2MasonEnrolled && !window.act2AliciaWarned)) html += `
                    <div class="action-card" style="border-color: #ffccff;">
                        <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;">
                            <img src="${window.ballPhase === 'eve' ? 'icons/alicia_ball.png' : 'icons/alicia_joy.png'}" class="icon-no-frame" alt="">
                            
                        </div>
                        <div class="card-info">
                            <div class="card-title" style="color:#ffccff; font-weight:bold;">Алисия</div>
                            <div class="card-subtitle" style="color:#fff;">${window.ballPhase === 'eve' ? 'Репетирует приветствие для гостей' : (!aliciaAwake ? 'Спит. Ночь в доме тихая' : (window.aliciaHeadache ? 'Мучается мигренью — заперлась в комнате' : (window.drunkInsultDone ? 'Отвернулась. Не смотрит в вашу сторону' : (window.dessertQuestDone ? 'Теплеет к вам' : 'Волнуется перед приёмом'))))}</div>
                            <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#ffccff;" onclick="window.ch3EveClick('ch3AliciaClick','Алисия репетирует приветствие для гостей')">${(!aliciaAwake || window.aliciaHeadache || window.drunkInsultDone) ? 'Не тревожить' : 'Поговорить'}</div>
                        </div>
                        <div class="arrow-right" style="color:#ffccff;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                    </div>`;
                    // === АКТ 2: Алисия напряжена — предупреждает о родне (однократно) ===
                    if (window.act2MasonEnrolled && !window.act2AliciaWarned) {
                    html += `
                    <div class="action-card" style="border-color: #e0b0d0;">
                        <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;">
                            <img src="icons/alicia_sad_dress.png" class="icon-no-frame" alt="">
                            
                        </div>
                        <div class="card-info">
                            <div class="card-title" style="color:#e8c8ff; font-weight:bold;">Алисия</div>
                            <div class="card-subtitle" style="color:#fff;">Напряжена — что-то гложет её изнутри</div>
                            <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#e0b0d0;" onclick="if(typeof window.startAct2AliciaWarn === 'function') window.startAct2AliciaWarn()">Поговорить</div>
                        </div>
                        <div class="arrow-right" style="color:#e0b0d0;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                    </div>`;
                    }
                    // === АКТ 2: Кабинет лорда (после предупреждения Алисии) ===
                    if (window.act2AliciaWarned) {
                    html += `
                    <div class="action-card" style="border-color: #d4af37;">
                        <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;">
                            <img src="icons/count_heinrich.png" class="icon-no-frame" alt="">
                            
                        </div>
                        <div class="card-info">
                            <div class="card-title" style="color:#ffd700; font-weight:bold;">Кабинет лорда</div>
                            <div class="card-subtitle" style="color:#fff;">Граф Генрих снова принимает посетителей</div>
                            <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#d4af37;" onclick="if(typeof window.startLordCabinet === 'function') window.startLordCabinet()">Войти</div>
                        </div>
                        <div class="arrow-right" style="color:#d4af37;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                    </div>`;
                    }
                    } // if (!ballAnnouncePending)
                    // === БИБЛИОТЕКА ПОМЕСТЬЯ (квест Лины «Свечные ножи»,
                    // story_lina_knives.js): ОТДЕЛЬНЫЙ ХАБ (openLibraryHub),
                    // открыт ТОЛЬКО на время квеста — от подсказки Каспара
                    // до добычи записки. ===
                    if (window.linaKnifeStage === 'active' && window.linaKnifeLead) {
                        let libNight = (window.ch3TimeOfDay === 'night');
                        let libSub = libNight
                            ? (window.koveantJointAgreed ? 'Ночь · Ковеант ждёт у двери архива' : (window.koveantKeyBought ? 'Ночь · ключ Ковеанта у вас' : 'Ночь · заперто — нужен мастер ключей'))
                            : 'День · архивариус Августа Клемента на месте';
                        html += `
                    <div class="action-card" style="border-color: #c8b273; box-shadow: inset 0 0 20px rgba(200,178,115,0.2);">
                        <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_library.png" class="icon-no-frame" alt=""></div>
                        <div class="card-info">
                            <div class="card-title" style="color:#e8d9a0; font-weight:bold;">Библиотека поместья</div>
                            <div class="card-subtitle" style="color:#fff;">${libSub}</div>
                            <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#c8b273;" onclick="if(typeof window.openLibraryHub === 'function') window.openLibraryHub()">Войти</div>
                        </div>
                        <div class="arrow-right" style="color:#c8b273;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                    </div>`;
                    }
                    // === КАРТОЧКА БАЛА (story_ball_eve.js): после объявления —
                    // отсчёт и точка невозврата; в канун — вход в зал. После
                    // бала (ballAct1Done) карточка исчезает.
                    // БАГ (аудит 20.10): проверялся только ballAnnounced (он не
                    // сбрасывается) → после бала карточка оставалась и пускала
                    // игрока снова в зал (хаб бала без выхода = ловушка).
                    // Гасим по ballAct1Done, а НЕ по ballHeld: мягкий дедлайн
                    // тоже ставит ballHeld, но бал ещё не состоялся (его можно
                    // отыграть, сварив лекарство) — карточка должна остаться.
                    if (window.ballAnnounced && !window.ballAct1Done) {
                        let bLeft = (window.ballDay && typeof window.ch3DayCount === 'number') ? Math.max(0, window.ballDay - window.ch3DayCount) : 0;
                        let ballLabel = window.ballPhase === 'eve' ? 'Зал готов — войти в зал' : (bLeft > 0 ? `через ${bLeft} дн. · войти раньше — нельзя` : 'сегодня');
                        html += `
                    <div class="action-card" style="border-color: #ffd700; box-shadow: inset 0 0 20px rgba(255,215,0,0.3);">
                        <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_ball_mask.png" class="icon-no-frame" alt=""></div>
                        <div class="card-info">
                            <div class="card-title" style="color:#ffd700; font-weight:bold;">Бал-маскарад</div>
                            <div class="card-subtitle" style="color:#fff;">${ballLabel}</div>
                            <div class="btn-action" style="background: linear-gradient(180deg, #aa8800, #554400); border-color:#ffd700;" onclick="if(typeof window.startBallEntryWarning === 'function' && window.ballPhase !== 'eve') window.startBallEntryWarning(); if(window.ballPhase === 'eve' && typeof window.startBallHallEntrance === 'function') window.startBallHallEntrance();">${window.ballPhase === 'eve' ? 'Войти в зал' : 'К бал-маскараду'}</div>
                        </div>
                        <div class="arrow-right" style="color:#ffd700;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                    </div>`;
                    }
                    // Повар Каспар — основной квест алхимика «Крепкое для Каспара».
                    // ДОПОЛНИТЕЛЬНО виден в квесте Лины «Свечные ножи» до подсказки
                    // (иначе софт-лок: Каспар — единственный источник зацепки о записке).
                    if (window.cookQuestStarted || (window.linaKnifeStage === 'active' && !window.linaKnifeLead)) {
                        let hasDrunkNow = pInvManor.consumables['potion_drunk'] || 0;
                        html += `
                    <div class="action-card" style="border-color: #e8a04a;">
                        <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;">
                            <img src="icons/cook_kaspar.png" class="icon-no-frame" alt="">
                            
                        </div>
                        <div class="card-info">
                            <div class="card-title" style="color:#e8a04a; font-weight:bold;">Повар Каспар</div>
                            <div class="card-subtitle" style="color:#fff;">${window.ballPhase === 'eve' ? 'Кухня — как осаждённая крепость' : (!aliciaAwake ? 'Спит. Кухня остыла до утра' : (!window.kitchenAccess ? 'На кухню не пускает Алисия' : (window.drunkInsultDone ? 'Отвернулся. Молотит тесто молча' : (window.cookDelivered ? (window.dessertQuestDone ? 'Доволен: десерт удался' : 'Ваш человек на кухне') : (hasDrunkNow ? 'Смотрит на вас с надеждой' : 'Три года сухой стоит — ждёт крепкого')))))}</div>
                            <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#e8a04a;" onclick="window.ch3EveClick('ch3CookClick','Кухня — как осаждённая крепость: Каспар готовит на весь бал')">${aliciaAwake ? (window.cookDelivered && !window.drunkInsultDone ? 'Поболтать' : 'Подойти') : 'Не будить'}</div>
                        </div>
                        <div class="arrow-right" style="color:#e8a04a;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                    </div>`;
                    }
                    // Стойка посохов временно скрыта из хаба (откроется позже по сюжету):
                    // код диалога жив в story_manor.js (startStaffStand/showStaffStep/unlockStaffEnchant).
                    if (window.nannyQuestActive && !window.nannyQuestMedicineDelivered) {
                    html += `
                    <div class="action-card" style="border-color: #7fa650;">
                        <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_gate_secret.png" class="icon-no-frame" alt=""></div>
                        <div class="card-info">
                            <div class="card-title" style="color:#7fa650; font-weight:bold;">Тайная калитка на окраины</div>
                            <div class="card-subtitle" style="color:#fff;">Прямой путь к хижине алхимика, мимо стражи</div>
                            <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#7fa650;" onclick="if(typeof window.closeManorHub === 'function') window.closeManorHub(); if(typeof window.ch3UseSecretGate === 'function') window.ch3UseSecretGate(); if(typeof window.openAlchemyHub === 'function') window.openAlchemyHub();">В путь</div>
                        </div>
                        <div class="arrow-right" style="color:#7fa650;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                    </div>`;
                    }
                    html += `
                    <div class="action-card" style="border-color: #8b6914;">
                        <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_door.png" class="icon-no-frame" alt=""></div>
                        <div class="card-info">
                            <div class="card-title" style="color:#ffd700; font-weight:bold;">Богатый район</div>
                            <div class="card-subtitle" style="color:#fff;">Выйти из особняка</div>
                            <div class="btn-action" style="background: linear-gradient(180deg, #aa8800, #554400); border-color:#ffd700;" onclick="if(typeof window.closeManorHub === 'function') window.closeManorHub()">Выйти</div>
                        </div>
                        <div class="arrow-right" style="color:#ffd700;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                    </div>`;
                } else if (window.sectHubActive) {
                    // === ХАБ ИЗГОЕВ: 4 диалоговых окна секты «Лишённые света» ===
                    // Расписание: сектанты отсыпаются ДНЁМ (story_time.js).
                    let sectAwake = (typeof window.ch3IsOutskirtsAwake === 'function') ? window.ch3IsOutskirtsAwake() : true;
                    html += `
                    <div class="action-card" style="border-color: #c96a6a;">
                        <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;">
                            <img src="icons/sect_lina.png" class="icon-no-frame" alt="">
                            
                        </div>
                        <div class="card-info">
                            <div class="card-title" style="color:#c96a6a; font-weight:bold;">Лина</div>
                            <div class="card-subtitle" style="color:#fff;">${sectAwake ? 'Изгнанница · Не доверяет никому' : 'Отсыпается после ночных дел'}</div>
                            <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#c96a6a;" onclick="if(typeof window.ch3SectantClick === 'function') window.ch3SectantClick(30)">${sectAwake ? 'Поговорить' : 'Не будить'}</div>
                        </div>
                        <div class="arrow-right" style="color:#c96a6a;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                    </div>`;
                    // Барто: состояние по квесту «Отчаяние слабоверящего»; после
                    // гибели от руки Кассиана Грея карточка исчезает навсегда.
                    if (!window.bartoDead) {
                    let bartoSub = window.bartoStage === 'done' ? (sectAwake ? 'Пришёл в себя' : 'Спит — впервые спокойно')
                        : (window.bartoStage === 'confessed' || window.bartoStage === 'helper') ? (sectAwake ? 'На краю. Нужна помощь' : 'Не спит всю ночь')
                        : (sectAwake ? 'Глаза в пустоту' : 'Отсыпается после ночных дел');
                    html += `
                    <div class="action-card" style="border-color: #8899aa;">
                        <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;">
                            <img src="icons/sect_barto.png" class="icon-no-frame" alt="">
                            
                        </div>
                        <div class="card-info">
                            <div class="card-title" style="color:#8899aa; font-weight:bold;">Барто</div>
                            <div class="card-subtitle" style="color:#fff;">${bartoSub}</div>
                            <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#8899aa;" onclick="if(typeof window.ch3SectantClick === 'function') window.ch3SectantClick(31)">${sectAwake ? 'Подойти' : 'Не будить'}</div>
                        </div>
                        <div class="arrow-right" style="color:#8899aa;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                    </div>`;
                    }
                    html += `
                    <div class="action-card" style="border-color: #ff8800;">
                        <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;">
                            <img src="icons/sect_durrian.png" class="icon-no-frame" alt="">
                            
                        </div>
                        <div class="card-info">
                            <div class="card-title" style="color:#ff8800; font-weight:bold;">Дурриан</div>
                            <div class="card-subtitle" style="color:#fff;">${sectAwake ? 'Рука на цепи' : 'Отсыпается после ночных дел'}</div>
                            <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#ff8800;" onclick="if(typeof window.ch3SectantClick === 'function') window.ch3SectantClick(32)">${sectAwake ? 'Поговорить' : 'Не будить'}</div>
                        </div>
                        <div class="arrow-right" style="color:#ff8800;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                    </div>`;
                    html += `
                    <div class="action-card" style="border-color: #d4af37; box-shadow: inset 0 0 20px rgba(212,175,55,0.25);">
                        <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;">
                            <img src="icons/sect_lewis.png" class="icon-no-frame" alt="">
                            
                        </div>
                        <div class="card-info">
                            <div class="card-title" style="color:#d4af37; font-weight:bold;">Старый Льюис</div>
                            <div class="card-subtitle" style="color:#fff;">${sectAwake ? 'Информатор изгнанников' : 'Отсыпается после ночных дел'}</div>
                            <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#d4af37;" onclick="if(typeof window.ch3SectantClick === 'function') window.ch3SectantClick(33)">${sectAwake ? 'Поговорить' : 'Не будить'}</div>
                        </div>
                        <div class="arrow-right" style="color:#d4af37;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                    </div>`;
                    html += `
                    <div class="action-card" style="border-color: #8b6914;">
                        <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_door.png" class="icon-no-frame" alt=""></div>
                        <div class="card-info">
                            <div class="card-title" style="color:#ffd700; font-weight:bold;">Развалины дома</div>
                            <div class="card-subtitle" style="color:#fff;">Выйти к окраинам</div>
                            <div class="btn-action" style="background: linear-gradient(180deg, #aa8800, #554400); border-color:#ffd700;" onclick="if(typeof window.closeSectHub === 'function') window.closeSectHub()">Выйти</div>
                        </div>
                        <div class="arrow-right" style="color:#ffd700;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                    </div>`;
                } else if (window.alchemyHubActive) {
                    // === МЕНЮ АЛХИМИИ: фарм-зоны, крафт, боевой слот зелья ===
                    let pInvAlc = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
                    pInvAlc.consumables = pInvAlc.consumables || {};
                    let dbAlc = (typeof itemsDB !== 'undefined') ? itemsDB : (window.itemsDB || {});
                    let cntAlc = (id) => pInvAlc.consumables[id] || 0;
                    let nmAlc = (id) => (dbAlc[id] && dbAlc[id].name) || id;
                    let emAlc = (id) => {
                        const it = dbAlc[id];
                        const h = it ? window.renderEntityIcon(it, '1.8rem') : '';
                        return h || '<img src="icons/card_alchemy.png" class="slot-icon-img" style="width:1.8rem;height:1.8rem;" alt="">';
                    };
                    html += `
                    <div class="action-card" style="border-color: #7fa650;">
                        <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_alchemy.png" class="icon-no-frame" alt=""></div>
                        <div class="card-info">
                            <div class="card-title" style="color:#7fa650; font-weight:bold;">Меню алхимии</div>
                            <div class="card-subtitle" style="color:#fff;">Эссенции · Варево · Слот зелья</div>
                        </div>
                        <div class="arrow-right" style="color:#7fa650;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                    </div>`;
                    const alcZones = [
                        { type: 'farm_hills', title: 'Опустошённые холмы', sub: 'Нейтральная эссенция', ess: 'essence_neutral', icon: 'icons/essence_neutral.webp' },
                        { type: 'farm_grove', title: 'Проклятое светлолесье', sub: 'Положительная эссенция', ess: 'essence_positive', icon: 'icons/essence_positive.webp' },
                        { type: 'farm_pit', title: 'Алчный провал', sub: 'Отрицательная эссенция', ess: 'essence_negative', icon: 'icons/essence_negative.webp' }
                    ];
                    alcZones.forEach(z => {
                        html += `
                        <div class="action-card" style="border-color: #8b6914;">
                            <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;">
                                <img src="${z.icon}" class="slot-icon-img" style="width:1.8rem;height:1.8rem;" alt="">
                            </div>
                            <div class="card-info">
                                <div class="card-title" style="color:#d4af37; font-weight:bold;">${z.title}</div>
                                <div class="card-subtitle" style="color:#fff;">${z.sub} · в запасе: ${cntAlc(z.ess)}</div>
                                <div class="btn-action" style="background: linear-gradient(180deg, #660000, #330000); border-color:#ff8800;" onclick="if(typeof window.startBattle === 'function') window.startBattle('${z.type}')">В путь</div>
                            </div>
                            <div class="arrow-right" style="color:#ff8800;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                        </div>`;
                    });
                    (window.alchemyRecipes || []).forEach(r => {
                        // Квестовые рецепты: бальзам няни (пока активен квест), опьяняющее (пока не доставлено повару),
                        // снадобье для графа (пока Лориан не дал рецепт и граф не выздоровел)
                        if (r.quest === 'nanny' && !(window.nannyQuestActive && !window.nannyQuestMedicineDelivered)) return;
                        if (r.quest === 'cook' && !(window.cookQuestStarted && !window.cookDelivered)) return;
                        if (r.quest === 'count') {
                            let ccSt = window.countCureStage || '';
                            let cntOpen = (ccSt === 'lorianAgreed' || ccSt === 'duskcap' || ccSt === 'cureBrewed') && !window.countRisen;
                            if (!cntOpen) return;
                        }
                        let canCraft = cntAlc(r.base) >= 1 && cntAlc(r.essence) >= 1;
                        html += `
                        <div class="action-card" style="border-color: ${canCraft ? '#7fa650' : '#4a4a4a'}; ${canCraft ? '' : 'opacity: 0.65;'}">
                            <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;">
                                <div style="font-size:2rem;">${emAlc(r.result)}</div>
                            </div>
                            <div class="card-info">
                                <div class="card-title" style="color:#7fa650; font-weight:bold;">${nmAlc(r.result)}</div>
                                <div class="card-subtitle" style="color:#ccc;">${nmAlc(r.base)} ×1 (есть ${cntAlc(r.base)}) · ${nmAlc(r.essence)} ×1 (есть ${cntAlc(r.essence)})</div>
                                <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:${canCraft ? '#7fa650' : '#555555'};" onclick="if(typeof window.craftAlchemyPotion === 'function') window.craftAlchemyPotion('${r.id}')">${canCraft ? 'Создать' : 'Не хватает'}</div>
                            </div>
                            <div class="arrow-right" style="color:#7fa650;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                        </div>`;
                    });
                    let alcOrder = (typeof window.getAlchOrder === 'function') ? window.getAlchOrder() : null;
                    if (alcOrder) {
                        let alcReqLines = Object.keys(alcOrder.req).map(essId =>
                            `${emAlc(essId)} ${nmAlc(essId)} ×${alcOrder.req[essId]} <span style="color:${cntAlc(essId) >= alcOrder.req[essId] ? '#7fa650' : '#ff8866'}">(есть ${cntAlc(essId)})</span>`
                        ).join('<br>');
                        let alcCanDo = Object.keys(alcOrder.req).every(essId => cntAlc(essId) >= alcOrder.req[essId]);
                        let alcRew = Object.keys(alcOrder.rewardItems || {}).map(itemId => `${emAlc(itemId)} ${nmAlc(itemId)} ×${alcOrder.rewardItems[itemId]}`).join(' · ');
                        html += `
                        <div class="action-card" style="border-color: ${alcCanDo ? '#7fa650' : '#8b6914'};">
                            <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_order.png" class="icon-no-frame" alt=""></div>
                            <div class="card-info">
                                <div class="card-title" style="color:#7fa650; font-weight:bold;">Заказ: ${alcOrder.title}</div>
                                <div class="card-subtitle" style="color:#ccc;">${alcReqLines}</div>
                                <div class="card-subtitle" style="color:#d4af37;">Награда: <img src="icons/gold.png" class="ui-icon" style="width:1em;height:1em;vertical-align:middle;">${alcOrder.rewardGold} · ${alcRew}</div>
                                <div class="btn-action" style="background: linear-gradient(180deg, ${alcCanDo ? '#2b5c2b' : '#3a3a3a'}, ${alcCanDo ? '#153015' : '#1a1a1a'}); border-color:${alcCanDo ? '#7fa650' : '#555555'};" onclick="if(typeof window.completeAlchOrder === 'function') window.completeAlchOrder()">${alcCanDo ? 'Сдать заказ' : 'Не хватает эссенций'}</div>
                            </div>
                            <div class="arrow-right" style="color:#7fa650;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                        </div>`;
                    } else {
                        html += `
                        <div class="action-card" style="border-color: #8b6914;">
                            <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_scroll.png" class="icon-no-frame" alt=""></div>
                            <div class="card-info">
                                <div class="card-title" style="color:#d4af37; font-weight:bold;">Заказы алхимика</div>
                                <div class="card-subtitle" style="color:#fff;">Возьмите заказ — старик скупит эссенции под зелья</div>
                                <div class="btn-action" style="background: linear-gradient(180deg, #2b5c2b, #153015); border-color:#7fa650;" onclick="if(typeof window.takeAlchOrder === 'function') window.takeAlchOrder()">Взять заказ</div>
                            </div>
                            <div class="arrow-right" style="color:#7fa650;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                        </div>`;
                    }
                    let slotId = window.battlePotionSlot || '';
                    html += `
                    <div class="action-card" style="border-color: #d4af37;">
                        <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_potion_slot.png" class="icon-no-frame" alt=""></div>
                        <div class="card-info">
                            <div class="card-title" style="color:#ffd700; font-weight:bold;">Боевой слот зелья</div>
                            <div class="card-subtitle" style="color:#fff;">${slotId ? nmAlc(slotId) + ' — под вторым заклинанием в бою' : 'Пусто — назначьте зелье ниже'}</div>
                            ${slotId ? `<div class="btn-action" style="background: linear-gradient(180deg, #4a0000, #220000); border-color:#ff4d4d;" onclick="if(typeof window.clearBattlePotionSlot === 'function') window.clearBattlePotionSlot()">Очистить слот</div>` : ''}
                        </div>
                        <div class="arrow-right" style="color:#ffd700;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                    </div>`;
                    const assignable = ['potion_small_heal','potion_mid_heal','potion_big_heal','potion_mana','elixir_rage','elixir_stone','elixir_purge','scroll_retreat','potion_solar','potion_maim','potion_clarity','potion_elusive','weismar_wine'];
                    assignable.forEach(pid => {
                        let c = cntAlc(pid);
                        if (c <= 0 || pid === slotId) return;
                        html += `
                        <div class="action-card" style="border-color: #4a5a4a;">
                            <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;">
                                <div style="font-size:1.8rem;">${emAlc(pid)}</div>
                            </div>
                            <div class="card-info">
                                <div class="card-title" style="color:#cccccc; font-weight:bold;">${nmAlc(pid)}</div>
                                <div class="card-subtitle" style="color:#fff;">В запасе: ${c}</div>
                                <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#d4af37;" onclick="if(typeof window.setBattlePotionSlot === 'function') window.setBattlePotionSlot('${pid}')">В слот</div>
                            </div>
                            <div class="arrow-right" style="color:#d4af37;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                        </div>`;
                    });
                    html += `
                    <div class="action-card" style="border-color: #8b6914;">
                        <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_door.png" class="icon-no-frame" alt=""></div>
                        <div class="card-info">
                            <div class="card-title" style="color:#ffd700; font-weight:bold;">Окраины Ирисмунда</div>
                            <div class="card-subtitle" style="color:#fff;">Выйти из меню</div>
                            <div class="btn-action" style="background: linear-gradient(180deg, #aa8800, #554400); border-color:#ffd700;" onclick="if(typeof window.closeAlchemyHub === 'function') window.closeAlchemyHub()">Выйти</div>
                        </div>
                        <div class="arrow-right" style="color:#ffd700;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                    </div>`;
                } else if (window.ballHubActive) {
                    // === ХАБ БАЛА (story_ball_eve.js): зал бал-маскарада, финал
                    // акта 1. Столик с вином (лимит 3), гости, «тень у порога»
                    // после разговоров с бароном и Люцианом. ===
                    let pInvBall = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
                    pInvBall.consumables = pInvBall.consumables || {};
                    // Элеонора считает реальные бутылки в инвентаре (не взятые со столика)
                    let wineTaken = pInvBall.consumables['weismar_wine'] || 0;
                    html += `
                    <div class="action-card" style="border-color: #ffb84d;">
                        <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;">
                            <img src="icons/weismar_wine.png" class="icon-no-frame" alt="">
                            
                        </div>
                        <div class="card-info">
                            <div class="card-title" style="color:#ffb84d; font-weight:bold;">Столик с вином</div>
                            <div class="card-subtitle" style="color:#fff;">Вейсмарское — густое, янтарное, за чужой счёт</div>
                            <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#ffb84d;" onclick="if(typeof window.ballTakeWine === 'function') window.ballTakeWine()">Взять бутылку (${wineTaken}/3)</div>
                        </div>
                        <div class="arrow-right" style="color:#ffb84d;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                    </div>`;
                    // Разговоры одноразовые: сыгрались — карточки уходят (вечный
                    // повтор диалогов ломает погружение).
                    if (!window.ballTalkedBaron) html += `
                    <div class="action-card" style="border-color: #d4af37;">
                        <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;">
                            <img src="icons/baron_steizer_ball.png" class="icon-no-frame" alt="">
                            
                        </div>
                        <div class="card-info">
                            <div class="card-title" style="color:#d4af37; font-weight:bold;">Барон Штейзер</div>
                            <div class="card-subtitle" style="color:#fff;">Комендант Ирисмунда · кубок так и не поднесён ко рту</div>
                            <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#d4af37;" onclick="if(typeof window.ballTalkSteizer === 'function') window.ballTalkSteizer()">Поговорить</div>
                        </div>
                        <div class="arrow-right" style="color:#d4af37;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                    </div>`;
                    if (!window.ballTalkedLucian) html += `
                    <div class="action-card" style="border-color: #8fa3c8;">
                        <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;">
                            <img src="icons/lucian_ball.png" class="icon-no-frame" alt="">
                            
                        </div>
                        <div class="card-info">
                            <div class="card-title" style="color:#8fa3c8; font-weight:bold;">Люциан</div>
                            <div class="card-subtitle" style="color:#fff;">Скучает у колонны · колода — в рукаве</div>
                            <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#8fa3c8;" onclick="if(typeof window.ballTalkLucian === 'function') window.ballTalkLucian()">Поговорить</div>
                        </div>
                        <div class="arrow-right" style="color:#8fa3c8;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                    </div>`;
                    if (window.ballTalkedBaron && window.ballTalkedLucian && !window.ballShadowDone) {
                    html += `
                    <div class="action-card" style="border-color: #6644aa; box-shadow: inset 0 0 20px rgba(102,68,170,0.3);">
                        <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_shadow.png" class="icon-no-frame" alt=""></div>
                        <div class="card-info">
                            <div class="card-title" style="color:#cfb3ff; font-weight:bold;">Тень у порога</div>
                            <div class="card-subtitle" style="color:#fff;">Сделать шаг</div>
                            <div class="btn-action" style="background: linear-gradient(180deg, #2b1a4a, #140a26); border-color:#6644aa;" onclick="if(typeof window.ballShadowStep === 'function') window.ballShadowStep()">Сделать шаг</div>
                        </div>
                        <div class="arrow-right" style="color:#cfb3ff;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                    </div>`;
                    }
                    if (window.ballShadowDone && !window.ballGirlComforted && !window.ballAct1Done) {
                    html += `
                    <div class="action-card" style="border-color: #cfb3ff;">
                        <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_candle.png" class="icon-no-frame" alt=""></div>
                        <div class="card-info">
                            <div class="card-title" style="color:#e8ddff; font-weight:bold;">Вторая часть бального зала</div>
                            <div class="card-subtitle" style="color:#fff;">Фуршет, гирлянды — и кто-то дёргает за рукав</div>
                            <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#cfb3ff;" onclick="if(typeof window.ballSecondHall === 'function') window.ballSecondHall()">Пройти</div>
                        </div>
                        <div class="arrow-right" style="color:#cfb3ff;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                    </div>`;
                    }
                    if ((window.ballGirlComforted || window.ballGirlBrushed) && !window.ballNobleDone && !window.ballAct1Done) {
                    html += `
                    <div class="action-card" style="border-color: #ffccff;">
                        <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;">
                            <img src="icons/alicia_ball.png" class="icon-no-frame" alt="">
                            
                        </div>
                        <div class="card-info">
                            <div class="card-title" style="color:#ffccff; font-weight:bold;">Алисия</div>
                            <div class="card-subtitle" style="color:#fff;">У колонны — и кто-то стоит слишком близко</div>
                            <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#ffccff;" onclick="if(typeof window.ballAliciaScene === 'function') window.ballAliciaScene();">Поговорить</div>
                        </div>
                        <div class="arrow-right" style="color:#ffccff;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                    </div>`;
                    }
                    // Возврат в финал после F5: дворянин уже побеждён, но
                    // занавес акта 1 ещё не опущен. Без этой карточки хаб бала
                    // остаётся без продолжения и выхода (ловушка).
                    if (window.ballNobleDone && !window.ballAct1Done) {
                    html += `
                    <div class="action-card" style="border-color: #d4af37; box-shadow: inset 0 0 20px rgba(212,175,55,0.25);">
                        <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_crown.png" class="icon-no-frame" alt=""></div>
                        <div class="card-info">
                            <div class="card-title" style="color:#ffd700; font-weight:bold;">Финал бала</div>
                            <div class="card-subtitle" style="color:#fff;">Дворянин повержен. Галдик уже смотрит в вашу сторону</div>
                            <div class="btn-action" style="background: linear-gradient(180deg, #aa8800, #554400); border-color:#ffd700;" onclick="if(typeof window.resumeBallFinale === 'function') window.resumeBallFinale()">Продолжить</div>
                        </div>
                        <div class="arrow-right" style="color:#ffd700;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                    </div>`;
                    }
                    // ВЫХОД из хаба бала. Показывается только когда бал уже сыгран
                    // (иначе ломается «точка невозврата» бала). До правки выхода
                    // не было вообще, а openBallHub прячет навигацию → хаб был
                    // ловушкой (см. story_ball_eve.js: closeBallHub).
                    if (window.ballAct1Done) {
                    html += `
                    <div class="action-card" style="border-color: #8b6914;">
                        <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_door.png" class="icon-no-frame" alt=""></div>
                        <div class="card-info">
                            <div class="card-title" style="color:#ffd700; font-weight:bold;">Выйти из зала</div>
                            <div class="card-subtitle" style="color:#fff;">Маски убраны, гости разъехались</div>
                            <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#8b6914;" onclick="if(typeof window.closeBallHub === 'function') window.closeBallHub();">Выйти</div>
                        </div>
                        <div class="arrow-right" style="color:#8b6914;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                    </div>`;
                    }
                } else {
                // === ГЛАВА 3: Ирисмунд. Улицы города, деление на районы (время суток — story_time.js):
                // богатый район — особняк; окраины — алхимик + «Лишённые света»;
                // Нижний Ирисмунд (lower) — мастерская Лориана, богадельня, цистерны.
                let ch3District = (window.irismondDistrict === 'outskirts') ? 'outskirts' : ((window.irismondDistrict === 'lower') ? 'lower' : ((window.irismondDistrict === 'castle') ? 'castle' : 'rich'));
                // === АКТ 3, ВЕТКА НЕРАЗГАДАВШЕГО (12.10): после занавеса изгнания
                // игрок в богатом районе; свет Гвендины опускается МЕДЛЕННО.
                // Флоу: start → intel (Лина: Галдик рехнулся) → outskirts (хижина,
                // подготовка: Лина-заклинания / Дурриан-снаряжение / Льюис) →
                // road (нижний + богатый район) → yard (Елена) → church → бой
                // с парой Галдик+Мармас (galdik_pair). ===
                if (window.act3FailedEntry && !window.act3FinaleDone) {
                if (typeof window.applyAct3FailedBg === 'function') window.applyAct3FailedBg();
                if (typeof window.applyAct3FailedFlood === 'function') window.applyAct3FailedFlood();
                const act3FailGold = window.playerGold || 0;
                const act3FailStage = window.act3FailedStage || 'start';
                // Хаб хижины сектантов (после outskirts-сцены): карточки магазинов + выход.
                if (window.act3FailedHutActive) {
                html += `
                <div class="action-card" style="border-color: #7ec8a0; box-shadow: inset 0 0 20px rgba(126,200,160,0.2);">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_spell.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#7ec8a0; font-weight:bold;">Заклинания у Лины</div>
                        <div class="card-subtitle" style="color:#fff;">Инквизиция своё дело знала. (Золото: ${act3FailGold})</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#7ec8a0;" onclick="if(typeof window.showLinaSpellShop === 'function') window.showLinaSpellShop()">Торговать</div>
                    </div>
                </div>
                <div class="action-card" style="border-color: #ff8800; box-shadow: inset 0 0 20px rgba(255,136,0,0.2);">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_gear.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#ff8800; font-weight:bold;">Снаряжение у Дурриана</div>
                        <div class="card-subtitle" style="color:#fff;">Свечные ножи точили сталь на таком.</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#ff8800;" onclick="if(typeof window.showAct3FailedDurrianShop === 'function') window.showAct3FailedDurrianShop()">Торговать</div>
                    </div>
                </div>
                <div class="action-card" style="border-color: #b366ff; box-shadow: inset 0 0 20px rgba(179,102,255,0.2);">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_candle.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#b366ff; font-weight:bold;">Поговорить с Льюисом</div>
                        <div class="card-subtitle" style="color:#fff;">Старик знает кое-что о Свечных Ножах</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#b366ff;" onclick="if(typeof window.showAct3FailedHutLewis === 'function') window.showAct3FailedHutLewis()">Поговорить</div>
                    </div>
                </div>
                <div class="action-card" style="border-color: #888; box-shadow: inset 0 0 16px rgba(136,136,136,0.15);">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_door.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#ccc; font-weight:bold;">Выйти из хижины</div>
                        <div class="card-subtitle" style="color:#fff;">Пора идти — через нижний город к замку</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#888;" onclick="if(typeof window.closeAct3FailedHutHub === 'function') window.closeAct3FailedHutHub()">Выйти</div>
                    </div>
                </div>`;
                break;
                }
                // Инфо-карточка: состояние мира (свет, время, золото — как у других инфо-карточек ветки).
                html += `
                <div class="action-card" style="border-color: #ffeaa0; box-shadow: inset 0 0 24px rgba(255,234,160,0.3);">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_light_sun.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#ffeaa0; font-weight:bold;">Свет над городом</div>
                        <div class="card-subtitle" style="color:#fff;">Лучи опускаются медленно. Дома закрыты. Время ещё есть. (Золото: ${act3FailGold})</div>
                    </div>
                </div>`;
                if (act3FailStage === 'start') {
                html += `
                <div class="action-card" style="border-color: #c8c2b0; box-shadow: inset 0 0 20px rgba(200,194,176,0.15);">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_rich_district.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#c8c2b0; font-weight:bold;">Богатый район</div>
                        <div class="card-subtitle" style="color:#fff;">Ставни вбиты. Над крышами — ровный молочный свет</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#c8c2b0;" onclick="if(typeof window.act3FailedLook === 'function') window.act3FailedLook()">Осмотреться</div>
                    </div>
                </div>`;
                } else if (act3FailStage === 'intel') {
                html += `
                <div class="action-card" style="border-color: #c96a6a; box-shadow: inset 0 0 20px rgba(201,106,106,0.2);">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_crystal.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#c96a6a; font-weight:bold;">Кристалл Лины</div>
                        <div class="card-subtitle" style="color:#fff;">Хрусталь сам завёлся — Галдик рехнулся</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#c96a6a;" onclick="if(typeof window.act3FailedIntel === 'function') window.act3FailedIntel()">Ответить</div>
                    </div>
                </div>`;
                } else if (act3FailStage === 'outskirts' && !window.act3FailedHutLeft) {
                html += `
                <div class="action-card" style="border-color: #7ec8a0; box-shadow: inset 0 0 22px rgba(126,200,160,0.25);">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_hut.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#7ec8a0; font-weight:bold;">Хижина на окраинах</div>
                        <div class="card-subtitle" style="color:#fff;">Все четверо на месте. Лина звала — подготовиться</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#7ec8a0;" onclick="if(typeof window.act3FailedOutskirts === 'function') window.act3FailedOutskirts()">Войти</div>
                    </div>
                </div>`;
                } else if (act3FailStage === 'road') {
                html += `
                <div class="action-card" style="border-color: #b8a888; box-shadow: inset 0 0 20px rgba(184,168,136,0.18);">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_path.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#b8a888; font-weight:bold;">Путь к замку</div>
                        <div class="card-subtitle" style="color:#fff;">Через нижний Ирисмунд и богатый район</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#b8a888;" onclick="if(typeof window.act3FailedGoGate === 'function') window.act3FailedGoGate()">Идти</div>
                    </div>
                </div>`;
                } else if (act3FailStage === 'yard') {
                html += `
                <div class="action-card" style="border-color: #ffeaa0; box-shadow: inset 0 0 22px rgba(255,234,160,0.35);">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_castle_yard.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#ffeaa0; font-weight:bold;">Двор замка</div>
                        <div class="card-subtitle" style="color:#fff;">Во дворе замка подозрительно пусто</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#ffeaa0;" onclick="if(typeof window.act3FailedYard === 'function') window.act3FailedYard()">Войти</div>
                    </div>
                </div>`;
                } else if (act3FailStage === 'church') {
                html += `
                <div class="action-card" style="border-color: #fff5c0; box-shadow: inset 0 0 26px rgba(255,245,192,0.45);">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_church.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#fff5c0; font-weight:bold;">Церковь собора</div>
                        <div class="card-subtitle" style="color:#fff;">${window.act3PairDone ? 'Двое повержены. Свет гаснет.' : 'Двое в столбе света. Одинаковые. Почти'}</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #5c4a2b, #3b2e15); border-color:#ffd700;" onclick="if(typeof window.act3FailedChurch === 'function') window.act3FailedChurch()">${window.act3PairDone ? 'Продолжить' : 'Войти'}</div>
                    </div>
                </div>`;
                }
                break;
                }
                // === АКТ 3, ВЕТКА РАЗГАДКИ (11.10): после занавеса акта 2 город
                // залит Светом Гвендины — обычные районы заменены линейным маршрутом
                // (только вперёд, без возврата). Оверлей света держит applyFloodOverlay. ===
                if (window.act2FinaleDone && window.act3LightFlood && !window.act3FinaleDone) {
                // === ХАБ ХИЖИНЫ (11.10): после сцены у алхимика меню — карточки,
                // не диалоговый модал. Рисуем только их, выход через break. ===
                if (window.hutHubActive) {
                const hutGold = window.playerGold || 0;
                html += `
                <div class="action-card" style="border-color: #7ec8a0; box-shadow: inset 0 0 20px rgba(126,200,160,0.2);">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_alchemy.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#7ec8a0; font-weight:bold;">Зелья у алхимика</div>
                        <div class="card-subtitle" style="color:#fff;">Пока он там кастует — запасайтесь. Золото: ${hutGold}</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#7ec8a0;" onclick="if(typeof window.showAct3HutPotions === 'function') window.showAct3HutPotions()">Купить</div>
                    </div>
                    <div class="arrow-right" style="color:#7ec8a0;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>
                <div class="action-card" style="border-color: #b366ff; box-shadow: inset 0 0 20px rgba(179,102,255,0.2);">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_inquisition_gear.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#b366ff; font-weight:bold;">Вещи инквизиции</div>
                        <div class="card-subtitle" style="color:#fff;">Святая вода, освящённая сталь, обереги от безумия</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#b366ff;" onclick="if(typeof window.showAct3HutInquisition === 'function') window.showAct3HutInquisition()">У Льюиса</div>
                    </div>
                    <div class="arrow-right" style="color:#b366ff;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>
                <div class="action-card" style="border-color: #d4c4a0;">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_candle.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#d4c4a0; font-weight:bold;">Поговорить с Льюисом</div>
                        <div class="card-subtitle" style="color:#fff;">${window.act3HopeAnswer ? 'Он ждёт только одного: дай Галдику надежду' : 'Он что-то хочет сказать — тихо, отдельно'}</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#d4c4a0;" onclick="if(typeof window.showAct3HutLewis === 'function') window.showAct3HutLewis()">Поговорить</div>
                    </div>
                    <div class="arrow-right" style="color:#d4c4a0;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>
                <div class="action-card" style="border-color: #88aacc;">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_door.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#88aacc; font-weight:bold;">Выйти из хижины</div>
                        <div class="card-subtitle" style="color:#fff;">Дальше — только ворота в Нижний Ирисмунд</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#88aacc;" onclick="if(typeof window.act3LeaveHut === 'function') window.act3LeaveHut()">Выйти</div>
                    </div>
                    <div class="arrow-right" style="color:#88aacc;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                break;
                }
                let floodNext = (ch3District === 'outskirts') ? ['lower', 'Ворота в Нижний Ирисмунд', 'Войти в Нижний Ирисмунд']
                    : (ch3District === 'lower') ? ['rich', 'В богатый район', 'Подняться в богатый район']
                    : (ch3District === 'rich') ? ['castle', 'В замок', 'Войти в замок']
                    : null;
                let floodBack = (ch3District === 'lower') ? ['outskirts', 'Вернуться на окраины к хижине алхимика'] : null;
                let floodNextAction = (ch3District === 'rich' && !window.act3MarmasRunDone)
                    ? 'if(typeof window.startAct3MarmasRunoff === \'function\') window.startAct3MarmasRunoff()'
                    : 'if(typeof window.ch3GoDistrict === \'function\') window.ch3GoDistrict(\'' + (floodNext ? floodNext[0] : '') + '\')';
                html += `
                <div class="action-card" style="border-color: #ffeaa0; box-shadow: inset 0 0 24px rgba(255,234,160,0.35);">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_light_sun.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#ffeaa0; font-weight:bold;">Свет заливает город</div>
                        <div class="card-subtitle" style="color:#fff;">Дорога домой — только вперёд. Свет слепит, воздух дрожит.</div>
                    </div>
                    <div class="arrow-right" style="color:#ffeaa0;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                if (ch3District === 'outskirts' && !window.hutHubActive && !window.act3HutLeft) {
                html += `
                <div class="action-card" style="border-color: #7fa650; box-shadow: inset 0 0 20px rgba(127,166,80,0.2);">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_alchemy.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#7fa650; font-weight:bold;">Хижина алхимика</div>
                        <div class="card-subtitle" style="color:#fff;">${window.act3HutSceneDone ? 'Зелья, вещи инквизиции, Льюис' : 'Льюис, Мармас и Алхимик ждут вас'}</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#7fa650;" onclick="if(typeof window.openAct3Hut === 'function') window.openAct3Hut()">Войти</div>
                    </div>
                    <div class="arrow-right" style="color:#7fa650;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                }
                if (floodNext) {
                html += `
                <div class="action-card" style="border-color: #ffd700; box-shadow: inset 0 0 20px rgba(255,215,0,0.25);">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="${ch3District === 'rich' ? 'icons/card_castle_gate.png' : 'icons/card_door.png'}" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#ffd700; font-weight:bold;">${floodNext[1]}</div>
                        <div class="card-subtitle" style="color:#fff;">${ch3District === 'rich' ? (window.act3MarmasRunDone ? 'Мармас уже ушёл в замок' : 'Мармас убегает в замок — за ним') : 'Свет слепит, но путь вперёд открыт'}</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #aa8800, #554400); border-color:#ffd700;" onclick="${floodNextAction}">${floodNext[2]}</div>
                    </div>
                    <div class="arrow-right" style="color:#ffd700;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                }
                if (floodBack && ch3District !== 'rich') {
                html += `
                <div class="action-card" style="border-color: #88ccee;">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_back.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#88ccee; font-weight:bold;">${floodBack[1]}</div>
                        <div class="card-subtitle" style="color:#fff;">Свет тише, но назад уже не так просто</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#88ccee;" onclick="if(typeof window.ch3GoDistrict === 'function') window.ch3GoDistrict('${floodBack[0]}')">Назад</div>
                    </div>
                    <div class="arrow-right" style="color:#88ccee;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                }
                // === АКТ 3, ЗАМОК ПОСЛЕ БЕГСТВА МАРМАСА (12.10): двор замка →
                // засада Елены+Фортаса → церковь (записка) → леса → бой. ===
                if (ch3District === 'castle' && window.act3MarmasRunDone && !window.act3FinaleDone) {
                if (!window.act3ElenaAmbushDone) {
                html += `
                <div class="action-card" style="border-color: #d8b4fe; box-shadow: inset 0 0 20px rgba(216,180,254,0.25);">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_castle_gate.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#d8b4fe; font-weight:bold;">Ворота замка</div>
                        <div class="card-subtitle" style="color:#fff;">Мармас ушёл внутрь. Стража держит вход</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#d8b4fe;" onclick="if(typeof window.startAct3ElenaAmbush === 'function') window.startAct3ElenaAmbush()">Войти в замок</div>
                    </div>
                    <div class="arrow-right" style="color:#d8b4fe;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                } else {
                html += `
                <div class="action-card" style="border-color: #e8e0d0; box-shadow: inset 0 0 20px rgba(232,224,208,0.2);">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_church.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#e8e0d0; font-weight:bold;">Церковь Гвендины</div>
                        <div class="card-subtitle" style="color:#fff;">${window.act3GaldikNoteRead ? 'Записка прочитана. Лестница на леса наверху' : 'Елена оставила вас здесь. На алтаре — что-то лежит'}</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#e8e0d0;" onclick="if(typeof window.act3ChurchEnter === 'function') window.act3ChurchEnter()">Войти</div>
                    </div>
                    <div class="arrow-right" style="color:#e8e0d0;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                }
                break;
                }
                break;
                }
                // === АКТ 3, ЗВОНОК ЛИНЫ: в ветке неразгадавшего (ночное
                // увольнение) звонок — единственный вход в тренировки.
                // Держим карточку, пока тренировка не завершена: F5 терял
                // setTimeout-звонок, и обучение свету пропадало навсегда. ===
                if (window.act2FinaleDone && !window.act3FinaleDone && !window.act3RiddleEntry &&
                    !window.act3FailedEntry && window.linaCallPending && !window.linaTrained) {
                html += `
                <div class="action-card" style="border-color: #c96a6a; box-shadow: inset 0 0 24px rgba(201,106,106,0.25);">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_crystal.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#e59a9a; font-weight:bold;">Кристалл Лины</div>
                        <div class="card-subtitle" style="color:#fff;">Хрусталь зовёт: Лина ждёт на окраинах</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #5c2b2b, #2b1515); border-color:#c96a6a;" onclick="if(typeof window.linaCrystalCall === 'function') window.linaCrystalCall()">Ответить</div>
                    </div>
                    <div class="arrow-right" style="color:#c96a6a;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                }
                // === АКТ 3, ПОГОНЯ (09.10): карточка видна во всех районах —
                // после занавеса акта 2 путь к Галдику главнее обычных дел. ===
                if (window.act2FinaleDone && !window.act3FinaleDone && !window.act3RiddleEntry) {
                html += `
                <div class="action-card" style="border-color: #7ab8ff; box-shadow: inset 0 0 24px rgba(122,184,255,0.25);">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_ruins_rain.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#a8d4ff; font-weight:bold;">Развалины храма</div>
                        <div class="card-subtitle" style="color:#fff;">Маска и человек ждут там, где всё началось. В ливне.</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #1a2b4a, #0a1426); border-color:#7ab8ff;" onclick="if(typeof window.startAct3Gauntlet === 'function') window.startAct3Gauntlet()">Подняться на крышу</div>
                    </div>
                    <div class="arrow-right" style="color:#a8d4ff;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                }
                // === Богатый квартал: три дома — Дом Алисии, Дом барона, Лавка Люциана ===
                if (ch3District === 'castle') {
                // === АКТ 3, ВЕТКА РАЗГАДКИ (11.10): игрок на свалке/балконе замка. ===
                if (window.act2FinaleDone && window.act3RiddleEntry && !window.act3FinaleDone) {
                let dumpSt = window.act3DumpStage || 'dump';
                html += `
                <div class="action-card" style="border-color: #7ab8ff; box-shadow: inset 0 0 24px rgba(122,184,255,0.25);">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="${dumpSt === 'balcony' ? 'icons/card_moon.png' : 'icons/card_wood.png'}" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#a8d4ff; font-weight:bold;">${dumpSt === 'balcony' ? 'Задний балкон замка' : (dumpSt === 'yard' ? 'Задний двор' : 'Свалка замка')}</div>
                        <div class="card-subtitle" style="color:#fff;">${dumpSt === 'balcony' ? 'Свет поднимается из недостроенного собора' : (dumpSt === 'yard' ? 'Лестница ведёт наверх, к балкону' : 'Выберитесь из мусора и поднимитесь')}</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #1a2b4a, #0a1426); border-color:#7ab8ff;" onclick="${dumpSt === 'balcony' ? 'if(typeof window.act3GoCity === \'function\') window.act3GoCity()' : (dumpSt === 'dump') ? 'if(typeof window.act3DumpLook === \'function\') window.act3DumpLook()' : 'if(typeof window.act3DumpClimb === \'function\') window.act3DumpClimb()'}">${dumpSt === 'balcony' ? 'Спуститься в город' : (dumpSt === 'dump') ? 'Осмотреться' : 'Подняться'}</div>
                    </div>
                    <div class="arrow-right" style="color:#a8d4ff;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                if (dumpSt === 'balcony') html += `
                <div class="action-card" style="border-color: #ffeaa0; box-shadow: inset 0 0 20px rgba(255,234,160,0.3);">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_light_sun.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#ffeaa0; font-weight:bold;">Свет над городом</div>
                        <div class="card-subtitle" style="color:#fff;">Галдик кастует — город горит</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#ffeaa0;" onclick="if(typeof window.act3BalconyLook === 'function') window.act3BalconyLook()">Посмотреть</div>
                    </div>
                    <div class="arrow-right" style="color:#ffeaa0;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                break;
                }
                // === АКТ 2: замок Вистерионов — стройка у основания и четыре
                // яруса внутри (канон 05.10), сверху вниз: заготовки церкви
                // (Галдик; посетить нельзя), покои Вистерионов, гостевые покои,
                // спальня рабочих. Внутрь пускает путь архитектора или каменщик
                // после представления десятнику. ===
                let castleInside = ((window.act2ArchitectAgreed && window.archExamDone) || (window.act2MasonEnrolled && window.castleForemanMet)) && !window.castleTierHubActive;
                let archInCastle = window.act2ArchitectAgreed && window.archExamDone;
                if (castleInside && !window.castleExpelled) {
                // Таймер тайны замка (канон 05.10): 15 дней на разгадку.
                // БАГ (аудит 20.10): считалось как castleRiddleDeadline - ch3DayCount,
                // но реальное изгнание наступает при castleArcDay() >= 16
                // (story_act2.js), а castleArcDay = ch3DayCount - deadline + 13 →
                // счётчик показывал «12 дней» вместо 15 и писал «Срок истёк» за
                // 3 дня до реального изгнания. Считаем по той же формуле, что и
                // изгнание (и журнал).
                let castleDaysLeft = (window.castleRiddleDeadline > 0)
                    ? Math.max(0, 16 - (typeof window.castleArcDay === 'function' ? window.castleArcDay() : 1))
                    : -1;
                if (castleDaysLeft >= 0) {
                html += `
                <div class="action-card" style="border-color: #a88fd4;">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_hourglass.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#c9b3ee; font-weight:bold;">Тайна замка</div>
                        <div class="card-subtitle" style="color:#fff;">${castleDaysLeft > 0 ? 'Замок хранит загадку — и время против вас' : 'Срок истёк. Что-то в замке осталось неразгаданным'} · ${window.castleSuspicion || 0}/3 · ${window.castleTruthCount ? window.castleTruthCount() : 0}/7</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #241a38, #100a20); border-color:#a88fd4; cursor: default;">${castleDaysLeft > 0 ? 'Осталось дней: ' + castleDaysLeft : 'Срок истёк'}</div>
                    </div>
                    <div class="arrow-right" style="color:#a88fd4;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                }
                // === Лина в замке: тренировки (сопротивление свету 50%) ===
                // Карточка нужна, чтобы вернуться к урокам после закрытия
                // хаба Лины: единственная точка входа openLinaTrainingHub в
                // ветке «замок» — сцена прихода Лины (story_act2.js).
                if (window.castleLinaArrived && !window.linaTrained) {
                html += `
                <div class="action-card" style="border-color: #c96a6a; box-shadow: inset 0 0 20px rgba(201,106,106,0.2);">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;">
                        <img src="icons/sect_lina.png" class="icon-no-frame" alt="">
                        
                    </div>
                    <div class="card-info">
                        <div class="card-title" style="color:#e59a9a; font-weight:bold;">Тренировки Лины</div>
                        <div class="card-subtitle" style="color:#fff;">${window.linaLesson >= 3 ? 'Разбирайся с последним уроком' : 'Урок ' + ((window.linaLesson || 0) + 1) + ' из 3 — сопротивление свету'}</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#c96a6a;" onclick="if(typeof window.openLinaTrainingHub === 'function') window.openLinaTrainingHub('castle');">К тренировкам</div>
                    </div>
                    <div class="arrow-right" style="color:#c96a6a;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                }
                html += `
                <div class="action-card" style="border-color: #9c8f7a;">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_church.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#c9bfae; font-weight:bold;">Заготовки церкви</div>
                        <div class="card-subtitle" style="color:#fff;">${archInCastle ? 'Ваш объект · наверху живёт брат Галдик' : 'Верхний ярус · наверху поселился брат Галдик'}</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#9c8f7a;" onclick="if(typeof window.startCastleChurchTier === 'function') window.startCastleChurchTier()">Подняться</div>
                    </div>
                    <div class="arrow-right" style="color:#9c8f7a;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                html += `
                <div class="action-card" style="border-color: #b39ddb;">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_family_crest.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#d8b4fe; font-weight:bold;">Покои семьи Вистерион</div>
                        <div class="card-subtitle" style="color:#fff;">Елена, Фортас и старый Нокс</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#b39ddb;" onclick="if(typeof window.startVisterionChambers === 'function') window.startVisterionChambers()">Войти</div>
                    </div>
                    <div class="arrow-right" style="color:#d8b4fe;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                html += `
                <div class="action-card" style="border-color: #ffd9a0;">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_bed.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#ffd9a0; font-weight:bold;">Гостевые покои</div>
                        <div class="card-subtitle" style="color:#fff;">${window.act2ArchitectAgreed ? 'Кастория и Густав Ральс · ваша комната' : 'Кастория и Густав Ральс'}</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#ffd9a0;" onclick="if(typeof window.startGuestChambers === 'function') window.startGuestChambers()">Войти</div>
                    </div>
                    <div class="arrow-right" style="color:#ffd9a0;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                html += `
                <div class="action-card" style="border-color: #b0b0b0;">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_bricks.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#c9c9c9; font-weight:bold;">Спальня рабочих</div>
                        <div class="card-subtitle" style="color:#fff;">${(!window.act2ArchitectAgreed && window.act2MasonEnrolled) ? 'Ваша койка среди работников' : 'Койки, пропахшие известью'}</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#b0b0b0;" onclick="if(typeof window.startWorkersDorm === 'function') window.startWorkersDorm()">Войти</div>
                    </div>
                    <div class="arrow-right" style="color:#c9c9c9;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                }
                if (!window.castleExpelled && !window.castleTierHubActive) html += `
                <div class="action-card" style="border-color: #d4954a;">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_hammer.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#e8b46a; font-weight:bold;">Работы у основания</div>
                        <div class="card-subtitle" style="color:#fff;">${archInCastle ? 'Леса, раствор и десятник, который теперь докладывает вам' : (window.castleForemanMet ? 'Леса, раствор и десятник, который на вас не смотрит' : 'Спросите десятника — вы от Блэксвита')}</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#d4954a;" onclick="if(typeof window.startCastleWorks === 'function') window.startCastleWorks()">${archInCastle ? ((typeof window.ch3TimeIndex === 'function' && window.ch3TimeIndex() === 0) ? 'Обмер и план дня' : 'Обмер — с утра') : (window.castleForemanMet ? ((typeof window.ch3TimeIndex === 'function' && window.ch3TimeIndex() === 0) ? 'Взяться за задачу' : 'Задача — с утра') : 'Подойти')}</div>
                    </div>
                    <div class="arrow-right" style="color:#d4954a;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                if (window.castleExpelled && !window.castleTierHubActive) html += `
                <div class="action-card" style="border-color: #cc6666;">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_expelled.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#ff9999; font-weight:bold;">Изгнан со стройки</div>
                        <div class="card-subtitle" style="color:#fff;">Контракт расторгнут — двери Вистерионов закрылись за вашей спиной</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #3a1a1a, #1a0a0a); border-color:#cc6666; cursor: default;">Вам здесь больше не рады</div>
                    </div>
                    <div class="arrow-right" style="color:#ff9999;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                if (!window.castleTierHubActive) html += `
                <div class="action-card" style="border-color: #8b6914;">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_door.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#ffd700; font-weight:bold;">Богатый район</div>
                        <div class="card-subtitle" style="color:#fff;">Вернуться в город</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #aa8800, #554400); border-color:#ffd700;" onclick="if(typeof window.ch3GoDistrict === 'function') window.ch3GoDistrict('rich')">В путь</div>
                    </div>
                    <div class="arrow-right" style="color:#ffd700;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                if (window.castleTierHubActive) {
                // === ХАБ ЯРУСА ЗАМКА (06.10): карточки вместо диалогового меню ===
                let tier = window.castleTierHubActive;
                let nightNow = (typeof window.ch3TimeIndex === 'function') ? window.ch3TimeIndex() === 3 : false;
                let arcNow = (typeof window.castleArcDay === 'function') ? window.castleArcDay() : 1;
                let bits = window.castleTruthBits || 0;
                let tCards = [];
                if (tier === 'dorm') {
                    tCards.push(['', 'icons/sect_lewis.png', 'Работники', nightNow ? 'Храп на всю спальню' : 'Тени за печкой и разговоры шёпотом', 'startDormWorkers', nightNow ? 'Послушать' : 'Поговорить', '#b0b0b0']);
                    if (window.act2MasonEnrolled && !window.act2ArchitectAgreed) tCards.push(['', '', 'Ваша койка', nightNow ? 'Уснуть до утра — новый день' : 'Казённое одеяло, лучшая из масок', 'startMasonBunk', nightNow ? 'Лечь спать' : 'Посмотреть', '#b0b0b0']);
                    if (window.act2MasonEnrolled && !window.act2ArchitectAgreed && nightNow && !window.castleLinaArrived && arcNow >= 5 && !(bits & 16) && (window.castleSpiritStage || 0) < 2 && arcNow >= (window.castleSpiritCooldown || 0)) tCards.push(['', '', 'Не спится — в спальне холод', 'Иней ползёт по окну. Кольцо на пальце — ледяное', 'startCastleSpiritNight', 'Проследить за холодом', '#9d8fd4']);
                    if (window.act2MasonEnrolled && !window.act2ArchitectAgreed && nightNow && arcNow >= 6 && !window.castleWindowShimmer && !(bits & 32)) tCards.push(['', '', 'Вгляделся в окно', 'Над церковью что-то не так — или это усталость?', 'startCastleWindowNight', 'Присмотреться', '#9d8fd4']);
                    if (arcNow >= 2 && !window.castleWorkerThingsSearched && !(bits & 8)) tCards.push(['', '', 'Вещицы пропавшего работника', 'Рубаха, пояс, гребень — и что-то ещё под стелькой', 'startCastleWorkerThings', 'Осмотреть', '#b0b0b0']);
                    if (nightNow && arcNow >= 7 && window.castleWorkerThingsSearched && !(bits & 8)) tCards.push(['', '', 'Недостроенное крыло', 'Дверь вскроется крюком работника — туда, где «не просят»', 'startCastleInfiltration', 'Проникнуть', '#ff9c6b']);
                    if (window.act2MasonEnrolled && !window.act2ArchitectAgreed && nightNow && arcNow >= 8 && (bits & 32) && !(bits & 64)) tCards.push(['', '', 'Заготовки церкви', 'Холод, который что-то скрывает — и он, наверху', 'startCastleThreshold', 'Подкрасться', '#9c8f7a']);
                    if (window.act2MasonEnrolled && !window.act2ArchitectAgreed) tCards.push(['', '', 'Подняться на следующий этаж', 'Пролёты, ведущие наверх', 'startDormStairs', 'Подняться', '#b0b0b0']);
                    if (window.act2MasonEnrolled && !window.act2ArchitectAgreed && arcNow >= 3 && !window.castleListsTried) tCards.push(['', '', 'Списки десятника', 'Стол в углу · Горм ушёл к печке', 'castleListsTry', 'Выписать', '#8b6914']);
                    if (window.act2MasonEnrolled && !window.act2ArchitectAgreed && nightNow && !window.castleNightYardDone) tCards.push(['', '', 'Ночной двор', 'Фонарь у задней лестницы — и силуэты наверху', 'masonNightYard', 'Выйти', '#8b6914']);
                    tCards.push(['', '', 'Выйти во двор замка', '', 'closeTierHub', 'Выйти', '#8b6914']);
                } else if (tier === 'vist') {
                    tCards.push(['', 'icons/elena_visterion.png', 'Елена Вистерион', 'Тётя Алисии · «Стройка — молитва в камне»', "tierGuard('elena')", 'Поговорить', '#d8b4fe']);
                    tCards.push(['', 'icons/fortas_visterion.png', 'Фортас Вистерион', 'Дядя Алисии · проверяет брёвна и людей на гниль', "tierGuard('fortas')", 'Поговорить', '#a89060']);
                    tCards.push(['', 'icons/nox_visterion.png', 'Нокс Вистерион', 'Патриарх рода · у окна, спиной к свету', "tierGuard('nox')", 'Подойти', '#9c8f7a']);
                    if (window.act2ArchitectAgreed && window.archExamDone && !window.archPlanVisitDone) tCards.push(['', '', 'План работ для Елены', 'Зодчего ждут там, где работника подслушивают', 'startArchPlanVisit', 'Подать план', '#d8b4fe']);
                    tCards.push(['', '', 'Выйти из покоев', '', 'closeTierHub', 'Выйти', '#8b6914']);
                } else if (tier === 'guest') {
                    tCards.push(['', 'icons/casstoria.jpg', 'Кастория Ральс', 'Луч света среди недостроенных стен', "tierGuard('castoria')", 'Поговорить', '#ffd9a0']);
                    // Шпионская игра Кастории (правка 18.10): раньше карточка
                    // была только у архитектора — каменщик, пропустивший её в
                    // день 4 (ветка подслушивания), навсегда терял ключ от
                    // комнаты Густава, дневник, сказку и разговор об аномалии.
                    if (arcNow >= 4 && !nightNow && !window.castleCastoriaKeyGiven && !window.castleExpelled) tCards.push(['', '', 'Кастория зовёт в разведчики', 'Соседка с подоконника зовёт играть — папа всё записывает', 'startDay4Castoria', 'Сыграть', '#ffd9a0']);
                    tCards.push(['', 'icons/gustav_rals.png', 'Густав Ральс', 'Делец с Юга · договор важнее людей', "tierGuard('gustav')", 'Поговорить', '#c0a030']);
                    if (window.castleWindowShimmer && (bits & 4) && !(bits & 32)) tCards.push(['', '', 'Спросить Касторию о странностях', 'Осторожно — «слышали ли звуки?» (прямо — риск)', "tierGuard('shimmer')", 'Расспросить', '#9d8fd4']);
                    if (window.castleCastoriaKeyGiven) tCards.push(['', '', 'Комната Густава', 'Ключ от дочери · дневник и книжка сказок', 'startGustavRoom', 'Войти', '#c0a030']);
                    if (window.castleDiaryRead && !window.castleFairyTaleDone) tCards.push(['', '', 'Почитать Кастории', 'Сказка на выбор — и на память', "tierGuard('read')", 'Почитать', '#ffd9a0']);
                    if (window.act2ArchitectAgreed) tCards.push(['', '', 'Ваши покои', 'Стол с чертежами Люциана и окно на леса', 'startArchitectRoom', 'Заглянуть', '#ffd9a0']);
                    tCards.push(['', '', 'Выйти в коридор', '', 'closeTierHub', 'Выйти', '#8b6914']);
                } else if (tier === 'lina') {
                    let lessonsDone = window.linaLesson || 0;
                    let locL = window.linaTrainingLoc || 'castle';
                    if (lessonsDone < 3) {
                        let nm = lessonsDone === 0 ? 'Шепот света' : lessonsDone === 1 ? 'Осколок серафимы' : 'Доспех света';
                        tCards.push(['', 'icons/sect_lina.png', 'Урок ' + (lessonsDone + 1) + ': ' + nm, locL === 'castle' ? 'Лина чертит круг мелом и толчёным стеклом' : 'Круг на полу хижины — мел, соль, стекло', 'linaStartLesson', 'Начать урок', '#c96a6a']);
                    } else if (!window.linaTrained) {
                        tCards.push(['', 'icons/sect_lina.png', 'Заключительный урок Лины', 'Ты выстоял три света — теперь разговор о главном', 'linaTrainingComplete', 'Подойти', '#c96a6a']);
                    } else {
                        tCards.push(['', 'icons/potion_lightward.webp', 'Снадобье светлой стражи', '+25% сопротивления свету на бой · 90 золота', 'linaBuyLightward', 'Купить', '#c96a6a']);
                        tCards.push(['', 'icons/lucian.png', 'Совет о Люциане', 'Догадался, как вшить световую стражу в посох', 'showLinaLucianHint', 'Расспросить', '#9fd8ff']);
                    }
                    tCards.push(['', '', 'Выйти', locL === 'castle' ? 'Угол у спальни рабочих' : 'Развалины на окраинах', 'closeTierHub', 'Выйти', '#8b6914']);
                }
                tCards.forEach(c => {
                    html += `
                    <div class="action-card" style="border-color: ${c[6]};">
                        <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;">
                            ${c[1] ? `<img src="${c[1]}" class="icon-no-frame" alt="">` : `<img src="icons/card_scroll.png" class="icon-no-frame" alt="">`}
                        </div>
                        <div class="card-info">
                            <div class="card-title" style="color:${c[6]}; font-weight:bold;">${c[2]}</div>
                            <div class="card-subtitle" style="color:#fff;">${c[3]}</div>
                            <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:${c[6]};" onclick="if(typeof window.${c[4]} === 'function') window.${c[4]}()">${c[5]}</div>
                        </div>
                        <div class="arrow-right" style="color:${c[6]};"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                    </div>`;
                });
                }
                } else if (ch3District === 'rich') {
                // === АКТ 2, НОЧЬ ПОСЛЕ БАЛА: город заперт до утра (story_act2.js) ===
                if (window.act2NightLock || (window.ballAct1Done && !window.act2MorningDone && !window.castleExpelled)) {
                html += `
                <div class="action-card" style="border-color: #b366ff; box-shadow: inset 0 0 24px rgba(179,102,255,0.25);">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_night_moon.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#cfb3ff; font-weight:bold;">Ночь после бала</div>
                        <div class="card-subtitle" style="color:#fff;">Улицы пусты, дома заперты. Свечные ножи помнят лица.</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b1a4a, #140a26); border-color:#b366ff;" onclick="if(typeof window.act2SkipToMorning === 'function') window.act2SkipToMorning()">Переждать до утра</div>
                    </div>
                    <div class="arrow-right" style="color:#cfb3ff;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                }
                // === Дом Алисии (особняк рода Ирисмундов, до возвращения графа) ===
                let manorEntryFn = window.manorIntroDone ? 'window.openManorHub()' : 'window.startManorMeeting()';
                let manorBtn = window.manorIntroDone ? 'Войти' : 'Постучать';
                html += `
                <div class="action-card" style="border-color: #e8c07a; box-shadow: inset 0 0 20px rgba(232,192,122,0.2);">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;">
                        <img src="icons/icon_manor.webp" class="icon-no-frame" alt="">
                        
                    </div>
                    <div class="card-info">
                        <div class="card-title" style="color:#e8c07a; font-weight:bold;">Дом Алисии</div>
                        <div class="card-subtitle" style="color:#fff;">Особняк рода Ирисмундов</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#e8c07a;" onclick="${manorEntryFn}">${manorBtn}</div>
                    </div>
                    <div class="arrow-right" style="color:#e8c07a;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                // === АКТ 2: дорога к замку Вистерионов (отдельная локация; после
                // предупреждения Алисии; архитектору — тоже, канон 05.10) ===
                if ((window.act2MasonEnrolled || window.act2ArchitectAgreed) && window.act2AliciaWarned) {
                html += `
                <div class="action-card" style="border-color: #d4954a; box-shadow: inset 0 0 20px rgba(212,149,74,0.2);">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_castle_yard.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#e8b46a; font-weight:bold;">Дорога к замку</div>
                        <div class="card-subtitle" style="color:#fff;">Недостроенная громада Вистерионов возвышается за кварталом</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#d4954a;" onclick="if(typeof window.ch3GoDistrict === 'function') window.ch3GoDistrict('castle')">В путь</div>
                    </div>
                    <div class="arrow-right" style="color:#d4954a;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                }
                // === ВЕТКА АРХИТЕКТОРА (06.10): уроки, экзамен, Эвглен ===
                if (window.act2ArchitectAgreed && !window.archExamDone && !window.archExamFailed) {
                let archSub = !window.archBooksGiven ? 'Барон и Люциан ждут вас: разговор о вашей новой роли' : ((window.archExamAttempts || 0) > 0 ? 'Экзамен не сдан · попыток осталось: ' + (3 - (window.archExamAttempts || 0)) : 'Изучите учебники — и на экзамен к барону');
                html += `
                <div class="action-card" style="border-color: #d4af37; box-shadow: inset 0 0 20px rgba(212,175,55,0.25);">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_blueprint.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#ffd700; font-weight:bold;">Уроки архитектора</div>
                        <div class="card-subtitle" style="color:#fff;">${archSub}</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#d4af37;" onclick="if(typeof window.startArchLessons === 'function') window.startArchLessons()">Подойти</div>
                    </div>
                    <div class="arrow-right" style="color:#d4af37;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                }
                // === Дом барона: комендант Ирисмунда (ворота / солдат для Люциана) ===
                html += `
                <div class="action-card" style="border-color: #8fa3c8;">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;">
                        <img src="icons/baron_steizer.png" class="icon-no-frame" alt="">
                        
                    </div>
                    <div class="card-info">
                        <div class="card-title" style="color:#8fa3c8; font-weight:bold;">Дом барона</div>
                        <div class="card-subtitle" style="color:#fff;">${window.ballPhase === 'eve' ? 'Дом барона суетится: маски, вино, слуги' : ((window.drunkInsultDone && !window.gateOpen) ? (window.baronGateQuestActive ? 'Ждёт, когда тварь у стены падёт' : 'Штейзер · не жалует вас') : 'Комендант Ирисмунда · Барон Штейзер')}</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#8fa3c8;" onclick="window.ch3EveClick('ch3BaronClick','Дом барона на ногах: слуги носят маски и вино')">${(window.drunkInsultDone && !window.gateOpen && window.baronGateQuestActive) ? 'Отчитаться' : 'Попросить слова'}</div>
                    </div>
                    <div class="arrow-right" style="color:#8fa3c8;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                // === Лавка Люциана (горожанин, спит ночью; ночью с Иллюминатосом — на улице) ===
                let lucianAwake = (typeof window.ch3IsCityAwake === 'function') ? window.ch3IsCityAwake() : true;
                let lucianNightStreet = !lucianAwake && window.lucianIllumAgreed && !window.lucianIllumOutcome;
                let lucianSub = window.ballPhase === 'eve' ? 'Лавка заперта: «Готовимся к балу!»' : (lucianNightStreet ? 'Ждёт с Иллюминатосом в руках' : (!lucianAwake ? 'Заперта до утра — маг спит' : (window.lucianIllumOutcome === 'fled' ? 'Обижен — но лавку не бросает' : (window.lucianQuestDone ? '«Редкости. Честно. Почти» · Третий Порядок ваш' : (window.lucianIllumOutcome ? 'Держит для вас посох' : (window.lucianTestDone ? 'Первый этап позади · Люциан что-то задумал' : (window.lucianIntroDone ? 'Зачарованные посохи · Люциан' : 'Скучающий столичный маг')))))));
                html += `
                <div class="action-card" style="border-color: #9fd8ff;">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;">
                        <img src="icons/lucian.png" class="icon-no-frame" alt="">
                        
                    </div>
                    <div class="card-info">
                        <div class="card-title" style="color:#9fd8ff; font-weight:bold;">${lucianNightStreet ? 'Люциан · Ночная улица' : 'Лавка Люциана'}</div>
                            <div class="card-subtitle" style="color:#fff;">${lucianSub}</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#9fd8ff;" onclick="window.ch3EveClick('ch3LucianClick','Лавка Люциана заперта: «Готовимся к балу!»')">${lucianNightStreet ? 'Начать испытание' : (lucianAwake ? (window.lucianIntroDone ? 'Заглянуть' : 'Поговорить') : 'Не будить')}</div>
                    </div>
                    <div class="arrow-right" style="color:#9fd8ff;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                } else if (ch3District === 'lower') {
                // === АКТ 2: Контора Мессира Блэксвита — путь каменщика ===
                if (window.act2MorningDone) {
                html += `
                <div class="action-card" style="border-color: #d4954a;">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;">
                        <img src="icons/blacksuit.png" class="icon-no-frame" alt="">
                        
                    </div>
                    <div class="card-info">
                        <div class="card-title" style="color:#e8b46a; font-weight:bold;">Контора Мессира Блэксвита</div>
                        <div class="card-subtitle" style="color:#fff;">${window.act2MasonEnrolled ? 'Вы в списках каменщиков · стройка ждёт с утра' : 'Подрядчик: рабочая сила для недостроенного замка'}</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#d4954a;" onclick="if(typeof window.startBlacksuitOffice === 'function') window.startBlacksuitOffice()">${window.act2MasonEnrolled ? 'Заглянуть' : 'Зайти'}</div>
                    </div>
                    <div class="arrow-right" style="color:#d4954a;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                }
                // === НИЖНИЙ ИРИСМУНД (квест «Тень над графом»): мастерская Лориана,
                // богадельня, спуск в цистерны. Расписание: Лориан — утром, вечером
                // и ночью (днём спит); богадельня — утром и днём; цистерны — ночью. ===
                let lorianAwake = window.ch3TimeOfDay !== 'day';
                let ccStage = window.countCureStage || '';
                let lorianSub = window.ballPhase === 'eve' ? 'Мастерская заперта: заказы к балу' : (!lorianAwake ? 'Мастерская заперта — Лориан отсыпается днём'
                    : (window.countRisen ? 'Доволен собой — лекарство сработало'
                    : (window.lorianStance === 'threatened' ? 'Злорадствует и не спорит — вы его дожали'
                    : (window.lorianStance === 'convinced' ? 'Впервые смотрит на вас без усмешки'
                    : (ccStage === 'phial' ? 'Диагноз поставлен — теперь дожмите его'
                    : (ccStage === 'lorianMet' ? 'Ученик алхимика · ненавидит графа' : 'Мастерская ядовитой химии'))))));
                html += `
                <div class="action-card" style="border-color: #00ff88; box-shadow: inset 0 0 20px rgba(0,255,136,0.18);">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;">
                        <img src="icons/lorian.png" class="icon-no-frame" alt="">
                        
                    </div>
                    <div class="card-info">
                        <div class="card-title" style="color:#00ff88; font-weight:bold;">Мастерская Лориана</div>
                        <div class="card-subtitle" style="color:#fff;">${lorianSub}</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#00ff88;" onclick="window.ch3EveClick('ch3LorianClick','Мастерская заперта: Лориан готовит заказы к балу')">${lorianAwake ? (ccStage === 'lorianMet' || ccStage === 'phial' || window.lorianStance ? 'Переговорить' : 'Постучать') : 'Не тревожить'}</div>
                    </div>
                    <div class="arrow-right" style="color:#00ff88;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                let almAwake = window.ch3TimeOfDay === 'morning' || window.ch3TimeOfDay === 'day';
                html += `
                <div class="action-card" style="border-color: #b0a080;">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_almshouse.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#d4c8a8; font-weight:bold;">Богадельня</div>
                        <div class="card-subtitle" style="color:#fff;">${window.ballPhase === 'eve' ? 'Закрыто — и старухи где-то на балу' : (!almAwake ? 'Закрыта — умирающих пускают лишь засветло' : (window.almshouseHeard ? 'Правду о городе вы уже слышали' : 'Нищие и умирающие Нижнего города'))}</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#b0a080;" onclick="window.ch3EveClick('ch3AlmshouseClick','Богадельня закрыта: и старухи где-то на балу')">${almAwake ? 'Зайти' : 'Не тревожить'}</div>
                    </div>
                    <div class="arrow-right" style="color:#d4c8a8;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                // === МАСТЕРСКАЯ КОВЕАНТА (квест Лины «Свечные ножи» +
                // самостоятельная личность Нижнего города) ===
                let kovSub = window.ballPhase === 'eve' ? 'Лавка заперта — хозяин в зале' : (!window.koveantIntroDone ? '«Ключи. Замки. Прочее»'
                    : (window.koveantJointAgreed ? 'Ждёт ночи у архива Ирисмундов'
                    : (window.koveantKeyBought ? 'Ключ к архиву — у вас' : 'Непревзойдённый мастер ключей')));
                html += `
                <div class="action-card" style="border-color: #e0c878;">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;">
                        <img src="icons/koveant.png" class="icon-no-frame" alt="">
                        
                    </div>
                    <div class="card-info">
                        <div class="card-title" style="color:#e0c878; font-weight:bold;">Мастерская Ковеанта</div>
                        <div class="card-subtitle" style="color:#fff;">${kovSub}</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#e0c878;" onclick="window.ch3EveClick('ch3KoveantClick','Лавка Ковеанта заперта: хозяин в зале')">${!window.koveantIntroDone ? 'Заглянуть' : 'Поговорить'}</div>
                    </div>
                    <div class="arrow-right" style="color:#e0c878;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                // === МАСТЕРСКАЯ СПЕНСЕРА (квест Дурриана «Броня для изгоя»,
                // story_durrian_armor.js): оружейник Нижнего города ===
                let spSub = window.ballPhase === 'eve' ? 'Лавка заперта: все на балу' : (window.durrianStage === 'done' ? 'Лавка закрыта. Хозяин исчез'
                    : (window.durrianStage === 'truth' ? 'Оружейник · сегодня он ждёт вас'
                    : (window.durrianStage === 'active' ? 'Оружейник · не жалует чужаков' : 'Оружейник: броня, латание, продажа')));
                html += `
                <div class="action-card" style="border-color: #b0a080;">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;">
                        <img src="icons/spencer.png" class="icon-no-frame" alt="">
                        
                    </div>
                    <div class="card-info">
                        <div class="card-title" style="color:#d4c8a8; font-weight:bold;">Мастерская Спенсера</div>
                        <div class="card-subtitle" style="color:#fff;">${spSub}</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#b0a080;" onclick="window.ch3EveClick('ch3SpencerClick','Мастерская Спенсера заперта: все на балу')">${window.durrianStage === 'done' ? 'Заглянуть' : 'Войти'}</div>
                    </div>
                    <div class="arrow-right" style="color:#b0a080;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                html += `
                <div class="action-card" style="border-color: #4a7a8c;">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_cistern.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#88ccee; font-weight:bold;">Спуск в цистерны</div>
                        <div class="card-subtitle" style="color:#fff;">${window.gloukKilled ? (window.ch3TimeOfDay !== 'night' ? 'Цистерны пусты · вход закрыт до темноты' : 'Цистерны пусты — тварь мертва') : ((window.countCureStage === 'lorianAgreed' || window.countCureStage === 'duskcap' || window.countCureStage === 'cureBrewed' || window.countRisen) ? (window.ch3TimeOfDay !== 'night' ? 'Глоук активен в темноте — спускайтесь ночью' : 'Сырые туннели под городом · там завёлся глоук') : (window.ch3TimeOfDay !== 'night' ? 'Сырые туннели под городом · в воде что-то живёт' : 'Сырые туннели под городом · заперты до темноты'))}</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#88ccee;" onclick="if(typeof window.ch3CisternsClick === 'function') window.ch3CisternsClick()">${window.ch3TimeOfDay !== 'night' ? 'Не сейчас' : 'Спуститься'}</div>
                    </div>
                    <div class="arrow-right" style="color:#88ccee;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                } else {
                // === СУДЬБА БАРТО («Отчаяние слабоверящего», story_barto_despair.js):
                // Лина ждёт СНАРУЖИ дома — предупреждение после снадобья или
                // раскрытие гибели Барто от Кассиана Грея после бала. ===
                // Раскрытие гибели Барто — только ПОСЛЕ бала (канон): гибель
                // случается в ночь бала, игроку её не показывают; до занавеса
                // карточки нет даже при выставленном флаге (dev-прыжки).
                let bartoCassShow = (window.bartoCassianPending === true) && (window.ballAct1Done === true || window.ballHeld === true);
                let bartoWarnPending = !window.bartoWarned && !window.bartoDead && window.bartoStage !== 'done' &&
                    (window.countCureStage === 'cureBrewed' || window.countRisen === true);
                if (bartoCassShow) {
                    html += `
                <div class="action-card" style="border-color: #6a2020; box-shadow: inset 0 0 20px rgba(106,32,32,0.35);">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_candle.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#cc6666; font-weight:bold;">Тишина у дома изгоев</div>
                        <div class="card-subtitle" style="color:#fff;">Что-то случилось. Лина стоит снаружи</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#cc6666;" onclick="if(typeof window.showBartoCassianScene === 'function') window.showBartoCassianScene()">Подойти</div>
                    </div>
                    <div class="arrow-right" style="color:#cc6666;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                } else if (bartoWarnPending) {
                    html += `
                <div class="action-card" style="border-color: #c96a6a; box-shadow: inset 0 0 20px rgba(201,106,106,0.25);">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;">
                        <img src="icons/sect_lina.png" class="icon-no-frame" alt="">
                        
                    </div>
                    <div class="card-info">
                        <div class="card-title" style="color:#c96a6a; font-weight:bold;">Лина ждёт снаружи</div>
                        <div class="card-subtitle" style="color:#fff;">Она не заходит в дом — и выглядит напуганной</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#c96a6a;" onclick="if(typeof window.showBartoWarnScene === 'function') window.showBartoWarnScene()">Подойти</div>
                    </div>
                    <div class="arrow-right" style="color:#c96a6a;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                }
                // === Старый алхимик — вход в алхимию. Расписание окраин: днём отсыпается. ===
                let alchAwake = (typeof window.ch3IsOutskirtsAwake === 'function') ? window.ch3IsOutskirtsAwake() : true;
                let alchUnl = (typeof window.alchemyUnlocked !== 'undefined') ? window.alchemyUnlocked : false;
                let alchBusy = alchUnl && window.cookQuestStarted && !window.cookDelivered;
                let alchSub = window.ballPhase === 'eve' ? 'Хижина заперта: старик варит что-то к балу' : (!alchAwake ? 'Мастерская заперта — старик отсыпается' : (!alchUnl ? 'Варево за стенами' : (alchBusy ? 'Каспар ждёт крепкого варева' : 'Открыть меню алхимии')));
                let alchBtn = !alchAwake ? 'Не тревожить' : (alchBusy ? 'Поговорить' : (alchUnl ? 'Меню алхимии' : 'Поговорить'));
                html += `
                <div class="action-card" style="border-color: #7fa650; box-shadow: inset 0 0 20px rgba(127,166,80,0.2);">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;">
                        <img src="icons/old_alchemist.png" class="icon-no-frame" alt="">
                        
                    </div>
                    <div class="card-info">
                        <div class="card-title" style="color:#7fa650; font-weight:bold;">Старый алхимик</div>
                        <div class="card-subtitle" style="color:#fff;">${alchSub}</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#7fa650;" onclick="window.ch3EveClick('ch3AlchemistClick','Хижина заперта: старик варит что-то к балу')">${alchBtn}</div>
                    </div>
                    <div class="arrow-right" style="color:#7fa650;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                // === СЕКТА «Лишённые света»: вход в развалины дома.
                // Интро-диалог играется один раз на сейв (sectIntroDone),
                // повторные заходы открывают хаб изгоев сразу. Днём сектанты спят.
                // 07.12: карточка видна, только когда игрок уже знает о секте
                // (записка на двери алхимика или сюжетный контакт) — иначе
                // «Лишённые света» висели на окраинах с первого дня как спойлер.
                const sectKnown = window.alchemistDoorSeen || window.sectIntroDone || window.sectHubActive ||
                    !!window.bartoStage || !!window.linaKnifeStage || window.bartoDead;
                if (sectKnown) {
                let sectSub = window.ballPhase === 'eve' ? 'Дверь заколочена. На двери записка' : (!alchAwake ? 'Отсыпаются после ночных дел' : 'Развалины дома');
                html += `
                    <div class="action-card" style="border-color: #8b6914; box-shadow: inset 0 0 20px rgba(212,175,55,0.25);">
                        <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;">
                            <img src="icons/sect_lewis.png" class="icon-no-frame" alt="">
                            
                        </div>
                        <div class="card-info">
                            <div class="card-title" style="color:#d4af37; font-weight:bold;">Лишённые света</div>
                            <div class="card-subtitle" style="color:#fff;">${sectSub}</div>
                            <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#8b6914;" onclick="window.ballPhase === 'eve' ? window.ch3SectNoteScene() : window.ch3EveClick('ch3SectEntry','Дверь заколочена. На двери записка')">${window.ballPhase === 'eve' ? 'Записка' : (alchAwake ? 'Войти' : 'Не тревожить')}</div>
                        </div>
                        <div class="arrow-right" style="color:#d4af37;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                    </div>`;
                }
                }
                // === Карточка спуска в Нижний Ирисмунд (богатый район и окраины).
                // Обычная дорога для допущенных (канон 02.10): изгнанному бароном
                // район закрыт до разрешения на пребывание в городе.
                // Чеклист 3.5 (16.10): из РАЙОНА ЗАМКА карточка не показывается —
                // иначе телепорт мимо проверок ch3GoDistrict (ветка castle). ===
                if (ch3District !== 'lower' && ch3District !== 'castle' && !window.castleTierHubActive) {
                    let lowerAllowed = (window.irismondGateResult === 'passed' || window.gateOpen === true);
                    if (!lowerAllowed) {
                    html += `
                <div class="action-card locked-card">
                    <div class="locked-overlay"><div class="locked-badge">Выгнанному не войти</div></div>
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_lower_city.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#88ccee; font-weight:bold;">Нижний Ирисмунд</div>
                        <div class="card-subtitle" style="color:#fff;">Приказ у ворот: выгнанному город не открыт<br><span style="color:#ff9c6b;">Нужен допуск на пребывание — дом Ирисмундов или дело барона</span></div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#555555;" onclick="if(typeof window.ch3GoDistrict === 'function') window.ch3GoDistrict('lower')">Подойти</div>
                    </div>
                    <div class="arrow-right"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                    } else {
                    let lowerCost = (ch3District === 'rich') ? 1 : 2;
                    html += `
                <div class="action-card" style="border-color: #88ccee; box-shadow: inset 0 0 20px rgba(136,204,238,0.15);">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_lower_city.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#88ccee; font-weight:bold;">Нижний Ирисмунд</div>
                        <div class="card-subtitle" style="color:#fff;">Бедный район: мастерская Лориана, богадельня, цистерны<br>Выйдете сейчас — прибудете ${window.ch3TravelHint ? window.ch3TravelHint() : 'вскоре'}</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #aa8800, #554400); border-color:#ffd700;" onclick="if(typeof window.ch3GoDistrict === 'function') window.ch3GoDistrict('lower')">В путь</div>
                    </div>
                    <div class="arrow-right" style="color:#ffd700;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                    }
                }
                // === Дороги между районами. Нижний Ирисмунд: наверх (1 эп.) и к
                // окраинам (2 эп.) — ch3GoDistrict. Верхний ⇄ окраины — прежняя
                // дорога со стражей (2 эп., зелье невидимости пока ворота закрыты). ===
                if (ch3District === 'lower') {
                html += `
                <div class="action-card" style="border-color: #8b6914;">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_path.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#d4af37; font-weight:bold;">Наверх, в богатый район</div>
                        <div class="card-subtitle" style="color:#fff;">Выйдете сейчас — прибудете ${window.ch3TravelHint ? window.ch3TravelHint() : 'вскоре'}</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #aa8800, #554400); border-color:#ffd700;" onclick="if(typeof window.ch3GoDistrict === 'function') window.ch3GoDistrict('rich')">В путь</div>
                    </div>
                    <div class="arrow-right" style="color:#ffd700;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                html += `
                <div class="action-card" style="border-color: #8b6914;">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_path.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#d4af37; font-weight:bold;">К окраинам, за стену</div>
                        <div class="card-subtitle" style="color:#fff;">Гнилые проломы в стене · выйдете сейчас — прибудете ${window.ch3TravelHint ? window.ch3TravelHint() : 'вскоре'}</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #aa8800, #554400); border-color:#ffd700;" onclick="if(typeof window.ch3GoDistrict === 'function') window.ch3GoDistrict('outskirts')">В путь</div>
                    </div>
                    <div class="arrow-right" style="color:#ffd700;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                } else if (ch3District !== 'castle') {
                // === Дорога между частями города: тратит 2 эпизода времени (story_time.js).
                // ВХОД в город — через зелье невидимости, пока ворота не улажены.
                // ВЫХОД перекрыт только в пьяной ветке (иначе квест Каспара soft-lock:
                // варево добывается за стенами). Челночный возврат — бесплатно.
                let gateEntryLocked = !window.gateOpen && !window.baronGateQuestActive && !window.gateSmuggled;
                let gateExitLocked = window.drunkInsultDone && !window.gateOpen && !window.baronGateQuestActive;
                let gateHasInvis = false;
                if (gateEntryLocked && ch3District !== 'rich') {
                    let pInvGate = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
                    pInvGate.consumables = pInvGate.consumables || {};
                    gateHasInvis = (pInvGate.consumables['potion_invisibility'] || 0) > 0;
                }
                let gateTitle, gateSub, gateBtn;
                if (ch3District === 'rich') {
                    gateTitle = gateExitLocked ? 'Ворота Ирисмунда' : 'Сойти на окраины';
                    gateSub = gateExitLocked ? 'Стража не выпускает: «Приказа о тебе не было»' : `Выйдете сейчас — прибудете ${window.ch3TravelHint ? window.ch3TravelHint() : 'вскоре'}`;
                    gateBtn = gateExitLocked ? 'Подойти к страже' : 'В путь';
                } else {
                    gateTitle = (gateEntryLocked && !gateHasInvis) ? 'Ворота Ирисмунда' : 'Вернуться в богатый район';
                    gateSub = (gateEntryLocked && !gateHasInvis) ? 'Серые мантии помнят вас в лицо — нужен ход' : (gateEntryLocked ? `У ворот выпьете зелье невидимости · прибудете ${window.ch3TravelHint ? window.ch3TravelHint() : 'вскоре'}` : `Выйдете сейчас — прибудете ${window.ch3TravelHint ? window.ch3TravelHint() : 'вскоре'}`);
                    gateBtn = gateEntryLocked ? 'Подойти к страже' : 'В путь';
                }
                html += `
                <div class="action-card" style="border-color: #8b6914;">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/card_path.png" class="icon-no-frame" alt=""></div>
                    <div class="card-info">
                        <div class="card-title" style="color:#d4af37; font-weight:bold;">${gateTitle}</div>
                        <div class="card-subtitle" style="color:#fff;">${gateSub}</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #aa8800, #554400); border-color:#ffd700;" onclick="if(typeof window.ch3DoCityTransition === 'function') window.ch3DoCityTransition()">${gateBtn}</div>
                    </div>
                    <div class="arrow-right" style="color:#ffd700;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                }
                }
                // Обратная дорога — чтобы игрок не застревал в Ирисмунде.
                // Во ВСЕХ хабах (особняк, изгои, алхимия, бал) амулет скрыт:
                // хабы изолированы — телепорт из чужого дома ломает сцену.
                if (!window.manorHubActive && !window.sectHubActive && !window.alchemyHubActive && !window.ballHubActive && !window.act2NightLock && !window.castleTierHubActive) {
                html += `
                <div class="action-card" style="border-color: #d4af37;">
                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;">
                        <img src="icons/icon_amulet_return.png" class="icon-no-frame" alt="">
                        
                    </div>
                    <div class="card-info">
                        <div class="card-title" style="color:#ffd700; font-weight:bold;">Амулет возврата</div>
                        <div class="card-subtitle" style="color:#fff;">Вернуться в Мидлок</div>
                        <div class="btn-action" style="background: linear-gradient(180deg, #aa8800, #554400); border-color:#ffd700;" onclick="window.currentLocation = 'midlock'; if(typeof window.saveGame === 'function') window.saveGame(); if(typeof window.updateMainCards === 'function') window.updateMainCards(); if(typeof window.updateDynamicBackground === 'function') window.updateDynamicBackground(); if(typeof window.playCurrentHubMusic === 'function') window.playCurrentHubMusic();">В путь</div>
                    </div>
                    <div class="arrow-right" style="color:#ffd700;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                </div>`;
                }
                }
                } catch (eIris) {
                    console.error('updateMainCards [irismond]:', eIris);
                    if (typeof window.showGlobalNav === 'function') window.showGlobalNav();
                    html += `<div class="action-card" style="border-color: #ff4d4d;" onclick="location.reload()"><div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/ui_refresh.png" class="icon-no-frame" alt=""></div><div class="card-info"><div class="card-title" style="color:#ff4d4d;">Ошибка интерфейса</div><div class="card-subtitle" style="color:#fff;">Нажмите, чтобы восстановить экран</div></div><div class="arrow-right"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div></div>`;
                }
            } else {
                if (cBossIdx > 5) {
                    if (!mlDone) {
                        html += `<div class="action-card"><div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/midlock_ruins.png" class="icon-no-frame"></div><div class="card-info"><div class="card-title">Новые земли</div><div class="card-subtitle">Руины Мидлока</div><div class="btn-action" style="background: linear-gradient(180deg, #660000, #330000); border-color: #aa0000;" onclick="if(typeof window.tryGoToMidlock === 'function') window.tryGoToMidlock()">Отправиться</div></div><div class="arrow-right"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div></div>`;
                    } else if (!spiritDone) {
                        let spiritIcon = 'icons/spirit_weak.png';
                        html += `<div class="action-card"><div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="${spiritIcon}" class="icon-no-frame" alt=""></div><div class="card-info"><div class="card-title">Руины Мидлока</div><div class="card-subtitle" style="color: #00ffff;">Тщедушный дух</div><div class="btn-action" style="background: linear-gradient(180deg, #005566, #002b33); border-color: #0088aa;" onclick="if(typeof window.startBattle === 'function') window.startBattle('spirit')">Изгнать</div></div><div class="arrow-right" style="color:#00ffff;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div></div>`;
                    } else if (!girlDone) {
                        html += `<div class="action-card"><div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/girl_knight.png" class="icon-no-frame" alt=""></div><div class="card-info"><div class="card-title">Руины Мидлока</div><div class="card-subtitle" style="color: #ffcccc;">Незнакомка в доспехах</div><div class="btn-action" style="background: linear-gradient(180deg, #660000, #330000); border-color: #ff0000;" onclick="if(typeof window.startBattle === 'function') window.startBattle('girl')">Сразиться</div></div><div class="arrow-right" style="color:#ffcccc;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div></div>`;
                    } else {
                        let isAliciaQuestActive = typeof window.aliciaQuestActive !== 'undefined' ? window.aliciaQuestActive : (typeof aliciaQuestActive !== 'undefined' ? aliciaQuestActive : false);
                        let spiritsK = typeof window.spiritsKilledForAlicia !== 'undefined' ? window.spiritsKilledForAlicia : (typeof spiritsKilledForAlicia !== 'undefined' ? spiritsKilledForAlicia : 0);
                        let isAliciaWaiting = typeof window.aliciaWaitingInMidlock !== 'undefined' ? window.aliciaWaitingInMidlock : (typeof aliciaWaitingInMidlock !== 'undefined' ? aliciaWaitingInMidlock : false);
                        let isCenterUnlocked = typeof window.midlockCenterUnlocked !== 'undefined' ? window.midlockCenterUnlocked : (typeof midlockCenterUnlocked !== 'undefined' ? midlockCenterUnlocked : false);
                        let isBloodsuckerDefeated = typeof window.bloodsuckerDefeated !== 'undefined' ? window.bloodsuckerDefeated : (typeof bloodsuckerDefeated !== 'undefined' ? bloodsuckerDefeated : false);

                        if (isAliciaQuestActive && spiritsK < 2) {
                            html += `
                            <div class="action-card" style="border-color: #b300b3; box-shadow: inset 0 0 20px rgba(179,0,179,0.3);">
                                <div class="card-icon" style="font-size: 2rem; border-color:#b300b3; display: flex; justify-content: center; align-items: center;">
                                    <img src="icons/spirit_weak.png" class="icon-no-frame" alt="">
                                    
                                </div>
                                <div class="card-info">
                                    <div class="card-title" style="color:#ffccff; font-weight:bold;">Помощь Алисии: ${spiritsK}/2</div>
                                    <div class="card-subtitle" style="color:#fff;">Тщедушный дух</div>
                                    <div class="btn-action" style="background: linear-gradient(180deg, #880088, #440044); border-color:#ff00ff;" onclick="if(typeof window.startBattle === 'function') window.startBattle('spirit')">Изгнать</div>
                                </div>
                                <div class="arrow-right" style="color:#ff00ff;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                            </div>`;
                        } else if (isAliciaWaiting) {
                            html += `
                            <div class="action-card" style="border-color: #ffcccc; box-shadow: inset 0 0 20px rgba(255,204,204,0.3);">
                                <div class="card-icon" style="font-size: 2rem; border-color:#ffcccc; display: flex; justify-content: center; align-items: center;">
                                    <img src="icons/girl_knight.png" class="icon-no-frame" alt="">
                                    
                                </div>
                                <div class="card-info">
                                    <div class="card-title" style="color:#ffcccc; font-weight:bold;">Алисия</div>
                                    <div class="card-subtitle" style="color:#fff;">Охотница на духов</div>
                                    <div class="btn-action" style="background: linear-gradient(180deg, #660000, #330000); border-color:#ffcccc;" onclick="if(typeof window.startAliciaCenterDialogue === 'function') window.startAliciaCenterDialogue()">Поговорить</div>
                                </div>
                                <div class="arrow-right" style="color:#ffcccc;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                            </div>`;
                        } else if (isCenterUnlocked && !isBloodsuckerDefeated) {
                            let aKilled = Number(
                                typeof window.aristocratsKilled !== 'undefined' ? window.aristocratsKilled : 
                                (typeof aristocratsKilled !== 'undefined' ? aristocratsKilled : 0)
                            ) || 0;

                            if (aKilled >= 3) {
                                html += `
                                <div class="action-card" style="border-color: #ff0000; box-shadow: inset 0 0 20px rgba(255,0,0,0.4);">
                                    <div class="card-icon" style="font-size: 2rem; border-color:#ff0000; display: flex; justify-content: center; align-items: center;">
                                        <img src="icons/spirit_bloodsucker.png" class="icon-no-frame" alt="">
                                        
                                    </div>
                                    <div class="card-info">
                                        <div class="card-title" style="color:#ff4d4d; font-weight:bold;">Владыка руин</div>
                                        <div class="card-subtitle" style="color:#fff;">Дух-кровопийца</div>
                                        <div class="btn-action" style="background: linear-gradient(180deg, #660000, #330000); border-color:#ff0000;" onclick="if(typeof window.startAliciaCrystalDialogue === 'function') window.startAliciaCrystalDialogue()">Сразиться</div>
                                    </div>
                                    <div class="arrow-right" style="color:#ff4d4d;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                                </div>`;
                            } else {
                                html += `
                                <div class="action-card" style="border-color: #9932cc; box-shadow: inset 0 0 20px rgba(153,50,204,0.3);">
                                    <div class="card-icon" style="font-size: 2rem; border-color:#9932cc; display: flex; justify-content: center; align-items: center;">
                                        <img src="icons/spirit_aristocrat.png" class="icon-no-frame" alt="">
                                        
                                    </div>
                                    <div class="card-info">
                                        <div class="card-title" style="color:#e680ff; font-weight:bold;">Центр Мидлока (${aKilled}/3)</div>
                                        <div class="card-subtitle" style="color:#fff;">Дух-аристократ</div>
                                        <div class="btn-action" style="background: linear-gradient(180deg, #4b0082, #29004d); border-color:#9932cc;" onclick="if(typeof window.startBattle === 'function') window.startBattle('aristocrat')">Сразиться</div>
                                    </div>
                                    <div class="arrow-right" style="color:#9932cc;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                                </div>`;
                            }
                        } else if (isBloodsuckerDefeated) {
                            // Карточка-заглушка «Алисия — Итоги битвы» удалена: итоги битвы
                            // теперь рассказывает стартовая сцена главы 3 («Дорога в Ирисмунд»).
                            let isGerardDefeated = typeof window.gerardDefeated !== 'undefined' ? window.gerardDefeated : (typeof gerardDefeated !== 'undefined' ? gerardDefeated : false);
                            let isAtTownHallGates = typeof window.atTownHallGates !== 'undefined' ? window.atTownHallGates : (typeof atTownHallGates !== 'undefined' ? atTownHallGates : false);
                            let isTownHallIllusionDone = typeof window.townHallIllusionDone !== 'undefined' ? window.townHallIllusionDone : (typeof townHallIllusionDone !== 'undefined' ? townHallIllusionDone : false);
                            let isGerardUnlocked = typeof window.gerardTownHallUnlocked !== 'undefined' ? window.gerardTownHallUnlocked : (typeof gerardTownHallUnlocked !== 'undefined' ? gerardTownHallUnlocked : false);

                            if (isGerardDefeated) {
                                // Арка Жерара завершена: карточки боя больше не показываем —
                                // дальше ведут «Дорога в Ирисмунд» / «Ирисмунд (продолжение)».
                            } else if (isAtTownHallGates) {
                                if (isTownHallIllusionDone) {
                                    html += `
                                    <div class="action-card" style="border-color: #ff0000; box-shadow: inset 0 0 20px rgba(255,0,0,0.5);">
                                        <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;">
                                            <img src="icons/icon_townhall.png" class="icon-no-frame">
                                            
                                        </div>
                                        <div class="card-info">
                                            <div class="card-title" style="color:#ff4d4d; font-weight:bold;">Ратуша Мидлока</div>
                                            <div class="card-subtitle" style="color:#fff;">Вершина</div>
                                            <div class="btn-action" style="background: linear-gradient(180deg, #660000, #330000); border-color:#ff0000;" onclick="if(typeof window.startGerardBossDialogue === 'function') window.startGerardBossDialogue()">Подняться на крышу</div>
                                        </div>
                                        <div class="arrow-right" style="color:#ff4d4d;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                                    </div>`;
                                } else {
                                    html += `
                                    <div class="action-card" style="border-color: #8b0000; box-shadow: inset 0 0 20px rgba(139,0,0,0.5);">
                                        <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;">
                                            <img src="icons/icon_townhall.png" class="icon-no-frame">
                                            
                                        </div>
                                        <div class="card-info">
                                            <div class="card-title" style="color:#ff4d4d; font-weight:bold;">Ратуша Мидлока</div>
                                            <div class="card-subtitle" style="color:#fff;">Обитель Жерара Лагара</div>
                                            <div class="btn-action" style="background: linear-gradient(180deg, #660000, #330000); border-color:#ff0000;" onclick="if(typeof window.startBattle === 'function') window.startBattle('spirit_past')">Войти в ратушу</div>
                                        </div>
                                        <div class="arrow-right" style="color:#ff4d4d;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                                    </div>`;
                                }
                            } else if (isGerardUnlocked) {
                                html += `
                                <div class="action-card" style="border-color: #ff8800; box-shadow: inset 0 0 20px rgba(255,136,0,0.3);">
                                    <div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;">
                                        <img src="icons/midlock_center.png" class="icon-no-frame">
                                        
                                    </div>
                                    <div class="card-info">
                                        <div class="card-title" style="color:#ffcc00; font-weight:bold;">Центр Мидлока</div>
                                        <div class="card-subtitle" style="color:#fff;">Путь к Ратуше</div>
                                        <div class="btn-action" style="background: linear-gradient(180deg, #aa5500, #552200); border-color:#ff8800;" onclick="window.atTownHallGates = true; if(typeof window.saveGame === 'function') window.saveGame(); window.updateMainCards();">Отправиться к ратуше</div>
                                    </div>
                                    <div class="arrow-right" style="color:#ff8800;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                                </div>`;
                            }
                        } else {
                            html += `<div class="action-card" style="border-color:#00b3ff; box-shadow: inset 0 0 20px rgba(0,179,255,0.2);"><div class="card-icon" style="font-size: 2rem;"><img src="icons/card_resume.png" class="icon-no-frame" alt=""></div><div class="card-info"><div class="card-title" style="color:#00b3ff;">Путь прерван</div><div class="card-subtitle">Продолжить историю</div><div class="btn-action" style="background:linear-gradient(180deg,#005566,#002b33); border-color:#00b3ff;" onclick="if(typeof window.recoverInterruptedStoryState === 'function') window.recoverInterruptedStoryState(); if(typeof window.updateMainCards === 'function') window.updateMainCards();">Продолжить</div></div><div class="arrow-right" style="color:#00b3ff;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div></div>`;
                        }
                    }
                } else {
                    let wKilled = typeof window.weakUndeadKilled !== 'undefined' ? window.weakUndeadKilled : (typeof weakUndeadKilled !== 'undefined' ? weakUndeadKilled : 0);
                    let eDB = typeof window.eliteUndead !== 'undefined' ? window.eliteUndead : (typeof eliteUndead !== 'undefined' ? eliteUndead : null);
                    
                    if (elActive && eDB && cBossIdx < eDB.length) {
                        let boss = eDB[cBossIdx];
                        html += `<div class="action-card" style="border-color: #8b0000; box-shadow: inset 0 0 20px rgba(139,0,0,0.5);"><div class="card-icon" style="font-size: 2rem; border-color:#ff4d4d; display: flex; justify-content: center; align-items: center;"><img src="${boss.icon || 'icons/enemy_undead.png'}" class="icon-no-frame" alt=""></div><div class="card-info"><div class="card-title" style="color:#ff4d4d; font-weight:bold;">Павший Избавитель</div><div class="card-subtitle" style="color:#fff;">${boss.name}</div><div class="btn-action" style="background: linear-gradient(180deg, #660000, #330000); border-color:#ff0000;" onclick="if(typeof window.startEliteEncounter === 'function') window.startEliteEncounter(${cBossIdx}); else if(typeof window.startBattle === 'function') window.startBattle('elite')">Сразиться</div></div><div class="arrow-right" style="color:#ff4d4d;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div></div>`;
                    } else if (!elActive) {
                        if (!tIntro) {
                            html += `<div class="action-card locked-card"><div class="locked-overlay"><div class="locked-badge">Посетите деревню</div></div><div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/enemy_undead.png" class="icon-no-frame" alt=""></div><div class="card-info"><div class="card-title">Путь избавителя</div><div class="card-subtitle">Слабый мертвец</div><div class="card-title" style="color: #ff4d4d; margin-top:3px;">Поговорите со старостой</div></div><div class="arrow-right"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div></div>`;
                        } else {
                            html += `<div class="action-card"><div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/enemy_undead.png" class="icon-no-frame" alt=""></div><div class="card-info"><div class="card-title">Окраины деревни (${wKilled}/3)</div><div class="card-subtitle">Слабый мертвец</div><div class="btn-action" onclick="if(typeof window.startBattle === 'function') window.startBattle('undead')">Напасть</div></div><div class="arrow-right"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div></div>`;
                        }
                    }
                    
                    // Страховка 07.12: если сцена старосты об охоте не сыграла (например,
                    // после поражения от обычных мертвецов выдали книгу заклинания),
                    // охота иначе осталась бы закрытой навсегда, а деревня — неотстроенной.
                    if (tIntro && !window.beastHuntingUnlocked) {
                        html += `<div class="action-card" style="border-color:#d4af37;"><div class="card-icon" style="font-size:2rem; display:flex; justify-content:center; align-items:center;"><img src="icons/elder.png" class="icon-no-frame" alt=""></div><div class="card-info"><div class="card-title" style="color:#d4af37; font-weight:bold;">Староста</div><div class="card-subtitle">Расспросить об охоте и деревне</div><div class="btn-action" style="background: linear-gradient(180deg, #2b3a5c, #15203b); border-color:#d4af37;" onclick="if(typeof window.startElderInterruptDialogue === 'function') window.startElderInterruptDialogue()">Поговорить</div></div><div class="arrow-right" style="color:#d4af37;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div></div>`;
                    }

                    if (!tIntro) {
                        html += `<div class="action-card"><div class="card-icon" style="font-size: 2rem;"><img src="icons/card_village_ruin.png" class="icon-no-frame" alt=""></div><div class="card-info"><div class="card-title">Пустошь</div><div class="card-subtitle">Разоренная деревня</div><div class="btn-action" onclick="if(typeof window.goToVillage === 'function') window.goToVillage()">В путь</div></div><div class="arrow-right"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div></div>`;
                    } else if (tIntro && !mLock && !bva) {
                        html += `<div class="action-card"><div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/midlock_ruins.png" class="icon-no-frame"></div><div class="card-info"><div class="card-title">Новые земли</div><div class="card-subtitle">Руины Мидлока</div><div class="btn-action" style="background: linear-gradient(180deg, #660000, #330000); border-color: #aa0000;" onclick="if(typeof window.tryGoToMidlock === 'function') window.tryGoToMidlock()">Исследовать</div></div><div class="arrow-right"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div></div>`;
                    } else {
                        html += `<div class="action-card locked-card"><div class="locked-overlay"><div class="locked-badge">Нужна база</div></div><div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="icons/midlock_ruins.png" class="icon-no-frame"></div><div class="card-info"><div class="card-title">Новые земли</div><div class="card-subtitle">Руины Мидлока</div><div class="card-title" style="color: #ff4d4d; margin-top:3px;">Восстановите деревню</div></div><div class="arrow-right"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div></div>`;
                    }
                }

                let isElderAmuletDone = typeof window.elderAmuletDialogueDone !== 'undefined' ? window.elderAmuletDialogueDone : (typeof elderAmuletDialogueDone !== 'undefined' ? elderAmuletDialogueDone : false);
                if (isElderAmuletDone) {
                    html += `
                    <div class="action-card" style="border-color: #d4af37; box-shadow: inset 0 0 20px rgba(212,175,55,0.2);">
                        <div class="card-icon" style="font-size: 2rem; border-color:#d4af37; display: flex; justify-content: center; align-items: center;">
                            <img src="icons/icon_amulet_return.png" class="icon-no-frame">
                            
                        </div>
                        <div class="card-info">
                            <div class="card-title" style="color:#ffd700; font-weight:bold;">Амулет возврата</div>
                            <div class="card-subtitle" style="color:#fff;">Уйти в Деревню</div>
                            <div class="btn-action" style="background: linear-gradient(180deg, #aa8800, #554400); border-color:#ffd700;" onclick="if(typeof window.switchLocation === 'function') window.switchLocation('village')">Сбежать (10 <img src="icons/diamond.png" class="ui-icon" style="width:1em;height:1em;vertical-align:middle;">)</div>
                        </div>
                        <div class="arrow-right" style="color:#ffd700;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div>
                    </div>`;
                }

                if (firstFearDone) {
                    html += `<div class="action-card" style="border-color: #9932cc; box-shadow: inset 0 0 20px rgba(153,50,204,0.2);"><div class="card-icon" style="font-size: 2rem; border-color:#9932cc; display: flex; justify-content: center; align-items: center;"><img src="icons/spirit_weak.png" class="icon-no-frame" alt=""></div><div class="card-info"><div class="card-title" style="color:#e680ff; font-weight:bold;">Осколки душ</div><div class="card-subtitle">Повышенный доход золота</div><div class="btn-action" style="background: linear-gradient(180deg, #4b0082, #29004d); border-color:#9932cc;" onclick="if(typeof window.startBattle === 'function') window.startBattle('shard')">Собрать</div></div><div class="arrow-right" style="color:#9932cc;"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div></div>`;
                } else if (bHunt) {
                    let beast = typeof window.getCurrentBeast === 'function' ? window.getCurrentBeast() : { id: 'unknown', name: "Зверь", icon: "", emoji: "", hp: 100, dmg: 10 };
                    html += `<div class="action-card"><div class="card-icon" style="font-size: 2rem; display: flex; justify-content: center; align-items: center;"><img src="${beast.icon || 'icons/boar.png'}" class="icon-no-frame" alt=""></div><div class="card-info"><div class="card-title">Охотничьи угодья</div><div class="card-subtitle">${beast.name}</div><div class="btn-action" onclick="if(typeof window.startBattle === 'function') window.startBattle('beast')">Охотиться</div></div><div class="arrow-right"><img src="icons/ui_arrow.png" class="ui-icon" alt=""></div></div>`;
                }
            }
        }
        } while (false);
        container.innerHTML = html;

        // Визуал 26.11: каскадное появление карточек (индекс для animation-delay).
        if (container.querySelectorAll) {
            container.querySelectorAll('.action-card').forEach(function (card, idx) {
                card.style.setProperty('--card-i', String(idx));
            });
        }

        let menuListContainer = document.querySelector('#tab-main .menu-list');
        if (menuListContainer) {
            let isArenaUnlocked = typeof window.arenaUnlocked !== 'undefined' ? window.arenaUnlocked : (typeof arenaUnlocked !== 'undefined' ? arenaUnlocked : false);
            let arenaItemHtml = isArenaUnlocked 
                ? `<div class="list-item" onclick="if(typeof window.openSubTab === 'function') window.openSubTab('tab-arena')"><div class="list-icon"><img src="icons/icon_arena.png" class="icon-no-frame"></div><div class="list-text" style="color:#00ffcc; font-weight:bold; text-shadow: 0 0 5px rgba(0, 255, 204, 0.5);">Арена Призраков</div><div class="list-status"><div class="status-dot" style="background:#00ffcc;"></div></div></div>`
                : `<div class="list-item locked-card" style="opacity:0.6;"><div class="list-icon"><img src="icons/icon_arena.png" class="icon-no-frame" style="filter: grayscale(100%);"></div><div class="list-text" style="color:#777;">Арена (Ур. 8)</div></div>`;

            let pLvl = typeof window.playerLevel !== 'undefined' ? window.playerLevel : (typeof playerLevel !== 'undefined' ? playerLevel : 1);
            let isRoadsUnlockedByLevel = pLvl >= 7;
            let roadsUnlockedStatus = typeof window.roadsUnlocked !== 'undefined' ? window.roadsUnlocked : (typeof roadsUnlocked !== 'undefined' ? roadsUnlocked : false);
            let roadItemHtml = (isRoadsUnlockedByLevel || roadsUnlockedStatus)
                ? `<div class="list-item" onclick="if(typeof window.openRoads === 'function') window.openRoads()"><div class="list-icon"><img src="icons/icon_roads.png" class="icon-no-frame"></div><div class="list-text" style="color:#d4af37; font-weight:bold; text-shadow: 0 0 5px rgba(212, 175, 55, 0.5);">Дороги</div><div class="list-status"><div class="status-dot" style="background:#d4af37;"></div></div></div>`
                : `<div class="list-item locked-card" style="opacity:0.75;"><div class="list-icon"><img src="icons/icon_roads.png" class="icon-no-frame" style="filter: grayscale(100%);"></div><div class="list-text" style="color:#a89b7d;">Дороги (Ур. 7)</div></div>`;

            let menuHtml = `
                <div class="list-item" onclick="if(typeof window.openSubTab === 'function') window.openSubTab('tab-quests'); if(typeof window.renderJournal === 'function') window.renderJournal(); if(typeof window.syncQuestSeen === 'function') window.syncQuestSeen();">
                    <div class="list-icon"><img src="icons/quests.png" class="icon-no-frame" alt="Задания"></div>
                    <div class="list-text">Задания</div>
                    <div class="list-status"><div id="quests-notify-dot" class="status-dot" style="display:none; background-color: #ff4d4d; box-shadow: 0 0 5px #ff4d4d;"></div></div>
                </div>
                ${roadItemHtml}
                ${arenaItemHtml}
                <div class="list-item" onclick="if(typeof window.openSubTab === 'function') window.openSubTab('tab-shop'); if (typeof window.updateShopUI === 'function') window.updateShopUI();">
                    <div class="list-icon">
                        <img src="icons/shop_icon.png" class="icon-no-frame" alt="Магазин">
                        
                    </div>
                    <div class="list-text" style="color:#d4af37; font-weight: bold;">Магазин</div>
                </div>
            `;
            menuListContainer.innerHTML = menuHtml;
            // Точка уведомлений журнала живит внутри перезаписанного списка —
            // пересчитать её сразу после перезаписи (safeHook зовёт её ДО orig,
            // и без этого вызова точка отставала бы на цикл рендера).
            if (typeof window.checkQuestNotifyDot === 'function') { try { window.checkQuestNotifyDot(); } catch (eDot) { console.error(eDot); } }
        }

    } catch (e) { console.error("Ошибка отрисовки карт:", e); }
};

// Клик по любой незаблокированной части карточки действия нажимает её кнопку.
// Обработчик делегированный и одноразовый: переживает перерисовки main-cards-section.
if (!window.__actionCardClickDelegated) {
    window.__actionCardClickDelegated = true;
    document.addEventListener('click', function (e) {
        try {
            const target = e.target;
            if (!target || typeof target.closest !== 'function') return;
            const card = target.closest('.action-card');
            if (!card || card.classList.contains('locked-card')) return;
            if (target.closest('button, a, input, select, textarea, .btn-action, [onclick], [role="button"]')) return;
            const btn = card.querySelector('.btn-action[onclick]');
            if (btn) btn.click();
        } catch (err) {
            console.error('action-card click:', err);
        }
    });
}
