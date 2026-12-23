let HomeworkDialog = null;
let Marks = [];
let PreviewFrames = [];


let lastData = {
	InjectedPanel: null,
	Win: null,
	M3: null,
	LastHovered: null
}

let PAGE_SIZE = 30;
let HWLimit = PAGE_SIZE; // сколько карточек сейчас разрешено показывать
let HWEntries = [];
let HWSort = "oldest";
let ActiveReview = {}

const maxCommentLen = 1000; // максимальный рамзер комментария

function CreateBackgroundOverlay() {
	let divOverlay = document.createElement('div');
	divOverlay.className = 'backgroundOverlay';
	document.body.prepend(divOverlay);
	return divOverlay;
}

function FormatHomeworkFilterDate(rawDate) {
	if (!rawDate) return null;
	const date = new Date(rawDate);
	if (Number.isNaN(date.getTime())) {
		return String(rawDate).trim() || null;
	}
	return toNormalDateS(rawDate);
}

function ClearHomeworkFilterDebounce() {
	if (lastData.studentNameFilterTimer) {
		clearTimeout(lastData.studentNameFilterTimer);
		lastData.studentNameFilterTimer = null;
	}
}

function SyncHomeworkFilterInputs(force = false) {
	const syncInput = (input, filterKey) => {
		if (!input) return;
		if (!force && document.activeElement === input) return;
		const nextValue = CurrentFilters.HWWin[filterKey]?.value ?? "";
		if (input.value !== nextValue) {
			input.value = nextValue;
		}
	};

	syncInput(lastData.groupController?.anchor, HomeworkFilterTypes.Group.key);
	syncInput(lastData.specController?.anchor, HomeworkFilterTypes.NameSpec.key);
	syncInput(lastData.teachDateController?.anchor, HomeworkFilterTypes.GivenDate.key);
	syncInput(lastData.studentNameFilter, HomeworkFilterTypes.StudentCreds.key);
}

function UpdateHomeworkFilterButtonState() {
	if (!lastData.filterBtn) return;
	const hasActiveFilters = HomeworkFiltering.HasActiveFilters(CurrentFilters.HWWin);
	lastData.filterBtn.classList.toggle('active', hasActiveFilters);
}

function ResetHomeworkFilters() {
	ClearHomeworkFilterDebounce();
	HomeworkFiltering.ClearFilter(CurrentFilters.HWWin);
	lastData.groupController?.close();
	lastData.specController?.close();
	lastData.teachDateController?.close();
	SyncHomeworkFilterInputs(true);
	UpdateHomeworkFilterButtonState();
}

function DestroyHomeworkFilterControllers() {
	ClearHomeworkFilterDebounce();
	lastData.groupController?.destroy();
	lastData.specController?.destroy();
	lastData.teachDateController?.destroy();
	lastData.groupController = null;
	lastData.specController = null;
	lastData.teachDateController = null;
	lastData.studentNameFilter = null;
}

function UpdateHomeworkFilterOptions(list) {
	if (!lastData.Win) return;
	const sourceList = Array.isArray(list) ? list : [];

	const getListWithoutFilter = (excludedKey) => {
		const partialFilters = {};
		for (const [key, filter] of Object.entries(CurrentFilters.HWWin)) {
			if (key !== excludedKey) {
				partialFilters[key] = filter;
			}
		}
		return HomeworkFiltering.ProcessThroughFilters(sourceList, partialFilters);
	};

	const collectUniqueSorted = (items, field) => {
		const values = new Set();
		for (const hw of items) {
			const raw = hw?.[field];
			if (raw === null || raw === undefined) continue;
			const str = String(raw);
			if (str.trim() === "") continue;
			values.add(str);
		}
		return Array.from(values).sort((a, b) => a.localeCompare(b, 'ru'));
	};

	const groups = collectUniqueSorted(
		getListWithoutFilter(HomeworkFilterTypes.Group.key),
		HomeworkFilterTypes.Group.field
	);
	lastData.groupController?.setOptions(groups.map(text => ({ text, type: "option" })));

	const specs = collectUniqueSorted(
		getListWithoutFilter(HomeworkFilterTypes.NameSpec.key),
		HomeworkFilterTypes.NameSpec.field
	);
	lastData.specController?.setOptions(specs.map(text => ({ text, type: "option" })));

	const teachDates = [];
	const seenDates = new Set();
	for (const hw of getListWithoutFilter(HomeworkFilterTypes.GivenDate.key)) {
		const formatted = FormatHomeworkFilterDate(hw?.[HomeworkFilterTypes.GivenDate.field]);
		if (!formatted || seenDates.has(formatted)) continue;
		seenDates.add(formatted);
		teachDates.push(formatted);
	}
	lastData.teachDateController?.setOptions(teachDates.map(text => ({ text, type: "option" })));

	SyncHomeworkFilterInputs();
}

async function ApplyHomeworkFilters() {
	if (!lastData.Win) return;
	HWLimit = PAGE_SIZE;
	lastData.scrollTargetCard = null;
	UpdateHomeworkFilterOptions(HWEntries.map(e => e.hw));
	UpdateHomeworkFilterButtonState();
	await RefreshHomeworkView();
}

function BindHomeworkDropdownFilter(controller, filterType) {
	if (!controller || !filterType) return;

	const foreverText = String(controller.rules?.TextForeverDisplay ?? "").trim();

	controller.setOnChoice(async (choice) => {
		const rawValue = choice?.value ?? choice?.text ?? "";
		const trimmedValue = String(rawValue).trim();
		const hasActive = Object.prototype.hasOwnProperty.call(CurrentFilters.HWWin, filterType.key);

		if (!trimmedValue || (foreverText && trimmedValue === foreverText)) {
			controller.anchor.value = "";
			if (!hasActive) return;
			HomeworkFiltering.RemoveFilter(CurrentFilters.HWWin, filterType);
		} else {
			const nextValue = String(rawValue);
			if (hasActive && CurrentFilters.HWWin[filterType.key]?.value === nextValue) return;
			HomeworkFiltering.SetFilter(CurrentFilters.HWWin, filterType, nextValue);
		}

		await ApplyHomeworkFilters();
	});

	controller.anchor.onEvent('input', async (e) => {
		if (!e.isTrusted) return;
		if (controller.anchor.value.trim() !== "") return;
		if (!Object.prototype.hasOwnProperty.call(CurrentFilters.HWWin, filterType.key)) return;

		HomeworkFiltering.RemoveFilter(CurrentFilters.HWWin, filterType);
		await ApplyHomeworkFilters();
	});

	controller.anchor.onEvent('blur', () => {
		const storedValue = CurrentFilters.HWWin[filterType.key]?.value ?? "";
		if (controller.anchor.value !== storedValue) {
			controller.anchor.value = storedValue;
		}
	});
}

function ResetCustomHomeworkWindow() {
	if (typeof window.RapidMarkRunner?.cancelAndClose === "function") {
		window.RapidMarkRunner.cancelAndClose();
	}
	if (typeof window.CleanupRapidMark === "function") {
		window.CleanupRapidMark();
	}

	PreviewFrames = [];
	if (typeof ClearIFrameHotkeyBridges === "function") ClearIFrameHotkeyBridges();

	ResetHomeworkFilters();
	DestroyHomeworkFilterControllers();

	if (typeof lastData.Win === "object" && lastData.Win !== null) {
		lastData.Win.destroy();
		lastData.Win = null;
	}
	document.head.parentElement.classList.remove("no-scrollbar");

	HWEntries = [];
	let fastEnterBtn = lastData.FastEnter;
	lastData = {};
	if (fastEnterBtn) {lastData.FastEnter = fastEnterBtn;}
	ActiveReview = {};
	if (lastData.overlay) {
		lastData.overlay.destroy();
		lastData.overlay = undefined;
	}
}

function Homework_DOMChange() {
	SpawnFastEnterButton();
	let newDialog = find('.md-dialog-container.ng-scope > div.home_work_modal');
	if (newDialog === null) {
		if (HomeworkDialog !== null) {
			HomeworkDialog = null;
			ResetCustomHomeworkWindow();
		}
		
		return;
	}
	if (HomeworkDialog != null) return
	
	PreviewFrames = [];
	if (typeof ClearIFrameHotkeyBridges === "function") ClearIFrameHotkeyBridges();
	HomeworkDialog = newDialog;
	InjectIntoHomeworkDialog();
}

function SpawnFastEnterButton() {
	if (lastData.FastEnter && lastData.FastEnter.isConnected) return;
	
	let placement = find('div.groups.homeWorks .internal-wrap-global button.md-button');
	if (!placement) return;
	let btn = document.createElement('button');
	btn.className = "waves-effect waves-light btn md-button md-ink-ripple customFastEnterButton";
	btn.innerHTML = `
		<span class="ng-binding ng-scope">Перейти к проверке ДЗ</span>
	`
	placement.after(btn);
	lastData.FastEnter = btn;
	
	btn.onclick = () => {
		if (lastData.Win) return;
		if (!lastData.overlay) {
			lastData.overlay = CreateBackgroundOverlay();
			lastData.overlay.onclick = (e) => {
				e.srcElement.remove();
				lastData.overlay = undefined;
				ResetCustomHomeworkWindow();
			}
		}
		OpenCustomHomeworkWindow();
		lastData.Win.classList.add('NoBackButton');
	}
}


function InjectIntoHomeworkDialog() {
	let topPanel = HomeworkDialog.find('md-dialog.hw-md');
	lastData.InjectedPanel = HomeworkDialog;
	 
	let transitionToNewHomework = document.createElement('button');
	transitionToNewHomework.className = 'homeworkModal customBtn mini';
	transitionToNewHomework.textContent = 'В новый раздел';
	topPanel.prepend(transitionToNewHomework);
	
	transitionToNewHomework.onclick = () => {
		HomeworkDialog.style='display: none';
		OpenCustomHomeworkWindow();
	}
	
	if (CurrentSettings.dbgAutoOpenCustomHW) {
		transitionToNewHomework.click();
	}
}


function OpenCustomHomeworkWindow() {
	let Win = document.createElement('div');
	Win.className = "CustomHWDiv absoluteCenter";
	let code = `
		<div class="WindowHelper">${CustomHwWindowHelper}</div>
		<div class="topPanel">
			<div class="topLine">
				<img id="back" src="${getIcon('/icons/arrow_left.svg')}">
				<h4 class="ng-binding">Задания на проверку</h4>
				<div class="previewProgress">
					<span id="taskPreview"></span>
					<span id="hwPreview" class="diagMask"></span>
				</div>
				<select id="reviewTypes" disabled style="display: none"> Секунду... </select>
				
				<div class="backGuestures">		
					<img id="helpMe" src="${getIcon('/icons/help.svg')}" title="Рекомандации по работе">
					<img id="function" src="${getIcon('/icons/function.svg')}" title="Rapid Mark">
					<img id="filter" src="${getIcon('/icons/filter.svg')}" title="Фильтр">
					<img id="fullscreen" src="${getIcon('/icons/fullscreen.svg')}" title="Переключить полноэкранный режим">
					<img id="close" src="${getIcon('/icons/cancel.svg')}" title="Закрыть">
				</div>
			</div>
			
			<div class="topLine filters">
				<div class="line">
					<div class="dropdown-wrap" id="groupSelector">
						<input placeholder="Все группы" autocomplete="off">
					</div>
					
					<div class="dropdown-wrap" id="specSelector">
						<input placeholder="Все предметы" autocomplete="off">
					</div>
					
					<div class="dropdown-wrap" id="teachDateSelector">
						<input placeholder="Дата выдачи" autocomplete="off">
					</div>
					
					<input id="searchName" placeholder="ФИО Ученика" autocomplete="off">
					
					<select id="dateSelector">
						<option value="oldest" selected>Сначала старые</option>
						<option value="newest">Сначала новые</option>
					</select>
				</div>
			</div>
			
		</div>
		
		<div class="content"></div>
		<div class="moreActions">
			<div class="showMore" expandable>
				<button class="showMoreBtn show30" show=30> Показать ещё 30 </button>
				<button class="showMoreBtn showAll" show=all> Показать все </button>
				<span divider expandable></span>
			</div>
			<span class="bottomOverlay"></span>
			<button class="SendAllMarked" expandable len=0> Отправить все оценки </button>
			
			<img src="${getIcon('/icons/more.svg')}" more-icon>
		</div>
		
		<m3loader></m3loader>
	`;
	
	Win.innerHTML = code
	document.body.appendChild(Win);
	lastData.Win = Win;
	lastData.scrollTargetCard = null;

	const content = Win.find('div.content');
	const stopCardScroll = () => {
		cancelScrolling(content);
		lastData.scrollTargetCard = null;
	};
	content.addEventListener('wheel', stopCardScroll, { passive: true });
	content.addEventListener('touchstart', stopCardScroll, { passive: true });
	content.addEventListener('mousedown', (e) => {
		if (e.target === content) stopCardScroll();
	});
	
	let closeBtn = Win.find('div.topPanel div img#close')
	closeBtn.onclick = () => {
		if (lastData.InjectedPanel) {
			lastData.InjectedPanel.style.display='';
			let targetCloseBtn = lastData.InjectedPanel.find('.hw-md__close');
			ResetHomeworkFilters();
			DestroyHomeworkFilterControllers();
			Win.destroy();
			lastData.Win = null;
			if (targetCloseBtn) targetCloseBtn.click();
		} else {
			if (lastData.overlay) { lastData.overlay.remove(); }
			ResetCustomHomeworkWindow();
		}
	}
	
	let fullscreenBtn = Win.find('div.topPanel div img#fullscreen')
	fullscreenBtn.onclick = () => {
		if (Win.classList.contains("fullscreen")) {
			Win.classList.remove("fullscreen");
			document.head.parentElement.classList.remove("no-scrollbar");
			fullscreenBtn.src = getIcon("/icons/fullscreen.svg");
			return fullscreenBtn.src;
		} else {
			Win.classList.add("fullscreen");
			document.head.parentElement.classList.add("no-scrollbar");
			fullscreenBtn.src = getIcon("/icons/fullscreen_close.svg");
			return fullscreenBtn.src; 
		}
	}
	lastData.fullscreenBtn = fullscreenBtn;
	
	let helpMeButton = Win.find('div.topPanel div img#helpMe')
	helpMeButton.onclick = () => {
		if (Win.classList.contains("tellMeAboutThis")) {
			Win.classList.remove("tellMeAboutThis");
		} else {
			Win.classList.add("tellMeAboutThis");
		}
	}
	let rapidMark = Win.find('div.topPanel div img#function')
	rapidMark.onclick = () => {
		OpenRapidMark(Win);
	}
	if (CurrentSettings.dbgAutoOpenRapid) {
		rapidMark.click();
	}
	
	let helpMeReturnButton = Win.find('div.WindowHelper button.HelperGoBack')
	helpMeReturnButton.onclick = () => {
		Win.classList.remove("tellMeAboutThis");
	}
	
	let SendAllMarked = Win.find('div.moreActions button.SendAllMarked');
	lastData.SendAllMarked = SendAllMarked;
	SendAllMarked.onclick = () => {
		SendAllMarked.disabled = true;
		let MarkedAndNotSent = Win.findAll('div.content div.hwBlock[havemark="true"]:not(.DenialActive):not(.busy)');
		MarkedAndNotSent.forEach(hwMarked => {
			let mark = GetMark(hwMarked);
			let targetButton = hwMarked.find('div.Tools button.HWSend');
			
			if (!targetButton || !mark) {
				return
			}
			targetButton.click();
			hwMarked.classList.add('busy');
		});
		UpdateSendAllMarkedButton();
		SendAllMarked.disabled = false;
		lastData.M3.setUnreachable(false);
	}
	
	let filterBtn = Win.find('div.topPanel div img#filter');
	let filterDiv = Win.find('div.topPanel div.topLine.filters');
	lastData.filterBtn = filterBtn;
	let filterVisible = false;
	filterBtn.onclick = () => {
		if (filterVisible) {
			filterDiv.classList.remove('visible');
			filterBtn.classList.remove('open');
		} else {
			filterDiv.classList.add('visible');
			filterBtn.classList.add('open');			
		}
		filterVisible = !filterVisible;
	}
	
	let backBtn = Win.find('div.topPanel img#back')
	backBtn.onclick = () => {
		if (lastData.InjectedPanel) {
			lastData.InjectedPanel.style.display='';
			ResetHomeworkFilters();
			DestroyHomeworkFilterControllers();
			Win.destroy();
			lastData.Win = null;
			document.head.parentElement.classList.remove("no-scrollbar");
		} else {
			ResetCustomHomeworkWindow();
		}
	}
	
	let reviewTypes = Win.find('div.topPanel select#reviewTypes');
	reviewTypes.onchange = async () => {
		await SwitchReviewType(reviewTypes.value);
	}
	
	let groupRoot = Win.find('div.topLine.filters #groupSelector input');
	let specRoot = Win.find('div.topLine.filters #specSelector input');
	let teachDateRoot = Win.find('div.topLine.filters #teachDateSelector input');
	let studentNameFilter = Win.find('div.topLine.filters input#searchName');

	let groupController = AnchorDropdownController.register(groupRoot, {
		YDirectionDownOnly: true,
		TextForeverDisplay: "Все группы",
		CleanDOM: true
	});
	let specController = AnchorDropdownController.register(specRoot, {
		YDirectionDownOnly: true,
		TextForeverDisplay: "Все предметы",
		CleanDOM: true
	});
	let teachDateController = AnchorDropdownController.register(teachDateRoot, {
		YDirectionDownOnly: true,
		TextForeverDisplay: "Все даты выдачи",
		CleanDOM: true
	});
	lastData.groupController = groupController;
	lastData.specController = specController;
	lastData.teachDateController = teachDateController;
	lastData.studentNameFilter = studentNameFilter;

	BindHomeworkDropdownFilter(groupController, HomeworkFilterTypes.Group);
	BindHomeworkDropdownFilter(specController, HomeworkFilterTypes.NameSpec);
	BindHomeworkDropdownFilter(teachDateController, HomeworkFilterTypes.GivenDate);

	studentNameFilter.onEvent('input', () => {
		ClearHomeworkFilterDebounce();
		lastData.studentNameFilterTimer = setTimeout(async () => {
			lastData.studentNameFilterTimer = null;
			if (!lastData.Win || lastData.studentNameFilter !== studentNameFilter) return;

			const trimmedValue = studentNameFilter.value.trim();
			const hasActive = Object.prototype.hasOwnProperty.call(
				CurrentFilters.HWWin,
				HomeworkFilterTypes.StudentCreds.key
			);
			const prevValue = hasActive ? CurrentFilters.HWWin[HomeworkFilterTypes.StudentCreds.key]?.value : "";

			if (!trimmedValue) {
				if (!hasActive) return;
				HomeworkFiltering.RemoveFilter(CurrentFilters.HWWin, HomeworkFilterTypes.StudentCreds);
			} else {
				if (prevValue === trimmedValue) return;
				HomeworkFiltering.SetFilter(CurrentFilters.HWWin, HomeworkFilterTypes.StudentCreds, trimmedValue);
			}

			await ApplyHomeworkFilters();
		}, 200);
	});

	ResetHomeworkFilters();
	UpdateHomeworkFilterOptions([]);
	
	let dateSelector = Win.find('div.topLine.filters select#dateSelector');
	dateSelector.onchange = async () => {
		if (HWSort === dateSelector.value) return;
		HWSort = dateSelector.value;

		if (!ActiveReview.data || !ActiveReview.type) return;
		ClearHomeworkView();
		await LoadHomeworkList(ActiveReview.data[ActiveReview.type]);
	};
	
	Win.findAll('div.showMore button.showMoreBtn').forEach(btn => {
		btn.onclick = async () => {
			const amount = btn.getAttribute('show');
			if (amount === 'all') {
				HWLimit = Infinity;
			} else {
				HWLimit += parseInt(amount, 10) || PAGE_SIZE;
			}
			await RefreshHomeworkView();
		};
	});
	
	let m3 = new MaterialLoader(Win.find('m3loader'), {doSetSize: false, fill: "#22aa90"});
	lastData.M3 = m3;
	
	
	
	Marks = [];
	HWEntries = [];
	HWLimit = PAGE_SIZE;
	Parse("https://omni.top-academy.ru/auth/get-marks-selects", "POST", null).then(markRes => {
		if (lastData.Win !== Win) return;
		Marks = markRes;
		Parse("https://omni.top-academy.ru/homework/get-new-homeworks", "POST", null).then(async res => {
			if (lastData.Win !== Win) return;
			if (ReviewIsEmpty(res)) {
				NothingToCheck(Win);
				return
			}
			ActiveReview.data = res;
			LoadReviewTypes(res, reviewTypes);
			ActiveReview.type = GetStartReviewType(res);
			
			await LoadHomeworkList(res[ActiveReview.type]);
		})
	})
}



function NothingToCheck(Win) {
	Win.find("div.content").innerHTML = `
		<span class="nothingToShow"> Работ нет, нечего показывать </span>
	`
	lastData.M3?.setUnreachable(true);
	const showMore = Win.find('div.showMore');
	if (showMore) showMore.style.display = 'none';
}

function ReviewIsEmpty(res) {
	function IsEmptyList(list) {
		return list === null || list === undefined || list.length === 0;
	}

	return IsEmptyList(res.homework)
        && IsEmptyList(res.lab_work)
        && IsEmptyList(res.requests);
}

function GetStartReviewType(res) {
	if (res.homework !== null && res.homework !== undefined && res.homework.length > 0) {
		return "homework";
	}
	if (res.lab_work !== null && res.lab_work !== undefined && res.lab_work.length > 0) {
		return "lab_work";
	}
	if (res.requests !== null && res.requests !== undefined && res.requests.length > 0) {
		return "requests";
	}
	return null;
}

async function SwitchReviewType(type) {
	if (!ActiveReview.data || type === ActiveReview.type) return;
	ActiveReview.type = type;

	ResetHomeworkFilters();
	ClearHomeworkView();
	await LoadHomeworkList(ActiveReview.data[type]);
}

function ClearHomeworkView() {
	HWLimit = PAGE_SIZE;
	PreviewFrames = [];
	if (typeof ClearIFrameHotkeyBridges === "function") ClearIFrameHotkeyBridges();
	HWEntries.forEach(e => e.card?.block.remove());
	HWEntries = [];
	lastData.scrollTargetCard = null;
}

function LoadReviewTypes(res, reviewSelector) {
	reviewSelector.style.display = "";
	reviewSelector.disabled = false;
	
	let reviews = ``;
	if (res.homework !== null && res.homework !== undefined && res.homework.length > 0) {
		reviews += `
			<option value="homework"> Домашка (${res.homework.length}) </option>
		`
	}
	if (res.lab_work !== null && res.lab_work !== undefined && res.lab_work.length > 0) {
		reviews += `
			<option value="lab_work"> Лабараторные работы (${res.lab_work.length}) </option>
		`
	}
	if (res.requests !== null && res.requests !== undefined && res.requests.length > 0) {
		reviews += `
			<option value="requests"> Пересдача (${res.requests.length}) </option>
		`
	}
	reviewSelector.innerHTML = reviews
}

function GenMarks() {
	var data = {code: ""}
	for (let i = 0; i < Marks.length; i++) {
		const isHighest = i === Marks.length - 1;
		data.code += `
			<span mark=${i+1} style="animation-delay: ${(i+1)/25}s" ${isHighest ? "highest" : ''}> ${i+1} </span>
		`
	}
	
	return data;
}

const PreviewContent = `
	<span class="loaderStatus"> <span text></span> <span class="material-icons icon">report_problem</span></span>
	<img id="IMAGEContent" alt="Image content" style="display: none">
	<video id="VIDEOContent" alt="Video content" style="display: none"></video>
	<iframe class="HTMLContent" sandbox="allow-scripts"></iframe>
`

const TrashCan = 'img/home-work/trash.svg';
const CloseIco = '/img/home-work/close.png';


async function LoadHomeworkList(list) {
	if (!lastData.Win) return;
	const ordered = HWSort === "oldest" ? [...list].reverse() : list;
	HWEntries = ordered.map(hw => ({ hw, card: null }));
	UpdateHomeworkFilterOptions(ordered);
	if (typeof window.RefreshRapidMarkPreview === "function") {
		window.RefreshRapidMarkPreview();
	}
	
	
	await RefreshHomeworkView();
	lastData.M3?.setUnreachable(true);
}

async function RefreshHomeworkView() {
	if (!lastData.Win) return;
	UpdateHomeworkFilterButtonState();
	const contentList = lastData.Win.find('div.content');
	const created = [];
	let shown = 0;


	lastData.M3?.setUnreachable(false);
	for (let i = 0; i < HWEntries.length; i++) {
		const entry = HWEntries[i];
		let filterBypassed = HomeworkFiltering.Matches(entry.hw, CurrentFilters.HWWin);
		if (!filterBypassed) {
			if (entry.card?.block) {
				entry.card.block.style.display = 'none';
			}
			continue;
		} else {
			if (entry.card?.block) {
				entry.card.block.style.display = '';
			}
		}

		
		const show = shown < HWLimit;
		if (show) shown++;

		if (!entry.card) {
			if (!show) continue;
			entry.card = await CreateHomeworkCard(entry.hw);
			if (!lastData.Win) return;

			const next = HWEntries.slice(i + 1).find(e => e.card);
			contentList.insertBefore(entry.card.block, next ? next.card.block : null);
			created.push(entry.card);
		}
		entry.card.block.style.display = show ? '' : 'none';
	}
	lastData.M3?.setUnreachable(true);

	const showMore = lastData.Win.find('div.showMore');
	if (showMore) showMore.style.display = HWEntries.length > shown ? '' : 'none';

	if (created.length) RunHomeworkPreview(created, lastData.Win);
}

async function LoadNextCards(count) {
	if (!lastData.Win) return;

	let batch = PendingHW.splice(0, count);
	if (batch.length === 0) return;

	let PreviewList = await Promise.all(batch.map(hw => CreateHomeworkCard(hw)));
	RunHomeworkPreview(PreviewList, lastData.Win);
}


function GetVisibleHwCards() {
	if (!lastData.Win) return [];
	return Array.from(lastData.Win.findAll('div.content div.hwBlock'))
		.filter(card => !card.classList.contains('closed') && card.style.display !== 'none');
}

function GetVisibleHwCardsWithOffset(content) {
	const result = [];
	let collapsingOffset = 0;

	for (const card of content.findAll('div.hwBlock')) {
		if (card.style.display === 'none') continue;
		if (card.classList.contains('closed')) {
			const rect = card.getBoundingClientRect();
			const cs = getComputedStyle(card);
			const marginTop = parseFloat(cs.marginTop) || 0;
			const marginBottom = parseFloat(cs.marginBottom) || 0;
			collapsingOffset += Math.max(0, rect.height + marginTop + marginBottom);
			continue;
		}
		result.push({ card, collapsingOffset });
	}

	return result;
}

function GetHwCardByIndex(index) {
	const cardList = GetVisibleHwCards();
	if (index < 0 || index >= cardList.length) return null;
	return cardList[index];
}

function ScrollToHwCard(step) {
	if (!lastData.Win || !step) return;
	const content = lastData.Win.find('div.content');
	if (!content) return;

	const entries = GetVisibleHwCardsWithOffset(content);
	if (entries.length === 0) return;

	const contentRect = content.getBoundingClientRect();
	const paddingTop = parseFloat(getComputedStyle(content).paddingTop) || 0;
	const viewportTop = contentRect.top + content.clientTop + paddingTop;

	let targetIndex;
	if (isScrolling(content) && lastData.scrollTargetCard) {
		const activeIndex = entries.findIndex(e => e.card === lastData.scrollTargetCard);
		if (activeIndex !== -1) {
			targetIndex = activeIndex + step;
		}
	}

	if (targetIndex === undefined) {
		lastData.scrollTargetCard = null;
		const settledTop = (e) => e.card.getBoundingClientRect().top - e.collapsingOffset;
		if (step > 0) {
			targetIndex = entries.findIndex(e => settledTop(e) > viewportTop + 8);
		} else {
			targetIndex = entries.findLastIndex(e => settledTop(e) < viewportTop - 8);
		}
	}

	const targetEntry = entries[targetIndex];
	if (!targetEntry) return;

	const targetTop = targetEntry.card.getBoundingClientRect().top - targetEntry.collapsingOffset;
	const targetY = Math.max(
		0,
		content.scrollTop + (targetTop - viewportTop)
	);

	doScrolling(targetY, 300, content);
	lastData.scrollTargetCard = isScrolling(content) ? targetEntry.card : null;
}

function ScrollToNextHwCard() {
	if (CurrentSettings.HotKey_HW_CardMovement && !IsRapidMarkActive()) {
		ScrollToHwCard(1);
	}
}

function ScrollToPreviousHwCard() {
	if (CurrentSettings.HotKey_HW_CardMovement && !IsRapidMarkActive()) {
		ScrollToHwCard(-1);
	}
}

function HwFastMarkStart() {
	if (IsRapidMarkActive()) return;
	const lastHover = lastData.LastHovered;
	if (!lastHover || (lastHover && lastHover.classList.contains('DenialActive')) || (lastHover && lastHover.classList.contains('busy'))) {
		log("Nothing To Hover!");
		return
	}
	let TopMark = GetHighestMark(lastData.LastHovered);
	if (!TopMark) {log('Highest Mark Not Found!'); return}
	lastData.MarkAutoSendingRequest = TopMark;
	
	TopMark.classList.add('AutoSendingRequest');
	let timeout = setTimeout(() => {
		TopMark.classList.remove('AutoSendingRequest');
		lastData.MarkAutoSendingRequestTimeout = null;
		lastData.MarkAutoSendingRequest = null;
		if (!TopMark || IsRapidMarkActive()) return;
		TopMark.click();
	}, 1000);
	lastData.MarkAutoSendingRequestTimeout = timeout;
	
}
function HwFastMarkStop() {
	if (lastData.MarkAutoSendingRequestTimeout) {
		clearTimeout(lastData.MarkAutoSendingRequestTimeout);
		lastData.MarkAutoSendingRequestTimeout = null;
	}
	if (lastData.MarkAutoSendingRequest) {
		lastData.MarkAutoSendingRequest.classList.remove('AutoSendingRequest');
		lastData.MarkAutoSendingRequest = null;
	}
}

function GetHighestMark(SearchDiv) {
	return SearchDiv.find('div.info div.SetMark div.list span[highest]');
}



function GetTrustedStudBadge() {
	return `
			<span class=badge title="Для этого ученика установлена метка надёжности" trustbadge>
				<img badgeicon src="${getIcon('/icons/handshake.svg')}">
				<span>Надёжный ученик</span>
			</span>
			`
}
async function GenerateBadgeList(hw, StudentID, isDev=false) {
	let badges = ``;
	
	if (StudentID !== null && await TrustedStudentManager.isTrusted(StudentID)) {
		badges += GetTrustedStudBadge();
	}
	if (isDev) {
		badges += `
			<span class=badge title="Разработчик расширения" devBadge>
				<img badgeicon src="${getIcon('/icons/code.svg')}">
				<span>Разработчик</span>
			</span>
			`
	}
	
	let customUserData = findUserWithData(hw.fio_stud)
	if (customUserData && customUserData.birthday && customUserData.birthday.includes(currentDateForBirths)) {
		badges += `
			<span class=badge title="Студент отмечает день рождения" birthdayBadge>
				<img badgeicon src="${getIcon('/icons/birthday.png')}">
				<span>День рождения</span>
			</span>
			`
	}

	return {code: `<div class='BadgeList'>`+badges+"</div>", count: badges.length};
}

function escapeHtml(str) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return String(str).replace(/[&<>"']/g, (m) => map[m]);
}

async function CreateHomeworkCard(hw, overwriteCard=null) {
		let ApplyOrDeny = (ActiveReview.type === "requests") && hw.bad_dz === "0";
		
		let unableToDownload = hw.download_url_stud === null;
		let AbleToDownloadFirstFile = (hw.st_filename !== null) && (hw.download_url_stud !== hw.st_filename);
		
		let isDev = hashAllSync(hw.fio_stud, hw.id_stud) === DeveloperHash;
		let marksData = GenMarks();
		let StudentID = GetStudentID(lastCityId, hw.id_stud, hw.fio_stud);
		let badges = await GenerateBadgeList(hw, StudentID, isDev);
		
		let block = `
				<json technical style="display: none" title="This block was especially created for another enthusiasts">${escapeHtml(JSON.stringify(hw))}</json>
				
				
				<div class="hwPreview teacherPreview">
					${PreviewContent}
				</div>
				
				<div class="info">
					<span class="fioStud"> ${escapeHtml(hw.fio_stud)}</span>
					<span class="group"> (${escapeHtml(hw.group)}) </span>
					${badges.code} 
					<span class="theme"> <b 500>Тема:</b> ${escapeHtml(hw.theme)} </span>
					
					<div class="HwActions">
						<div>
							<span class="FileTeach b500" ico url="${hw.file_teach}">Задание <span id="FileExt"></span></span>
							<span class="Given" second> <b 500> Дата выдачи: </b> ${escapeHtml(toNormalDateS(hw.teach_date))} </span>
						</div>
						<div ${unableToDownload ? `title="Ученик не приложил файлы"` : ''}>
							<span class="FileStud b500" ico url="${hw.download_url_stud}" ${unableToDownload ? `disabled` : ""}>Работа студента <span id="FileExt"></span></span>
							<span second> <b class="500"> Дата загрузки: </b> ${escapeHtml(toNormalDateS(hw.stud_date))} </span>
						</div>
						${
							AbleToDownloadFirstFile ? `
								<div>
									<span class="FileStud b500 FileRestored" ico url="${hw.st_filename}"
									title="Эта работа может сохраниться даже после того как ученик пересдал работу"
									> Первоначальная работа студента </span>
								</div>
							` : ''
							
						}
						
						<div class="StudentResponse ${hw.answer_text ? "visible" : ""}">
							${hw.answer_text ? escapeHtml(hw.answer_text) : ""}
						</div>
					</div>
					
					<div class="SetMark">
						<h4> Оставить оценку: </h4>
						<div class="list noselect">
							${marksData.code}
						</div>
					</div>
					
					<div class="Comment">
						<h4 class="Supermode" id="tellMeWhyyy"> Добавить комментарий: </h4>
						<span id="commentCharCounter">0/${maxCommentLen}</span>
						
						<textarea id="cmnt"></textarea>
						
						<div class="fileInput">
							<form method="post" enctype="multipart/form-data">
								<label class="input-file" style="--attach-file-icon-url: url('${getIcon('/icons/attach_file.svg')}')">
									<input type="file" id="fileUploader">		
									<span>Выберите файл</span>
								</label>
							</form>
						
							<span class="fileUploaderReset"> Сбросить </span>
						</div>
					</div>
					
					<div class="Tools">
						${
							ApplyOrDeny ? `
								<button class="HWSend homeworkModal customBtn mini deny"> Отклонить </button>
								
								<img src="${getIcon('/icons/more.svg')}" workoptional>
								<button class="HWSend homeworkModal customBtn mini apply"> Принять </button>`
							
							:`<div class="denialDivide noselect">
									<img src="${TrashCan}" class="Delete" alt="Удалить работу">
									<span class="denialText"> Удалить работу </span>
								</div>
								<img src="${getIcon('/icons/more.svg')}" workoptional>
								<button class="HWSend homeworkModal customBtn mini"> Сохранить </button>`
		
						}
					
						
					</div>
				</div>
				
				<div class="hwPreview studentPreview">				
					${PreviewContent}
				</div>
		`
		
		let Homework = overwriteCard === null ? document.createElement('div') : overwriteCard;
		let bonusClassName = badges.count === 0 ? "noBadges" : "";
		Homework.className = `hwBlock ${bonusClassName}`;
		Homework.setAttribute("id", hw.id);
		Homework.setAttribute("id_domzad", hw.id_domzad);
		Homework.setAttribute("id_stud", hw.id_stud);
		Homework.setAttribute("hw_group", hw.group);
		Homework.setAttribute("hw_creds", hw.fio_stud);
		Homework.setAttribute("stud_uid", StudentID);
		if (ApplyOrDeny) {
			Homework.classList.add("ApplyOrDeny");
		}
		
		Homework.onEvent('mouseenter', () => {
			lastData.LastHovered = Homework;
		})
		Homework.onEvent('mouseleave', () => {
			lastData.LastHovered = null;
		})
		
		Homework.innerHTML = block
		let Preview = Homework.find("div.preview");
		let SendAction = Homework.find("div.Tools button.HWSend");
		let ResetActionImage = Homework.find("div.Tools div.denialDivide img");             // null if ApplyOrDeny=true
		let ResetActionTitle = Homework.find("div.Tools div.denialDivide span.denialText"); // null if ApplyOrDeny=true
		let HomeworkDeny = Homework.find("div.Tools button.HWSend.deny");                   // null if ApplyOrDeny=false
		let HomeworkApply = Homework.find("div.Tools button.HWSend.apply");    				// null if ApplyOrDeny=false
		let textArea = Homework.find("div.Comment textarea#cmnt");
		let fileInput = Homework.find("div.fileInput form input#fileUploader");
		let fileInputTitle = Homework.find("div.fileInput form label.input-file span");
		let ResetFileUploader = Homework.find("div.fileInput span.fileUploaderReset");
		let RestoredFile = Homework.find('div.HwActions span.FileRestored');
		let tellMeWhyyy = Homework.find('div.Comment .Supermode#tellMeWhyyy');
		let commentCharCounter = Homework.find('div.Comment span#commentCharCounter');
		let optionsDropDown = Homework.find('div.Tools img[workoptional]');
		
		
		
		const dd = AnchorDropdownController.register(
		  optionsDropDown,
		  { setAnchorText: true, CleanDOM: true, closeOnCheckbox: true }
		);
		dd.setOptions([
			{ text: "Скрыть работу", type: "option", callbackName: "hideWork" },
			{ 
				text: "Метка надежности",
				type: "checkbox",
				callbackName: "switchReliabilityFlag",
				hint: "Ставьте статус надежности тем ученикам которые действительно всё знают и не подводят. Напротив таких ребят будет соответствующий бейджик. Rapid Mark будет автоматически ставить таким чувачкам наивысшую оценку",
				callBefore: async ({ option }) => {
					option.setVisible(StudentID !== null);					
				    option.checked = await TrustedStudentManager.isTrusted(StudentID);
					UpdateBadgeBlockVisibity(Homework);
				}
			},
		]);
		dd.setOnChoice(async (choice) => {
			const isChecked = choice.checked;
			switch (choice.callbackName) {
				case "switchReliabilityFlag":
					await TrustedStudentManager.setTrusted(StudentID, choice.checked)
					ProcessTrustedBadges(StudentID, choice.checked);
					break;
				case "hideWork":
					await RemoveCard(Homework);
					break;
					
			}
		});
		
		Homework.find('div.HwActions span.FileTeach').onclick = () => {
			lastData.M3.setUnreachable(false);
			downloadFile(hw.file_teach);
			setTimeout(() => {
				lastData.M3.setUnreachable(true);
			}, 500);
		}
		
		Homework.find('div.HwActions span.FileStud').onclick = () => {
			lastData.M3.setUnreachable(false);
			downloadFile(hw.download_url_stud);
			setTimeout(() => {
				lastData.M3.setUnreachable(true);
			}, 500);
		}
		
		if (RestoredFile) {
			RestoredFile.onclick = () => {
				downloadFile(hw.st_filename);
			}
		}
		
		ResetFileUploader.style.display = 'none';
		ResetFileUploader.onclick = () => {
			fileInput.value='';
			fileInputTitle.textContent='Выберите файл';
			ResetFileUploader.style.display = 'none';
			fileInput.parentElement.classList.remove('filled');
		}
		
		fileInput.onchange = async () => {
			const file = event.target.files[0];

			if (!file) {
				fileInputTitle.textContent='Выберите файл';
				ResetFileUploader.style.display = 'none';
				fileInput.parentElement.classList.remove('filled');
				return;
			}
			fileInput.parentElement.classList.add('filled');
			fileInputTitle.textContent=file.name;
			ResetFileUploader.style.display = '';
		}
		
		textArea.oninput = () => {
			if (textArea.value.length > maxCommentLen) {
				textArea.value = textArea.value.substring(0, maxCommentLen);
			}
			commentCharCounter.textContent = `${textArea.value.length}/${maxCommentLen}`
		}
		
		
		let workDenial = false;
		function UpdateTellMeWhyText () {
			tellMeWhyyy.textContent = workDenial ? " Причина отклонения: " : " Добавить комментарий: ";
			tellMeWhyyy.setAttribute("describingDenial", workDenial ? "true" : "")
		}
		
		if (!ApplyOrDeny) {
			ResetActionTitle.parentElement.onclick = () => {
				workDenial = !workDenial;
				UpdateTellMeWhyText();
				
				if (workDenial) {
					Homework.classList.add('DenialActive');
					SendAction.classList.add('denial');
					SendAction.textContent = "Удалить работу";
					ResetActionTitle.textContent = "Отмена";
					ResetActionImage.src = CloseIco;
				} else {
					Homework.classList.remove('DenialActive');
					SendAction.classList.remove('denial');
					SendAction.textContent = "Сохранить";
					ResetActionTitle.textContent = "Удалить работу";
					ResetActionImage.src = TrashCan;
				}
			}
		
			SendAction.onclick = async () => {
				try {
					const mark = GetMark(Homework);
					
					SetCardStatus(Homework, BUSY);
					let uploadId = null;
					if (fileInput && fileInput.files && fileInput.files.length > 0) {
						const res = await UploadFile(hw, fileInput);
						uploadId = res[0].link;
					}
						
					if (workDenial) { // DENY
					
						let result = await SendWorkDenial(hw.id, textArea.value, uploadId);
						console.log(result);
						if (result.ok && (result.data === "true" || result.data === true)) {
							await RemoveCard(Homework);
							Toast.create(result.data, 3500, {});
						} else if (result.ok) {
							Toast.create(result.data, 3500, {});
							await RemoveCard(Homework);
						}
						return;
						
					} else { // SAVE
						if (mark === null || mark === undefined) {
							Toast.create("Вы должны поставить оценку", 3500, {});
							return
						}
					
						let result = await SendWorkApply(hw, mark, textArea.value, uploadId);
						if (result.data?.success !== null) {
							if (result.data?.success) {
								Toast.create(result.data?.success, 4000, {});
							} else if (result.data?.message) {
								Toast.create(result.data?.message, 4000, {});
							}
							
							if (!result.ok && isDev && Number(mark) > 33000) { // more than 2byte int
								Toast.create("Скорее всего оценка применилась, но сервер где то ошибся. Работа будет скрыта, но если она появится снова - поставьте нормальную оценку", 6500, {});
								await RemoveCard(Homework);
							}
						}
						if (result.ok && result.status === 200) {
							await RemoveCard(Homework);
						}
					}
				} catch(e) {
					console.warn(e)
					Toast.create("Произошла ошибка при выполнении действия!", 3500, {});
				} finally {
					SetCardStatus(Homework, FREE);
				}
			}
			
			
		// IF WE ARE WORKING ON DENY/APPLY HOMEWORK
		} else {
			HomeworkDeny.onclick = () => {
				fetcher('https://omni.top-academy.ru/homework/approve-request', 'POST', {
					id: `${hw.id}`,
					type: 0
				}).then(async (res) => {
					await onAppealResult(res, true);
				}).catch(async(err) => {
					console.warn(err);
					await onAppealResult(res, false);
				})
			}
			HomeworkApply.onclick = async () => {
				SetCardStatus(Homework, BUSY)
				fetcher('https://omni.top-academy.ru/homework/approve-request', 'POST', {
					id: `${hw.id}`,
					type: 1
				}).then(res => {
					let appliedWorkPayload = res.data.homework;
					fetcher('https://omni.top-academy.ru/homework/get-new-homeworks', "POST", null).then(async newRes => {
						Toast.create("Успешно!", 3500, {});
						await filterRequestObject(
							Homework,
							newRes.data.requests,
							`${appliedWorkPayload.id_domzadstud}`,
							`${appliedWorkPayload.id_domzad}`,
							`${appliedWorkPayload.id_stud}`
						);
						SetCardStatus(Homework, FREE)
						
					}).catch(err => {
						console.warn(err);
						SetCardStatus(Homework, FREE)
					})
				}).catch(async (err) => {
					await onAppealResult(res, false);
					SetCardStatus(Homework, FREE)
				})
			}
		}
			
		async function onAppealResult(res, isSucsess) {
			if (res.ok) {
				await RemoveCard(Homework);
			}
			if (res.body) {
				Toast.create(res.body.success, 3500, {});
			} else if (!isSucsess) {
				Toast.create("Что-то пошло не так :(", 3500, {});
			}			
		}
			
		
		
		let MarkElements = Homework.findAll("div.SetMark > div.list > span[mark]")
		MarkElements.forEach(mark => {
			mark.onclick = () => {
				let hadMark = mark.classList.contains('active');
				if (hadMark) {
					mark.classList.remove('active');
					Homework.removeAttribute('havemark');
				} else {
					Homework.setAttribute('havemark', true);
					MarkElements.forEach(m => m.classList.remove('active'))
					mark.classList.add('active');
					
					if ( CurrentSettings.HotKey_OneClickSend
							&& !IsRapidMarkActive()
							&& KeyboardController.isShiftPressed
							&& KeyboardController.isKeyPressed("W")
							&& !workDenial
						) {
						SendAction.click()
						
					} else if (Number(mark.getAttribute('mark')) > 10000) {
						Toast.create("Если вы вышли за рамки обычнных оценок, пожалуйста не делайте этого. Я это уже тестировал, учебной части могут надавать по голове. Но скажу заранее - графики действительно меняются.", 3800, {}); 
					}
				}		
				UpdateSendAllMarkedButton();
			}
		})
		
		return {url: hw.download_url_stud, teach_url: hw.file_teach, block: Homework}
	
	// RunHomeworkPreview(PreviewList, lastData.Win);
	// lastData.M3.setUnreachable(true);
}

function UpdateSendAllMarkedButton() {
	let markedCounter = lastData.Win.findAll('div.hwBlock[havemark="true"]');
	lastData.SendAllMarked.setAttribute('len', markedCounter.length);
	lastData.SendAllMarked.textContent = ` Отправить все оценки (${markedCounter.length}) `
}

async function filterRequestObject(TargetCard, requestList, dzId, localDzId, idStud) {
	
	
	console.log(requestList)
	console.log("Searching:", dzId, localDzId, idStud); 
	
	const foundRequest = requestList.find(request => 
		request.id === dzId && 
		request.id_domzad === localDzId && 
		request.id_stud === idStud
	) || null;
	
	const entry = HWEntries.find(e => e.card && e.card.block === TargetCard);
	
	if (!foundRequest || !entry) {
		Toast.create("Не удалось получить новую карточку :(, пожалуйста перезапустите это окошко.", 3500, {});
		return
	};
	
	ReplaceEntryData(entry, foundRequest);
	entry.card.block.remove();
	entry.card = null;
	await RefreshHomeworkView();
}



function ReplaceEntryData(entry, newHw) {
	const list = ActiveReview.data?.[ActiveReview.type];
	const idx = list ? list.indexOf(entry.hw) : -1;
	if (idx !== -1) list[idx] = newHw;
	entry.hw = newHw;
}

async function RemoveCard(Card) {
	const entry = HWEntries.find(e => e.card && e.card.block === Card);
	
	if (entry) {
		if (entry.card) {
			if (entry.card.teach_url) {
				await DBStore.deleteHWID("HWC", entry.card.teach_url);
			}
			if (entry.card.url) {
				await DBStore.deleteHWID("HWC", entry.card.url);
			}
		}
		
		HWEntries = HWEntries.filter(e => e !== entry);

		const list = ActiveReview.data?.[ActiveReview.type];
		if (list) {
			const idx = list.indexOf(entry.hw);
			if (idx !== -1) list.splice(idx, 1);
			UpdateHomeworkFilterOptions(HWSort === "oldest" ? [...list].reverse() : list);
		}
	}

	if (lastData.scrollTargetCard === Card) {
		lastData.scrollTargetCard = null;
	}

	Card.removeAttribute('havemark');
	Card.classList.add('closed');
	UpdateSendAllMarkedButton();
	await RefreshReviewCounters();
	Card.classList.add('closed');
	setTimeout(async () => {
		Card.remove();
		await RefreshHomeworkView();
	}, 1000);
}

async function RemoveHomeworkEntryAfterRapidSend(entry) {
	if (!entry) return;

	try {
		if (entry.hw?.file_teach) {
			await DBStore.deleteHWID("HWC", entry.hw.file_teach);
		}
		if (entry.hw?.download_url_stud) {
			await DBStore.deleteHWID("HWC", entry.hw.download_url_stud);
		}
	} catch (err) {
		console.warn("Failed to delete cached preview after rapid send:", err);
	}

	HWEntries = HWEntries.filter(e => e !== entry);

	const list = ActiveReview.data?.[ActiveReview.type];
	if (Array.isArray(list)) {
		const idx = list.indexOf(entry.hw);
		if (idx !== -1) list.splice(idx, 1);
	}

	if (entry.card?.block) {
		if (lastData.scrollTargetCard === entry.card.block) {
			lastData.scrollTargetCard = null;
		}
		entry.card.block.removeAttribute('havemark');
		entry.card.block.remove();
		entry.card = null;
	}

	if (lastData.SendAllMarked && lastData.Win) {
		UpdateSendAllMarkedButton();
	}
}

async function SyncHomeworkViewAfterRapidBatch() {
	if (!lastData.Win) return;

	const list = ActiveReview.data?.[ActiveReview.type];
	if (Array.isArray(list)) {
		UpdateHomeworkFilterOptions(HWSort === "oldest" ? [...list].reverse() : list);
	}

	await RefreshReviewCounters();

	if (lastData.Win && ActiveReview.data && !ReviewIsEmpty(ActiveReview.data)) {
		await RefreshHomeworkView();
	}
}

async function RefreshReviewCounters() {
	const Win = lastData.Win;
	if (!Win || !ActiveReview.data) return;

	const reviewTypes = Win.find('div.topPanel select#reviewTypes');

	if (ReviewIsEmpty(ActiveReview.data)) {
		NothingToCheck(Win);
		reviewTypes.style.display = 'none';
		return;
	}

	LoadReviewTypes(ActiveReview.data, reviewTypes);

	if (!ActiveReview.data[ActiveReview.type]?.length) {
		await SwitchReviewType(GetStartReviewType(ActiveReview.data));
	}
	reviewTypes.value = ActiveReview.type;
}

function GetMark(card) {
	let mark = card.find('div.info > div.SetMark > div.list > span.active');
	if (!mark) return null;
	
	return mark.getAttribute("mark");
}


const BUSY = "BUSY";
const FREE = "FREE";
function SetCardStatus(Card, Status) {
	if (Status === BUSY) {
		Card.classList.add('busy');
	} else {
		Card.classList.remove('busy');
	}
}

function UploadFile(hw, fileInput) {
	return FetchFileToken()
		.then(res => {
			if (!res.ok) {
				Toast.create("Что-то пошло не так:(", 3500, {})
				return "false";
			}
			let payload = res.data;
			
			let newFileId = payload.dir.homeworkCommentAttachDirId.src;
			const formData = new FormData();
			
			customHeaders = {
				"Authorization": "Bearer "+payload.token
			}

			formData.append("directory", newFileId);
			formData.append("files[]", fileInput.files[0]);

			return fetch("https://fs.top-academy.ru/api/v1/files", {
				method: "POST",
				headers: customHeaders,
				body: formData
			});
		})
		.then(async response => {
			const contentType = response.headers.get("content-type") || "";

			if (contentType.includes("application/json")) {
				return await response.json();
			}

			return await response.text();
		});
}



function SendWorkDenial(id, comment, comment_attach) {
	
	return fetcher("https://omni.top-academy.ru/homework/delete-stud-dz", "POST",
		{"id_domzad": id, "comment": comment, "comment_attach": comment_attach},
		true
	);
	
	
	// https://omni.top-academy.ru/homework/delete-stud-dz
	// POST
	// {"id_domzad":"2156845","comment":"Deny", comment_attach: string?}
	
	// Response:
	// true / false (as text)
}


function SendWorkApply(studDz, mark, comment, comment_attach) {
	
	// Код ниже был скопирован из оригинального контроллера домашних работ. Зачем это нужно - я не знаю, но я не хочу ничего ломать
	if (!studDz.id_domzad && studDz.id_domzad_teach) {
		studDz.id_domzad = studDz.id_domzad_teach;
	}
	if (!studDz.id_stud && studDz.stud_stud) {
		studDz.id_stud = studDz.stud_stud;
	}
	if (comment_attach !== null) {
		studDz.comment_attach = comment_attach;
		studDz.file_attach = null;
	}
	
	// А теперь внимание, этот кусок кода я тоже вырезал почти не трогая, вот как присваивается оценка:
	let date = new Date();
    let keyMark = '' + date.getSeconds() + date.getMilliseconds();
	let DzMarks = {};
    DzMarks[keyMark] = {
        id: studDz.id_domzad,
        mark: mark,
        ospr: studDz.ospr,
        stud: studDz.id_stud,
    };
    studDz.marks = DzMarks;
	// Браво господа! Хуже я ничего не видел
	// P.S. ниже уже мой код
	
	
	studDz.mark = mark;
	if (typeof comment === "string" && comment.length > 0 && comment.length <= 1000) {
		studDz.comment = comment;
	}
	
	const SendingPayload = { HomeworkForm: studDz }
	return fetcher("https://omni.top-academy.ru/homework/save-homework", "POST", SendingPayload);
}