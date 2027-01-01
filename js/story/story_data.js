// ==========================================
// ДАННЫЕ КАТСЦЕН (js/story/story_data.js)
// Только статические массивы слайдов: картинка + текст.
// Логика показа живёт в story_transitions.js и story_chapter2.js.
// Аудит 23.11: все катсцены — двухпанельные «записи в книге» (картинка слева, текст справа),
// как концовки Мидлока. Полнокадровых слайдов без текста больше нет.
// ==========================================

window.midlockIntroData = [
    { img: 'img/cutscenes/midlock_arrival.jpg', fallback: 'img/bg_midlock.webp', text: 'Руины Мидлока встречают вас мертвой тишиной и холодным туманом...' }
];

window.gerardEndDataA = [
    { img: 'img/cutscenes/gerard_peace_1.webp', fallback: 'img/townhall_base.webp', text: 'Алисия бережно прижимает Кристалл Оков к груди... "Моя мама совсем немного не успела понять, как обуздать духов..." — шепчет она.' }
];

window.gerardEndDataB = [
    { img: 'img/cutscenes/gerard_rage_1.jpg', fallback: 'img/townhall_base.webp', text: 'Чудовищная сила вырвалась из Избавителя и начала разрывать духов.' },
    { img: 'img/cutscenes/gerard_rage_2.jpg', fallback: 'img/townhall_base.webp', text: 'Над Мидлоком воцарилась гнетущая тишина. Жерар Лагар мёртв — сырая магия не оставила от него и тени.' }
];

window.necromancerVictoryData = [
    { img: 'img/necro_defeat.jpg', text: 'В тяжелой битве Некромант был повержен.' },
    { img: 'img/bg_forest.jpg', text: 'Над истерзанными лесами востока впервые взошло по-настоящему яркое солнце.' }
];

window.midlockArrivalData = [
    { img: 'img/cutscenes/midlock_arrival.jpg', fallback: 'img/bg_midlock.webp', text: 'С наступлением ночи Избавитель достиг руин города Мидлока.' },
    { img: 'img/midlock_ghosts.jpg', fallback: 'img/bg_midlock_center.webp', text: 'Внезапно из руин начали появляться призраки Мидлока — его вечные стражи.' }
];

// === АКТ 3, ФИНАЛ РАЗГАДКИ: эпичная погоня по крепостной стене (5 кадров). ===
// Канон: Алисия и Избавитель бегут по стене → за ними наблюдают трое
// оставшихся Высших Инквизиторов → главный начинает каст в спину →
// прекращает → торжествующе ухмыляется. Затем финальный диалог у края
// («Подстрахуешь меня при прыжке?..»).
// Аудит 26.11: эта катсцена — немая, только картинки в книжном формате
// (картинка слева, правая страница пуста — без единого слова).
window.act3EscapeData = [
    { img: 'img/cutscenes/act3_escape_run.webp', fallback: 'img/bg_irismond_upper_night.webp', fit: 'contain' },
    { img: 'img/cutscenes/act3_escape_observers.webp', fallback: 'img/bg_irismond_castle_night.webp', fit: 'contain' },
    { img: 'img/cutscenes/act3_escape_cast.webp', fallback: 'img/bg_castle_scaffolding_battle.jpg', fit: 'contain' },
    { img: 'img/cutscenes/act3_escape_stop.webp', fallback: 'img/bg_irismond_castle_night.webp', fit: 'contain' },
    { img: 'img/cutscenes/act3_escape_smirk.webp', fallback: 'img/bg_dragon_mountains.jpg', fit: 'contain' }
];

// === АКТ 3, ВЕТКА НЕРАЗГАДАВШЕГО: катсцена после победы над парой. ===
window.act3PairRevealData = [
    { img: 'img/cutscenes/act3_pair_reveal.webp', fallback: 'img/bg_castle_scaffolding_battle.jpg', text: 'Два тела лежат у алтаря. Свет медленно уходит из недостроенного собора.' }
];

// === АКТ 3, ВЕТКА НЕРАЗГАДАВШЕГО: катсцена отъезда из Ирисмунда. ===
window.act3DepartureData = [
    { img: 'img/cutscenes/act3_departure_1.webp', fallback: 'img/bg_irismond_upper_night.webp', text: 'Повозка выезжает за ворота Ирисмунда. Город остаётся позади.' },
    { img: 'img/cutscenes/act3_departure_2.webp', fallback: 'img/bg_forest.jpg', text: 'Мимо проплывают последние деревья, за которыми лежит Мглистая Пустыня.' },
    { img: 'img/cutscenes/act3_departure_3.webp', fallback: 'img/bg_dragon_mountains.jpg', text: 'Эта история только начинается.' }
];

// === ИЗГНАНИЕ ИЗ ЗАМКА (акт 2) ===
window.galdikExpulsionData = [
    { img: 'img/cutscenes/galdik_expulsion_1.webp', fallback: 'img/bg_irismond_upper_night.webp', text: '— Интересно, чего пытался достичь этот проходимец, выдававший на балу себя за избавителя?' },
    { img: 'img/cutscenes/galdik_expulsion_2.webp', fallback: 'img/bg_irismond_upper_night.webp', text: '— В любом случае... Пора найти настоящего Румиса.' }
];

// === АКТ 2, ФИНАЛ: реванш Галдика перед занавесом ===
window.galdikAct2EndData = [
    { img: 'img/cutscenes/act2_end_1.jpg', fallback: 'img/bg_irismond_upper_night.webp', text: 'Я нашёл ТЕБЯ!!! Готов к реваншу, чудовище?' },
    { img: 'img/cutscenes/act2_end_2.jpg', fallback: 'img/bg_irismond_upper_night.webp', text: 'Бежать... Снова бежать...' }
];

// Аудит 26.11: два варианта финального диалога у стены (выбор «Протянуть руку» /
// «Отказаться»). Раньше массивы не были определены — катсцена показывала пустоту.
// Аудит 27.11: отдельные арты для двух вариантов финала у стены.
// Пока файлов нет — fallback на текущие фоны; как пользователь положит WebP
// с этими именами в img/cutscenes/, они подхватятся автоматически.
window.galdikFinaleHandData = [
    { img: 'img/cutscenes/galdik_hand_1.webp', fallback: 'img/bg_irismond_castle_church_night.webp', text: '— Ты не оправдал моих ожиданий, червь.' },
    { img: 'img/cutscenes/galdik_hand_2.webp', fallback: 'img/bg_irismond_upper_night.webp', text: '— Госпожа Гвендина, как же так?..' },
    { img: 'img/cutscenes/galdik_hand_3.webp', fallback: 'img/bg_irismond_castle_church_night.webp', text: '— Избавь мир от своего присутствия. Бесполезный.' },
    { img: 'img/cutscenes/galdik_hand_4.webp', fallback: 'img/bg_irismond_upper_night.webp', text: '— Я... Я выполню вашу волю, госпожа.' },
    { img: 'img/cutscenes/galdik_hand_5.webp', fallback: 'img/bg_irismond_castle_church_night.webp', text: '...' },
    // Финальный кадр — темнота намёком на то, что сделал Галдик.
    { img: 'img/cutscenes/galdik_darkness.webp', fallback: 'img/bg_irismond_upper_night.webp', full: true }
];
// Ветка «Молча смотреть» (финал акта 3): Галдик повержен → в ужасе кастует
// снова → доски не выдерживают, он падает.
window.galdikFinaleNoData = [
    { img: 'img/cutscenes/galdik_no_hand_1.webp', fallback: 'img/bg_irismond_upper_night.webp', fit: 'contain', text: 'Не смотри на меня так, будто ты победил! Не смотри, слышишь?' },
    { img: 'img/cutscenes/galdik_no_hand_2.webp', fallback: 'img/bg_irismond_upper_night.webp', fit: 'contain', text: 'Я ещё не готов проиграть... Даже если разрушу всё... Я... Тебя... одолею...' },
    { img: 'img/cutscenes/galdik_no_hand_3.webp', fallback: 'img/bg_irismond_upper_night.webp', fit: 'contain', text: '...' }
];
