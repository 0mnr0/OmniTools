const DICT = {
	'en': {
		'Omni': "Omni",
		'GlobalServerState': "All Servers",
		'GeneralSettings': "Settings",
		'JustASecond': "Second",
		'ServerChoise': "Servers",
		'OtherTab': 'Other',
		
		'ShowTeacherPreview': 'Preview of teacher task',
		'ShowTeacherPreview.Desc': 'The expansion will attempt to show the content of the assignment provided by the instructor.',
		'DarkTheme': 'Dark Theme',
		'DarkTheme.Desc': 'The extension will rewrite several styles, creating a dark theme. The function is still under testing; please write to me if you encounter any issues.',
		'PreviewContrastFix': 'Color Correction',
		'PreviewContrastFix.Desc': 'It analyzes the text color in the preview; checks the text and background colors and then corrects any unreadable text',
		'LoadingIndicatorFix': 'Transparent loader',
		'LoadingIndicatorFix.Desc': 'The loading indicator will lose its hitbox; you won’t need to wait for the page to load in order to switch to another one. In short, clicks will pass through it.',
		'AiLearning': 'AI Learning',
		'AiLearning.Desc': "I'm still considering the possibility of creating an AI that grades your work for you. I'm facing a huge number of problems that would take an enormous amount of time to solve. Maybe I'll be able to build this feature someday, but I can't guarantee it",
		'DoSessionUpdate': 'Update the session',
		'DoSessionUpdate.Desc': 'To prevent being logged out of your account, you can refresh the session every ~10 minutes. This doesn’t work for everyone; if you experience problems while working on the site, disable it.',
		'DoSessionUpdate.Desc2': 'Their website is based on a randomly functioning API. The function may not produce results due to the unpredictable behavior of the server.',
		'FullScreenHomeworkCard': 'Big Homework cards',
		'FullScreenHomeworkCard.Desc': 'The homework card will occupy the entire height of the allowed window. Only in full‑screen mode.',
		'ImproveSiteStyle': 'A bunch of minor corrections',
		'ImproveSiteStyle.Desc': 'The option will fix all sorts of minor CSS issues. If something isn’t working the way it used to, disable the option.',
		'AiSettings': 'AI Behavior',
		'LoyalAI': 'Increased AI loyalty',
		'LoyalAI.Desc': 'Ask the AI to be gentle and respond in a more relaxed manner. This applies to both feedback and auto‑checking of homework.',
		'HWPage.Section': 'HW Section',
		'OpenServerSideGitHub': "Server code will be published soon",
		
		'CacheControl': 'Cache control',
		'MemoryControl': 'Cache',
		'MB': 'MB',
		'MegaBytes_Took': 'mb. took',
		'MaxCacheSize': 'Maximum cache size',
		'ResetOldCache': 'Clear the outdated cache',
		'ResetAllCache': 'Clear the entire cache',
		'ResetAllCacheConfirm': 'Delete all cache? This will affect the speed of opening some works',
		'recommended': 'Recommended',
		
		'delete': `Delete`,
		'ProjectOnGitHub': `Project on GitHub`,
		
		'roulette.type.functions': 'Functions',
		'roulette.type.theme': 'Decoration',
		'roulette.type.hotkeys': 'Hot Keys',
		'roulette.type.other': 'Other',
		
		
		'HotKey_OneClickSend': 'SHIFT + W',
		'HotKey.OneClickSend.Desc': 'Allow sending a mark with a single tap',
		'HotKey_HoldToSetMark': 'SHIFT + F',
		'HotKey.HoldToSetMark.Desc': 'Allow automatic selection of the highest mark',
		'HotKey_HW_CardMovement': 'SHIFT + C, SHIFT + W',
		'HotKey.HWCardMovement.Desc': 'Vertical movement between homework cards',
		'HotKey_ExpandPreview': 'SHIFT + V',
		'HotKey.ExpandPreview.Desc': 'Hold and hover over a preview to expand it to 50% of the card width',
		'HotKey_IFrameBridge': 'Improved hotkey functionality',
		'HotKey.IFrameBridge.Desc': 'Passes through hotkey presses from within the preview',
		
		'SettingsWasReloaded': 'The parameters have been applied!',
		'AboutProject': 'About project',
		'Done': 'Done',
		'DoneAndCleared': 'Done! Objects deleted: ',
		'DoneAndNotCleared': 'There’s nothing to clean :(',
		'NowInFireFox': 'Now in Firefox',
		'AboutThisProject_P1': `This project was created NOT by a teacher, but by a student using a teacher’s account. I cannot provide full code testing under conditions where someone else is working on it.`,
		'AboutThisProject_P2': `If you notice that something isn’t working in the extension, you can message me on Telegram, but in some cases, I’ll need your login credentials to fix the error. Alternatively, if you have Web development skills, Pull Requests in the GitHub repository are welcome :)`,
		'ContactDev': 'Contact the developer',

		'ChooseTheServerConnection': 'Connection server',
		'ChooseTheServerConnection.Desc': 'Select a server for extension features. Availability and ping are checked automatically.',
		'ServerPingRefresh': 'Check ping',
		'ServerPingChecking': 'Checking...',
		'ServerPingOffline': 'Unavailable',
		'ServerPingTimeout': 'Timeout',
		'ServerPingMs': 'ms',
		'ServerDevBadge': 'DEV',
		'ServerPingClickHint': 'Click to re-check ping',
		'ShowSelectionPanelSide': 'Card Management Side',
		
		'ReadFAQ': 'Read F.A.Q.',
		'WhatAboutAILearning': 'What about using AI to check homework?',
		'WhatAboutAILearning.Awnser': 'Probably not right now. This technology would take an enormous amount of time to implement. The main problem is unsupported file types. Because of them, the feature’s effectiveness drops significantly; as an added bonus, students and teachers may, in some cases, attach memes instead of assignments. Students might write in the answer field that they didn’t understand the assignment without attaching any files. You can’t assign a grade in such cases, but how can you tell that a student’s answer isn’t suitable for grading? Answer: Run the context of the teacher’s assignment and the student’s work through a decision model (e.g., rate on a scale from 0 to 1 to determine whether the student’s work and the teacher’s assignment pass “certain” filters). However, you can either use such a neural network via an API—which costs a considerable amount of money—or develop your own just to filter out the junk (which will take about a month just to train it). Next, I’ll need to upload two files to some version of GPT-Luna and let it think for a bit, having it rate the work on a scale of 1 to 10 by describing the quality of the completed work, as well as giving it the option to reject the work altogether. Then I’ll have to feed that response back into another Decision model so that, based on the description, it selects from a predefined set of final ratings. How long do you think this will take?',
		
		'IFrameHTML': 'Why might an HTML page appear in the preview?',
		'IFrameHTML.Awnser': "All previews (except for local images) are loaded in HTML format. But don't worry—I'm using an IFrame with an isolated context, so no script can escape the sandbox.",
		
		'LocalServerREQ': 'What You Need to Start a Local Server?',
		'LocalServerREQ.Awnser': "To run a local server, you'll need at least 2 GB of RAM and 2 CPU cores. For optimal server performance, I recommend 3 GB of RAM and 4 CPU cores. You'll also need ~3 GB of free disk space, MongoDB, and Docker Compose",
		
		'WhyDoesReviewAILagging': 'Why the review generation process might not respond',
		'WhyDoesReviewAILagging.Awnser': "Because some company is blocking the overseas servers I was using to route my proxy traffic for OpenAI. I recently switched to routing traffic through my own DNS, and so far it's working better than I expected",
		
		'WhatIsThisBehaivor': 'What is "Watching This Behavior"?',
		'WhatIsThisBehaivor.Awnser': `Some genius figured out that they could use the API for personal purposes rather than to generate reviews.
		As a result, token usage exceeded 200 million in a single day. In a rush, I set up a safeguard that checked “certain” parameters and forgot to add a single character. As a result, everyone using HTTPS received that text, while HTTP requests were allowed through. I apologize, i’m an idiot.`,
		
		'WhatIsThatSyncIcon': "What is that sync icon?",
		'WhatIsThatSyncIcon.Awnser': 'It allows you to transfer saved “Trusted Students” and data on general and individual prompts. When you click the icon, you send these settings to the server, overwriting them.'
	},
	
	
	
	// // // // // // // // // // // // // // 
	
	
	'ru': {
		'Omni': "Omni",
		'GlobalServerState': "Все сервера",
		'JustASecond': "Секунду",
		'GeneralSettings': "Настройки",
		'ServerChoise': "Сервера",
		'OtherTab': 'Другое',
		
		'ShowTeacherPreview': 'Предпросмотр ДЗ учителя',
		'ShowTeacherPreview.Desc': 'Расширение попробует показать содержание задания, выданное преподавателем',
		'DarkTheme': 'Темная тема',
		'DarkTheme.Desc': 'Расширение перепишет нес-ко стилей, создав темную тему. Функция ещё тестируется, пожалуйста напишите мне если возникли проблемы',
		'PreviewContrastFix': 'Коррекция цветов',
		'PreviewContrastFix.Desc': 'Проводит анализ цвета текста в предпросмотре. Проверит цвет текста и фон а затем исправлит нечитаемый текст',
		'HotKey_HW_CardMovement': 'SHIFT + X, SHIFT + C',
		'HotKey.HWCardMovement.Desc': 'Передвижение между домашними работами можно будет выполнить этими клавишами',
		'LoadingIndicatorFix': 'Прозрачный загрузчик',
		'LoadingIndicatorFix.Desc': 'Индикатор загрузки потеряет хитбокс, вам не нужно будет ждать пока загрузиться страница чтобы перейти на другую. Кратко говоря нажатия будут проходить сквозь него',
		'AiLearning': 'Обучение ИИ',
		'AiLearning.Desc': 'Я все ещё рассматриваю возможность создания ИИ который ставит оценки за вас. Я сталкиваюсь с огромным кол-ом проблем, для решения которых требуется колоссальное кол-во времени. Возможно, я смогу сделать эту функцию когда нибудь, но не гарантрую',
		'DoSessionUpdate': 'Обновлять сессию',
		'DoSessionUpdate.Desc': 'Чтобы вас не выкидывало из аккаунта, можно каждые ~10 минут обновлять сессию. Работает не у всех, если вы испытваете проблемы при работе на сайте - отключите.',
		'DoSessionUpdate.Desc2': 'Их сайт основывается на хаотично работающем API. Функция может не приность результат из-за непредсказемого поведения сервера',
		'FullScreenHomeworkCard': 'Большие карточки ДЗ',
		'FullScreenHomeworkCard.Desc': 'Карточка с домашним заданием будет занимать всю высоту допустимого окна. Только в полноэкранном режиме',
		'ImproveSiteStyle': 'Куча мелких исправлений',
		'ImproveSiteStyle.Desc': 'Опция исправит всякие мелкие CSS недостатки. Если что-то работает не так как работало - отключите опцию',
		'AiSettings': 'Поведение ИИ',
		'LoyalAI': 'Повышенная лояльность ИИ',
		'LoyalAI.Desc': 'Просить ИИ быть мягким и отвечать в более легкой форме. Применяется и к отзывам и к автопроверке дз',
		'HWPage.Section': 'Раздел ДЗ',
		'OpenServerSideGitHub': "Серверный код будет доступен скоро",
		
		'CacheControl': 'Контроль кэша',
		'MemoryControl': 'Кэш',
		'MB': 'МБ',
		'MegaBytes_Took': 'мб. занято',
		'MaxCacheSize': 'Максимальный размер кэша',
		'ResetOldCache': 'Почистить неактуальный кэш',
		'ResetAllCache': 'Почистить весь кэш',
		'ResetAllCacheConfirm': 'Удалить весь кэш? Это повлияет на скорость открытия нек-ых дз',
		'recommended': 'Рекомендуется',
		
		'delete': `Удалить`,
		'ProjectOnGitHub': `Проект на GitHub`,
		
		'roulette.type.functions': 'Функции',
		'roulette.type.theme': 'Оформление',
		'roulette.type.hotkeys': 'Комбинации',
		'roulette.type.other': 'Другое',
		
		'HotKey_OneClickSend': 'SHIFT + W',
		'HotKey.OneClickSend.Desc': 'Разрешить отправку оценки одним нажатием',
		
		'HotKey_HoldToSetMark': 'SHIFT + F',
		'HotKey.HoldToSetMark.Desc': 'Разрешить автоматический выбор наивысшей оценки',
		'HotKey_ExpandPreview': 'SHIFT + V',
		'HotKey.ExpandPreview.Desc': 'Удерживайте и наведите на предпросмотр, чтобы расширить его до 50% ширины карточки',
		'HotKey_IFrameBridge': 'Улучшенная работа горячих клавиш',
		'HotKey.IFrameBridge.Desc': 'Передаёт нажатия горячих клавиш изнутри предпросмотра',
		
		
		
		'SettingsWasReloaded': 'Параметры применены!',
		'AboutProject': 'О проекте',
		'Done': 'Готово',
		'DoneAndCleared': 'Готово! Объектов удалено: ',
		'DoneAndNotCleared': 'Нечего очищать :(',
		'NowInFireFox': 'OmniTools в FireFox',
		'AboutThisProject_P1': `Этот проект был создан НЕ преподавателем, а учеником с помощью учительского аккаунта. Я не могу обеспечивать полноценное тестирование кода в условиях работы от чужого лица.`,
		'AboutThisProject_P2': `Если вы видите что в расширении что-то не работает вы можете написать мне в Telegram, но в нек-ых случаях для исправления ошибки мне потребуются авторизационные данные. Либо, если вы обладаете навыками Web разработки, приветствуются Pull Request в GitHub репозиторий :)`,
		'ContactDev': 'Написать разработчику',

		'ChooseTheServerConnection': 'Сервер подключения',
		'ChooseTheServerConnection.Desc': 'Выберите сервер для работы функций расширения. Доступность и пинг проверяются автоматически.',
		'ServerPingRefresh': 'Проверить',
		'ServerPingChecking': 'Проверка...',
		'ServerPingOffline': 'Недоступен',
		'ServerPingTimeout': 'Таймаут',
		'ServerPingMs': 'мс',
		'ServerDevBadge': 'DEV',
		'ServerPingClickHint': 'Нажмите, чтобы проверить пинг ещё раз',
		'ShowSelectionPanelSide': 'Сторона управления карточкой',
		'SideSetLeft': 'Слева',
		'SideSetCenter': 'По центру',
		'SideSetRight': 'Справа',
		'SideSelected': 'Выбрано',
		'ReadFAQ': 'Прочитать F.A.Q.',
		
		'WhatAboutAILearning': 'А что с проверкой ДЗ с помощью ИИ?',
		'WhatAboutAILearning.Awnser': 'Пожалуй, не сейчас. На эту технологию уйдёт колоссальное кол-во времени. Основная проблема - неподдерживаемые файлы. Из-за них эффективность функции кратно падает, бонусом, ученики и учителя в нек-ых случаях могут прикреплять не задания, а например, мемчики. Ученики могут написать что не поняли задание в поле ответа, при этом, не прикрепив файлы. Оценки в таких случаях не поставишь, но как понять что ответ ученика не подойдёт для постановки оценки? Ответ: Прогнать контекст учительского задания и работу ченика через Descision модель (типа: оцени от 0 до 1, проходит ли работа ученика и задание учителя "такие-то" фильтры). Но такую нейросеть можно либо использовать по API тратя немалое кол-во средств, либо разработать свою ЧТОБЫ ПРОСТО ОТСЕЯТЬ МУСОР (это съест около месяца просто обучая её). Далее я должен буду загрузить два файла в какую нибудь GPT-Luna и дать ей возможность немного подумать, заставив оценить работу от 1 до 10 описав качество выпоненной работы а так-же с возможностью отклонения этой самой работы. Затем этот ответ я должен буду снова затолкать в другую Descision модель дабы она по описанию выбрала заранее прописанные варианты конечных оценок. Как вы думаете, сколько времени на это уйдёт?',
		
		'IFrameHTML': 'Почему в preview может отображаться HTML-страница?',
		'IFrameHTML.Awnser': 'Все preview (кроме локальных изображений) грузяться в формате html. Но не волнуйтесь, я использую IFrame с изолированным контекстом так что никакой скрипт не сможет выбраться за пределы песочницы.',
		
		'LocalServerREQ': 'Что нужно для запуска локального сервера?',
		'LocalServerREQ.Awnser': 'Для запуска локального сервера потребуется минимум: 1.5гб ОЗУ и 2 ядра. Для быстрой работы сервера рекомендую от 3гб и 4 ядер. А так-же ~3гб свобоного места, MongoDB и Docker Compose',
		
		'WhyDoesReviewAILagging': 'Почему генерация отзывов может не отвечать?',
		'WhyDoesReviewAILagging.Awnser': 'Потому что некоторая контора блокирует арендованные мною сервера за рубежом через которые я прокидывал прокси для OpenAI. Недавно я перешёл на прокидывание трафика через личный DNS и пока это работает лучше чем я ожидал',
		
		'WhatIsThisBehaivor': 'Что за "Watching This Behavior"?',
		'WhatIsThisBehaivor.Awnser': `Какой-то гений понял что может использовать API для личных целей а не для генерации отзывов.
		В итоге расход токенов за один день перевалил за 200млн. В спешке, я поставил защиту которая проверяла "нек-ые" параметры и забыл дописать один символ. В итоге все, кто сидел на https получали тот текст, а HTTP пропускало. Приношу свои извинения, я идиот`,
		
		'WhatIsThatSyncIcon': "Что за иконка синхронизации?",
		'WhatIsThatSyncIcon.Awnser': 'Она позволяет переность сохранённых "Доверенных учеников", данные об общем и индивидуальных промптах. При нажатии на иконку вы отправляете эти настройки на сервер, перезаписывая их'
	},
	"ru-RU": "ru"
}



const lang = navigator.language;
const LoadLanguage =
    TranslateAssistant.isLangIncluded(DICT, lang) ? lang : 'en';
	
TranslateAssistant.init(LoadLanguage, DICT);