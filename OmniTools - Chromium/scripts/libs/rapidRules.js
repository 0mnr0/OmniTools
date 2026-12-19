(() => {
	const CATEGORIES = ["SELECTION", "CONDITIONS", "MARKS"];
	const COMBINATORS = { AND: "AND", OR: "OR" };

	const AvailableRules = {
		SELECTION: {
			data: {
				title: "Выборка работ",
				context: "Кому поставить оценку:",
				emptyText: "Выберите, каким работам выставлять оценки",
				addLabel: "Выбрать правило",
				replaceLabel: "Заменить правило",
				canBeMultipleRules: false,
				required: true
			},

			OLDEST: {
				type: "OLDEST",
				text: "%a% старым загруженным работам",
				previewText: "Указанному кол-ву работ (начиная со старых)",
				params: [
					{ key: "a", type: "number", min: 1, defaultValue: 1, placeholder: "Кол-во" }
				]
			},
			FIRST: {
				type: "FIRST",
				text: "%a% недавним работам",
				previewText: "Указанному кол-ву работ (начиная с новых)",
				params: [
					{ key: "a", type: "number", min: 1, defaultValue: 1, placeholder: "Кол-во" }
				]
			},
			RANDOM: {
				type: "RANDOM",
				text: "%a% случайным работам",
				previewText: "Указанному кол-ву работ (выбирая случайно)",
				params: [
					{ key: "a", type: "number", min: 1, defaultValue: 1, placeholder: "Кол-во" }
				]
			},
			ALL: {
				type: "ALL",
				text: "всем работам",
				previewText: "Всем работам",
				params: []
			}
		},

		CONDITIONS: {
			data: {
				title: "Условия",
				context: "При условии:",
				emptyText: "Без дополнительных условий (применится ко всем работам выборки)",
				addLabel: "Добавить условие",
				canBeMultipleRules: true,
				required: false
			},

			ALL_TRUSTED: {
				type: "ALL_TRUSTED",
				text: "%op% надёжности",
				previewText: "Статус надёжного ученика (есть / нет)",
				params: [],
				negation: {
					positive: "есть статус",
					negative: "нет статуса",
					defaultNegated: false
				},
				unique: true
			},
			WHERE_NAME: {
				type: "WHERE_NAME",
				text: "имя %op% %a%",
				previewText: "Где имя ученика",
				params: [
					{
						key: "a",
						type: "studentList",
						suggestionKind: "student",
						defaultValue: [],
						placeholder: "Выберите или введите ФИО...",
						addTitle: "Добавить ученика",
						removeTitle: "Удалить ученика",
						emptyError: "Добавьте хотя бы одного ученика"
					}
				],
				negation: {
					positive: "попадает в список:",
					negative: "не попадает в список:",
					defaultNegated: false
				}
			},
			WHERE_GROUP: {
				type: "WHERE_GROUP",
				text: "группа %op% %a%",
				previewText: "Где группа",
				params: [
					{
						key: "a",
						type: "groupList",
						suggestionKind: "group",
						defaultValue: [],
						placeholder: "Выберите или введите группу...",
						addTitle: "Добавить группу",
						removeTitle: "Удалить группу",
						emptyError: "Добавьте хотя бы одну группу"
					}
				],
				negation: {
					positive: "попадает в список:",
					negative: "не попадает в список:",
					defaultNegated: false
				}
			},
			WHERE_GIVEN_DATE: {
				type: "WHERE_GIVEN_DATE",
				text: "дата выдачи задания %op% %a%",
				previewText: "Где дата выдачи задания",
				params: [
					{
						key: "a",
						type: "dateList",
						suggestionKind: "date",
						defaultValue: [],
						placeholder: "Выберите или введите дату...",
						addTitle: "Добавить дату",
						removeTitle: "Удалить дату",
						emptyError: "Добавьте хотя бы одну дату"
					}
				],
				negation: {
					positive: "попадает в список:",
					negative: "не попадает в список:",
					defaultNegated: false
				}
			}
		},

		MARKS: {
			data: {
				title: "Оценка",
				context: "Поставить оценку:",
				emptyText: "Выберите способ выставления оценки",
				addLabel: "Выбрать оценку",
				replaceLabel: "Заменить оценку",
				canBeMultipleRules: false,
				required: true
			},

			SET_FIXED: {
				type: "SET_FIXED",
				text: 'выставить оценку %a%',
				previewText: "Выставить указанную оценку",
				params: [
					{ key: "a", type: "mark", defaultValue: "", placeholder: "Оценка" }
				]
			},
			SET_RANDOM_BETWEEN: {
				type: "SET_RANDOM_BETWEEN",
				text: 'случайно между %a% и %b% (надёжным — максимум)',
				previewText: "Выставить случайно из указанного интервала (надёжный ученик всё равно получит максимальную оценку)",
				params: [
					{ key: "a", type: "mark", defaultValue: "", placeholder: "От" },
					{ key: "b", type: "mark", defaultValue: "", placeholder: "До" }
				]
			},
			SET_RANDOM_BETWEEN_TRUSTED_IGNORED: {
				type: "SET_RANDOM_BETWEEN_TRUSTED_IGNORED",
				text: 'случайно между %a% и %b% (включая надёжных)',
				previewText: "Выставить случайно из указанного интервала (включая надёжных учеников)",
				params: [
					{ key: "a", type: "mark", defaultValue: "", placeholder: "От" },
					{ key: "b", type: "mark", defaultValue: "", placeholder: "До" }
				]
			}
		}
	};

	let rules = [];
	let nextRuleId = 0;
	const listeners = new Set();

	function isListParam(param) {
		return (
			param?.type === "dateList" ||
			param?.type === "studentList" ||
			param?.type === "groupList" ||
			Array.isArray(param?.defaultValue)
		);
	}

	function normalizeListValue(raw) {
		const parts = Array.isArray(raw)
			? raw
			: (typeof raw === "string" ? raw.split(/[,;\n]+/) : []);
		const seen = new Set();
		const result = [];
		for (const item of parts) {
			if (item === null || item === undefined) continue;
			const trimmed = String(item).trim();
			if (!trimmed || seen.has(trimmed)) continue;
			seen.add(trimmed);
			result.push(trimmed);
		}
		return result;
	}

	function cloneValues(values) {
		if (!values) return {};
		const copy = {};
		for (const [key, val] of Object.entries(values)) {
			copy[key] = Array.isArray(val) ? [...val] : val;
		}
		return copy;
	}

	function normalizeCombinator(val) {
		return val === COMBINATORS.OR ? COMBINATORS.OR : COMBINATORS.AND;
	}

	function findRuleRef(id) {
		for (let i = 0; i < rules.length; i++) {
			const rule = rules[i];
			if (rule.id === id) {
				return { rule, parent: null, index: i, list: rules };
			}
			if (Array.isArray(rule.children)) {
				for (let j = 0; j < rule.children.length; j++) {
					const child = rule.children[j];
					if (child.id === id) {
						return { rule: child, parent: rule, index: j, list: rule.children };
					}
				}
			}
		}
		return null;
	}

	function cloneRule(rule) {
		if (!rule) return null;
		return {
			...rule,
			values: cloneValues(rule.values),
			value: Array.isArray(rule.value) ? [...rule.value] : rule.value,
			combinator: normalizeCombinator(rule.combinator),
			children: Array.isArray(rule.children) ? rule.children.map(cloneRule) : []
		};
	}

	function syncLegacyValue(rule, def) {
		const params = def?.params || [];
		if (params.length === 0) {
			rule.value = undefined;
		} else if (params.length === 1) {
			const val = rule.values[params[0].key];
			rule.value = Array.isArray(val) ? [...val] : val;
		} else {
			rule.value = params.map(p => {
				const val = rule.values[p.key];
				return Array.isArray(val) ? [...val] : val;
			});
		}
	}

	function emit(event) {
		const payload = {
			...event,
			rule: event.rule ? cloneRule(event.rule) : null
		};
		for (const fn of listeners) {
			try {
				fn(payload);
			} catch (err) {
				console.warn("RapidRules subscriber error:", err);
			}
		}
	}

	function getCategoryMeta(category) {
		return AvailableRules[category]?.data || null;
	}

	function getAvailableForCategory(category) {
		const group = AvailableRules[category];
		if (!group) return [];
		return Object.entries(group)
			.filter(([key]) => key !== "data")
			.map(([, def]) => def);
	}

	function getRuleDefinition(category, type) {
		const group = AvailableRules[category];
		if (!group || !type || type === "data") return null;
		return group[type] || null;
	}

	function canAddMultiple(category) {
		const data = getCategoryMeta(category);
		return Boolean(data?.canBeMultipleRules ?? data?.canBeMutipleRules);
	}

	function isRuleOptionAvailable(category, type) {
		const def = getRuleDefinition(category, type);
		if (!def) return false;

		const existing = rules.filter(r => r.category === category);
		if (!canAddMultiple(category)) {
			return !existing.some(r => r.type === type);
		}
		if (def.unique) {
			return !existing.some(r => r.type === type);
		}
		return true;
	}

	function getCategories() {
		return CATEGORIES.map(key => ({
			key,
			data: getCategoryMeta(key),
			rules: getAvailableForCategory(key)
		}));
	}

	function getRules(category = null) {
		const list = category
			? rules.filter(r => r.category === category)
			: rules;
		return list.map(cloneRule);
	}

	function getRuleById(id) {
		const ref = findRuleRef(id);
		return ref ? cloneRule(ref.rule) : null;
	}

	function buildInitialRuleValues(def, initialValues = {}) {
		const values = {};
		for (const param of def.params || []) {
			const hasInit = initialValues && Object.prototype.hasOwnProperty.call(initialValues, param.key);
			const initVal = hasInit ? initialValues[param.key] : param.defaultValue;
			if (isListParam(param)) {
				values[param.key] = normalizeListValue(initVal);
			} else {
				values[param.key] = initVal !== undefined && initVal !== null ? String(initVal) : "";
			}
		}
		return values;
	}

	function isSubRuleOptionAvailable(parentId, type) {
		const ref = findRuleRef(parentId);
		if (!ref || ref.parent !== null || ref.rule.category !== "CONDITIONS") return false;
		const def = getRuleDefinition("CONDITIONS", type);
		if (!def) return false;
		return ref.rule.type !== type && !(ref.rule.children || []).some(c => c.type === type);
	}

	function addRule(category, type, initialValues = {}, options = {}) {
		const def = getRuleDefinition(category, type);
		if (!def) return null;

		if (def.unique && canAddMultiple(category)) {
			const existingUnique = rules.find(r => r.category === category && r.type === type);
			if (existingUnique) return cloneRule(existingUnique);
		}

		const values = buildInitialRuleValues(def, initialValues);

		const newRule = {
			id: `rapid_rule_${++nextRuleId}`,
			category,
			type,
			values,
			value: undefined,
			negated: def.negation
				? Boolean(options?.negated ?? def.negation.defaultNegated ?? false)
				: false,
			combinator: normalizeCombinator(options?.combinator),
			children: []
		};
		syncLegacyValue(newRule, def);

		if (!canAddMultiple(category)) {
			const idx = rules.findIndex(r => r.category === category);
			if (idx !== -1) {
				rules[idx] = newRule;
				emit({ action: "replace", category, rule: newRule, parentId: null });
				return cloneRule(newRule);
			}
		}

		rules.push(newRule);
		emit({ action: "add", category, rule: newRule, parentId: null });
		return cloneRule(newRule);
	}

	function addSubRule(parentId, type, initialValues = {}, options = {}) {
		const ref = findRuleRef(parentId);
		if (!ref || ref.parent !== null || ref.rule.category !== "CONDITIONS") return null;

		const def = getRuleDefinition("CONDITIONS", type);
		if (!def) return null;

		if (!Array.isArray(ref.rule.children)) {
			ref.rule.children = [];
		}

		if (ref.rule.type === type || ref.rule.children.some(c => c.type === type)) {
			return null;
		}

		const values = buildInitialRuleValues(def, initialValues);

		const childRule = {
			id: `rapid_rule_${++nextRuleId}`,
			parentId: ref.rule.id,
			category: "CONDITIONS",
			type,
			values,
			value: undefined,
			negated: def.negation
				? Boolean(options?.negated ?? def.negation.defaultNegated ?? false)
				: false,
			combinator: normalizeCombinator(options?.combinator),
			children: []
		};
		syncLegacyValue(childRule, def);

		ref.rule.children.push(childRule);
		emit({ action: "add", category: "CONDITIONS", rule: childRule, parentId: ref.rule.id });
		return cloneRule(childRule);
	}

	function setRuleCombinator(id, combinator) {
		const ref = findRuleRef(id);
		if (!ref || ref.parent === null || ref.rule.category !== "CONDITIONS") return null;

		ref.rule.combinator = normalizeCombinator(combinator);
		emit({
			action: "update",
			category: ref.rule.category,
			rule: ref.rule,
			parentId: ref.parent.id
		});
		return cloneRule(ref.rule);
	}

	function toggleRuleCombinator(id) {
		const ref = findRuleRef(id);
		if (!ref || ref.parent === null || ref.rule.category !== "CONDITIONS") return null;

		return setRuleCombinator(id, ref.rule.combinator === COMBINATORS.OR ? COMBINATORS.AND : COMBINATORS.OR);
	}

	function setRuleNegated(id, negated) {
		const ref = findRuleRef(id);
		if (!ref) return null;
		const def = getRuleDefinition(ref.rule.category, ref.rule.type);
		if (!def?.negation) return null;

		ref.rule.negated = Boolean(negated);
		emit({
			action: "update",
			category: ref.rule.category,
			rule: ref.rule,
			parentId: ref.parent?.id || null
		});
		return cloneRule(ref.rule);
	}

	function toggleRuleNegated(id) {
		const ref = findRuleRef(id);
		if (!ref) return null;
		const def = getRuleDefinition(ref.rule.category, ref.rule.type);
		if (!def?.negation) return null;

		return setRuleNegated(id, !ref.rule.negated);
	}

	function updateRule(id, paramKey, rawValue) {
		const ref = findRuleRef(id);
		if (!ref) return null;
		const def = getRuleDefinition(ref.rule.category, ref.rule.type);
		if (!def) return null;

		const param = (def.params || []).find(p => p.key === paramKey);
		if (!param) return null;

		if (isListParam(param)) {
			ref.rule.values[paramKey] = normalizeListValue(rawValue);
		} else {
			ref.rule.values[paramKey] = rawValue !== undefined && rawValue !== null ? String(rawValue) : "";
		}
		syncLegacyValue(ref.rule, def);
		emit({
			action: "update",
			category: ref.rule.category,
			rule: ref.rule,
			parentId: ref.parent?.id || null
		});
		return cloneRule(ref.rule);
	}

	function removeRule(id) {
		const ref = findRuleRef(id);
		if (!ref) return false;
		const [removed] = ref.list.splice(ref.index, 1);
		emit({
			action: "remove",
			category: removed.category,
			rule: removed,
			parentId: ref.parent?.id || null
		});
		return true;
	}

	function clearRules(category = null) {
		if (category) {
			const hadAny = rules.some(r => r.category === category);
			if (!hadAny) return;
			rules = rules.filter(r => r.category !== category);
			emit({ action: "clear", category, rule: null });
			return;
		}
		if (rules.length === 0) return;
		rules = [];
		emit({ action: "clear", category: null, rule: null });
	}

	function formatRuleText(rule) {
		const def = getRuleDefinition(rule?.category, rule?.type);
		if (!def) return "";
		return def.text.replace(/%(op|[ab])%/g, (_, key) => {
			if (key === "op") {
				if (!def.negation) return "";
				return rule.negated ? def.negation.negative : def.negation.positive;
			}
			const val = rule.values?.[key];
			if (Array.isArray(val)) {
				return val.length > 0 ? val.join(", ") : "___";
			}
			if (val === undefined || val === null || String(val).trim() === "") {
				return "___";
			}
			return String(val).trim();
		});
	}

	function formatConditionBlockText(rule) {
		const base = formatRuleText(rule);
		if (!Array.isArray(rule?.children) || rule.children.length === 0) {
			return base;
		}
		let expr = base;
		for (const child of rule.children) {
			const childText = formatRuleText(child);
			if (!childText) continue;
			const joiner = child.combinator === COMBINATORS.OR ? " или " : " и ";
			expr += joiner + childText;
		}
		return `(${expr})`;
	}

	function validateRule(rule) {
		const def = getRuleDefinition(rule?.category, rule?.type);
		if (!def) {
			return { valid: false, errors: ["Неизвестный тип правила"] };
		}

		const errors = [];
		const params = def.params || [];

		for (const param of params) {
			const raw = rule.values?.[param.key];

			if (isListParam(param)) {
				if (!Array.isArray(raw) || raw.length === 0) {
					errors.push(param.emptyError || "Добавьте хотя бы одно значение");
				}
				continue;
			}

			const trimmed = raw !== undefined && raw !== null ? String(raw).trim() : "";

			if (!trimmed) {
				errors.push(`Заполните поле «${param.placeholder || param.key}»`);
				continue;
			}

			if (param.type === "number" || param.type === "mark") {
				const num = Number(trimmed);
				const minVal = param.type === "mark" ? 1 : (param.min ?? 1);
				if (!Number.isInteger(num) || num < minVal) {
					errors.push(`Поле «${param.placeholder || param.key}» должно быть целым числом не меньше ${minVal}`);
				}
			}
		}

		if (
			(rule.type === "SET_RANDOM_BETWEEN" || rule.type === "SET_RANDOM_BETWEEN_TRUSTED_IGNORED") &&
			errors.length === 0
		) {
			const from = Number(String(rule.values?.a ?? "").trim());
			const to = Number(String(rule.values?.b ?? "").trim());
			if (Number.isFinite(from) && Number.isFinite(to) && from > to) {
				errors.push("Минимальная оценка не может быть больше максимальной");
			}
		}

		return { valid: errors.length === 0, errors };
	}

	function validate() {
		const missingRequired = [];
		const errors = [];

		for (const category of CATEGORIES) {
			const meta = getCategoryMeta(category);
			const catRules = rules.filter(r => r.category === category);
			if (meta?.required && catRules.length === 0) {
				missingRequired.push(category);
			}
			for (const rule of catRules) {
				const res = validateRule(rule);
				if (!res.valid) {
					for (const msg of res.errors) {
						errors.push({ ruleId: rule.id, parentId: null, category, message: msg });
					}
				}
				if (Array.isArray(rule.children)) {
					for (const child of rule.children) {
						const childRes = validateRule(child);
						if (!childRes.valid) {
							for (const msg of childRes.errors) {
								errors.push({ ruleId: child.id, parentId: rule.id, category, message: msg });
							}
						}
					}
				}
			}
		}

		return {
			valid: missingRequired.length === 0 && errors.length === 0,
			errors,
			missingRequired
		};
	}

	function buildSummary() {
		const selectionRule = rules.find(r => r.category === "SELECTION") || null;
		const conditionRules = rules.filter(r => r.category === "CONDITIONS");
		const markRule = rules.find(r => r.category === "MARKS") || null;

		const conditionGroups = conditionRules.map(r => ({
			id: r.id,
			combinator: normalizeCombinator(r.combinator),
			text: formatRuleText(r),
			negated: Boolean(r.negated),
			children: (r.children || []).map(c => ({
				id: c.id,
				combinator: normalizeCombinator(c.combinator),
				text: formatRuleText(c),
				negated: Boolean(c.negated)
			}))
		}));

		const conditionItems = conditionRules
			.map(r => ({
				text: formatConditionBlockText(r),
				negated: Boolean(r.negated),
				combinator: normalizeCombinator(r.combinator)
			}))
			.filter(item => Boolean(item.text));

		const parts = {
			selection: selectionRule ? formatRuleText(selectionRule) : null,
			conditions: conditionItems.map(item => item.text),
			conditionItems,
			conditionGroups,
			mark: markRule ? formatRuleText(markRule) : null
		};

		const validation = validate();
		const segments = [];
		if (parts.selection) {
			segments.push(`Поставить оценку: ${parts.selection}`);
		}
		if (conditionItems.length > 0) {
			segments.push(`при условии: ${conditionItems.map(item => item.text).join(" и ")}`);
		}
		if (parts.mark) {
			segments.push(parts.mark);
		}

		const text = segments.length > 0
			? segments.join(" • ")
			: "Выберите правила в столбцах выше, чтобы собрать сценарий выставления оценок.";

		return { parts, text, validation };
	}

	function subscribe(fn) {
		if (typeof fn !== "function") return () => {};
		listeners.add(fn);
		return () => listeners.delete(fn);
	}

	const RapidRules = {
		CATEGORIES,
		COMBINATORS,
		AvailableRules,
		getCategories,
		getCategoryMeta,
		getAvailableForCategory,
		getRuleDefinition,
		canAddMultiple,
		isRuleOptionAvailable,
		isSubRuleOptionAvailable,
		getRules,
		getRuleById,
		addRule,
		addSubRule,
		updateRule,
		setRuleNegated,
		toggleRuleNegated,
		setRuleCombinator,
		toggleRuleCombinator,
		removeRule,
		clearRules,
		formatRuleText,
		formatConditionBlockText,
		validateRule,
		validate,
		buildSummary,
		subscribe
	};

	window.RapidRules = RapidRules;
})();
