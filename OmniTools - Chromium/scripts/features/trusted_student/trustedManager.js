(() => {
	let lastEnterManager = null;
	let activeModal = null;
	let modalSessionToken = 0;

	const LoadTrustedWindowManager = () => {
		const placement = find('.students.tasks div.tabs > ul');
		if (!placement) return;

		if (lastEnterManager && lastEnterManager.isConnected && placement.contains(lastEnterManager)) {
			return;
		}

		const existing = placement.find('li.EnterTrustedManager');
		if (existing) {
			lastEnterManager = existing;
			return;
		}

		const EnterManager = document.createElement('li');
		EnterManager.className = 'EnterTrustedManager tab';
		EnterManager.innerHTML = `
			<a class="ng-binding"> Управление доверенными учениками </a>
			<a>
				<img src="${escapeHtml(getIcon('icons/handshake.svg'))}" alt="trusted">
			</a>
		`;
		EnterManager.addEventListener('click', (e) => {
			e.preventDefault();
			OpenTrustedManagerModal();
		});
		lastEnterManager = EnterManager;
		placement.appendChild(EnterManager);
	};

	function formatFallbackName(studId) {
		if (typeof studId !== 'string' || !studId) return '';
		const parts = studId.split('_');
		if (parts.length < 3) return studId;
		const raw = parts.slice(2).join('_');
		if (!raw) return studId;
		return raw.replace(/([а-яёa-z])([А-ЯЁA-Z])/g, '$1 $2');
	}

	function parseStudentList(rawList, cityId) {
		const byId = new Map();
		const items = Array.isArray(rawList) ? rawList : [];
		for (const s of items) {
			const studId = GetStudentID(cityId, s?.id_stud, s?.fio_stud);
			if (!studId || byId.has(studId)) continue;
			const fio = String(s.fio_stud).trim();
			const group = String(s.name_group || s.group_name || s.group || '').trim();
			byId.set(studId, {
				studId,
				id_stud: s.id_stud,
				fio_stud: fio,
				group
			});
		}
		const list = Array.from(byId.values()).sort((a, b) =>
			a.fio_stud.localeCompare(b.fio_stud, 'ru', { sensitivity: 'base' })
		);
		return { cityId, list, byId };
	}

	async function fetchAllStudents() {
		const cityId = typeof lastCityId !== 'undefined' ? lastCityId : null;
		if (cityId === null) {
			return { ok: false, error: new Error('cityId is not ready') };
		}

		try {
			const res = await fetcher('https://omni.top-academy.ru/students/get-students', 'POST', { group: null });
			if (!res || !res.ok || !Array.isArray(res.data)) {
				return { ok: false, error: res?.error || new Error('Failed to load students') };
			}
			const parsed = parseStudentList(res.data, cityId);
			return { ok: true, list: parsed.list, byId: parsed.byId };
		} catch (err) {
			return { ok: false, error: err };
		}
	}

	function CloseTrustedManagerModal() {
		modalSessionToken++;
		if (!activeModal) return;

		if (activeModal.loader) {
			try {
				activeModal.loader.destroy();
			} catch (_) {}
			activeModal.loader = null;
		}
		if (activeModal.dropdown) {
			activeModal.dropdown.destroy();
			activeModal.dropdown = null;
		}
		if (activeModal.onKeyDown) {
			document.removeEventListener('keydown', activeModal.onKeyDown);
		}
		if (activeModal.overlay) {
			activeModal.overlay.remove();
		}
		activeModal = null;
	}

	function OpenTrustedManagerModal() {
		if (activeModal) {
			const input = activeModal.addInput;
			if (input && typeof input.focus === 'function') {
				input.focus();
			}
			return;
		}

		const token = ++modalSessionToken;
		const trustedIds = new Set();
		let allStudents = [];
		let studentById = new Map();
		let isAccountReady = false;

		const overlay = document.createElement('div');
		overlay.className = 'TrustedManagerOverlay';
		overlay.innerHTML = `
			<div class="TrustedManagerModal" role="dialog" aria-modal="true">
				<div class="TrustedManagerHeader">
					<div class="TrustedManagerTitleWrap">
						<img class="TrustedManagerIcon" src="${escapeHtml(getIcon('icons/handshake.svg'))}" alt="">
						<h3>Доверенные ученики</h3>
						<span class="TrustedManagerCount">0</span>
					</div>
					<button type="button" class="TrustedManagerClose" title="Закрыть">
						<img src="${escapeHtml(getIcon('icons/close.svg'))}" alt="Закрыть">
					</button>
				</div>
				<div class="faqDiv">
					<span> Система доверенного студента позволяет ставить указанным ученикам конкретные отметки в домашних работах автоматически. Для этого - добавьте студента который всегда делает домашку хорошо, зайдите в управление домашними работами и запустите RapidFuzz (это вот этот значок: <img src="${escapeHtml(RapidFuzzIcon)}">) </span>
				</div>
				<div class="TrustedManagerAddSection"></div>
				<div class="TrustedManagerBody"></div>
			</div>
		`;
		document.body.appendChild(overlay);

		const modal = overlay.find('div.TrustedManagerModal');
		const countBadge = modal.find('span.TrustedManagerCount');
		const closeBtn = modal.find('button.TrustedManagerClose');
		const addSection = modal.find('div.TrustedManagerAddSection');
		const body = modal.find('div.TrustedManagerBody');

		const modalState = {
			overlay,
			modal,
			addInput: null,
			dropdown: null,
			loader: null,
			onKeyDown: null
		};
		activeModal = modalState;

		const onKeyDown = (e) => {
			if (e.key !== 'Escape' || !activeModal) return;
			if (activeModal.dropdown?.isOpen) return;
			CloseTrustedManagerModal();
		};
		modalState.onKeyDown = onKeyDown;
		document.addEventListener('keydown', onKeyDown);

		closeBtn.addEventListener('click', CloseTrustedManagerModal);
		overlay.addEventListener('click', (e) => {
			if (e.target === overlay) {
				CloseTrustedManagerModal();
			}
		});

		function destroyLoader() {
			if (modalState.loader) {
				try {
					modalState.loader.destroy();
				} catch (_) {}
				modalState.loader = null;
			}
		}

		function destroyDropdown() {
			if (modalState.dropdown) {
				modalState.dropdown.destroy();
				modalState.dropdown = null;
			}
			modalState.addInput = null;
		}

		function getDisplayName(studId) {
			return studentById.get(studId)?.fio_stud || formatFallbackName(studId);
		}

		function syncAddDropdown() {
			const dd = modalState.dropdown;
			const input = modalState.addInput;
			if (!dd || !input) return;

			const options = [];
			for (const s of allStudents) {
				if (trustedIds.has(s.studId)) continue;
				options.push({
					text: s.group ? `${s.fio_stud} (${s.group})` : s.fio_stud,
					type: 'option',
					studId: s.studId,
					student: s
				});
			}

			dd.setOptions(options);
			input.placeholder = options.length === 0
				? 'Все ученики уже добавлены'
				: 'Найти и добавить ученика...';
		}

		function renderAddLoading() {
			destroyLoader();
			destroyDropdown();
			addSection.innerHTML = `
				<div class="TrustedManagerLoadingBar">
					<m3loader></m3loader>
					<span>Загружаем список учеников...</span>
				</div>
			`;

			const m3El = addSection.find('m3loader');
			if (m3El && typeof MaterialLoader === 'function') {
				modalState.loader = new MaterialLoader(m3El, { size: 28, fill: '#22aa90' });
			}
		}

		function renderAddError() {
			destroyLoader();
			destroyDropdown();
			addSection.innerHTML = `
				<div class="TrustedManagerLoadingBar">
					<span>Не удалось загрузить список учеников</span>
					<button type="button" class="TrustedManagerRetryBtn">Повторить</button>
				</div>
			`;

			const retryBtn = addSection.find('button.TrustedManagerRetryBtn');
			retryBtn.addEventListener('click', () => {
				loadStudentsIntoModal();
			});
		}

		function mountAddInput() {
			destroyLoader();
			destroyDropdown();
			addSection.innerHTML = `
				<div class="TrustedManagerAddWrap">
					<input type="text" class="TrustedManagerAddInput" placeholder="Найти и добавить ученика..." autocomplete="off">
				</div>
			`;

			const addInput = addSection.find('input.TrustedManagerAddInput');

			const dropdown = AnchorDropdownController.register(addInput, {
				CleanDOM: true,
				mountToBody: true,
				YDirectionDownOnly: true
			});
			dropdown.list.classList.add('TrustedManagerDropdownList');

			dropdown.setOnChoice(async (choice) => {
				const studId = choice?.studId;
				if (!studId || trustedIds.has(studId)) return;

				addInput.value = '';
				dropdown.close();

				try {
					await TrustedStudentManager.setTrusted(studId, true);
					if (token !== modalSessionToken || !activeModal) return;
					trustedIds.add(studId);
					renderTrustedList();
					syncAddDropdown();
					if (typeof ProcessTrustedBadges === 'function') {
						ProcessTrustedBadges(studId, true);
					}
					
					let sync = await AccountSync.send(true);
					if (sync.ok) { syncIcon.setDone(); } else {syncIcon.setFail(); }
				} catch (err) {
					warn('Failed to add trusted student:', err);
				}
			});

			modalState.addInput = addInput;
			modalState.dropdown = dropdown;
			syncAddDropdown();
		}

		function renderNotReady() {
			destroyLoader();
			destroyDropdown();
			addSection.innerHTML = '';
			countBadge.textContent = '0';

			body.innerHTML = `
				<div class="TrustedManagerEmpty">
					<div>Данные аккаунта ещё загружаются. Попробуйте через пару секунд.</div>
					<button type="button" class="TrustedManagerRetryBtn" style="margin-top: 12px">Повторить</button>
				</div>
			`;

			const retryBtn = body.find('button.TrustedManagerRetryBtn');
			retryBtn.addEventListener('click', () => {
				bootstrapModal();
			});
		}

		function renderTrustedList() {
			if (!isAccountReady) return;
			countBadge.textContent = String(trustedIds.size);

			if (trustedIds.size === 0) {
				body.innerHTML = `
					<div class="TrustedManagerEmpty">Список доверенных учеников пока пуст</div>
				`;
				return;
			}

			const sortedIds = Array.from(trustedIds).sort((a, b) =>
				getDisplayName(a).localeCompare(getDisplayName(b), 'ru', { sensitivity: 'base' })
			);

			const itemsHtml = sortedIds.map((studId) => {
				const student = studentById.get(studId);
				const name = student?.fio_stud || formatFallbackName(studId);
				const group = student?.group || '';
				return `
					<div class="TrustedManagerItem">
						<div class="TrustedManagerItemInfo">
							<div class="TrustedManagerItemName">${escapeHtml(name)}</div>
							${group ? `<div class="TrustedManagerItemSub">${escapeHtml(group)}</div>` : ''}
						</div>
						<button type="button" class="TrustedManagerRemoveBtn" title="Убрать из доверенных">Убрать</button>
					</div>
				`;
			}).join('');

			body.innerHTML = `
				<div class="TrustedManagerList">
					${itemsHtml}
				</div>
			`;

			body.findAll('div.TrustedManagerItem').forEach((item, idx) => {
				const studId = sortedIds[idx];
				const removeBtn = item.find('button.TrustedManagerRemoveBtn');
				removeBtn.addEventListener('click', async () => {
					removeBtn.disabled = true;
					try {
						await TrustedStudentManager.setTrusted(studId, false);
						if (token !== modalSessionToken || !activeModal) return;
						trustedIds.delete(studId);
						renderTrustedList();
						syncAddDropdown();
						if (typeof ProcessTrustedBadges === 'function') {
							ProcessTrustedBadges(studId, false);
						}
						
						let sync = await AccountSync.send(true);
						if (sync.ok) { syncIcon.setDone(); } else {syncIcon.setFail(); }
					} catch (err) {
						removeBtn.disabled = false;
						warn('Failed to remove trusted student:', err);
					}
				});
			});
		}

		async function loadStudentsIntoModal() {
			renderAddLoading();
			const res = await fetchAllStudents();
			if (token !== modalSessionToken || !activeModal) return;

			if (!res.ok) {
				renderAddError();
				return;
			}

			allStudents = res.list;
			studentById = res.byId;
			mountAddInput();
			renderTrustedList();
		}

		async function bootstrapModal() {
			const hasCity = typeof lastCityId !== 'undefined' && lastCityId !== null;
			const managerReady = typeof TrustedStudentManager !== 'undefined' && TrustedStudentManager.isReady();
			if (!hasCity || !managerReady) {
				isAccountReady = false;
				renderNotReady();
				return;
			}

			isAccountReady = true;
			const studentsPromise = loadStudentsIntoModal();

			try {
				const ids = await TrustedStudentManager.getAllTrusted();
				if (token !== modalSessionToken || !activeModal) return;
				trustedIds.clear();
				for (const id of ids) {
					trustedIds.add(id);
				}
				renderTrustedList();
				syncAddDropdown();
			} catch (err) {
				warn('Failed to load trusted students list:', err);
				renderTrustedList();
			}

			await studentsPromise;
		}

		bootstrapModal();
	}

	window.LoadTrustedWindowManager = LoadTrustedWindowManager;
	window.OpenTrustedManagerModal = OpenTrustedManagerModal;
})();