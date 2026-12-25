(() => {
	let lastRapidWin = null;
	let lastParentWin = null;
	let unsubscribeRules = null;
	let keydownHandler = null;
	let matchCountRequestId = 0;
	const columnDropdowns = new Map();
	const categoryCardDropdowns = new Map();

	const CATEGORY_REQUIRED_LABELS = {
		SELECTION: "выборку работ",
		MARKS: "правило оценки"
	};

	function getAvailableMarks() {
		if (typeof Marks !== "undefined" && Array.isArray(Marks) && Marks.length > 0) {
			return Array.from({ length: Marks.length }, (_, i) => i + 1);
		}
		return [];
	}

	function getDynamicHomeworkSuggestions(kind) {
		if (typeof HWEntries === "undefined" || !Array.isArray(HWEntries)) return [];

		if (kind === "group") {
			const set = new Set();
			for (const entry of HWEntries) {
				const raw = entry?.hw?.group;
				if (raw === null || raw === undefined) continue;
				const str = String(raw).trim();
				if (str) set.add(str);
			}
			return Array.from(set).sort((a, b) => a.localeCompare(b, "ru"));
		}

		if (kind === "student") {
			const set = new Set();
			for (const entry of HWEntries) {
				const raw = entry?.hw?.fio_stud;
				if (raw === null || raw === undefined) continue;
				const str = String(raw).trim();
				if (str) set.add(str);
			}
			return Array.from(set).sort((a, b) => a.localeCompare(b, "ru"));
		}

		if (kind === "date") {
			const list = [];
			const seen = new Set();
			for (const entry of HWEntries) {
				const raw = entry?.hw?.teach_date;
				if (!raw) continue;
				let formatted = null;
				if (typeof FormatHomeworkFilterDate === "function") {
					formatted = FormatHomeworkFilterDate(raw);
				} else if (typeof toNormalDateS === "function") {
					formatted = toNormalDateS(raw);
				} else {
					formatted = String(raw).trim();
				}
				if (formatted && !seen.has(formatted)) {
					seen.add(formatted);
					list.push(formatted);
				}
			}
			return list;
		}

		return [];
	}

	function destroyCategoryCardDropdowns(category) {
		const list = categoryCardDropdowns.get(category);
		if (!list) return;
		for (const dd of list) {
			try {
				dd.destroy();
			} catch (_) {}
		}
		categoryCardDropdowns.delete(category);
	}

	function destroyAllDropdowns() {
		for (const dd of columnDropdowns.values()) {
			try {
				dd.destroy();
			} catch (_) {}
		}
		columnDropdowns.clear();

		for (const category of Array.from(categoryCardDropdowns.keys())) {
			destroyCategoryCardDropdowns(category);
		}
	}

	function closeAllOpenDropdowns() {
		for (const dd of columnDropdowns.values()) {
			if (dd.isOpen) dd.close();
		}
		for (const list of categoryCardDropdowns.values()) {
			for (const dd of list) {
				if (dd.isOpen) dd.close();
			}
		}
	}

	function hasAnyOpenDropdown() {
		for (const dd of columnDropdowns.values()) {
			if (dd.isOpen) return true;
		}
		for (const list of categoryCardDropdowns.values()) {
			for (const dd of list) {
				if (dd.isOpen) return true;
			}
		}
		return false;
	}

	function cleanupRapidWindow() {
		matchCountRequestId++;
		if (typeof window.RapidMarkRunner?.cancelAndClose === "function") {
			window.RapidMarkRunner.cancelAndClose();
		}
		destroyAllDropdowns();
		if (unsubscribeRules) {
			unsubscribeRules();
			unsubscribeRules = null;
		}
		if (keydownHandler) {
			document.removeEventListener("keydown", keydownHandler, true);
			keydownHandler = null;
		}
		lastRapidWin = null;
		lastParentWin = null;
	}

	function renderDateChips(chipsContainer, ruleId, category, paramKey, items, removeTitle = "Удалить") {
		chipsContainer.innerHTML = "";
		for (const itemStr of items) {
			const chip = document.createElement("span");
			chip.className = "RapidDateChip";

			const textSpan = document.createElement("span");
			textSpan.className = "RapidDateChipText";
			textSpan.textContent = itemStr;

			const removeBtn = document.createElement("button");
			removeBtn.type = "button";
			removeBtn.className = "RapidDateChipRemove";
			removeBtn.title = removeTitle;
			removeBtn.textContent = "×";
			removeBtn.addEventListener("click", (e) => {
				e.stopPropagation();
				const latest = RapidRules.getRuleById(ruleId);
				const cur = Array.isArray(latest?.values?.[paramKey]) ? latest.values[paramKey] : [];
				RapidRules.updateRule(ruleId, paramKey, cur.filter(d => d !== itemStr));
			});

			chip.append(textSpan, removeBtn);
			chipsContainer.appendChild(chip);
		}
	}

	function createDateListControl(rule, param) {
		const suggestionKind = param.suggestionKind || (
			param.type === "groupList" ? "group"
				: param.type === "studentList" ? "student"
					: "date"
		);
		const removeTitle = param.removeTitle || "Удалить";

		const field = document.createElement("div");
		field.className = "RapidDateListField";
		field.dataset.paramKey = param.key;

		const chipsContainer = document.createElement("div");
		chipsContainer.className = "RapidDateChips";

		const inputRow = document.createElement("div");
		inputRow.className = "RapidDateInputRow";

		const input = document.createElement("input");
		input.type = "text";
		input.className = "RapidDateListInput";
		input.autocomplete = "off";
		input.placeholder = param.placeholder || "Выберите или введите значение...";

		const addBtn = document.createElement("button");
		addBtn.type = "button";
		addBtn.className = "RapidDateAddBtn";
		addBtn.title = param.addTitle || "Добавить значение";
		addBtn.textContent = "+";

		inputRow.append(input, addBtn);
		field.append(chipsContainer, inputRow);

		const getCurrentDates = () => {
			const latest = RapidRules.getRuleById(rule.id);
			const val = latest?.values?.[param.key];
			return Array.isArray(val) ? val : [];
		};

		const setDates = (nextDates) => {
			RapidRules.updateRule(rule.id, param.key, nextDates);
		};

		let dd = null;

		const syncOptions = () => {
			if (!dd) return;
			const current = getCurrentDates();
			const currentSet = new Set(current);
			const suggestions = getDynamicHomeworkSuggestions(suggestionKind);
			const allDates = [...suggestions];
			for (const d of current) {
				if (!allDates.includes(d)) allDates.push(d);
			}
			dd.setOptions(allDates.map(text => ({
				text,
				type: "checkbox",
				checked: currentSet.has(text)
			})));
			if (dd.isOpen && typeof dd._position === "function") {
				requestAnimationFrame(() => {
					if (dd.isOpen) dd._position();
				});
			}
		};

		const addDatesFromText = (rawText) => {
			const parts = String(rawText || "")
				.split(/[,;\n]+/)
				.map(s => s.trim())
				.filter(Boolean);
			if (parts.length === 0) return;

			const current = getCurrentDates();
			const next = [...current];
			for (const part of parts) {
				if (!next.includes(part)) next.push(part);
			}
			setDates(next);
			input.value = "";
			syncOptions();
		};

		input.addEventListener("focus", syncOptions);
		input.addEventListener("mousedown", syncOptions);

		dd = AnchorDropdownController.register(input, {
			CleanDOM: true,
			mountToBody: true,
			YDirectionDownOnly: false,
			closeOnCheckbox: false
		});
		dd.list.classList.add("RapidDropdownList");
		syncOptions();

		dd.setOnChoice((choice) => {
			if (!choice) return;
			const dateVal = String(choice.value ?? choice.text ?? "").trim();
			if (!dateVal) return;

			const current = getCurrentDates();
			let next;
			if (choice.checked) {
				next = current.includes(dateVal) ? current : [...current, dateVal];
			} else {
				next = current.filter(d => d !== dateVal);
			}
			setDates(next);

			if (dd.isOpen && typeof dd._position === "function") {
				requestAnimationFrame(() => {
					if (dd.isOpen) dd._position();
				});
			}
		});

		const existingList = categoryCardDropdowns.get(rule.category) || [];
		existingList.push(dd);
		categoryCardDropdowns.set(rule.category, existingList);

		input.addEventListener("keydown", (e) => {
			if (e.key === "Enter") {
				e.preventDefault();
				addDatesFromText(input.value);
			} else if (e.key === "Backspace" && input.value === "") {
				const current = getCurrentDates();
				if (current.length > 0) {
					setDates(current.slice(0, -1));
					syncOptions();
				}
			}
		});

		addBtn.addEventListener("click", (e) => {
			e.stopPropagation();
			addDatesFromText(input.value);
			input.focus();
		});

		field.addEventListener("click", (e) => {
			if (e.target.closest(".RapidDateChipRemove") || e.target.closest(".RapidDateAddBtn")) {
				return;
			}
			input.focus();
		});

		field._syncDateList = (nextDates) => {
			renderDateChips(chipsContainer, rule.id, rule.category, param.key, nextDates, removeTitle);
			if (!dd.isOpen) {
				syncOptions();
			} else if (typeof dd._position === "function") {
				requestAnimationFrame(() => {
					if (dd.isOpen) dd._position();
				});
			}
		};

		const initialDates = Array.isArray(rule.values?.[param.key]) ? rule.values[param.key] : [];
		renderDateChips(chipsContainer, rule.id, rule.category, param.key, initialDates, removeTitle);

		return field;
	}

	function updateRuleCardDateLists(card, rule) {
		if (!card || !rule) return;
		const fields = card.querySelectorAll(":scope > .RapidRuleMainRow .RapidDateListField");
		for (const field of fields) {
			const paramKey = field.dataset.paramKey;
			if (!paramKey) continue;
			const dates = Array.isArray(rule.values?.[paramKey]) ? rule.values[paramKey] : [];
			if (typeof field._syncDateList === "function") {
				field._syncDateList(dates);
			}
		}
	}

	function createParamControl(rule, param) {
		if (
			param.type === "dateList" ||
			param.type === "studentList" ||
			param.type === "groupList" ||
			Array.isArray(param.defaultValue)
		) {
			return createDateListControl(rule, param);
		}

		const currentValue = rule.values?.[param.key] ?? "";

		if (param.type === "mark") {
			const availableMarks = getAvailableMarks();
			if (availableMarks.length > 0) {
				const select = document.createElement("select");
				select.className = "RapidParamSelect";
				select.dataset.paramKey = param.key;

				if (!currentValue || !availableMarks.includes(Number(currentValue))) {
					const placeholderOpt = document.createElement("option");
					placeholderOpt.value = "";
					placeholderOpt.textContent = param.placeholder || "—";
					placeholderOpt.disabled = true;
					placeholderOpt.selected = true;
					select.appendChild(placeholderOpt);
				}

				for (const m of availableMarks) {
					const opt = document.createElement("option");
					opt.value = String(m);
					opt.textContent = String(m);
					if (String(m) === String(currentValue)) {
						opt.selected = true;
					}
					select.appendChild(opt);
				}

				select.addEventListener("change", () => {
					RapidRules.updateRule(rule.id, param.key, select.value);
				});

				return select;
			}
		}

		const input = document.createElement("input");
		input.className = "RapidParamInput";
		input.dataset.paramKey = param.key;
		input.placeholder = param.placeholder || "";
		input.value = currentValue;
		input.autocomplete = "off";

		if (param.type === "number" || param.type === "mark") {
			input.type = "number";
			input.step = "1";
			input.min = String(param.type === "mark" ? 1 : (param.min ?? 1));
			if (param.type === "mark") {
				input.max = "12";
			}
			input.classList.add("RapidParamNumber");
		} else {
			input.type = "text";
			input.classList.add("RapidParamText");
		}

		if (param.type === "group" || param.type === "date" || param.type === "student") {
			const syncOptions = () => {
				const suggestions = getDynamicHomeworkSuggestions(param.type);
				dd.setOptions(suggestions.map(text => ({ text, type: "option" })));
			};

			input.addEventListener("focus", syncOptions);
			input.addEventListener("mousedown", syncOptions);

			const dd = AnchorDropdownController.register(input, {
				CleanDOM: true,
				mountToBody: true,
				YDirectionDownOnly: false
			});
			dd.list.classList.add("RapidDropdownList");
			syncOptions();

			dd.setOnChoice((choice) => {
				const chosenVal = choice?.value ?? choice?.text ?? "";
				RapidRules.updateRule(rule.id, param.key, chosenVal);
			});

			const existingList = categoryCardDropdowns.get(rule.category) || [];
			existingList.push(dd);
			categoryCardDropdowns.set(rule.category, existingList);
		}

		input.addEventListener("input", () => {
			RapidRules.updateRule(rule.id, param.key, input.value);
		});

		return input;
	}

	function createNegationToggle(rule, def) {
		const btn = document.createElement("button");
		btn.type = "button";
		btn.className = "RapidNegateToggle";
		btn.title = "Нажмите, чтобы переключить отрицание";
		btn.textContent = rule.negated ? def.negation.negative : def.negation.positive;
		btn.classList.toggle("is-negated", Boolean(rule.negated));
		btn.addEventListener("click", () => {
			RapidRules.toggleRuleNegated(rule.id);
		});
		return btn;
	}

	function updateRuleCardNegationState(card, rule) {
		if (!card || !rule) return;
		const btn = card.querySelector(":scope > .RapidRuleMainRow .RapidNegateToggle");
		if (!btn) return;
		const def = RapidRules.getRuleDefinition(rule.category, rule.type);
		if (!def?.negation) return;
		btn.textContent = rule.negated ? def.negation.negative : def.negation.positive;
		btn.classList.toggle("is-negated", Boolean(rule.negated));
	}

	function createCombinatorToggle(rule, isSub = false) {
		const btn = document.createElement("button");
		btn.type = "button";
		btn.className = isSub ? "RapidCombinatorToggle is-sub" : "RapidCombinatorToggle";
		btn.dataset.ruleId = rule.id;
		btn.title = "Нажмите, чтобы переключить И / ИЛИ";
		const isOr = rule.combinator === "OR";
		btn.textContent = isOr ? "ИЛИ" : "И";
		btn.classList.toggle("is-or", isOr);
		btn.addEventListener("click", () => {
			RapidRules.toggleRuleCombinator(rule.id);
		});
		return btn;
	}

	function updateRuleCombinatorToggle(btn, rule) {
		if (!btn || !rule) return;
		const isOr = rule.combinator === "OR";
		btn.textContent = isOr ? "ИЛИ" : "И";
		btn.classList.toggle("is-or", isOr);
	}

	function buildRuleMainRow(rule, def) {
		const row = document.createElement("div");
		row.className = "RapidRuleMainRow";

		const body = document.createElement("div");
		body.className = "RapidRuleBody";

		if (def) {
			const paramMap = new Map((def.params || []).map(p => [p.key, p]));
			const tokens = def.text.split(/(%(?:op|[ab])%)/g);

			for (const token of tokens) {
				if (!token) continue;
				if (token === "%op%" && def.negation) {
					body.appendChild(createNegationToggle(rule, def));
					continue;
				}
				const match = token.match(/^%([ab])%$/);
				if (match) {
					const param = paramMap.get(match[1]);
					if (param) {
						body.appendChild(createParamControl(rule, param));
						continue;
					}
				}
				const span = document.createElement("span");
				span.className = "RapidRuleText";
				span.textContent = token;
				body.appendChild(span);
			}
		}

		const removeBtn = document.createElement("button");
		removeBtn.type = "button";
		removeBtn.className = "RapidRemoveRuleBtn";
		removeBtn.title = "Удалить правило";
		removeBtn.textContent = "×";
		removeBtn.addEventListener("click", () => {
			RapidRules.removeRule(rule.id);
		});

		row.append(body, removeBtn);
		return row;
	}

	function createRuleCardElement(rule) {
		const def = RapidRules.getRuleDefinition(rule.category, rule.type);
		const card = document.createElement("div");
		card.className = "RapidRuleCard";
		card.dataset.ruleId = rule.id;

		card.appendChild(buildRuleMainRow(rule, def));
		updateRuleCardValidationState(card, rule);

		if (rule.category === "CONDITIONS") {
			const subWrap = document.createElement("div");
			subWrap.className = "RapidSubConditions";

			const children = Array.isArray(rule.children) ? rule.children : [];
			if (children.length > 0) {
				const subList = document.createElement("div");
				subList.className = "RapidSubConditionsList";

				for (const child of children) {
					const childDef = RapidRules.getRuleDefinition("CONDITIONS", child.type);
					const subItem = document.createElement("div");
					subItem.className = "RapidSubConditionItem";

					const combRow = document.createElement("div");
					combRow.className = "RapidSubCombinatorRow";
					combRow.appendChild(createCombinatorToggle(child, true));

					const subCard = document.createElement("div");
					subCard.className = "RapidSubRuleCard";
					subCard.dataset.ruleId = child.id;
					subCard.appendChild(buildRuleMainRow(child, childDef));
					updateRuleCardValidationState(subCard, child);

					subItem.append(combRow, subCard);
					subList.appendChild(subItem);
				}

				subWrap.appendChild(subList);
			}

			const addSubBtn = document.createElement("button");
			addSubBtn.type = "button";
			addSubBtn.className = "RapidAddSubRuleBtn";
			addSubBtn.textContent = "+ Внутреннее условие";

			const availableDefs = RapidRules.getAvailableForCategory("CONDITIONS");
			const anySubAvailable = availableDefs.some(d =>
				RapidRules.isSubRuleOptionAvailable(rule.id, d.type)
			);
			addSubBtn.disabled = !anySubAvailable;

			const subDD = AnchorDropdownController.register(addSubBtn, {
				CleanDOM: true,
				mountToBody: true,
				closeOnSelect: true
			});
			subDD.list.classList.add("RapidDropdownList");

			subDD.setOptions(availableDefs.map(d => ({
				text: d.previewText,
				type: "option",
				callbackName: d.type,
				callBefore: ({ option }) => {
					option.setVisible(RapidRules.isSubRuleOptionAvailable(rule.id, d.type));
				}
			})));

			subDD.setOnChoice((choice) => {
				if (!choice?.callbackName) return;
				RapidRules.addSubRule(rule.id, choice.callbackName);
			});

			const existingList = categoryCardDropdowns.get("CONDITIONS") || [];
			existingList.push(subDD);
			categoryCardDropdowns.set("CONDITIONS", existingList);

			subWrap.appendChild(addSubBtn);
			card.appendChild(subWrap);
		}

		return card;
	}

	function updateRuleCardValidationState(card, rule) {
		if (!card || !rule) return;
		const res = RapidRules.validateRule(rule);
		card.classList.toggle("is-invalid", !res.valid);
		card.title = res.valid ? "" : res.errors.join("\n");
	}

	function updateColumnHeaderAndFooter(columnEl, category) {
		const meta = RapidRules.getCategoryMeta(category);
		const catRules = RapidRules.getRules(category);
		const isMultiple = RapidRules.canAddMultiple(category);

		const limitBadge = columnEl.querySelector(".RapidLimitBadge");
		if (limitBadge) {
			limitBadge.textContent = isMultiple
				? String(catRules.length)
				: `${catRules.length}/1`;
		}

		const addBtn = columnEl.querySelector(".RapidAddRuleBtn");
		if (addBtn && meta) {
			const isReplace = !isMultiple && catRules.length > 0;
			addBtn.classList.toggle("is-replace", isReplace);
			addBtn.textContent = isReplace
				? (meta.replaceLabel || "Заменить правило")
				: `+ ${meta.addLabel || "Добавить"}`;

			const availableDefs = RapidRules.getAvailableForCategory(category);
			const anyAvailable = availableDefs.some(def =>
				RapidRules.isRuleOptionAvailable(category, def.type)
			);
			addBtn.disabled = !anyAvailable;
		}
	}

	function renderColumn(category) {
		if (!lastRapidWin) return;
		const columnEl = lastRapidWin.querySelector(`.RapidColumn[data-category="${category}"]`);
		if (!columnEl) return;

		destroyCategoryCardDropdowns(category);

		const body = columnEl.querySelector(".RapidColumnBody");
		const meta = RapidRules.getCategoryMeta(category);
		const catRules = RapidRules.getRules(category);

		body.innerHTML = "";

		if (catRules.length === 0) {
			const empty = document.createElement("div");
			empty.className = "RapidEmptyState";
			empty.textContent = meta?.emptyText || "";
			body.appendChild(empty);
		} else {
			for (const rule of catRules) {
				body.appendChild(createRuleCardElement(rule));
			}
		}

		updateColumnHeaderAndFooter(columnEl, category);
	}

	function renderAllColumns() {
		for (const cat of RapidRules.CATEGORIES) {
			renderColumn(cat);
		}
	}

	function makePreviewChip(text, variantClass) {
		const chip = document.createElement("span");
		chip.className = `RapidPreviewChip ${variantClass}`;
		chip.textContent = text;
		return chip;
	}

	function renderFooterPreview() {
		if (!lastRapidWin) return;

		const summary = RapidRules.buildSummary();
		const { parts, validation } = summary;
		const allRules = RapidRules.getRules();

		const resetBtn = lastRapidWin.querySelector(".RapidResetBtn");
		if (resetBtn) {
			resetBtn.disabled = allRules.length === 0;
		}

		const submitBtn = lastRapidWin.querySelector(".RapidSubmitBtn");
		if (submitBtn) {
			const hasEntries = typeof HWEntries !== "undefined" && Array.isArray(HWEntries) && HWEntries.length > 0;
			const isRunnerActive = Boolean(window.RapidMarkRunner?.isRunning?.());
			submitBtn.disabled = !validation.valid || !hasEntries || isRunnerActive;
		}

		const badge = lastRapidWin.querySelector(".RapidValidationBadge");
		if (badge) {
			badge.classList.remove("is-valid", "is-incomplete", "is-error");
			if (validation.valid) {
				badge.textContent = "Готово";
				badge.classList.add("is-valid");
			} else if (validation.errors.length > 0) {
				badge.textContent = validation.errors[0].message || "Проверьте параметры";
				badge.classList.add("is-error");
			} else {
				badge.textContent = "Не завершено";
				badge.classList.add("is-incomplete");
			}
		}

		const content = lastRapidWin.querySelector(".RapidPreviewContent");
		if (!content) return;
		content.innerHTML = "";

		const chipsRow = document.createElement("div");
		chipsRow.className = "RapidPreviewChips";

		const prefix = document.createElement("span");
		prefix.className = "RapidPreviewJoiner";
		prefix.textContent = "Оценить:";
		chipsRow.appendChild(prefix);

		if (parts.selection) {
			chipsRow.appendChild(makePreviewChip(parts.selection, "is-selection"));
		} else {
			chipsRow.appendChild(makePreviewChip("не выбрана выборка", "is-placeholder"));
		}

		const conditionGroups = Array.isArray(parts.conditionGroups)
			? parts.conditionGroups
			: (parts.conditionItems || (parts.conditions || []).map(text => ({ text, negated: false })))
				.map(item => ({
					id: null,
					combinator: item.combinator || "AND",
					text: item.text,
					negated: Boolean(item.negated),
					children: []
				}));

		if (conditionGroups.length > 0) {
			const condJoiner = document.createElement("span");
			condJoiner.className = "RapidPreviewJoiner";
			condJoiner.textContent = "если:";
			chipsRow.appendChild(condJoiner);

			conditionGroups.forEach((group, idx) => {
				if (idx > 0) {
					const joinSpan = document.createElement("span");
					joinSpan.className = "RapidPreviewJoiner";
					joinSpan.textContent = "и";
					chipsRow.appendChild(joinSpan);
				}

				const children = Array.isArray(group.children) ? group.children : [];
				if (children.length === 0) {
					chipsRow.appendChild(
						makePreviewChip(group.text, group.negated ? "is-condition is-negated" : "is-condition")
					);
				} else {
					const groupWrap = document.createElement("span");
					groupWrap.className = "RapidPreviewGroup";

					const openParen = document.createElement("span");
					openParen.className = "RapidPreviewJoiner";
					openParen.textContent = "(";
					groupWrap.appendChild(openParen);

					groupWrap.appendChild(
						makePreviewChip(group.text, group.negated ? "is-condition is-negated" : "is-condition")
					);

					for (const child of children) {
						const isChildOr = child.combinator === "OR";
						const childJoin = document.createElement("span");
						childJoin.className = isChildOr ? "RapidPreviewJoiner is-or" : "RapidPreviewJoiner";
						childJoin.textContent = isChildOr ? "или" : "и";
						groupWrap.appendChild(childJoin);

						groupWrap.appendChild(
							makePreviewChip(child.text, child.negated ? "is-condition is-negated" : "is-condition")
						);
					}

					const closeParen = document.createElement("span");
					closeParen.className = "RapidPreviewJoiner";
					closeParen.textContent = ")";
					groupWrap.appendChild(closeParen);

					chipsRow.appendChild(groupWrap);
				}
			});
		}

		const arrowJoiner = document.createElement("span");
		arrowJoiner.className = "RapidPreviewJoiner";
		arrowJoiner.textContent = "→";
		chipsRow.appendChild(arrowJoiner);

		if (parts.mark) {
			chipsRow.appendChild(makePreviewChip(parts.mark, "is-mark"));
		} else {
			chipsRow.appendChild(makePreviewChip("не выбрана оценка", "is-placeholder"));
		}

		content.appendChild(chipsRow);

		if (!validation.valid) {
			const badgeErrText = validation.errors.length > 0
				? (validation.errors[0].message || "Проверьте параметры")
				: null;
			const messages = [];
			if (validation.missingRequired.length > 0) {
				const missingNames = validation.missingRequired
					.map(cat => CATEGORY_REQUIRED_LABELS[cat] || cat)
					.join(" и ");
				messages.push(`Необходимо выбрать ${missingNames}`);
			}
			for (const err of validation.errors) {
				if (badgeErrText && err.message === badgeErrText) continue;
				if (!messages.includes(err.message)) {
					messages.push(err.message);
				}
			}

			if (messages.length > 0) {
				const errList = document.createElement("div");
				errList.className = "RapidPreviewErrors";
				for (const msg of messages) {
					const item = document.createElement("span");
					item.className = "RapidPreviewErrorItem";
					item.textContent = msg;
					errList.appendChild(item);
				}
				content.appendChild(errList);
			}
		}

		updateMatchCountPreview();
	}

	async function updateMatchCountPreview() {
		if (!lastRapidWin) return;
		const countBadge = lastRapidWin.querySelector(".RapidMatchCountBadge");
		const metaSep = lastRapidWin.querySelector(".RapidMetaSep");
		if (!countBadge) return;

		const reqId = ++matchCountRequestId;
		if (typeof window.RapidMarkRunner?.countMatchingWorks !== "function") {
			countBadge.textContent = "";
			countBadge.style.display = "none";
			if (metaSep) metaSep.style.display = "none";
			return;
		}

		countBadge.style.display = "";
		if (metaSep) metaSep.style.display = "";
		const stats = await window.RapidMarkRunner.countMatchingWorks();
		if (reqId !== matchCountRequestId || !lastRapidWin) return;

		countBadge.classList.remove("is-matched", "is-zero", "is-pending");
		if (stats.total === 0) {
			countBadge.textContent = "Нет работ";
			countBadge.title = "";
			countBadge.classList.add("is-zero");
		} else if (stats.hasInvalidConditions) {
			countBadge.textContent = "Подходит: —";
			countBadge.title = "Заполните все добавленные условия для подсчёта";
			countBadge.classList.add("is-pending");
		} else if (stats.matchedByConditions === 0) {
			countBadge.textContent = `Подходит 0 из ${stats.total}`;
			countBadge.title = "";
			countBadge.classList.add("is-zero");
		} else if (stats.targetLimit !== null && stats.matchedByConditions > stats.targetLimit) {
			countBadge.textContent = `Подходит ${stats.matchedByConditions} из ${stats.total} · оценится ${stats.willSend}`;
			countBadge.title = `По условиям подходит ${stats.matchedByConditions} из ${stats.total}, выборка ограничит отправку до ${stats.willSend}`;
			countBadge.classList.add("is-matched");
		} else {
			countBadge.textContent = `Подходит ${stats.matchedByConditions} из ${stats.total}`;
			countBadge.title = "";
			countBadge.classList.add("is-matched");
		}
	}

	function buildInitialValuesForRule(categoryKey, type) {
		if (categoryKey !== "MARKS") return {};
		const marks = getAvailableMarks();
		if (marks.length === 0) return {};

		const maxMark = String(marks[marks.length - 1]);
		if (type === "SET_FIXED") {
			return { a: maxMark };
		}
		if (type === "SET_RANDOM_BETWEEN" || type === "SET_RANDOM_BETWEEN_TRUSTED_IGNORED") {
			const prevMark = marks.length >= 2 ? String(marks[marks.length - 2]) : String(marks[0]);
			return { a: prevMark, b: maxMark };
		}
		return {};
	}

	function buildRapidWindow(Win) {
		cleanupRapidWindow();

		const rapidWin = document.createElement("div");
		rapidWin.className = "RapidWindow";

		const titleBar = document.createElement("div");
		titleBar.className = "title";

		const h3 = document.createElement("h3");
		h3.textContent = "Выставление отметок по правилам";

		const buttonsDiv = document.createElement('div');
		buttonsDiv.className = "rapidControlBtns"
		
		const fullscreenImg = document.createElement("img");
		fullscreenImg.id = "rapidCloseWin";
		fullscreenImg.src = getIcon("/icons/fullscreen.svg");
		fullscreenImg.title = "Переключить полный экран";
		fullscreenImg.alt = "Переключить полный экран";
		fullscreenImg.addEventListener("click", () => {
			lastData.fullscreenBtn?.click();
			const icon = Win.classList.contains("fullscreen") ? getIcon("/icons/fullscreen_close.svg") : getIcon("/icons/fullscreen.svg");
			if (icon) fullscreenImg.src = icon;
		});

		const closeImg = document.createElement("img");
		closeImg.id = "rapidCloseWin";
		closeImg.src = getIcon("/icons/cancel.svg");
		closeImg.title = "Закрыть";
		closeImg.alt = "Закрыть";
		closeImg.addEventListener("click", () => CloseRapidMark(Win));

		buttonsDiv.append(h3, fullscreenImg);
		buttonsDiv.append(h3, closeImg);
		titleBar.append(h3, buttonsDiv);

		const desc = document.createElement("span");
		desc.className = "RapidDescription";
		desc.textContent = "Эта функция позволяет поставить отметки по установленным вами правилам";

		const divider = document.createElement("span");
		divider.setAttribute("type", "divider");

		const columnsWrap = document.createElement("div");
		columnsWrap.className = "RapidColumns";

		const categories = RapidRules.getCategories();
		categories.forEach((catInfo, index) => {
			const col = document.createElement("div");
			col.className = "RapidColumn";
			col.dataset.category = catInfo.key;

			const header = document.createElement("div");
			header.className = "RapidColumnHeader";

			const stepNum = document.createElement("span");
			stepNum.className = "RapidStepNum";
			stepNum.textContent = String(index + 1);

			const colTitle = document.createElement("h4");
			colTitle.className = "RapidColumnTitle";
			colTitle.textContent = catInfo.data.title;

			const limitBadge = document.createElement("span");
			limitBadge.className = "RapidLimitBadge";

			header.append(stepNum, colTitle, limitBadge);

			const contextSpan = document.createElement("span");
			contextSpan.className = "RapidColumnContext";
			contextSpan.textContent = catInfo.data.context;

			const body = document.createElement("div");
			body.className = "RapidColumnBody";

			const footer = document.createElement("div");
			footer.className = "RapidColumnFooter";

			const addBtn = document.createElement("button");
			addBtn.type = "button";
			addBtn.className = "RapidAddRuleBtn";
			footer.appendChild(addBtn);

			col.append(header, contextSpan, body, footer);
			columnsWrap.appendChild(col);

			const dd = AnchorDropdownController.register(addBtn, {
				CleanDOM: true,
				mountToBody: true,
				closeOnSelect: true
			});
			dd.list.classList.add("RapidDropdownList");

			dd.setOptions(catInfo.rules.map(def => ({
				text: def.previewText,
				type: "option",
				callbackName: def.type,
				callBefore: ({ option }) => {
					option.setVisible(RapidRules.isRuleOptionAvailable(catInfo.key, def.type));
				}
			})));

			dd.setOnChoice((choice) => {
				if (!choice?.callbackName) return;
				const initValues = buildInitialValuesForRule(catInfo.key, choice.callbackName);
				RapidRules.addRule(catInfo.key, choice.callbackName, initValues);
			});

			columnDropdowns.set(catInfo.key, dd);
		});

		const rapidFooter = document.createElement("div");
		rapidFooter.className = "RapidFooter";

		const previewBox = document.createElement("div");
		previewBox.className = "RapidPreviewBox";

		const previewHeader = document.createElement("div");
		previewHeader.className = "RapidPreviewHeader";

		const validationBadge = document.createElement("span");
		validationBadge.className = "RapidValidationBadge";

		const metaSep = document.createElement("span");
		metaSep.className = "RapidMetaSep";
		metaSep.textContent = "·";

		const matchCountBadge = document.createElement("span");
		matchCountBadge.className = "RapidMatchCountBadge";

		previewHeader.append(validationBadge, metaSep, matchCountBadge);

		const previewContent = document.createElement("div");
		previewContent.className = "RapidPreviewContent";

		previewBox.append(previewHeader, previewContent);

		const footerActions = document.createElement("div");
		footerActions.className = "RapidFooterActions";

		const resetBtn = document.createElement("button");
		resetBtn.type = "button";
		resetBtn.className = "RapidResetBtn";
		resetBtn.textContent = "Сбросить";
		resetBtn.addEventListener("click", () => {
			RapidRules.clearRules();
		});

		const submitBtn = document.createElement("button");
		submitBtn.type = "button";
		submitBtn.className = "RapidSubmitBtn";
		submitBtn.textContent = "Отправить оценки";
		submitBtn.addEventListener("click", () => {
			const validation = RapidRules.validate();
			if (!validation.valid) return;

			if (typeof HWEntries === "undefined" || !Array.isArray(HWEntries) || HWEntries.length === 0) {
				if (typeof Toast !== "undefined") {
					Toast.create("Нет работ для отправки оценок", 3000, {});
				}
				return;
			}

			if (typeof window.RapidMarkRunner?.start !== "function") {
				if (typeof Toast !== "undefined") {
					Toast.create("Модуль отправки оценок не загружен", 3000, {});
				}
				return;
			}

			closeAllOpenDropdowns();
			submitBtn.disabled = true;
			window.RapidMarkRunner.start(Win, {
				onComplete: () => {
					if (lastRapidWin) {
						renderAllColumns();
						renderFooterPreview();
					}
				}
			});
		});

		footerActions.append(resetBtn, submitBtn);
		rapidFooter.append(previewBox, footerActions);

		rapidWin.append(titleBar, desc, divider, columnsWrap, rapidFooter);
		Win.appendChild(rapidWin);

		lastRapidWin = rapidWin;
		lastParentWin = Win;

		unsubscribeRules = RapidRules.subscribe(({ action, category, rule }) => {
			if (!lastRapidWin) return;
			if (action === "update" && rule) {
				const card = lastRapidWin.querySelector(
					`.RapidRuleCard[data-rule-id="${rule.id}"], .RapidSubRuleCard[data-rule-id="${rule.id}"]`
				);
				const combBtn = lastRapidWin.querySelector(`.RapidCombinatorToggle[data-rule-id="${rule.id}"]`);
				updateRuleCardValidationState(card, rule);
				updateRuleCardNegationState(card, rule);
				updateRuleCardDateLists(card, rule);
				updateRuleCombinatorToggle(combBtn, rule);
				renderFooterPreview();
				return;
			}
			if (action === "clear" && !category) {
				renderAllColumns();
				renderFooterPreview();
				return;
			}
			if (category) {
				renderColumn(category);
			} else {
				renderAllColumns();
			}
			renderFooterPreview();
		});

		keydownHandler = (e) => {
			if (e.key !== "Escape") return;
			if (!lastParentWin || !lastParentWin.isConnected) return;
			if (!lastParentWin.classList.contains("RapidShown")) return;
			if (window.RapidMarkRunner?.isOpen?.()) return;
			if (hasAnyOpenDropdown()) return;
			CloseRapidMark(lastParentWin);
		};
		document.addEventListener("keydown", keydownHandler, true);

		renderAllColumns();
		renderFooterPreview();
		
		Toast.create("На первых тестах всё работает как надо, но пожалуйста учитывайте, функция сложна в реализации, я мог что-то пропустить", 6000, {});
	}

	function isRapidMarkOpen() {
		if (window.RapidMarkRunner?.isOpen?.()) return true;
		if (lastParentWin && lastParentWin.isConnected && lastParentWin.classList.contains("RapidShown")) {
			return true;
		}
		return Boolean(document.querySelector("div.CustomHWDiv.RapidShown"));
	}

	function clearCustomHWHotkeyState() {
		document.body.classList.remove("ShiftW");
		document.body.classList.remove("ShiftV");
		if (typeof HwFastMarkStop === "function") {
			HwFastMarkStop();
		}
	}

	function OpenRapidMark(Win) {
		if (!Win) return;
		clearCustomHWHotkeyState();

		if (lastRapidWin && lastRapidWin.isConnected && lastRapidWin.parentElement === Win) {
			Win.classList.add("RapidShown");
			renderAllColumns();
			renderFooterPreview();
			return;
		}

		Win.classList.add("RapidShown");
		buildRapidWindow(Win);
	}

	function CloseRapidMark(Win = lastParentWin) {
		closeAllOpenDropdowns();
		if (Win) {
			Win.classList.remove("RapidShown");
		}
	}

	window.OpenRapidMark = OpenRapidMark;
	window.CloseRapidMark = CloseRapidMark;
	window.IsRapidMarkOpen = isRapidMarkOpen;
	window.CleanupRapidMark = cleanupRapidWindow;
	window.RefreshRapidMarkPreview = () => {
		if (lastRapidWin && lastRapidWin.isConnected) {
			renderFooterPreview();
		}
	};
})();
