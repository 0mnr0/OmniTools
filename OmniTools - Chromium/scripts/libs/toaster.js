let ToastsCallbacks = {};
const ActiveToasts = new Map();
const ToastQueue = [];
const CLOSE_ANIMATION_MS = 380;

function getToastContainer() {
	let container = document.querySelector('div.OmniToolsToastContainer');
	if (!container) {
		container = document.createElement('div');
		container.className = 'OmniToolsToastContainer';
		(document.body || body).appendChild(container);
	}
	return container;
}

function getCurrentZIndex(el) {
	const inlineZ = parseInt(el.style.zIndex, 10);
	if (!Number.isNaN(inlineZ)) return inlineZ;
	if (typeof getComputedStyle === 'function') {
		const computedZ = parseInt(getComputedStyle(el).zIndex, 10);
		if (!Number.isNaN(computedZ)) return computedZ;
	}
	return 0;
}

function mountToast(entry) {
	const container = getToastContainer();

	if (entry.zIndex !== undefined) {
		entry.element.style.zIndex = entry.zIndex;
		const numericZ = Number(entry.zIndex);
		if (Number.isFinite(numericZ) && numericZ > getCurrentZIndex(container)) {
			container.style.zIndex = String(numericZ);
		}
	}

	const existing = [];
	for (const child of Array.from(container.children)) {
		if (!child.classList.contains('closing') && typeof child.getBoundingClientRect === 'function') {
			existing.push({ el: child, prevTop: child.getBoundingClientRect().top });
		}
	}

	container.appendChild(entry.element);
	ActiveToasts.set(entry.id, entry);

	if (existing.length > 0) {
		for (const item of existing) {
			item.el.style.transition = 'none';
			item.el.style.transform = 'none';
			const targetTop = item.el.getBoundingClientRect().top;
			const deltaY = item.prevTop - targetTop;
			if (Math.abs(deltaY) > 0.5) {
				item.el.style.transform = `translateY(${deltaY}px)`;
			}
		}
		void container.offsetHeight;
		for (const item of existing) {
			item.el.style.transition = '';
			item.el.style.transform = '';
		}
	}

	const scheduleEnter = typeof requestAnimationFrame === 'function'
		? requestAnimationFrame
		: (fn) => setTimeout(fn, 10);

	scheduleEnter(() => {
		if (!entry.closing && !entry.removed) {
			entry.element.classList.add('visible');
		}
	});

	if (entry.len >= 0) {
		entry.autoCloseTimer = setTimeout(() => {
			Toast.fadeOutAndRemove(entry.id);
		}, entry.len);
	}
}

function processToastQueue() {
	while (ActiveToasts.size < Toast.maxVisible && ToastQueue.length > 0) {
		const next = ToastQueue.shift();
		mountToast(next);
	}
}

function finalizeRemoval(entry) {
	if (entry.autoCloseTimer !== null) {
		clearTimeout(entry.autoCloseTimer);
		entry.autoCloseTimer = null;
	}
	if (entry.closeAnimTimer !== null) {
		clearTimeout(entry.closeAnimTimer);
		entry.closeAnimTimer = null;
	}
	entry.removed = true;
	entry.element.remove();
	ActiveToasts.delete(entry.id);
	delete ToastsCallbacks[entry.id];
	processToastQueue();
}


const Toast = {
	maxVisible: 4,
	get: (id) => {
		if (id === null || id === undefined) return null;
		const active = ActiveToasts.get(id);
		if (active) return active.element;
		const inDom = find('div.OmniToolsExtensionToast#id' + id);
		if (inDom) return inDom;
		const queued = ToastQueue.find(item => item.id === id);
		return queued ? queued.element : null;
	},
	find: (id) => Toast.get(id),
	create: function(text, len, additionalData) {
		// additionalData: {
		//      closeText: [str],
		//      closeCallback: [function],
		//      zIndex: [int],
		//      progressBar: [bool],
		//      progressIsDeterminate: [bool]
		// }
		additionalData = additionalData || {};
		let closeText = additionalData.closeText;
		let progressBar = additionalData.progressBar === true;
		let DeterminateProgressBar  = additionalData.progressIsDeterminate === true;
		
		if (len === undefined) {len = 2000;}
		if (len < 0 && typeof closeText !== 'string') {
			throw "[Note for the dev]: Если длина показа бесконечная - тогда должна быть кнопка закрывающая Toast"
		}
		if (len < 0 && closeText.replaceAll(" ",'').length <= 0) {
			throw "Please Specify text!"
		}
		let newToast = document.createElement('div');
		
		let ToastID;
		do {
			ToastID = random(1000, 40000);
		} while (Toast.get(ToastID) !== null);
		newToast.id = 'id'+ToastID;
		newToast.className = 'OmniToolsExtensionToast';
		newToast.innerHTML = `
		
		<span class="text"> ${text} </span>
		${typeof closeText === 'string' ? `<button class="close"> ${closeText} </button>` : ""}
		
		${
			progressBar ? `
				<span class="OmniTools_ProgressBar ${DeterminateProgressBar ? 'Determinate' : 'InDeterminate'}">
					<span id="progressValue"></span>
				</span>
			` : ''
		}`;
		
		ToastsCallbacks[ToastID] = additionalData.closeCallback;
		
		const entry = {
			id: ToastID,
			element: newToast,
			len,
			zIndex: additionalData.zIndex,
			autoCloseTimer: null,
			closeAnimTimer: null,
			closing: false,
			removed: false
		};
		
		let closeBtn = newToast.querySelector("button.close");
		if (typeof closeText === 'string' && closeBtn) {
			closeBtn.addEventListener('click', () => {
				if (entry.closing || entry.removed) return;
				let callback = ToastsCallbacks[ToastID];
				
				Toast.fadeOutAndRemove(ToastID);
				if (typeof callback === "function") {callback();}
			});
		}
		
		ToastQueue.push(entry);
		processToastQueue();
		
		return ToastID;
	},
	fadeOutAndRemove: (id) => {
		if (id === null || id === undefined) return;
		const queueIndex = ToastQueue.findIndex(item => item.id === id);
		if (queueIndex >= 0) {
			ToastQueue.splice(queueIndex, 1);
			delete ToastsCallbacks[id];
			return;
		}
		const entry = ActiveToasts.get(id);
		if (!entry) {
			let strayToast = Toast.get(id);
			if (!strayToast) return;
			strayToast.classList.remove('visible');
			setTimeout(() => { strayToast.remove(); delete ToastsCallbacks[id]; }, CLOSE_ANIMATION_MS);
			return;
		}
		if (entry.closing || entry.removed) return;

		entry.closing = true;
		if (entry.autoCloseTimer !== null) {
			clearTimeout(entry.autoCloseTimer);
			entry.autoCloseTimer = null;
		}

		const el = entry.element;
		el.style.height = el.offsetHeight + 'px';
		void el.offsetHeight;
		el.classList.remove('visible');
		el.classList.add('closing');

		entry.closeAnimTimer = setTimeout(() => {
			finalizeRemoval(entry);
		}, CLOSE_ANIMATION_MS);
	},
	remove: (id, force) => {
		if (id === null || id === undefined) return;
		const queueIndex = ToastQueue.findIndex(item => item.id === id);
		if (queueIndex >= 0) {
			ToastQueue.splice(queueIndex, 1);
			delete ToastsCallbacks[id];
			return;
		}
		const entry = ActiveToasts.get(id);
		if (force) {
			if (entry) {
				finalizeRemoval(entry);
			} else {
				const strayToast = Toast.get(id);
				if (strayToast) strayToast.remove();
				delete ToastsCallbacks[id];
			}
		} else {
			Toast.fadeOutAndRemove(id);
		}
	},
	setProgress: (id, percentage) => {
		let someToast = Toast.get(id);
		if (!someToast) return;
		let progressEl = someToast.querySelector("span#progressValue");
		if (progressEl) progressEl.style.width = percentage+"%";
	},
	setProgressDeterminate: (id, isDeterminate) => {
		let someToast = Toast.get(id);
		if (!someToast) return;
		let bar = someToast.querySelector('span.OmniTools_ProgressBar');
		if (!bar) return;
		if (isDeterminate) {
			bar.classList.add('Determinate'); bar.classList.remove('InDeterminate'); 
		} else {
			bar.classList.add('InDeterminate'); bar.classList.remove('Determinate'); 
		}
	},
	setProgressBarVisbility: (id, state) => {
		let someToast = Toast.get(id);
		if (!someToast) return;
		let bar = someToast.querySelector('span.OmniTools_ProgressBar');
		if (!bar) return;
		bar.style.bottom = state ? '0px' : '-10px';
	},
	setText: (id, text) => {
		let someToast = Toast.get(id);
		if (!someToast) return;
		let textEl = someToast.querySelector("span.text");
		if (textEl) textEl.textContent = text;
	},
	setCancelText: (id, text) => {
		let someToast = Toast.get(id);
		if (!someToast) return;
		let closeBtn = someToast.querySelector("button.close");
		if (closeBtn) closeBtn.textContent = text;
	},
	setCallback: (id, callback) => {
		ToastsCallbacks[id] = callback;
	}
}

Toast.close = Toast.remove;