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
				<img src="${getIcon('icons/handshake.svg')}" alt="trusted">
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

		const modal = document.createElement('div');
		modal.className = 'TrustedManagerModal';
		modal.setAttribute('role', 'dialog');
		modal.setAttribute('aria-modal', 'true');

		const header = document.createElement('div');
		header.className = 'TrustedManagerHeader';

		const titleWrap = document.createElement('div');
		titleWrap.className = 'TrustedManagerTitleWrap';

		const icon = document.createElement('img');
		icon.className = 'TrustedManagerIcon';
		icon.src = getIcon('icons/handshake.svg');
		icon.alt = '';

		const title = document.createElement('h3');
		title.textContent = 'Доверенные ученики';

		const countBadge = document.createElement('span');
		countBadge.className = 'TrustedManagerCount';
		countBadge.textContent = '0';

		titleWrap.append(icon, title, countBadge);

		const closeBtn = document.createElement('button');
		closeBtn.type = 'button';
		closeBtn.className = 'TrustedManagerClose';
		closeBtn.title = 'Закрыть';
		const closeImg = document.createElement('img');
		closeImg.src = getIcon('icons/close.svg');
		closeImg.alt = 'Закрыть';
		closeBtn.appendChild(closeImg);

		header.append(titleWrap, closeBtn);

		const addSection = document.createElement('div');
		addSection.className = 'TrustedManagerAddSection';
		
		
		const faqDiv = document.createElement('div');
		faqDiv.className='faqDiv';
		faqDiv.innerHTML = `
			<span> Система доверенного студента позволяет ставить указанным ученикам конкретные отметки в домашних работах автоматически. Для этого - добавьте студента который всегда делает домашку хорошо, зайдите в управление домашними работами и запустите RapidFuzz (это вот этот значок: <img src="${RapidFuzzIcon}">) </span>
		`
		

		const body = document.createElement('div');
		body.className = 'TrustedManagerBody';

		modal.append(header, faqDiv, addSection, body);
		overlay.appendChild(modal);
		document.body.appendChild(overlay);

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
			addSection.innerHTML = '';

			const loadingBar = document.createElement('div');
			loadingBar.className = 'TrustedManagerLoadingBar';

			const m3El = document.createElement('m3loader');

			const label = document.createElement('span');
			label.textContent = 'Загружаем список учеников...';

			loadingBar.append(m3El, label);
			addSection.appendChild(loadingBar);

			if (typeof MaterialLoader === 'function') {
				modalState.loader = new MaterialLoader(m3El, { size: 28, fill: '#22aa90' });
			}
		}

		function renderAddError() {
			destroyLoader();
			destroyDropdown();
			addSection.innerHTML = '';

			const errorRow = document.createElement('div');
			errorRow.className = 'TrustedManagerLoadingBar';

			const text = document.createElement('span');
			text.textContent = 'Не удалось загрузить список учеников';

			const retryBtn = document.createElement('button');
			retryBtn.type = 'button';
			retryBtn.className = 'TrustedManagerRetryBtn';
			retryBtn.textContent = 'Повторить';
			retryBtn.addEventListener('click', () => {
				loadStudentsIntoModal();
			});

			errorRow.append(text, retryBtn);
			addSection.appendChild(errorRow);
		}

		function mountAddInput() {
			destroyLoader();
			destroyDropdown();
			addSection.innerHTML = '';

			
			
			
			const wrap = document.createElement('div');
			wrap.className = 'TrustedManagerAddWrap';

			const addInput = document.createElement('input');
			addInput.type = 'text';
			addInput.className = 'TrustedManagerAddInput';
			addInput.placeholder = 'Найти и добавить ученика...';
			addInput.autocomplete = 'off';

			wrap.appendChild(addInput);
			addSection.appendChild(wrap);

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
			body.innerHTML = '';
			countBadge.textContent = '0';

			const wrap = document.createElement('div');
			wrap.className = 'TrustedManagerEmpty';

			const msg = document.createElement('div');
			msg.textContent = 'Данные аккаунта ещё загружаются. Попробуйте через пару секунд.';

			const retryBtn = document.createElement('button');
			retryBtn.type = 'button';
			retryBtn.className = 'TrustedManagerRetryBtn';
			retryBtn.textContent = 'Повторить';
			retryBtn.style.marginTop = '12px';
			retryBtn.addEventListener('click', () => {
				bootstrapModal();
			});

			wrap.append(msg, retryBtn);
			body.appendChild(wrap);
		}

		function renderTrustedList() {
			if (!isAccountReady) return;
			countBadge.textContent = String(trustedIds.size);
			body.innerHTML = '';

			if (trustedIds.size === 0) {
				const empty = document.createElement('div');
				empty.className = 'TrustedManagerEmpty';
				empty.textContent = 'Список доверенных учеников пока пуст';
				body.appendChild(empty);
				return;
			}

			const listEl = document.createElement('div');
			listEl.className = 'TrustedManagerList';

			const sortedIds = Array.from(trustedIds).sort((a, b) =>
				getDisplayName(a).localeCompare(getDisplayName(b), 'ru', { sensitivity: 'base' })
			);

			for (const studId of sortedIds) {
				const student = studentById.get(studId);
				const item = document.createElement('div');
				item.className = 'TrustedManagerItem';

				const info = document.createElement('div');
				info.className = 'TrustedManagerItemInfo';

				const nameEl = document.createElement('div');
				nameEl.className = 'TrustedManagerItemName';
				nameEl.textContent = student?.fio_stud || formatFallbackName(studId);
				info.appendChild(nameEl);

				if (student?.group) {
					const subEl = document.createElement('div');
					subEl.className = 'TrustedManagerItemSub';
					subEl.textContent = student.group;
					info.appendChild(subEl);
				}

				const removeBtn = document.createElement('button');
				removeBtn.type = 'button';
				removeBtn.className = 'TrustedManagerRemoveBtn';
				removeBtn.title = 'Убрать из доверенных';
				removeBtn.textContent = 'Убрать';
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
					} catch (err) {
						removeBtn.disabled = false;
						warn('Failed to remove trusted student:', err);
					}
				});

				item.append(info, removeBtn);
				listEl.appendChild(item);
			}

			body.appendChild(listEl);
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