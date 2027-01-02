// ============================================================================
// КВЕСТ БАРТО «ОТЧАЯНИЕ СЛАБОВЕРЯЩЕГО» (2026-10-01, канон пользователя).
// ПОДХОДЫ: дважды «оставь меня в покое», на третий раз — молчание и развилка
// ДОСТУЧАТЬСЯ: отступничеством («Хватит играть в молчанку», +1 отступничество)
// или праведностью («Скажи мне, что у тебя случилось. Быть может, я знаю
// решение», +1 праведность). Барто: устал прятаться, хочет покончить со всем.
// ДАЛЬШЕ: если квест Лины выполнен — она идёт искать помощь вместе (язвительные
// комментарии по дороге, особенно жгучие при linaAntiHouse); иначе — в
// одиночку. Льюис в любом случае советует богатый район («там образованные»).
// ПОМОЩНИКИ (двое на выбор):
//  1) АЛИСИЯ — удивляется культистам (прибыли в её отсутствие), откликается.
//     Реакция Лины: настороженно-терпимая, если квест Лины не выполнен или
//     подпись оторвана. Проблема Барто: верит в Гвендину, но боится, что после
//     изгнания она окончательно отвернулась. Алисия (канон-речь): о матери,
     // погибшей в Мидлоке, о завистниках и о том, что вера начинается с веры
//     во что-то; Барто должен сам принять, что верит в Гвендину и она его
//     любит, — не думая о тех, кто его изгнал. Барто приходит в себя;
//     культисты восхищены умением утешать. Если ПОСЛЕ этого выполнить квест
//     Лины с полной правдой — она отзывается об Алисии не так резко, как могла бы.
//  2) ЛЮЦИАН — отказывается ехать; 50 монет ИЛИ по старой дружбе (квест
//     Люциана выполнен успешно). В доме говорит Барто (канон дословно) о вере
//     магов в потоки и о том, что Гвендину можно верить как свет, разгоняющий
//     тьму. ПОБОЧНЫЙ ЭФФЕКТ: Дурриан, задетый «магией как основой
//     божественного», вызывает Люциана на кулачный бой; Избавитель вступается и
//     дерётся ЧИСТО НА КУЛАКАХ (только базовая атака — всё остальное гасят
//     цепи). Победа: Дурриан признаёт поражение, Льюис, смеясь, даёт 15
//     алмазов («подарок от судьи»), Люциан благодарит лично при уходе.
//     Поражение: Дурриан хочет избить Люциана — Льюис вмешивается, извиняется;
//     Люциан благодарит Избавителя даже так.
// НАГРАДА БАРТО: выбор одного из двух амулетов (канон плана гл. 3):
//   «Амулет Пустой чаши» (−5% макс. HP врага в бою) или «Амулет Марева»
//   (+500 иллюзорных HP; вражеский контроль срывает марев и бьёт на 200).
// ПРОВАЛ: сварив лекарство (cureBrewed/countRisen), при приходе на окраины
//   Лина ждёт СНАРУЖИ дома — «Барто совсем плохо». Если проигнорировать и бал
//   пройдёт (ballHeld) — «нож» КАССИАН ГРЕЙ убивает Барто, переставшего
//   прятаться. Культисты остаются, их квесты блокируются; магазины Лины и
//   Дурриана живут, если их квесты пройдены ДО этого; «высшие заклинания» за
//   всех живых к финалу Ирисмунда — отменяются.
// ФЛАГИ (state.js): bartoStage (''|'confessed'|'helper'|'done'),
//   bartoApproachCount, bartoWithLina, bartoHelper (''|'alicia'|'lucian'),
//   bartoAmuletGiven, bartoWarned, bartoDead, bartoCassianPending.
// Грузится после story_lina_knives.js (обёртки кликов поверх её обёрток).
// ============================================================================

(function () {

    // === БАЛАНС (плейсхолдеры) ===
    const DURRIAN_HP = 1500;
    const DURRIAN_DMG = 85;
    const LUCIAN_FEE = 50;
    const JUDGE_DIAMONDS = 15;
    const MAREVO_POOL = 500;
    const MAREVO_BURST = 200;

    function bdBg(bg) {
        const d = document.getElementById('dialogue-screen');
        if (d && bg !== undefined) d.style.background = bg;
    }
    function bdBegin() {
        const d = document.getElementById('dialogue-screen');
        if (!d) return false;
        d.style.display = 'flex';
        d.style.zIndex = '1000';
        setTimeout(() => { d.style.opacity = '1'; }, 50);
        return true;
    }
    function bdNarr(t) {
        const portrait = document.getElementById('dlg-portrait');
        const speaker = document.getElementById('dlg-speaker');
        const text = document.getElementById('dlg-text');
        if (portrait) portrait.style.opacity = '0';
        if (speaker) { speaker.innerText = ''; speaker.style.color = '#ccc'; }
        if (text) text.innerText = t;
    }
    function bdSay(icon, emoji, color, name, t) {
        window.setDialoguePortrait(icon, emoji, color);
        const speaker = document.getElementById('dlg-speaker');
        const text = document.getElementById('dlg-text');
        if (speaker) { speaker.innerText = name; speaker.style.color = color; }
        if (text) text.innerText = t;
    }
    function bdBtn(label, fn, color) {
        const options = document.getElementById('dlg-options');
        let b = document.createElement('button');
        b.className = 'dialogue-btn';
        b.innerText = label;
        if (color) b.style.color = color;
        b.onclick = fn;
        options.appendChild(b);
        return b;
    }
    function bdClear() { const o = document.getElementById('dlg-options'); if (o) o.innerHTML = ''; }
    function bdClose() {
        bdBg('');
        window.closeDialogueView(true);
        if (typeof updateMainCards === 'function') updateMainCards();
    }
    function bdSave() { if (typeof saveGame === 'function') saveGame(); }
    function getGoldB() { return (typeof playerGold !== 'undefined') ? playerGold : (window.playerGold || 0); }
    function addGoldB(delta) {
        if (typeof playerGold !== 'undefined') playerGold += delta; else window.playerGold = (window.playerGold || 0) + delta;
        if (typeof updateResourceUI === 'function') updateResourceUI();
    }

    // Реплика Лины по дороге в богатый район (сопроводительница)
    function linaJabText() {
        if (window.linaAntiHouse) {
            return '(Лина у порога особняка сплёвывает.) Дом графа... Тот самый, чей хозяин собственной рукой расписался под сапогами инквизиции. Спроси у своей девчонки, как у них тут пахнет. Я подожду снаружи — дышать этой пылью не хочу.';
        }
        return '(Лина оглядывает дом Ирисмундов, не скрывая брезгливости.) Богатый район. Ковры дорогие, совесть — ещё дороже, по весу пыли. Давай быстрее: у тебя дело, у меня — раздражение.';
    }

    // ==========================================================================
    // === 1. ПОДХОДЫ К БАРТО (обёртка ch3SectantClick(31)) ===
    // ==========================================================================

    window.startBartoApproach = function () {
        try {
            if (!bdBegin()) return;
            bdBg("rgba(0, 0, 0, 0.85)");
            const n = (window.bartoApproachCount || 0) + 1;
            window.bartoApproachCount = n;
            if (typeof bartoApproachCount !== 'undefined') bartoApproachCount = n;
            bdSave();
            if (n === 1) {
                window.showBartoApproachStep(1);
            } else if (n === 2) {
                window.showBartoApproachStep(2);
            } else {
                window.showBartoSilence();
            }
        } catch (e) { console.error('startBartoApproach:', e); }
    };

    window.showBartoApproachStep = function (n) {
        try {
            bdClear();
            if (n === 1) {
                bdSay('icons/sect_barto.png', '', '#8899aa', 'Барто', '...Оставь. Меня. В покое.');
                bdBtn('...', () => bdClose());
            } else if (n === 2) {
                bdSay('icons/sect_barto.png', '', '#8899aa', 'Барто', '(Он даже не поворачивает головы. Огонёк дрожит в пустых зрачках.) Ты ещё здесь?.. Оставь меня в покое.');
                bdBtn('...', () => bdClose());
            }
        } catch (e) { console.error('showBartoApproachStep:', e); }
    };

    // Третье приближение: молчание + развилка достучаться
    window.showBartoSilence = function () {
        try {
            bdClear();
            bdNarr('Барто молчит. Он даже не отрицает, что слышит: только пальцы медленно стягивают с лица капюшон, будто воздух в развалинах стал слишком тесным.');
            bdBtn('(Отступничество) Хватит играть в молчанку', () => {
                if (typeof playerApostasy !== 'undefined') playerApostasy += 1;
                if (typeof window.playerApostasy !== 'undefined') window.playerApostasy = playerApostasy;
                bdSave();
                window.showBartoConfession(1);
            }, '#ff9c6b');
            bdBtn('(Праведность) Скажи мне, что у тебя случилось. Быть может, я знаю решение', () => {
                if (typeof playerRighteousness !== 'undefined') playerRighteousness += 1;
                if (typeof window.playerRighteousness !== 'undefined') window.playerRighteousness = playerRighteousness;
                bdSave();
                window.showBartoConfession(1);
            }, '#00ffcc');
        } catch (e) { console.error('showBartoSilence:', e); }
    };

    // Исповедь Барто + совет Льюиса
    window.showBartoConfession = function (step) {
        try {
            bdClear();
            if (step === 1) {
                bdSay('icons/sect_barto.png', '', '#8899aa', 'Барто', '(Долгая тишина. Потом — хриплый, ржавый голос.) Я так устал прятаться... Каждый шорох за стеной — это за мной. Каждый день — узнать, что свет всё ещё не снится. Я хочу... покончить со всем этим.');
                bdBtn('...', () => window.showBartoConfession(2));
            } else if (step === 2) {
                // Лина идёт вместе, если её квест выполнен
                if (window.linaKnifeStage === 'done' && !window.bartoWithLina) {
                    window.bartoWithLina = true;
                    if (typeof bartoWithLina !== 'undefined') bartoWithLina = true;
                    bdSave();
                    bdSay('icons/sect_lina.png', '', '#c96a6a', 'Лина', 'Нет. Ты не «покончишь» — ты наша. Слушай меня, молчун: того, кто вернёт тебе веру в жизнь, мы поищем ВМЕСТЕ. Я знаю этот город лучше, чем он сам о себе думает.');
                    bdBtn('...', () => window.showBartoConfession(3));
                } else {
                    bdNarr('В развалинах повисает тяжесть. Если за Барто никто не пойдёт — искать того, кто вернёт ему веру в жизнь, придётся в одиночку.');
                    bdBtn('...', () => window.showBartoConfession(3));
                }
            } else if (step === 3) {
                bdSay('icons/sect_lewis.png', '', '#d4af37', 'Льюис', '(Старик глядит на угли.) Ищи в богатом районе, Избавитель. Там живут образованные люди — те, кто умеет говорить с ранеными душами на их языке. Маг, лекарь, кто угодно с образованием.');
                bdBtn('...', () => {
                    window.bartoStage = 'confessed';
                    if (typeof bartoStage !== 'undefined') bartoStage = 'confessed';
                    bdSave();
                    bdClose();
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>Квест начат: «Отчаяние слабоверящего»</b><br><small>Найдите того, кто вернёт Барто веру в жизнь, — в богатом районе (совет Льюиса).${window.bartoWithLina ? ' Лина идёт с вами.' : ''}</small>`);
                    }
                });
            }
        } catch (e) { console.error('showBartoConfession:', e); }
    };

    // ==========================================================================
    // === 2. ПОМОЩНИК №1: АЛИСИЯ (обёртка ch3AliciaClick) ===
    // ==========================================================================

    window.showBartoAskAlicia = function () {
        try {
            if (!bdBegin()) return;
            bdBg("rgba(0, 0, 0, 0.85)");
            bdClear();
            if (window.bartoWithLina) {
                bdNarr(linaJabText());
                bdBtn('...', () => window.showBartoAskAliciaStep(1));
            } else {
                window.showBartoAskAliciaStep(1);
            }
        } catch (e) { console.error('showBartoAskAlicia:', e); }
    };

    window.showBartoAskAliciaStep = function (step) {
        try {
            bdClear();
            if (step === 1) {
                bdSay('icons/alicia_joy_dress.png', '', '#ffccff', 'Алисия', 'Культисты?.. (Она удивлённо поднимает брови.) Те самые изгои? Но они прибыли в моё отсутствие — я о них только по слухам... Ты говоришь, один из них совсем пропадает?');
                bdBtn('(Рассказать о Барто)', () => window.showBartoAskAliciaStep(2));
            } else if (step === 2) {
                bdSay('icons/alicia_joy_dress.png', '', '#ffccff', 'Алисия', '(Пауза. Потом — тихо и твёрдо.) Я не могу бросить человека, который решил уйти. Ведите меня к ним — посмотрим, чем я могу быть полезна.');
                bdBtn('...', () => {
                    window.bartoHelper = 'alicia';
                    window.bartoStage = 'helper';
                    if (typeof bartoHelper !== 'undefined') bartoHelper = 'alicia';
                    if (typeof bartoStage !== 'undefined') bartoStage = 'helper';
                    bdSave();
                    bdClose();
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>Алисия согласилась помочь</b><br><small>Отправляйтесь с ней на окраины — в дом изгоев (карточка «Лишённые света»).</small>`);
                    }
                }, '#00ffcc');
            }
        } catch (e) { console.error('showBartoAskAliciaStep:', e); }
    };

    // ==========================================================================
    // === 3. ПОМОЩНИК №2: ЛЮЦИАН (обёртка ch3LucianClick) ===
    // ==========================================================================

    window.showBartoAskLucian = function () {
        try {
            if (!bdBegin()) return;
            bdBg("rgba(0, 0, 0, 0.85)");
            bdClear();
            if (window.bartoWithLina) {
                bdNarr(linaJabText());
                bdBtn('...', () => window.showBartoAskLucianStep(1));
            } else {
                window.showBartoAskLucianStep(1);
            }
        } catch (e) { console.error('showBartoAskLucian:', e); }
    };

    window.showBartoAskLucianStep = function (step) {
        try {
            bdClear();
            if (step === 1) {
                bdSay('icons/lucian.png', '', '#9fd8ff', 'Люциан', 'На окраины? К культистам? (Морщится.) Я — маг, а не дрессировщик чувств. Мне магию осваивать, а не слёзы вытирать. Ищи себе целителя, друг Алисии.');
                if (!window.bartoLucianPaid) {
                    if (getGoldB() >= LUCIAN_FEE) bdBtn(`(Заплатить ${LUCIAN_FEE} монет)`, () => {
                        addGoldB(-LUCIAN_FEE);
                        window.bartoLucianPaid = true;
                        if (typeof bartoLucianPaid !== 'undefined') bartoLucianPaid = true;
                        bdSave();
                        window.showBartoAskLucianStep(2);
                    }, '#00ffcc');
                    if (window.lucianQuestDone === true) {
                        bdBtn('(Напомнить об Иллюминатосе — по старой дружбе)', () => window.showBartoAskLucianStep(2), '#00ffcc');
                    }
                }
                bdBtn('Не сейчас.', () => bdClose(), '#ff9c6b');
            } else if (step === 2) {
                bdSay('icons/lucian.png', '', '#9fd8ff', 'Люциан', 'Ладно-ладно. (Забирает шляпу с крюка.) Но я ничего не обещаю: я работаю с формулами, а не с душами. Если он молчит и дальше — не моя вина.');
                bdBtn('...', () => {
                    window.bartoHelper = 'lucian';
                    window.bartoStage = 'helper';
                    if (typeof bartoHelper !== 'undefined') bartoHelper = 'lucian';
                    if (typeof bartoStage !== 'undefined') bartoStage = 'helper';
                    bdSave();
                    bdClose();
                    if (typeof showLootAlert === 'function') {
                        showLootAlert(`<b>Люциан согласился</b><br><small>Отправляйтесь с ним на окраины — в дом изгоев (карточка «Лишённые света»).${window.bartoLucianPaid ? '' : ' (по старой дружбе)'}</small>`);
                    }
                }, '#00ffcc');
            }
        } catch (e) { console.error('showBartoAskLucianStep:', e); }
    };

    // ==========================================================================
    // === 4. ИСЦЕЛЕНИЕ В ДОМЕ ИЗГОЕВ (триггер — вход в секту, ch3SectEntry) ===
    // ==========================================================================

    window.showBartoHealing = function () {
        try {
            if (!bdBegin()) return;
            bdBg("rgba(0, 0, 0, 0.9)");
            if (window.bartoHelper === 'alicia') window.showBartoHealingAlicia(1);
            else window.showBartoHealingLucian(1);
        } catch (e) { console.error('showBartoHealing:', e); }
    };

    // --- Ветвь Алисии ---
    window.showBartoHealingAlicia = function (step) {
        try {
            bdClear();
            if (step === 1) {
                bdNarr('Вы приводите Алисию в развалины на самой кромке окраин. Лина встаёт у порога, скрестив руки, и не двигается с места.');
                bdBtn('...', () => window.showBartoHealingAlicia(2));
            } else if (step === 2) {
                // Реакция Лины: терпимая, если её квест не выполнен или подпись оторвана
                if (window.linaKnifeStage !== 'done' || window.linaSignatureTorn) {
                    bdSay('icons/sect_lina.png', '', '#c96a6a', 'Лина', '(Оценивающий взгляд с ног до головы.) Так вот какая она, хозяйка дома Ирисмундов... Ладно. Проходи. Только помни: эти люди сломаны твоей инквизицией — веди себя соответственно.');
                } else {
                    bdSay('icons/sect_lina.png', '', '#c96a6a', 'Лина', '(Холодный взгляд.) Дочь графа. В доме тех, кого его гостья... кхм. Говори быстро и по делу.');
                }
                bdBtn('...', () => window.showBartoHealingAlicia(3));
            } else if (step === 3) {
                bdNarr('Барто сидит в своём углу, не поднимая головы. Алисия садится рядом на корточки — тихо, как садятся у постели больного.');
                bdBtn('...', () => window.showBartoHealingAlicia(4));
            } else if (step === 4) {
                bdSay('icons/alicia_sad_dress.png', '', '#ffccff', 'Алисия', 'Когда мама погибла в Мидлоке, я была ребёнком. А когда подросла и поняла, что не дотягиваю до неё ни характером, ни способностями, — я начала думать, что мама отвернулась от меня с небес. Что ей не нужно ничего общего с такой дочерью.');
                bdBtn('...', () => window.showBartoHealingAlicia(5));
            } else if (step === 5) {
                bdSay('icons/alicia_joy_dress.png', '', '#ffccff', 'Алисия', 'Но вера начинается с веры во что-то. В кого-то. Я перестала слушать завистников, которые твердили, что мне до матери далеко, — и сама поняла одну простую вещь: мама гордилась бы мной. И твой случай такой же, Барто: прими сам, что ты веришь в Гвендину и она тебя любит. И не думай о том, что о размере твоей веры сказали бы те, кто тебя изгнал.');
                bdBtn('...', () => window.showBartoHealingAlicia(6));
            } else if (step === 6) {
                bdNarr('Барто медленно поднимает голову. В пустых зрачках впервые за всё время фокусируется что-то живое. Дурриан отворачивается к стене — но видно, что цепь в его руках перестала греметь. Льюис качает головой с чем-то средним между удивлением и улыбкой.');
                bdBtn('...', () => window.showBartoHealingAlicia(7));
            } else if (step === 7) {
                if (window.linaKnifeStage === 'done' && window.linaSignatureTorn) {
                    bdSay('icons/sect_lina.png', '', '#c96a6a', 'Лина', '(Скрещивает руки.) Говорят, утешать вас, богатых, учат с пелёнок. ...Но работа сделана. И сделана хорошо.');
                } else if (window.linaKnifeStage !== 'done') {
                    bdSay('icons/sect_lewis.png', '', '#d4af37', 'Льюис', 'Несмотря на то, что наша вера в Гвендину ослабла... Умеешь ты утешать, девочка. Ни один служитель не подошёл бы ближе, чем ты села.');
                } else {
                    bdSay('icons/sect_lewis.png', '', '#d4af37', 'Льюис', 'Наша вера ослабла, но, видать, Гвендина ещё глядит на этот дом — раз послала сюда того, кто умеет утешать.');
                }
                bdBtn('...', () => window.showBartoReward(1));
            }
        } catch (e) { console.error('showBartoHealingAlicia:', e); }
    };

    // --- Ветвь Люциана ---
    window.showBartoHealingLucian = function (step) {
        try {
            bdClear();
            if (step === 1) {
                if (window.bartoWithLina) {
                    bdNarr(linaJabText());
                    bdBtn('...', () => window.showBartoHealingLucian(2));
                } else {
                    bdNarr('Вы и Люциан добираетесь до развалившегося дома на окраинах. Изнутри тянет запахом углей и старья.');
                    bdBtn('...', () => window.showBartoHealingLucian(2));
                }
            } else if (step === 2) {
                bdNarr('Люциан присаживается на корточки перед углом, где сидит Барто, и долго разглядывает его — как разглядывают сложный механизм.');
                bdBtn('...', () => window.showBartoHealingLucian(3));
            } else if (step === 3) {
                bdSay('icons/lucian.png', '', '#9fd8ff', 'Люциан', 'Мы, маги, не верим ни в Гвендину, ни в Нозхога. Однако если бы мы не верили вообще ни во что, то как бы мы находили в себе силы проводить опасные магические эксперименты? Нас тоже спасает вера: вера в магические потоки и их милосердие при очередном эксперименте. Если ты боишься потерять веру в образ Гвендины как милосердной заступницы — то поверь в то, что она олицетворяет собой: свет, разгоняющий тьму! И тогда, быть может, перед твоими глазами снова соберётся образ той, кто, по твоему мнению, от тебя отрёкся.');
                bdBtn('...', () => window.showBartoHealingLucian(4));
            } else if (step === 4) {
                if (window.durrianStage === 'done') {
                    // === ВАРИАТИВНОСТЬ (канон пользователя): Дурриан уже спасён
                    // игроком — он агрессирует на Люциана, но узнав своего
                    // спасителя, отступает. Без боя и без алмазов судьи. ===
                    bdSay('icons/sect_durrian.png', '', '#ff8800', 'Дурриан', '(Цепь со звоном падает на пол.) ХВАТИТ. Болтовня про «магию вместо богов»... (Осекается — взгляд упирается в вас.) Постой. Это ты. Тот, кто вытащил мою броню у Спенсера. Хм.');
                    bdBtn('...', () => window.showDurrianMercyStep());
                } else {
                    bdSay('icons/sect_durrian.png', '', '#ff8800', 'Дурриан', '(Цепь со звоном падает на пол.) ХВАТИТ. Довольно. Ты своей болтовнёй про «магию как основу божественного» меня достал. Магию и божественное нужно РАЗГРАНИЧИВАТЬ — у них ничего общего, кроме наглости! Люциан, выходи — разберёмся на кулаках, без твоих потоков.');
                    bdBtn('...', () => window.showBartoHealingLucian(5));
                }
            } else if (step === 5) {
                bdNarr('Люциан бледнеет и инстинктивно пятится за Избавителя. Избавитель встаёт между ними — молча.');
                bdBtn('(Вступиться за Люциана: бой на кулаках)', () => window.startDurrianSparringBattle(), '#ff8888');
            }
        } catch (e) { console.error('showBartoHealingLucian:', e); }
    };

    // Итог спарринга (перехват из combat_end.js)
    window.durrianSparringEnd = function (enemyDown, playerDown) {
        try {
            const bs = window.battleState;
            if (!bs) return;
            bs.active = false;
            bs.ended = true;
            window.__bartoSparringWon = !playerDown;
            if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
            setTimeout(() => {
                if (typeof window.endBattleView === 'function') window.endBattleView();
                if (playerDown) {
                    window.showDurrianSparringResult(false);
                } else if (enemyDown) {
                    // Награда (15 алмазов + XP) выдаётся один раз в showDurrianSparringStep2,
                    // чтобы F5 на результате не позволял получать её повторно.
                    window.showDurrianSparringResult(true);
                }
            }, 1100);
        } catch (e) { console.error('durrianSparringEnd:', e); }
    };

    // Шаг 1: реакция Дурриана на итог
    window.showDurrianSparringResult = function (won) {
        try {
            bdBegin();
            bdBg("rgba(0, 0, 0, 0.9)");
            bdClear();
            if (won) {
                bdSay('icons/sect_durrian.png', '', '#ff8800', 'Дурриан', '(Стоит, согнувшись, и растирает рёбра.) ...Хватит. Кулаки у тебя честные, без всяких потоков. Достаточно. Признаю.');
                bdBtn('...', () => window.showDurrianSparringStep2());
            } else {
                bdSay('icons/sect_durrian.png', '', '#ff8800', 'Дурриан', '(Отряхивает кулаки и поворачивается к Люциану.) Ну что, болтун... теперь твоя очередь. Раз твой телохранитель не справился —');
                bdBtn('...', () => window.showDurrianSparringStep2());
            }
        } catch (e) { console.error('showDurrianSparringResult:', e); }
    };

    // Шаг 2: вмешательство Льюиса + награда судьи.
    // Исцеление Барто и спарринг — ОДИН раз на сохранение (bartoHealingDone):
    // награда и флаг пишутся вместе до перехода к амулету, поэтому F5 на этом
    // шаге больше не запускает спарринг заново (раньше давал +15 алмазов и XP).
    window.showDurrianSparringStep2 = function () {
        try {
            bdClear();
            const firstHealingOutcome = !window.bartoHealingDone;
            if (firstHealingOutcome) {
                window.bartoHealingDone = true;
                if (typeof bartoHealingDone !== 'undefined') bartoHealingDone = true;
            }
            if (window.__bartoSparringWon && firstHealingOutcome) {
                if (typeof playerDiamonds !== 'undefined') playerDiamonds += JUDGE_DIAMONDS; else window.playerDiamonds = (window.playerDiamonds || 0) + JUDGE_DIAMONDS;
                let xp = (typeof window.calculateXpReward === 'function') ? window.calculateXpReward(DURRIAN_HP) : 80;
                if (typeof window.gainXp === 'function') window.gainXp(xp);
                if (typeof updateResourceUI === 'function') updateResourceUI();
                bdSave();
                bdSay('icons/sect_lewis.png', '', '#d4af37', 'Льюис', '(Смеётся, потирая руки.) Ха! Вот это я понимаю — судейство с привкусом. Держи, Избавитель: ' + JUDGE_DIAMONDS + ' алмазов. Подарок от судьи. И от зрителей.');
            } else if (window.__bartoSparringWon) {
                bdSay('icons/sect_lewis.png', '', '#d4af37', 'Льюис', '(Смеётся, потирая руки.) Ха! Вот это я понимаю — судейство с привкусом. Держи, Избавитель: ' + JUDGE_DIAMONDS + ' алмазов. Подарок от судьи. И от зрителей.');
            } else {
                if (firstHealingOutcome) bdSave();
                bdSay('icons/sect_lewis.png', '', '#d4af37', 'Льюис', '(Встаёт между Дуррианом и Люцианом, упирая палку в пол.) ДОВОЛЬНО. Дурриан, сядь. Люциан — прости его: он не со зла, он с непривычки к чужим словам. Избавитель — ты дрался за гостя и проиграл честно. Тут это дорогого стоит.');
            }
            bdBtn('...', () => window.showBartoReward(1));
        } catch (e) { console.error('showDurrianSparringStep2:', e); }
    };

    // Вариативность: Дурриан, уже спасённый игроком, отступает без боя
    window.showDurrianMercyStep = function (step2) {
        try {
            if (!step2) {
                bdClear();
                bdSay('icons/lucian.png', '', '#9fd8ff', 'Люциан', '(Выступает вперёд, заслоняя Избавителя.) Деритесь с кем хотите, юноша, — но первый удар вы примете на себя. Я, впрочем, даже не колдану. Почти.');
                bdBtn('...', () => window.showDurrianMercyStep(2));
                return;
            }
            if (step2 === 2) {
                bdClear();
                bdSay('icons/sect_durrian.png', '', '#ff8800', 'Дурриан', '(Он глядит на вас — и цепь в его руке опускается.) Ладно. Я не хочу с тобой драться. Ты не дал мне сдохнуть без брони — и я не стану отнимать у Барто его единственный шанс. Разбирайте своего дурака.');
                bdBtn('...', () => window.showBartoReward(1));
            }
        } catch (e) { console.error('showDurrianMercyStep:', e); }
    };

    // Мирная сцена спасённого Барто (аудит 06.10 №17): вместо «пустых зрачков»
    window.showBartoDoneScene = function () {
        try {
            if (!bdBegin()) return;
            bdClear();
            bdSay('icons/sect_barto_hope.png', '', '#88ccaa', 'Барто', '(Барто сидит у огня, вертя в руках стружку — его амулеты теперь складываются сами. Он поднимает голову и, впервые не отводя взгляд, кивает вам.) Я... спасибо. За всё.');
            bdBtn('...', () => bdClose());
        } catch (e) { console.error('showBartoDoneScene:', e); }
    };

    // ==========================================================================
    // === 5. НАГРАДА БАРТО: выбор одного из двух амулетов ===
    // ==========================================================================

    window.showBartoReward = function (step) {
        try {
            bdClear();
            if (step === 1) {
                bdSay('icons/sect_barto.png', '', '#8899aa', 'Барто', '(Барто поднимается — медленно, будто вся тяжесть мира ещё держится за его плечи, — и достаёт из-под плаща два амулета. Резьба, потёртый шнур.) Я... я делал их раньше. Когда руки ещё слушались. Возьмите один. Мне... мне теперь нужно учиться жить заново — это лишнее.');
                bdBtn('Амулет Пустой чаши (−5% макс. HP врага в бою)', () => window.showBartoRewardGive('amulet_empty_chalice'), '#00ffcc');
                bdBtn('Амулет Марева (+500 иллюзорных HP; контроль врага срывает марев — и бьёт на 200)', () => window.showBartoRewardGive('amulet_marevo'), '#00ffcc');
            }
        } catch (e) { console.error('showBartoReward:', e); }
    };

    window.showBartoRewardGive = function (amuletId) {
        try {
            bdClear();
            let db = (typeof itemsDB !== 'undefined') ? itemsDB : (window.itemsDB || {});
            let info = db[amuletId] || { name: amuletId, emoji: '' };
            let pInv = (typeof playerInventory !== 'undefined') ? playerInventory : window.playerInventory;
            pInv.equip = pInv.equip || [];
            pInv.equip.push(amuletId);
            if (typeof unlockedEquip !== 'undefined' && !unlockedEquip.includes(amuletId)) unlockedEquip.push(amuletId);
            if (typeof window.unlockedEquip !== 'undefined' && !window.unlockedEquip.includes(amuletId)) window.unlockedEquip.push(amuletId);
            window.bartoStage = 'done';
            window.bartoAmuletGiven = true;
            if (typeof bartoStage !== 'undefined') bartoStage = 'done';
            if (typeof bartoAmuletGiven !== 'undefined') bartoAmuletGiven = true;
            bdSave();
            if (typeof renderInventory === 'function') renderInventory();
            bdSay('icons/sect_barto_hope.png', '', '#8899aa', 'Барто', '(Кивает — едва заметно, но впервые глядя вам в глаза.) Спасибо. За то, что... достучались.');
            bdBtn('...', () => {
                bdClose();
                if (typeof showLootAlert === 'function') {
                    showLootAlert(`<b>Получено: ${info.name}</b><br><small>${info.desc || ''}<br>Квест «Отчаяние слабоверящего» выполнен. Амулет — в инвентаре.</small>`);
                }
                if (window.bartoHelper === 'lucian') {
                    setTimeout(() => {
                        if (typeof showLootAlert === 'function') {
                            showLootAlert(`<b>Люциан (догоняет вас у выхода):</b> «Слушай... то, что ты влез из-за меня в драку, — это было глупо. И благородно. Спасибо. По-настоящему.»`);
                        }
                    }, 900);
                }
            });
        } catch (e) { console.error('showBartoRewardGive:', e); }
    };

    // ==========================================================================
    // === 6. ПРОВАЛ: ПРЕДУПРЕЖДЕНИЕ ЛИНЫ + КАССИАН ГРЕЙ ===
    // ==========================================================================

    window.showBartoWarnScene = function () {
        try {
            if (!bdBegin()) return;
            bdBg("rgba(0, 0, 0, 0.9)");
            bdClear();
            window.bartoWarned = true;
            if (typeof bartoWarned !== 'undefined') bartoWarned = true;
            bdSave();
            bdSay('icons/sect_lina.png', '', '#c96a6a', 'Лина', '(Она ждёт снаружи, у стены, и впервые выглядит... испуганной.) Избавитель. Барто совсем плохо. Он перестал прятаться — выходит на порог, смотрит на дорогу. Так делают те, кто уже простился. Если тебе не всё равно — сделай что-нибудь СЕЙЧАС.');
            bdBtn('...', () => { bdClose(); });
        } catch (e) { console.error('showBartoWarnScene:', e); }
    };

    window.showBartoCassianScene = function () {
        try {
            if (!bdBegin()) return;
            bdBg("rgba(0, 0, 0, 0.92)");
            bdClear();
            window.bartoCassianPending = false;
            if (typeof bartoCassianPending !== 'undefined') bartoCassianPending = false;
            bdSave();
            bdSay('icons/sect_lina.png', '', '#c96a6a', 'Лина', '(Она стоит у дома, спиной к вам. Голос — как перетёртое стекло.) Мы говорили: как только кто-то перестанет прятаться — он умрёт первым. Барто перестал. «Один из ножей» — Кассиан Грей. Мы знали его ещё по службе... Он даже не спешил. Просто сделал.');
            bdBtn('...', () => window.showBartoCassianScene2());
        } catch (e) { console.error('showBartoCassianScene:', e); }
    };

    window.showBartoCassianScene2 = function () {
        try {
            bdClear();
            bdNarr('Угол в доме изгоев пуст. На полу — амулетная нить, оборванная. Лина уходит внутрь и не оборачивается. Четверо стали троими — и теперь они знают цену промедления.');
            bdBtn('...', () => {
                bdClose();
                if (typeof showLootAlert === 'function') {
                    showLootAlert(`<b>БАРТО ПОГИБ</b><br><small>Кассиан Грей, один из «свечных ножей» Галдика, нашёл того, кто перестал прятаться. Путь к Дурриану закрыт — без амулета Барто его цепь не остановить. Лина и Льюис по-прежнему на окраинах.</small>`);
                }
                if (typeof updateMainCards === 'function') updateMainCards();
            });
        } catch (e) { console.error('showBartoCassianScene2:', e); }
    };

    // ==========================================================================
    // === 7. БОЙ НА КУЛАКАХ: ДУРРИАН (только базовая атака) ===
    // ==========================================================================

    window.startDurrianSparringBattle = function () {
        try {
            if (typeof battleState !== 'undefined' && battleState && battleState.active) return;
            bdBg('');
            window.closeDialogueView(true);
            window.__bartoSparringWon = false;
            setTimeout(() => {
                if (typeof window.startBattle === 'function') window.introThenBattle('durrian_sparring','enemy');
                const bs = window.battleState;
                if (!bs) return;
                bs.enemyHp = DURRIAN_HP;
                bs.enemyMaxHp = DURRIAN_HP;
                bs.enemyDmg = DURRIAN_DMG;
                bs.enemyBaseDmg = DURRIAN_DMG;
                let eName = document.getElementById('battle-enemy-name');
                if (eName) eName.innerText = 'Дурриан (спарринг)';
                let iconContainer = document.getElementById('battle-enemy-icon-container');
                if (iconContainer) {
                    iconContainer.innerHTML = `<img src="icons/sect_durrian.png" class="icon-no-frame" alt="">`;
                    iconContainer.style.border = 'none'; iconContainer.style.background = 'transparent';
                    iconContainer.style.boxShadow = '0 0 15px #ff8800';
                }
                if (typeof window.logBattle === 'function') {
                    window.logBattle(`<b>СПАРРИНГ С ДУРРИАНОМ!</b> Цепи гасят ЛЮБУЮ магию и зелья — только кулаки (базовая атака)!`, '#ff8800');
                }
                if (typeof window.updateBattleUI === 'function') window.updateBattleUI();
            }, 700);
        } catch (e) { console.error('startDurrianSparringBattle:', e); }
    };

    // ==========================================================================
    // === 8. ОБЁРТКИ (Барто/Алисия/Люциан — клики; вход в секту; бой) ===
    // ==========================================================================

    if (typeof window.ch3SectantClick === 'function') {
        const __origSectantB = window.ch3SectantClick;
        window.ch3SectantClick = function (idx) {
            // 07.12: днём сектанты спят — не перехватываем клик у базового гейта.
            if (typeof window.ch3IsOutskirtsAwake === 'function' && !window.ch3IsOutskirtsAwake()) return __origSectantB.apply(this, arguments);
            try {
                if (idx === 31 && !(typeof battleState !== 'undefined' && battleState && battleState.active)) {
                    if (window.bartoDead) {
                        window.showBartoMemorial();
                        return;
                    }
                    if (window.bartoStage === '') { window.startBartoApproach(); return; }
                    if (window.bartoStage === 'confessed') {
                        window.showBartoHintScene();
                        return;
                    }
                    if (window.bartoStage === 'helper') {
                        window.showBartoHintScene(true);
                        return;
                    }
                    // done: награда не вручена (страховка) — выдать
                    if (window.bartoStage === 'done' && !window.bartoAmuletGiven) { window.showBartoReward(1); return; }
                    // done + награда вручена — мирная сцена вместо «пустых зрачков»
                    if (window.bartoStage === 'done' && window.bartoAmuletGiven && typeof window.showBartoDoneScene === 'function') { window.showBartoDoneScene(); return; }
                }
            } catch (e) { console.error('ch3SectantClick[barto]:', e); }
            return __origSectantB.apply(this, arguments);
        };
    }

    window.showBartoMemorial = function () {
        try {
            if (!bdBegin()) return;
            bdBg("rgba(0, 0, 0, 0.92)");
            bdClear();
            bdNarr('Угол, где сидел Барто, пуст. На полу лежит амулетная нить, оборванная пополам. Никто в доме не произносит его имени — но стул у очага никто и не убирает.');
            bdBtn('...', () => bdClose());
        } catch (e) { console.error('showBartoMemorial:', e); }
    };

    window.showBartoHintScene = function (helperReady) {
        try {
            if (!bdBegin()) return;
            bdBg("rgba(0, 0, 0, 0.9)");
            bdClear();
            if (helperReady) {
                bdNarr('(Барто не отвечает. Ваш помощник ждёт у двери — ведите его внутрь, к Барто.)');
            } else {
                bdNarr('(Барто не отвечает. Льюис советовал искать помощь в богатом районе — там живут образованные люди.)');
            }
            bdBtn('...', () => bdClose());
        } catch (e) { console.error('showBartoHintScene:', e); }
    };

    if (typeof window.ch3AliciaClick === 'function') {
        const __origAliciaB = window.ch3AliciaClick;
        window.ch3AliciaClick = function () {
            try {
                if (window.bartoStage === 'confessed' && !window.bartoHelper && !window.bartoDead &&
                    !window.drunkInsultDone && !window.aliciaHeadache) {
                    window.showBartoAskAlicia();
                    return;
                }
            } catch (e) { console.error('ch3AliciaClick[barto]:', e); }
            return __origAliciaB.apply(this, arguments);
        };
    }

    if (typeof window.ch3LucianClick === 'function') {
        const __origLucianB = window.ch3LucianClick;
        window.ch3LucianClick = function () {
            try {
                if (window.bartoStage === 'confessed' && !window.bartoHelper && !window.bartoDead) {
                    window.showBartoAskLucian();
                    return;
                }
            } catch (e) { console.error('ch3LucianClick[barto]:', e); }
            return __origLucianB.apply(this, arguments);
        };
    }

    if (typeof window.ch3SectEntry === 'function') {
        const __origSectEntry = window.ch3SectEntry;
        window.ch3SectEntry = function () {
            try {
                if (window.bartoStage === 'helper' && window.bartoHelper && !window.bartoDead &&
                    !(typeof battleState !== 'undefined' && battleState && battleState.active)) {
                    if (window.bartoHealingDone) {
                        // Исцеление уже отработано, а награда-амулет ещё не выбрана
                        // (F5 между сценой и выбором): возвращаем сразу к амулету.
                        if (!window.bartoAmuletGiven && bdBegin()) {
                            bdBg("rgba(0, 0, 0, 0.9)");
                            window.showBartoReward(1);
                        }
                        return;
                    }
                    window.showBartoHealing();
                    return;
                }
            } catch (e) { console.error('ch3SectEntry[barto]:', e); }
            return __origSectEntry.apply(this, arguments);
        };
    }

    // --- Блокировка магии/зелий в спарринге (castSpell/useConsumable) ---
    window.initBartoCombatHooks = function () {
        try {
            if (typeof window.castSpell === 'function' && !window.__bartoCastHook) {
                window.__bartoCastHook = true;
                const origCastB = window.castSpell;
                window.castSpell = function (spellId) {
                    const bs = window.battleState;
                    if (bs && bs.enemyType === 'durrian_sparring' && bs.active && spellId !== 'base' && spellId !== 'dev_kill') {
                        if (typeof window.logBattle === 'function') window.logBattle(`Цепи Дурриана гасят заклинание! Только кулаки!`, '#ff8800');
                        return;
                    }
                    return origCastB.apply(this, arguments);
                };
            }
            if (typeof window.useConsumable === 'function' && !window.__bartoPotionHook) {
                window.__bartoPotionHook = true;
                const origPotionB = window.useConsumable;
                window.useConsumable = function (itemId) {
                    const bs = window.battleState;
                    if (bs && bs.enemyType === 'durrian_sparring' && bs.active) {
                        if (typeof window.logBattle === 'function') window.logBattle(`Цепи Дурриана выбивают зелье из рук!`, '#ff8800');
                        return;
                    }
                    return origPotionB.apply(this, arguments);
                };
            }
        } catch (e) { console.error('initBartoCombatHooks:', e); }
    };
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () { window.initBartoCombatHooks(); });
    } else {
        window.initBartoCombatHooks();
    }

})();
