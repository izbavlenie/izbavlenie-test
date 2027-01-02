// ==========================================
// ПАМЯТЬ МИРА (js/state.js)
// Глобальные переменные и система сохранений
// ==========================================

var playerGold = 0;
var playerDiamonds = 0;
var playerBankDiamonds = 0; 
var selectedClass = "Защитник"; 
var playerAvatar = 'av_rumis'; 

var baseStats = { hp: 500, shield: 1 };
var shieldProgress = 0; 

var playerLevel = 1;
var playerXp = 0;

var playerRighteousness = 0; 
var playerApostasy = 0;      
var firstSkinHandled = false; 
var playerPiercing = 0; 

var playerTalents = { active: 'manaburn' };

// === НОВЫЕ ПЕРЕМЕННЫЕ ЭНДГЕЙМА ===
var battleShards = 0; // Осколки битвы
var shardsSpent = 0; // Сколько всего потрачено (для элитного магазина)
var arenaShopLimits = {}; // Лимиты покупок
var lastArenaReset = Date.now(); // Таймер сброса недельного магазина
var equippedSpells = ['base', null, null]; // ОГРАНИЧЕНИЕ: Только 3 слота для магии!

var magicLevel = 1;
var magicXp = 0;

var spellLevels = {
    'base': 1, 'shield': 1, 'constanta': 1, 'heal': 1, 'stun_undead': 1,
    'firestorm': 1, 'anti_undead': 1, 'blind': 1, 'mind_control': 1,
    'spirit': 1, 'release': 1, 'mana_pool': 1, 'magic_resist': 1
};

var spellBooksRead = {
    'base': 0, 'shield': 0, 'constanta': 0, 'heal': 0, 'stun_undead': 0,
    'firestorm': 0, 'anti_undead': 0, 'blind': 0, 'mind_control': 0,
    'spirit': 0, 'release': 0, 'mana_pool': 0, 'magic_resist': 0
};

var equipLevels = {};
var unlockedEquip = [];

var playerWood = 0;
var playerStone = 0;
var skinsGivenToElder = 0;

var playerInventory = { equip: [], consumables: {} };
var playerEquipped = { head: null, body: null, weapon: null, ring: null, amulet: null, feet: null }; 

var alertCallback = null; 
var banditDefeated = false;
var banditKilled = false;
// Награда за бандита (150 зол. + 10 алмазов + XP) выдана один раз:
// не даёт F5 на попапе/в диалоге фармить стартовый бой.
var banditRewardClaimed = false;
var townHallIntroDone = false; 
var undeadIntroLost = false; 
var playerHasLibrarySpell = false; 
var librarySpellUpgraded = false; 
var isChangingClass = false; 
var midlockLocked = false; 
var authRewardClaimed = false; 

// === КРИСТАЛЛ СВЯЗИ (подарок старосты при уходе в Мидлок) ===
var hasCommunicationCrystal = false;
var crystalFirstClickDone = false;
// Староста вышел на связь после разблокировки центра Мидлока (2-я глава).
// Держится до завершения elderAmuletDialogueDone — пока горит «Входящий зов».
var elderCrystalCallReceived = false;

// === ФЛАГ РЕЖИМА РАЗРАБОТЧИКА (ДЛАНЬ ДУХА) ===
var isDevModeUnlocked = false;

var arenaUnlocked = false;
var arenaGhostIntroDone = false;
var etherealFlowers = 5;
var lastFlowerRegenTime = Date.now();
var arenaPoints = 0;

var roadsUnlocked = false;
var roadsIntroDone = false;
var roadsCurrentPeriod = "";
var roadsAvailable = [];
var activeRoadJourney = null;
var roadRewardState = { day: '', counts: {}, repeatPending: false };

var elderInterruptedElite = false; 
var beastHuntingUnlocked = false;  
var townHallRebuilt = false;       
// Восстановление деревни: уровни построек (Лесопилка, Каменоломня, Кузница, Лаборатория, Часовня)
var villageBuildLevels = '0,0,0,0,0';
// Лимиты деревни на реальный день (сбор/отдых): закрывают фарм ресурсов
// бесплатным переводом времени. Формат: { day: 'YYYY-M-D', gather: 0, rest: 0 }.
var villageDailyState = { day: '', gather: 0, rest: 0 };

var weakUndeadKilled = 0; 
var elitePhaseActive = false; 
var currentEliteBossIndex = 0; 

var midlockIntroDone = false;
var midlockSpiritDefeated = false;
var girlEncounterDone = false;
var necromancerUnlocked = false;
var necromancerIntroDone = false;
var isEndingPhase = false;

var aliciaQuestActive = false;
var spiritsKilledForAlicia = 0;
var aliciaWaitingInMidlock = false;
var aliciaMidBattleDone = false;
var invokerEncountered = false;
var midlockCenterUnlocked = false;
var gerardEnding = '';
var aristocratFirstBattleDone = false;
var aristocratDefeated = false;
var aristocratsKilled = 0;
var elderAmuletDialogueDone = false;
var bloodsuckerDefeated = false;
var gerardTownHallUnlocked = false;
var atTownHallGates = false;
var townHallIllusionDone = false;
var gerardDefeated = false;
var currentLocation = 'midlock';
var currentLocationVisual = null;
var postGameTutorialDone = false;
var chapter1Complete = false;
var fireInterludeDone = false;
var burningVillageActive = false;
// Староста обещал собрать слухи о юноше в огне и маге воды (огненная вставка).
// Держится, пока эта линия не получит продолжение.
var elderInfoPending = false;
// Побочка «Магослов в лесу» (глава 2, после открытия Амулета возврата):
// elderClueDone — сцена у огонька-черепа сыграна (неверный или верный пароль);
// elderClueOutcome — 'wrong' (огонёк погас от неверного пароля) | 'right'
// (магослов назвал старосту предателем из Бланк-Ваама, староста потушил его).
var elderClueDone = false;
var elderClueOutcome = '';
// Глава 3 «Ирисмунд» (вход после финала главы 2): irismondIntroDone — сцены
// прибытия и ворот сыграны; irismondGateResult — 'exiled' (вышвырнуты прочь) |
// 'passed' (пропущены по слову Алисии); irismondDistrict — 'rich' (богатый
// район, Верхний Ирисмунд) | 'lower' (бедный район, Нижний Ирисмунд) |
// 'outskirts' (старые окраины за стеной).
var irismondIntroDone = false;
var irismondGateResult = '';
var ch3GateKarmaGiven = false;
var irismondDistrict = '';
// Время суток гл. 3 (логика в story_time.js): 'morning'|'day'|'evening'|'night'.
var ch3TimeOfDay = 'morning';
var ch3DayCount = 1;
// Снимок журнала заданий, зафиксированный при последнем открытии «Заданий»
// (уведомления журнала: точка + плашка при изменении любого квеста).
var ch3QuestSeen = '';
// Заклинания инквизиции, изученные у секты «Лишённые света» (id из InqSpellsDB).
var learnedInqSpells = [];
// Входная сцена секты «Лишённые света» (знакомство) сыграна — повторные заходы
// в развалины дома открывают хаб изгоев сразу, без повторного диалога.
var sectIntroDone = false;
// Алхимия Ирисмунда: alchemyUnlocked — диалог со старым алхимиком пройден,
// меню алхимии доступно; battlePotionSlot — зелье, назначенное в боевой
// слот под вторым заклинанием ('' = слот пуст).
var alchemyUnlocked = false;
var battlePotionSlot = '';
// Заказы алхимика (повторяемые): alchOrderActive — id текущего заказа с доски
// ('' = заказа нет, можно взять); alchOrderLastId — id последнего сданного
// заказа (чтобы не выпал повтором сразу); alchOrderDone — сколько заказов
// сдано всего (флаг прогресса).
var alchOrderActive = '';
var alchOrderLastId = '';
var alchOrderDone = 0;
// Особняк графа (богатый район, глава 3): manorIntroDone — сцена знакомства
// с няней Элеонорой сыграна; nannyQuestActive — квест «Запретное лекарство»
// выдан; nannyBalmKnown — алхимик рассказал рецепт бальзама;
// nannyQuestMedicineDelivered — бальзам доставлен няне;
// staffEnchantUnlocked — открыта стойка зачарованных посохов;
// staffEnchant — активное зачарование ('' | 'student').
var manorIntroDone = false;
var nannyQuestActive = false;
var nannyBalmKnown = false;
var nannyQuestMedicineDelivered = false;
// sceneCheckpoint - id прерванной сцены для авто-возобновления после F5.
var sceneCheckpoint = '';
// tabHintsSeen - какие вкладки уже показали онбординг-подсказку.
var tabHintsSeen = {};
var staffEnchantUnlocked = false;
var staffEnchant = '';
// Чеклист 3.10 (16.10): «Посох светлой стражи» живёт в ОТДЕЛЬНОМ флаге —
// раньше занимал слот staffEnchant и молча перетирал minor/order3 (и наоборот:
// order3 терял +10% свету). Оба чара сосуществуют.
var lightwardStaff = false;
// Люциан (лавка посохов, богатый район): lucianIntroDone — знакомство сыграно;
// staffEnchant='minor' — куплен «Посох слабой помощи» (+5% эффективности заклинаний);
// 'order3' — посох Третьего Порядка за квестом (модификации классовых заклинаний
// + манакост +15%). lucianQuestActive/Done — квест «подопытного посоха
// Ослепления»; lucianTestSubject — 'soldier'|'alicia'|'self' (кто испытал).
// aliciaSecretDone — Алисия спросила о прошлом Избавителя; он попросил
// хранить тайну его личности (только добрая ветка, без drunkInsultDone).
var lucianIntroDone = false;
var lucianQuestActive = false;
var lucianQuestDone = false;
var lucianTestSubject = '';
// Этап 1 квеста «Подопытный» (канон 2026-09-28, посох ПОКА не выдаётся):
// lucianTestDone — испытание посоха Ослепения проведено; lucianBlindActive —
// Избавитель ослеплен после опыта на себе (весь UI скрыт «туманом», одна
// кнопка — поговорить с Люцианом); aliciaHeadache — Алисия мучается мигренью
// после опыта и не выйдет из комнаты до бала (≠ пьяная обида: она сама
// согласилась, держится обида не на игрока).
var lucianTestDone = false;
var lucianBlindActive = false;
var aliciaHeadache = false;
// Этап 2 квеста Люциана — Иллюминатос (канон 2026-09-29): lucianIllumAgreed —
// согласился испытать секретный посох ночью (ждать ночи на улицах rich);
// lucianIllumOutcome — '' | 'fled' (сбежал от барона, посоха не будет, Люциан
// обижен) | 'apologized' (взял вину, извинился) | 'lost' (проиграл дуэль) |
// 'stood' (довёл барона до 50% HP — тот сам прекратил бой). lucianKraiGreeting —
// финальный выбор: '' | 'refused' («Не твоё дело») | 'capital' («В столицу» —
// привет мастеру-волшебнику Краю Ваммару, +1 праведности).
var lucianIllumAgreed = false;
var lucianIllumOutcome = '';
var lucianKraiGreeting = '';
var aliciaSecretDone = false;
// Основной квест алхимика (доставка повару Каспару в дом Ирисмундов):
// cookQuestStarted — задание взято (алхимик выдал зелье невидимости);
// cookDelivered — зелье доставлено повару (стража у ворот пропускает «своего»);
// drunkInsultDone — Избавитель выпил варево сам и опозорился перед Алисией
// (она холодна до бала; обижен алхимик; побочные задания части 1 блокируются).
var cookQuestStarted = false;
var cookDelivered = false;
var drunkInsultDone = false;
    // gateOpen — ворота улажены: Каспар словом перед бароном (доставка + рассказ
    // про ворота) либо баронская задача выполнена (пьяная ветка). До этого стража
    // не пускает Избавителя ни в город, ни на окраины; baronGateQuestActive —
    // баронская задача «тварь у стены» взята (на время её выполнения стража
    // пропускает — барон приказал).
    var gateOpen = false;
var baronGateQuestActive = false;
// gateSmuggled (канон 01.10): первый удачный проход с зельем невидимости
// запомнил слепые зоны патрулей — вход в богатый район больше не требует зелий
// (контрабандный маршрут; официальное gateOpen — отдельный, сюжетный пропуск).
var gateSmuggled = false;
// kitchenAccess — заговорил зубы Алисии и проник на кухню к Каспару;
// dessertQuestActive/Done — побочка «Самый вкусный десерт для Алисии»;
// aliciaDessert — разузнанная слабость Алисии к сладкому (флейвор).
var kitchenAccess = false;
var dessertQuestActive = false;
var dessertQuestDone = false;
var aliciaDessert = '';
// Основной квест первого акта гл. 3 «Тень над графом» (болезнь графа → снадобье):
// countCureStage — стадия цепочки: '' | 'balm' (запретный бальзам) | 'diagnosis'
// (разгадать хворь) | 'lowerOpen' (флакон дыхания взят, дорога в Нижний) |
// 'lorianMet' (Лориан отказал, переговоры открыты) | 'phial' (диагноз поставлен,
// виноватых нет) | 'lorianAgreed' (согласие получено) | 'duskcap' (сумеречник
// добыт) | 'cureBrewed' (снадобье сварено). countRisen — граф встал, бал объявлен.
// lorianStance — итог переговоров: 'convinced' | 'threatened' | 'refused';
// lorianArgs — засчитанные аргументы {division, innocent, threat};
// almshouseHeard — правда о разделении города (богадельня / Старый Льюис);
// ballDay — день бала-маскарад (мягкий дедлайн, 0 = не назначен);
// ballHeld — бал прошёл БЕЗ выздоровления графа (ухудшенный вариант).
var countCureStage = '';
var lorianStance = '';
var lorianArgs = { division: false, innocent: false, threat: false };
var lowerDistrictOpen = false;
var almshouseHeard = false;
var countRisen = false;
var ballDay = 0;
var ballHeld = false;
// Глоук единственен (канон 01.10): тварь из Мглистой Пустыни одна — gloukKilled
// навсегда закрывает бой в цистернах; cisternsFirstVisited — первый спуск был
// атмосферным (без встречи), встреча со второго спуска.
var gloukKilled = false;
var cisternsFirstVisited = false;
// Подводка к балу (story_ball_eve.js): ballAnnounced — Алисия нашла героя и
// объявила бал (через день после снадобья, только в чистой ветке);
// ballAnnounceDay — день объявления; ballPhase (''|'eve') — после точки
// невозврата («Войти на бал») весь город готовится: лавки закрыты, секта
// заперта с запиской, карточка «Войти в зал» ведёт к входу на бал.
var ballAnnounced = false;
var ballAnnounceDay = 0;
var ballPhase = '';
// ballStoodUp — на балу игрок вступился за Люциана (story_ball_eve.js).
// БАГ (аудит 20.10): флаг ставился только на window и не был ни в одной из
// пяти точек цикла сейва → после reload терялся, и реплика Алисии в акте 2
// всегда шла по ветке «никто не ждал, что маг осмелится поднять руку».
var ballStoodUp = false;
// Бал (сцена зала, 02.10): ballEntered — вход в зал сыгран (Алисия в костюме
// дракона, граф Генрих; повторный клик по карточке открывает меню сразу);
// ballWineTaken — бутылок Вейсмарского взято со столика (лимит 3, четвёртая
// приводит Элеонору); ballTalkedBaron/ballTalkedLucian — разговоры на балу
// состоялись (вместе открывают «Тень у порога»).
var ballEntered = false;
var ballWineTaken = 0;
var ballTalkedBaron = false;
var ballTalkedLucian = false;
// Финал акта 1: ballShadowDone — сцена Галдика сыграна (появилась «Вторая
// часть бального зала»); ballGirlComforted — утешена Кастория (открылась
// Алисия); ballNobleDone — дворянин побеждён; ballAct1Done — занавес акта 1
// (город возвращён, ballHeld=true).
var ballShadowDone = false;
var ballGirlComforted = false;
var ballGirlBrushed = false;
var ballNobleDone = false;
var ballAct1Done = false;
// Акт 2, ночь после бала (story_act2.js): город заперт — дом закрыт, лавки
// заперты, в одиночку по улицам нельзя; снимается «Переждать до утра».
var act2NightLock = false;
// Акт 2, утро (story_act2.js): act2MorningDone — утренний диалог с Алисией
// сыгран; act2SectChecked — сектанты навещены (квест); act2MasonEnrolled —
// записан каменщиком через контору Блэксвита (путь тихого проникновения).
var act2MorningDone = false;
var act2SectChecked = false;
var act2MasonEnrolled = false;
// Путь каменщика (акт 2): castleForemanMet — десятник представлен;
// castleDaysWorked — отработанных дней (стадии доступа к ярусам замка
// растут с опытом: /2, потолок 3). castleHubActive — хаб стройки (как
// manorHub, не сериализуется).
var castleForemanMet = false;
var castleDaysWorked = 0;
// Акт 2, кабинет лорда и замок: act2AliciaWarned — Алисия предупредила про
// родню (дорога в замок открыта, кабинет лорда виден); act2CountMet — диалог
// с графом Генрихом сыгран; act2ArchitectAgreed — согласился на путь
// архитектора (предложение Штейзера).
var act2AliciaWarned = false;
var act2CountMet = false;
var act2ArchitectAgreed = false;
// Акт 2, замок изнутри (story_act2.js, четыре яруса, канон 05.10):
// castleTierIntroduced — первое прибытие уже открыло «свой» ярус (каменщик —
// спальня рабочих; архитектору гостевые покои показываются, пока не сыгран
// castleGuestIntroDone); castleVistIntroDone / castleGuestIntroDone /
// castleDormIntroDone — первые визиты на ярусы; castle*Met — знакомства:
// Елена, Фортас, Нокс, Кастория, Густав Ральс, работники спальни.
// Реплики жильцов — ЗАГЛУШКИ под канон пользователя.
var castleTierIntroduced = false;
var castleVistIntroDone = false;
var castleGuestIntroDone = false;
var castleDormIntroDone = false;
var castleElenaMet = false;
var castleFortasMet = false;
var castleNoxMet = false;
var castleCastoriaMet = false;
var castleGustavMet = false;
var castleWorkersMet = false;
// Таймер тайны замка (канон 05.10): castleRiddleDeadline — день календаря
// (ch3DayCount), до которого надо разгадать загадки замка (15 дней от
// заселения); castleRiddlesFailed — срок истёк (последствия пока не канон).
var castleRiddleDeadline = 0;
var castleRiddlesFailed = false;
// День 1 каменщика (канон 05.10): castleCastoriaWaterDone — сцена с Касторией
// и водой отыграна; castleGaldikTopKnown — подсказка «Галдик на самом верху»
// получена (боковая запись журнала s_galdik_top).
var castleCastoriaWaterDone = false;
var castleGaldikTopKnown = false;
// День 2 каменщика (канон 05.10): castleWorkerMissingSeen — утренняя сцена
// пропавшего работника (вещи на соседней койке + слова Горма про ключи).
var castleWorkerMissingSeen = false;
// День 3 + механики детектива (канон 05.10): castleSuspicion — подозрения
// (3 = изгнание со стройки, акт 3 с изменённой кат-сценой, правда недостижима);
// castleExpelled — изгнан; castleTruthBits — bitmask кусочков правды (7 всего,
// ≥3 собирают картину, все 7 — ачивка «Безупречный детектив» + награда, TBD);
// castleEavesdropDone — сцена подслушивания у двери Вистерионов отыграна.
var castleSuspicion = 0;
var castleExpelled = false;
var castleTruthBits = 0;
var castleEavesdropDone = false;
var act2FinaleDone = false;
// АКТ 3 — погоня на крыше храма (09.10, уточнение): единая цепочка для всех
// (бой с ребёнком в акте 2 провоцирует безумие). act3MarmasDone — бой с
// Мармасом прерван/завершён (он мёртв); act3FinaleDone — выбор руки/отказ
// в безумии сделан, катсцены финала сыграны.
var act3MarmasDone = false;
var act3FinaleDone = false;
// Выбор в финале безумия: true — протянул руку (праведность), false — молчал.
var act3MadnessHand = false;
// Игрок у края крепостной стены (хаб-карточка «Шагнуть в пустоту»).
var act3MadnessAtWall = false;
// Цепочка финала безумия дошла до стены (true) — карточка «Шагнуть в пустоту»
// ведёт сразу к финалу; false — цепь прервана (перезагрузка), карточка
// продолжает цепочку с места обрыва (act3MadnessContinue).
var act3MadnessChainDone = false;
// Катсцена «занавес безумия» (3 слайда после «Довольно!») показана — чтобы F5
// в её окне переигрывал катсцену, а не пропускал её (аудит 25.11).
var act3MadnessCurtainDone = false;
// АКТ 3, ВЕТКА РАЗГАДКИ (11.10): после занавеса акта 2 разгадавший просыпается
// на свалке замка и идёт через двор/балкон к безумному Галдику; по пути —
// хижина алхимика (Льюис+Мармас) и залитый светом Гвендины город.
// act3RiddleEntry — падение было по разгадке (не изгнание) → ветка свалки;
// act3MarmasChurchDone — Мармас перехватил на пороге потайной комнаты церкви,
// бой отыгран, он ушёл (не мёртв);
// act3DumpStage — прогресс восхождения: 'dump'→'looked'→'yard'→'balcony';
// act3HutSceneDone — сцена в хижине алхимика сыграна;
// act3LightFlood — город залит Светом Гвендины (районные карточки заменены
// на линейные выходы, только вперёд);
// act3MarmasRunDone — Мармас убежал в замок (стоп-точка ветки);
// act3Identity — 'righteous'|'apostate': выбор идентичности в хижине;
// act3HopeAnswer — завязка Льюиса: 'think' («я подумаю»);
// act3ElenaAmbushDone — засада Елены+Фортаса у ворот замка отыграна,
// Избавитель оставлен перед церковью;
// act3GaldikNoteRead — записка Галдика на алтаре прочитана.
var act3RiddleEntry = false;
var act3MarmasChurchDone = false;
var act3DumpStage = '';
var act3HutSceneDone = false;
var act3LightFlood = false;
var act3MarmasRunDone = false;
var act3Identity = '';
var act3HopeAnswer = '';
var act3ElenaAmbushDone = false;
var act3GaldikNoteRead = false;
// АКТ 3, ВЕТКА НЕРАЗГАДАВШЕГО (12.10): изгнанный из замка (<4 осколков по
// дедлайну / 3 подозрения) после катсцен изгнания получает занавес «КОНЕЦ
// ВТОРОГО АКТА» и свой акт 3: Галдик не торопится — Свет Гвендины опускается
// над городом медленно, дома закрыты, разведку даёт звонок Лины. Финал —
// леса недостроенного собора, где пару Галдик+Мармас (копия в облике
// оригинала) принимает игрока за прохожего мага и только перед смертью
// понимает, кто он.
// act3FailedEntry — занавес сыгран, ветка открыта;
// act3FailedStage — прогресс: 'start'→'intel'→'outskirts'→'road'→'yard'→'church';
// act3PairDone — бой с парой выигран, финал главы сыгран.
// act3FailedHutActive — открыт хаб хижины сектантов (заклинания/снаряжение).
var act3FailedEntry = false;
var act3FailedStage = '';
var act3PairDone = false;
var act3FailedHutActive = false;
var act3FailedHutLeft = false;
var act3HutLeft = false;
// Финал ветки неразгадавшего (14.10): после «КОНЕЦ ТРЕТЬЕГО АКТА» игрок у
// повозки на краю Мглистой Пустыни. act3CarriageWaiting — хаб с одной
// карточкой «Повозка» открыт; act3CarriageTalkDone — дух уже говорил;
// act3DesertEndDone — пророчество (Город → черви → голос духа) отыграно,
// повторные «Задремать» → заглушка «Глава 4 в разработке».
var act3CarriageWaiting = false;
var act3CarriageTalkDone = false;
var act3DesertEndDone = false;
// Утешительный приз ветки неразгадавшего (15.10): Лина присылает через
// хрусталь провиант в пустыню, если Барто спасён (bartoStage==='done').
// Флаг — чтобы подарок выдался ровно один раз (guard от повторного вызова).
var act3ConsolationGranted = false;
// Чеклист 2.5/2.6 (16.10): bartoLucianPaid — Барто уже оплатил Люциана
// (30 золота), после загрузки сейва повторная оплата не идёт; 
// act3MarmasChurchCtx — бой с Мармасом на пороге церкви (исход «Мармас уходит»,
// гейт прерывания безумия в combat_core) — иначе после reload ветка ломается.
var bartoLucianPaid = false;
var act3MarmasChurchCtx = false;
// Точки подозрения (07.10): castleRumorDone — ропот на построении отыгран;
// castleListsTried — списки десятника выписаны; castleNightYardDone — ночной
// двор отыгран (каждая точка играется один раз).
var castleRumorDone = false;
var castleListsTried = false;
var castleNightYardDone = false;
// Причина изгнания (08.10): 'deadline' — дедлайн дня 16 при <4 осколках,
// 'suspicion' — три подозрения; '' — не изгнан. Нужна акту 3 (изменённая кат-сцена).
var castleExpelCause = '';
// День 4 (канон 06.10): castleDay4Done — прерывание работы Галдиком отыграно;
// castleCastoriaKeyGiven — Кастория дала ключ от комнаты Густава; castleDiaryRead —
// дневник прочитан (осколок «Нокс — фальшивка», бит 2); castleFairyTaleDone —
// сказка выбрана (карма); castleNightAbsences — ночей вне замка (3 = увольнение).
var castleDay4Done = false;
var castleCastoriaKeyGiven = false;
var castleDiaryRead = false;
var castleFairyTaleDone = false;
var castleNightAbsences = 0;
// Три Галдика (бои 06.10): marmasReportSpell — самый частый каст игрока в
// бою с Мармасом («доклад»), из него настоящий Галдик строит «Уроки
// наблюдателя» в финальном бою.
var marmasReportSpell = '';
// Сопротивление свету (реканон 06.10): атаки семьи Галдиков и Кольца
// приговора проверяют ЕГО (база 0% — любое снижение сразу в минус);
// Лина научит световому резисту во втором акте.
var playerLightResist = 0;
// 4 осколка (правка 18.10, было «день 9»): castleLinaArrived — Лина пришла в
// замок сразу после сбора порога разгадки (изгнание больше не грозит); linaTrained — тренировки пройдены (свет. резист 50%);
// linaCallPending — изгнанному звонит Лина (кристалл «поработан» ею);
// linaLesson — пройденные уроки тренировки (0-3); lucianLightStaffStage —
// квест Люциана на Посох светлой стражи (''/active/done).
var castleLinaArrived = false;
var linaTrained = false;
var linaCallPending = false;
var linaLesson = 0;
var lucianLightStaffStage = '';
// Усложнённая добыча осколков (канон 06.10): castleSpiritStage — ступени
// вызова Духа Прошлого (0 холод → 1 кольцо-медитация → загадка); 
// castleWindowShimmer — дрожь над церковью замечена (без Кастории не 
// подтверждить); castleWorkerThingsSearched — вещицы пропавшего работника
// осмотрены (крюк-отмычка = ключ к недостроенному крылу).
var castleSpiritStage = 0;
var castleWindowShimmer = false;
var castleWorkerThingsSearched = false;
// Цена провала (06.10): castleSpiritCooldown — день арки, с которого дух
// снова придёт после неверного ответа на загадку (штраф = 2 дня таймера).
var castleSpiritCooldown = 0;
// Воронка знакомства (06.10): alchemistDoorSeen — игрок прочёл записку на
// запертой двери алхимика («Я дома у друзей») и имеет повод заглянуть в
// хижину культистов; сам алхимик сидит у сектантов и возвращается после
// знакомства с изгоями (сектIntroDone открывает его хижину).
var alchemistDoorSeen = false;
// Ветка архитектора (06.10): archBooksGiven — учебники получены (манеры +
// архитектура Галмонда); archExamAttempts — попытки экзамена (0-3);
// archExamDone — экзамен сдан (Эвглен представлен замку); archExamFailed —
// 3 провала, ветка закрыта (путь каменщика остаётся).
var archBooksGiven = false;
var archExamAttempts = 0;
var archExamDone = false;
var archExamFailed = false;
// Пребывание Эвглена в замке (07.10): castleArchDaysWorked — отработанные дни
// зодчего (утренний обмер, жалованье от барона); archGormAsked — Горм
// рассказал о пропавшем работнике (кусок правды ①); galdikProbeDone —
// Галдик приходил «поговорить о сводах» (зонд с двойным дном);
// archPlanVisitDone — визит к Елене с планом работ (кусок правды ②);
// castleArchFirstMorningDone — первое утро с соседкой Касторией сыграно.
var castleArchDaysWorked = 0;
var archGormAsked = false;
var galdikProbeDone = false;
var archPlanVisitDone = false;
var castleArchFirstMorningDone = false;
// Зов старосты в главе 3 (продолжение линии «Огонь в деревне» — Радан/Адамас):
// ch3ElderCallPending — староста собрал обещанные сведения и вышел на связь
// (после первой выполненной побочки гл. 3; хрусталь горит «Входящий зов»);
// ch3ElderCallDone — звонок через кристалл сыгран (балом не закрывается).
var ch3ElderCallPending = false;
var ch3ElderCallDone = false;
// «Хроноворд» (продолжение зова старосты — Радан/Адамас, story_elder_chronicle.js):
// elderChronicleOffered — староста показал книгу (предложение прозвучало);
// elderChronicleEntered — Избавитель побывал в прошлом (повторный разговор
// начинается сразу с раскрытия книги); elderChronicleDone — отрезок завершён;
// elderChronicleChoice — 'truth' (староста мрачнеет, уносит книгу сжечь)
// | 'lie' (книга остаётся у старосты, тот ищет дальше).
var elderChronicleOffered = false;
var elderChronicleEntered = false;
var elderChronicleDone = false;
var elderChronicleChoice = '';
// Квест Лины «Свечные ножи» (story_lina_knives.js): linaKnifeStage — стадия
// (''|'active'|'note'|'done'); linaKnifeAskedLorian/Alicia — расспросы сделаны;
// linaKnifeLead — Каспар указал на записку в архиве (библиотека открыта);
// linaNoteRead / linaSignatureTorn — записка прочитана / подпись графа оторвана;
// linaAntiHouse — Лина настроена против дома Ирисмунд (полная правда);
// koveant* — знакомство с Ковеантом Брайлем (мастер ключей, Нижний город):
// IntroDone/Supported (поддержал, а не осудил), JointAgreed (совместный взлом)
// / KeyBought (ключ за 100 золота).
var linaKnifeStage = '';
var linaKnifeAskedLorian = false;
var linaKnifeAskedAlicia = false;
var linaKnifeLead = false;
var linaNoteRead = false;
var linaSignatureTorn = false;
var linaAntiHouse = false;
var koveantIntroDone = false;
var koveantSupported = false;
var koveantJointAgreed = false;
var koveantKeyBought = false;
// Квест Барто «Отчаяние слабоверящего» (story_barto_despair.js):
// bartoStage (''|'confessed'|'helper'|'done'); bartoApproachCount — попытки
// заговорить (2 отказа → молчание); bartoWithLina — Лина сопровождает (квест
// Лины выполнен); bartoHelper (''|'alicia'|'lucian'); bartoAmuletGiven —
// амулет вручён; bartoWarned — Лина предупреждала снаружи (после снадобья);
// bartoDead / bartoCassianPending — Кассиан Грей убил Барто после бала.
var bartoStage = '';
var bartoApproachCount = 0;
var bartoWithLina = false;
var bartoHelper = '';
var bartoAmuletGiven = false;
// bartoHealingDone — сцена исцеления Барто (и спарринг с Дуррианом на ветке
// Люциана) уже отработана: защищает от повторной выдачи 15 алмазов/опыта по F5.
var bartoHealingDone = false;
var bartoWarned = false;
var bartoDead = false;
var bartoCassianPending = false;
// Квест Дурриана «Броня для изгоя» (story_durrian_armor.js): durrianStage
// (''|'active'|'truth'|'done'); durrianSpencerRefused — дверной отказ Спенсера
// отыгран; durrianKoveantAsked — Ковеант отказался от взлома (канон: украсть
// броню невозможно); durrianNannyAsked — няня рассказала про хлипкого мальчика
// (Спенсер = Джавелинс Коут, свечной нож Галдика).
var durrianStage = '';
var durrianSpencerRefused = false;
var durrianKoveantAsked = false;
var durrianNannyAsked = false;
// Вводный эпизод «Сон» (story_intro.js): день Румиса в столице до падения.
// introEpisodeStage: ''|'wake'|'barracks'|'street'|'shop'|'call'|'prosp'|'spire'|'hall'|'office'|'markets'|'battle'|'outro'|'done';
// introBarracksLooked/Talked — осмотрелся в казарме / поговорил с Избавителем;
// introBallChoice: ''|'help'|'refuse' (карма сна НЕ переносится в игру);
// introMagicSchool: ''|'temptation'|'protection'|'annihilation';
// introSpellBookGiven/Upgraded — книга магии получена/прочитана;
// introHoratiusCallHeard — звонок Избавителя про Инквизицию и мастера Горация;
// introGaldikSeen / introKingSeen — мимолётные взгляды Галдика и Дианора III;
// introInquisitorMet — встреча в приёмной Инквизиции;
// introNovariyDone / introPapersTaken — разговор с Новарием и бумаги;
// introOldMarketsOpen — открыты Старые рынки перед боем;
// introCultistsDefeated / introEpisodeDone — бой и завершение эпизода.
var introEpisodeActive = false;
var introEpisodeStage = '';
var introBarracksLooked = false;
var introBarracksTalked = false;
var introBallChoice = '';
var introMagicSchool = '';
var introSpellBookGiven = false;
var introSpellUpgraded = false;
var introHoratiusCallHeard = false;
var introGaldikSeen = false;
var introKingSeen = false;
var introInquisitorMet = false;
var introNovariyDone = false;
var introPapersTaken = false;
var introOldMarketsOpen = false;
var introCultistsDefeated = false;
var introEpisodeDone = false;
// runtime-флаги хабов эпизода (не сохраняются, восстанавливаются по stage)
window.introBarracksHubActive = false;
window.introStreetHubActive = false;
window.introShopHubActive = false;

var currentIndex = 0;
var isTransitioning = false; 
var prologueIntroActive = false;

var lastRaidTime = 0;
var unlockedAtlasIds = [];
var atlasSeenIds = [];

var quests = [
    { id: 'q1', type: 'kill_undead', title: "Очищение пустошей", desc: "Уничтожьте 3 слабых мертвецов.", target: 3, current: 0, rewardGold: 150, rewardXp: 50, icon: "", claimed: false },
    { id: 'q2', type: 'kill_beast', title: "Сезон охоты", desc: "Одержите победу над любым диким зверем.", target: 1, current: 0, rewardGold: 200, rewardXp: 30, icon: "", claimed: false },
    { id: 'q3', type: 'buy_shop', title: "Постоянный клиент", desc: "Совершите 1 покупку в магазине редкостей.", target: 1, current: 0, rewardGold: 50, rewardXp: 100, icon: "", claimed: false }
];

var combatIntervals = []; 
var battleState = {
    active: false, mana: 0, playerHp: 500, playerMaxHp: 500, enemyHp: 200, enemyMaxHp: 200,
    shieldEndTime: 0, enemyType: '', originalEnemyType: '', enemyDmg: 100, spellCooldown: 0, attackCount: 0, nextHitIsCrit: false, spellTick: 0,
    constantActive: false, constantVisible: false, enemyStunTurns: 0, enemyBlindTurns: 0,
    mindControlActive: false, spiritActive: false, spiritAbsorbed: 0, playerExhausted: false, rotStacks: 0,
    shieldArmorBonus: 0, spiritAbsorbPct: 0.30, etherealTurns: 0,
    girlDmgMult: 1.0, playerBurnTurns: 0
};

window.safeNumber = function(value, fallback = 0) {
    const num = Number(value);
    return Number.isFinite(num) ? num : fallback;
};

window.normalizeSaveData = function(data) {
    if (!data || typeof data !== 'object') return null;

    const defaultQuest = [
        { id: 'q1', type: 'kill_undead', title: "Очищение пустошей", desc: "Уничтожьте 3 слабых мертвецов.", target: 3, current: 0, rewardGold: 150, rewardXp: 50, icon: "", claimed: false },
        { id: 'q2', type: 'kill_beast', title: "Сезон охоты", desc: "Одержите победу над любым диким зверем.", target: 1, current: 0, rewardGold: 200, rewardXp: 30, icon: "", claimed: false },
        { id: 'q3', type: 'buy_shop', title: "Постоянный клиент", desc: "Совершите 1 покупку в магазине редкостей.", target: 1, current: 0, rewardGold: 50, rewardXp: 100, icon: "", claimed: false }
    ];

    const normalized = { ...data };
    normalized.playerInventory = normalized.playerInventory && typeof normalized.playerInventory === 'object' ? {
        equip: Array.isArray(normalized.playerInventory.equip) ? normalized.playerInventory.equip : [],
        consumables: normalized.playerInventory.consumables && typeof normalized.playerInventory.consumables === 'object' ? normalized.playerInventory.consumables : {}
    } : { equip: [], consumables: {} };

    normalized.playerEquipped = normalized.playerEquipped && typeof normalized.playerEquipped === 'object' ? {
        head: normalized.playerEquipped.head || null,
        body: normalized.playerEquipped.body || null,
        weapon: normalized.playerEquipped.weapon || null,
        ring: normalized.playerEquipped.ring || null,
        amulet: normalized.playerEquipped.amulet || null,
        feet: normalized.playerEquipped.feet || null
    } : { head: null, body: null, weapon: null, ring: null, amulet: null, feet: null };

    normalized.equippedSpells = Array.isArray(normalized.equippedSpells) ? normalized.equippedSpells.slice(0, 3) : ['base', null, null];
    while (normalized.equippedSpells.length < 3) normalized.equippedSpells.push(null);

    const savedQuests = Array.isArray(normalized.quests) ? normalized.quests.filter(q => q && typeof q === 'object') : [];
    normalized.quests = savedQuests.length ? savedQuests.map(q => {
        const template = defaultQuest.find(item => item.id === q.id || item.type === q.type) || {};
        const repaired = { ...template, ...q };
        repaired.target = Math.max(1, window.safeNumber(repaired.target, template.target || 1));
        repaired.current = Math.max(0, Math.min(repaired.target, window.safeNumber(repaired.current, 0)));
        repaired.claimed = repaired.claimed === true;
        return repaired;
    }) : defaultQuest;
    normalized.unlockedAtlasIds = Array.isArray(normalized.unlockedAtlasIds) ? normalized.unlockedAtlasIds : [];
    normalized.atlasSeenIds = Array.isArray(normalized.atlasSeenIds) ? normalized.atlasSeenIds : [];
    normalized.roadsAvailable = Array.isArray(normalized.roadsAvailable) ? normalized.roadsAvailable : [];

    normalized.etherealFlowers = Math.max(0, Math.min(5, window.safeNumber(normalized.etherealFlowers, 5)));
    normalized.lastFlowerRegenTime = window.safeNumber(normalized.lastFlowerRegenTime, Date.now());
    normalized.playerGold = window.safeNumber(normalized.playerGold, 0);
    normalized.playerDiamonds = window.safeNumber(normalized.playerDiamonds, 0);
    normalized.playerBankDiamonds = window.safeNumber(normalized.playerBankDiamonds, 0);
    normalized.playerLevel = Math.max(1, window.safeNumber(normalized.playerLevel, 1));
    normalized.playerXp = Math.max(0, window.safeNumber(normalized.playerXp, 0));
    normalized.arenaPoints = Math.max(0, window.safeNumber(normalized.arenaPoints, 0));

    return normalized;
};

window.syncRuntimeState = function() {
    const syncMap = {
        playerGold, playerDiamonds, playerBankDiamonds, selectedClass, playerAvatar, baseStats,
        shieldProgress, playerInventory, playerEquipped, playerLevel, playerXp, quests, playerTalents,
        battleShards, shardsSpent, arenaShopLimits, lastArenaReset, equippedSpells,
        banditDefeated, banditKilled, banditRewardClaimed, townHallIntroDone, undeadIntroLost, playerHasLibrarySpell,
        librarySpellUpgraded, isChangingClass, midlockLocked, authRewardClaimed, isDevModeUnlocked,
        hasCommunicationCrystal, crystalFirstClickDone, elderCrystalCallReceived,
        arenaUnlocked, arenaGhostIntroDone, etherealFlowers, lastFlowerRegenTime, arenaPoints,
        roadsUnlocked, roadsIntroDone, roadsCurrentPeriod, roadsAvailable, activeRoadJourney, roadRewardState,
        elderInterruptedElite, beastHuntingUnlocked, townHallRebuilt, villageBuildLevels, villageDailyState, playerWood, playerStone,
        skinsGivenToElder, magicLevel, magicXp, elitePhaseActive, currentEliteBossIndex,
        weakUndeadKilled, spellLevels, spellBooksRead, playerRighteousness, playerApostasy,
        firstSkinHandled, playerPiercing, equipLevels, unlockedEquip, lastRaidTime,
        unlockedAtlasIds, atlasSeenIds, midlockIntroDone, midlockSpiritDefeated, girlEncounterDone,
        necromancerUnlocked, necromancerIntroDone, isEndingPhase, aliciaQuestActive,
        spiritsKilledForAlicia, aliciaWaitingInMidlock, aliciaMidBattleDone, invokerEncountered,
        midlockCenterUnlocked, aristocratFirstBattleDone, aristocratDefeated, aristocratsKilled,
        elderAmuletDialogueDone, bloodsuckerDefeated, gerardTownHallUnlocked, atTownHallGates,
        townHallIllusionDone, gerardDefeated, gerardEnding, currentLocation, currentLocationVisual, postGameTutorialDone, chapter1Complete,
        fireInterludeDone, burningVillageActive, elderInfoPending,
        elderClueDone, elderClueOutcome,
        irismondIntroDone, irismondGateResult, irismondDistrict, ch3GateKarmaGiven,
        ch3TimeOfDay, ch3DayCount,
        ch3QuestSeen,
        learnedInqSpells,
        sectIntroDone,
        alchemyUnlocked, battlePotionSlot,
        manorIntroDone, nannyQuestActive, nannyBalmKnown,
        nannyQuestMedicineDelivered, sceneCheckpoint, tabHintsSeen, staffEnchantUnlocked, staffEnchant, lightwardStaff,
        lucianIntroDone, lucianQuestActive, lucianQuestDone, lucianTestSubject,
        lucianTestDone, lucianBlindActive, aliciaHeadache,
        lucianIllumAgreed, lucianIllumOutcome, lucianKraiGreeting,
        aliciaSecretDone,
        cookQuestStarted, cookDelivered, drunkInsultDone,
        gateOpen, baronGateQuestActive, gateSmuggled,
        kitchenAccess, dessertQuestActive, dessertQuestDone, aliciaDessert,
        countCureStage, lorianStance, lorianArgs, lowerDistrictOpen,
        almshouseHeard, countRisen, ballDay, ballHeld,
        gloukKilled, cisternsFirstVisited,
        ballAnnounced, ballAnnounceDay, ballPhase, ballStoodUp,
        ballEntered, ballWineTaken, ballTalkedBaron, ballTalkedLucian,
        ballShadowDone, ballGirlComforted, ballGirlBrushed, ballNobleDone, ballAct1Done, act2NightLock,
        act2MorningDone, act2SectChecked, act2MasonEnrolled, castleForemanMet, castleDaysWorked,
        act2AliciaWarned, act2CountMet, act2ArchitectAgreed,
        castleTierIntroduced, castleVistIntroDone, castleGuestIntroDone, castleDormIntroDone,
        castleElenaMet, castleFortasMet, castleNoxMet, castleCastoriaMet, castleGustavMet, castleWorkersMet,
        castleRiddleDeadline, castleRiddlesFailed,
        castleCastoriaWaterDone, castleGaldikTopKnown,
        castleWorkerMissingSeen,
        castleSuspicion, castleExpelled, castleTruthBits, castleEavesdropDone, act2FinaleDone,
        act3MarmasDone, act3FinaleDone, act3MadnessHand, act3MadnessAtWall, act3MadnessChainDone, act3MadnessCurtainDone,
        act3RiddleEntry, act3MarmasChurchDone, act3DumpStage, act3HutSceneDone, act3LightFlood, act3MarmasRunDone, act3Identity, act3HopeAnswer, act3ElenaAmbushDone, act3GaldikNoteRead, act3FailedEntry, act3FailedStage, act3PairDone, act3FailedHutActive, act3FailedHutLeft, act3HutLeft, act3CarriageWaiting, act3CarriageTalkDone, act3DesertEndDone, act3ConsolationGranted, bartoLucianPaid, act3MarmasChurchCtx, alchOrderActive, alchOrderLastId, alchOrderDone,
        castleRumorDone, castleListsTried, castleNightYardDone, castleExpelCause,
        castleDay4Done, castleCastoriaKeyGiven, castleDiaryRead, castleFairyTaleDone, castleNightAbsences,
        marmasReportSpell,
        playerLightResist,
        castleLinaArrived, linaTrained, linaCallPending, linaLesson, lucianLightStaffStage,
        castleSpiritStage, castleWindowShimmer, castleWorkerThingsSearched,
        castleSpiritCooldown,
        alchemistDoorSeen,
        archBooksGiven, archExamAttempts, archExamDone, archExamFailed,
        castleArchDaysWorked, archGormAsked, galdikProbeDone, archPlanVisitDone, castleArchFirstMorningDone,
        ch3ElderCallPending, ch3ElderCallDone,
        elderChronicleOffered, elderChronicleEntered, elderChronicleDone, elderChronicleChoice,
        linaKnifeStage, linaKnifeAskedLorian, linaKnifeAskedAlicia, linaKnifeLead,
        linaNoteRead, linaSignatureTorn, linaAntiHouse,
        koveantIntroDone, koveantSupported, koveantJointAgreed, koveantKeyBought,
        bartoStage, bartoApproachCount, bartoWithLina, bartoHelper,
        bartoAmuletGiven, bartoHealingDone, bartoWarned, bartoDead, bartoCassianPending,
        durrianStage, durrianSpencerRefused, durrianKoveantAsked, durrianNannyAsked,
        introEpisodeActive, introEpisodeStage, introBarracksLooked, introBarracksTalked,
        introBallChoice, introMagicSchool, introSpellBookGiven, introSpellUpgraded,
        introHoratiusCallHeard, introGaldikSeen, introKingSeen, introInquisitorMet, introNovariyDone,
        introPapersTaken, introOldMarketsOpen, introCultistsDefeated, introEpisodeDone
    };

    Object.keys(syncMap).forEach(key => {
        if (typeof window !== 'undefined') {
            window[key] = syncMap[key];
        }
    });

    if (typeof window.playerInventory !== 'undefined' && !window.playerInventory.consumables) {
        window.playerInventory.consumables = {};
    }
    if (typeof window.playerEquipped !== 'undefined') {
        window.playerEquipped = { head: null, body: null, weapon: null, ring: null, amulet: null, feet: null, ...window.playerEquipped };
    }
    if (typeof window.etherealFlowers !== 'undefined') {
        window.etherealFlowers = Math.max(0, Math.min(5, Number(window.etherealFlowers) || 0));
    }
};

// Полная санитария окружения при откате времени / сбросе сюжета.
// Нужна, чтобы после отмотки состояния назад (например, к Ратуше) не оставалось
// зависших экранов боя/диалога и заблокированных кликов.
window.sanitizeStateRollbackEnvironment = function() {
    // a) Автораннер не должен продолжать жать кнопки по устаревшему состоянию.
    // Исключение: сам автораннер восстанавливает историю своим anti-stall.
    const runnerSelfRecovery = !!(window.AutoRunner && window.AutoRunner.internalRecovery);
    if (!runnerSelfRecovery && window.AutoRunner && typeof window.AutoRunner.stop === 'function') {
        window.AutoRunner.stop();
    }

    // b) Снимаем блокировки ввода.
    window.isTransitioning = false;
    isTransitioning = false;
    window.prologueIntroActive = false;
    prologueIntroActive = false;
    if (typeof window.unlockDialogueScroll === 'function') window.unlockDialogueScroll();

    // c) Гасим зависшие экраны.
    const tabBattle = document.getElementById('tab-battle');
    if (tabBattle) tabBattle.style.display = 'none';
    const diagScreen = document.getElementById('dialogue-screen');
    if (diagScreen) { diagScreen.style.display = 'none'; diagScreen.style.opacity = '0'; }
    const storyC = document.getElementById('story-container');
    if (storyC) { storyC.style.display = 'none'; }

    // d) Бой считается завершенным, иначе его обработчики перехватывают хаб.
    if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
    if (window.battleState) window.battleState.active = false;
    if (typeof battleState !== 'undefined' && battleState) battleState.active = false;

    // e) Возвращаем игрока в хаб с актуальными карточками.
    if (typeof window.updateMainCards === 'function') window.updateMainCards();
    if (typeof window.switchTab === 'function') {
        window.switchTab('main', document.getElementById('nav-btn-main'));
    }
    if (typeof window.openSubTab === 'function') window.openSubTab('tab-main');
};

// --- Чекпоинты сцен -------------------------------------------------------
// Сцена, прерванная F5, сохраняет свой id в сейве; после загрузки
// recoverInterruptedStoryState перезапускает её через реестр обработчиков.
window.registerSceneResume = function (id, fn) {
    if (!window.__sceneResumeHandlers) window.__sceneResumeHandlers = {};
    window.__sceneResumeHandlers[id] = fn;
};
window.setSceneCheckpoint = function (id) {
    window.sceneCheckpoint = id;
    if (typeof sceneCheckpoint !== 'undefined') sceneCheckpoint = id;
    if (typeof saveGame === 'function') saveGame();
};
window.clearSceneCheckpoint = function () {
    window.sceneCheckpoint = '';
    if (typeof sceneCheckpoint !== 'undefined') sceneCheckpoint = '';
    if (typeof saveGame === 'function') saveGame();
};

window.recoverInterruptedStoryState = function() {
    let changed = false;

    // Reloading during the center-unlock dialogue must not strand the player before the next playable branch.
    if (midlockIntroDone && midlockSpiritDefeated && girlEncounterDone && !aliciaQuestActive && !aliciaWaitingInMidlock && !midlockCenterUnlocked && !bloodsuckerDefeated) {
        midlockCenterUnlocked = true;
        changed = true;
    }

    // The post-bloodsucker dialogue leads to the town hall; restore that hand-off if the page was reloaded mid-dialogue.
    if (bloodsuckerDefeated && !gerardTownHallUnlocked && !gerardDefeated && !atTownHallGates) {
        gerardTownHallUnlocked = true;
        changed = true;
    }

    if (!changed && midlockIntroDone && !midlockCenterUnlocked && !bloodsuckerDefeated) {
        midlockCenterUnlocked = true;
        changed = true;
    }

    // F5 в диалоге/катсцене изгнания (старые сейвы): castleExpelled уже
    // сохранён, а act2FinaleDone/act3FailedEntry — нет. Без этого в замке
    // оставалась только мёртвая карточка «Изгнан со стройки».
    if (castleExpelled && !act2FinaleDone) {
        act2FinaleDone = true;
        act3FailedEntry = true;
        act3FailedStage = 'start';
        irismondDistrict = 'rich';
        currentLocation = 'irismond';
        currentLocationVisual = null;
        changed = true;
    }

    if (changed) {
        window.syncRuntimeState();
        // Откат сюжета назад = обязательная санитария зависших экранов и флагов.
        if (typeof window.sanitizeStateRollbackEnvironment === 'function') {
            window.sanitizeStateRollbackEnvironment();
        }
        if (typeof window.saveGame === 'function') window.saveGame();
    }

    // Обобщённый чекпоинт: сцена, прерванная F5, перезапускается после загрузки.
    if (window.sceneCheckpoint && window.__sceneResumeHandlers && typeof window.__sceneResumeHandlers[window.sceneCheckpoint] === 'function') {
        const __sceneId = window.sceneCheckpoint;
        let __tries = 0;
        const __tryResume = () => {
            try {
                if (window.sceneCheckpoint !== __sceneId) return;
                // Ждём, пока хаб реально покажется: иначе загрузка UI
                // закрывает диалог, который сцена успела открыть.
                const __hub = document.getElementById('game-hub');
                const __ready = __hub && getComputedStyle(__hub).display !== 'none';
                if (!__ready && __tries++ < 20) { setTimeout(__tryResume, 250); return; }
                const __fn = window.__sceneResumeHandlers[__sceneId];
                if (typeof __fn === 'function') __fn();
            } catch (e) { console.error('scene resume:', e); }
        };
        setTimeout(__tryResume, 500);
    }

    return changed;
};

// ==========================================
// СБРОС СОСТОЯНИЯ (НОВАЯ ИГРА)
// ==========================================
window.resetGameState = function(clearStorage = true) {
    window.__loadGameFailed = false;
    window.__gameSessionActive = true;
    playerGold = 0; playerDiamonds = 0; playerBankDiamonds = 0;
    selectedClass = "Защитник"; playerAvatar = 'av_rumis'; 
    baseStats = { hp: 500, shield: 1 }; shieldProgress = 0;
    playerLevel = 1; playerXp = 0;
    playerRighteousness = 0; playerApostasy = 0; firstSkinHandled = false; playerPiercing = 0;

    if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
    combatIntervals = [];
    battleState = {
        active: false, mana: 0, playerHp: 500, playerMaxHp: 500, enemyHp: 200, enemyMaxHp: 200,
        shieldEndTime: 0, enemyType: '', originalEnemyType: '', enemyDmg: 100, spellCooldown: 0, attackCount: 0, nextHitIsCrit: false, spellTick: 0,
        constantActive: false, constantVisible: false, enemyStunTurns: 0, enemyBlindTurns: 0,
        mindControlActive: false, spiritActive: false, spiritAbsorbed: 0, playerExhausted: false, rotStacks: 0,
        shieldArmorBonus: 0, spiritAbsorbPct: 0.30, etherealTurns: 0,
        girlDmgMult: 1.0, playerBurnTurns: 0
    };
    currentIndex = 0;
    isTransitioning = false;
    prologueIntroActive = false;

    playerTalents = { active: 'manaburn' };
    
    // Сброс новых переменных Арены и Магии
    battleShards = 0; shardsSpent = 0; arenaShopLimits = {}; lastArenaReset = Date.now();
    window.arenaTomes = {};
    equippedSpells = ['base', null, null];
    window.equippedSpells = equippedSpells;

    magicLevel = 1; magicXp = 0;

    spellLevels = { 'base': 1, 'shield': 1, 'constanta': 1, 'heal': 1, 'stun_undead': 1, 'firestorm': 1, 'anti_undead': 1, 'blind': 1, 'mind_control': 1, 'spirit': 1, 'release': 1, 'mana_pool': 1, 'magic_resist': 1 };
    spellBooksRead = { 'base': 0, 'shield': 0, 'constanta': 0, 'heal': 0, 'stun_undead': 0, 'firestorm': 0, 'anti_undead': 0, 'blind': 0, 'mind_control': 0, 'spirit': 0, 'release': 0, 'mana_pool': 0, 'magic_resist': 0 };

    equipLevels = {}; unlockedEquip = [];
    playerWood = 0; playerStone = 0; skinsGivenToElder = 0;
    playerInventory = { equip: [], consumables: {} };
    playerEquipped = { head: null, body: null, weapon: null, ring: null, amulet: null, feet: null };

    banditDefeated = false; banditKilled = false; banditRewardClaimed = false; window.banditRewardClaimed = false; townHallIntroDone = false; undeadIntroLost = false;
    playerHasLibrarySpell = false; librarySpellUpgraded = false; isChangingClass = false; midlockLocked = false; authRewardClaimed = false;

    isDevModeUnlocked = false;
    window.isDevModeUnlocked = false;

    hasCommunicationCrystal = false;
    window.hasCommunicationCrystal = false;
    crystalFirstClickDone = false;
    window.crystalFirstClickDone = false;
    elderCrystalCallReceived = false;
    window.elderCrystalCallReceived = false;

    arenaUnlocked = false; arenaGhostIntroDone = false; etherealFlowers = 5; lastFlowerRegenTime = Date.now(); arenaPoints = 0;
    roadsUnlocked = false; roadsIntroDone = false; roadsCurrentPeriod = ""; roadsAvailable = []; activeRoadJourney = null;
    roadRewardState = { day: '', counts: {}, repeatPending: false };
    elderInterruptedElite = false; beastHuntingUnlocked = false; townHallRebuilt = false;
    villageBuildLevels = '0,0,0,0,0'; window.villageBuildLevels = '0,0,0,0,0';
    villageDailyState = { day: '', gather: 0, rest: 0 }; window.villageDailyState = villageDailyState;
    weakUndeadKilled = 0; elitePhaseActive = false; currentEliteBossIndex = 0;

    midlockIntroDone = false; midlockSpiritDefeated = false; girlEncounterDone = false;
    necromancerUnlocked = false; necromancerIntroDone = false; isEndingPhase = false;
    lastRaidTime = 0; unlockedAtlasIds = []; window.unlockedAtlasIds = []; atlasSeenIds = []; window.atlasSeenIds = [];

    aliciaQuestActive = false; spiritsKilledForAlicia = 0; aliciaWaitingInMidlock = false;
    aliciaMidBattleDone = false; invokerEncountered = false; midlockCenterUnlocked = false; gerardEnding = '';
    aristocratFirstBattleDone = false; aristocratDefeated = false; aristocratsKilled = 0;
    // 15.12: UI читает window-зеркала первыми, поэтому сбрасываем и их —
    // иначе «Осколки душ» из Мидлока появлялись в первой главе новой игры.
    window.aristocratFirstBattleDone = false; window.aristocratDefeated = false; window.aristocratsKilled = 0;
    elderAmuletDialogueDone = false; bloodsuckerDefeated = false; gerardTownHallUnlocked = false;
    atTownHallGates = false; townHallIllusionDone = false; gerardDefeated = false;
    currentLocation = 'midlock'; currentLocationVisual = null;
    postGameTutorialDone = false;
    chapter1Complete = false;
    fireInterludeDone = false;
    window.fireInterludeDone = false;
    burningVillageActive = false;
    window.burningVillageActive = false;
    elderInfoPending = false;
    window.elderInfoPending = false;
    elderClueDone = false;
    window.elderClueDone = false;
    elderClueOutcome = '';
    window.elderClueOutcome = '';
    irismondIntroDone = false;
    window.irismondIntroDone = false;
    irismondGateResult = '';
    window.irismondGateResult = '';
    ch3GateKarmaGiven = false;
    window.ch3GateKarmaGiven = false;
    irismondDistrict = '';
    window.irismondDistrict = '';
    ch3TimeOfDay = 'morning';
    window.ch3TimeOfDay = 'morning';
    ch3DayCount = 1;
    window.ch3DayCount = 1;
    ch3QuestSeen = '';
    window.ch3QuestSeen = '';
    learnedInqSpells = [];
    lucianTestDone = false; lucianBlindActive = false; aliciaHeadache = false;
    lucianIllumAgreed = false; lucianIllumOutcome = ''; lucianKraiGreeting = '';
    aliciaSecretDone = false;
    sectIntroDone = false;
    window.sectIntroDone = false;
    alchemyUnlocked = false;
    window.alchemyUnlocked = false;
    battlePotionSlot = '';
    window.battlePotionSlot = '';
    manorIntroDone = false; nannyQuestActive = false; nannyBalmKnown = false; nannyQuestMedicineDelivered = false; sceneCheckpoint = ''; tabHintsSeen = {};
    staffEnchantUnlocked = false; staffEnchant = ''; lightwardStaff = false;
    window.lucianTestDone = false; window.lucianBlindActive = false; window.aliciaHeadache = false;
    window.lucianIllumAgreed = false; window.lucianIllumOutcome = ''; window.lucianKraiGreeting = '';
    window.aliciaSecretDone = false;
    lucianIntroDone = false;
    lucianQuestActive = false; lucianQuestDone = false; lucianTestSubject = '';
    lucianTestDone = false; lucianBlindActive = false; aliciaHeadache = false;
    aliciaSecretDone = false;
    cookQuestStarted = false; cookDelivered = false; drunkInsultDone = false;
    gateOpen = false; baronGateQuestActive = false;
    kitchenAccess = false; dessertQuestActive = false; dessertQuestDone = false; aliciaDessert = '';
    countCureStage = ''; lorianStance = ''; lorianArgs = { division: false, innocent: false, threat: false };
    lowerDistrictOpen = false; almshouseHeard = false; countRisen = false;
    gloukKilled = false; cisternsFirstVisited = false;
    window.gloukKilled = false; window.cisternsFirstVisited = false;
    ballAnnounced = false; ballAnnounceDay = 0; ballPhase = ''; ballStoodUp = false;
    window.ballAnnounced = false; window.ballAnnounceDay = 0; window.ballPhase = ''; window.ballStoodUp = false;
    ballEntered = false; ballWineTaken = 0; ballTalkedBaron = false; ballTalkedLucian = false;
    window.ballEntered = false; window.ballWineTaken = 0; window.ballTalkedBaron = false; window.ballTalkedLucian = false;
    ballShadowDone = false; ballGirlComforted = false; ballGirlBrushed = false; ballNobleDone = false; ballAct1Done = false;
    window.ballShadowDone = false; window.ballGirlComforted = false; window.ballGirlBrushed = false; window.ballNobleDone = false; window.ballAct1Done = false;
    act2NightLock = false;
    window.act2NightLock = false;
    if (window.castleTierHubActive) {
        window.castleTierHubActive = null;
        try {
            var resetNav = document.querySelector('.bottom-nav');
            if (resetNav) resetNav.style.display = 'flex';
            var resetMenu = document.querySelector('#tab-main .menu-list');
            if (resetMenu) resetMenu.style.display = '';
        } catch (eR) {}
    }
    // Чеклист 3.4 (16.10): runtime-флаги хабов (манор/алхимия/секта/бал/свалка)
    // не сбрасывались при новой игре — карточки и музыка хаба оставались от
    // прошлой сессии, пока игрок не открывал их заново.
    // Аудит 20.10: в список забыли hutHubActive (хижина алхимика в акте 3) и
    // act3PairIntroShown (интро боя с парой).
    if (window.manorHubActive || window.alchemyHubActive || window.sectHubActive || window.ballHubActive || window.dumpHubActive || window.hutHubActive || window.libraryHubActive) {
        window.manorHubActive = false;
        window.alchemyHubActive = false;
        window.sectHubActive = false;
        window.ballHubActive = false;
        window.dumpHubActive = false;
        window.hutHubActive = false;
        window.libraryHubActive = false;
        window.act3PairIntroShown = false;
        try {
            var resetNav2 = document.querySelector('.bottom-nav');
            if (resetNav2) resetNav2.style.display = 'flex';
            var resetMenu2 = document.querySelector('#tab-main .menu-list');
            if (resetMenu2) resetMenu2.style.display = '';
        } catch (eR2) {}
    }
    window.hutHubActive = false;
    window.act3PairIntroShown = false;
    window.__act3PairIntroPreBattle = false;
    act2MorningDone = false; act2SectChecked = false; act2MasonEnrolled = false;
    window.act2MorningDone = false; window.act2SectChecked = false; window.act2MasonEnrolled = false;
    castleForemanMet = false; castleDaysWorked = 0;
    window.castleForemanMet = false; window.castleDaysWorked = 0;
    act2AliciaWarned = false; act2CountMet = false; act2ArchitectAgreed = false;
    window.act2AliciaWarned = false; window.act2CountMet = false; window.act2ArchitectAgreed = false;
    castleTierIntroduced = false; castleVistIntroDone = false; castleGuestIntroDone = false; castleDormIntroDone = false;
    window.castleTierIntroduced = false; window.castleVistIntroDone = false; window.castleGuestIntroDone = false; window.castleDormIntroDone = false;
    castleElenaMet = false; castleFortasMet = false; castleNoxMet = false; castleCastoriaMet = false; castleGustavMet = false; castleWorkersMet = false;
    window.castleElenaMet = false; window.castleFortasMet = false; window.castleNoxMet = false; window.castleCastoriaMet = false; window.castleGustavMet = false; window.castleWorkersMet = false;
    castleRiddleDeadline = 0; castleRiddlesFailed = false;
    window.castleRiddleDeadline = 0; window.castleRiddlesFailed = false;
    castleCastoriaWaterDone = false; castleGaldikTopKnown = false;
    window.castleCastoriaWaterDone = false; window.castleGaldikTopKnown = false;
    castleWorkerMissingSeen = false;
    window.castleWorkerMissingSeen = false;
    castleSuspicion = 0; castleExpelled = false; castleTruthBits = 0; castleEavesdropDone = false; act2FinaleDone = false;
    act3MarmasDone = false; act3FinaleDone = false; act3MadnessHand = false; act3MadnessAtWall = false; act3MadnessChainDone = false; act3MadnessCurtainDone = false;
    act3RiddleEntry = false; act3MarmasChurchDone = false; act3DumpStage = ''; act3HutSceneDone = false; act3LightFlood = false; act3MarmasRunDone = false; act3Identity = ''; act3HopeAnswer = ''; act3ElenaAmbushDone = false; act3GaldikNoteRead = false;
    act3FailedEntry = false; act3FailedStage = ''; act3PairDone = false; act3FailedHutActive = false; act3FailedHutLeft = false; act3HutLeft = false; act3CarriageWaiting = false; act3CarriageTalkDone = false;     act3DesertEndDone = false; act3ConsolationGranted = false; bartoLucianPaid = false; act3MarmasChurchCtx = false;
    alchOrderActive = ''; alchOrderLastId = ''; alchOrderDone = 0;
    window.castleSuspicion = 0; window.castleExpelled = false; window.castleTruthBits = 0; window.castleEavesdropDone = false; window.act2FinaleDone = false;
    window.act3MarmasDone = false; window.act3FinaleDone = false; window.act3MadnessHand = false; window.act3MadnessAtWall = false; window.act3MadnessChainDone = false; window.act3MadnessCurtainDone = false;
    window.act3RiddleEntry = false; window.act3MarmasChurchDone = false; window.act3DumpStage = ''; window.act3HutSceneDone = false; window.act3LightFlood = false; window.act3MarmasRunDone = false; window.act3Identity = ''; window.act3HopeAnswer = ''; window.act3ElenaAmbushDone = false; window.act3GaldikNoteRead = false;
    window.act3FailedEntry = false; window.act3FailedStage = ''; window.act3PairDone = false; window.act3FailedHutActive = false; window.act3FailedHutLeft = false; window.act3HutLeft = false; window.act3CarriageWaiting = false; window.act3CarriageTalkDone = false;     window.act3DesertEndDone = false; window.act3ConsolationGranted = false; window.bartoLucianPaid = false; window.act3MarmasChurchCtx = false;
    window.alchOrderActive = ''; window.alchOrderLastId = ''; window.alchOrderDone = 0;
    castleRumorDone = false; castleListsTried = false; castleNightYardDone = false;
    window.castleRumorDone = false; window.castleListsTried = false; window.castleNightYardDone = false;
    castleExpelCause = '';
    window.castleExpelCause = '';
    castleDay4Done = false; castleCastoriaKeyGiven = false; castleDiaryRead = false; castleFairyTaleDone = false; castleNightAbsences = 0;
    window.castleDay4Done = false; window.castleCastoriaKeyGiven = false; window.castleDiaryRead = false; window.castleFairyTaleDone = false; window.castleNightAbsences = 0;
    marmasReportSpell = '';
    window.marmasReportSpell = '';
    playerLightResist = 0;
    window.playerLightResist = 0;
    castleLinaArrived = false; linaTrained = false; linaCallPending = false; linaLesson = 0; lucianLightStaffStage = '';
    window.castleLinaArrived = false; window.linaTrained = false; window.linaCallPending = false; window.linaLesson = 0; window.lucianLightStaffStage = '';
    castleSpiritStage = 0; castleWindowShimmer = false; castleWorkerThingsSearched = false;
    window.castleSpiritStage = 0; window.castleWindowShimmer = false; window.castleWorkerThingsSearched = false;
    castleSpiritCooldown = 0;
    window.castleSpiritCooldown = 0;
    alchemistDoorSeen = false;
    window.alchemistDoorSeen = false;
    archBooksGiven = false; archExamAttempts = 0; archExamDone = false; archExamFailed = false;
    window.archBooksGiven = false; window.archExamAttempts = 0; window.archExamDone = false; window.archExamFailed = false;
    castleArchDaysWorked = 0; archGormAsked = false; galdikProbeDone = false; archPlanVisitDone = false; castleArchFirstMorningDone = false;
    window.castleArchDaysWorked = 0; window.archGormAsked = false; window.galdikProbeDone = false; window.archPlanVisitDone = false; window.castleArchFirstMorningDone = false;
    ballDay = 0; ballHeld = false;
    window.countCureStage = ''; window.lorianStance = '';
    window.lorianArgs = { division: false, innocent: false, threat: false };
    window.lowerDistrictOpen = false; window.almshouseHeard = false; window.countRisen = false;
    window.ballDay = 0; window.ballHeld = false;
    ch3ElderCallPending = false; ch3ElderCallDone = false;
    window.ch3ElderCallPending = false; window.ch3ElderCallDone = false;
    elderChronicleOffered = false; elderChronicleEntered = false;
    elderChronicleDone = false; elderChronicleChoice = '';
    window.elderChronicleOffered = false; window.elderChronicleEntered = false;
    window.elderChronicleDone = false; window.elderChronicleChoice = '';
    linaKnifeStage = ''; linaKnifeAskedLorian = false; linaKnifeAskedAlicia = false;
    linaKnifeLead = false; linaNoteRead = false; linaSignatureTorn = false; linaAntiHouse = false;
    koveantIntroDone = false; koveantSupported = false; koveantJointAgreed = false; koveantKeyBought = false;
    window.linaKnifeStage = ''; window.linaKnifeAskedLorian = false; window.linaKnifeAskedAlicia = false;
    window.linaKnifeLead = false; window.linaNoteRead = false; window.linaSignatureTorn = false; window.linaAntiHouse = false;
    window.koveantIntroDone = false; window.koveantSupported = false; window.koveantJointAgreed = false; window.koveantKeyBought = false;
    bartoStage = ''; bartoApproachCount = 0; bartoWithLina = false; bartoHelper = '';
    bartoAmuletGiven = false; bartoHealingDone = false; bartoWarned = false; bartoDead = false; bartoCassianPending = false;
    window.bartoStage = ''; window.bartoApproachCount = 0; window.bartoWithLina = false; window.bartoHelper = '';
    window.bartoAmuletGiven = false; window.bartoHealingDone = false; window.bartoWarned = false; window.bartoDead = false; window.bartoCassianPending = false;
    durrianStage = ''; durrianSpencerRefused = false; durrianKoveantAsked = false; durrianNannyAsked = false;
    window.durrianStage = ''; window.durrianSpencerRefused = false; window.durrianKoveantAsked = false; window.durrianNannyAsked = false;
    introEpisodeActive = false; introEpisodeStage = ''; introBarracksLooked = false; introBarracksTalked = false;
    introBallChoice = ''; introMagicSchool = ''; introSpellBookGiven = false; introSpellUpgraded = false;
    introHoratiusCallHeard = false; introGaldikSeen = false; introKingSeen = false; introInquisitorMet = false; introNovariyDone = false;
    introPapersTaken = false; introOldMarketsOpen = false; introCultistsDefeated = false; introEpisodeDone = false;
    window.introEpisodeActive = false; window.introEpisodeStage = ''; window.introBarracksLooked = false; window.introBarracksTalked = false;
    window.introBallChoice = ''; window.introMagicSchool = ''; window.introSpellBookGiven = false; window.introSpellUpgraded = false;
    window.introHoratiusCallHeard = false; window.introGaldikSeen = false; window.introKingSeen = false; window.introInquisitorMet = false; window.introNovariyDone = false;
    window.introPapersTaken = false; window.introOldMarketsOpen = false; window.introCultistsDefeated = false; window.introEpisodeDone = false;
    if (window.introBarracksHubActive || window.introStreetHubActive || window.introShopHubActive) {
        window.introBarracksHubActive = false;
        window.introStreetHubActive = false;
        window.introShopHubActive = false;
        try {
            if (typeof window.restoreIntroNav === 'function') {
                window.restoreIntroNav();
            } else {
                var resetNavIntro = document.querySelector('.bottom-nav');
                if (resetNavIntro) resetNavIntro.style.display = 'flex';
                var resetMenuIntro = document.querySelector('#tab-main .menu-list');
                if (resetMenuIntro) resetMenuIntro.style.display = '';
            }
        } catch (eIntro) {}
    }
    window.manorIntroDone = false; window.nannyQuestActive = false; window.nannyBalmKnown = false;
    window.nannyQuestMedicineDelivered = false; window.sceneCheckpoint = ''; window.tabHintsSeen = {}; window.staffEnchantUnlocked = false; window.staffEnchant = ''; window.lightwardStaff = false;
    window.lucianIntroDone = false;
    window.lucianQuestActive = false; window.lucianQuestDone = false; window.lucianTestSubject = '';
    window.lucianTestDone = false; window.lucianBlindActive = false; window.aliciaHeadache = false;
    window.aliciaSecretDone = false;
    window.cookQuestStarted = false; window.cookDelivered = false; window.drunkInsultDone = false;
    window.gateOpen = false; window.baronGateQuestActive = false;
    gateSmuggled = false; window.gateSmuggled = false;
    window.kitchenAccess = false; window.dessertQuestActive = false; window.dessertQuestDone = false; window.aliciaDessert = '';

    if (typeof window.applyFireVillageVisual === 'function') window.applyFireVillageVisual();

    quests = [ { id: 'q1', type: 'kill_undead', title: "Очищение пустошей", desc: "Уничтожьте 3 слабых мертвецов.", target: 3, current: 0, rewardGold: 150, rewardXp: 50, icon: "", claimed: false }, { id: 'q2', type: 'kill_beast', title: "Сезон охоты", desc: "Одержите победу над любым диким зверем.", target: 1, current: 0, rewardGold: 200, rewardXp: 30, icon: "", claimed: false }, { id: 'q3', type: 'buy_shop', title: "Постоянный клиент", desc: "Совершите 1 покупку в магазине редкостей.", target: 1, current: 0, rewardGold: 50, rewardXp: 100, icon: "", claimed: false } ];

    let pName = document.getElementById('profile-player-name'); if (pName) pName.innerText = "Румис";
    window.__pendingCutsceneResume = null;
    let pClass = document.getElementById('profile-player-class'); if (pClass) pClass.innerText = "Защитник";

    window.syncRuntimeState();

    // Новая игра / сброс состояния — тоже откат назад, гасим всё лишнее.
    if (typeof window.sanitizeStateRollbackEnvironment === 'function') {
        window.sanitizeStateRollbackEnvironment();
    }

    window.__loadGameCorrupt = false;
    if (clearStorage) {
        localStorage.removeItem(window.saveStorageKey('auto'));
        localStorage.removeItem((window.__saveKeyPrefix || '') + 'izbavlenieSave');
    }
};

// ==========================================
// СЕРИАЛИЗАЦИЯ (СОХРАНЕНИЯ)
// ==========================================
// __bootReady: false до первого завершения loadGame. Любой saveGame в этом
// окне (между DOMContentLoaded и window.onload) писал бы дефолт поверх
// настоящего сейва — хуки UI/автостарт зовут saveGame до загрузки. Сбрасывается
// только в loadGame (в finally + путь «сейва нет»).
window.__bootReady = false;
// Признак активной игровой сессии (новая игра или загруженный сейв).
// До неё saveGame() — no-op: иначе старт в главном меню (дейлики, журнал,
// pagehide при обновлении вкладки) создавал фантомный автосейв.
window.__gameSessionActive = false;

// Слоты сейва: автослот (непрерывный автосейв) + ручные слоты. Ключ
// привязан к профилю Supabase; без входа работает старый общий ключ.
// __saveKeyPrefix (демка) изолирует ключи демки от полной версии на одном origin.
window.SAVE_SLOT_NAMES = ['auto', 'manual1', 'manual2', 'manual3'];
window.saveStorageKey = function(slot) {
    slot = slot || 'auto';
    const _p = window.__saveKeyPrefix || '';
    const u = (window.Net && typeof window.Net.getUser === 'function') ? window.Net.getUser() : null;
    if (!u || !u.id) return _p + (slot === 'auto' ? 'izbavlenieSave' : 'izb_save_anon_' + slot);
    return _p + 'izb_save_' + u.id + '_' + slot;
};

// Чтение слота для меню: null, если сейва нет; { corrupt: true }, если он битый.
window.readSaveSlot = function(slot) {
    const key = window.saveStorageKey(slot);
    try {
        const raw = localStorage.getItem(key);
        if (!raw) return null;
        const data = JSON.parse(raw);
        if (!data || data.isSetupComplete !== true) return { key: key, data: null, corrupt: true };
        return { key: key, data: data };
    } catch (e) { return { key: key, data: null, corrupt: true }; }
};

// Индикатор в хабе: когда последний раз сохранено.
window.markSaveIndicator = function(when) {
    const el = document.getElementById('save-indicator');
    if (!el) return;
    if (window.introEpisodeActive === true) {
        el.style.display = 'none';
        return;
    }
    const time = new Date(when || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const label = (window.GameLang && typeof window.GameLang.phrase === 'function') ? window.GameLang.phrase('Сохранено') : 'Сохранено';
    el.textContent = '' + label + ' · ' + time;
    el.style.display = 'block';
};

// Версия формата сейва и явные миграции старых сохранений.
window.SAVE_VERSION = 2;
window.migrateSaveData = function(data) {
    if (!data || typeof data !== 'object') return data;
    const v = Number(data.saveVersion) || 1;
    if (v < 2) {
        // v1 -> v2: появились метка времени и номер версии; поля состояния
        // по-прежнему дозаполняет normalizeSaveData.
        if (!data.savedAt) data.savedAt = null;
    }
    data.saveVersion = window.SAVE_VERSION;
    return data;
};

// Резервная копия автослота (пишется при первой записи за сессию).
// Читаем по свежести: .bak.1 → .bak.2 → старый .bak от прежней версии.
window.readBackupSlot = function() {
    try {
        const base = window.saveStorageKey('auto');
        let raw = null;
        ['.bak.1', '.bak.2', '.bak'].some(suffix => {
            raw = localStorage.getItem(base + suffix);
            return !!raw;
        });
        if (!raw) return null;
        const data = JSON.parse(raw);
        if (!data || data.isSetupComplete !== true) return null;
        return { data: data };
    } catch (e) { return null; }
};

// Подпись сейва: импорт принимает только файлы, созданные игрой (экспорт).
// Это клиентская проверка целостности: она закрывает правку JSON в блокноте,
// но не заменяет серверную защиту от намеренного взлома.
window.signSaveData = function(saveData) {
    if (!saveData || typeof saveData !== 'object') return saveData;
    try {
        delete saveData._sig;
        const payload = JSON.stringify(saveData);
        let h1 = 0x811c9dc5;
        let h2 = 0x9747b28c;
        for (let i = 0; i < payload.length; i++) {
            const c = payload.charCodeAt(i);
            h1 ^= c; h1 = Math.imul(h1, 0x01000193);
            h2 ^= (c + i) & 0xffff; h2 = Math.imul(h2 ^ (h2 >>> 13), 0x5bd1e995);
        }
        h1 ^= payload.length; h2 ^= payload.length;
        saveData._sig = (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
    } catch (e) {}
    return saveData;
};

window.verifySaveData = function(data) {
    if (!data || typeof data !== 'object' || typeof data._sig !== 'string' || !data._sig) return false;
    try {
        const want = data._sig;
        const clone = {};
        Object.keys(data).forEach(k => { if (k !== '_sig') clone[k] = data[k]; });
        window.signSaveData(clone);
        return clone._sig === want;
    } catch (e) { return false; }
};

function saveGame(slot) {
    if (window.__gameSessionActive !== true) return;
    // До завершения первой загрузки сейв запрещён: дефолтное состояние
    // (midlock, всё false) перезаписывало реальный сейв ДО того, как
    // loadGame успевал его прочитать (ловили по логу [SAVE]→[LOAD]).
    if (window.__bootReady !== true) return;
    // Во время загрузки сейва сохранение запрещено: хуки UI (checkQuestNotifyDot
    // и т.п.) зовут saveGame из updateMainCards внутри loadGame и затирают
    // реальный сейв пустым состоянием до того, как флаги успели примениться.
    if (window.__gameLoading === true) return;
    // Загрузка сейва оборвалась ошибкой: не перезаписываем настоящий сейв
    // частично применённым состоянием (сбрасывается новой игрой/успешной загрузкой).
    if (window.__loadGameFailed === true) return;
    // Повреждённый автосейв не затираем молча: его можно восстановить из
    // резервной копии или выбрать другой слот в меню.
    if (window.__loadGameCorrupt === true && (slot || 'auto') === 'auto') return;
    try {
        const saveData = {
            playerName: document.getElementById('profile-player-name') ? document.getElementById('profile-player-name').innerText : "Румис",
            playerAvatar, playerGold, playerDiamonds, playerBankDiamonds, selectedClass, baseStats,
            shieldProgress, playerInventory, playerEquipped, playerLevel, playerXp, quests, playerTalents,
            
            // Сохраняем новые переменные
            battleShards, shardsSpent, arenaShopLimits, lastArenaReset, equippedSpells,
            arenaTomes: window.arenaTomes || {},
            
            banditDefeated, banditKilled, banditRewardClaimed, townHallIntroDone, undeadIntroLost, playerHasLibrarySpell, librarySpellUpgraded, isChangingClass, midlockLocked, authRewardClaimed,
            isDevModeUnlocked,
            hasCommunicationCrystal, crystalFirstClickDone, elderCrystalCallReceived,
            
            arenaUnlocked, arenaGhostIntroDone, etherealFlowers, lastFlowerRegenTime, arenaPoints,
            roadsUnlocked, roadsIntroDone, roadsCurrentPeriod, roadsAvailable, activeRoadJourney, roadRewardState,
            
            elderInterruptedElite, beastHuntingUnlocked, townHallRebuilt, villageBuildLevels, villageDailyState, playerWood, playerStone, skinsGivenToElder,
            magicLevel, magicXp, elitePhaseActive, currentEliteBossIndex, weakUndeadKilled, spellLevels, spellBooksRead,
            playerRighteousness, playerApostasy, firstSkinHandled, playerPiercing,
            equipLevels, unlockedEquip, lastRaidTime, unlockedAtlasIds, atlasSeenIds,
            
            midlockIntroDone, midlockSpiritDefeated, girlEncounterDone,
            necromancerUnlocked, necromancerIntroDone, isEndingPhase, 
            
            aliciaQuestActive, spiritsKilledForAlicia, aliciaWaitingInMidlock, aliciaMidBattleDone,
            invokerEncountered, midlockCenterUnlocked, gerardEnding, aristocratFirstBattleDone, aristocratDefeated,
            aristocratsKilled, elderAmuletDialogueDone, bloodsuckerDefeated, gerardTownHallUnlocked,
            atTownHallGates, townHallIllusionDone, gerardDefeated, currentLocation, currentLocationVisual, postGameTutorialDone, chapter1Complete,
            fireInterludeDone, burningVillageActive, elderInfoPending,
            elderClueDone, elderClueOutcome,
            irismondIntroDone, irismondGateResult, irismondDistrict, ch3GateKarmaGiven,
            ch3TimeOfDay, ch3DayCount,
            ch3QuestSeen,
            learnedInqSpells,
            sectIntroDone,
            alchemyUnlocked, battlePotionSlot,
            manorIntroDone, nannyQuestActive, nannyBalmKnown,
            nannyQuestMedicineDelivered, sceneCheckpoint, tabHintsSeen, staffEnchantUnlocked, staffEnchant, lightwardStaff,
            lucianIntroDone, lucianQuestActive, lucianQuestDone, lucianTestSubject,
            lucianTestDone, lucianBlindActive, aliciaHeadache,
            lucianIllumAgreed, lucianIllumOutcome, lucianKraiGreeting,
            aliciaSecretDone,
            cookQuestStarted, cookDelivered, drunkInsultDone,
            gateOpen, baronGateQuestActive, gateSmuggled,
            kitchenAccess, dessertQuestActive, dessertQuestDone, aliciaDessert,
            countCureStage, lorianStance, lorianArgs, lowerDistrictOpen,
            almshouseHeard, countRisen, ballDay, ballHeld,
            gloukKilled, cisternsFirstVisited,
            ballAnnounced, ballAnnounceDay, ballPhase, ballStoodUp,
        ballEntered, ballWineTaken, ballTalkedBaron, ballTalkedLucian,
        ballShadowDone, ballGirlComforted, ballGirlBrushed, ballNobleDone, ballAct1Done, act2NightLock,
        act2MorningDone, act2SectChecked, act2MasonEnrolled, castleForemanMet, castleDaysWorked,
        act2AliciaWarned, act2CountMet, act2ArchitectAgreed,
        castleTierIntroduced, castleVistIntroDone, castleGuestIntroDone, castleDormIntroDone,
        castleElenaMet, castleFortasMet, castleNoxMet, castleCastoriaMet, castleGustavMet, castleWorkersMet,
        castleRiddleDeadline, castleRiddlesFailed,
        castleCastoriaWaterDone, castleGaldikTopKnown,
        castleWorkerMissingSeen,
        castleSuspicion, castleExpelled, castleTruthBits, castleEavesdropDone, act2FinaleDone,
        act3MarmasDone, act3FinaleDone, act3MadnessHand, act3MadnessAtWall, act3MadnessChainDone, act3MadnessCurtainDone,
        act3RiddleEntry, act3MarmasChurchDone, act3DumpStage, act3HutSceneDone, act3LightFlood, act3MarmasRunDone, act3Identity, act3HopeAnswer, act3ElenaAmbushDone, act3GaldikNoteRead, act3FailedEntry, act3FailedStage, act3PairDone, act3FailedHutActive, act3FailedHutLeft, act3HutLeft, act3CarriageWaiting, act3CarriageTalkDone, act3DesertEndDone, act3ConsolationGranted, bartoLucianPaid, act3MarmasChurchCtx, alchOrderActive, alchOrderLastId, alchOrderDone,
        castleRumorDone, castleListsTried, castleNightYardDone, castleExpelCause,
        castleDay4Done, castleCastoriaKeyGiven, castleDiaryRead, castleFairyTaleDone, castleNightAbsences,
        marmasReportSpell,
        playerLightResist,
        castleLinaArrived, linaTrained, linaCallPending, linaLesson, lucianLightStaffStage,
        castleSpiritStage, castleWindowShimmer, castleWorkerThingsSearched,
        castleSpiritCooldown,
        alchemistDoorSeen,
        archBooksGiven, archExamAttempts, archExamDone, archExamFailed,
        castleArchDaysWorked, archGormAsked, galdikProbeDone, archPlanVisitDone, castleArchFirstMorningDone,
            ch3ElderCallPending, ch3ElderCallDone,
            elderChronicleOffered, elderChronicleEntered, elderChronicleDone, elderChronicleChoice,
            linaKnifeStage, linaKnifeAskedLorian, linaKnifeAskedAlicia, linaKnifeLead,
            linaNoteRead, linaSignatureTorn, linaAntiHouse,
            koveantIntroDone, koveantSupported, koveantJointAgreed, koveantKeyBought,
            bartoStage, bartoApproachCount, bartoWithLina, bartoHelper,
            bartoAmuletGiven, bartoHealingDone, bartoWarned, bartoDead, bartoCassianPending,
            durrianStage, durrianSpencerRefused, durrianKoveantAsked, durrianNannyAsked,
            introEpisodeActive, introEpisodeStage, introBarracksLooked, introBarracksTalked,
            introBallChoice, introMagicSchool, introSpellBookGiven, introSpellUpgraded,
            introHoratiusCallHeard, introGaldikSeen, introKingSeen, introInquisitorMet, introNovariyDone,
            introPapersTaken, introOldMarketsOpen, introCultistsDefeated, introEpisodeDone,

            isSetupComplete: true,
            saveVersion: window.SAVE_VERSION || 1,
            savedAt: Date.now(),
            cutsceneCheckpoint: window.activeCutscene ? { name: window.activeCutscene, index: window.currentIndex || 0 } : null
        };
        
        if (typeof window.signSaveData === 'function') window.signSaveData(saveData);
        const _slot = slot || 'auto';
        // Первая запись автослота за сессию: предыдущее состояние уходит в .bak.1
        // (старые копии сдвигаются в .bak.2), чтобы откатить можно было дважды.
        if (_slot === 'auto' && !window.__autoBackupDone) {
            window.__autoBackupDone = true;
            try {
                const _autoKey = window.saveStorageKey('auto');
                const _prev = localStorage.getItem(_autoKey);
                if (_prev) {
                    const _b1 = _autoKey + '.bak.1';
                    const _old1 = localStorage.getItem(_b1);
                    if (_old1) localStorage.setItem(_autoKey + '.bak.2', _old1);
                    localStorage.setItem(_b1, _prev);
                }
            } catch (e) {}
        }
        localStorage.setItem(window.saveStorageKey(_slot), JSON.stringify(saveData));
        if (window.Net && typeof window.Net.queueCloudSave === 'function') window.Net.queueCloudSave(_slot, saveData, _slot !== 'auto');
        window.markSaveIndicator(saveData.savedAt);
        console.log('[SAVE] Успешно: currentLocation=' + currentLocation + ', irismondGateResult=' + irismondGateResult + ', ballAct1Done=' + ballAct1Done + ', act2MasonEnrolled=' + act2MasonEnrolled);
    } catch(e) {
        console.error("[SAVE] ОШИБКА СОХРАНЕНИЯ:", e.message, e.stack);
        const quota = e && (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED' || e.code === 22);
        if (quota && !window.__saveQuotaWarned) {
            window.__saveQuotaWarned = true;
            const msg = (window.GameLang && typeof window.GameLang.phrase === 'function')
                ? window.GameLang.phrase('Хранилище браузера заполнено: сохранение не записалось. Освободи место или удали старые слоты.')
                : 'Хранилище браузера заполнено: сохранение не записалось. Освободи место или удали старые слоты.';
            window.alert(msg);
        }
    }
}

// Последний шанс сохранить прогресс при закрытии или сворачивании вкладки.
window.addEventListener('pagehide', function () {
    if (typeof saveGame === 'function') saveGame();
});
document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden' && typeof saveGame === 'function') saveGame();
});

// ==========================================
// ДЕСЕРИАЛИЗАЦИЯ (ЗАГРУЗКА)
// ==========================================
async function loadGame(slot) {
    window.__gameLoading = true;
    let data = null;

    const saveKey = window.saveStorageKey(slot || 'auto');
    window.__loadedSaveSlot = slot || 'auto';
    const saved = localStorage.getItem(saveKey);
    if (saved) {
        try { data = JSON.parse(saved); } catch(e) { data = null; }
        if (!data || data.isSetupComplete !== true) {
            console.error('[LOAD] Сейв повреждён или неполный: ' + saveKey);
            window.__loadGameCorrupt = true;
        }
    }

    if (data && data.isSetupComplete) {
        window.__loadGameCorrupt = false;
        try {
            data = window.migrateSaveData(data);
            data = window.normalizeSaveData(data);
            if (!data) throw new Error('Пустой объект сохранения');
            window.markSaveIndicator(data.savedAt);
            window.__pendingCutsceneResume = data.cutsceneCheckpoint || null;

            let pName = document.getElementById('profile-player-name');
            if(pName) pName.innerText = data.playerName || "Румис";
            
            playerAvatar = data.playerAvatar || 'av_rumis';
            playerGold = window.safeNumber(data.playerGold, 0);
            playerDiamonds = window.safeNumber(data.playerDiamonds, 0);
            playerBankDiamonds = window.safeNumber(data.playerBankDiamonds, 0);
            
            selectedClass = data.selectedClass || "Защитник";
            if (typeof ClassDictionary !== 'undefined' && !ClassDictionary[selectedClass]) selectedClass = "Защитник";

            baseStats = { ...baseStats, ...(data.baseStats || {}) };
            shieldProgress = window.safeNumber(data.shieldProgress, 0);
            
            playerInventory = data.playerInventory || { equip: [], consumables: {} };
            if (!playerInventory.consumables) playerInventory.consumables = {};
            if (!playerInventory.equip || !Array.isArray(playerInventory.equip)) playerInventory.equip = [];
            
            playerEquipped = data.playerEquipped || { head: null, body: null, weapon: null, ring: null, amulet: null, feet: null };
            if (playerEquipped.feet === undefined) playerEquipped.feet = null;
            
            playerLevel = Math.max(1, window.safeNumber(data.playerLevel, 1));
            playerXp = Math.max(0, window.safeNumber(data.playerXp, 0));
            
            playerTalents = (data.playerTalents && typeof data.playerTalents === 'object' && typeof data.playerTalents.active === 'string' && data.playerTalents.active)
                ? data.playerTalents : { active: 'manaburn' };
            window.playerTalents = playerTalents; 
            
            // Загрузка новых переменных
            battleShards = window.safeNumber(data.battleShards, 0);
            window.battleShards = battleShards;
            shardsSpent = window.safeNumber(data.shardsSpent, 0);
            window.shardsSpent = shardsSpent;
            const __shopLimits = data.arenaShopLimits;
            arenaShopLimits = (__shopLimits && typeof __shopLimits === 'object' && !Array.isArray(__shopLimits)) ? __shopLimits : {};
            window.arenaShopLimits = arenaShopLimits;
            const __tomes = data.arenaTomes;
            window.arenaTomes = (__tomes && typeof __tomes === 'object' && !Array.isArray(__tomes)) ? __tomes : {};
            const __arenaReset = Number(data.lastArenaReset);
            lastArenaReset = Number.isFinite(__arenaReset) && __arenaReset > 0 ? __arenaReset : Date.now();
            window.lastArenaReset = lastArenaReset;
            
            equippedSpells = Array.isArray(data.equippedSpells) ? data.equippedSpells.slice(0, 3) : ['base', null, null];
            while (equippedSpells.length < 3) equippedSpells.push(null);
            window.equippedSpells = equippedSpells;

            // Прод-чистка: dev-режим не восстанавливается на публичном сайте даже из старого сейва.
            isDevModeUnlocked = (data.isDevModeUnlocked === true) && !!window.__isDevRuntime;
            window.isDevModeUnlocked = isDevModeUnlocked;

            hasCommunicationCrystal = data.hasCommunicationCrystal || false;
            window.hasCommunicationCrystal = hasCommunicationCrystal;
            crystalFirstClickDone = data.crystalFirstClickDone || false;
            window.crystalFirstClickDone = crystalFirstClickDone;
            elderCrystalCallReceived = data.elderCrystalCallReceived || false;
            window.elderCrystalCallReceived = elderCrystalCallReceived;

            arenaUnlocked = data.arenaUnlocked || false;
            arenaGhostIntroDone = data.arenaGhostIntroDone || false;
            etherealFlowers = Math.max(0, Math.min(5, window.safeNumber(data.etherealFlowers, 5)));
            arenaPoints = Math.max(0, window.safeNumber(data.arenaPoints, 0));
            
            lastFlowerRegenTime = data.lastFlowerRegenTime || Date.now();
            if (!Number.isFinite(Number(lastFlowerRegenTime))) lastFlowerRegenTime = Date.now();
            let now = Date.now();
            let hoursPassed = Math.floor((now - lastFlowerRegenTime) / (1000 * 60 * 60 * 3));
            if (hoursPassed > 0 && etherealFlowers < 5) {
                etherealFlowers = Math.min(5, etherealFlowers + hoursPassed);
                lastFlowerRegenTime += hoursPassed * (1000 * 60 * 60 * 3);
            }
            if (etherealFlowers >= 5) lastFlowerRegenTime = Date.now();
            
            roadsUnlocked = data.roadsUnlocked || false;
            roadsIntroDone = data.roadsIntroDone || false;
            roadsCurrentPeriod = data.roadsCurrentPeriod || "";
            roadsAvailable = data.roadsAvailable || [];
            activeRoadJourney = (data.activeRoadJourney && typeof data.activeRoadJourney === 'object' && !Array.isArray(data.activeRoadJourney) && Number.isFinite(Number(data.activeRoadJourney.endTime)))
                ? data.activeRoadJourney : null;
            const __roadReward = data.roadRewardState;
            roadRewardState = (__roadReward && typeof __roadReward === 'object' && !Array.isArray(__roadReward))
                ? Object.assign({ day: '', counts: {}, repeatPending: false }, __roadReward, { counts: (__roadReward.counts && typeof __roadReward.counts === 'object') ? __roadReward.counts : {} })
                : { day: '', counts: {}, repeatPending: false };
            if (!roadRewardState.counts) roadRewardState.counts = {};
            const __villageDaily = data.villageDailyState;
            villageDailyState = (__villageDaily && typeof __villageDaily === 'object' && !Array.isArray(__villageDaily))
                ? {
                    day: (typeof __villageDaily.day === 'string') ? __villageDaily.day : '',
                    gather: Math.max(0, Math.floor(window.safeNumber(__villageDaily.gather, 0))),
                    rest: Math.max(0, Math.floor(window.safeNumber(__villageDaily.rest, 0)))
                }
                : { day: '', gather: 0, rest: 0 };
            window.villageDailyState = villageDailyState;
            
            playerWood = window.safeNumber(data.playerWood, 0);
            playerStone = window.safeNumber(data.playerStone, 0);
            skinsGivenToElder = window.safeNumber(data.skinsGivenToElder, 0);

            magicLevel = Math.max(1, window.safeNumber(data.magicLevel, 1));
            magicXp = Math.max(0, window.safeNumber(data.magicXp, 0));
            
            playerRighteousness = window.safeNumber(data.playerRighteousness, 0);
            playerApostasy = window.safeNumber(data.playerApostasy, 0);
            firstSkinHandled = data.firstSkinHandled || false;
            playerPiercing = window.safeNumber(data.playerPiercing, 0);

            spellLevels = data.spellLevels || { 'base': 1, 'shield': 1, 'constanta': 1, 'heal': 1, 'stun_undead': 1, 'firestorm': 1, 'anti_undead': 1, 'blind': 1, 'mind_control': 1, 'spirit': 1, 'release': 1, 'mana_pool': 1, 'magic_resist': 1 };
            if (typeof spellLevels['mana_pool'] === 'undefined') spellLevels['mana_pool'] = 1;
            if (typeof spellLevels['magic_resist'] === 'undefined') spellLevels['magic_resist'] = 1;

            spellBooksRead = data.spellBooksRead || { 'base': 0, 'shield': 0, 'constanta': 0, 'heal': 0, 'stun_undead': 0, 'firestorm': 0, 'anti_undead': 0, 'blind': 0, 'mind_control': 0, 'spirit': 0, 'release': 0, 'mana_pool': 0, 'magic_resist': 0 };
            if (typeof spellBooksRead['mana_pool'] === 'undefined') spellBooksRead['mana_pool'] = 0;
            if (typeof spellBooksRead['magic_resist'] === 'undefined') spellBooksRead['magic_resist'] = 0;

            equipLevels = data.equipLevels || {};
            unlockedEquip = data.unlockedEquip || [];

            elitePhaseActive = data.elitePhaseActive || false;
            currentEliteBossIndex = window.safeNumber(data.currentEliteBossIndex, 0);
            weakUndeadKilled = window.safeNumber(data.weakUndeadKilled, 0);
            lastRaidTime = window.safeNumber(data.lastRaidTime, 0);
            
            unlockedAtlasIds = data.unlockedAtlasIds || [];
            window.unlockedAtlasIds = unlockedAtlasIds;
            atlasSeenIds = data.atlasSeenIds || [];
            window.atlasSeenIds = atlasSeenIds;

            if (data.quests) quests = data.quests; 

            banditDefeated = data.banditDefeated || false;
            banditKilled = data.banditKilled || false;
            banditRewardClaimed = data.banditRewardClaimed === true;
            window.banditRewardClaimed = banditRewardClaimed;
            townHallIntroDone = data.townHallIntroDone || false;
            undeadIntroLost = data.undeadIntroLost || false;
            playerHasLibrarySpell = data.playerHasLibrarySpell || false;
            librarySpellUpgraded = data.librarySpellUpgraded || false;
            isChangingClass = data.isChangingClass || false;
            midlockLocked = data.midlockLocked || false;
            authRewardClaimed = data.authRewardClaimed || false;
            
            elderInterruptedElite = data.elderInterruptedElite || false;
            beastHuntingUnlocked = data.beastHuntingUnlocked || false;
            townHallRebuilt = data.townHallRebuilt || false;
            villageBuildLevels = data.villageBuildLevels || '0,0,0,0,0';
            window.villageBuildLevels = villageBuildLevels;

            midlockIntroDone = data.midlockIntroDone || false;
            midlockSpiritDefeated = data.midlockSpiritDefeated || false;
            girlEncounterDone = data.girlEncounterDone || false;
            necromancerUnlocked = data.necromancerUnlocked || false;
            necromancerIntroDone = data.necromancerIntroDone || false;
            isEndingPhase = data.isEndingPhase || false;

            aliciaQuestActive = data.aliciaQuestActive || false;
            spiritsKilledForAlicia = window.safeNumber(data.spiritsKilledForAlicia, 0);
            aliciaWaitingInMidlock = data.aliciaWaitingInMidlock || false;
            aliciaMidBattleDone = data.aliciaMidBattleDone || false;
            invokerEncountered = data.invokerEncountered || false;
            midlockCenterUnlocked = data.midlockCenterUnlocked || false;
            gerardEnding = data.gerardEnding || '';
            window.gerardEnding = gerardEnding;
            aristocratFirstBattleDone = data.aristocratFirstBattleDone || false;
            aristocratDefeated = data.aristocratDefeated || false;
            aristocratsKilled = window.safeNumber(data.aristocratsKilled, 0);
            elderAmuletDialogueDone = data.elderAmuletDialogueDone || false;
            bloodsuckerDefeated = data.bloodsuckerDefeated || false;
            gerardTownHallUnlocked = data.gerardTownHallUnlocked || false;
            atTownHallGates = data.atTownHallGates || false;
            townHallIllusionDone = data.townHallIllusionDone || false;
            gerardDefeated = data.gerardDefeated || false;
            currentLocation = data.currentLocation || 'midlock';
            currentLocationVisual = data.currentLocationVisual || null;
            postGameTutorialDone = data.postGameTutorialDone === true;
            chapter1Complete = data.chapter1Complete === true;
            fireInterludeDone = data.fireInterludeDone === true;
            burningVillageActive = data.burningVillageActive === true;
            elderInfoPending = data.elderInfoPending === true;
            elderClueDone = data.elderClueDone === true;
            elderClueOutcome = (data.elderClueOutcome === 'wrong' || data.elderClueOutcome === 'right') ? data.elderClueOutcome : '';
            irismondIntroDone = data.irismondIntroDone === true;
            irismondGateResult = (data.irismondGateResult === 'exiled' || data.irismondGateResult === 'passed') ? data.irismondGateResult : '';
            ch3GateKarmaGiven = data.ch3GateKarmaGiven === true;
            window.ch3GateKarmaGiven = ch3GateKarmaGiven;
            irismondDistrict = (['rich', 'lower', 'outskirts', 'castle'].indexOf(data.irismondDistrict) !== -1) ? data.irismondDistrict : '';
            ch3TimeOfDay = (['morning', 'day', 'evening', 'night'].indexOf(data.ch3TimeOfDay) !== -1) ? data.ch3TimeOfDay : 'morning';
            window.ch3TimeOfDay = ch3TimeOfDay;
            ch3DayCount = (typeof data.ch3DayCount === 'number' && data.ch3DayCount >= 1) ? Math.floor(data.ch3DayCount) : 1;
            window.ch3DayCount = ch3DayCount;
            ch3QuestSeen = (data.ch3QuestSeen && typeof data.ch3QuestSeen === 'string') ? data.ch3QuestSeen : '';
            window.ch3QuestSeen = ch3QuestSeen;
            learnedInqSpells = Array.isArray(data.learnedInqSpells) ? data.learnedInqSpells : [];
            window.learnedInqSpells = learnedInqSpells;
            sectIntroDone = data.sectIntroDone === true;
            window.sectIntroDone = sectIntroDone;
            alchemyUnlocked = data.alchemyUnlocked === true;
            window.alchemyUnlocked = alchemyUnlocked;
            battlePotionSlot = (data.battlePotionSlot && typeof data.battlePotionSlot === 'string') ? data.battlePotionSlot : '';
            window.battlePotionSlot = battlePotionSlot;
            manorIntroDone = data.manorIntroDone === true;
            window.manorIntroDone = manorIntroDone;
            nannyQuestActive = data.nannyQuestActive === true;
            window.nannyQuestActive = nannyQuestActive;
            nannyBalmKnown = data.nannyBalmKnown === true;
            window.nannyBalmKnown = nannyBalmKnown;
            nannyQuestMedicineDelivered = data.nannyQuestMedicineDelivered === true;
            window.nannyQuestMedicineDelivered = nannyQuestMedicineDelivered;
            sceneCheckpoint = typeof data.sceneCheckpoint === 'string' ? data.sceneCheckpoint : '';
            window.sceneCheckpoint = sceneCheckpoint;
            tabHintsSeen = (data.tabHintsSeen && typeof data.tabHintsSeen === 'object' && !Array.isArray(data.tabHintsSeen)) ? data.tabHintsSeen : {};
            window.tabHintsSeen = tabHintsSeen;
            staffEnchantUnlocked = data.staffEnchantUnlocked === true;
            window.staffEnchantUnlocked = staffEnchantUnlocked;
            staffEnchant = (data.staffEnchant && typeof data.staffEnchant === 'string') ? data.staffEnchant : '';
            window.staffEnchant = staffEnchant;
            // Миграция (чеклист 3.10): в старых сейвах lightward занимал слот
            // staffEnchant — переносим в отдельный флаг, слот освобождаем.
            lightwardStaff = data.lightwardStaff === true || data.staffEnchant === 'lightward';
            window.lightwardStaff = lightwardStaff;
            if (data.staffEnchant === 'lightward') {
                staffEnchant = '';
                window.staffEnchant = '';
            }
            lucianIntroDone = data.lucianIntroDone === true;
            window.lucianIntroDone = lucianIntroDone;
            lucianQuestActive = data.lucianQuestActive === true;
            window.lucianQuestActive = lucianQuestActive;
            lucianQuestDone = data.lucianQuestDone === true;
            window.lucianQuestDone = lucianQuestDone;
            lucianTestSubject = (data.lucianTestSubject === 'soldier' || data.lucianTestSubject === 'alicia' || data.lucianTestSubject === 'self') ? data.lucianTestSubject : '';
            window.lucianTestSubject = lucianTestSubject;
            lucianTestDone = data.lucianTestDone === true;
            window.lucianTestDone = lucianTestDone;
            lucianBlindActive = data.lucianBlindActive === true;
            window.lucianBlindActive = lucianBlindActive;
            aliciaHeadache = data.aliciaHeadache === true;
            window.aliciaHeadache = aliciaHeadache;
            lucianIllumAgreed = data.lucianIllumAgreed === true;
            window.lucianIllumAgreed = lucianIllumAgreed;
            lucianIllumOutcome = (data.lucianIllumOutcome === 'fled' || data.lucianIllumOutcome === 'apologized' || data.lucianIllumOutcome === 'lost' || data.lucianIllumOutcome === 'stood') ? data.lucianIllumOutcome : '';
            window.lucianIllumOutcome = lucianIllumOutcome;
            lucianKraiGreeting = (data.lucianKraiGreeting === 'refused' || data.lucianKraiGreeting === 'capital') ? data.lucianKraiGreeting : '';
            window.lucianKraiGreeting = lucianKraiGreeting;
            aliciaSecretDone = data.aliciaSecretDone === true;
            window.aliciaSecretDone = aliciaSecretDone;
            cookQuestStarted = data.cookQuestStarted === true;
            window.cookQuestStarted = cookQuestStarted;
            cookDelivered = data.cookDelivered === true;
            window.cookDelivered = cookDelivered;
            drunkInsultDone = data.drunkInsultDone === true;
            window.drunkInsultDone = drunkInsultDone;
            gateOpen = data.gateOpen === true;
            window.gateOpen = gateOpen;
            gateSmuggled = data.gateSmuggled === true;
            window.gateSmuggled = gateSmuggled;
            baronGateQuestActive = data.baronGateQuestActive === true;
            window.baronGateQuestActive = baronGateQuestActive;
            kitchenAccess = data.kitchenAccess === true;
            window.kitchenAccess = kitchenAccess;
            dessertQuestActive = data.dessertQuestActive === true;
            window.dessertQuestActive = dessertQuestActive;
            dessertQuestDone = data.dessertQuestDone === true;
            window.dessertQuestDone = dessertQuestDone;
            aliciaDessert = (data.aliciaDessert && typeof data.aliciaDessert === 'string') ? data.aliciaDessert : '';
            window.aliciaDessert = aliciaDessert;
            countCureStage = (['balm', 'diagnosis', 'lowerOpen', 'lorianMet', 'phial', 'lorianAgreed', 'duskcap', 'cureBrewed'].indexOf(data.countCureStage) !== -1) ? data.countCureStage : '';
            window.countCureStage = countCureStage;
            lorianStance = (['convinced', 'threatened', 'refused'].indexOf(data.lorianStance) !== -1) ? data.lorianStance : '';
            window.lorianStance = lorianStance;
            lorianArgs = (data.lorianArgs && typeof data.lorianArgs === 'object')
                ? { division: data.lorianArgs.division === true, innocent: data.lorianArgs.innocent === true, threat: data.lorianArgs.threat === true }
                : { division: false, innocent: false, threat: false };
            window.lorianArgs = lorianArgs;
            lowerDistrictOpen = data.lowerDistrictOpen === true;
            window.lowerDistrictOpen = lowerDistrictOpen;
            almshouseHeard = data.almshouseHeard === true;
            window.almshouseHeard = almshouseHeard;
            countRisen = data.countRisen === true;
            window.countRisen = countRisen;
            ballDay = (typeof data.ballDay === 'number' && data.ballDay >= 0) ? Math.floor(data.ballDay) : 0;
            window.ballDay = ballDay;
            ballHeld = data.ballHeld === true;
            window.ballHeld = ballHeld;
            gloukKilled = data.gloukKilled === true;
            window.gloukKilled = gloukKilled;
            cisternsFirstVisited = data.cisternsFirstVisited === true;
            window.cisternsFirstVisited = cisternsFirstVisited;
            ballAnnounced = data.ballAnnounced === true;
            window.ballAnnounced = ballAnnounced;
            ballStoodUp = data.ballStoodUp === true;
            window.ballStoodUp = ballStoodUp;
            ballAnnounceDay = (typeof data.ballAnnounceDay === 'number' && data.ballAnnounceDay >= 0) ? Math.floor(data.ballAnnounceDay) : 0;
            window.ballAnnounceDay = ballAnnounceDay;
            ballPhase = (data.ballPhase === 'eve') ? data.ballPhase : '';
            window.ballPhase = ballPhase;
            ballEntered = data.ballEntered === true;
            window.ballEntered = ballEntered;
            ballWineTaken = (typeof data.ballWineTaken === 'number' && data.ballWineTaken >= 0) ? Math.floor(data.ballWineTaken) : 0;
            window.ballWineTaken = ballWineTaken;
            ballTalkedBaron = data.ballTalkedBaron === true;
            window.ballTalkedBaron = ballTalkedBaron;
            ballTalkedLucian = data.ballTalkedLucian === true;
            window.ballTalkedLucian = ballTalkedLucian;
            ballShadowDone = data.ballShadowDone === true;
            window.ballShadowDone = ballShadowDone;
            ballGirlComforted = data.ballGirlComforted === true;
            window.ballGirlComforted = ballGirlComforted;
            ballGirlBrushed = data.ballGirlBrushed === true;
            window.ballGirlBrushed = ballGirlBrushed;
            ballNobleDone = data.ballNobleDone === true;
            window.ballNobleDone = ballNobleDone;
            ballAct1Done = data.ballAct1Done === true;
            window.ballAct1Done = ballAct1Done;
            act2NightLock = data.act2NightLock === true;
            window.act2NightLock = act2NightLock;
            act2MorningDone = data.act2MorningDone === true;
            window.act2MorningDone = act2MorningDone;
            act2SectChecked = data.act2SectChecked === true;
            window.act2SectChecked = act2SectChecked;
            act2MasonEnrolled = data.act2MasonEnrolled === true;
            window.act2MasonEnrolled = act2MasonEnrolled;
            castleForemanMet = data.castleForemanMet === true;
            window.castleForemanMet = castleForemanMet;
            castleDaysWorked = (typeof data.castleDaysWorked === 'number' && data.castleDaysWorked >= 0) ? Math.floor(data.castleDaysWorked) : 0;
            window.castleDaysWorked = castleDaysWorked;
            act2AliciaWarned = data.act2AliciaWarned === true;
            window.act2AliciaWarned = act2AliciaWarned;
            act2CountMet = data.act2CountMet === true;
            window.act2CountMet = act2CountMet;
            act2ArchitectAgreed = data.act2ArchitectAgreed === true;
            window.act2ArchitectAgreed = act2ArchitectAgreed;
            castleTierIntroduced = data.castleTierIntroduced === true;
            window.castleTierIntroduced = castleTierIntroduced;
            castleVistIntroDone = data.castleVistIntroDone === true;
            window.castleVistIntroDone = castleVistIntroDone;
            castleGuestIntroDone = data.castleGuestIntroDone === true;
            window.castleGuestIntroDone = castleGuestIntroDone;
            castleDormIntroDone = data.castleDormIntroDone === true;
            window.castleDormIntroDone = castleDormIntroDone;
            castleElenaMet = data.castleElenaMet === true;
            window.castleElenaMet = castleElenaMet;
            castleFortasMet = data.castleFortasMet === true;
            window.castleFortasMet = castleFortasMet;
            castleNoxMet = data.castleNoxMet === true;
            window.castleNoxMet = castleNoxMet;
            castleCastoriaMet = data.castleCastoriaMet === true;
            window.castleCastoriaMet = castleCastoriaMet;
            castleGustavMet = data.castleGustavMet === true;
            window.castleGustavMet = castleGustavMet;
            castleWorkersMet = data.castleWorkersMet === true;
            window.castleWorkersMet = castleWorkersMet;
            castleRiddleDeadline = (typeof data.castleRiddleDeadline === 'number' && data.castleRiddleDeadline >= 0) ? Math.floor(data.castleRiddleDeadline) : 0;
            window.castleRiddleDeadline = castleRiddleDeadline;
            castleRiddlesFailed = data.castleRiddlesFailed === true;
            window.castleRiddlesFailed = castleRiddlesFailed;
            castleCastoriaWaterDone = data.castleCastoriaWaterDone === true;
            window.castleCastoriaWaterDone = castleCastoriaWaterDone;
            castleGaldikTopKnown = data.castleGaldikTopKnown === true;
            window.castleGaldikTopKnown = castleGaldikTopKnown;
            castleWorkerMissingSeen = data.castleWorkerMissingSeen === true;
            window.castleWorkerMissingSeen = castleWorkerMissingSeen;
            castleSuspicion = (typeof data.castleSuspicion === 'number' && data.castleSuspicion >= 0) ? Math.min(3, Math.floor(data.castleSuspicion)) : 0;
            window.castleSuspicion = castleSuspicion;
            castleExpelled = data.castleExpelled === true;
            window.castleExpelled = castleExpelled;
            castleTruthBits = (typeof data.castleTruthBits === 'number' && data.castleTruthBits >= 0) ? Math.min(7, Math.floor(data.castleTruthBits)) : 0;
            window.castleTruthBits = castleTruthBits;
            castleEavesdropDone = data.castleEavesdropDone === true;
            window.castleEavesdropDone = castleEavesdropDone;
            act2FinaleDone = data.act2FinaleDone === true;
            window.act2FinaleDone = act2FinaleDone;
            act3MarmasDone = data.act3MarmasDone === true;
            window.act3MarmasDone = act3MarmasDone;
            act3FinaleDone = data.act3FinaleDone === true;
            window.act3FinaleDone = act3FinaleDone;
            act3MadnessHand = data.act3MadnessHand === true;
            window.act3MadnessHand = act3MadnessHand;
            act3MadnessAtWall = data.act3MadnessAtWall === true;
            window.act3MadnessAtWall = act3MadnessAtWall;
            act3MadnessChainDone = data.act3MadnessChainDone === true;
            window.act3MadnessChainDone = act3MadnessChainDone;
            // Старые сейвы: если цепь уже дошла до стены — занавес точно показан.
            act3MadnessCurtainDone = data.act3MadnessCurtainDone === true || data.act3MadnessChainDone === true;
            window.act3MadnessCurtainDone = act3MadnessCurtainDone;
            act3RiddleEntry = data.act3RiddleEntry === true;
            window.act3RiddleEntry = act3RiddleEntry;
            act3MarmasChurchDone = data.act3MarmasChurchDone === true;
            window.act3MarmasChurchDone = act3MarmasChurchDone;
            act3DumpStage = ['', 'dump', 'looked', 'yard', 'balcony'].includes(data.act3DumpStage) ? data.act3DumpStage : '';
            window.act3DumpStage = act3DumpStage;
            act3HutSceneDone = data.act3HutSceneDone === true;
            window.act3HutSceneDone = act3HutSceneDone;
            act3LightFlood = data.act3LightFlood === true;
            window.act3LightFlood = act3LightFlood;
            act3MarmasRunDone = data.act3MarmasRunDone === true;
            window.act3MarmasRunDone = act3MarmasRunDone;
            act3Identity = ['', 'righteous', 'apostate'].includes(data.act3Identity) ? data.act3Identity : '';
            window.act3Identity = act3Identity;
            act3HopeAnswer = ['', 'think'].includes(data.act3HopeAnswer) ? data.act3HopeAnswer : '';
            window.act3HopeAnswer = act3HopeAnswer;
            act3ElenaAmbushDone = data.act3ElenaAmbushDone === true;
            window.act3ElenaAmbushDone = act3ElenaAmbushDone;
            act3GaldikNoteRead = data.act3GaldikNoteRead === true;
            window.act3GaldikNoteRead = act3GaldikNoteRead;
            act3FailedEntry = data.act3FailedEntry === true;
            window.act3FailedEntry = act3FailedEntry;
            act3FailedStage = ['', 'start', 'church'].includes(data.act3FailedStage) ? data.act3FailedStage : '';
            window.act3FailedStage = act3FailedStage;
            act3PairDone = data.act3PairDone === true;
            window.act3PairDone = act3PairDone;
            act3CarriageWaiting = data.act3CarriageWaiting === true;
            window.act3CarriageWaiting = act3CarriageWaiting;
            act3CarriageTalkDone = data.act3CarriageTalkDone === true;
            window.act3CarriageTalkDone = act3CarriageTalkDone;
            act3DesertEndDone = data.act3DesertEndDone === true;
            window.act3DesertEndDone = act3DesertEndDone;
            act3ConsolationGranted = data.act3ConsolationGranted === true;
            window.act3ConsolationGranted = act3ConsolationGranted;
            bartoLucianPaid = data.bartoLucianPaid === true;
            window.bartoLucianPaid = bartoLucianPaid;
            act3MarmasChurchCtx = data.act3MarmasChurchCtx === true;
            window.act3MarmasChurchCtx = act3MarmasChurchCtx;
            alchOrderActive = (typeof data.alchOrderActive === 'string') ? data.alchOrderActive : '';
            window.alchOrderActive = alchOrderActive;
            alchOrderLastId = (typeof data.alchOrderLastId === 'string') ? data.alchOrderLastId : '';
            window.alchOrderLastId = alchOrderLastId;
            alchOrderDone = Number(data.alchOrderDone) || 0;
            window.alchOrderDone = alchOrderDone;
            act3FailedHutActive = data.act3FailedHutActive === true;
            window.act3FailedHutActive = act3FailedHutActive;
            act3FailedHutLeft = data.act3FailedHutLeft === true;
            window.act3FailedHutLeft = act3FailedHutLeft;
            act3HutLeft = data.act3HutLeft === true;
            window.act3HutLeft = act3HutLeft;
            castleRumorDone = data.castleRumorDone === true;
            window.castleRumorDone = castleRumorDone;
            castleListsTried = data.castleListsTried === true;
            window.castleListsTried = castleListsTried;
            castleNightYardDone = data.castleNightYardDone === true;
            window.castleNightYardDone = castleNightYardDone;
            castleExpelCause = ['', 'absence', 'suspicion', 'deadline'].includes(data.castleExpelCause) ? data.castleExpelCause : '';
            window.castleExpelCause = castleExpelCause;
            castleDay4Done = data.castleDay4Done === true;
            window.castleDay4Done = castleDay4Done;
            castleCastoriaKeyGiven = data.castleCastoriaKeyGiven === true;
            window.castleCastoriaKeyGiven = castleCastoriaKeyGiven;
            castleDiaryRead = data.castleDiaryRead === true;
            window.castleDiaryRead = castleDiaryRead;
            castleFairyTaleDone = data.castleFairyTaleDone === true;
            window.castleFairyTaleDone = castleFairyTaleDone;
            castleNightAbsences = (typeof data.castleNightAbsences === 'number' && data.castleNightAbsences >= 0) ? Math.min(3, Math.floor(data.castleNightAbsences)) : 0;
            window.castleNightAbsences = castleNightAbsences;
            marmasReportSpell = (typeof data.marmasReportSpell === 'string') ? data.marmasReportSpell : '';
            window.marmasReportSpell = marmasReportSpell;
            playerLightResist = (typeof data.playerLightResist === 'number' && data.playerLightResist >= 0) ? Math.min(100, data.playerLightResist) : 0;
            window.playerLightResist = playerLightResist;
            castleLinaArrived = data.castleLinaArrived === true;
            window.castleLinaArrived = castleLinaArrived;
            linaTrained = data.linaTrained === true;
            window.linaTrained = linaTrained;
            linaCallPending = data.linaCallPending === true;
            window.linaCallPending = linaCallPending;
            linaLesson = (typeof data.linaLesson === 'number' && data.linaLesson >= 0) ? Math.min(3, Math.floor(data.linaLesson)) : 0;
            window.linaLesson = linaLesson;
            lucianLightStaffStage = ['', 'active', 'done'].includes(data.lucianLightStaffStage) ? data.lucianLightStaffStage : '';
            window.lucianLightStaffStage = lucianLightStaffStage;
            castleSpiritStage = (typeof data.castleSpiritStage === 'number' && data.castleSpiritStage >= 0) ? Math.floor(data.castleSpiritStage) : 0;
            window.castleSpiritStage = castleSpiritStage;
            castleWindowShimmer = data.castleWindowShimmer === true;
            window.castleWindowShimmer = castleWindowShimmer;
            castleWorkerThingsSearched = data.castleWorkerThingsSearched === true;
            window.castleWorkerThingsSearched = castleWorkerThingsSearched;
            castleSpiritCooldown = (typeof data.castleSpiritCooldown === 'number' && data.castleSpiritCooldown >= 0) ? Math.floor(data.castleSpiritCooldown) : 0;
            window.castleSpiritCooldown = castleSpiritCooldown;
            alchemistDoorSeen = data.alchemistDoorSeen === true;
            window.alchemistDoorSeen = alchemistDoorSeen;
            archBooksGiven = data.archBooksGiven === true;
            window.archBooksGiven = archBooksGiven;
            archExamAttempts = (typeof data.archExamAttempts === 'number' && data.archExamAttempts >= 0) ? Math.min(3, Math.floor(data.archExamAttempts)) : 0;
            window.archExamAttempts = archExamAttempts;
            archExamDone = data.archExamDone === true;
            window.archExamDone = archExamDone;
            archExamFailed = data.archExamFailed === true;
            window.archExamFailed = archExamFailed;
            castleArchDaysWorked = (typeof data.castleArchDaysWorked === 'number' && data.castleArchDaysWorked >= 0) ? Math.floor(data.castleArchDaysWorked) : 0;
            window.castleArchDaysWorked = castleArchDaysWorked;
            archGormAsked = data.archGormAsked === true;
            window.archGormAsked = archGormAsked;
            galdikProbeDone = data.galdikProbeDone === true;
            window.galdikProbeDone = galdikProbeDone;
            archPlanVisitDone = data.archPlanVisitDone === true;
            window.archPlanVisitDone = archPlanVisitDone;
            castleArchFirstMorningDone = data.castleArchFirstMorningDone === true;
            window.castleArchFirstMorningDone = castleArchFirstMorningDone;
            ch3ElderCallPending = data.ch3ElderCallPending === true;
            window.ch3ElderCallPending = ch3ElderCallPending;
            ch3ElderCallDone = data.ch3ElderCallDone === true;
            window.ch3ElderCallDone = ch3ElderCallDone;
            elderChronicleOffered = data.elderChronicleOffered === true;
            window.elderChronicleOffered = elderChronicleOffered;
            elderChronicleEntered = data.elderChronicleEntered === true;
            window.elderChronicleEntered = elderChronicleEntered;
            elderChronicleDone = data.elderChronicleDone === true;
            window.elderChronicleDone = elderChronicleDone;
            elderChronicleChoice = (data.elderChronicleChoice === 'truth' || data.elderChronicleChoice === 'lie') ? data.elderChronicleChoice : '';
            window.elderChronicleChoice = elderChronicleChoice;
            linaKnifeStage = (data.linaKnifeStage === 'active' || data.linaKnifeStage === 'note' || data.linaKnifeStage === 'done') ? data.linaKnifeStage : '';
            window.linaKnifeStage = linaKnifeStage;
            linaKnifeAskedLorian = data.linaKnifeAskedLorian === true;
            window.linaKnifeAskedLorian = linaKnifeAskedLorian;
            linaKnifeAskedAlicia = data.linaKnifeAskedAlicia === true;
            window.linaKnifeAskedAlicia = linaKnifeAskedAlicia;
            linaKnifeLead = data.linaKnifeLead === true;
            window.linaKnifeLead = linaKnifeLead;
            linaNoteRead = data.linaNoteRead === true;
            window.linaNoteRead = linaNoteRead;
            linaSignatureTorn = data.linaSignatureTorn === true;
            window.linaSignatureTorn = linaSignatureTorn;
            linaAntiHouse = data.linaAntiHouse === true;
            window.linaAntiHouse = linaAntiHouse;
            koveantIntroDone = data.koveantIntroDone === true;
            window.koveantIntroDone = koveantIntroDone;
            koveantSupported = data.koveantSupported === true;
            window.koveantSupported = koveantSupported;
            koveantJointAgreed = data.koveantJointAgreed === true;
            window.koveantJointAgreed = koveantJointAgreed;
            koveantKeyBought = data.koveantKeyBought === true;
            window.koveantKeyBought = koveantKeyBought;
            bartoStage = (data.bartoStage === 'confessed' || data.bartoStage === 'helper' || data.bartoStage === 'done') ? data.bartoStage : '';
            window.bartoStage = bartoStage;
            bartoApproachCount = (typeof data.bartoApproachCount === 'number' && data.bartoApproachCount >= 0) ? Math.floor(data.bartoApproachCount) : 0;
            window.bartoApproachCount = bartoApproachCount;
            bartoWithLina = data.bartoWithLina === true;
            window.bartoWithLina = bartoWithLina;
            bartoHelper = (data.bartoHelper === 'alicia' || data.bartoHelper === 'lucian') ? data.bartoHelper : '';
            window.bartoHelper = bartoHelper;
            bartoAmuletGiven = data.bartoAmuletGiven === true;
            window.bartoAmuletGiven = bartoAmuletGiven;
            bartoHealingDone = data.bartoHealingDone === true;
            window.bartoHealingDone = bartoHealingDone;
            bartoWarned = data.bartoWarned === true;
            window.bartoWarned = bartoWarned;
            bartoDead = data.bartoDead === true;
            window.bartoDead = bartoDead;
            bartoCassianPending = data.bartoCassianPending === true;
            window.bartoCassianPending = bartoCassianPending;
            durrianStage = (data.durrianStage === 'active' || data.durrianStage === 'truth' || data.durrianStage === 'done') ? data.durrianStage : '';
            window.durrianStage = durrianStage;
            durrianSpencerRefused = data.durrianSpencerRefused === true;
            window.durrianSpencerRefused = durrianSpencerRefused;
            durrianKoveantAsked = data.durrianKoveantAsked === true;
            window.durrianKoveantAsked = durrianKoveantAsked;
            durrianNannyAsked = data.durrianNannyAsked === true;
            window.durrianNannyAsked = durrianNannyAsked;
            introEpisodeActive = data.introEpisodeActive === true;
            window.introEpisodeActive = introEpisodeActive;
            introEpisodeStage = (typeof data.introEpisodeStage === 'string' && data.introEpisodeStage) ? data.introEpisodeStage : '';
            window.introEpisodeStage = introEpisodeStage;
            introBarracksLooked = data.introBarracksLooked === true;
            window.introBarracksLooked = introBarracksLooked;
            introBarracksTalked = data.introBarracksTalked === true;
            window.introBarracksTalked = introBarracksTalked;
            introBallChoice = (data.introBallChoice === 'help' || data.introBallChoice === 'refuse') ? data.introBallChoice : '';
            window.introBallChoice = introBallChoice;
            introMagicSchool = (data.introMagicSchool === 'temptation' || data.introMagicSchool === 'protection' || data.introMagicSchool === 'annihilation') ? data.introMagicSchool : '';
            window.introMagicSchool = introMagicSchool;
            introSpellBookGiven = data.introSpellBookGiven === true;
            window.introSpellBookGiven = introSpellBookGiven;
            introSpellUpgraded = data.introSpellUpgraded === true;
            window.introSpellUpgraded = introSpellUpgraded;
            introHoratiusCallHeard = data.introHoratiusCallHeard === true;
            window.introHoratiusCallHeard = introHoratiusCallHeard;
            introGaldikSeen = data.introGaldikSeen === true;
            window.introGaldikSeen = introGaldikSeen;
            introKingSeen = data.introKingSeen === true;
            window.introKingSeen = introKingSeen;
            introInquisitorMet = data.introInquisitorMet === true;
            window.introInquisitorMet = introInquisitorMet;
            introNovariyDone = data.introNovariyDone === true;
            window.introNovariyDone = introNovariyDone;
            introPapersTaken = data.introPapersTaken === true;
            window.introPapersTaken = introPapersTaken;
            introOldMarketsOpen = data.introOldMarketsOpen === true;
            window.introOldMarketsOpen = introOldMarketsOpen;
            introCultistsDefeated = data.introCultistsDefeated === true;
            window.introCultistsDefeated = introCultistsDefeated;
            introEpisodeDone = data.introEpisodeDone === true;
            window.introEpisodeDone = introEpisodeDone;

            let pClass = document.getElementById('profile-player-class');
            if(pClass) pClass.innerText = selectedClass;
            
            if (typeof applyClassStats === 'function') applyClassStats(); 

            // Аудит 23.11: деревня доступна только после визита и разговора со старостой.
            if (banditDefeated && townHallIntroDone) {
                let dLock = document.getElementById('domain-locked'); if(dLock) dLock.style.display = 'none';
                let dUnl = document.getElementById('domain-unlocked'); if(dUnl) dUnl.style.display = 'block';
            } else {
                let dLock = document.getElementById('domain-locked'); if(dLock) dLock.style.display = 'block';
                let dUnl = document.getElementById('domain-unlocked'); if(dUnl) dUnl.style.display = 'none';
            }

            window.syncRuntimeState();
            window.recoverInterruptedStoryState();
            // Санитария: при загрузке бой не может быть активен — сбрасываем battleState,
            // иначе inBattle() вернёт true и блокирует сюжетные карточки/сцены.
            if (window.battleState) {
                window.battleState.active = false;
                window.battleState.ended = false;
                window.battleState.enemyType = '';
                window.battleState.enemyHp = 0;
                window.battleState.enemyMaxHp = 0;
            }
            if (typeof window.stopCombatIntervals === 'function') window.stopCombatIntervals();
            if (typeof window.stopStormRain === 'function') window.stopStormRain();
            try { let tb = document.getElementById('tab-battle'); if (tb) { tb.classList.remove('battle-rainstorm'); tb.style.display = 'none'; } } catch (eSan) {}
            if (typeof window.applyFireVillageVisual === 'function') window.applyFireVillageVisual();

            if (typeof updateResourceUI === 'function') updateResourceUI();
            if (typeof updateStatsUI === 'function') updateStatsUI();
            if (typeof updateMainCards === 'function') updateMainCards();
            if (typeof updateDevUI === 'function') updateDevUI();
            // Диагностика ch3-сейвов: видно в F12, что реально загрузилось.
            console.log('[LOAD] Успех: currentLocation=' + currentLocation + ', chapter1Complete=' + chapter1Complete + ', irismondGateResult=' + irismondGateResult + ', ballAct1Done=' + ballAct1Done + ', act2MasonEnrolled=' + act2MasonEnrolled + ', isPrologueActive=' + window.isPrologueActive);
            // isPrologueActive по умолчанию true (atlas-data) — после успешной
            // загрузки сейва гасим только вне вводного эпизода (иначе атлас
            // «Серебряный дракон» и фон считают интро прологом).
            window.isPrologueActive = (window.introEpisodeActive === true);
            try { document.body.classList.toggle('intro-episode', window.introEpisodeActive === true); } catch (eIntroCls) {}
            window.__gameSessionActive = true;
            
            let screens = ['story-container', 'final-screen', 'name-screen', 'class-screen'];
            screens.forEach(id => { let el = document.getElementById(id); if(el) el.style.display = 'none'; });

            return true;
        } catch (e) {
            console.error("[LOAD] ОШИБКА ЗАГРУЗКИ:", e.message, e.stack);
            // Защита от перезаписи настоящего сейва полузагруженным состоянием:
            // до новой игры или успешной загрузки saveGame() ничего не пишет.
            window.__loadGameFailed = true;
            return false;
        } finally {
            window.__gameLoading = false;
            window.__bootReady = true;
        }
    }
    window.__gameLoading = false;
    window.__bootReady = true;
    console.log('[LOAD] Сейв не найден или isSetupComplete=false');
    return false;
}

function resetProgress() {
    window.GothicConfirm.show("Вы уверены, что хотите сбросить весь прогресс?<br><small style='color:#ff4d4d;'>Это действие необратимо!</small>", () => {
        window.resetGameState(true);
        location.reload();
    });
}

// ==========================================
// GOTHIC CONFIRM — кастомный диалог подтверждения
// (замена браузерному confirm())
// ==========================================
(function() {
    let _currentYes = null;
    let _currentNo = null;

    function _onOverlayClick(e) {
        if (e.target && e.target.id === 'gothic-confirm-modal') {
            hide();
        }
    }

    function _bindButtonsOnce() {
        const modal = document.getElementById('gothic-confirm-modal');
        if (!modal) return;
        if (modal._gothicBound) return;
        modal.addEventListener('click', _onOverlayClick);

        const btnCancel = document.getElementById('gothic-confirm-cancel');
        if (btnCancel) btnCancel.addEventListener('click', hide);

        const btnYes = document.getElementById('gothic-confirm-yes');
        if (btnYes) btnYes.addEventListener('click', () => {
            const cb = _currentYes;
            hide();
            if (typeof cb === 'function') cb();
        });

        modal._gothicBound = true;
    }

    function show(message, onYes, onNo, opts) {
        opts = opts || {};
        _currentYes = typeof onYes === 'function' ? onYes : null;
        _currentNo = typeof onNo === 'function' ? onNo : null;

        const modal = document.getElementById('gothic-confirm-modal');
        const titleEl = document.getElementById('gothic-confirm-title');
        const msgEl = document.getElementById('gothic-confirm-message');
        const btnYes = document.getElementById('gothic-confirm-yes');
        const btnCancel = document.getElementById('gothic-confirm-cancel');

        if (!modal) {
            // Фоллбэк: если модалка не загрузилась — нативный confirm
            const plain = String(message).replace(/<[^>]+>/g, '');
            const ok = window.confirm ? window.confirm(plain) : true;
            if (ok && _currentYes) _currentYes();
            else if (!ok && _currentNo) _currentNo();
            return;
        }

        _bindButtonsOnce();

        if (titleEl) titleEl.textContent = opts.title || 'Подтвердите действие';
        if (msgEl) msgEl.innerHTML = message;

        if (btnYes) {
            btnYes.textContent = opts.yesText || 'Подтвердить';
            if (opts.danger !== false) {
                btnYes.style.background = 'linear-gradient(180deg, #4a1010, #200606 55%, #330909)';
                btnYes.style.borderColor = '#8a3030';
            } else {
                btnYes.style.background = '';
                btnYes.style.borderColor = '';
            }
        }
        if (btnCancel) {
            btnCancel.textContent = opts.noText || 'Отмена';
            btnCancel.style.display = opts.hideCancel ? 'none' : '';
        }

        modal.style.display = 'flex';
        modal.style.opacity = '0';
        requestAnimationFrame(() => {
            modal.style.transition = 'opacity .25s ease-in-out';
            modal.style.opacity = '1';
        });
    }

    function hide() {
        const modal = document.getElementById('gothic-confirm-modal');
        if (!modal) return;
        modal.style.opacity = '0';
        setTimeout(() => {
            modal.style.display = 'none';
        }, 260);
        const cb = _currentNo;
        _currentYes = null;
        _currentNo = null;
        if (cb) try { cb(); } catch (e) {}
    }

    window.GothicConfirm = { show: show, hide: hide };
})();