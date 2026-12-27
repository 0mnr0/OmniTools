(() => {
	const STATUSES = { IDLE: 0, LOADING: 1, LOADED: 2, FAILED: 3 };
	const FAILED_RETRY_COOLDOWN_MS = 3000;

	let lastUrl = null;
	let lentaLoaded = null;
	let loadToken = 0;
	let loadingTarget = null;
	let cachedPresents = null;
	let lastFailedTarget = null;
	let lastWarnedMismatchKey = null;
	let TrustedStudPagesStatus = {};
	const boundRows = new WeakSet();
	const activeControllers = new Set();

	function cleanupDetachedControllers() {
		for (const ctrl of activeControllers) {
			if (!ctrl?.anchor?.isConnected) {
				ctrl.destroy();
				activeControllers.delete(ctrl);
			}
		}
	}

	function destroyAllControllers() {
		for (const ctrl of activeControllers) {
			ctrl.destroy();
		}
		activeControllers.clear();
	}

	function cleanupOtherUrlStatuses(currentUrl) {
		for (const key of Object.keys(TrustedStudPagesStatus)) {
			if (key !== currentUrl) {
				delete TrustedStudPagesStatus[key];
			}
		}
	}

	function SetTrustedStudStatus(status, url = location.href) {
		TrustedStudPagesStatus[url] = status;
	}

	function ResetStudPageLoader() {
		if (location.href !== lastUrl) {
			lastUrl = location.href;
			lentaLoaded = null;
			cachedPresents = null;
			lastFailedTarget = null;
			lastWarnedMismatchKey = null;
			loadingTarget = null;
			loadToken++;
			destroyAllControllers();
			cleanupOtherUrlStatuses(location.href);
		}
	}

	function RunTrustedStudPageLoader() {
		ResetStudPageLoader();
		cleanupDetachedControllers();
		cleanupOtherUrlStatuses(location.href);

		if (location.href.includes('/presents')) {
			LoadTrustedSystemInPresents();
		}
	}

	async function LoadTrustedSystemInPresents() {
		const reqUrl = location.href;
		if (!reqUrl.includes('/presents')) return;

		if (
			typeof lastCityId === "undefined" ||
			lastCityId === null ||
			typeof TrustedStudentManager === "undefined" ||
			!TrustedStudentManager.isReady()
		) {
			return;
		}

		const CurrentLenta = GetActiveLenta();
		if (!CurrentLenta || !CurrentLenta.tab || CurrentLenta.pos < 0) return;

		const reqPos = CurrentLenta.pos;
		const today = new Date().toLocaleDateString('en-CA');

		if (lentaLoaded === reqPos) {
			const rows = findAll('.presents .table tr.presents_stud');
			let hasUnboundRow = false;
			for (const row of rows) {
				if (!boundRows.has(row) && !row.find('img.TrustBadgePresent')) {
					hasUnboundRow = true;
					break;
				}
			}
			if (!hasUnboundRow) return;
		}

		if (
			cachedPresents &&
			cachedPresents.url === reqUrl &&
			cachedPresents.pos === reqPos &&
			cachedPresents.date === today
		) {
			const bound = LoadTrustedSystemForPresentsGroup(CurrentLenta, cachedPresents.students);
			if (bound) {
				lentaLoaded = reqPos;
				SetTrustedStudStatus(STATUSES.LOADED, reqUrl);
			}
			return;
		}

		if (
			TrustedStudPagesStatus[reqUrl] === STATUSES.LOADING &&
			loadingTarget &&
			loadingTarget.url === reqUrl &&
			loadingTarget.pos === reqPos
		) {
			return;
		}

		if (
			lastFailedTarget &&
			lastFailedTarget.url === reqUrl &&
			lastFailedTarget.pos === reqPos &&
			Date.now() < lastFailedTarget.retryAt
		) {
			return;
		}

		const token = ++loadToken;
		loadingTarget = { url: reqUrl, pos: reqPos, token };
		SetTrustedStudStatus(STATUSES.LOADING, reqUrl);

		try {
			const curLentaData = await fetcher(
				'https://omni.top-academy.ru/presents/get-presents',
				'POST',
				{ lenta: reqPos, date: today }
			);

			if (token !== loadToken || location.href !== reqUrl) return;

			if (!curLentaData || !curLentaData.ok || !curLentaData.data) {
				lastFailedTarget = {
					url: reqUrl,
					pos: reqPos,
					retryAt: Date.now() + FAILED_RETRY_COOLDOWN_MS
				};
				SetTrustedStudStatus(STATUSES.FAILED, reqUrl);
				return;
			}

			const activeNow = GetActiveLenta();
			if (!activeNow || !activeNow.tab || activeNow.pos !== reqPos) return;

			lastFailedTarget = null;
			const studentList = Array.isArray(curLentaData.data.students)
				? curLentaData.data.students
				: [];

			cachedPresents = {
				url: reqUrl,
				pos: reqPos,
				date: today,
				students: studentList
			};
			lastWarnedMismatchKey = null;

			const bound = LoadTrustedSystemForPresentsGroup(activeNow, studentList);
			if (bound) {
				lentaLoaded = reqPos;
				SetTrustedStudStatus(STATUSES.LOADED, reqUrl);
			} else {
				SetTrustedStudStatus(STATUSES.IDLE, reqUrl);
			}
		} catch (err) {
			if (token === loadToken && location.href === reqUrl) {
				lastFailedTarget = {
					url: reqUrl,
					pos: reqPos,
					retryAt: Date.now() + FAILED_RETRY_COOLDOWN_MS
				};
				SetTrustedStudStatus(STATUSES.FAILED, reqUrl);
			}
		} finally {
			if (loadingTarget && loadingTarget.token === token) {
				loadingTarget = null;
			}
			if (token === loadToken && TrustedStudPagesStatus[reqUrl] === STATUSES.LOADING) {
				SetTrustedStudStatus(STATUSES.IDLE, reqUrl);
			}
		}
	}

	function LoadTrustedSystemForPresentsGroup(CurrentLenta, studentList) {
		if (!Array.isArray(studentList)) return false;

		const students = findAll('.presents .table tr.presents_stud');

		if (studentList.length === 0) {
			return students.length === 0;
		}

		if (students.length === 0) {
			return false;
		}

		if (students.length !== studentList.length) {
			const mismatchKey = `${CurrentLenta.pos}:len:${students.length}:${studentList.length}`;
			if (lastWarnedMismatchKey !== mismatchKey) {
				lastWarnedMismatchKey = mismatchKey;
				warn("Extension couldn't sync students on a screen with the actual list, displayed on your sreen. Trusted Student Bind System failed to run here.");
			}
			return false;
		}

		for (let i = 0; i < students.length; i++) {
			const displayedStudentName = students[i].find('.name > p')?.textContent?.trim();
			const expectedName = studentList[i]?.fio_stud?.trim();
			if (!displayedStudentName || !expectedName || displayedStudentName !== expectedName) {
				const mismatchKey = `${CurrentLenta.pos}:idx:${i}:${displayedStudentName || ''}:${expectedName || ''}`;
				if (lastWarnedMismatchKey !== mismatchKey) {
					lastWarnedMismatchKey = mismatchKey;
					warn("Extension couldn't sync students on a screen with the actual list, displayed on your sreen. Trusted Student Bind System failed to run here.");
				}
				return false;
			}
		}

		lastWarnedMismatchKey = null;

		for (let i = 0; i < students.length; i++) {
			RegisterPresentBox(students[i], studentList[i]);
		}
		return true;
	}

	function SetPresentBadge(element, status) {
		function findBadge() {
			return element.find('.number img.TrustBadgeInline[trustedbadge]');
		}

		if (status) {
			if (findBadge()) return;
			const numberEl = element.find('.number');
			if (!numberEl) return null;

			const trustBadge = document.createElement('img');
			trustBadge.src = getIcon('icons/handshake.svg');
			trustBadge.className = 'TrustBadgeInline';
			trustBadge.setAttribute('trustedbadge', '');
			trustBadge.title = 'Вы отметили этого ученика как "Доверенного"';
			numberEl.appendChild(trustBadge);
			return trustBadge;
		} else {
			const badge = findBadge();
			if (badge) { badge.remove(); return true; }
			return false;
		}
	}

	async function RegisterPresentBox(studentOnScreen, studentObject) {
		if (!studentOnScreen || !studentObject) return;
		if (boundRows.has(studentOnScreen) || studentOnScreen.find('img.TrustBadgePresent')) return;

		const studId = GetStudentID(lastCityId, studentObject.id_stud, studentObject.fio_stud);
		if (studId === null) return;

		const photoEl = studentOnScreen.find('i.user-photo');
		if (!photoEl) return;

		boundRows.add(studentOnScreen);

		try {
			const isStudentTrusted = await TrustedStudentManager.isTrusted(studId);
			if (!studentOnScreen.isConnected) {
				boundRows.delete(studentOnScreen);
				return;
			}

			if (isStudentTrusted) {
				SetPresentBadge(studentOnScreen, true);
			}

			const optionsImg = document.createElement('img');
			optionsImg.src = getIcon('icons/more.svg');
			optionsImg.className = "TrustBadgePresent";
			photoEl.after(optionsImg);

			const trustStudController = AnchorDropdownController.register(optionsImg, {
				TextForeverDisplay: studentObject.fio_stud,
				CleanDOM: true, closeOnSelect: false, closeOnCheckbox: true
			});
			activeControllers.add(trustStudController);

			trustStudController.setOptions([
				{
					text: "Доверенный студент",
					hint: TrustedStudentBadgeHint,
					type: "checkbox",
					callbackName: "setTrustedStatus",
					checked: isStudentTrusted
				},
			]);

			trustStudController.setOnChoice(async (choice) => {
				if (choice.callbackName === "setTrustedStatus") {
					await TrustedStudentManager.setTrusted(studId, choice.checked);
					SetPresentBadge(studentOnScreen, choice.checked);
					
					let sync = await AccountSync.send(true);
					if (sync.ok) { syncIcon.setDone(); } else {syncIcon.setFail(); }
				}
			});
		} catch (err) {
			boundRows.delete(studentOnScreen);
			warn("Failed to register trusted student row:", err);
		}
	}
	
	
	

	window.RunTrustedStudPageLoader = RunTrustedStudPageLoader;
	window.ResetStudPageLoader = ResetStudPageLoader;
})();