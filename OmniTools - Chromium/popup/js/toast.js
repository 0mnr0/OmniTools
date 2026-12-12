const PopupActiveToasts = new Map();
const PopupToastQueue = [];
const POPUP_CLOSE_ANIMATION_MS = 320;

function getPopupToastContainer() {
	let container = document.querySelector('div.toast-container');
	if (!container) {
		container = document.createElement('div');
		container.className = 'toast-container';
		(document.body || body).appendChild(container);
	}
	return container;
}

function mountPopupToast(entry) {
	const container = getPopupToastContainer();

	const existing = [];
	for (const child of Array.from(container.children)) {
		if (!child.classList.contains('closing') && typeof child.getBoundingClientRect === 'function') {
			existing.push({ el: child, prevTop: child.getBoundingClientRect().top });
		}
	}

	container.appendChild(entry.element);
	PopupActiveToasts.set(entry.id, entry);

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

function processPopupToastQueue() {
	while (PopupActiveToasts.size < Toast.maxVisible && PopupToastQueue.length > 0) {
		const next = PopupToastQueue.shift();
		mountPopupToast(next);
	}
}

function finalizePopupRemoval(entry) {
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
	PopupActiveToasts.delete(entry.id);
	processPopupToastQueue();
}

const Toast = {
	maxVisible: 4,
	get: (id) => {
		if (id === null || id === undefined) return null;
		const active = PopupActiveToasts.get(id);
		if (active) return active.element;
		const inDom = find('div.toast.id' + id);
		if (inDom) return inDom;
		const queued = PopupToastQueue.find(item => item.id === id);
		return queued ? queued.element : null;
	},
	find: (id) => Toast.get(id),
	create: function(text, len, closeText) {
		if (len === undefined) {len = 2000;}
		if (len < 0 && typeof closeText !== 'string') {
			throw "If show length is infinity - then you must specify close button on the Toast"
		}
		if (len < 0 && closeText.replaceAll(" ",'').length <= 0) {
			throw "Please specify button text!"
		}
		let ToastID;
		do {
			ToastID = random(1000, 10000);
		} while (Toast.get(ToastID) !== null);
		let newToast = document.createElement('div');
		newToast.className = 'toast id'+ToastID;
		newToast.innerHTML = `
		<span> ${text} </span>
		${typeof closeText === 'string' ? `<button> ${closeText} </button>` : ""}
		`;

		const entry = {
			id: ToastID,
			element: newToast,
			len,
			autoCloseTimer: null,
			closeAnimTimer: null,
			closing: false,
			removed: false
		};

		if (typeof closeText === 'string') {
			newToast.addEventListener('click', () => {
				if (entry.closing || entry.removed) return;
				Toast.fadeOutAndRemove(ToastID);
			});
		}

		PopupToastQueue.push(entry);
		processPopupToastQueue();

		return ToastID;
	},
	fadeOutAndRemove: (id) => {
		if (id === null || id === undefined) return;
		const queueIndex = PopupToastQueue.findIndex(item => item.id === id);
		if (queueIndex >= 0) {
			PopupToastQueue.splice(queueIndex, 1);
			return;
		}
		const entry = PopupActiveToasts.get(id);
		if (!entry) {
			const strayToast = Toast.get(id);
			if (!strayToast) return;
			strayToast.classList.remove('visible');
			setTimeout(() => { strayToast.remove(); }, POPUP_CLOSE_ANIMATION_MS);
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
			finalizePopupRemoval(entry);
		}, POPUP_CLOSE_ANIMATION_MS);
	},
	remove: (id, force) => {
		if (id === null || id === undefined) return;
		const queueIndex = PopupToastQueue.findIndex(item => item.id === id);
		if (queueIndex >= 0) {
			PopupToastQueue.splice(queueIndex, 1);
			return;
		}
		const entry = PopupActiveToasts.get(id);
		if (force) {
			if (entry) {
				finalizePopupRemoval(entry);
			} else {
				const strayToast = Toast.get(id);
				if (strayToast) strayToast.remove();
			}
		} else {
			Toast.fadeOutAndRemove(id);
		}
	},
}

Toast.close = Toast.remove;