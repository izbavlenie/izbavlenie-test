// ============================================================================
// АКТ 3 — ВЕТКА РАЗГАДКИ: СВАЛКА → ДВОР → БАЛКОН → ГОРОД (канон 11.10).
//
// Разгадавший тайну замка (собрал ≥4 осколка, прошёл финал акта 2) после
// занавеса «КОНЕЦ ВТОРОГО АКТА» просыпается на свалке замка, выбирается наверх
// через задний двор на балкон, откуда видит, что Галдик кастует «Свет
// Гвендины» — заклинание, способное стереть город. Дальше развилка:
//   • залезть на леса церкви → бой с безумцем (galdik_madness, 9900 HP);
//   • вылезти в город → линейный залитый светом маршрут до хижины алхимика
//     (Льюис + Мармас + Алхимик), где — последняя подготовка и выбор
//     идентичности, — а затем обратный марш через Нижний/богатый к замку, где
//     Мармас убегает внутрь (стоп-точка ветки).
//
// Отличие от старого акта 3 («Развалины храма»): там Мармас — враг и гибнет.
// Здесь он жив, союзник, перехватывает игрока на пороге потайной комнаты
// церкви ДО финала (см. story_act2.js startAct3ChurchMarmas) и после боя уходит.
//
// Зависимости: story_act2.js (be-движок локальный, galdik_fake/galdik_madness
// бои, act3MarmasDone), story_time.js (ch3GoDistrict/ch3TimeOfDay).
// Грузится ПОСЛЕ story_act2.js.
// ============================================================================

(function () {

    // be-движок перенесён в story_be.js

    // ==========================================================================
    // === 1. ХАБ СВАЛКИ / ДВОРА / БАЛКОНА (паттерн openManorHub) ===
    // dumpHubActive — runtime-only флаг (не сериализуется, как castleTierHubActive).
    // act3DumpStage: 'dump' → 'looked' → 'yard' → 'balcony'.
    // ==========================================================================

    window.openAct3DumpHub = function () {
        try {
            window.closeDialogueView(true);
            window.dumpHubActive = true;
            window.manorHubActive = false;
            window.alchemyHubActive = false;
            window.sectHubActive = false;
            window.castleTierHubActive = '';
            // Чеклист 3.6 (16.10): карточка свалки живёт в РАЙОНЕ ЗАМКА
            // (ui_cards: ch3District === 'castle'). После занавеса акта 2 игрок
            // попадал на свалку с прежним районом — карточки рендерились не от
            // того района (свалка невидима, видны карточки чужого района).
            window.irismondDistrict = 'castle';
            if (!window.act3DumpStage) window.act3DumpStage = 'dump';
            let nav = document.querySelector('.bottom-nav');
            if (nav) nav.style.display = 'none';
            let menu = document.querySelector('#tab-main .menu-list');
            if (menu) menu.style.display = 'none';
            applyDumpBg();
            if (typeof updateMainCards === 'function') updateMainCards();
            // Монолог Румиса на свалке — без карточки «Осмотреться»: стартует сам
            // при первом попадании (stage ещё 'dump', не 'looked').
            if ((!window.act3DumpStage || window.act3DumpStage === 'dump') && typeof window.act3DumpLook === 'function') {
                setTimeout(function () { window.act3DumpLook(); }, 80);
            }
        } catch (e) { console.error('openAct3DumpHub:', e); if (typeof window.showGlobalNav === 'function') window.showGlobalNav(); }
    };

    window.closeAct3DumpHub = function () {
        try {
            window.dumpHubActive = false;
            let nav = document.querySelector('.bottom-nav');
            if (nav) nav.style.display = 'flex';
            let menu = document.querySelector('#tab-main .menu-list');
            if (menu) menu.style.display = '';
            const hub = document.getElementById('game-hub');
            if (hub) hub.style.background = '';
            if (typeof updateMainCards === 'function') updateMainCards();
        } catch (e) { console.error('closeAct3DumpHub:', e); if (typeof window.showGlobalNav === 'function') window.showGlobalNav(); }
    };

    // Фон хаба по стадии восхождения (inline: updateDynamicBackground про него
    // не знает и не перетирает, т.к. время в акте 3 не двигается штатно).
    function applyDumpBg() {
        const hub = document.getElementById('game-hub');
        if (!hub) return;
        const st = window.act3DumpStage || 'dump';
        if (st === 'dump') {
            hub.style.background = 'linear-gradient(180deg, #2a2a2e 0%, #1a1a1c 40%, #101012 100%)';
        } else if (st === 'looked' || st === 'yard') {
            hub.style.background = 'linear-gradient(180deg, #23232a 0%, #16161a 60%, #0c0c0f 100%)';
        } else if (st === 'balcony') {
            // Задний балкон: небо залито аномальным светом Гвендины.
            hub.style.background = 'radial-gradient(ellipse at 50% 0%, rgba(255,250,220,0.55) 0%, rgba(200,180,120,0.25) 35%, rgba(20,18,14,0.95) 75%), linear-gradient(180deg, #3a3428 0%, #14120e 100%)';
        }
    }

    // --- Действия хаба (вызываются кнопками из ui_cards.js) ---

    window.act3DumpLook = function () {
        try {
            if (!beBegin()) return;
            beBg('rgba(10, 10, 12, 0.96)');
            beClear();
            if (!window.act3DumpStage || window.act3DumpStage === 'dump') {
                beHero('— (Голова раскалывается. Тело ноет, будто меня вывернуло наизнанку.) Неплохо, Румис, неплохо... Не стоило мне лезть в эту аномалию.');
                beBtn('...', () => {
                    window.act3DumpStage = 'looked';
                    if (typeof act3DumpStage !== 'undefined') act3DumpStage = 'looked';
                    beSave();
                    beClose();
                });
            } else {
                beHero('— Свалка замка: строительный мусор, битый камень, щепки. Запах пыли и дыма. Наверх, к краю свалки, ведёт деревянная лестница.');
                beBtn('Отойти', () => beClose());
            }
        } catch (e) { console.error('act3DumpLook:', e); }
    };

    // Лестница: dump/looked → yard, yard → balcony (с репликой «Да что за дела?»).
    window.act3DumpClimb = function () {
        try {
            const st = window.act3DumpStage || 'dump';
            if (st === 'dump' || st === 'looked') {
                window.act3DumpStage = 'yard';
                if (typeof act3DumpStage !== 'undefined') act3DumpStage = 'yard';
                beSave();
                window.openAct3DumpHub();
                return;
            }
            if (st === 'yard') {
                if (!beBegin()) return;
                beBg('rgba(12, 12, 16, 0.94)');
                beClear();
                beHero('— (Забираюсь по лестнице задней стены. Воздух дрожит и светится, будто над ним раскалённое стекло.) Да что здесь происходит?');
                beBtn('...', () => {
                    window.act3DumpStage = 'balcony';
                    if (typeof act3DumpStage !== 'undefined') act3DumpStage = 'balcony';
                    beSave();
                    beClose();
                });
                return;
            }
        } catch (e) { console.error('act3DumpClimb:', e); }
    };

    // Реплика на балконе: Галдик кастует Свет Гвендины.
    window.act3BalconyLook = function () {
        try {
            if (!beBegin()) return;
            beBg('linear-gradient(180deg, rgba(255,250,220,0.35) 0%, rgba(30,26,18,0.92) 60%)');
            beClear();
            beNarr('С заднего балкона видно весь Ирисмунд — и небо над замком. Оно горит. Не заря, не пожар: ровный, слепящий столб света поднимается из недостроенного собора вверх, расползаясь по краям города.');
            beBtn('...', () => window.showAct3BalconyStep(2));
        } catch (e) { console.error('act3BalconyLook:', e); }
    };

    window.showAct3BalconyStep = function (step) {
        try {
            if (!beBegin()) return;
            beClear();
            if (step === 2) {
                const knowsLight = window.linaKnifeStage && window.linaKnifeStage !== '';
                beHero('— Галдик уже воззвал к ' + (knowsLight ? '«Свету Гвендины» — колдовству, что выжигает целый город' : 'чему-то, от чего может не остаться ни камня на камне') + '. Неужели он и правда обезумел?');
                beBtn('...', () => window.showAct3BalconyStep(3));
            } else if (step === 3) {
                beNarr('Свет густеет. Дальше, внизу, город уже двинулся: слышны крики, звон разбитого стекла, топот. У кого-то есть минуты. У кого-то — секунды.');
                beBtn('Отойти от перил', () => beClose());
            }
        } catch (e) { console.error('showAct3BalconyStep:', e); }
    };

    // Выход в город: балкон → замок → богатый район → ... → окраины (хижина).
    // Флуд включается сразу: дома закрыты, движение только вперёд.
    window.act3GoCity = function () {
        try {
            window.act3LightFlood = true;
            if (typeof act3LightFlood !== 'undefined') act3LightFlood = true;
            window.closeAct3DumpHub();
            applyFloodOverlay();
            // Спуск с балкона: выход в город через окраины — там хижина
            // алхимика (Льюис+Мармас+Алхимик). Дальше линейно: окраины →
            // Нижний → богатый → замок (Мармас убегает внутрь).
            window.irismondDistrict = 'outskirts';
            if (typeof irismondDistrict !== 'undefined') irismondDistrict = 'outskirts';
            if (typeof updateMainCards === 'function') updateMainCards();
            // Аудит 22.11: beSave() был ДО смены района — F5 сразу после выхода
            // возвращал castle при act3LightFlood=true, и карточек движения не было.
            beSave();
            if (typeof showLootAlert === 'function') {
                showLootAlert('<b>Свет Гвендины заливает город</b><br><small>Вы вышли на окраины. Хижина алхимика ещё открыта — загляните, пока не поздно.</small>');
            }
        } catch (e) { console.error('act3GoCity:', e); }
    };

    // Леса церкви → бой с безумцем.
    // Реальный путь к galdik_madness — act3ClimbScaffolds
    // (церковь Гвендины → «Лестница на леса»), см. §6 чеклиста.

    // ==========================================================================
    // === 2. ФЛУД-СВЕТ: оверлей + линейные выходы районов ===
    // ==========================================================================

    // Оверлей света Гвендины: фиксированный градиент поверх всего, интенсивность
    // по району (окраины слабее, богатый — слепит). pointer-events:none.
    window.applyFloodOverlay = function () {
        try {
            if (!window.act3LightFlood) {
                const old = document.getElementById('act3-flood-overlay');
                if (old && old.parentNode) old.parentNode.removeChild(old);
                return;
            }
            let ov = document.getElementById('act3-flood-overlay');
            if (!ov) {
                ov = document.createElement('div');
                ov.id = 'act3-flood-overlay';
                ov.style.cssText = 'position:fixed; inset:0; pointer-events:none; z-index:900; transition: opacity 0.8s ease, background 0.8s ease;';
                document.body.appendChild(ov);
            }
            const d = window.irismondDistrict || 'rich';
            if (d === 'outskirts') {
                ov.style.background = 'linear-gradient(180deg, rgba(255,248,220,0.10) 0%, rgba(255,248,220,0.04) 55%, rgba(0,0,0,0.25) 100%)';
            } else if (d === 'lower') {
                ov.style.background = 'linear-gradient(180deg, rgba(255,248,220,0.22) 0%, rgba(255,248,220,0.10) 60%, rgba(0,0,0,0.2) 100%)';
            } else if (d === 'rich') {
                ov.style.background = 'linear-gradient(180deg, rgba(255,250,230,0.45) 0%, rgba(255,248,220,0.22) 55%, rgba(40,36,24,0.35) 100%)';
            } else {
                ov.style.background = 'linear-gradient(180deg, rgba(255,250,230,0.55) 0%, rgba(255,248,220,0.30) 60%, rgba(20,18,12,0.55) 100%)';
            }
            ov.style.opacity = '1';
        } catch (e) { console.error('applyFloodOverlay:', e); }
    };

    // Вспышка при входе в богатый район («слепит игрока»).
    window.act3FloodFlash = function () {
        try {
            const f = document.createElement('div');
            f.style.cssText = 'position:fixed; inset:0; background:#fffdf2; z-index:950; pointer-events:none; opacity:1; transition: opacity 1.6s ease;';
            document.body.appendChild(f);
            requestAnimationFrame(() => { f.style.opacity = '0'; });
            setTimeout(() => { if (f.parentNode) f.parentNode.removeChild(f); }, 1800);
        } catch (e) { console.error('act3FloodFlash:', e); }
    };

    // ==========================================================================
    // === 3. ХИЖИНА АЛХИМИКА: Льюис + Мармас + Алхимик (последняя подготовка) ===
    // ==========================================================================

    // Вход в хижину: сцена-диалог (до выбора идентичности), затем ХАБ с карточками.
    window.openAct3Hut = function () {
        try {
            if (window.act3HutLeft) return;
            if (window.act3HutSceneDone) { window.openAct3HutHub(); return; }
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg("rgba(8, 10, 12, 0.96)");
            beClear();
            const knowsSectHut = (window.linaKnifeStage && window.linaKnifeStage !== '') || (window.bartoStage && window.bartoStage !== '') || window.bartoDead || (window.durrianStage && window.durrianStage !== '');
            beNarr('Хижина алхимика. Дверь не заперта — внутри тесно, душно и пахнет травами. Трое: Алхимик у печки, ' + (knowsSectHut ? 'Льюис' : 'седой старик') + ' у стены, Мармас — посреди, без маски. Они ждали меня.');
            beBtn('...', () => window.showAct3HutStep(2));
        } catch (e) { console.error('openAct3Hut:', e); }
    };

    window.showAct3HutStep = function (step) {
        try {
            if (!beBegin()) return;
            beClear();
            // Ветка имён: Барто спас и одолел Кассиана → Избавитель знает
            // Кассиана и Джавелинса (Спенсера). Иначе имена ему чужды.
            const knowsNames = (window.bartoStage === 'done' && !window.bartoDead);
            if (step === 2) {
                const knowsSectHut = (window.linaKnifeStage && window.linaKnifeStage !== '') || (window.bartoStage && window.bartoStage !== '') || window.bartoDead || (window.durrianStage && window.durrianStage !== '');
                if (knowsSectHut) {
                    beSay('icons/sect_lewis.png', '', '#b366ff', 'Льюис', '— Избавитель. Я отправил ' + (window.bartoDead ? 'Дурриана и Лину прочь — подальше от города. Барто... его больше нет.' : 'Дурриана, Лину и Барто прочь — подальше от города.') + ' Свет Гвендины я сдержу до последнего. Обычные люди успеют спастись. Это всё, что я могу.');
                } else {
                    beSay('icons/sect_lewis.png', '', '#b366ff', 'Старик', '— Избавитель. Льюис я. Мы, ушедшие от света, держались окраин — я отправил своих прочь, подальше от города. Свет Гвендины я сдержу до последнего. Обычные люди успеют спастись. Это всё, что я могу.');
                }
                beBtn('...', () => window.showAct3HutStep(3));
            } else if (step === 3) {
                beHero('— (Гнев сжимает горло.) А люди? Он ведь выжигает и их... Ради чего?! Ради боя со мной?');
                beBtn('...', () => window.showAct3HutStep(4));
            } else if (step === 4) {
                beSay('icons/marmas.jpg', '', '#b366ff', 'Мармас', '— Галдик давно не в себе. Когда он послал меня на бой с тобой, то велел только собрать сведения. Ни приговора, ни пленения. Только сведения.');
                beBtn('...', () => window.showAct3HutStep(5));
            } else if (step === 5) {
                beSay('icons/marmas.jpg', '', '#b366ff', 'Мармас', '— А то, что творится сейчас, означает одно: он не хочет, чтобы ты выжил. Про честную дуэль он уже не помнит. Теперь он выжигает всё подряд.');
                beBtn('...', () => window.showAct3HutStep(6));
            } else if (step === 6) {
                beSay('icons/marmas.jpg', '', '#b366ff', 'Мармас', '— И я отправил ' + (window.bartoDead ? 'Джавелинса' : 'Кассиана с Джавелинсом') + ' прочь — как старший из Свечных Ножей. Прежде чем он начал этот обряд.');
                if (knowsNames) {
                    beBtn('...', () => window.showAct3HutStep(7));
                } else {
                    beBtn('...', () => window.showAct3HutStep(9));
                }
            } else if (step === 7) {
                beHero('— Даже несмотря на то, что они творили — я не хочу их смерти.');
                beBtn('...', () => window.showAct3HutStep(8));
            } else if (step === 8) {
                beSay('icons/marmas.jpg', '', '#b366ff', 'Мармас', '(Кивает.) — И я тоже.');
                beBtn('...', () => window.showAct3HutStep(10));
            } else if (step === 9) {
                beHero('— А это кто такие?');
                beBtn('...', () => window.showAct3HutStep(91));
            } else if (step === 91) {
                beSay('icons/marmas.jpg', '', '#b366ff', 'Мармас', '— Неважно. Сейчас это совсем не важно.');
                beBtn('...', () => window.showAct3HutStep(10));
            } else if (step === 10) {
                beSay('icons/alchemist.png', '', '#7ec8a0', 'Алхимик', '— Меня вот что мучает, Избавитель: все зовут тебя спасителем, а я вижу человека, который сам не знает, кто он. И почему Галдик готов сжечь город ради боя с тобой?');
                beBtn('Я — Избавитель. Меня звали Румис...', () => window.showAct3HutStep(11), '#aaffaa');
                beBtn('Я просто тот, кто проходил мимо этого города', () => window.showAct3HutStep(12), '#ff9c6b');
            } else if (step === 11) {
                if (window.act3Identity) { window.showAct3HutStep(window.act3Identity === 'righteous' ? 13 : 14); return; }
                window.act3Identity = 'righteous';
                if (typeof act3Identity !== 'undefined') act3Identity = 'righteous';
                window.playerRighteousness = (window.playerRighteousness || 0) + 1;
                if (typeof playerRighteousness !== 'undefined') playerRighteousness = window.playerRighteousness;
                beSave();
                beHero('— Я — Избавитель. Меня звали Румис, но сейчас моё имя совсем неважно. И я избавлю этот город от безумия Галдика.');
                beBtn('...', () => window.showAct3HutStep(13));
            } else if (step === 12) {
                if (window.act3Identity) { window.showAct3HutStep(window.act3Identity === 'righteous' ? 13 : 14); return; }
                window.act3Identity = 'apostate';
                if (typeof act3Identity !== 'undefined') act3Identity = 'apostate';
                window.playerApostasy = (window.playerApostasy || 0) + 1;
                if (typeof playerApostasy !== 'undefined') playerApostasy = window.playerApostasy;
                beSave();
                beHero('— Я просто тот, кто проходил мимо этого города.');
                beBtn('...', () => window.showAct3HutStep(14));
            } else if (step === 13) {
                beSay('icons/alchemist.png', '', '#7ec8a0', 'Алхимик', '(Хмыкает, но в глазах — уважение.) — Ага. Давно это подозревал. Ладно, Избавитель. Пока небо ещё держится — бери с полок всё, что унесёшь. Не хватало, чтобы ты пошёл наверх с пустыми руками.');
                beBtn('...', () => {
                    window.act3HutSceneDone = true;
                    if (typeof act3HutSceneDone !== 'undefined') act3HutSceneDone = true;
                    beSave();
                    window.openAct3HutHub();
                });
            } else if (step === 14) {
                beSay('icons/alchemist.png', '', '#7ec8a0', 'Алхимик', '(Хмыкает.) — Значит, скрываешь? Могу понять. В наше время каждый прячет что-то. Ладно. Пока небо ещё держится — бери с полок всё, что унесёшь. В котле мне это уже ни к чему.');
                beBtn('...', () => {
                    window.act3HutSceneDone = true;
                    if (typeof act3HutSceneDone !== 'undefined') act3HutSceneDone = true;
                    beSave();
                    window.openAct3HutHub();
                });
            }
        } catch (e) { console.error('showAct3HutStep:', e); }
    };

    // ХАБ ХИЖИНЫ (паттерн openAct3DumpHub): карточки зелья/инквизиция/Льюис/выход.
    // Диалог — только сцена до выбора идентичности; меню — карточки в #main-cards-section.
    window.openAct3HutHub = function () {
        try {
            window.closeDialogueView(true);
            window.hutHubActive = true;
            window.dumpHubActive = false;
            window.manorHubActive = false;
            window.alchemyHubActive = false;
            window.sectHubActive = false;
            window.castleTierHubActive = '';
            window.irismondDistrict = 'outskirts';
            if (typeof irismondDistrict !== 'undefined') irismondDistrict = 'outskirts';
            let nav = document.querySelector('.bottom-nav');
            if (nav) nav.style.display = 'none';
            let menu = document.querySelector('#tab-main .menu-list');
            if (menu) menu.style.display = 'none';
            const hub = document.getElementById('game-hub');
            if (hub) hub.style.background = 'radial-gradient(ellipse at 50% 80%, rgba(120,90,40,0.45) 0%, rgba(20,16,10,0.96) 55%), linear-gradient(180deg, #2a2218 0%, #120e08 100%)';
            if (typeof applyFloodOverlay === 'function') applyFloodOverlay();
            if (typeof updateMainCards === 'function') updateMainCards();
        } catch (e) { console.error('openAct3HutHub:', e); if (typeof window.showGlobalNav === 'function') window.showGlobalNav(); }
    };

    window.closeAct3HutHub = function () {
        try {
            window.hutHubActive = false;
            let nav = document.querySelector('.bottom-nav');
            if (nav) nav.style.display = 'flex';
            let menu = document.querySelector('#tab-main .menu-list');
            if (menu) menu.style.display = '';
            const hub = document.getElementById('game-hub');
            if (hub) hub.style.background = '';
            if (typeof updateMainCards === 'function') updateMainCards();
        } catch (e) { console.error('closeAct3HutHub:', e); if (typeof window.showGlobalNav === 'function') window.showGlobalNav(); }
    };

    // Совместимость: старые вызовы меню уводят в хаб.
    window.showAct3HutMenu = function () { window.openAct3HutHub(); };

    // Зелья: минимальный набор через существующий buyPotion.
    // Чеклист 3.1 (16.10): buyPotion('potion_heal') не существует (в таблице
    // potion_big_heal — и за алмазы), кнопка была мертвой. Хижина продаёт за
    // золото по ценникам из подписей — своя локальная покупка.
    window.buyAct3HutPotion = function (id, price) {
        try {
            if ((window.playerGold || 0) < price) {
                if (typeof window.showLootAlert === 'function') window.showLootAlert(`Недостаточно золота! Требуется ${price} золота.`);
                return;
            }
            window.playerGold = (window.playerGold || 0) - price;
            let pInvH = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
            pInvH.consumables = pInvH.consumables || {};
            pInvH.consumables[id] = (pInvH.consumables[id] || 0) + 1;
            if (typeof saveGame === 'function') saveGame();
            if (typeof window.updateResourceUI === 'function') window.updateResourceUI();
            if (typeof window.renderInventory === 'function') window.renderInventory();
            let infoH = ((typeof itemsDB !== 'undefined') ? itemsDB : (window.itemsDB || {}))[id] || { name: 'Зелье', icon: 'icons/card_alchemy.png', emoji: '' };
            let infoHIcon = (typeof window.renderEntityIcon === 'function') ? window.renderEntityIcon(infoH, '1.3rem') : '';
            if (typeof window.showLootAlert === 'function') window.showLootAlert(`<b>УСПЕШНАЯ ПОКУПКА!</b><br><br>Получено: ${infoHIcon} <b>${infoH.name}</b>`);
        } catch (e) { console.error('buyAct3HutPotion:', e); }
    };
    window.showAct3HutPotions = function () {
        try {
            if (!beBegin()) return;
            beBg("rgba(8, 10, 12, 0.96)");
            beClear();
            const gold = window.playerGold || 0;
            beSay('icons/alchemist.png', '', '#7ec8a0', 'Алхимик', '— Бери, пока не поздно. (Золото: ' + gold + '.)');
            beBtn('Малое зелье лечения (100з)', () => { window.buyAct3HutPotion('potion_small_heal', 100); window.showAct3HutPotions(); });
            beBtn('Зелье исцеления (350з)', () => { window.buyAct3HutPotion('potion_big_heal', 350); window.showAct3HutPotions(); });
            beBtn('Назад', () => window.showAct3HutMenu());
        } catch (e) { console.error('showAct3HutPotions:', e); }
    };

    // Вещи инквизиции: заглушка (ассортимент допишем позже).
    window.showAct3HutInquisition = function () {
        try {
            if (!beBegin()) return;
            beBg("rgba(8, 10, 12, 0.96)");
            beClear();
            beSay('icons/sect_lewis.png', '', '#b366ff', 'Льюис', '— (Он снимает со стены потрёпанный кожаный мешок и ставит перед тобой.) Инквизиция своё дело знала. Святая вода, освящённая сталь, обереги от безумия. Бери, что нужно — дальше всё равно некуда.');
            beBtn('Назад', () => window.showAct3HutMenu());
        } catch (e) { console.error('showAct3HutInquisition:', e); }
    };

    // Секрет Льюиса: инквизитор, приведший Галдика в храм; просит дать надежду.
    window.showAct3HutLewis = function () {
        try {
            if (!beBegin()) return;
            beBg("rgba(8, 10, 12, 0.96)");
            beClear();
            if (window.act3HopeAnswer) {
                beSay('icons/sect_lewis.png', '', '#b366ff', 'Льюис', '— Спасибо. Что бы ты ни решил там, наверху — просто дай ему надежду. Этого будет достаточно.');
                beBtn('Назад', () => window.showAct3HutMenu());
                return;
            }
            beSay('icons/sect_lewis.png', '', '#b366ff', 'Льюис', '— (Голос тише.) Избавитель, я скажу тебе кое-что. Я был одним из тех инквизиторов, которые привели Галдика в храм Гвендины — на испытание. После него в мальчике что-то сломалось.');
            beBtn('...', () => window.showAct3HutLewisStep(2));
        } catch (e) { console.error('showAct3HutLewis:', e); }
    };

    window.showAct3HutLewisStep = function (step) {
        try {
            if (!beBegin()) return;
            beClear();
            if (step === 2) {
                beSay('icons/sect_lewis.png', '', '#b366ff', 'Льюис', '— Я крайне жалею, что не ворвался в тот храм и не остановил испытание. Но раз я не смог тогда — прошу тебя. Нет, не спасти его. Дай ему надежду перед смертью — что всё это прошло не зря.');
                beBtn('Я подумаю', () => {
                    window.act3HopeAnswer = 'think';
                    if (typeof act3HopeAnswer !== 'undefined') act3HopeAnswer = 'think';
                    beSave();
                    window.showAct3HutLewisStep(3);
                }, '#aaffaa');
            } else if (step === 3) {
                beHero('— Я подумаю.');
                beBtn('...', () => window.showAct3HutLewis());
            }
        } catch (e) { console.error('showAct3HutLewisStep:', e); }
    };

    // Выход из хижины: в окраинах хаба больше нет — только ворота в Нижний.
    window.act3LeaveHut = function () {
        try {
            // Флаг ставится ДО closeAct3HutHub(): он вызывает updateMainCards(),
            // иначе хаб перерисуется со старой карточкой «Хижина алхимика».
            window.act3HutLeft = true;
            // Чеклист 3.2 (16.10): синхронизация голой var — иначе saveGame
            // сериализует false и хижина доступна повторно после загрузки.
            if (typeof act3HutLeft !== 'undefined') act3HutLeft = true;
            window.closeAct3HutHub();
            if (typeof saveGame === 'function') saveGame();
            if (typeof showLootAlert === 'function') {
                showLootAlert('<b>Вы вышли из хижины</b><br><small>Окраины больше не откроются. Единственный путь — ворота в Нижний Ирисмунд.</small>');
            }
        } catch (e) { console.error('act3LeaveHut:', e); }
    };

    // ==========================================================================
    // === 4. ВОЗВРАТ К ЗАМКУ: Мармас убегает → засада Елены → церковь → леса ===
    // ==========================================================================

    // Вызывается при первом входе в замок при флуде, если хижина отыграна.
    window.startAct3MarmasRunoff = function () {
        try {
            if (window.act3MarmasRunDone) return false;
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return false;
            if (!beBegin()) return false;
            beBg('rgba(255, 250, 230, 0.35), rgba(10, 10, 14, 0.9)');
            beClear();
            beSay('icons/marmas.jpg', '', '#b366ff', 'Мармас', '— Нет. Я не буду сидеть сложа руки, пока он сжигает город. Я попробую уговорить Галдика сам. Слышишь? Его ещё можно спасти!');
            beBtn('...', () => window.showAct3MarmasRunoffStep(2));
            return true;
        } catch (e) { console.error('startAct3MarmasRunoff:', e); return false; }
    };

    window.showAct3MarmasRunoffStep = function (step) {
        try {
            if (!beBegin()) return;
            beClear();
            if (step === 2) {
                beHero('— Подожди!');
                beBtn('...', () => window.showAct3MarmasRunoffStep(3));
            } else if (step === 3) {
                beNarr('Но Мармас уже убегает в замок — к свету, к безумию, к тому, до кого ещё можно попытаться достучаться. Я остаюсь один во дворе замка.');
                beBtn('...', () => {
                    window.act3MarmasRunDone = true;
                    if (typeof act3MarmasRunDone !== 'undefined') act3MarmasRunDone = true;
            window.irismondDistrict = 'castle';
            // БАГ (аудит 20.10): не хватало bare-sync (saveGame читает голую
            // var irismondDistrict) — район не переживал перезагрузку.
            if (typeof irismondDistrict !== 'undefined') irismondDistrict = 'castle';
                    if (typeof irismondDistrict !== 'undefined') irismondDistrict = 'castle';
                    beSave();
                    beClose();
                    if (typeof applyFloodOverlay === 'function') applyFloodOverlay();
                    if (typeof updateMainCards === 'function') updateMainCards();
                });
            }
        } catch (e) { console.error('showAct3MarmasRunoffStep:', e); }
    };

    // --- Засада у ворот: инквизиторы + Елена с Фортасом (канон 12.10) ---
    // Елена называет Избавителя «наш работающий каменщик» / «наш любопытный
    // архитектор» по пути в акте 2. План: Свет Гвендины оставит руины, замок
    // уцелеет, Елена+Фортас правят вместо Генриха, Избавитель должен умереть
    // от безумного Галдика — мол, не разболтает правду о Ноксе. Локации замка
    // вокруг неё «сворачиваются» (сдвиг фона) — она оставляет игрока перед
    // церковью.
    window.startAct3ElenaAmbush = function () {
        try {
            if (window.act3ElenaAmbushDone) return false;
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return false;
            if (!beBegin()) return false;
            beBg('rgba(12, 10, 16, 0.96)');
            beClear();
                beNarr('Я едва пересек черту двора, как из тени вышки выступили двое в рясах — руки в петлицы. Инквизиторы. Печати на запястьях. Они не бьют — скручивают: быстро, отработанно, молча.');
            beBtn('...', () => window.showAct3ElenaAmbushStep(2));
            return true;
        } catch (e) { console.error('startAct3ElenaAmbush:', e); return false; }
    };

    window.showAct3ElenaAmbushStep = function (step) {
        try {
            if (!beBegin()) return;
            beClear();
            // Каменщик / архитектор — по ветке акта 2.
            const viArch = window.act2ArchitectAgreed && window.archExamDone;
            const elIcon = 'icons/elena_visterion_mocking.png'; // засада: взвешивающая улыбка, «Избавителю надо умереть»
            const foIcon = 'icons/fortas_visterion.png';
            if (step === 2) {
                // Локации сворачиваются: фон сдвигается к церкви с каждым шагом.
                beBg('radial-gradient(ellipse at 50% 30%, rgba(80,60,110,0.35) 0%, rgba(10,8,14,0.97) 70%)');
                beSay(elIcon, '', '#d8b4fe', 'Елена Вистерион', viArch
                    ? '— Наш любопытный архитектор. (Улыбается — тем самым взвешивающим взглядом, которым осматривают товар.) Странно: ты всегда лез не в своё.'
                    : '— Наш работающий каменщик. (Улыбается — тем самым взвешивающим взглядом, которым осматривают товар.) Странно: ты всегда лез не в своё.');
                beBtn('Ярость', () => window.showAct3ElenaAmbushStep(3), '#ff9c6b');
            } else if (step === 3) {
                beHero('— (Руки в петлицах держат крепко. Ярость рвёт изнутри.) Отпусти! Что вы тут затеяли?!');
                beBtn('...', () => window.showAct3ElenaAmbushStep(4));
            } else if (step === 4) {
                beBg('radial-gradient(ellipse at 50% 50%, rgba(120,90,160,0.4) 0%, rgba(10,8,14,0.97) 65%)');
                beSay(elIcon, '', '#d8b4fe', 'Елена Вистерион', '— Затеяли? Мы всего лишь считаем. Если Галдик использует Свет Гвендины — Ирисмунд ляжет в руинах. Уцелеет, пожалуй, только замок.');
                beBtn('...', () => window.showAct3ElenaAmbushStep(5));
            } else if (step === 5) {
                beSay(foIcon, '', '#a89060', 'Фортас Вистерион', '— Дрянь на окраинах наконец сдохнет. А заодно Генриху Ирисмунду не оправдаться перед жителями за то, что здесь случилось.');
                beBtn('...', () => window.showAct3ElenaAmbushStep(6));
            } else if (step === 6) {
                beBg('radial-gradient(ellipse at 50% 70%, rgba(160,120,200,0.45) 0%, rgba(10,8,14,0.97) 60%)');
                beSay(elIcon, '', '#d8b4fe', 'Елена Вистерион', '— Значит, править городом будем только мы с Фортасом — исправив ошибку сестры, оставившей власть Генриху. (Пауза.) Ну а Избавителю надо умереть, чтобы он не разболтал никому правду о Ноксе.');
                beBtn('...', () => window.showAct3ElenaAmbushStep(7));
            } else if (step === 7) {
                beSay(foIcon, '', '#a89060', 'Фортас Вистерион', '— И в убийстве тебе как раз поможет обезумевший Галдик. (Инквизиторы разжимают руки — но дверь церкви уже распахнута.)');
                beBtn('...', () => window.showAct3ElenaAmbushStep(8));
            } else if (step === 8) {
                // Фон свёрнут: они уводят его к церкви и оставляют.
                beBg('radial-gradient(ellipse at 50% 90%, rgba(200,180,255,0.5) 0%, rgba(8,6,12,0.98) 55%)');
                beSay(elIcon, '', '#d8b4fe', 'Елена Вистерион', '— Посмотрим, чего ты стоишь. (Отходит, не оборачиваясь.) Иди же — и сдохни, наконец.');
                beBtn('...', () => {
                    window.act3ElenaAmbushDone = true;
                    if (typeof act3ElenaAmbushDone !== 'undefined') act3ElenaAmbushDone = true;
                    beSave();
                    beClose();
                    if (typeof showLootAlert === 'function') {
                        showLootAlert('<b>Елена и Фортас</b><br><small>План раскрыт. Перед вами — церковь Гвендины.</small>');
                    }
                });
            }
        } catch (e) { console.error('showAct3ElenaAmbushStep:', e); }
    };

    // --- Церковь: записка Галдика на алтаре, затем лестница на леса ---
    window.act3ChurchEnter = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg('rgba(6, 4, 10, 0.97)');
            beClear();
            beNarr('Церковь Гвендины. Пусто. Свеча на алтаре догорает — и на блюде, под чашей, лежит обрывок пергамента. Почерк неровный, злой.');
            beBtn('Прочитать записку', () => window.act3ReadGaldikNote());
            beBtn('Лестница на леса', () => window.act3ClimbScaffolds(), '#ffd700');
        } catch (e) { console.error('act3ChurchEnter:', e); }
    };

    window.act3ReadGaldikNote = function () {
        try {
            if (!beBegin()) return;
            beClear();
            beNarr('(Записка приколота к блюду затвердевшим воском. За почерком — рука, которая слишком часто держала кинжал вместо пера.)');
            beSay('icons/galdik.png', '', '#d4af37', 'Записка Галдика', '— Этот город мне не нужен. И церковь эта — тоже. Никому они не нужны. Больше всего на свете я хочу одного: победить Румиса. Всё остальное — пепел.');
            beBtn('...', () => {
                window.act3GaldikNoteRead = true;
                if (typeof act3GaldikNoteRead !== 'undefined') act3GaldikNoteRead = true;
                beSave();
                window.act3ChurchEnter();
            });
        } catch (e) { console.error('act3ReadGaldikNote:', e); }
    };

    // Лестница на леса → диалог Галдик×Мармас → вспышка → aftermath → бой.
    window.act3ClimbScaffolds = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            if (!beBegin()) return;
            beBg('rgba(2, 3, 10, 0.96)');
            beClear();
            beNarr('Я поднимаюсь по лесам. Наверху — голоса: один знакомый, другой — чужой, без маски. Брат Галдик. И Мармас. Они спорят.');
            beBtn('...', () => window.showAct3ScaffoldSteps(2));
        } catch (e) { console.error('act3ClimbScaffolds:', e); }
    };

    window.showAct3ScaffoldSteps = function (step) {
        try {
            if (!beBegin()) return;
            beClear();
            if (step === 2) {
                beSay('icons/marmas.jpg', '', '#b366ff', 'Мармас', '— Галдик, остановись. Всё зашло слишком далеко. Избавитель ни в чём перед тобой не виноват. Ты послал меня испытать его — и я испытал. Отпусти это. Пока не стало поздно.');
                beBtn('...', () => window.showAct3ScaffoldSteps(3));
            } else if (step === 3) {
                beSay('icons/galdik_hysteria.jpg', '', '#cc3333', 'Брат Галдик', '(Безумно хохочет.) — Ни в чём не виноват? Какое очаровательное мнение! Особенно из уст червяка-подражателя. Ты ведь всего лишь роль. Моя роль. Откуда у тебя СВОЁ мнение?!');
                beBtn('...', () => window.showAct3ScaffoldSteps(4));
            } else if (step === 4) {
                beNarr('Вспышка свечного света — я зажмуриваюсь. Стынет только сердце. Когда зрение возвращается, всё уже кончилось.');
                beBtn('...', () => window.showAct3ScaffoldSteps(5));
            } else if (step === 5) {
                beNarr('Верхний ярус лесов. Мармас лежит весь в крови у балок. Над ним — обезумевший Галдик: уже не брат, а обломок того, кем хотел быть.');
                beBtn('...', () => window.act3ScaffoldAftermath());
            }
        } catch (e) { console.error('showAct3ScaffoldSteps:', e); }
    };

    window.act3ScaffoldAftermath = function () {
        try {
            if (!beBegin()) return;
            beClear();
            beSay('icons/galdik.png', '', '#d4af37', 'Брат Галдик', '— Явился наконец? Я думал, ты сбежишь. Ты ведь так любишь убегать!');
            beBtn('...', () => window.showAct3ClimbStep(2));
        } catch (e) { console.error('act3ScaffoldAftermath:', e); }
    };

    window.showAct3ClimbStep = function (step) {
        try {
            if (!beBegin()) return;
            beClear();
            if (step === 2) {
                beHero('— Хватит, Галдик. Останови заклинание. Это зашло слишком далеко.');
                beBtn('...', () => window.showAct3ClimbStep(3));
            } else if (step === 3) {
                beSay('icons/galdik_hysteria.jpg', '', '#d4af37', 'Брат Галдик', '— Ну уж нет. Не хватало ещё... ЧТОБЫ ТЫ СНОВА СБЕЖАЛ ОТ МЕНЯ!!!!! СДОХНИ!!!!!!!!!!!!!');
                beBtn('В бой', () => {
                    // Бой живёт внутри #game-hub — прячем диалог, хаб покажет startBattle.
                    const d = document.getElementById('dialogue-screen');
                    if (d) { d.style.display = 'none'; d.style.opacity = '0'; }
                    window.introThenBattle('galdik_madness','enemy');
                }, '#ffd700');
            }
        } catch (e) { console.error('showAct3ClimbStep:', e); }
    };

})();
