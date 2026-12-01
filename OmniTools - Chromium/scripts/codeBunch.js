const DeveloperHash = "82cb119234503";
let lastCityId = null;
let CurrentSettings = {};
let TeacherUID = null;

function downloadFileOld(url, fileName) {
  const a = document.createElement('a');
  a.href = url;
  if (fileName) { a.download = fileName; }
  a.style.display = 'none';
  a.setAttribute('target', '_blank');
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

function awaitWithTimeout(ms, promise) {
  let timer;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error("Превышено время ожидания (Timeout)")), ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timer));
}

async function downloadFile(url, fileName) {
  try {
    const r = await awaitWithTimeout(
      5000,
      BrowserContext.runtime.sendMessage({ type: "DownloadFile", url, filename: fileName })
    );
    if (!r?.ok) throw new Error(r?.error || "Пустой ответ от background");
  } catch (e) {
    console.warn(e);
    downloadFileOld(url, fileName);
  }
}

function getIcon(path) {
	return BrowserContext.runtime.getURL(path)
}

const IFrameMetaPatch = `
<meta charset="utf-8">
`

const IFrameCSSPatch = `
<style>
html, body {
    width: 100%;
    margin: 0;
	white-space: pre-wrap;
}

img, video {
    max-width: 100%;
    max-height: 100%;
	width: auto;
	height: auto;
	border-radius: 6px
}

::-webkit-scrollbar {
    width: 6px;
    max-width: 6px;
	max-height: 6px;
    border-radius: 10px;
}

::-webkit-scrollbar-track {
    background: transparent;
    width: 6px;
    border-radius: 10px;
}

::-webkit-scrollbar-thumb {
    background: #7f7f7f8c;
    border-radius: 10px;
}

::-webkit-scrollbar-thumb:hover {
  background: #4f4f4f;
}

.modal-controls button#btn-copy-text, .modal-controls button#btn-text-download {display: none}

</style>
`

const IFrameThemeBridgePatch = `
<script>
  window.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'UPDATE_SINGLE_STYLE') {
      const { styleId, cssContent } = event.data;
      
      let styleTag = document.getElementById(styleId);
      
      if (!styleTag) {
        styleTag = document.createElement('style');
        styleTag.id = styleId;
        document.head.appendChild(styleTag);
      }
      
      styleTag.textContent = cssContent;
    }
  });
</script>

`


const CSSImprove = `
	.hw-md_single__select-mark md-radio-button .md-label button span { top: -1px; position: relative } /* Fixes mark pos in hw check */
	.students .card .card-internal {border-radius: 8px} /* Students Tab */
	.groups .presents table {
		border-radius: 10px;
		overflow: hidden;
	}
	
	.has_header md-content md-select-header input {
		left: 0px;
		width: calc(100% - 16px);
		padding: 4px 8px;
	}
	
	.md-dialog-container {
		position: fixed;
		top: 0px !important;
		z-index: 101;
		height: 100% !important
	}
	
	.binding_materials .binding-materials-table pre {
		font-size: 13px;
	}
	
	@media (max-width: 1200px) {
		.binding_materials .binding-materials-table .cutted_wrap {
			width: fit-content; min-width: 30%; margin-bottom: 0px;
		}
	}
	
	.binding_materials .binding-materials-table tr {border-radius: 10px;}
	
	.hw-md_single_stud-work__answer-text { max-width: 100%; line-break: anywhere }
	.internal-wrap-global md-input-container .md-placeholder, .internal-wrap-global md-input-container label {transition: all .2s}
`

const CustomHwWindowHelper = `
	<h2> Рекомендации по работе с новым окном ДЗ </h2>
	<span class="warn"> 
		Это окно является полностью самописным, давая полный контроль над происходящим. Т.к. документаций нет - для разработки использовался реверс инжиниринг.
		Возможны ошибки в работе окна, если возникают проблемы - сообщите мне в <a href="https://dsvl0.t.me/" target='_blank' >Telegram</a>.
		<br>
		<br>
		Работа каждой горячей клавиши настраивается отдельно в настройках расширения
	</span>	
	
	<span type=divider></span>
	
	
	<div class="Shortcuts">
		<h4 title> Горячие клавишы </h4>
		
		<div class="ShortcutInfo">
			<div class="SCPreview">
				<span class="SCDemoKey"> SHIFT </span>
				<span class="SCDemoPlus"> + </span>
				<span class="SCDemoKey"> W </span>
			</div>
			<span> — Удерживая эти клавишы, поставьте оценку, и работа автоматически отправится с выбранной отметкой </span>		
		</div>
		
		<div class="ShortcutInfo">
			<div class="SCPreview">
				<span class="SCDemoKey"> SHIFT </span>
				<span class="SCDemoPlus"> + </span>
				<span class="SCDemoKey"> F </span>
			</div>
			<span> — Удерживая эти клавишы, наведитесь мышкой на работу чтобы поставить максимальную оценку</span>		
		</div>
		
		<div class="ShortcutInfo">
			<div class="SCPreview">
				<span class="SCDemoKey"> SHIFT </span>
				<span class="SCDemoPlus"> + </span>
				<span class="SCDemoKey"> X </span>
			</div>
			<span> — Переключиться на предыдущую работу </span>		
		</div>
		
		<div class="ShortcutInfo">
			<div class="SCPreview">
				<span class="SCDemoKey"> SHIFT </span>
				<span class="SCDemoPlus"> + </span>
				<span class="SCDemoKey"> C </span>
			</div>
			<span> — Переключиться на следующую работу </span>		
		</div>
		
		
	</div>
	
	<button class="HelperGoBack"> Назад </button>
			
`


async function UpdateTeacherUID(payload) {
	if (payload?.branch?.id_city === undefined) {console.error("Couldn't get start part of teacher UID: ", payload); return}
	
	fetcher('https://omni.top-academy.ru/profile/get-profile', 'POST', null).then(res => {
		const ProfileInfo = res.data?.teach_info;
		if (!res.data || !ProfileInfo) {console.error("Couldn't get full teacher UID!"); return}
		
		if (!ProfileInfo.fio_teach || !ProfileInfo.id_teach) {console.error("Couldn't get parts of full teacher UID: ", ProfileInfo); return}
		
		TeacherUID = `${payload.branch.id_city}_${ProfileInfo.id_teach}_${ProfileInfo.fio_teach.replaceAll(" ",'')}`
	})
}


const activeScrollAnimations = new WeakMap();

function doScrolling(elementY, duration = 300, container = window) {
	const target = container || window;
	const isWindow = target === window;
	const maxScrollY = isWindow
		? Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
		: Math.max(0, target.scrollHeight - target.clientHeight);
	const targetY = Math.min(Math.max(0, elementY), maxScrollY);

	const prevRafId = activeScrollAnimations.get(target);
	if (prevRafId) {
		cancelAnimationFrame(prevRafId);
		activeScrollAnimations.delete(target);
	}

	const startingY = isWindow
		? (window.scrollY ?? window.pageYOffset ?? 0)
		: target.scrollTop;
	const diff = targetY - startingY;

	if (diff === 0 || !duration || duration <= 0) {
		if (isWindow) {
			window.scrollTo(0, targetY);
		} else {
			target.scrollTop = targetY;
		}
		return;
	}

	let start = null;
	function step(timestamp) {
		if (start === null) start = timestamp;
		const time = timestamp - start;
		const progress = Math.min(time / duration, 1);
		const eased = 1 - Math.pow(1 - progress, 3);
		const nextY = startingY + diff * eased;

		if (isWindow) {
			window.scrollTo(0, nextY);
		} else {
			target.scrollTop = nextY;
		}

		if (progress < 1) {
			activeScrollAnimations.set(target, window.requestAnimationFrame(step));
		} else {
			activeScrollAnimations.delete(target);
		}
	}

	activeScrollAnimations.set(target, window.requestAnimationFrame(step));
}



// SHIFT + W
KeyboardController.when(
	["shift", "w"],
	() => {
		if (CurrentSettings.HotKey_OneClickSend) {
			document.body.classList.add("ShiftW")
		}
	}
)
KeyboardController.after(
	["shift", "w"],
	() => {document.body.classList.remove("ShiftW")}
)


// SHIFT + F
KeyboardController.when(
	["shift", "F"],
	() => { 
		if (CurrentSettings.HotKey_HoldToSetMark) {
			HwFastMarkStart();
		}
	},
	{ onDownEvent: true, ignoreInInput: true }
)
KeyboardController.after(
	["shift", "F"],
	() => {HwFastMarkStop();},
	{ onReleaseEvent: true }
)

function ProcessTrustedBadges(StudUID, state) {
	let TargetedPersonBlocks = findAll(`div.CustomHWDiv div.content div.hwBlock[stud_uid="${StudUID}"]`);
	TargetedPersonBlocks.forEach(block => {
		
		let BadgeListDiv = block.find('div.BadgeList');
		let TargetBadges = BadgeListDiv.findAll('span[trustbadge]');
		if (!state) {
			TargetBadges.forEach(b => b.remove());
		} else {
			BadgeListDiv.insertAdjacentHTML('beforeend', GetTrustedStudBadge());
		}
		UpdateBadgeBlockVisibity(block);
	})
}

function UpdateBadgeBlockVisibity(block) {
	const badges = block.findAll('div.BadgeList span');
	log(badges.length === 0)
	if (badges.length === 0) { block.classList.add('noBadges'); } else {block.classList.remove('noBadges');}
}


function GetStudentID(city_id, id_stud, name) {
	if (!name || id_stud === undefined || id_stud === null || city_id === undefined || city_id === null || name.length === 0) {return null;}
	return `${city_id}_${id_stud}_${name.replaceAll(' ','')}`
}
function isStudentTrusted(studId) {
	return 
}


// SHIFT + C / SHIFT + X
const cardNavigationHotkeys = [
	{ keys: ["shift", "c"], handler: () => ScrollToNextHwCard() },
	{ keys: ["shift", "x"], handler: () => ScrollToPreviousHwCard() },
];
cardNavigationHotkeys.forEach(({ keys, handler }) => {
	KeyboardController.when(keys, handler, { onDownEvent: true, ignoreInInput: true, reactWhenHold: true });
});
