(() => {
	const REJECTED_DELAY_MS = 800;
	const MATCHED_DELAY_MS = 3300;
	const ERROR_DELAY_MS = 2500;
	const TIMER_TICK_MS = 30;
	const DEFAULT_TIME_SCALE = 1;
	const TIME_SCALE_OPTIONS = [0.25, 0.5, 1, 1.5, 2, 3];

	let activeSession = null;

	function normalizeText(str) {
		return String(str ?? "").trim().replace(/\s+/g, " ").toLowerCase();
	}

	function normalizeDateValue(str) {
		return String(str ?? "").trim().replace(/[./]/g, "-");
	}

	function formatHwDate(raw) {
		if (!raw) return "";
		if (typeof FormatHomeworkFilterDate === "function") {
			return FormatHomeworkFilterDate(raw) || "";
		}
		if (typeof toNormalDateS === "function") {
			return toNormalDateS(raw) || "";
		}
		return String(raw).trim();
	}

	function getMaxAvailableMark() {
		if (typeof Marks !== "undefined" && Array.isArray(Marks) && Marks.length > 0) {
			return Marks.length;
		}
		return null;
	}

	function getAvailableMarks() {
		if (typeof Marks !== "undefined" && Array.isArray(Marks) && Marks.length > 0) {
			return Array.from({ length: Marks.length }, (_, i) => i + 1);
		}
		return Array.from({ length: 12 }, (_, i) => i + 1);
	}

	function getIconSrc(path) {
		if (typeof getIcon === "function") {
			return getIcon(path);
		}
		return path;
	}

	async function checkIsTrusted(hw, trustedChecker) {
		if (typeof trustedChecker === "function") {
			try {
				return Boolean(await trustedChecker(hw));
			} catch (_) {
				return false;
			}
		}

		if (typeof GetStudentID !== "function") return false;
		const cityId = typeof lastCityId !== "undefined" ? lastCityId : null;
		const studentId = GetStudentID(cityId, hw?.id_stud, hw?.fio_stud);
		if (studentId === null) return false;

		if (typeof TrustedStudentManager === "undefined" || !TrustedStudentManager.isReady?.()) {
			return false;
		}

		try {
			return Boolean(await TrustedStudentManager.isTrusted(studentId));
		} catch (_) {
			return false;
		}
	}

	function evaluateSingleCondition(rule, hw, isTrusted) {
		if (!rule) return { passed: true, reason: null };

		switch (rule.type) {
			case "ALL_TRUSTED": {
				const rawMatch = Boolean(isTrusted);
				const passed = rule.negated ? !rawMatch : rawMatch;
				if (passed) return { passed: true, reason: null };
				return {
					passed: false,
					reason: rule.negated
						? "У ученика есть статус \"Доверенного\" (исключено правилом)"
						: "У ученика нет статуса \"Доверенного\""
				};
			}

			case "WHERE_NAME": {
				const list = Array.isArray(rule.values?.a) ? rule.values.a : [];
				const hwName = String(hw?.fio_stud ?? "").trim();
				const hwNameNorm = normalizeText(hwName);
				const rawMatch = list.some(item => {
					const n = normalizeText(item);
					return Boolean(n) && hwNameNorm.includes(n);
				});
				const passed = rule.negated ? !rawMatch : rawMatch;
				if (passed) return { passed: true, reason: null };
				return {
					passed: false,
					reason: rule.negated
						? `ФИО «${hwName}» попадает в исключённый список: ${list.join(", ")}`
						: `ФИО «${hwName || "не указано"}» не попадает в список: ${list.join(", ")}`
				};
			}

			case "WHERE_GROUP": {
				const list = Array.isArray(rule.values?.a) ? rule.values.a : [];
				const hwGroup = String(hw?.group ?? "").trim();
				const hwGroupNorm = normalizeText(hwGroup);
				const rawMatch = list.some(item => normalizeText(item) === hwGroupNorm);
				const passed = rule.negated ? !rawMatch : rawMatch;
				if (passed) return { passed: true, reason: null };
				return {
					passed: false,
					reason: rule.negated
						? `Группа «${hwGroup}» попадает в исключённый список: ${list.join(", ")}`
						: `Группа «${hwGroup || "не указана"}» не попадает в список: ${list.join(", ")}`
				};
			}

			case "WHERE_GIVEN_DATE": {
				const list = Array.isArray(rule.values?.a) ? rule.values.a : [];
				const rawDate = String(hw?.teach_date ?? "").trim();
				const formattedDate = formatHwDate(hw?.teach_date) || "";
				const normFormatted = normalizeDateValue(formattedDate);
				const normRaw = normalizeDateValue(rawDate);
				const rawMatch = list.some(item => {
					const normItem = normalizeDateValue(item);
					return Boolean(normItem) && (normFormatted === normItem || normRaw === normItem);
				});
				const passed = rule.negated ? !rawMatch : rawMatch;
				if (passed) return { passed: true, reason: null };
				const displayDate = formattedDate || rawDate;
				return {
					passed: false,
					reason: rule.negated
						? `Дата выдачи «${displayDate}» попадает в исключённый список: ${list.join(", ")}`
						: `Дата выдачи «${displayDate || "не указана"}» не попадает в список: ${list.join(", ")}`
				};
			}

			default:
				return { passed: true, reason: null };
		}
	}

	function evaluateAllConditions(conditionRules, hw, isTrusted, reviewType) {
		if (reviewType === "requests" && String(hw?.bad_dz) === "0") {
			return {
				matched: false,
				reasons: ["Запрос на пересдачу требует одобрения или отклонения, а не выставления оценки"]
			};
		}

		const list = Array.isArray(conditionRules) ? conditionRules : [];
		const reasons = [];
		for (const rule of list) {
			const res = evaluateSingleCondition(rule, hw, isTrusted);
			if (!res.passed && res.reason && !reasons.includes(res.reason)) {
				reasons.push(res.reason);
			}
		}

		return {
			matched: reasons.length === 0,
			reasons
		};
	}

	function selectMarkForWork(markRule, isTrusted, maxAvailableMark, rng = Math.random) {
		if (!markRule) {
			return { mark: null, note: "Правило оценки не задано" };
		}

		switch (markRule.type) {
			case "SET_FIXED": {
				const mark = Number(markRule.values?.a);
				return { mark, note: "Фиксированная оценка" };
			}

			case "SET_RANDOM_BETWEEN": {
				const a = Number(markRule.values?.a);
				const b = Number(markRule.values?.b);
				const lo = Math.min(a, b);
				const hi = Math.max(a, b);
				if (isTrusted) {
					const mark = (Number.isInteger(maxAvailableMark) && maxAvailableMark > 0)
						? maxAvailableMark
						: hi;
					return { mark, note: "Доверенный ученик — максимальная оценка" };
				}
				const mark = Math.floor(rng() * (hi - lo + 1)) + lo;
				return {
					mark,
					note: lo === hi ? "Фиксированная оценка" : `Случайно из интервала ${lo}–${hi}`
				};
			}

			case "SET_RANDOM_BETWEEN_TRUSTED_IGNORED": {
				const a = Number(markRule.values?.a);
				const b = Number(markRule.values?.b);
				const lo = Math.min(a, b);
				const hi = Math.max(a, b);
				const mark = Math.floor(rng() * (hi - lo + 1)) + lo;
				return {
					mark,
					note: lo === hi ? "Фиксированная оценка" : `Случайно из интервала ${lo}–${hi}`
				};
			}

			default:
				return { mark: null, note: "Неизвестное правило оценки" };
		}
	}

	function conditionsUseTrusted(conditionRules) {
		const list = Array.isArray(conditionRules) ? conditionRules : [];
		return list.some(rule => rule?.type === "ALL_TRUSTED");
	}

	function hasInvalidConditionRule(conditionRules) {
		if (typeof RapidRules === "undefined" || typeof RapidRules.validateRule !== "function") {
			return false;
		}
		const list = Array.isArray(conditionRules) ? conditionRules : [];
		return list.some(rule => !RapidRules.validateRule(rule).valid);
	}

	async function countMatchingWorks(entries, rules, context = {}) {
		const safeEntries = Array.isArray(entries)
			? entries
			: (typeof HWEntries !== "undefined" && Array.isArray(HWEntries) ? HWEntries : []);
		const safeRules = Array.isArray(rules)
			? rules
			: (typeof RapidRules !== "undefined" ? RapidRules.getRules() : []);
		const reviewType = context.reviewType !== undefined
			? context.reviewType
			: (typeof ActiveReview !== "undefined" ? ActiveReview?.type : null);

		const selectionRule = safeRules.find(r => r.category === "SELECTION") || null;
		const conditionRules = safeRules.filter(r => r.category === "CONDITIONS");

		let targetLimit = null;
		if (selectionRule && selectionRule.type !== "ALL") {
			const parsed = Number(selectionRule.values?.a);
			if (Number.isInteger(parsed) && parsed > 0) {
				targetLimit = parsed;
			}
		}

		if (hasInvalidConditionRule(conditionRules)) {
			return {
				total: safeEntries.length,
				matchedByConditions: null,
				willSend: null,
				targetLimit,
				hasInvalidConditions: true
			};
		}

		const needTrusted = conditionsUseTrusted(conditionRules);
		const trustedCache = needTrusted ? new Map() : null;
		const cityId = typeof lastCityId !== "undefined" ? lastCityId : null;
		let matchedByConditions = 0;

		for (const entry of safeEntries) {
			const hw = entry?.hw ?? entry;
			let isTrusted = false;
			if (needTrusted) {
				const studentId = typeof GetStudentID === "function"
					? GetStudentID(cityId, hw?.id_stud, hw?.fio_stud)
					: null;
				const cacheKey = studentId !== null ? studentId : hw;
				if (trustedCache.has(cacheKey)) {
					isTrusted = trustedCache.get(cacheKey);
				} else {
					isTrusted = await checkIsTrusted(hw, context.trustedChecker);
					trustedCache.set(cacheKey, isTrusted);
				}
			}
			const evaluation = evaluateAllConditions(conditionRules, hw, isTrusted, reviewType);
			if (evaluation.matched) {
				matchedByConditions++;
			}
		}

		const willSend = targetLimit !== null
			? Math.min(matchedByConditions, targetLimit)
			: matchedByConditions;

		return {
			total: safeEntries.length,
			matchedByConditions,
			willSend,
			targetLimit,
			hasInvalidConditions: false
		};
	}

	function shuffleArray(items, rng = Math.random) {
		const copy = [...items];
		for (let i = copy.length - 1; i > 0; i--) {
			const j = Math.floor(rng() * (i + 1));
			[copy[i], copy[j]] = [copy[j], copy[i]];
		}
		return copy;
	}

	async function buildExecutionPlan(entries, rules, context = {}) {
		const safeEntries = Array.isArray(entries) ? entries : [];
		const safeRules = Array.isArray(rules) ? rules : [];
		const hwSort = context.hwSort || "oldest";
		const reviewType = context.reviewType || null;
		const rng = typeof context.rng === "function" ? context.rng : Math.random;
		const maxAvailableMark = context.maxAvailableMark !== undefined
			? context.maxAvailableMark
			: getMaxAvailableMark();

		const selectionRule = safeRules.find(r => r.category === "SELECTION") || null;
		const conditionRules = safeRules.filter(r => r.category === "CONDITIONS");
		const markRule = safeRules.find(r => r.category === "MARKS") || null;

		let ordered = [...safeEntries];
		let limit = Infinity;

		if (selectionRule) {
			if (selectionRule.type === "OLDEST") {
				ordered = hwSort === "newest" ? [...safeEntries].reverse() : [...safeEntries];
				limit = Number(selectionRule.values?.a);
			} else if (selectionRule.type === "FIRST") {
				ordered = hwSort === "oldest" ? [...safeEntries].reverse() : [...safeEntries];
				limit = Number(selectionRule.values?.a);
			} else if (selectionRule.type === "RANDOM") {
				ordered = shuffleArray(safeEntries, rng);
				limit = Number(selectionRule.values?.a);
			} else if (selectionRule.type === "ALL") {
				ordered = [...safeEntries];
				limit = Infinity;
			}
		}

		if (!Number.isFinite(limit) || limit < 0) {
			limit = Infinity;
		}

		const steps = [];
		let matchedCount = 0;

		for (const entry of ordered) {
			if (matchedCount >= limit) break;
			const hw = entry?.hw ?? entry;
			const isTrusted = await checkIsTrusted(hw, context.trustedChecker);
			const evaluation = evaluateAllConditions(conditionRules, hw, isTrusted, reviewType);

			if (!evaluation.matched) {
				steps.push({
					entry,
					hw,
					matched: false,
					reasons: evaluation.reasons,
					isTrusted
				});
			} else {
				const markInfo = selectMarkForWork(markRule, isTrusted, maxAvailableMark, rng);
				matchedCount++;
				steps.push({
					entry,
					hw,
					matched: true,
					mark: markInfo.mark,
					markNote: markInfo.note,
					isTrusted
				});
			}
		}

		return {
			steps,
			totalSteps: steps.length,
			plannedMatches: matchedCount,
			targetLimit: Number.isFinite(limit) ? limit : null
		};
	}

	function createEl(tag, className, textContent) {
		const el = document.createElement(tag);
		if (className) el.className = className;
		if (textContent !== undefined && textContent !== null) {
			el.textContent = String(textContent);
		}
		return el;
	}

	function createFieldGroup(className, parts) {
		const group = createEl("div", `${className} RapidWorkFieldGroup`);
		for (const part of parts) {
			group.appendChild(createEl("span", "RapidWorkFieldItem", part));
		}
		return group;
	}

	function triggerFileDownload(url) {
		const normalized = typeof url === "string" ? url.trim() : "";
		if (!normalized || typeof downloadFile !== "function") return;
		downloadFile(normalized);
	}

	function createFileDownloadButton({ className, label, url, activeTitle, disabledTitle }) {
		const normalizedUrl = typeof url === "string" ? url.trim() : "";
		const btn = document.createElement("button");
		btn.type = "button";
		btn.className = className;
		btn.textContent = label;
		if (!normalizedUrl) {
			btn.disabled = true;
			btn.title = disabledTitle;
		} else {
			btn.title = activeTitle;
			btn.setAttribute("url", normalizedUrl);
			btn.addEventListener("click", (e) => {
				e.stopPropagation();
				triggerFileDownload(normalizedUrl);
			});
		}
		return btn;
	}

	function notifyStateChange(session) {
		if (!session) return;
		const callbacks = Array.from(session.wakeCallbacks);
		session.wakeCallbacks.clear();
		for (const cb of callbacks) {
			try {
				cb();
			} catch (_) {}
		}
	}

	function cleanupStepMarkDropdown(session) {
		if (!session) return;
		const wasOpen = Boolean(session.markMenuOpen);
		session.markMenuOpen = false;
		if (session.activeMarkDropdown) {
			const dd = session.activeMarkDropdown;
			session.activeMarkDropdown = null;
			try {
				dd.destroy();
			} catch (_) {}
		}
		if (wasOpen) {
			notifyStateChange(session);
		}
	}

	async function waitForStart(session) {
		while (session && !session.started && !session.cancelled) {
			await new Promise(resolve => {
				session.wakeCallbacks.add(resolve);
			});
		}
		return Boolean(session && session.started && !session.cancelled);
	}

	function syncWorkCardMinHeight(session) {
		const card = session?.ui?.workCard;
		if (!card || !card.isConnected) return;
		const height = Math.ceil(card.getBoundingClientRect().height);
		if (height > session.maxCardHeight) {
			session.maxCardHeight = height;
			card.style.minHeight = `${height}px`;
		}
	}

	async function waitWhilePaused(session, allowStepSkip = false) {
		while (
			session &&
			(session.paused || (allowStepSkip && session.markMenuOpen)) &&
			!session.cancelled &&
			!(allowStepSkip && session.skipStep)
		) {
			await new Promise(resolve => {
				session.wakeCallbacks.add(resolve);
			});
		}
	}

	async function waitWithProgress(session, durationMs, onTick) {
		if (!session || session.cancelled) return false;

		await waitWhilePaused(session, true);
		if (session.cancelled) return false;
		if (session.skipStep) return true;

		if (session.skipWait) {
			onTick?.(1);
			await new Promise(resolve => setTimeout(resolve, 16));
			return !session.cancelled;
		}

		let elapsed = 0;
		let lastTick = Date.now();
		onTick?.(0);

		while (elapsed < durationMs) {
			if (session.cancelled) return false;
			if (session.skipStep) return true;

			if (session.paused || session.markMenuOpen) {
				await waitWhilePaused(session, true);
				if (session.cancelled) return false;
				if (session.skipStep) return true;
				lastTick = Date.now();
			}

			if (session.skipWait) {
				onTick?.(1);
				return !session.cancelled;
			}

			await new Promise(resolve => {
				const timer = setTimeout(() => {
					session.wakeCallbacks.delete(wake);
					resolve();
				}, TIMER_TICK_MS);
				const wake = () => {
					clearTimeout(timer);
					resolve();
				};
				session.wakeCallbacks.add(wake);
			});

			if (session.cancelled) return false;
			if (session.skipStep) return true;

			if (session.paused || session.markMenuOpen) {
				lastTick = Date.now();
				continue;
			}

			if (session.skipWait) {
				onTick?.(1);
				return !session.cancelled;
			}

			const now = Date.now();
			const rawScale = Number(session.timeScale);
			const timeScale = Number.isFinite(rawScale) && rawScale > 0 ? rawScale : DEFAULT_TIME_SCALE;
			elapsed += Math.max(0, now - lastTick) * timeScale;
			lastTick = now;
			onTick?.(Math.min(1, elapsed / durationMs));
		}

		onTick?.(1);
		return !session.cancelled;
	}

	function buildProgressModal(parentWin) {
		const overlay = createEl("div", "RapidProgressOverlay");
		const modal = createEl("div", "RapidProgressModal");

		// Header
		const header = createEl("div", "RapidProgressHeader");
		const title = createEl("h4", "RapidProgressTitle", "Отправка оценок");
		const statePill = createEl("span", "RapidProgressStatePill is-ready", "Подготовка...");
		header.append(title, statePill);

		// Progress section
		const progressSection = createEl("div", "RapidProgressSection");
		const metaRow = createEl("div", "RapidProgressMetaRow");
		const counterText = createEl("span", "RapidProgressCounter", "Подготовка...");
		const percentText = createEl("span", "RapidProgressPercent", "0%");
		metaRow.append(counterText, percentText);

		const track = createEl("div", "RapidProgressTrack");
		const fill = createEl("div", "RapidProgressFill");
		track.appendChild(fill);

		const statsRow = createEl("div", "RapidProgressStats");
		const sentPill = createEl("span", "RapidStatPill is-sent", "Отправлено: 0");
		const skippedPill = createEl("span", "RapidStatPill is-skipped", "Пропущено: 0");
		const errorPill = createEl("span", "RapidStatPill is-error", "Ошибки: 0");
		errorPill.style.display = "none";
		statsRow.append(sentPill, skippedPill, errorPill);

		progressSection.append(metaRow, track, statsRow);

		// Current work card
		const workCard = createEl("div", "RapidProgressWorkCard");
		const workBody = createEl("div", "RapidWorkBody");
		const stepTimerTrack = createEl("div", "RapidStepTimerTrack");
		const stepTimerFill = createEl("div", "RapidStepTimerFill");
		stepTimerTrack.appendChild(stepTimerFill);
		workCard.append(workBody, stepTimerTrack);

		// Controls bar
		const controls = createEl("div", "RapidProgressControls");

		const timingRow = createEl("div", "RapidTimingControls");

		const skipLabel = createEl("label", "RapidSkipToggle");
		const skipCheckbox = document.createElement("input");
		skipCheckbox.type = "checkbox";
		skipCheckbox.className = "RapidSkipCheckbox";
		skipCheckbox.checked = false;
		const skipSlider = createEl("span", "RapidSkipSlider");
		const skipText = createEl("span", "RapidSkipLabel", "Пропустить ожидание");
		skipLabel.append(skipCheckbox, skipSlider, skipText);

		const timeScaleControl = createEl("div", "RapidTimeScaleControl");
		const timeScaleLabel = createEl("span", "RapidTimeScaleLabel", "Скорость:");
		const timeScaleGroup = createEl("div", "RapidTimeScaleGroup");
		timeScaleGroup.setAttribute("role", "group");
		timeScaleGroup.setAttribute("aria-label", "Скорость отправки");

		const timeScaleButtons = TIME_SCALE_OPTIONS.map((scale) => {
			const btn = document.createElement("button");
			btn.type = "button";
			btn.className = scale === DEFAULT_TIME_SCALE ? "RapidTimeScaleBtn is-active" : "RapidTimeScaleBtn";
			btn.dataset.scale = String(scale);
			btn.textContent = `${scale}×`;
			btn.title = `Скорость таймера: ${scale}×`;
			timeScaleGroup.appendChild(btn);
			return btn;
		});

		timeScaleControl.append(timeScaleLabel, timeScaleGroup);
		timingRow.append(skipLabel, timeScaleControl);

		const buttonsWrap = createEl("div", "RapidProgressButtons");

		const pauseBtn = document.createElement("button");
		pauseBtn.type = "button";
		pauseBtn.className = "RapidCtrlBtn is-start";
		pauseBtn.disabled = true;
		const pauseIcon = document.createElement("img");
		pauseIcon.src = getIconSrc("/icons/play.svg");
		pauseIcon.alt = "";
		const pauseText = createEl("span", null, "Старт");
		pauseBtn.append(pauseIcon, pauseText);

		const cancelBtn = document.createElement("button");
		cancelBtn.type = "button";
		cancelBtn.className = "RapidCtrlBtn is-cancel";
		const cancelIcon = document.createElement("img");
		cancelIcon.src = getIconSrc("/icons/cancel.svg");
		cancelIcon.alt = "";
		const cancelText = createEl("span", null, "Отмена");
		cancelBtn.append(cancelIcon, cancelText);

		buttonsWrap.append(pauseBtn, cancelBtn);
		controls.append(timingRow, buttonsWrap);

		modal.append(header, progressSection, workCard, controls);
		overlay.appendChild(modal);
		parentWin.appendChild(overlay);

		return {
			overlay,
			statePill,
			counterText,
			percentText,
			fill,
			sentPill,
			skippedPill,
			errorPill,
			workCard,
			workBody,
			stepTimerTrack,
			stepTimerFill,
			skipCheckbox,
			timeScaleGroup,
			timeScaleButtons,
			pauseBtn,
			pauseIcon,
			pauseText,
			cancelBtn,
			cancelIcon,
			cancelText
		};
	}

	function setCardStateClass(workCard, stateClass) {
		workCard.classList.remove("is-ready", "is-matched", "is-skipped", "is-error", "is-done", "is-cancelled");
		if (stateClass) workCard.classList.add(stateClass);
	}

	function setStatePill(statePill, stateClass, text) {
		statePill.classList.remove("is-ready", "is-running", "is-paused", "is-done", "is-cancelled");
		if (stateClass) statePill.classList.add(stateClass);
		statePill.textContent = text;
	}

	function renderReadyStep(ui, plan) {
		setCardStateClass(ui.workCard, "is-ready");
		ui.stepTimerTrack.style.display = "none";
		ui.workBody.innerHTML = "";

		const readyBox = createEl("div", "RapidReadyBox");
		const badgesRow = createEl("div", "RapidWorkBadgesRow");
		badgesRow.appendChild(createEl("span", "RapidWorkStatusBadge is-ready", "Ожидание запуска"));
		readyBox.appendChild(badgesRow);

		readyBox.appendChild(createEl("div", "RapidReadyTitle", "Готово к отправке оценок"));
		readyBox.appendChild(createFieldGroup("RapidReadyStats", [
			`К отправке: ${plan.plannedMatches}`,
			`Пропустит фильтр: ${Math.max(0, plan.totalSteps - plan.plannedMatches)}`,
			`Всего в очереди: ${plan.totalSteps}`
		]));
		readyBox.appendChild(createEl("div", "RapidReadyHint", "Настройте скорость или нажмите «Старт», чтобы начать отправку."));

		ui.workBody.appendChild(readyBox);
	}

	function renderWorkCardHeader(step, badgeText, badgeClass, options = {}) {
		const frag = document.createDocumentFragment();
		const hw = step.hw || {};

		const badgesRow = createEl("div", "RapidWorkBadgesRow");
		badgesRow.appendChild(createEl("span", `RapidWorkStatusBadge ${badgeClass}`, badgeText));
		if (step.isTrusted) {
			badgesRow.appendChild(createEl("span", "RapidWorkTrustedBadge", "Доверенный ученик"));
		}
		if (options.actionElement) {
			badgesRow.appendChild(options.actionElement);
		}
		frag.appendChild(badgesRow);

		const studentName = String(hw.fio_stud || "Неизвестный ученик").trim();
		frag.appendChild(createEl("div", "RapidWorkStudent", studentName));

		const metaParts = [];
		const groupText = String(hw.group ?? "").trim();
		const specText = String(hw.name_spec ?? "").trim();
		if (groupText) metaParts.push(groupText);
		if (specText) metaParts.push(specText);
		if (metaParts.length > 0) {
			frag.appendChild(createFieldGroup("RapidWorkMeta", metaParts));
		}

		if (hw.theme) {
			frag.appendChild(createEl("div", "RapidWorkTheme", `Тема: ${String(hw.theme).trim()}`));
		}

		const datesParts = [];
		const teachDate = formatHwDate(hw.teach_date);
		const studDate = formatHwDate(hw.stud_date);
		if (teachDate) datesParts.push(`Дата выдачи: ${teachDate}`);
		if (studDate) datesParts.push(`Дата загрузки: ${studDate}`);
		if (datesParts.length > 0) {
			frag.appendChild(createFieldGroup("RapidWorkDates", datesParts));
		}

		const filesRow = createEl("div", "RapidWorkFiles RapidWorkFieldGroup");
		filesRow.appendChild(createFileDownloadButton({
			className: "RapidWorkFileBtn is-teach",
			label: "Задание",
			url: hw.file_teach,
			activeTitle: "Скачать задание",
			disabledTitle: "Файл задания не приложен"
		}));
		filesRow.appendChild(createFileDownloadButton({
			className: "RapidWorkFileBtn is-stud",
			label: "Работа студента",
			url: hw.download_url_stud,
			activeTitle: "Скачать работу студента",
			disabledTitle: "Ученик не приложил файлы"
		}));
		frag.appendChild(filesRow);

		return frag;
	}

	function renderMatchedStep(ui, step, badgeText = "Подходит под фильтр", options = {}) {
		setCardStateClass(ui.workCard, "is-matched");
		ui.workBody.innerHTML = "";

		const skipBtn = document.createElement("button");
		skipBtn.type = "button";
		skipBtn.className = "RapidWorkSkipBtn";
		skipBtn.textContent = "Пропустить";
		if (typeof options.onSkip === "function") {
			skipBtn.addEventListener("click", options.onSkip);
		}

		ui.workBody.appendChild(renderWorkCardHeader(step, badgeText, "is-matched", { actionElement: skipBtn }));

		const callout = createEl("div", "RapidWorkMarkCallout");
		const left = createEl("div", "RapidWorkMarkLabelWrap");
		left.appendChild(createEl("span", "RapidWorkMarkLabel", "Отправляется оценка:"));
		const markNoteEl = createEl("span", "RapidWorkMarkNote", step.markNote || "");
		if (!step.markNote) {
			markNoteEl.style.display = "none";
		}
		left.appendChild(markNoteEl);

		const markPill = document.createElement("button");
		markPill.type = "button";
		markPill.className = "RapidWorkMarkPill";
		markPill.title = "Нажмите, чтобы изменить оценку";
		const markValueEl = createEl("span", "RapidWorkMarkValue", String(step.mark));
		const markCaretEl = createEl("span", "RapidWorkMarkCaret");
		markCaretEl.setAttribute("aria-hidden", "true");
		markCaretEl.style.setProperty("--rapid-icon-url", `url("${getIconSrc("/icons/caret.svg")}")`);
		markPill.append(markValueEl, markCaretEl);

		callout.append(left, markPill);
		ui.workBody.appendChild(callout);

		let markDropdown = null;
		if (typeof AnchorDropdownController !== "undefined" && typeof AnchorDropdownController.register === "function") {
			markDropdown = AnchorDropdownController.register(markPill, {
				trigger: "click",
				CleanDOM: true,
				mountToBody: true,
				YDirectionDownOnly: false
			});
			markDropdown.list.classList.add("RapidMarkPickerList");

			const availableMarks = getAvailableMarks();
			markDropdown.setOptions(
				availableMarks.map((m) => ({
					text: String(m),
					type: "option",
					callBefore: ({ item }) => {
						item.classList.toggle("is-selected", String(step.mark) === String(m));
					}
				}))
			);

			const setDropdownOpenState = (open) => {
				markPill.classList.toggle("is-open", open);
				if (typeof options.onMarkMenuToggle === "function") {
					options.onMarkMenuToggle(open);
				}
			};

			const origOpen = markDropdown.open.bind(markDropdown);
			markDropdown.open = () => {
				if (markPill.disabled) return Promise.resolve();
				return origOpen();
			};

			const origFinishOpen = markDropdown._finishOpen.bind(markDropdown);
			markDropdown._finishOpen = (seq) => {
				const wasOpen = markDropdown.isOpen;
				origFinishOpen(seq);
				if (!wasOpen && markDropdown.isOpen) {
					setDropdownOpenState(true);
				}
			};

			const origClose = markDropdown.close.bind(markDropdown);
			markDropdown.close = () => {
				const wasOpen = markDropdown.isOpen;
				origClose();
				if (wasOpen && !markDropdown.isOpen) {
					setDropdownOpenState(false);
				}
			};

			markDropdown.setOnChoice((choice) => {
				if (markPill.disabled) return;
				const parsed = Number(choice?.value ?? choice?.text);
				if (!Number.isInteger(parsed) || parsed <= 0) return;
				step.mark = parsed;
				step.markNote = "Выбрано вручную";
				markValueEl.textContent = String(parsed);
				markNoteEl.textContent = step.markNote;
				markNoteEl.style.display = "";
				if (typeof options.onMarkChange === "function") {
					options.onMarkChange(parsed);
				}
			});
		}

		ui.stepTimerTrack.style.display = "";
		ui.stepTimerFill.style.width = "0%";

		return { skipBtn, markPill, markDropdown };
	}

	function renderRejectedStep(ui, step) {
		setCardStateClass(ui.workCard, "is-skipped");
		ui.workBody.innerHTML = "";
		ui.workBody.appendChild(renderWorkCardHeader(step, "Пропущено фильтром", "is-skipped"));

		const reasonBox = createEl("div", "RapidWorkReasonBox");
		reasonBox.appendChild(createEl("div", "RapidWorkReasonTitle", "Не подходит под фильтр:"));
		const list = createEl("ul", "RapidWorkReasonList");
		const reasons = Array.isArray(step.reasons) && step.reasons.length > 0
			? step.reasons
			: ["Условия отбора не выполнены"];
		for (const reason of reasons) {
			list.appendChild(createEl("li", null, reason));
		}
		reasonBox.appendChild(list);
		ui.workBody.appendChild(reasonBox);
		ui.stepTimerTrack.style.display = "";
		ui.stepTimerFill.style.width = "0%";
	}

	function renderManuallySkippedStep(ui, step) {
		setCardStateClass(ui.workCard, "is-skipped");
		ui.workBody.innerHTML = "";
		ui.workBody.appendChild(renderWorkCardHeader(step, "Пропущено вручную", "is-skipped"));

		const reasonBox = createEl("div", "RapidWorkReasonBox");
		reasonBox.appendChild(createEl("div", "RapidWorkReasonTitle", "Пропущено пользователем"));
		ui.workBody.appendChild(reasonBox);
		ui.stepTimerTrack.style.display = "none";
	}

	function renderErrorStep(ui, step, errorMessage) {
		setCardStateClass(ui.workCard, "is-error");
		ui.workBody.innerHTML = "";
		ui.workBody.appendChild(renderWorkCardHeader(step, "Ошибка отправки", "is-error"));

		const errBox = createEl("div", "RapidWorkErrorBox");
		errBox.appendChild(createEl("div", "RapidWorkErrorTitle", "Не удалось отправить оценку:"));
		errBox.appendChild(createEl("div", "RapidWorkErrorText", errorMessage));
		ui.workBody.appendChild(errBox);
		ui.stepTimerTrack.style.display = "";
		ui.stepTimerFill.style.width = "0%";
	}

	function renderSummary(ui, { cancelled, totalSteps, sentCount, skippedCount, manualSkippedCount = 0, errorCount, failedItems }) {
		setCardStateClass(ui.workCard, cancelled ? "is-cancelled" : "is-done");
		ui.stepTimerTrack.style.display = "none";
		ui.workBody.innerHTML = "";

		const summaryBox = createEl("div", "RapidSummaryBox");
		let heading;
		if (cancelled) {
			heading = "Отправка остановлена пользователем.";
		} else if (totalSteps === 0) {
			heading = "Подходящих работ не найдено.";
		} else if (sentCount === 0 && errorCount === 0) {
			if (manualSkippedCount > 0) {
				heading = manualSkippedCount === skippedCount
					? "Все подходящие работы пропущены вручную."
					: "Ни одна оценка не отправлена — все подходящие работы пропущены.";
			} else {
				heading = "Подходящих работ не найдено — все работы отброшены фильтром.";
			}
		} else if (errorCount > 0) {
			heading = "Отправка завершена, но при некоторых работах возникли ошибки.";
		} else {
			heading = "Готово! Все подходящие работы обработаны.";
		}
		summaryBox.appendChild(createEl("div", "RapidSummaryTitle", heading));
		const summaryParts = [
			`Отправлено: ${sentCount}`,
			`Пропущено: ${skippedCount}`
		];
		if (errorCount > 0) {
			summaryParts.push(`Ошибки: ${errorCount}`);
		}
		summaryBox.appendChild(createFieldGroup("RapidSummaryStatsText", summaryParts));

		if (Array.isArray(failedItems) && failedItems.length > 0) {
			const errorsList = createEl("div", "RapidSummaryErrors");
			for (const item of failedItems) {
				const row = createEl("div", "RapidSummaryErrorRow");
				row.appendChild(createEl("span", "RapidSummaryErrorStudent", item.student));
				row.appendChild(createEl("span", "RapidSummaryErrorMsg", item.message));
				errorsList.appendChild(row);
			}
			summaryBox.appendChild(errorsList);
		}

		ui.workBody.appendChild(summaryBox);
	}

	function updateProgressUI(ui, { processed, totalSteps, targetLimit, sentCount, skippedCount, errorCount }) {
		const targetNote = targetLimit !== null ? ` (цель: ${targetLimit})` : "";
		ui.counterText.textContent = `Обработано ${processed} из ${totalSteps}${targetNote}`;

		const pct = totalSteps > 0 ? Math.round((processed / totalSteps) * 100) : 100;
		ui.percentText.textContent = `${pct}%`;
		ui.fill.style.width = `${pct}%`;

		ui.sentPill.textContent = `Отправлено: ${sentCount}`;
		ui.skippedPill.textContent = `Пропущено: ${skippedCount}`;
		ui.errorPill.textContent = `Ошибки: ${errorCount}`;
		ui.errorPill.style.display = errorCount > 0 ? "" : "none";
	}

	function closeModal(session = activeSession) {
		if (!session) return;
		cleanupStepMarkDropdown(session);
		if (session.keydownHandler) {
			document.removeEventListener("keydown", session.keydownHandler, true);
			session.keydownHandler = null;
		}
		if (session.ui?.overlay) {
			session.ui.overlay.remove();
		}
		if (activeSession === session) {
			activeSession = null;
		}
	}

	function cancelAndClose() {
		if (!activeSession) return;
		const session = activeSession;
		session.cancelled = true;
		session.paused = false;
		session.running = false;
		notifyStateChange(session);
		closeModal(session);
	}

	function isOpen() {
		return Boolean(activeSession && activeSession.ui?.overlay?.isConnected);
	}

	function isRunning() {
		return Boolean(activeSession && activeSession.running);
	}

	async function start(parentWin, options = {}) {
		if (!parentWin) return null;
		if (activeSession && activeSession.running) return null;
		if (activeSession) closeModal(activeSession);

		if (typeof RapidRules === "undefined") {
			if (typeof Toast !== "undefined") {
				Toast.create("Модуль правил RapidRules не загружен", 3500, {});
			}
			return null;
		}

		const validation = RapidRules.validate();
		if (!validation.valid) {
			if (typeof Toast !== "undefined") {
				Toast.create("Проверьте корректность правил перед отправкой", 3500, {});
			}
			return null;
		}

		const entries = (typeof HWEntries !== "undefined" && Array.isArray(HWEntries))
			? [...HWEntries]
			: [];
		if (entries.length === 0) {
			if (typeof Toast !== "undefined") {
				Toast.create("Нет работ для отправки оценок", 3000, {});
			}
			return null;
		}

		const ui = buildProgressModal(parentWin);
		const session = {
			running: true,
			started: false,
			paused: false,
			cancelled: false,
			finished: false,
			skipWait: false,
			timeScale: DEFAULT_TIME_SCALE,
			maxCardHeight: 0,
			skipStep: false,
			markMenuOpen: false,
			activeMarkDropdown: null,
			ui,
			wakeCallbacks: new Set(),
			keydownHandler: null
		};
		activeSession = session;

		// Ensure "Пропустить ожидание" is always OFF by default on every launch
		ui.skipCheckbox.checked = false;
		session.skipWait = false;
		ui.timeScaleGroup.classList.remove("is-bypassed");

		ui.skipCheckbox.addEventListener("change", () => {
			session.skipWait = Boolean(ui.skipCheckbox.checked);
			ui.timeScaleGroup.classList.toggle("is-bypassed", session.skipWait);
			if (session.skipWait) {
				notifyStateChange(session);
			}
		});

		for (const btn of ui.timeScaleButtons) {
			btn.addEventListener("click", () => {
				if (session.finished || session.cancelled) return;
				const parsed = Number(btn.dataset.scale);
				if (!Number.isFinite(parsed) || parsed <= 0) return;
				session.timeScale = parsed;
				for (const other of ui.timeScaleButtons) {
					other.classList.toggle("is-active", other === btn);
				}
			});
		}

		ui.pauseBtn.addEventListener("click", () => {
			if (!session.running || session.finished || session.cancelled) return;
			if (!session.started) {
				session.started = true;
				ui.pauseBtn.classList.remove("is-start", "is-pulsing");
				ui.pauseBtn.classList.add("is-pause");
				ui.pauseIcon.src = getIconSrc("/icons/pause.svg");
				ui.pauseText.textContent = "Пауза";
				setStatePill(ui.statePill, "is-running", "В процессе");
				notifyStateChange(session);
				return;
			}
			session.paused = !session.paused;
			if (session.paused) {
				ui.pauseIcon.src = getIconSrc("/icons/play.svg");
				ui.pauseText.textContent = "Продолжить";
				setStatePill(ui.statePill, "is-paused", "Пауза");
			} else {
				ui.pauseIcon.src = getIconSrc("/icons/pause.svg");
				ui.pauseText.textContent = "Пауза";
				setStatePill(ui.statePill, "is-running", "В процессе");
			}
			notifyStateChange(session);
		});

		ui.cancelBtn.addEventListener("click", () => {
			if (session.finished || session.cancelled) {
				closeModal(session);
				return;
			}
			if (!session.started) {
				session.cancelled = true;
				notifyStateChange(session);
				return;
			}
			session.cancelled = true;
			session.paused = false;
			ui.cancelBtn.disabled = true;
			ui.pauseBtn.disabled = true;
			const activeSkipBtn = ui.workBody.querySelector(".RapidWorkSkipBtn");
			if (activeSkipBtn) {
				activeSkipBtn.disabled = true;
			}
			const activeMarkPill = ui.workBody.querySelector(".RapidWorkMarkPill");
			if (activeMarkPill) {
				activeMarkPill.disabled = true;
			}
			cleanupStepMarkDropdown(session);
			setStatePill(ui.statePill, "is-cancelled", "Отмена...");
			notifyStateChange(session);
		});

		session.keydownHandler = (e) => {
			if (e.key !== "Escape") return;
			if (activeSession !== session) return;
			e.preventDefault();
			e.stopPropagation();
			if (session.activeMarkDropdown?.isOpen) {
				session.activeMarkDropdown.close();
				return;
			}
			if (!session.started && !session.finished && !session.cancelled) {
				session.cancelled = true;
				notifyStateChange(session);
				return;
			}
			if (session.finished || session.cancelled) {
				closeModal(session);
			}
		};
		document.addEventListener("keydown", session.keydownHandler, true);

		const rules = RapidRules.getRules();
		const plan = await buildExecutionPlan(entries, rules, {
			hwSort: typeof HWSort !== "undefined" ? HWSort : "oldest",
			reviewType: typeof ActiveReview !== "undefined" ? ActiveReview?.type : null,
			maxAvailableMark: getMaxAvailableMark()
		});

		let processed = 0;
		let sentCount = 0;
		let skippedCount = 0;
		let manualSkippedCount = 0;
		let errorCount = 0;
		const failedItems = [];

		if (session.cancelled) {
			session.running = false;
			session.paused = false;
			session.finished = true;
			closeModal(session);
			const cancelledSummary = {
				cancelled: true,
				totalSteps: plan.totalSteps,
				processed: 0,
				sentCount: 0,
				skippedCount: 0,
				manualSkippedCount: 0,
				errorCount: 0,
				failedItems: []
			};
			if (typeof options.onComplete === "function") {
				try {
					options.onComplete(cancelledSummary);
				} catch (err) {
					console.warn("RapidMarkRunner onComplete error:", err);
				}
			}
			return cancelledSummary;
		}

		updateProgressUI(ui, {
			processed,
			totalSteps: plan.totalSteps,
			targetLimit: plan.targetLimit,
			sentCount,
			skippedCount,
			errorCount
		});

		if (plan.totalSteps > 0) {
			renderReadyStep(ui, plan);
			syncWorkCardMinHeight(session);
			setStatePill(ui.statePill, "is-ready", "Готово к запуску");
			ui.pauseBtn.disabled = false;
			ui.pauseBtn.classList.add("is-start", "is-pulsing");

			const didStart = await waitForStart(session);
			if (!didStart || session.cancelled) {
				session.running = false;
				session.paused = false;
				session.finished = true;
				closeModal(session);
				const cancelledSummary = {
					cancelled: true,
					totalSteps: plan.totalSteps,
					processed: 0,
					sentCount: 0,
					skippedCount: 0,
					manualSkippedCount: 0,
					errorCount: 0,
					failedItems: []
				};
				if (typeof options.onComplete === "function") {
					try {
						options.onComplete(cancelledSummary);
					} catch (err) {
						console.warn("RapidMarkRunner onComplete error:", err);
					}
				}
				return cancelledSummary;
			}
		}

		for (const step of plan.steps) {
			if (session.cancelled) break;
			cleanupStepMarkDropdown(session);
			session.skipStep = false;

			await waitWhilePaused(session);
			if (session.cancelled) break;

			if (!step.matched) {
				renderRejectedStep(ui, step);
				syncWorkCardMinHeight(session);
				const okWait = await waitWithProgress(session, REJECTED_DELAY_MS, (progress) => {
					ui.stepTimerFill.style.width = `${Math.round(progress * 100)}%`;
				});
				if (!okWait || session.cancelled) break;
				skippedCount++;
			} else {
				let stepSending = false;
				const { skipBtn, markPill, markDropdown } = renderMatchedStep(ui, step, "Подходит под фильтр", {
					onSkip: () => {
						if (session.cancelled || session.finished || session.skipStep || stepSending) return;
						session.skipStep = true;
						skipBtn.disabled = true;
						markPill.disabled = true;
						cleanupStepMarkDropdown(session);
						notifyStateChange(session);
					},
					onMarkMenuToggle: (open) => {
						session.markMenuOpen = Boolean(open);
						notifyStateChange(session);
					}
				});
				syncWorkCardMinHeight(session);
				session.activeMarkDropdown = markDropdown;

				const okWait = await waitWithProgress(session, MATCHED_DELAY_MS, (progress) => {
					ui.stepTimerFill.style.width = `${Math.round(progress * 100)}%`;
				});
				if (!okWait || session.cancelled) {
					cleanupStepMarkDropdown(session);
					break;
				}

				if (!session.skipStep) {
					await waitWhilePaused(session, true);
					if (session.cancelled) {
						cleanupStepMarkDropdown(session);
						break;
					}
				}

				if (session.skipStep) {
					cleanupStepMarkDropdown(session);
					session.skipStep = false;
					skippedCount++;
					manualSkippedCount++;
					renderManuallySkippedStep(ui, step);
					syncWorkCardMinHeight(session);
					processed++;
					updateProgressUI(ui, {
						processed,
						totalSteps: plan.totalSteps,
						targetLimit: plan.targetLimit,
						sentCount,
						skippedCount,
						errorCount
					});
					continue;
				}

				stepSending = true;
				skipBtn.disabled = true;
				markPill.disabled = true;
				cleanupStepMarkDropdown(session);

				const statusBadge = ui.workBody.querySelector(".RapidWorkStatusBadge");
				if (statusBadge) {
					statusBadge.textContent = "Отправка оценки...";
				}

				let res = null;
				try {
					if (typeof SendWorkApply !== "function") {
						throw new Error("Функция SendWorkApply недоступна");
					}
					res = await SendWorkApply({ ...step.hw }, String(step.mark), "", null);
				} catch (err) {
					res = { ok: false, status: 0, data: null, error: err };
				}

				if (res && res.ok && res.status === 200) {
					sentCount++;
					if (statusBadge) {
						statusBadge.textContent = "Оценка отправлена";
					}
					const markLabel = ui.workBody.querySelector(".RapidWorkMarkLabel");
					if (markLabel) {
						markLabel.textContent = "Отправлена оценка:";
					}
					if (typeof RemoveHomeworkEntryAfterRapidSend === "function") {
						try {
							await RemoveHomeworkEntryAfterRapidSend(step.entry);
						} catch (err) {
							console.warn("RemoveHomeworkEntryAfterRapidSend error:", err);
						}
					}
				} else {
					errorCount++;
					const message = res?.data?.message
						|| res?.error?.message
						|| (res?.status ? `Ошибка сервера (HTTP ${res.status})` : "Ошибка сети");
					failedItems.push({
						student: String(step.hw?.fio_stud || "Неизвестный ученик").trim(),
						message
					});
					renderErrorStep(ui, step, message);
					syncWorkCardMinHeight(session);
					await waitWithProgress(session, ERROR_DELAY_MS, (progress) => {
						ui.stepTimerFill.style.width = `${Math.round(progress * 100)}%`;
					});
				}
			}

			processed++;
			updateProgressUI(ui, {
				processed,
				totalSteps: plan.totalSteps,
				targetLimit: plan.targetLimit,
				sentCount,
				skippedCount,
				errorCount
			});
		}

		cleanupStepMarkDropdown(session);
		session.running = false;
		session.paused = false;
		session.finished = true;

		if (typeof SyncHomeworkViewAfterRapidBatch === "function") {
			try {
				await SyncHomeworkViewAfterRapidBatch();
			} catch (err) {
				console.warn("SyncHomeworkViewAfterRapidBatch error:", err);
			}
		}

		const summary = {
			cancelled: session.cancelled,
			totalSteps: plan.totalSteps,
			processed,
			sentCount,
			skippedCount,
			manualSkippedCount,
			errorCount,
			failedItems
		};

		if (activeSession === session && ui.overlay.isConnected) {
			renderSummary(ui, summary);
			syncWorkCardMinHeight(session);
			if (session.cancelled) {
				setStatePill(ui.statePill, "is-cancelled", "Отменено");
			} else {
				setStatePill(ui.statePill, "is-done", "Завершено");
			}
			ui.pauseBtn.classList.remove("is-start", "is-pulsing");
			ui.pauseBtn.classList.add("is-pause");
			ui.pauseBtn.disabled = true;
			ui.skipCheckbox.disabled = true;
			for (const btn of ui.timeScaleButtons) {
				btn.disabled = true;
			}
			ui.cancelBtn.disabled = false;
			ui.cancelBtn.classList.remove("is-cancel");
			ui.cancelBtn.classList.add("is-close");
			ui.cancelIcon.src = getIconSrc("/icons/close.svg");
			ui.cancelText.textContent = "Закрыть";
		}

		if (typeof options.onComplete === "function") {
			try {
				options.onComplete(summary);
			} catch (err) {
				console.warn("RapidMarkRunner onComplete error:", err);
			}
		}

		return summary;
	}

	window.RapidMarkRunner = {
		start,
		isOpen,
		isRunning,
		cancelAndClose,
		countMatchingWorks,
		_helpers: {
			REJECTED_DELAY_MS,
			MATCHED_DELAY_MS,
			DEFAULT_TIME_SCALE,
			TIME_SCALE_OPTIONS,
			normalizeText,
			normalizeDateValue,
			evaluateSingleCondition,
			evaluateAllConditions,
			selectMarkForWork,
			buildExecutionPlan,
			countMatchingWorks,
			waitWithProgress
		}
	};
})();
