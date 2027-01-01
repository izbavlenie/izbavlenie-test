/** Глобалы (currentLocationVisual, isPrologueActive), данные атласа, checkNewAtlasEntries, renderAtlas. Вынесен из встроенного <script> в index.html (2026-09-25).
 *  Порядок подключения js/app/* сохранён один в один с прежним порядком кода. */
        window.currentLocationVisual = null;
        window.isPrologueActive = true;

        // Категория = момент, когда игрок узнаёт запись: общие сведения доступны сначала,
        // остальные привязаны к акту. Порядок массива = порядок групп в атласе.
        window.atlasCategories = [
            { id: 'general', title: 'Общее' },
            { id: 'act1', title: 'Акт 1' },
            { id: 'act2', title: 'Акт 2' },
            { id: 'act3', title: 'Акт 3' }
        ];

        window.atlasData = [
    {
        id: 'lore_order',
        category: 'general',
        title: 'Орден Избавителей',
        icon: '<img src="icons/order_emblem.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Древняя организация магов и воителей, веками защищавшая Галмонд от чудовищ. Изначально они были героями, но со временем их методы стали всё более радикальными и жестокими. Теперь от Ордена остались лишь единицы.',
        condition: () => true
    },
    {
        id: 'lore_galmond',
        category: 'general',
        title: 'Королевство Галмонд',
        icon: '<img src="icons/galmond_crest.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Некогда процветающее государство, ныне расколотое на части после убийства короля. Центральная власть пала, и на окраинах воцарились бандиты и культисты.',
        condition: () => true
    },
    {
        id: 'lore_dragon',
        category: 'general',
        type: 'creature',
        title: 'Серебряный дракон',
        icon: '<img src="icons/enemy_dragon.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Древний серебряный дракон — защитник Галмонда и связующее звено между людьми и драконидами. Его гибель стала первой трещиной в судьбе королевства, а имя убийцы до сих пор произносят шёпотом.',
        condition: () => window.isPrologueActive === false
    },
    {
        id: 'lore_bandit',
        category: 'act1',
        title: 'Маги-бандиты',
        icon: '<img src="icons/mage.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'После роспуска Центрального Магического Конклава многие его члены пустились в бега к окраинам Галмонда, где промышляли разбоями и грабежами.',
        condition: () => window.banditDefeated
    },
    {
        id: 'lore_undead',
        category: 'act1',
        title: 'Ожившие мертвецы',
        icon: '<img src="icons/enemy_undead.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Пробудившиеся под влиянием запретной магии мертвые, утерявшие личность и память, заслуживают лишь вечного покоя.',
        condition: () => window.weakUndeadKilled > 0
    },
    {
        id: 'lore_elite_undead',
        category: 'act1',
        title: 'Мертвые избавители',
        icon: '<img src="icons/undead_annig.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Несмотря на статус, обладают лишь крупицами прежней силы, но всё равно опасны.',
        condition: () => window.currentEliteBossIndex > 0
    },
    {
        id: 'lore_necro',
        category: 'act1',
        title: 'Некромант',
        icon: '<img src="icons/necromage.jpg" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Безымянный адепт темной магии, возомнивший себя богом мертвых.',
        condition: () => window.necromancerIntroDone || window.isEndingPhase || window.necroDefeated
    },
    {
        id: 'lore_elder',
        category: 'act1',
        type: 'character',
        title: 'Староста',
        icon: '<img src="icons/elder.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Седой староста деревни — единственный, кто с самого начала зовёт героя Избавителем. Помнит старые истории, не любит Радана и умеет хранить секреты не хуже, чем задавать вопросы.',
        condition: () => window.townHallIntroDone === true || window.chapter1Complete === true
    },
    {
        id: 'lore_arena',
        category: 'act1',
        type: 'world',
        title: 'Арена Призраков',
        icon: '<img src="icons/icon_arena.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Арена за околицей, где за золото и славу сражаются с духами павших бойцов. Говорят, сюда приходят не только за наградой, но и за ответом: чего ты стоишь без магии?',
        condition: () => window.arenaUnlocked === true
    },
    {
        id: 'lore_roads',
        category: 'act1',
        type: 'world',
        title: 'Дороги Галмонда',
        icon: '<img src="icons/icon_roads.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Древние тракты, снова открытые после гибели некроманта. В дороге можно встретить торговца, чудовище или засаду — и вернуться с добычей, если хватит сил.',
        condition: () => window.roadsUnlocked === true
    },
    {
        id: 'lore_beasts',
        category: 'act1',
        type: 'creature',
        title: 'Лесные звери',
        icon: '<img src="icons/wolf.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Волки, кабаны и лисы окрестных лесов. Обычная дичь, но не всякий зверь безобиден, зато каждая шкура — пара монет.',
        condition: () => window.beastHuntingUnlocked === true
    },
    {
        id: 'lore_fire_interlude',
        category: 'act1',
        type: 'event',
        title: 'Огонь в деревне',
        icon: '<img src="icons/card_village_ruin.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Пожар, вспыхнувший в деревне после победы над некромантом. Дым, растерянный староста, юноша, не боящийся пламени, — и незнакомец в синем, погасивший огонь одним заклинанием.',
        condition: () => window.fireInterludeDone === true
    },
    {
        id: 'lore_radan',
        category: 'act1',
        type: 'character',
        title: 'Радан',
        icon: '<img src="icons/youth.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Таинственный юноша, что ходит сквозь пламя. Ученик убитого некроманта: деревню он поджёг не ради грабежа, а как маяк, чтобы привлечь внимание Избавителя. Староста ненавидит его за сожжённые дома.',
        condition: () => window.fireInterludeDone === true
    },
    {
        id: 'lore_water_mage',
        category: 'act1',
        type: 'character',
        title: 'Маг воды',
        icon: '<img src="icons/water_mage.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Молчаливый незнакомец в синих одеждах, погасивший пожар в деревне одним заклинанием. Никто не знает, кто он и зачем пришёл, — но его сила говорит сама за себя.',
        condition: () => window.fireInterludeDone === true
    },
    {
        id: 'lore_midlock',
        category: 'act2',
        title: 'Мидлок',
        icon: '<img src="icons/midlock_ruins.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Некогда процветающий город, носил статус "жемчужины востока". В прошлом, из-за неудачных магических экспериментов люди, населявшие его, обратились в духов, злых и голодных до теплых душ заблудших путников.',
        condition: () => window.midlockIntroDone
    },
    {
        id: 'lore_alicia',
        category: 'act2',
        title: 'Алисия Вистерион',
        icon: '<img src="icons/alicia_helmet.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Единственная дочь графа Ирисмунда, вместо привычных женских путей выбрала путь рыцаря в попытках разгадать загадки Мидлока.',
        condition: () => window.girlEncounterDone
    },
    {
        id: 'lore_midlock_center',
        category: 'act2',
        title: 'Центр Мидлока',
        icon: '<img src="icons/midlock_center.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Архитектурный шедевр, ныне наполненный ужасающими порождениями. Даже сильные маги не осмеливаются заглядывать туда.',
        condition: () => window.midlockCenterUnlocked
    },
    {
        id: 'lore_bloodsucker',
        category: 'act2',
        title: 'Дух-кровопийца',
        icon: '<img src="icons/spirit_bloodsucker.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Безумное порождение ночи, бывшее в прошлом либо жестоким мясником, либо городским палачом. Впрочем, какая разница — его когти рвали плоть отчаянных искателей приключений, не вспоминая о собственном прошлом.',
        condition: () => window.bloodsuckerDefeated
    },
    {
        id: 'lore_crystal',
        category: 'act2',
        title: 'Кристалл Оков',
        icon: '<img src="icons/crystal_bonds.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Последняя попытка высших умов Мидлока стабилизировать ситуацию с духами загнала их в унизительную темницу, которую пообещал разрушить Жерар Лагар.',
        condition: () => window.aristocratsKilled >= 3 || window.gerardTownHallUnlocked
    },
    {
        id: 'lore_townhall',
        category: 'act2',
        title: 'Ратуша Мидлока',
        icon: '<img src="icons/icon_townhall.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Немой памятник человеческой самонадеянности... Когда-то именно в ней всё и началось.',
        condition: () => window.gerardTownHallUnlocked
    },
    {
        id: 'lore_gerard',
        category: 'act2',
        title: 'Жерар Лагар',
        icon: '<img src="icons/gerard.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Изгнанник из рядов магов Ирисмунда, в своей жажде признания пожелавший освободить духов Ирисмунда, став светом для них... и тьмой для тех, кто смел перейти ему дорогу!',
        condition: () => window.gerardTownHallUnlocked || window.gerardDefeated
    },
    {
        id: 'lore_child',
        category: 'act2',
        title: 'Мальчик в храме',
        icon: '<img src="icons/galdik_child.jpg" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Мальчик, что стоял между Избавителем и Галдиком в храме. О том дне брат Галдик говорит неохотно — с тех пор в нём и поселилось безумие.',
        condition: () => window.act2FinaleDone
    },
    {
        id: 'lore_magoslov',
        category: 'act2',
        title: 'Магословы',
        icon: '<img src="icons/magoslov.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Материализация воли владельца, созданная с помощью магии некромантии. Часто несёт в себе послания умершего. Уничтожить не так-то и просто.',
        condition: () => window.elderClueDone === true
    },
    {
        id: 'lore_blank_vaam',
        category: 'act2',
        title: 'Бланк-Ваам',
        icon: '<img src="icons/card_veil.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Черт знает, что это такое. Потом разберемся.',
        // Слово «Бланк-Ваам» герой слышит только от магослова при ВЕРНОМ пароле.
        condition: () => window.elderClueOutcome === 'right'
    },
    {
        id: 'lore_spirit_past',
        category: 'act2',
        type: 'character',
        title: 'Дух Прошлого',
        icon: '<img src="icons/spirit_past.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Безмолвный страж у входа в ратушу Мидлока, принимавший облик то безумного культиста, то мёртвого крестьянина. Позже возвращается говорящим — чтобы задать неудобный вопрос о прошлом и памяти.',
        condition: () => window.midlockSpiritDefeated === true || window.act2FinaleDone === true
    },
    {
        id: 'lore_aristocrat_spirit',
        category: 'act2',
        type: 'creature',
        title: 'Дух-аристократ',
        icon: '<img src="icons/spirit_aristocrat.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Знатный житель Мидлока, обратившийся в духа после неудачных магических опытов. Ещё помнит былую спесь, но голод до тёплых душ давно пересилил её.',
        condition: () => window.aristocratFirstBattleDone === true || window.aristocratsKilled > 0
    },
    {
        id: 'lore_grave_caller',
        category: 'act2',
        type: 'character',
        title: 'Заклинатель Могил',
        icon: '<img src="icons/invoker.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Тот, кто перехватил Избавителя и Алисию на пути к ратуше Мидлока. Говорит от имени духов и обещает разорвать порочный круг боли — любой ценой.',
        condition: () => window.invokerEncountered === true
    },
    {
        id: 'lore_irismond',
        category: 'act3',
        title: 'Ирисмунд',
        icon: '<img src="icons/icon_irismond.webp" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Недостроенный замок Вистерионов, где граф Генрих надеялся выдать дочь замуж и уйти на покой. Вместо этого в нём поселился брат Галдик — и с тех пор здесь считают не свадебных гостей, а дни до расправы.',
        condition: () => window.castleDaysWorked > 0 || window.act2FinaleDone || window.act3FailedEntry || window.act3RiddleEntry
    },
    {
        id: 'lore_castoria',
        category: 'act3',
        title: 'Кастория Ральс',
        icon: '<img src="icons/castoria_rals.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Племянница десятника на стройке. Громче всех, весёлая, с цукатами в мёду. Она же первая сказала, что Галдик всё время молится в церкви наверху.',
        condition: () => window.castleCastoriaMet
    },
    {
        id: 'lore_lina',
        category: 'act3',
        title: 'Лина',
        icon: '<img src="icons/sect_lina.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Девочка с окраин, что звонит через хрусталь. Из «Лишённых света» — тех, кто ушёл от инквизиции и всё равно помогает.',
        condition: () => window.castleLinaArrived || window.linaCallPending
    },
    {
        id: 'lore_galdik',
        category: 'act3',
        title: 'Брат Галдик',
        icon: '<img src="icons/galdik.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Инквизитор, которого в детстве привели в храм Гвендины на испытание. После него в мальчике что-то сломалось. Теперь он ищет Румиса — и ради этой охоты готов стереть город.',
        condition: () => window.galdikProbeDone || window.act2FinaleDone || window.act3FailedEntry || window.act3MarmasDone
    },
    {
        id: 'lore_truth',
        category: 'act3',
        title: 'Осколки правды',
        icon: '<img src="icons/item_eye_truth.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Семь обрывков правды, разбросанных по замку. Четырёх достаточно, чтобы перестать быть гостем и понять, зачем Галдик здесь на самом деле.',
        condition: () => window.castleTruthCount && window.castleTruthCount() >= 1
    },
    {
        id: 'lore_marmas',
        category: 'act3',
        title: 'Мармас',
        icon: '<img src="icons/marmas.jpg" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Старший из Свечных Ножей, что ходил в маске. В хижине алхимика он её снял — и признался, что Галдик давно не в себе.',
        condition: () => window.act3MarmasChurchDone || window.act3MarmasDone || window.act3MarmasChurchCtx || window.act3PairDone
    },
    {
        id: 'lore_dump',
        category: 'act3',
        title: 'Свалка замка',
        icon: '<img src="icons/card_bricks.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Строительный мусор, битый камень, щепки. Запах пыли и дыма. Отсюда начинается обратный путь — вверх, к балкону, откуда видно горящее небо.',
        condition: () => !!window.act3DumpStage
    },
    {
        id: 'lore_light',
        category: 'act3',
        title: 'Свет Гвендины',
        icon: '<img src="icons/card_light_sun.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Заклинание, способное стереть целый город. Ровный, слепящий столб поднимается из недостроенного собора и расползается по краю Ирисмунда. Держать его может разве что старик Льюис.',
        condition: () => window.act3LightFlood || window.act3FinaleDone || window.act3PairDone
    },
    {
        id: 'lore_wall',
        category: 'act3',
        title: 'Крепостная стена',
        icon: '<img src="icons/card_wall_night.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Край крепостной стены над залитым светом городом. Здесь выбирают: протянуть руку или молчать. Впрочем, Галдик уже ждёт ответа.',
        condition: () => window.act3MadnessAtWall || window.act3MadnessChainDone || window.act3FinaleDone
    },
    {
        id: 'lore_rumis',
        category: 'act3',
        title: 'Румис',
        icon: '<img src="icons/rumis.jpg" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Имя, которое Галдик искал годами и не увидел под самым носом. Избавитель, что вернулся в Ирисмунд, чтобы остановить безумие.',
        condition: () => window.act3Identity !== '' || window.act3PairDone || window.act3FinaleDone
    },
    {
        id: 'lore_rich_district',
        category: 'act3',
        type: 'world',
        title: 'Верхний Ирисмунд',
        icon: '<img src="icons/card_rich_district.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Квартал богатых домов Верхнего Ирисмунда: особняки, лавки редкостей и тишина за высокими заборами. Здесь живут те, кто называет стройку замка «молитвой в камне».',
        condition: () => window.irismondIntroDone === true
    },
    {
        id: 'lore_lower_city',
        category: 'act3',
        type: 'world',
        title: 'Нижний Ирисмунд',
        icon: '<img src="icons/card_lower_city.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Тесные улицы, мастерские, лавки и старые цистерны под городом. Люди здесь беднее, зато честнее — и куда быстрее берутся за нож или за монету.',
        condition: () => window.irismondIntroDone === true
    },
    {
        id: 'lore_manor',
        category: 'act3',
        type: 'world',
        title: 'Особняк Ирисмундов',
        icon: '<img src="icons/icon_manor.webp" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Дом графа Генриха в Верхнем Ирисмунде. Запах лекарств, книг и воска — и няня Элеонора с ключами на поясе, которая не пустит дальше порога без дела.',
        condition: () => window.manorIntroDone === true || window.act2CountMet === true
    },
    {
        id: 'lore_count',
        category: 'act3',
        type: 'character',
        title: 'Граф Генрих Ирисмунд',
        icon: '<img src="icons/count_heinrich.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Отец Алисии, не носящий фамилии Вистерион. Месяц не встаёт с постели: Сумрачная Чахотка день за днём забирает его силы. Двадцать лет назад он так и не поехал в Мидлок за Сигминдой — и эта вина тяжелее болезни.',
        condition: () => window.act2CountMet === true || window.countCureStage > 0
    },
    {
        id: 'lore_consumption',
        category: 'act3',
        type: 'event',
        title: 'Сумрачная Чахотка',
        icon: '<img src="icons/card_bed.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Недуг графа Генриха: свет день за днём забирает силы, пока человек не перестаёт вставать с постели. Лекари разводят руками — и только няня Элеонора не сдаётся.',
        condition: () => window.act2CountMet === true || window.countCureStage > 0
    },
    {
        id: 'lore_eleonora',
        category: 'act3',
        type: 'character',
        title: 'Няня Элеонора',
        icon: '<img src="icons/nanny_eleonora.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Няня Алисии и хранительница дома Ирисмундов. Сухая, быстрая, с ключами на поясе; Вистерионам не служит — осталась с Генрихом. Ради его здоровья готова искать даже запретные рецепты.',
        condition: () => window.manorIntroDone === true
    },
    {
        id: 'lore_nanny_cure',
        category: 'act3',
        type: 'item',
        title: 'Запретное лекарство',
        icon: '<img src="icons/count_cure.webp" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Бальзам, который няня Элеонора просит у старого алхимика, чтобы вернуть графу силы. Готовить его — против всех правил, но когда речь о жизни, правила можно и отложить.',
        condition: () => window.nannyQuestActive === true || window.nannyBalmKnown === true || window.nannyQuestMedicineDelivered === true
    },
    {
        id: 'lore_kaspar',
        category: 'act3',
        type: 'character',
        title: 'Повар Каспар',
        icon: '<img src="icons/cook_kaspar.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Повар дома Ирисмундов и старый друг алхимика. Тридцать лет дружбы, три года сухой — и ни одного трезвого объяснения, зачем ему это «крепкое».',
        condition: () => window.cookQuestStarted === true || window.cookDelivered === true || window.drunkInsultDone === true
    },
    {
        id: 'lore_invisibility',
        category: 'act3',
        type: 'item',
        title: 'Зелье невидимости',
        icon: '<img src="icons/potion_invisibility.webp" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Мутная фляга от старого алхимика: глоток — и стража у ворот смотрит сквозь тебя, как сквозь утренний туман. Главное — не потратить попусту.',
        condition: () => window.cookQuestStarted === true
    },
    {
        id: 'lore_alchemist',
        category: 'act3',
        type: 'character',
        title: 'Старый алхимик',
        icon: '<img src="icons/old_alchemist.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Циничный старик-алхимик, который варит варево для выживания изгнанных. Открывает герою алхимию Ирисмунда: эссенции, фарм-зоны и рецепты зелий. Старый друг повара Каспара.',
        condition: () => window.alchemyUnlocked === true || window.sectIntroDone === true
    },
    {
        id: 'lore_sect',
        category: 'act3',
        type: 'world',
        title: 'Лишённые света',
        icon: '<img src="icons/card_inquisition_gear.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Четверо изгнанных инквизиторов, нашедших приют в развалинах дома: Лина, Барто, Дурриан и старый Льюис. Они не служат больше ни Ордену, ни инквизиции — но всё ещё помогают тем, кого не пощадил свет.',
        condition: () => window.sectIntroDone === true
    },
    {
        id: 'lore_barto',
        category: 'act3',
        type: 'character',
        title: 'Барто',
        icon: '<img src="icons/sect_barto.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Измождённый изгнанник с пустыми глазами и сорванными знаками Ордена на одежде. Сломленный верующий, который всё ещё цепляется за веру — и очень боится остаться один.',
        condition: () => window.sectIntroDone === true
    },
    {
        id: 'lore_durrian',
        category: 'act3',
        type: 'character',
        title: 'Дурриан',
        icon: '<img src="icons/sect_durrian.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Агрессивный юноша с цепью на правой руке — знаком обета. С чужаками разговаривает через кулак: «Башку проломлю с порога — быстрей закончится».',
        condition: () => window.sectIntroDone === true
    },
    {
        id: 'lore_lewis',
        category: 'act3',
        type: 'character',
        title: 'Старый Льюис',
        icon: '<img src="icons/sect_lewis.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Сгорбленный старик в очках на верёвочке, с книгой записей в руках. Единственный, кто добровольно отказался от благословений — и был изгнан с показательной жестокостью. Арбитр и главный информатор четверых.',
        condition: () => window.sectIntroDone === true
    },
    {
        id: 'lore_lucian',
        category: 'act3',
        type: 'character',
        title: 'Люциан',
        icon: '<img src="icons/lucian.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Молодой маг, сосланный в глухой Ирисмунд за испорченный приём. Держит лавку «Редкости. Честно. Почти», скучает, дерзит и всё равно помогает с посохами.',
        condition: () => window.lucianIntroDone === true || window.ballTalkedLucian === true
    },
    {
        id: 'lore_koveant',
        category: 'act3',
        type: 'character',
        title: 'Ковеант Брайль',
        icon: '<img src="icons/koveant.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Мастер ключей из Нижнего Ирисмунда и взломщик. Знает цену замкам, чужим тайнам и собственной шкуре — впрочем, торгуется всё равно.',
        condition: () => window.koveantIntroDone === true
    },
    {
        id: 'lore_baron',
        category: 'act3',
        type: 'character',
        title: 'Барон Штейзер',
        icon: '<img src="icons/baron_steizer.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Комендант Ирисмунда и воспитатель Алисии. Суровый воин, для которого честь — не пустое слово. Именно он предлагает герою путь архитектора.',
        condition: () => window.irismondIntroDone === true
    },
    {
        id: 'lore_ball',
        category: 'act3',
        type: 'event',
        title: 'Бал-маскарад',
        icon: '<img src="icons/card_ball_mask.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Праздник в доме Ирисмундов под масками и светом свечей. Вейсмарское вино, карты «Вершины», смех и чужие тайны — пока «Тень у порога» не напоминает, кто здесь охотник, а кто добыча.',
        condition: () => window.ballEntered === true || window.ballAct1Done === true
    },
    {
        id: 'lore_weismar',
        category: 'act3',
        type: 'item',
        title: 'Вейсмарское вино',
        icon: '<img src="icons/weismar_wine.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Тёмное терпкое вино с южных виноградников, которое подают на балу в доме Ирисмундов. В бою возвращает магию до предела и не даёт ей опуститься до конца хода. За чужим столом никто не считает… пока не начинает Элеонора.',
        condition: () => window.ballWineTaken === true || window.ballEntered === true
    },
    {
        id: 'lore_cassian',
        category: 'act3',
        type: 'character',
        title: 'Кассиан Грей',
        icon: '<img src="icons/cassian_gray.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Инквизитор-охотник с иглами. Нетороплив и немногословен — «он даже не спешил. Просто сделал». Пришёл на бал по душу Барто.',
        condition: () => window.ballAct1Done === true || window.bartoDead === true || window.bartoCassianPending === true
    },
    {
        id: 'lore_foreman',
        category: 'act3',
        type: 'character',
        title: 'Десятник Горм',
        icon: '<img src="icons/foreman.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Десятник на стройке замка. Правила короткие: работай от зари до зари, глаза не таращи, с гостями наверху не заговаривай. О пропавших работниках молчит упрямо.',
        condition: () => window.castleForemanMet === true || window.castleDaysWorked > 0
    },
    {
        id: 'lore_workers',
        category: 'act3',
        type: 'character',
        title: 'Работники замка',
        icon: '<img src="icons/castle_worker.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Каменщики, плотники и землекопы, возводящие замок Вистерионов. Работают за медяки и ночлег, на господ не смотрят — и о пропавших товарищах говорят всё тише.',
        condition: () => window.castleWorkersMet === true || window.castleDaysWorked > 0
    },
    {
        id: 'lore_elena',
        category: 'act3',
        type: 'character',
        title: 'Елена Вистерион',
        icon: '<img src="icons/elena_visterion.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Тётя Алисии и сестра Сигминды. Набожна до холода: «Стройка — молитва в камне, каждый кирпич — хвала Гвендине». Взгляд у неё взвешивающий, как у торговки на базаре.',
        condition: () => window.castleElenaMet === true
    },
    {
        id: 'lore_fortas',
        category: 'act3',
        type: 'character',
        title: 'Фортас Вистерион',
        icon: '<img src="icons/fortas_visterion.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Дядя Алисии и брат Елены. Ворчливая набожность и вечное недоверие к чужакам: «Стройка — дело святое». Вспыльчив, но отходчив — если не застать его за чем-то лишним.',
        condition: () => window.castleFortasMet === true
    },
    {
        id: 'lore_nox',
        category: 'act3',
        type: 'character',
        title: 'Нокс Вистерион',
        icon: '<img src="icons/nox_visterion.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Патриарх рода Вистерион. Говорит тихо и с паузами, будто подбирая каждое слово: «Замок будет достроен. Это… главное». В его присутствии так и хочется говорить шёпотом.',
        condition: () => window.castleNoxMet === true
    },
    {
        id: 'lore_gustav',
        category: 'act3',
        type: 'character',
        title: 'Густав Ральс',
        icon: '<img src="icons/gustav_rals.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Делец с Юга, приехавший заключить торговый договор с Вистерионами. Циничен и деловит — «договор сам себя не подпишет» — но с дочерью Касторией мягче некуда.',
        condition: () => window.castleGustavMet === true
    },
    {
        id: 'lore_architect',
        category: 'act3',
        type: 'event',
        title: 'Зодчий Эвглен',
        icon: '<img src="icons/card_blueprint.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Путь, который открывает барон: выучить манеры и архитектуру Галмонда, сдать экзамен и стать зодчим Эвгленом. Провал не отменяет работу каменщика — только закрывает двери наверх.',
        condition: () => window.archBooksGiven === true || window.archExamDone === true || window.archExamFailed === true
    },
    {
        id: 'lore_chronovord',
        category: 'act3',
        type: 'item',
        title: 'Хроноворд',
        icon: '<img src="icons/card_scroll.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Старая книга из библиотеки прежнего лорда, которую хранит староста. Умеет переносить в другое место и время — и показывает то, что лучше бы не видеть.',
        condition: () => window.ch3ElderCallDone === true || window.elderChronicleOffered === true || window.elderChronicleDone === true
    },
    {
        id: 'lore_glouk',
        category: 'act3',
        type: 'creature',
        title: 'Глоук',
        icon: '<img src="icons/glouk.webp" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Тварь из Мглистой Пустыни, забравшаяся в старые цистерны под Нижним Ирисмундом. Единственная в своём роде и очень голодная: без прикормки на поверхность не поднимется.',
        condition: () => window.gloukKilled === true || window.cisternsFirstVisited === true
    },
    {
        id: 'lore_cisterns',
        category: 'act3',
        type: 'world',
        title: 'Цистерны Нижнего города',
        icon: '<img src="icons/card_cistern.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Старые водные цистерны под Нижним Ирисмундом. Сыро, темно, пахнет тиной и падалью — и здесь растёт сумеречник, гриб, впитывающий чужую жизнь.',
        condition: () => window.cisternsFirstVisited === true
    },
    {
        id: 'lore_hut',
        category: 'act3',
        type: 'world',
        title: 'Хижина на окраине',
        icon: '<img src="icons/card_hut.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Лачуга на окраине Ирисмунда, где старый алхимик варит свои варева и находит приют те, кому некуда идти.',
        condition: () => window.act3HutSceneDone === true || window.act3HutLeft === true || window.act3FailedHutActive === true
    },
    {
        id: 'lore_carriage',
        category: 'act3',
        type: 'world',
        title: 'Повозка к Мглистой Пустыне',
        icon: '<img src="icons/card_carriage.png" style="width:40px; height:40px; object-fit:contain; border-radius:4px;">',
        text: 'Старая повозка на краю дороги, ведущей в Мглистую Пустыню. Дальше — туман, в котором, по слухам, готовится нечто пострашнее любого инквизитора.',
        condition: () => window.act3CarriageWaiting === true || window.act3CarriageTalkDone === true || window.act3DesertEndDone === true
    }
];

        // Тип записи для подтабов атласа: world | character | creature | item | event.
        // Новые записи могут задавать type прямо в объекте.
        (function assignAtlasTypes() {
            const typesById = {
                world: ['lore_order', 'lore_galmond', 'lore_bandit', 'lore_midlock', 'lore_midlock_center', 'lore_townhall', 'lore_irismond', 'lore_dump', 'lore_wall'],
                character: ['lore_necro', 'lore_alicia', 'lore_gerard', 'lore_child', 'lore_castoria', 'lore_lina', 'lore_galdik', 'lore_marmas', 'lore_rumis'],
                creature: ['lore_undead', 'lore_elite_undead', 'lore_bloodsucker', 'lore_magoslov'],
                item: ['lore_crystal', 'lore_truth'],
                event: ['lore_blank_vaam', 'lore_light']
            };
            Object.keys(typesById).forEach(type => {
                typesById[type].forEach(id => {
                    const entry = window.atlasData.find(e => e.id === id);
                    if (entry && !entry.type) entry.type = type;
                });
            });
        })();

        // Фильтры атласа живут в памяти (не в сейве): тип записи и строка поиска.
        window.atlasActiveType = window.atlasActiveType || 'all';
        window.atlasSearchQuery = window.atlasSearchQuery || '';
        window.atlasTypeLabels = [
            { id: 'all', title: 'Все' },
            { id: 'world', title: 'Мир' },
            { id: 'character', title: 'Персонажи' },
            { id: 'creature', title: 'Существа' },
            { id: 'item', title: 'Предметы' },
            { id: 'event', title: 'События' }
        ];

        window.setAtlasType = function(type) {
            window.atlasActiveType = type || 'all';
            if (typeof window.renderAtlas === 'function') window.renderAtlas();
        };

        window.onAtlasSearchInput = function(value) {
            window.atlasSearchQuery = value || '';
            if (typeof window.renderAtlas === 'function') window.renderAtlas();
        };

        window.unlockedAtlasIds = window.unlockedAtlasIds || [];
        window.atlasSeenIds = window.atlasSeenIds || [];

        window.isAtlasEntryUnlocked = function(entry) {
            return window.unlockedAtlasIds.includes(entry.id) ||
                (typeof entry.condition === 'function' ? entry.condition() : true);
        };

        // Сколько открытых записей игрок ещё не видел в атласе (для точки уведомления).
        window.atlasUnseenCount = function() {
            if (!window.atlasData) return 0;
            return window.atlasData.filter(entry =>
                window.isAtlasEntryUnlocked(entry) && !window.atlasSeenIds.includes(entry.id)
            ).length;
        };

        // Вызывается при уходе с вкладки атласа: бейджи NEW держатся, пока игрок в атласе.
        window.markAtlasSeen = function() {
            if (!window.atlasData) return;
            let changed = false;
            window.atlasData.forEach(entry => {
                if (window.isAtlasEntryUnlocked(entry) && !window.atlasSeenIds.includes(entry.id)) {
                    window.atlasSeenIds.push(entry.id);
                    changed = true;
                }
            });
            if (changed && typeof window.saveGame === 'function') window.saveGame();
            if (window.atlasUnseenCount() === 0) {
                let dot = document.getElementById('atlas-notify-dot');
                if (dot) dot.style.display = 'none';
            }
        };

        window.checkNewAtlasEntries = function() {
            if (!window.atlasData) return;

            let hasNew = false;
            window.atlasData.forEach(entry => {
                if (!window.unlockedAtlasIds.includes(entry.id)) {
                    if (typeof entry.condition === 'function' && entry.condition()) {
                        window.unlockedAtlasIds.push(entry.id);
                        hasNew = true;

                        let toast = document.getElementById('atlas-toast');
                        let titleEl = document.getElementById('atlas-toast-title');
                        if (toast && titleEl) {
                            titleEl.innerText = entry.title;
                            clearTimeout(window.__atlasToastTimer);
                            clearTimeout(window.__atlasToastHideTimer);
                            toast.style.visibility = 'visible';
                            toast.setAttribute('aria-hidden', 'false');
                            void toast.offsetWidth;
                            toast.style.right = '20px';
                            window.__atlasToastTimer = setTimeout(() => {
                                toast.style.right = '-350px';
                                toast.setAttribute('aria-hidden', 'true');
                                window.__atlasToastHideTimer = setTimeout(() => {
                                    if (toast.style.right === '-350px' || toast.style.right === '') toast.style.visibility = 'hidden';
                                }, 520);
                            }, 4500);
                        }
                    }
                }
            });

            if (hasNew) {
                let dot = document.getElementById('atlas-notify-dot');
                if (dot) dot.style.display = 'block';
                if (typeof window.saveGame === 'function') window.saveGame();
            }
        };

        window.renderAtlas = function() {
            let container = document.getElementById('atlas-content-area');
            if (!container) return;

            const normalize = s => (s || '').toLowerCase().replace(/ё/g, 'е');
            const query = normalize(window.atlasSearchQuery).trim();
            const activeType = window.atlasActiveType || 'all';
            const isFiltering = !!query || activeType !== 'all';
            const isEntryUnlocked = entry => window.isAtlasEntryUnlocked(entry);

            // Чипы перерисовываем отдельно от поля поиска, чтобы не терять фокус ввода.
            let filtersEl = document.getElementById('atlas-filters');
            if (filtersEl) {
                filtersEl.innerHTML = (window.atlasTypeLabels || []).map(t => {
                    let active = t.id === activeType;
                    return `<button type="button" onclick="window.setAtlasType('${t.id}')" style="cursor:pointer; font-family:'Kelly Slab','Cormorant Unicase',serif; font-size:0.85rem; padding:4px 10px; border-radius:12px; border:1px solid ${active ? '#d4af37' : '#29344d'}; background:${active ? 'linear-gradient(180deg,#3a2a0a,#1a1005)' : 'rgba(10,14,20,0.8)'}; color:${active ? '#d4af37' : '#88a3d6'};">${t.title}</button>`;
                }).join('');
            }

            let shownCount = 0;
            let html = '';
            let unlockedCount = 0;
            let total = 0;

            if (typeof window.atlasData !== 'undefined') {
                let entries = window.atlasData;
                total = entries.length;
                entries.forEach(entry => { if (isEntryUnlocked(entry)) unlockedCount++; });
                let categories = window.atlasCategories || [{ id: 'general', title: 'Общее' }];

                categories.forEach(cat => {
                    let catEntries = entries.filter(entry => (entry.category || 'general') === cat.id);
                    if (!catEntries.length) return;

                    // Прогресс категории считаем по всем записям, а не по отфильтрованным.
                    let catUnlocked = 0;
                    catEntries.forEach(entry => { if (isEntryUnlocked(entry)) catUnlocked++; });

                    let visibleEntries = catEntries.filter(entry => {
                        if (activeType !== 'all' && (entry.type || 'world') !== activeType) return false;
                        if (!query) return true;
                        // Поиск по открытым записям: иначе по вводу можно выудить скрытые названия.
                        if (!isEntryUnlocked(entry)) return false;
                        return normalize(entry.title).includes(query) || normalize(entry.text).includes(query);
                    });
                    if (!visibleEntries.length) return;
                    shownCount += visibleEntries.length;

                    let catHtml = '';
                    visibleEntries.forEach(entry => {
                        // Открытая запись остаётся открытой и после сброса сюжетного флага —
                        // unlockedAtlasIds хранится в сейве; это же использует чит атласа.
                        let isUnlocked = isEntryUnlocked(entry);

                        if (isUnlocked) {
                            catHtml += `
                            <div style="background: linear-gradient(180deg, rgba(20,25,38,0.9), rgba(10,14,20,0.95)); border: 14px solid transparent; border-image: url('img/btn_frame.png') 28 stretch; background-clip: padding-box; padding: 12px; margin-bottom: 10px; box-shadow: 0 4px 10px rgba(0,0,0,0.8); text-align: left;">
                                <div style="display: flex; align-items: center; border-bottom: 1px solid #29344d; padding-bottom: 8px; margin-bottom: 8px;">
                                    <div style="font-size: 1.8rem; margin-right: 12px; filter: drop-shadow(0 0 5px rgba(212, 175, 55, 0.5));">${entry.icon}</div>
                                    <div style="font-family: 'Kelly Slab', 'Cormorant Unicase', serif; font-size: 1.1rem; color: #d4af37; font-weight: bold;">${entry.title}</div>
                                    ${window.atlasSeenIds.includes(entry.id) ? '' : '<span style="margin-left:auto; font-size:0.65rem; letter-spacing:1px; color:#ff4d4d; border:1px solid #ff4d4d; border-radius:8px; padding:1px 6px; text-shadow:0 0 6px rgba(255,77,77,0.6);">NEW</span>'}
                                </div>
                                <div style="color: #e0f7fa; font-size: 0.95rem; line-height: 1.5;">${entry.text}</div>
                            </div>`;
                        } else {
                            catHtml += `
                            <div style="background: rgba(10,10,15,0.8); border: 1px dashed #29344d; border-radius: 6px; padding: 12px; margin-bottom: 10px; display: flex; align-items: center; opacity: 0.6;">
                                <div style="font-size: 1.5rem; margin-right: 12px; filter: grayscale(100%);"><img src="icons/ui_lock.png" class="ui-icon" style="width:1em;height:1em;" alt=""></div>
                                <div style="color: #777; font-family: 'Kelly Slab', 'Cormorant Unicase', serif; font-style: italic;">Запись неизвестна...</div>
                            </div>`;
                        }
                    });

                    html += `
                    <div style="display:flex; align-items:center; gap:10px; margin:14px 2px 8px; padding-bottom:5px; border-bottom:1px solid #8b6914;">
                        <div style="font-family:'Kelly Slab','Cormorant Unicase',serif; color:#d4af37; font-size:1.05rem; font-weight:bold;">${cat.title}</div>
                        <div style="color:#88a3d6; font-size:0.8rem;">${catUnlocked}/${catEntries.length}</div>
                    </div>` + catHtml;
                });
            }

            if (html === '') {
                html = isFiltering
                    ? '<div style="color:#aaa; text-align:center; padding:14px;">Ничего не найдено.</div>'
                    : '<div style="color:#aaa;">В атласе пока нет записей...</div>';
            } else {
                let summary = `Открыто ${unlockedCount} из ${total}`;
                if (isFiltering) summary += ` · показано ${shownCount}`;
                html = `<div style="color:#88a3d6; font-size:0.85rem; text-align:center; margin-bottom:10px;">${summary}</div>` + html;
            }

            container.innerHTML = html;
        };
