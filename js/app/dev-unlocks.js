/** Dev-читы разблокировки глав/арены/дорог (forceUnlock*Dev). Вынесен из встроенного <script> в index.html (2026-09-25).
 *  Порядок подключения js/app/* сохранён один в один с прежним порядком кода. */
        window.forceUnlockNecroDev = function() {
            banditDefeated = true;
            townHallIntroDone = true;
            elitePhaseActive = true;
            weakUndeadKilled = 3;
            currentEliteBossIndex = 5;
            necromancerIntroDone = false;
            window.forceNecromancerBattle = true;

            // Keep the player before the Necromancer, not after the Midlock transition.
            roadsUnlocked = false;
            roadsIntroDone = false;
            midlockLocked = true;
            midlockIntroDone = false;
            midlockSpiritDefeated = false;
            girlEncounterDone = false;
            aliciaQuestActive = false;
            aliciaWaitingInMidlock = false;
            midlockCenterUnlocked = false;
            aristocratFirstBattleDone = false;
            aristocratDefeated = false;
            aristocratsKilled = 0;
            bloodsuckerDefeated = false;
            gerardTownHallUnlocked = false;
            gerardDefeated = false;
            townHallIllusionDone = false;
            currentLocation = 'midlock';
            currentLocationVisual = null;

            // Откат внутри 1-й главы: огненная вставка в этой хронологии ещё не игралась.
            fireInterludeDone = false; burningVillageActive = false; elderInfoPending = false;
            window.fireInterludeDone = false; window.burningVillageActive = false; window.elderInfoPending = false;
            if (typeof window.applyFireVillageVisual === 'function') window.applyFireVillageVisual();

            window.banditDefeated = banditDefeated;
            window.townHallIntroDone = townHallIntroDone;
            window.elitePhaseActive = elitePhaseActive;
            window.weakUndeadKilled = weakUndeadKilled;
            window.currentEliteBossIndex = currentEliteBossIndex;
            window.necromancerIntroDone = necromancerIntroDone;
            window.roadsUnlocked = roadsUnlocked;
            window.roadsIntroDone = roadsIntroDone;
            window.midlockLocked = midlockLocked;
            window.midlockIntroDone = midlockIntroDone;
            window.midlockSpiritDefeated = midlockSpiritDefeated;
            window.girlEncounterDone = girlEncounterDone;
            window.aliciaQuestActive = aliciaQuestActive;
            window.aliciaWaitingInMidlock = aliciaWaitingInMidlock;
            window.midlockCenterUnlocked = midlockCenterUnlocked;
            window.aristocratFirstBattleDone = aristocratFirstBattleDone;
            window.aristocratDefeated = aristocratDefeated;
            window.aristocratsKilled = aristocratsKilled;
            window.bloodsuckerDefeated = bloodsuckerDefeated;
            window.gerardTownHallUnlocked = gerardTownHallUnlocked;
            window.gerardDefeated = gerardDefeated;
            window.townHallIllusionDone = townHallIllusionDone;
            window.currentLocation = currentLocation;
            window.currentLocationVisual = currentLocationVisual;

            if (typeof saveGame === 'function') saveGame();
            if (typeof updateMainCards === 'function') updateMainCards();
            window.updateDynamicBackground();
            window.playCurrentHubMusic();
        };

        window.forceUnlockArenaDev = function() {
            arenaUnlocked = true; arenaGhostIntroDone = true; etherealFlowers = 5;
            if(typeof saveGame === 'function') saveGame();
            if(typeof updateMainCards === 'function') updateMainCards();
        };

        window.forceUnlockRoadsDev = function() {
            if (typeof currentEliteBossIndex !== 'undefined' && currentEliteBossIndex < 6) currentEliteBossIndex = 6; 
            roadsUnlocked = true; roadsIntroDone = true;
            if(typeof saveGame === 'function') saveGame();
            if(typeof updateMainCards === 'function') updateMainCards();
        };
        
        window.forceUnlockChapter2Dev = function() {
            if (typeof currentEliteBossIndex !== 'undefined') currentEliteBossIndex = 6; 
            banditDefeated = true; townHallIntroDone = true; elitePhaseActive = false; weakUndeadKilled = 3;
            midlockLocked = false; midlockIntroDone = true; midlockSpiritDefeated = false;
            girlEncounterDone = false; aliciaQuestActive = false; spiritsKilledForAlicia = 0;
            aliciaQuestComplete = false; aliciaMidBattleDone = false; invokerEncountered = false;
            aliciaWaitingInMidlock = false; midlockCenterUnlocked = false; aristocratFirstBattleDone = false;
            aristocratDefeated = false; elderAmuletDialogueDone = false; aristocratsKilled = 0;
            if (typeof saveGame === 'function') saveGame();
            if (typeof updateMainCards === 'function') updateMainCards();
            window.updateDynamicBackground();
        };

        window.forceUnlockTownHallDev = function() {
            banditDefeated = true; townHallIntroDone = true; weakUndeadKilled = 3; elitePhaseActive = false;
            if (typeof currentEliteBossIndex !== 'undefined') currentEliteBossIndex = 6; 
            midlockLocked = false; midlockIntroDone = true; midlockSpiritDefeated = true;
            girlEncounterDone = true; aliciaQuestActive = false; spiritsKilledForAlicia = 2;
            aliciaQuestComplete = true; aliciaMidBattleDone = true; invokerEncountered = true;
            aliciaWaitingInMidlock = false; midlockCenterUnlocked = true; aristocratFirstBattleDone = true;
            aristocratDefeated = true; elderAmuletDialogueDone = true; aristocratsKilled = 3;
            bloodsuckerDefeated = true; gerardTownHallUnlocked = true; gerardDefeated = false;
            isEndingPhase = false; townHallIllusionDone = false;
            if (typeof battleState !== 'undefined') {
                battleState.gerardFakeoutDone = false; battleState.gerardPhase2 = false; battleState.gerardRageMode = false;
            }
            window.currentLocationVisual = null; 
            if (typeof saveGame === 'function') saveGame();
            if (typeof updateMainCards === 'function') updateMainCards();
            window.updateDynamicBackground();
        };

        window.forceUnlockBloodsuckerDev = function() {
            banditDefeated = true; townHallIntroDone = true; weakUndeadKilled = 3; elitePhaseActive = false;
            if (typeof currentEliteBossIndex !== 'undefined') currentEliteBossIndex = 6;
            midlockLocked = false; midlockIntroDone = true; midlockSpiritDefeated = true;
            girlEncounterDone = true; aliciaQuestActive = false; spiritsKilledForAlicia = 2;
            aliciaQuestComplete = true; aliciaMidBattleDone = true; invokerEncountered = true;
            aliciaWaitingInMidlock = false; midlockCenterUnlocked = true; aristocratFirstBattleDone = true;
            aristocratDefeated = true; elderAmuletDialogueDone = true; aristocratsKilled = 3;
            bloodsuckerDefeated = false; gerardTownHallUnlocked = true; gerardDefeated = false;
            townHallIllusionDone = false; isEndingPhase = false;
            currentLocation = 'midlock'; currentLocationVisual = null;

            window.banditDefeated = true; window.townHallIntroDone = true; window.weakUndeadKilled = 3;
            window.midlockLocked = false; window.midlockIntroDone = true; window.midlockSpiritDefeated = true;
            window.girlEncounterDone = true; window.aliciaQuestActive = false; window.spiritsKilledForAlicia = 2;
            window.aliciaQuestComplete = true; window.aliciaMidBattleDone = true; window.invokerEncountered = true;
            window.aliciaWaitingInMidlock = false; window.midlockCenterUnlocked = true;
            window.aristocratFirstBattleDone = true; window.aristocratDefeated = true;
            window.elderAmuletDialogueDone = true; window.aristocratsKilled = 3;
            window.bloodsuckerDefeated = false; window.gerardTownHallUnlocked = true; window.gerardDefeated = false;
            window.townHallIllusionDone = false; window.isEndingPhase = false;
            window.currentLocation = 'midlock'; window.currentLocationVisual = null;

            if (typeof saveGame === 'function') saveGame();
            if (typeof updateMainCards === 'function') updateMainCards();
            window.updateDynamicBackground();
            if (typeof window.startBattle === 'function') window.startBattle('bloodsucker');
        };

        window.forceFireVillageDev = function() {
            try {
                // Не вмешиваться в бой и не дублировать уже идущую вставку.
                if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
                if (window.burningVillageActive) return;

                if (typeof midlockIntroDone !== 'undefined' && !midlockIntroDone) {
                    // Глава 1: подводим мир к точке сразу после победы над некромантом —
                    // единственному месту вставки в хронологии. Без этого концовка вставки
                    // (прощание → катсцена Мидлока) перепрыгнула бы сюжет 1-й главы, а
                    // «Слухи о пожаре» повисли бы в журнале на раннем этапе.
                    banditDefeated = true; townHallIntroDone = true; weakUndeadKilled = 3; elitePhaseActive = false;
                    if (typeof currentEliteBossIndex !== 'undefined' && currentEliteBossIndex < 6) currentEliteBossIndex = 6;
                    necromancerIntroDone = true; window.forceNecromancerBattle = false;
                    chapter1Complete = true; window.chapter1Complete = true;
                    roadsUnlocked = false; roadsIntroDone = false; midlockLocked = true; midlockIntroDone = false;
                    fireInterludeDone = false; burningVillageActive = false; elderInfoPending = false;
                    window.banditDefeated = banditDefeated;
                    window.townHallIntroDone = townHallIntroDone;
                    window.weakUndeadKilled = weakUndeadKilled;
                    window.elitePhaseActive = elitePhaseActive;
                    window.currentEliteBossIndex = currentEliteBossIndex;
                    window.necromancerIntroDone = necromancerIntroDone;
                    window.roadsUnlocked = roadsUnlocked;
                    window.roadsIntroDone = roadsIntroDone;
                    window.midlockLocked = midlockLocked;
                    window.midlockIntroDone = midlockIntroDone;
                    window.fireInterludeDone = false; window.burningVillageActive = false; window.elderInfoPending = false;
                    if (typeof window.applyFireVillageVisual === 'function') window.applyFireVillageVisual();
                } else {
                    // Глава 2+: флаги главы не откатываем, вставка просто переигрывается
                    // с начала; её концовка (прощание → катсцена приезда в Мидлок)
                    // повторяема и состояние не портит.
                    fireInterludeDone = false; burningVillageActive = false;
                    window.fireInterludeDone = false; window.burningVillageActive = false;
                }

                if (typeof saveGame === 'function') saveGame();
                if (typeof updateMainCards === 'function') updateMainCards();
                window.startFireInterlude();
            } catch (e) { console.error('forceFireVillageDev:', e); }
        };

        // Телепорт к моменту первого возвращения в деревню (глава 2): амулет возврата
        // уже открыт, аристократы ждут в центре, у старосты есть зацепка про магослова.
        window.forceVillageReturnDev = function() {
            try {
                if (typeof battleState !== 'undefined' && battleState && battleState.active) return;

                banditDefeated = true; townHallIntroDone = true; weakUndeadKilled = 3; elitePhaseActive = false;
                if (typeof currentEliteBossIndex !== 'undefined') currentEliteBossIndex = 6;
                necromancerIntroDone = true; window.forceNecromancerBattle = false;
                chapter1Complete = true; window.chapter1Complete = true;
                midlockLocked = false; midlockIntroDone = true; midlockSpiritDefeated = true;
                girlEncounterDone = true; aliciaQuestActive = false; spiritsKilledForAlicia = 2;
                aliciaQuestComplete = true; aliciaMidBattleDone = true; invokerEncountered = true;
                aliciaWaitingInMidlock = false; midlockCenterUnlocked = true; aristocratFirstBattleDone = true;
                aristocratDefeated = false; aristocratsKilled = 0; elderAmuletDialogueDone = true;
                bloodsuckerDefeated = false; gerardTownHallUnlocked = false; gerardDefeated = false;
                atTownHallGates = false; townHallIllusionDone = false; isEndingPhase = false;
                beastHuntingUnlocked = true;
                currentLocation = 'village'; currentLocationVisual = null;

                window.banditDefeated = banditDefeated;
                window.townHallIntroDone = townHallIntroDone;
                window.weakUndeadKilled = weakUndeadKilled;
                window.elitePhaseActive = elitePhaseActive;
                window.currentEliteBossIndex = currentEliteBossIndex;
                window.necromancerIntroDone = necromancerIntroDone;
                window.chapter1Complete = chapter1Complete;
                window.midlockLocked = midlockLocked;
                window.midlockIntroDone = midlockIntroDone;
                window.midlockSpiritDefeated = midlockSpiritDefeated;
                window.girlEncounterDone = girlEncounterDone;
                window.aliciaQuestActive = aliciaQuestActive;
                window.spiritsKilledForAlicia = spiritsKilledForAlicia;
                window.aliciaQuestComplete = aliciaQuestComplete;
                window.aliciaMidBattleDone = aliciaMidBattleDone;
                window.invokerEncountered = invokerEncountered;
                window.aliciaWaitingInMidlock = aliciaWaitingInMidlock;
                window.midlockCenterUnlocked = midlockCenterUnlocked;
                window.aristocratFirstBattleDone = aristocratFirstBattleDone;
                window.aristocratDefeated = aristocratDefeated;
                window.aristocratsKilled = aristocratsKilled;
                window.elderAmuletDialogueDone = elderAmuletDialogueDone;
                window.bloodsuckerDefeated = bloodsuckerDefeated;
                window.gerardTownHallUnlocked = gerardTownHallUnlocked;
                window.gerardDefeated = gerardDefeated;
                window.atTownHallGates = atTownHallGates;
                window.townHallIllusionDone = townHallIllusionDone;
                window.isEndingPhase = isEndingPhase;
                window.beastHuntingUnlocked = beastHuntingUnlocked;
                window.currentLocation = currentLocation;
                window.currentLocationVisual = currentLocationVisual;

                if (typeof saveGame === 'function') saveGame();
                if (typeof updateMainCards === 'function') updateMainCards();
                if (typeof updateShopUI === 'function') updateShopUI();
                window.updateDynamicBackground();
                window.playCurrentHubMusic();
            } catch (e) { console.error('forceVillageReturnDev:', e); }
        };

        // Телепорт к открытию главы 3: полный финал главы 2 + старт сцен Ирисмунда.
        window.forceIrismondGateDev = function() {
            try {
                if (typeof battleState !== 'undefined' && battleState && battleState.active) return;

                banditDefeated = true; townHallIntroDone = true; weakUndeadKilled = 3; elitePhaseActive = false;
                if (typeof currentEliteBossIndex !== 'undefined') currentEliteBossIndex = 6;
                necromancerIntroDone = true; window.forceNecromancerBattle = false;
                chapter1Complete = true; window.chapter1Complete = true;
                midlockLocked = false; midlockIntroDone = true; midlockSpiritDefeated = true;
                girlEncounterDone = true; aliciaQuestActive = false; spiritsKilledForAlicia = 2;
                aliciaQuestComplete = true; aliciaMidBattleDone = true; invokerEncountered = true;
                aliciaWaitingInMidlock = false; midlockCenterUnlocked = true; aristocratFirstBattleDone = true;
                aristocratDefeated = true; aristocratsKilled = 3; elderAmuletDialogueDone = true;
                bloodsuckerDefeated = true; gerardTownHallUnlocked = true; gerardDefeated = true;
                atTownHallGates = false; townHallIllusionDone = true; isEndingPhase = false;
                currentLocation = 'midlock'; currentLocationVisual = null;
                irismondIntroDone = false; irismondGateResult = ''; irismondDistrict = '';
                window.irismondIntroDone = false; window.irismondGateResult = ''; window.irismondDistrict = '';

                window.gerardDefeated = true;
                window.bloodsuckerDefeated = true;
                window.gerardTownHallUnlocked = true;
                window.townHallIllusionDone = true;
                window.currentLocation = 'midlock';
                window.currentLocationVisual = null;

                if (typeof battleState !== 'undefined' && battleState) { battleState.gerardFakeoutDone = false; battleState.gerardPhase2 = false; battleState.gerardRageMode = false; }

                if (typeof saveGame === 'function') saveGame();
                if (typeof updateMainCards === 'function') updateMainCards();
                if (typeof updateShopUI === 'function') updateShopUI();
                window.updateDynamicBackground();
                window.playCurrentHubMusic();
                window.startChapter3Opening();
            } catch (e) { console.error('forceIrismondGateDev:', e); }
        };

        // === DEV-ПРЫЖКИ ПО СИТУАЦИЯМ ГЛАВЫ 3 (01.10): каждая кнопка строит
        // КОГЕРЕНТНЫЙ снимок — общая база (гл.1-2 пройдены, Ирисмунд открыт,
        // хабы закрыты, тайминг выставлен) + флаги ситуации + предметы.
        // Во время боя кнопки молчат. ===
        window.ch3DevBase = function (opts) {
            opts = opts || {};
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return false;

            banditDefeated = true; townHallIntroDone = true; weakUndeadKilled = 3; elitePhaseActive = false;
            if (typeof currentEliteBossIndex !== 'undefined') currentEliteBossIndex = 6;
            necromancerIntroDone = true; window.forceNecromancerBattle = false;
            chapter1Complete = true; window.chapter1Complete = true;
            midlockLocked = false; midlockIntroDone = true; midlockSpiritDefeated = true;
            girlEncounterDone = true; aliciaQuestActive = false; spiritsKilledForAlicia = 2;
            aliciaQuestComplete = true; aliciaMidBattleDone = true; invokerEncountered = true;
            aliciaWaitingInMidlock = false; midlockCenterUnlocked = true; aristocratFirstBattleDone = true;
            aristocratDefeated = true; aristocratsKilled = 3; elderAmuletDialogueDone = true;
            bloodsuckerDefeated = true; gerardTownHallUnlocked = true; gerardDefeated = true;
            atTownHallGates = false; townHallIllusionDone = true; isEndingPhase = false;
            fireInterludeDone = true; burningVillageActive = false; elderInfoPending = false;
            elderClueDone = true; beastHuntingUnlocked = true;
            hasCommunicationCrystal = true; ch3ElderCallDone = true; ch3ElderCallPending = false;
            elderChronicleDone = true; elderChronicleOffered = true; elderChronicleEntered = false; elderChronicleChoice = '';
            irismondIntroDone = true; irismondGateResult = 'passed'; gateOpen = true; baronGateQuestActive = false;
            currentLocation = 'irismond'; currentLocationVisual = null;
            manorHubActive = false; sectHubActive = false; alchemyHubActive = false; libraryHubActive = false;
            // Свежие флаги побочек (кнопки-ситуации выставляют своё поверх)
            linaKnifeStage = ''; linaKnifeLead = false; linaNoteRead = false; linaSignatureTorn = false; linaAntiHouse = false;
            koveantIntroDone = false; koveantSupported = false; koveantJointAgreed = false; koveantKeyBought = false;
            bartoStage = ''; bartoApproachCount = 0; bartoWithLina = false; bartoHelper = '';
            bartoAmuletGiven = false; bartoWarned = false; bartoDead = false; bartoCassianPending = false;
            durrianStage = ''; durrianSpencerRefused = false; durrianKoveantAsked = false; durrianNannyAsked = false;
            ballAnnounced = false; ballAnnounceDay = 0; ballPhase = '';
            // Окно синхронизации base -> window
            const syncList = ['banditDefeated','townHallIntroDone','weakUndeadKilled','elitePhaseActive','currentEliteBossIndex',
                'necromancerIntroDone','chapter1Complete','midlockLocked','midlockIntroDone','midlockSpiritDefeated','girlEncounterDone',
                'aliciaQuestActive','spiritsKilledForAlicia','aliciaQuestComplete','aliciaMidBattleDone','invokerEncountered',
                'aliciaWaitingInMidlock','midlockCenterUnlocked','aristocratFirstBattleDone','aristocratDefeated','aristocratsKilled',
                'elderAmuletDialogueDone','bloodsuckerDefeated','gerardTownHallUnlocked','gerardDefeated','atTownHallGates',
                'townHallIllusionDone','isEndingPhase','fireInterludeDone','burningVillageActive','elderInfoPending','elderClueDone',
                'beastHuntingUnlocked','hasCommunicationCrystal','ch3ElderCallDone','ch3ElderCallPending','elderChronicleDone',
                'elderChronicleOffered','elderChronicleEntered','elderChronicleChoice','irismondIntroDone','irismondGateResult',
                'gateOpen','baronGateQuestActive','currentLocation','currentLocationVisual','manorHubActive','sectHubActive','alchemyHubActive','libraryHubActive',
                'linaKnifeStage','linaKnifeLead','linaNoteRead','linaSignatureTorn','linaAntiHouse','koveantIntroDone','koveantSupported',
                'koveantJointAgreed','koveantKeyBought','bartoStage','bartoApproachCount','bartoWithLina','bartoHelper','bartoAmuletGiven',
                'bartoWarned','bartoDead','bartoCassianPending','durrianStage','durrianSpencerRefused','durrianKoveantAsked',
                'durrianNannyAsked','ballAnnounced','ballAnnounceDay','ballPhase'];
            syncList.forEach(k => { window[k] = eval(k); });

            // Время суток
            window.ch3TimeOfDay = opts.time || 'morning';
            if (typeof ch3TimeOfDay !== 'undefined') ch3TimeOfDay = window.ch3TimeOfDay;
            if (!opts.keepDay || typeof window.ch3DayCount !== 'number' || window.ch3DayCount < 1) {
                window.ch3DayCount = 1;
                if (typeof ch3DayCount !== 'undefined') ch3DayCount = 1;
            }
            window.irismondDistrict = opts.district || 'rich';
            if (typeof irismondDistrict !== 'undefined') irismondDistrict = window.irismondDistrict;

            if (typeof saveGame === 'function') saveGame();
            if (typeof updateMainCards === 'function') updateMainCards();
            if (typeof updateShopUI === 'function') updateShopUI();
            window.updateDynamicBackground();
            window.playCurrentHubMusic();
            return true;
        };

        window.ch3DevJump = function (name, cb) {
            try {
                if (typeof showLootAlert === 'function') showLootAlert(`<b>Dev-прыжок: ${name}</b>`, cb || null);
            } catch (e) { console.error('ch3DevJump:', e); }
        };

        // Изоляция act-3 дев-прыжков: каждый прыжок обязан стартовать с чистого
        // акта 3. Раньше прыжок сбрасывал только свои флаги, и значения из
        // предыдущего прыжка / прохождения (act3LightFlood, act3MarmasRunDone,
        // act3ElenaAmbushDone, act3DumpStage, act3HutSceneDone...) переживали
        // прыжок — хаб сразу выдавал поздне-актовые карточки («Церковь
        // Гвендины», «Свет заливает город»), и контент акта 3 выглядел
        // пропущенным. Список и дефолты — state.js (объявления + resetGame).
        window.ch3DevResetAct3 = function () {
            var defaults = {
                act3DumpStage: '', act3Identity: '', act3HopeAnswer: '', act3FailedStage: ''
            };
            ['act3MarmasDone','act3FinaleDone','act3MadnessHand','act3MadnessAtWall',
             'act3MadnessChainDone','act3MadnessCurtainDone','act3RiddleEntry',
             'act3MarmasChurchDone','act3DumpStage','act3HutSceneDone','act3LightFlood',
             'act3MarmasRunDone','act3Identity','act3HopeAnswer','act3ElenaAmbushDone',
             'act3GaldikNoteRead','act3FailedEntry','act3FailedStage','act3PairDone',
             'act3FailedHutActive','act3FailedHutLeft','act3HutLeft','act3CarriageWaiting',
             'act3CarriageTalkDone','act3DesertEndDone','act3ConsolationGranted',
             'act3MarmasChurchCtx'].forEach(function (k) {
                window[k] = (k in defaults) ? defaults[k] : false;
            });
        };

        // 1. Каспар: кухня открыта (квест повара активен, доступ есть)
        window.forceCh3CookDev = function () {
            if (!window.ch3DevBase({})) return;
            window.cookQuestStarted = true; window.kitchenAccess = true; window.cookDelivered = false;
            window.cookQuestStarted && (typeof cookQuestStarted !== 'undefined') && (cookQuestStarted = true);
            window.kitchenAccess && (typeof kitchenAccess !== 'undefined') && (kitchenAccess = true);
            window.cookDelivered && (typeof cookDelivered !== 'undefined') && (cookDelivered = false);
            if (typeof saveGame === 'function') saveGame();
            if (typeof updateMainCards === 'function') updateMainCards();
            window.ch3DevJump('Каспар: кухня открыта, варево не доставлено');
        };

        // 2. Люциан: Иллюминатос ждёт ночи (этап 1 позади, ночь, лавка закрыта)
        window.forceCh3IllumDev = function () {
            if (!window.ch3DevBase({ time: 'night', district: 'rich' })) return;
            window.lucianIntroDone = true; window.lucianQuestActive = true; window.lucianTestDone = true;
            window.lucianTestSubject = 'self'; window.lucianBlindActive = false; window.lucianIllumAgreed = true;
            window.lucianIllumOutcome = ''; window.lucianQuestDone = false;
            ['lucianIntroDone','lucianQuestActive','lucianTestDone','lucianTestSubject','lucianBlindActive','lucianIllumAgreed','lucianIllumOutcome','lucianQuestDone'].forEach(k => { window[k] = eval(k); });
            if (typeof saveGame === 'function') saveGame();
            if (typeof updateMainCards === 'function') updateMainCards();
            window.ch3DevJump('Люциан: Иллюминатос согласован, ночь, лавка заперта');
        };

        // 3. Тень над графом: диагноз поставлен (до Лориана)
        window.forceCh3CureDiagnosisDev = function () {
            if (!window.ch3DevBase({})) return;
            window.manorIntroDone = true; window.nannyQuestActive = true; window.nannyBalmKnown = true;
            window.nannyQuestMedicineDelivered = true; window.countCureStage = 'diagnosis';
            window.ballDay = (window.ch3DayCount || 1) + 12;
            ['manorIntroDone','nannyQuestActive','nannyBalmKnown','nannyQuestMedicineDelivered','countCureStage','ballDay'].forEach(k => { window[k] = eval(k); });
            if (typeof saveGame === 'function') saveGame();
            if (typeof updateMainCards === 'function') updateMainCards();
            window.ch3DevJump('Тень над графом: диагноз, Лориан впереди');
        };

        // 4. Тень над графом: Лориан согласен (ночь — цистерны открыты)
        window.forceCh3CureAgreedDev = function () {
            if (!window.ch3DevBase({ time: 'night', district: 'rich' })) return;
            window.manorIntroDone = true; window.nannyQuestActive = true; window.nannyQuestMedicineDelivered = true;
            window.countCureStage = 'lorianAgreed'; window.lorianMet = true; window.lowerDistrictOpen = true;
            window.ballDay = (window.ch3DayCount || 1) + 12;
            ['manorIntroDone','nannyQuestActive','nannyQuestMedicineDelivered','countCureStage','lorianMet','lowerDistrictOpen','ballDay'].forEach(k => { window[k] = eval(k); });
            if (typeof saveGame === 'function') saveGame();
            if (typeof updateMainCards === 'function') updateMainCards();
            window.ch3DevJump('Тень над графом: Лориан согласен, ночь — цистерны');
        };

        // 5. Алисия объявляет бал (снадобье доставлено, день X — карточка сразу)
        window.forceCh3BallAnnounceDev = function () {
            if (!window.ch3DevBase({})) return;
            window.manorIntroDone = true; window.countRisen = true; window.ballHeld = false;
            window.ballAnnounceDay = (window.ch3DayCount || 1); // карточка видна немедленно
            window.ballDay = (window.ch3DayCount || 1) + 3;
            window.ballAnnounced = false;
            ['manorIntroDone','countRisen','ballHeld','ballAnnounceDay','ballDay','ballAnnounced'].forEach(k => { window[k] = eval(k); });
            if (typeof saveGame === 'function') saveGame();
            if (typeof updateMainCards === 'function') updateMainCards();
            window.ch3DevJump('Подводка бала: Алисия разыскивает вас (карточка в Ирисмунде)');
        };

        // 6. Канун бала (точка невозврата пройдена; несохранённый Барто гибнет — по канону)
        window.forceCh3BallEveDev = function () {
            if (!window.ch3DevBase({})) return;
            window.manorIntroDone = true; window.countRisen = true; window.ballHeld = false;
            window.ballAnnounced = true; window.ballDay = (window.ch3DayCount || 1) + 1; window.ballPhase = 'eve';
            if (window.bartoStage !== 'done') { window.bartoDead = true; window.bartoCassianPending = true; }
            ['manorIntroDone','countRisen','ballHeld','ballAnnounced','ballDay','ballPhase','bartoDead','bartoCassianPending'].forEach(k => { window[k] = eval(k); });
            if (typeof saveGame === 'function') saveGame();
            if (typeof updateMainCards === 'function') updateMainCards();
            window.ch3DevJump('Канун бала: город готовится, секта заколочена');
        };

        // 7. Барто погиб — раскрытие (после бала, окраины). Симулирует
        // состоявшийся бал: без ballAct1Done карточка раскрытия не покажется.
        window.forceCh3BartoDeadDev = function () {
            if (!window.ch3DevBase({ district: 'outskirts' })) return;
            window.manorIntroDone = true; window.countRisen = true;
            window.ballAnnounced = true; window.ballHeld = true; window.ballAct1Done = true; window.ballPhase = '';
            window.bartoDead = true; window.bartoCassianPending = true;
            ['manorIntroDone','countRisen','ballAnnounced','ballHeld','ballAct1Done','ballPhase','bartoDead','bartoCassianPending'].forEach(k => { window[k] = eval(k); });
            if (typeof saveGame === 'function') saveGame();
            if (typeof updateMainCards === 'function') updateMainCards();
            window.ch3DevJump('Барто погиб: раскрытие после бала (окраины)');
        };

        // 7b. Сразу на бал: Штейзер и Люциан хорошо относятся (тёплые ветки).
        // Ворота — «позволил себя стащить» (passed), Иллюминатос — «признал вину»
        // (apologized: закрывает и тепло барона, и дружбу Люциана). Разговоры
        // на балу не сыграны — тень у порога закрыта, игрок тестирует их сам.
        window.forceCh3BallFriendlyDev = function () {
            if (!window.ch3DevBase({ district: 'rich' })) return;
            window.manorIntroDone = true; window.countRisen = true;
            window.ballAnnounced = true; window.ballPhase = 'eve'; window.ballEntered = true;
            window.irismondGateResult = 'passed'; window.lucianIntroDone = true; window.lucianIllumAgreed = true; window.lucianIllumOutcome = 'apologized'; window.lucianQuestDone = true;
            ['manorIntroDone','countRisen','ballAnnounced','ballPhase','ballEntered','irismondGateResult','lucianIntroDone','lucianIllumAgreed','lucianIllumOutcome','lucianQuestDone'].forEach(k => { window[k] = eval(k); });
            if (typeof saveGame === 'function') saveGame();
            if (typeof updateMainCards === 'function') updateMainCards();
            window.ch3DevJump('На бал: Штейзер и Люциан расположены к вам');
            // Хаб бала скрывает нижнюю навигацию — без переключения на главный
            // экран игрок застревает на вкладке, с которой открыл читы.
            if (typeof window.switchTab === 'function') window.switchTab('main', document.getElementById('nav-btn-main'));
            if (typeof window.openBallHub === 'function') window.openBallHub();
        };

        // 7c. После бала (обычный): акт 2, город живёт, neutral/плохие ветки.
        window.forceCh3PostBallDev = function () {
            if (!window.ch3DevBase({ district: 'rich' })) return;
            window.manorIntroDone = true; window.countRisen = true;
            window.ballAnnounced = true; window.ballHeld = true; window.ballAct1Done = true; window.ballPhase = '';
            window.ballEntered = true; window.ballShadowDone = true; window.ballGirlComforted = true;
            window.ballNobleDone = true;
            ['manorIntroDone','countRisen','ballAnnounced','ballHeld','ballAct1Done','ballPhase','ballEntered','ballShadowDone','ballGirlComforted','ballNobleDone'].forEach(k => { window[k] = eval(k); });
            if (typeof saveGame === 'function') saveGame();
            if (typeof updateMainCards === 'function') updateMainCards();
            window.ch3DevJump('После бала: акт 2 начинается');
        };

        // 7d. После бала (Штейзер и Люциан расположены): тёплые ветки актов.
        window.forceCh3PostBallFriendlyDev = function () {
            if (!window.ch3DevBase({ district: 'rich' })) return;
            window.manorIntroDone = true; window.countRisen = true;
            window.ballAnnounced = true; window.ballHeld = true; window.ballAct1Done = true; window.ballPhase = '';
            window.ballEntered = true; window.ballShadowDone = true; window.ballGirlComforted = true;
            window.ballNobleDone = true;
            window.irismondGateResult = 'passed'; window.lucianIntroDone = true;
            window.lucianIllumAgreed = true; window.lucianIllumOutcome = 'apologized'; window.lucianQuestDone = true;
            ['manorIntroDone','countRisen','ballAnnounced','ballHeld','ballAct1Done','ballPhase','ballEntered','ballShadowDone','ballGirlComforted','ballNobleDone','irismondGateResult','lucianIntroDone','lucianIllumAgreed','lucianIllumOutcome','lucianQuestDone'].forEach(k => { window[k] = eval(k); });
            if (typeof saveGame === 'function') saveGame();
            if (typeof updateMainCards === 'function') updateMainCards();
            window.ch3DevJump('После бала: Штейзер и Люциан расположены');
        };

        // 7e. В замок (каменщик): полный снимок пути каменщика — Блэксвит
        // пройден, десятник представлен, дорога открыта. Прибытие — со «своим»
        // ярусом: спальня рабочих (канон 05.10). Путь архитектора сброшен,
        // интро яруса переигрывается.
        window.forceCh3CastleMasonDev = function () {
            if (!window.ch3DevBase({ district: 'castle' })) return;
            window.manorIntroDone = true; window.countRisen = true;
            window.ballAnnounced = true; window.ballHeld = true; window.ballAct1Done = true; window.ballPhase = '';
            window.ballEntered = true; window.ballShadowDone = true; window.ballGirlComforted = true;
            window.ballNobleDone = true;
            window.act2NightLock = false; window.act2MorningDone = true;
            window.act2MasonEnrolled = true; window.castleForemanMet = true; window.act2AliciaWarned = true;
            window.act2ArchitectAgreed = false; window.act2CountMet = false;
            window.castleTierIntroduced = false; window.castleGuestIntroDone = false; window.castleDormIntroDone = false;
            ['manorIntroDone','countRisen','ballAnnounced','ballHeld','ballAct1Done','ballPhase','ballEntered',
             'ballShadowDone','ballGirlComforted','ballNobleDone','act2NightLock','act2MorningDone','act2MasonEnrolled',
             'castleForemanMet','act2AliciaWarned','act2ArchitectAgreed','act2CountMet','castleTierIntroduced',
             'castleGuestIntroDone','castleDormIntroDone'].forEach(k => { window[k] = eval(k); });
            if (typeof saveGame === 'function') saveGame();
            if (typeof updateMainCards === 'function') updateMainCards();
            window.ch3DevJump('В замок (каменщик): койка в спальне рабочих');
            if (typeof window.switchTab === 'function') window.switchTab('main', document.getElementById('nav-btn-main'));
            if (typeof window.castleMaybeFirstTierIntro === 'function') window.castleMaybeFirstTierIntro();
        };

        // 7f. В замок (архитектор): предложение Штейзера принято при тёплых
        // ветках (ворота passed, Люциан apologized), кабинет лорда сыгран.
        // Прибытие — гостевые покои (канон 05.10). Путь каменщика сброшен,
        // интро яруса переигрывается.
        window.forceCh3CastleArchitectDev = function () {
            if (!window.ch3DevBase({ district: 'castle' })) return;
            window.manorIntroDone = true; window.countRisen = true;
            window.ballAnnounced = true; window.ballHeld = true; window.ballAct1Done = true; window.ballPhase = '';
            window.ballEntered = true; window.ballShadowDone = true; window.ballGirlComforted = true;
            window.ballNobleDone = true;
            window.irismondGateResult = 'passed'; window.lucianIntroDone = true;
            window.lucianIllumAgreed = true; window.lucianIllumOutcome = 'apologized'; window.lucianQuestDone = true;
            window.act2NightLock = false; window.act2MorningDone = true; window.act2AliciaWarned = true;
            window.act2CountMet = true; window.act2ArchitectAgreed = true; window.archExamDone = true;
            window.act2MasonEnrolled = false; window.castleForemanMet = false;
            window.castleTierIntroduced = false; window.castleGuestIntroDone = false; window.castleDormIntroDone = false;
            ['manorIntroDone','countRisen','ballAnnounced','ballHeld','ballAct1Done','ballPhase','ballEntered',
             'ballShadowDone','ballGirlComforted','ballNobleDone','irismondGateResult','lucianIntroDone','lucianIllumAgreed',
             'lucianIllumOutcome','lucianQuestDone','act2NightLock','act2MorningDone','act2AliciaWarned','act2CountMet',
             'act2ArchitectAgreed','archExamDone','act2MasonEnrolled','castleForemanMet','castleTierIntroduced','castleGuestIntroDone',
             'castleDormIntroDone'].forEach(k => { window[k] = eval(k); });
            if (typeof saveGame === 'function') saveGame();
            if (typeof updateMainCards === 'function') updateMainCards();
            window.ch3DevJump('В замок (архитектор): гостевые покои');
            if (typeof window.switchTab === 'function') window.switchTab('main', document.getElementById('nav-btn-main'));
            if (typeof window.castleMaybeFirstTierIntro === 'function') window.castleMaybeFirstTierIntro();
        };

        // 7g. К экзамену: мир перед предложением архитектора — барон выходит
        // от графа с Избавителем, будучи к нему расположен (тёплые ветки:
        // ворота passed, Люциан apologized). Шаг 24 = выход из кабинета,
        // следом само предложение; учебники/экзамен — с чистого листа.
        window.forceCh3ArchExamDev = function () {
            if (!window.ch3DevBase({ district: 'rich' })) return;
            window.manorIntroDone = true; window.countRisen = true;
            window.ballAnnounced = true; window.ballHeld = true; window.ballAct1Done = true; window.ballPhase = '';
            window.ballEntered = true; window.ballShadowDone = true; window.ballGirlComforted = true;
            window.ballNobleDone = true;
            window.lucianIntroDone = true;
            window.lucianIllumAgreed = true; window.lucianIllumOutcome = 'apologized'; window.lucianQuestDone = true;
            window.act2NightLock = false; window.act2MorningDone = true; window.act2AliciaWarned = false;
            window.act2CountMet = false; window.act2ArchitectAgreed = false;
            window.act2MasonEnrolled = false; window.castleForemanMet = false;
            window.castleTierIntroduced = false; window.castleGuestIntroDone = false; window.castleDormIntroDone = false;
            window.archBooksGiven = false; window.archExamAttempts = 0; window.archExamDone = false; window.archExamFailed = false;
            window.castleArchDaysWorked = 0; window.archGormAsked = false; window.galdikProbeDone = false;
            window.archPlanVisitDone = false; window.castleArchFirstMorningDone = false;
            window.castleRiddleDeadline = 0; window.castleSuspicion = 0; window.castleTruthBits = 0; window.act2FinaleDone = false;
            ['manorIntroDone','countRisen','ballAnnounced','ballHeld','ballAct1Done','ballPhase','ballEntered',
             'ballShadowDone','ballGirlComforted','ballNobleDone','lucianIntroDone','lucianIllumAgreed',
             'lucianIllumOutcome','lucianQuestDone','act2NightLock','act2MorningDone','act2AliciaWarned','act2CountMet',
             'act2ArchitectAgreed','act2MasonEnrolled','castleForemanMet','castleTierIntroduced','castleGuestIntroDone',
             'castleDormIntroDone','archBooksGiven','archExamAttempts','archExamDone','archExamFailed',
             'castleArchDaysWorked','archGormAsked','galdikProbeDone','archPlanVisitDone','castleArchFirstMorningDone',
             'castleRiddleDeadline','castleSuspicion','castleTruthBits','act2FinaleDone'].forEach(k => { window[k] = eval(k); });
            if (typeof saveGame === 'function') saveGame();
            if (typeof updateMainCards === 'function') updateMainCards();
            window.ch3DevJump('К экзамену: выход от графа, Штейзер расположен');
            if (typeof window.switchTab === 'function') window.switchTab('main', document.getElementById('nav-btn-main'));
            setTimeout(function () {
                if (typeof window.startLordCabinetAt === 'function') window.startLordCabinetAt(24);
            }, 350);
        };

        // 7g. АКТ 3 — погоня на крыше храма (09.10). После занавеса акта 2:
        // единая цепочка — Мармас → прерывание безумцем → ливень → безумец.
        window.forceAct3HuntDev = function () {
            if (!window.ch3DevBase({ district: 'rich' })) return;
            window.manorIntroDone = true; window.countRisen = true;
            window.ballAnnounced = true; window.ballHeld = true; window.ballAct1Done = true; window.ballPhase = '';
            window.ballEntered = true; window.ballShadowDone = true; window.ballGirlComforted = true;
            window.ballNobleDone = true;
            window.act2NightLock = false; window.act2MorningDone = true; window.act2AliciaWarned = true;
            window.act2MasonEnrolled = true; window.castleForemanMet = true;
            window.castleRiddleDeadline = 0; window.castleSuspicion = 0;
            window.castleTruthBits = 63;
            window.act2FinaleDone = true;
            window.ch3DevResetAct3();
            window.act3MarmasDone = false; window.act3FinaleDone = false;
            // Аудит 20.10: ветка «неразгадавшего» требует act3RiddleEntry=false —
            // иначе (после другого дев-прыжка) карточка «Развалины храма» не
            // появляется вовсе и ветку неразгадавшего нечем проверить.
            window.act3RiddleEntry = false; window.act3MarmasChurchDone = false;
            ['manorIntroDone','countRisen','ballAnnounced','ballHeld','ballAct1Done','ballPhase','ballEntered',
             'ballShadowDone','ballGirlComforted','ballNobleDone','act2NightLock','act2MorningDone','act2AliciaWarned',
             'act2MasonEnrolled','castleForemanMet','castleRiddleDeadline','castleSuspicion','castleTruthBits',
             'act2FinaleDone','act3MarmasDone','act3FinaleDone','act3MadnessAtWall','act3MadnessChainDone','act3RiddleEntry','act3MarmasChurchDone'].forEach(k => { window[k] = eval(k); });
            if (typeof saveGame === 'function') saveGame();
            if (typeof updateMainCards === 'function') updateMainCards();
            window.ch3DevJump('Акт 3: погоня — Мармас → прерывание → безумец');
            if (typeof window.switchTab === 'function') window.switchTab('main', document.getElementById('nav-btn-main'));
        };

        // 7g. АКТ 3, ВЕТКА РАЗГАДКИ (11.10): свалка замка — игрок просыпается
        // после занавеса акта 2, церковный бой с Мармасом уже отыгран.
        window.forceAct3DumpDev = function () {
            if (!window.ch3DevBase({ district: 'castle' })) return;
            window.manorIntroDone = true; window.countRisen = true;
            window.ballAnnounced = true; window.ballHeld = true; window.ballAct1Done = true; window.ballPhase = '';
            window.ballEntered = true; window.ballShadowDone = true; window.ballGirlComforted = true;
            window.ballNobleDone = true;
            window.act2NightLock = false; window.act2MorningDone = true; window.act2AliciaWarned = true;
            window.act2MasonEnrolled = true; window.castleForemanMet = true;
            window.castleRiddleDeadline = 0; window.castleSuspicion = 0;
            window.castleTruthBits = 63;
            window.act2FinaleDone = true;
            window.ch3DevResetAct3();
            window.act3RiddleEntry = true;
            window.act3MarmasChurchDone = true;
            window.act3MarmasDone = true;
            window.act3FinaleDone = false;
            // Аудит 20.10: флаги финала у края стены тоже сбрасываем — иначе
            // карточка «Крепостная стена» перекрывает все act-3 карточки
            // (ui_cards.js: этот блок заканчивается break'ом).
            window.act3MadnessAtWall = false; window.act3MadnessChainDone = false;
            window.act3DumpStage = 'dump';
            window.act3HutSceneDone = false; window.act3LightFlood = false;
            window.act3MarmasRunDone = false; window.act3Identity = ''; window.act3HopeAnswer = '';
            window.act3ElenaAmbushDone = false; window.act3GaldikNoteRead = false;
            ['manorIntroDone','countRisen','ballAnnounced','ballHeld','ballAct1Done','ballPhase','ballEntered',
             'ballShadowDone','ballGirlComforted','ballNobleDone','act2NightLock','act2MorningDone','act2AliciaWarned',
             'act2MasonEnrolled','castleForemanMet','castleRiddleDeadline','castleSuspicion','castleTruthBits',
             'act2FinaleDone','act3RiddleEntry','act3MarmasChurchDone','act3MarmasDone','act3FinaleDone','act3MadnessAtWall','act3MadnessChainDone',
             'act3DumpStage','act3HutSceneDone','act3LightFlood','act3MarmasRunDone','act3Identity','act3HopeAnswer',
             'act3ElenaAmbushDone','act3GaldikNoteRead'].forEach(k => { window[k] = eval(k); });
            if (typeof saveGame === 'function') saveGame();
            if (typeof updateMainCards === 'function') updateMainCards();
            if (typeof window.switchTab === 'function') window.switchTab('main', document.getElementById('nav-btn-main'));
            // Хаб (и автостарт монолога) — только после закрытия дев-модалки,
            // иначе loot-alert перекроет dialogue-screen.
            window.ch3DevJump('Акт 3 (разгадка): свалка замка', function () {
                if (typeof window.openAct3DumpHub === 'function') window.openAct3DumpHub();
            });
        };

        // 7g. АКТ 3, ВЕТКА РАЗГАДКИ (11.10): потайная комната церкви — Мармас
        // на пороге, бой galdik_fake без madness-прерывания.
        window.forceAct3SecretDev = function () {
            if (!window.ch3DevBase({ district: 'castle' })) return;
            window.manorIntroDone = true; window.countRisen = true;
            window.ballAnnounced = true; window.ballHeld = true; window.ballAct1Done = true; window.ballPhase = '';
            window.ballEntered = true; window.ballShadowDone = true; window.ballGirlComforted = true;
            window.ballNobleDone = true;
            window.act2NightLock = false; window.act2MorningDone = true; window.act2AliciaWarned = true;
            window.act2MasonEnrolled = true; window.castleForemanMet = true;
            window.castleRiddleDeadline = 0; window.castleSuspicion = 0;
            window.castleTruthBits = 63;
            // Аудит 20.10: act2FinaleDone ставится только в финале акта 2
            // (finishAct2Curtain). В деве он был true сразу → карточка «Свалка
            // замка» (ui_cards.js) была доступна до финала акта 2 (риск
            // пропустить акт-2-финал при проверке).
            window.ch3DevResetAct3();
            window.act2FinaleDone = false;
            window.act3RiddleEntry = true;
            window.act3MarmasChurchDone = false;
            window.act3MarmasDone = false;
            window.act3FinaleDone = false;
            // Аудит 20.10: флаги финала у края стены тоже сбрасываем — иначе
            // карточка «Крепостная стена» перекрывает все act-3 карточки
            // (ui_cards.js: этот блок заканчивается break'ом).
            window.act3MadnessAtWall = false; window.act3MadnessChainDone = false;
            ['manorIntroDone','countRisen','ballAnnounced','ballHeld','ballAct1Done','ballPhase','ballEntered',
             'ballShadowDone','ballGirlComforted','ballNobleDone','act2NightLock','act2MorningDone','act2AliciaWarned',
             'act2MasonEnrolled','castleForemanMet','castleRiddleDeadline','castleSuspicion','castleTruthBits',
             'act2FinaleDone','act3RiddleEntry','act3MarmasChurchDone','act3MarmasDone','act3FinaleDone','act3MadnessAtWall','act3MadnessChainDone'].forEach(k => { window[k] = eval(k); });
            if (typeof saveGame === 'function') saveGame();
            if (typeof updateMainCards === 'function') updateMainCards();
            window.ch3DevJump('Акт 3 (разгадка): потайная комната — Мармас на пороге');
            setTimeout(function () {
                if (typeof window.startAct3ChurchMarmas === 'function') window.startAct3ChurchMarmas();
            }, 350);
        };

        // 7g. АКТ 3, ВЕТКА НЕРАЗГАДАВШЕГО (12.10): богатый район после изгнания.
        // Игрок выгнан по дедлайну (<4 осколков), занавес «КОНЕЦ ВТОРОГО АКТА»
        // уже сыгран, свет опускается медленно. act3RiddleEntry НЕ ставится —
        // ветка разгадки закрыта. Стадия 'start' → карточки ветки. ===
        window.forceAct3FailedDev = function () {
            if (!window.ch3DevBase({ district: 'rich' })) return;
            window.manorIntroDone = true; window.countRisen = true;
            window.ballAnnounced = true; window.ballHeld = true; window.ballAct1Done = true; window.ballPhase = '';
            window.ballEntered = true; window.ballShadowDone = true; window.ballGirlComforted = true;
            window.ballNobleDone = true;
            window.act2NightLock = false; window.act2MorningDone = true; window.act2AliciaWarned = true;
            window.act2MasonEnrolled = true; window.castleForemanMet = true;
            window.castleRiddleDeadline = 0; window.castleSuspicion = 0;
            window.castleTruthBits = 0;
            window.castleExpelled = true; window.castleRiddlesFailed = true; window.castleExpelCause = 'deadline';
            window.linaCallPending = true;
            window.act2FinaleDone = true;
            window.ch3DevResetAct3();
            window.act3RiddleEntry = false;
            window.act3FailedEntry = true; window.act3FailedStage = 'start'; window.act3PairDone = false;
            window.act3FinaleDone = false;
            // Аудит 20.10: флаги финала у края стены тоже сбрасываем — иначе
            // карточка «Крепостная стена» перекрывает все act-3 карточки
            // (ui_cards.js: этот блок заканчивается break'ом).
            window.act3MadnessAtWall = false; window.act3MadnessChainDone = false;
            window.irismondDistrict = 'rich';
            ['manorIntroDone','countRisen','ballAnnounced','ballHeld','ballAct1Done','ballPhase','ballEntered',
             'ballShadowDone','ballGirlComforted','ballNobleDone','act2NightLock','act2MorningDone','act2AliciaWarned',
             'act2MasonEnrolled','castleForemanMet','castleRiddleDeadline','castleSuspicion','castleTruthBits',
             'castleExpelled','castleRiddlesFailed','castleExpelCause','linaCallPending',
             'act2FinaleDone','act3RiddleEntry','act3FailedEntry','act3FailedStage','act3PairDone','act3FinaleDone','act3MadnessAtWall','act3MadnessChainDone',
             'irismondDistrict'].forEach(k => { window[k] = eval(k); });
            if (typeof saveGame === 'function') saveGame();
            if (typeof updateMainCards === 'function') updateMainCards();
            window.ch3DevJump('Акт 3 (не разгадал): богатый район после изгнания', function () {
                if (typeof window.applyAct3FailedBg === 'function') window.applyAct3FailedBg();
                if (typeof window.applyAct3FailedFlood === 'function') window.applyAct3FailedFlood();
                if (typeof updateMainCards === 'function') updateMainCards();
            });
            if (typeof window.switchTab === 'function') window.switchTab('main', document.getElementById('nav-btn-main'));
        };

        // 7g. АКТ 3, ВЕТКА НЕРАЗГАДАВШЕГО (12.10): сразу к лесам собора —
        // бой с парой Галдик+Мармас (galdik_pair). ===
        window.forceAct3PairDev = function () {
            if (!window.ch3DevBase({ district: 'rich' })) return;
            window.manorIntroDone = true; window.countRisen = true;
            window.ballAnnounced = true; window.ballHeld = true; window.ballAct1Done = true; window.ballPhase = '';
            window.ballEntered = true; window.ballShadowDone = true; window.ballGirlComforted = true;
            window.ballNobleDone = true;
            window.act2NightLock = false; window.act2MorningDone = true; window.act2AliciaWarned = true;
            window.act2MasonEnrolled = true; window.castleForemanMet = true;
            window.castleRiddleDeadline = 0; window.castleSuspicion = 0;
            window.castleTruthBits = 0;
            window.castleExpelled = true; window.castleRiddlesFailed = true; window.castleExpelCause = 'deadline';
            window.linaCallPending = false;
            window.act2FinaleDone = true;
            window.ch3DevResetAct3();
            window.act3RiddleEntry = false;
            window.act3FailedEntry = true; window.act3FailedStage = 'church'; window.act3PairDone = false;
            window.act3FinaleDone = false;
            // Аудит 20.10: флаги финала у края стены тоже сбрасываем — иначе
            // карточка «Крепостная стена» перекрывает все act-3 карточки
            // (ui_cards.js: этот блок заканчивается break'ом).
            window.act3MadnessAtWall = false; window.act3MadnessChainDone = false;
            window.irismondDistrict = 'rich';
            ['manorIntroDone','countRisen','ballAnnounced','ballHeld','ballAct1Done','ballPhase','ballEntered',
             'ballShadowDone','ballGirlComforted','ballNobleDone','act2NightLock','act2MorningDone','act2AliciaWarned',
             'act2MasonEnrolled','castleForemanMet','castleRiddleDeadline','castleSuspicion','castleTruthBits',
             'castleExpelled','castleRiddlesFailed','castleExpelCause','linaCallPending',
             'act2FinaleDone','act3RiddleEntry','act3FailedEntry','act3FailedStage','act3PairDone','act3FinaleDone','act3MadnessAtWall','act3MadnessChainDone',
             'irismondDistrict'].forEach(k => { window[k] = eval(k); });
            if (typeof saveGame === 'function') saveGame();
            if (typeof updateMainCards === 'function') updateMainCards();
            window.ch3DevJump('Акт 3 (не разгадал): церковь — бой с парой', function () {
                if (typeof window.applyAct3FailedBg === 'function') window.applyAct3FailedBg();
                if (typeof window.applyAct3FailedFlood === 'function') window.applyAct3FailedFlood();
                if (typeof updateMainCards === 'function') updateMainCards();
                if (typeof window.act3FailedChurch === 'function') window.act3FailedChurch();
            });
            if (typeof window.switchTab === 'function') window.switchTab('main', document.getElementById('nav-btn-main'));
        };

        // 7h. АКТ 3, ВЕТКА РАЗГАДКИ (12.10): двор замка после побега Мармаса —
        // засада Елены+Фортаса → церковь → записка → леса → бой с безумцем.
        window.forceAct3ElenaDev = function () {
            if (!window.ch3DevBase({ district: 'castle' })) return;
            window.manorIntroDone = true; window.countRisen = true;
            window.ballAnnounced = true; window.ballHeld = true; window.ballAct1Done = true; window.ballPhase = '';
            window.ballEntered = true; window.ballShadowDone = true; window.ballGirlComforted = true;
            window.ballNobleDone = true;
            window.act2NightLock = false; window.act2MorningDone = true; window.act2AliciaWarned = true;
            window.act2MasonEnrolled = true; window.castleForemanMet = true;
            window.castleRiddleDeadline = 0; window.castleSuspicion = 0;
            window.castleTruthBits = 63;
            window.act2FinaleDone = true;
            window.ch3DevResetAct3();
            window.act3RiddleEntry = true; window.act3MarmasChurchDone = true; window.act3MarmasDone = true;
            window.act3FinaleDone = false;
            // Аудит 20.10: флаги финала у края стены тоже сбрасываем — иначе
            // карточка «Крепостная стена» перекрывает все act-3 карточки
            // (ui_cards.js: этот блок заканчивается break'ом).
            window.act3MadnessAtWall = false; window.act3MadnessChainDone = false;
            window.act3DumpStage = 'balcony';
            window.act3HutSceneDone = true; window.act3LightFlood = true;
            window.act3MarmasRunDone = true; window.act3Identity = 'righteous'; window.act3HopeAnswer = 'think';
            window.act3ElenaAmbushDone = false; window.act3GaldikNoteRead = false;
            window.irismondDistrict = 'castle';
            ['manorIntroDone','countRisen','ballAnnounced','ballHeld','ballAct1Done','ballPhase','ballEntered',
             'ballShadowDone','ballGirlComforted','ballNobleDone','act2NightLock','act2MorningDone','act2AliciaWarned',
             'act2MasonEnrolled','castleForemanMet','castleRiddleDeadline','castleSuspicion','castleTruthBits',
             'act2FinaleDone','act3RiddleEntry','act3MarmasChurchDone','act3MarmasDone','act3FinaleDone','act3MadnessAtWall','act3MadnessChainDone',
             'act3DumpStage','act3HutSceneDone','act3LightFlood','act3MarmasRunDone','act3Identity','act3HopeAnswer',
             'act3ElenaAmbushDone','act3GaldikNoteRead','irismondDistrict'].forEach(k => { window[k] = eval(k); });
            if (typeof saveGame === 'function') saveGame();
            if (typeof applyFloodOverlay === 'function') applyFloodOverlay();
            if (typeof updateMainCards === 'function') updateMainCards();
            if (typeof window.switchTab === 'function') window.switchTab('main', document.getElementById('nav-btn-main'));
            window.ch3DevJump('Акт 3 (разгадка): двор замка — засада Елены');
        };

        // 8. Лина: квест активен (секта, вечер)
        window.forceCh3LinaActiveDev = function () {
            if (!window.ch3DevBase({ time: 'evening', district: 'outskirts' })) return;
            window.sectIntroDone = true; window.linaKnifeStage = 'active'; window.linaKnifeLead = false;
            ['sectIntroDone','linaKnifeStage','linaKnifeLead'].forEach(k => { window[k] = eval(k); });
            if (typeof saveGame === 'function') saveGame();
            if (typeof updateMainCards === 'function') updateMainCards();
            window.ch3DevJump('Лина: «Свечные ножи» активен, подсказки нет');
        };

        // 9. Лина: записка в инвентаре (сдача напрямую)
        window.forceCh3LinaNoteDev = function () {
            if (!window.ch3DevBase({ time: 'evening', district: 'outskirts' })) return;
            window.sectIntroDone = true; window.linaKnifeStage = 'note'; window.linaKnifeLead = true;
            window.linaNoteRead = false; window.linaSignatureTorn = false;
            let pInvL = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
            pInvL.consumables = pInvL.consumables || {};
            pInvL.consumables['lina_note'] = (pInvL.consumables['lina_note'] || 0) + 1;
            ['sectIntroDone','linaKnifeStage','linaKnifeLead','linaNoteRead','linaSignatureTorn'].forEach(k => { window[k] = eval(k); });
            if (typeof saveGame === 'function') saveGame();
            if (typeof updateMainCards === 'function') updateMainCards();
            window.ch3DevJump('Лина: записка в инвентаре — идите сдавать');
        };

        // 10. Дурриан: Спенсер ждёт (после дверного отказа, вечер)
        window.forceCh3DurrianActiveDev = function () {
            if (!window.ch3DevBase({ time: 'evening', district: 'outskirts' })) return;
            window.sectIntroDone = true; window.durrianStage = 'active'; window.durrianSpencerRefused = true;
            ['sectIntroDone','durrianStage','durrianSpencerRefused'].forEach(k => { window[k] = eval(k); });
            if (typeof saveGame === 'function') saveGame();
            if (typeof updateMainCards === 'function') updateMainCards();
            window.ch3DevJump('Дурриан: отказ Спенсера получен — Ковеант/няня');
        };

        // 11. Дурриан: правда известна (Джавелинс ждёт в лавке)
        window.forceCh3DurrianTruthDev = function () {
            if (!window.ch3DevBase({ time: 'day', district: 'lower' })) return;
            window.sectIntroDone = true; window.durrianStage = 'truth'; window.durrianNannyAsked = true;
            ['sectIntroDone','durrianStage','durrianNannyAsked'].forEach(k => { window[k] = eval(k); });
            if (typeof saveGame === 'function') saveGame();
            if (typeof updateMainCards === 'function') updateMainCards();
            window.ch3DevJump('Дурриан: тайна известна — Спенсер ждёт (Нижний, день)');
        };

        // === ПОДМЕНЮ «ЧИТЫ ИРИСМУНД» (02.10): все прыжки по ситуациям гл. 3
        // собраны в модалку, чтобы не раздувать основной список читов. ===
        window.openCh3DevMenu = function () {
            try {
                if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
                let modal = document.getElementById('ch3-dev-modal');
                if (!modal) {
                    modal = document.createElement('div');
                    modal.id = 'ch3-dev-modal';
                    modal.style.cssText = 'position:fixed; top:50%; left:50%; transform:translate(-50%, -50%); background:rgba(10, 14, 28, 0.97); border: 2px solid #c8b273; border-radius:8px; padding:16px; z-index:2000; width: 92%; max-width: 430px; max-height: 80vh; overflow-y:auto; box-shadow: 0 0 25px rgba(200,178,115,0.5);';
                    document.body.appendChild(modal);
                }
                const items = [
                    ['', 'К воротам Ирисмунда', 'forceIrismondGateDev', '#7fb7d9'],
                    ['', 'Ко второму зову старосты', 'forceElderCallCh3Dev', '#c8b273'],
                    ['', 'Каспар — кухня открыта', 'forceCh3CookDev', '#e8a04a'],
                    ['', 'Люциан — Иллюминатос ждёт ночи', 'forceCh3IllumDev', '#9fd8ff'],
                    ['', 'Тень над графом — диагноз', 'forceCh3CureDiagnosisDev', '#7fa650'],
                    ['', 'Тень над графом — Лориан согласен', 'forceCh3CureAgreedDev', '#00ff88'],
                    ['', 'Лина — «Свечные ножи» активен', 'forceCh3LinaActiveDev', '#c96a6a'],
                    ['', 'Лина — записка в инвентаре', 'forceCh3LinaNoteDev', '#d4b896'],
                    ['', 'Дурриан — отказ Спенсера', 'forceCh3DurrianActiveDev', '#ff8800'],
                    ['', 'Дурриан — тайна известна', 'forceCh3DurrianTruthDev', '#ffaa44'],
                    ['', 'Алисия объявляет бал', 'forceCh3BallAnnounceDev', '#ffccff'],
                    ['', 'Канун бала (точка невозврата)', 'forceCh3BallEveDev', '#d4af37'],
                    ['', 'Сразу на бал (Штейзер и Люциан расположены)', 'forceCh3BallFriendlyDev', '#ffd700'],
                    ['', 'После бала (обычный)', 'forceCh3PostBallDev', '#c9a6ff'],
                    ['', 'После бала (Штейзер и Люциан расположены)', 'forceCh3PostBallFriendlyDev', '#ffcc88'],
                    ['', 'Барто погиб — раскрытие', 'forceCh3BartoDeadDev', '#cc6666'],
                    ['', 'В замок (каменщик)', 'forceCh3CastleMasonDev', '#d4954a'],
                    ['', 'В замок (архитектор)', 'forceCh3CastleArchitectDev', '#b39ddb'],
                    ['', 'К экзамену (выход от графа, Штейзер расположен)', 'forceCh3ArchExamDev', '#ffd700'],
                    ['', 'Акт 3 — погоня (Мармас → безумец)', 'forceAct3HuntDev', '#7ab8ff'],
                    ['', 'Акт 3 (разгадка) — свалка замка', 'forceAct3DumpDev', '#a8d4ff'],
                    ['', 'Акт 3 (разгадка) — потайная комната церкви', 'forceAct3SecretDev', '#b366ff'],
                    ['', 'Акт 3 (разгадка) — засада Елены на дворе', 'forceAct3ElenaDev', '#c9a0a0'],
                    ['', 'Акт 3 (не разгадал) — богатый район после изгнания', 'forceAct3FailedDev', '#ffb3a0'],
                    ['', 'Акт 3 (не разгадал) — церковь: бой с парой', 'forceAct3PairDev', '#ff8899']
                ];
                let html = `<div style="display:flex; justify-content:space-between; align-items:center; color:#c8b273; font-weight:bold; font-size:1.1rem; margin-bottom:12px;"><span>Читы Ирисмунд</span><span style="cursor:pointer; color:#ff4d4d; font-size:1.4rem;" onclick="window.closeCh3DevMenu()">×</span></div>`;
                html += `<div style="display:flex; flex-direction:column; gap:8px;">`;
                items.forEach(it => {
                    html += `<div onclick="window.closeCh3DevMenu(); if(typeof window['` + it[2] + `'] === 'function') window['` + it[2] + `']();" style="display:flex; align-items:center; gap:10px; background: linear-gradient(180deg, #1a1420, #0d0a10); border:1px solid ` + it[3] + `; border-radius:6px; padding:10px 12px; cursor:pointer;">
                        <span style="font-size:1.2rem;">` + it[0] + `</span>
                        <span style="color:` + it[3] + `; font-weight:bold; font-size:0.9rem;">` + it[1] + `</span>
                    </div>`;
                });
                html += `</div>`;
                modal.innerHTML = html;
                modal.style.display = 'block';
            } catch (e) { console.error('openCh3DevMenu:', e); }
        };

        window.closeCh3DevMenu = function () {
            const m = document.getElementById('ch3-dev-modal');
            if (m) m.style.display = 'none';
        };

        // Чит атласа: открыть все записи. Список unlockedAtlasIds уже входит в сейв,
        // а renderAtlas считает его наравне с сюжетными условиями — отдельный флаг
        // «dev-режим» в состояние добавлять не нужно, всё переживёт перезагрузку.
        window.unlockAllAtlasDev = function () {
            if (!Array.isArray(window.unlockedAtlasIds)) window.unlockedAtlasIds = [];
            (window.atlasData || []).forEach(entry => {
                if (!window.unlockedAtlasIds.includes(entry.id)) window.unlockedAtlasIds.push(entry.id);
            });
            unlockedAtlasIds = window.unlockedAtlasIds;
            let dot = document.getElementById('atlas-notify-dot');
            if (dot) dot.style.display = 'block';
            if (typeof window.renderAtlas === 'function') window.renderAtlas();
            if (typeof saveGame === 'function') saveGame();
            if (typeof showLootAlert === 'function') showLootAlert('<b>Атлас: все записи открыты (Dev)</b>');
        };

        // Телепорт к моменту ВТОРОГО зова старосты (глава 3): мир стоит в
        // Ирисмунде после первой побочки, хрусталь горит «Входящий зов!».
        // Флаги «Хроноворда» сбрасываются — отрезок можно проходить заново.
        window.forceElderCallCh3Dev = function() {
            try {
                if (typeof battleState !== 'undefined' && battleState && battleState.active) return;

                banditDefeated = true; townHallIntroDone = true; weakUndeadKilled = 3; elitePhaseActive = false;
                if (typeof currentEliteBossIndex !== 'undefined') currentEliteBossIndex = 6;
                necromancerIntroDone = true; window.forceNecromancerBattle = false;
                chapter1Complete = true; window.chapter1Complete = true;
                midlockLocked = false; midlockIntroDone = true; midlockSpiritDefeated = true;
                girlEncounterDone = true; aliciaQuestActive = false; spiritsKilledForAlicia = 2;
                aliciaQuestComplete = true; aliciaMidBattleDone = true; invokerEncountered = true;
                aliciaWaitingInMidlock = false; midlockCenterUnlocked = true; aristocratFirstBattleDone = true;
                aristocratDefeated = true; aristocratsKilled = 3; elderAmuletDialogueDone = true;
                bloodsuckerDefeated = true; gerardTownHallUnlocked = true; gerardDefeated = true;
                atTownHallGates = false; townHallIllusionDone = true; isEndingPhase = false;
                fireInterludeDone = true; burningVillageActive = false; elderInfoPending = false;
                beastHuntingUnlocked = true;
                currentLocation = 'irismond'; currentLocationVisual = null;
                irismondIntroDone = true; irismondGateResult = 'passed'; irismondDistrict = 'rich';
                window.hasCommunicationCrystal = true;

                // Момент второго зова: хрусталь тёплый, звонок ещё не принят.
                ch3ElderCallPending = true; ch3ElderCallDone = false;
                // «Хроноворд» с чистого листа, сколько бы ни было пройдено.
                elderChronicleOffered = false; elderChronicleEntered = false;
                elderChronicleDone = false; elderChronicleChoice = '';

                window.banditDefeated = true; window.townHallIntroDone = true; window.weakUndeadKilled = 3;
                window.elitePhaseActive = false; window.currentEliteBossIndex = 6;
                window.necromancerIntroDone = true; window.chapter1Complete = true;
                window.midlockLocked = false; window.midlockIntroDone = true; window.midlockSpiritDefeated = true;
                window.girlEncounterDone = true; window.aliciaQuestActive = false; window.spiritsKilledForAlicia = 2;
                window.aliciaQuestComplete = true; window.aliciaMidBattleDone = true; window.invokerEncountered = true;
                window.aliciaWaitingInMidlock = false; window.midlockCenterUnlocked = true;
                window.aristocratFirstBattleDone = true; window.aristocratDefeated = true; window.aristocratsKilled = 3;
                window.elderAmuletDialogueDone = true; window.bloodsuckerDefeated = true;
                window.gerardTownHallUnlocked = true; window.gerardDefeated = true;
                window.atTownHallGates = false; window.townHallIllusionDone = true; window.isEndingPhase = false;
                window.fireInterludeDone = true; window.burningVillageActive = false; window.elderInfoPending = false;
                window.beastHuntingUnlocked = true;
                window.currentLocation = 'irismond'; window.currentLocationVisual = null;
                window.irismondIntroDone = true; window.irismondGateResult = 'passed'; window.irismondDistrict = 'rich';
                window.ch3ElderCallPending = true; window.ch3ElderCallDone = false;
                window.elderChronicleOffered = false; window.elderChronicleEntered = false;
                window.elderChronicleDone = false; window.elderChronicleChoice = '';

                if (typeof saveGame === 'function') saveGame();
                if (typeof updateMainCards === 'function') updateMainCards();
                if (typeof updateShopUI === 'function') updateShopUI();
                window.updateDynamicBackground();
                window.playCurrentHubMusic();
                if (typeof showLootAlert === 'function') {
                    showLootAlert(`<b>Хрусталь связи тёплый...</b><br><small>Староста пытается дозваться — в меню «Персонаж» у кристалла связи горит «Входящий зов!».</small>`);
                }
            } catch (e) { console.error('forceElderCallCh3Dev:', e); }
        };

        // === АУДИТ 23.11: дев-прыжки должны работать ДАЖЕ ИЗ БОЯ ===
        // Раньше каждая force*Dev-функция молча возвращалась, если battleState.active,
        // а панель читов жила в tab-main и при открытом tab-battle имела нулевой
        // прямоугольник — реальный клик по кнопке ни к чему не приводил.
        window.__devAbortBattle = function () {
            try {
                if (!window.battleState || !window.battleState.active) return false;
                if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
                window.battleState.active = false;
                window.battleState.ended = true;
                if (typeof window.endBattleView === 'function') window.endBattleView();
                return true;
            } catch (e) { console.error('__devAbortBattle:', e); return false; }
        };

        (function wrapDevJumps() {
            Object.keys(window).forEach(function (name) {
                if (!(name.indexOf('force') === 0 && /Dev$/.test(name)) && name !== 'openCh3DevMenu') return;
                const original = window[name];
                if (typeof original !== 'function' || original.__devBattleWrapped) return;
                const wrapped = function () {
                    window.__devAbortBattle();
                    return original.apply(this, arguments);
                };
                wrapped.__devBattleWrapped = true;
                window[name] = wrapped;
            });
        })();


