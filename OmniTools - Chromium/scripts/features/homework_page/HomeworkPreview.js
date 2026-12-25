// const HWPreviewColors = ["#c5a577", "#c57777", "#c577bd", "#9477c5", "#7786c5", "#77bec5", "#77bec5", "#77c57d", "#c5bf77"]

const IFRAME_BRIDGE_KEY_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const IFRAME_BRIDGE_KEY_LENGTH = 16;
const IFrameHotkeyBridgeByToken = new Map();
let IFrameHotkeyBridgeByFrame = new WeakMap();

function GenerateIFrameBridgeToken() {
	const bytes = new Uint8Array(IFRAME_BRIDGE_KEY_LENGTH);
	let token;
	do {
		crypto.getRandomValues(bytes);
		token = "";
		for (let i = 0; i < IFRAME_BRIDGE_KEY_LENGTH; i++) {
			token += IFRAME_BRIDGE_KEY_ALPHABET[bytes[i] & 63];
		}
	} while (IFrameHotkeyBridgeByToken.has(token));
	return token;
}

function UnregisterIFrameHotkeyBridge(frame) {
	if (!frame) return;
	const prev = IFrameHotkeyBridgeByFrame.get(frame);
	if (prev) {
		IFrameHotkeyBridgeByToken.delete(prev);
		IFrameHotkeyBridgeByFrame.delete(frame);
	}
}

function RegisterIFrameHotkeyBridge(frame) {
	UnregisterIFrameHotkeyBridge(frame);
	const token = GenerateIFrameBridgeToken();
	IFrameHotkeyBridgeByToken.set(token, { frame, token });
	IFrameHotkeyBridgeByFrame.set(frame, token);
	return token;
}

function ClearIFrameHotkeyBridges() {
	IFrameHotkeyBridgeByToken.clear();
	IFrameHotkeyBridgeByFrame = new WeakMap();
}

function IsBridgedIFrame(frame) {
	if (!frame || !frame.isConnected) return false;
	const token = IFrameHotkeyBridgeByFrame.get(frame);
	if (!token) return false;
	const entry = IFrameHotkeyBridgeByToken.get(token);
	return !!entry && entry.frame === frame;
}

function HasUnbridgedPreviewFrames() {
	return (
		typeof PreviewFrames !== "undefined" &&
		Array.isArray(PreviewFrames) &&
		PreviewFrames.some(f => f && f.isConnected && !IsBridgedIFrame(f))
	);
}

if (!window.__omniIFrameHotkeyBridgeInstalled) {
	window.__omniIFrameHotkeyBridgeInstalled = true;

	window.addEventListener("message", (event) => {
		if (!CurrentSettings.HotKey_IFrameBridge) return;
		const data = event && event.data;
		if (!data || typeof data !== "object") return;
		if (data.type !== IFRAME_HOTKEY_BRIDGE_MSG_TYPE) return;
		if (event.origin !== "null" && event.origin !== window.location.origin) return;

		const token = data.token;
		if (typeof token !== "string" || token.length !== IFRAME_BRIDGE_KEY_LENGTH) return;

		const entry = IFrameHotkeyBridgeByToken.get(token);
		if (!entry) return;

		const frame = entry.frame;
		if (!frame || !frame.isConnected) {
			UnregisterIFrameHotkeyBridge(frame);
			return;
		}
		if (event.source !== frame.contentWindow) return;

		const eventType = data.eventType;
		if (eventType === "blur") {
			const active = document.activeElement;
			const focusedInUnbridgedIframe = active && active.tagName === "IFRAME" && !IsBridgedIFrame(active);
			if (!document.hasFocus() || focusedInUnbridgedIframe) {
				if (typeof KeyboardController !== "undefined") {
					KeyboardController.reset();
				}
			}
			return;
		}

		if (eventType !== "keydown" && eventType !== "keyup") return;

		const code = typeof data.code === "string" && data.code.length <= 32 ? data.code : "";
		const key = typeof data.key === "string" && data.key.length <= 32 ? data.key : "";
		if (!code && !key) return;

		if (typeof KeyboardController !== "undefined" && typeof KeyboardController.handleExternalEvent === "function") {
			KeyboardController.handleExternalEvent({
				type: eventType,
				code,
				key,
				repeat: !!data.repeat,
				inInput: !!data.inInput,
				preventDefault() {}
			});
		}
	});

	if (typeof KeyboardController !== "undefined" && typeof KeyboardController.setBlurGuard === "function") {
		KeyboardController.setBlurGuard(() => (
			!!CurrentSettings.HotKey_IFrameBridge &&
			document.hasFocus() &&
			IsBridgedIFrame(document.activeElement)
		));
	}
}

class TimeoutError extends Error {
	constructor(label, ms) {
		super(`${label || 'operation'} timed out after ${ms}ms`);
		this.name = 'TimeoutError';
		this.label = label;
		this.ms = ms;
	}
}

function withTimeout(promise, ms, label) {
	let timerId;
	const timeout = new Promise((_, reject) => {
		timerId = setTimeout(() => reject(new TimeoutError(label, ms)), ms);
	});
	return Promise.race([promise, timeout]).finally(() => clearTimeout(timerId));
}

async function RunHomeworkPreview(HWList, modalWindow) {
	let previewProgress = modalWindow.find('div.previewProgress');
	let taskProgress = previewProgress.find('span#taskPreview');
	let hwProgress = previewProgress.find('span#hwPreview');


	let progressData = {
		task: 0,
		homework: 0,
		totalTasks: HWList.length * 2, // teacher + student на каждое ДЗ
		total: HWList.length
	}
	
	function updateProgressTitle() {
		let taskProgress = (progressData.task / progressData.totalTasks) * 100;
		let hwProgress = (progressData.homework / progressData.total) * 100;
		if (taskProgress >= 99 && hwProgress >= 99) {
			previewProgress.classList.add("done")
		} else {
			previewProgress.classList.remove("done")
		}
		previewProgress.setAttribute("title", `Загрузка предпросмотра учеников: ${Math.round(hwProgress)}%\nЗагрузка предпросмотра преподавателей: ${Math.round(taskProgress)}%`);
	}

	function bumpTaskCounter() {
		progressData.task++;
		let newTaskProgress = (progressData.task / progressData.totalTasks) * 100;
		taskProgress.style.width = newTaskProgress+"%";
		updateProgressTitle();
	}

	function bumpHwCounter() {
		progressData.homework++;
		let newHwProgress = (progressData.homework / progressData.total) * 100;
		hwProgress.style.width = newHwProgress+"%";
		updateProgressTitle();
		
	}

	const teacherExtPromises = new Map();
	function resolveTeacherFileExt(url) {
		if (teacherExtPromises.has(url)) {
			return teacherExtPromises.get(url);
		}
		const promise = (async () => {
			const readContent = await DBStore.getHWID("HWC", url);
			if (readContent !== undefined && readContent.type) {
				return readContent.type;
			}

			let info;
			try {
				info = await withTimeout(getMedia(url, { withContent: false }), 10000, 'getMedia');
			} catch (err) {
				if (!(err instanceof TimeoutError)) console.error(err);
				return null;
			}
			if (!info) return null;

			const haveFileExtData = info.fileext !== null && typeof info.fileext === 'string' && info.fileext.startsWith('.');
			const resolvedExt = haveFileExtData ? info.fileext : (info.isMedia ? "media" : null);

			if (resolvedExt) {
				await DBStore.setHWID("HWC", url, { displayAs: "ext", content: null, type: resolvedExt });
			}
			return resolvedExt;
		})();
		teacherExtPromises.set(url, promise);
		return promise;
	}

	async function processPreview(HW, Preview, studentView) {
		
		let CodeContent = Preview.find('div.CodeContent');
		let IMAGEContent = Preview.find('img#IMAGEContent');
		let VIDEOContent = Preview.find('video#VIDEOContent');
		let IFrame = Preview.find('iframe.HTMLContent');
		let Loader = Preview.find('span.loaderStatus');
		let FileDefinition = Preview.find('div.hwPreviewStat span#FileType');
		let BadgeFileType = Preview.parentElement.find(`div.HwActions span.${studentView ? 'FileStud' : 'FileTeach'} span#FileExt`);
		let URLContent = studentView ? HW.url : HW.teach_url;
		
		function setBadge(ext) {
			if (!ext || typeof ext !== 'string') return;
			if (!ext.startsWith('.')) {ext = '.'+ext}
			if (BadgeFileType) {BadgeFileType.textContent = ext; BadgeFileType.classList.add('defined')} 
		}
		
		if (!CurrentSettings.ShowTeacherPreview && !studentView) {
			FailedToPreview(Preview, true);
			try {
				if (URLContent) {
					const ext = await resolveTeacherFileExt(URLContent);
					if (ext) setBadge(ext);
				}
			} catch (e) {
				console.error(e);
			} finally {
				bumpTaskCounter();
			}
			return;
		}
		
		Loader.find('span[text]').textContent = "Открытие на клиенте...";
		
		function setFileType(type) {
			// if (type) {FileDefinition.textContent = type; FileDefinition.classList.add('defined')}
		}

		function setLocalContent(LocalContent, isImage, URL) {
			const el = LocalContent.startsWith("image") ? IMAGEContent : VIDEOContent;

			el.addEventListener(isImage ? 'load' : 'loadeddata', () => {
				DestroyLoader();
			}, { once: true });

			el.addEventListener('error', () => {
				FailedToPreview(Preview);
			}, { once: true });

			el.src = URL;
			el.style.display = '';

			Preview.classList.add('asClient');
			IFrame.style.display = 'none';
		}

		function setHtmlContent(content) {
			const contrastPatch = CurrentSettings.PreviewContrastFix ? IFrameContrastFixPatch : "";
			let hotkeyBridgePatch = "";
			if (CurrentSettings.HotKey_IFrameBridge) {
				const bridgeToken = RegisterIFrameHotkeyBridge(IFrame);
				hotkeyBridgePatch = BuildIFrameHotkeyBridgePatch(bridgeToken, window.location.origin);
			} else {
				UnregisterIFrameHotkeyBridge(IFrame);
			}
			const blob = new Blob([IFrameMetaPatch + hotkeyBridgePatch + IFrameThemeBridgePatch + content + IFrameCSSPatch + contrastPatch], {
				type: "text/html"
			});
			const url = URL.createObjectURL(blob);
			IFrame.src = url;
			
			IFrame.addEventListener('load', () => {
				URL.revokeObjectURL(url);
				UpdateIFrameDarkTheme(IFrame, CurrentSettings.DarkTheme);
				if (CurrentSettings.PreviewContrastFix) {
					UpdateIFrameContrastFix(IFrame, true, CurrentSettings.DarkTheme);
				}
			}, { once: true });
			
			PreviewFrames.push(IFrame);
		}
		
		function DestroyLoader() {
			Loader.remove();
		}

		try {
			if (!URLContent) {
				FailedToPreview(Preview);
				return;
			}

			let readContent = await DBStore.getHWID("HWC", URLContent);
			
			if (readContent !== undefined) {
				if (readContent.displayAs === "image" || readContent.displayAs === "video") {
					setLocalContent(readContent.displayAs, readContent.displayAs.startsWith("image"), URLContent);
					setFileType(readContent.type);
					setBadge(readContent.type);
					DestroyLoader();
					return;
				}

				if (readContent.displayAs === "html") {					
					setHtmlContent(readContent.content);
					setFileType(readContent.type);
					setBadge(readContent.type);
					DestroyLoader();
					return;
				}

				if (readContent.displayAs === "none" && readContent.content === null) {
					FailedToPreview(Preview);
					setBadge(readContent.type);
					return;
				}
			}


			let info;
			try {
				info = await withTimeout(getMedia(URLContent), 10000, 'getMedia');
			} catch (err) {
				if (!(err instanceof TimeoutError)) console.error(err);
				FailedToPreview(Preview);
				return;
			}
			let haveFileExtData = info.fileext !== null && typeof info.fileext === 'string' && info.fileext.startsWith('.');
			const previewedFileType = haveFileExtData ? info.fileext : "media";
			
			if (info.isMedia) {
				let isImage = (info.type === "image" || info.filetype.startsWith("image/"));
				
				setLocalContent(isImage ? "image" : "video", isImage, isImage ? info.content : URLContent);
				await DBStore.setHWID("HWC", URLContent, { displayAs: isImage ? "image" : "video", content: URLContent, type: previewedFileType });
				setFileType(previewedFileType);
				setBadge(previewedFileType);
				return;

			} else {
				Loader.find('span[text]').textContent = "Открытие с помощью сервера...";

				let fetchRes;
				try {
					const serverUrl = await EnsureServerURL();
					const fetchSuffix = studentView ? "" : "?useCache=no";
					fetchRes = await withTimeout(
						Parse(`${serverUrl}/teacherTools/v2/hwPreviewTool${fetchSuffix}`, "POST", { url: URLContent }),
						15000,
						'hwPreviewTool'
					);
				} catch (err) {
					if (haveFileExtData) { setBadge(previewedFileType) }
					FailedToPreview(Preview);
					if (err instanceof TimeoutError) {
						return
					} else {
						console.error('[HWPreview] Непредсказанная ошибка парсера:', URLContent, err);
					}

					await DBStore.setHWID("HWC", URLContent, { displayAs: "none", content: null, type: previewedFileType });
					return;
				}
				
				if (fetchRes.success && fetchRes.displayAs === "html") {
					let fetchedHTML = fetchRes.content;
					const fileType = fetchRes.originalType;
					if (fileType === "txt") {
						fetchedHTML = fetchedHTML.replaceAll("\n", "\n<br>");
					}
					const resolvedType = fileType || (haveFileExtData ? previewedFileType : null);
					
					setHtmlContent(fetchedHTML);
					DestroyLoader();
					await DBStore.setHWID("HWC", URLContent, { displayAs: "html", content: fetchedHTML, type: resolvedType });
					setFileType(resolvedType);
					setBadge(resolvedType);
					return;
				}
				else if (!fetchRes.success) {
					if (haveFileExtData) { setBadge(previewedFileType) }
					await DBStore.setHWID("HWC", URLContent, { displayAs: "none", content: null, type: previewedFileType });
					FailedToPreview(Preview);
					return;
				}
			}

			FailedToPreview(Preview);

		} catch (e) {
			console.error(e);
			FailedToPreview(Preview);
		} finally {
			bumpTaskCounter();
		}
	}

	let l = [];
	for (let HW of HWList) {
		let BlockElement = HW.block;
		if (HW.url !== null) {
			l.push(HW.url);
		}
		if (HW.teach_url !== null) {
			l.push(HW.teach_url);
		}
	}

	for (let HW of HWList) {
		let BlockElement = HW.block;
		let TeacherPreview = BlockElement.find('div.hwPreview.teacherPreview');
		let StudentPreview = BlockElement.find('div.hwPreview.studentPreview');

		BlockElement.setAttribute("CurrentlyShown", CurrentSettings.ShowTeacherPreview ? "Two" : "One");
		BlockElement.setAttribute("loadingpreview", "");

		Promise.allSettled([
			processPreview(HW, TeacherPreview, false),
			processPreview(HW, StudentPreview, true)
		]).then(() => {
			BlockElement.removeAttribute("loadingpreview");
			updateCurrentlyShown(BlockElement);
			bumpHwCounter();
		});
	}
}

function updateCurrentlyShown(blockElement) {
	if (!blockElement) return;

	const shownCount = blockElement.findAll('div.hwPreview:not(.hideBlock)').length;
	const value = shownCount >= 2 ? "Two" : shownCount === 1 ? "One" : "None";
	blockElement.setAttribute("CurrentlyShown", value);
}

function FailedToPreview(block, instant=false) {
	const hwBlock = block.closest('.hwBlock');
	if (instant) {
		block.remove();
		updateCurrentlyShown(hwBlock);
		return
	}
	block.classList.add('notLoaded');

	setTimeout(() => {
		block.classList.add('hideBlock');
		updateCurrentlyShown(hwBlock);
		setTimeout(() => { block.remove(); }, 1000);
	}, 10000);

	block.find('span.loaderStatus span[text]').textContent = "Предпросмотр не доступен :(";
}



function UpdateIFrameDarkTheme(frame, state, origin="*") {
	if (frame === null || frame.contentWindow === null) return
	
	frame.contentWindow.postMessage({
        type: 'UPDATE_SINGLE_STYLE',
        styleId: "THEME_MANAGE",
        cssContent: state ? IFrameDarkCssPatch : "",
        isDarkTheme: !!state
    }, origin);
}

function AutoUpdateIFrameDarkTheme(state) {
	PreviewFrames.forEach(frame => {
		UpdateIFrameDarkTheme(frame, state);
	})
}

function UpdateIFrameContrastFix(frame, enabled, isDarkTheme, origin="*") {
	if (frame === null || frame.contentWindow === null) return

	frame.contentWindow.postMessage({
        type: 'UPDATE_CONTRAST_FIX',
        enabled: !!enabled,
        isDarkTheme: !!isDarkTheme
    }, origin);
}

function AutoUpdateIFrameContrastFix(enabled, isDarkTheme) {
	PreviewFrames.forEach(frame => {
		UpdateIFrameContrastFix(frame, enabled, isDarkTheme);
	})
}