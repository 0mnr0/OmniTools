(() => {
	const LOYAL_PROMPT_NOTE =
		"Пожалуйста, не оценивай строго, учебная нагрузка сейчас достаточно большая. Если оценки или посещаемость низкие - постарайся не говорить об этом прямо";

	const METRIC_FIELDS = [
		{ index: 0, key: "lessons_count", label: "прошедшее кол-во уроков: " },
		{ index: 1, key: "attendance", label: "посещаемость: " },
		{ index: 2, key: "avg_classwork", label: "средняя оценка за работу в классе: " },
		{ index: 3, key: "avg_tests", label: "средняя оценка за контрольные работы: " },
		{ index: 4, key: "avg_practice", label: "средняя оценка за практические работы: " },
		{ index: 5, key: "avg_homework", label: "средняя оценка за домашние задания: " },
		{ index: 6, key: "avg_labs", label: "средняя оценка за лабораторные работы: " },
		{ index: 7, key: "avg_exams", label: "средняя оценка за прошедшие экзамены: " }
	];

	const GROUPS = {
		student: "Ученик",
		stats: "Статистика",
		settings: "Настройки"
	};

	const DEFINITIONS = [
		{
			key: "student_name",
			group: "student",
			label: "Имя ученика",
			hint: "ФИО ученика",
			resolve: (ctx) => ctx?.studentName || ""
		},
		{
			key: "subject_name",
			group: "student",
			label: "Предмет",
			hint: "Название предмета",
			resolve: (ctx) => ctx?.subjectName || ""
		},
		{
			key: "group_name",
			group: "student",
			label: "Группа",
			hint: "Название группы ученика",
			resolve: (ctx) => ctx?.groupName || ""
		},
		{
			key: "stats",
			group: "stats",
			label: "Вся статистика",
			hint: "Все заполненные показатели ученика одной строкой",
			resolve: (ctx) => ctx?.statsText || ""
		},
		{
			key: "lessons_count",
			group: "stats",
			label: "Кол-во уроков",
			hint: "Прошедшее количество уроков",
			resolve: (ctx) => ctx?.metrics?.lessons_count || "—"
		},
		{
			key: "attendance",
			group: "stats",
			label: "Посещаемость",
			hint: "Процент посещаемости",
			resolve: (ctx) => ctx?.metrics?.attendance || "—"
		},
		{
			key: "avg_classwork",
			group: "stats",
			label: "Классная работа",
			hint: "Средняя оценка за работу в классе",
			resolve: (ctx) => ctx?.metrics?.avg_classwork || "—"
		},
		{
			key: "avg_tests",
			group: "stats",
			label: "Контрольные",
			hint: "Средняя оценка за контрольные работы",
			resolve: (ctx) => ctx?.metrics?.avg_tests || "—"
		},
		{
			key: "avg_practice",
			group: "stats",
			label: "Практические",
			hint: "Средняя оценка за практические работы",
			resolve: (ctx) => ctx?.metrics?.avg_practice || "—"
		},
		{
			key: "avg_homework",
			group: "stats",
			label: "Домашние задания",
			hint: "Средняя оценка за домашние задания",
			resolve: (ctx) => ctx?.metrics?.avg_homework || "—"
		},
		{
			key: "avg_labs",
			group: "stats",
			label: "Лабораторные",
			hint: "Средняя оценка за лабораторные работы",
			resolve: (ctx) => ctx?.metrics?.avg_labs || "—"
		},
		{
			key: "avg_exams",
			group: "stats",
			label: "Экзамены",
			hint: "Средняя оценка за прошедшие экзамены",
			resolve: (ctx) => ctx?.metrics?.avg_exams || "—"
		},
		{
			key: "loyal_mode",
			group: "settings",
			label: "Лояльный режим",
			hint: "Вставляет просьбу не оценивать строго, если включена настройка «Лояльный ИИ»",
			resolve: (ctx) => (ctx?.loyalAi ? LOYAL_PROMPT_NOTE : "")
		}
	];

	const BY_KEY = Object.create(null);
	for (const def of DEFINITIONS) {
		BY_KEY[def.key] = def;
	}

	const DEFAULT_TEMPLATE = [
		"Привет!",
		"Я преподаватель в колледже и мне нужно составить простой и краткий отзыв для ученика (около 3х предложений).",
		"Прошу тебя помочь с написанием отзыва, заранее большое спасибо. Напиши отзыв от имени учителя, без приветствий, начальных вступлений и без конечного вывода, не растягивая отзыв.",
		'Пиши просто: короткие фразы, без усложнений но в "деловой" форме. Данные могут быть вычислены неполностью, и зачастую, реальные показания выше.',
		"{{loyal_mode}}",
		"Не парься про идеальную грамматику: можно без заглавных, без сложных конструкций. Избегай часто используемых общих слов и фраз! :) Желательно написать отзыв лояльно, простым текстом, если надо - привести проценты. Вот некоторая информация о нем:",
		'Ученика зовут - "{{student_name}}". Предмет - {{subject_name}}.',
		"{{stats}}"
	].join("\n");

	const TOKEN_REGEX = /\{\{([a-z0-9_]+)\}\}/g;

	function normalizeTemplate(template) {
		return String(template ?? "").replace(/\r\n?/g, "\n");
	}

	function formatFallbackName(studId) {
		if (typeof studId !== "string" || !studId) return "";
		const parts = studId.split("_");
		if (parts.length < 3) return studId;
		const raw = parts.slice(2).join("_");
		if (!raw) return studId;
		return raw.replace(/([а-яёa-z])([А-ЯЁA-Z])/g, "$1 $2");
	}

	function formatTemplateSnippet(template, maxLen = 140) {
		const source = normalizeTemplate(template)
			.replace(TOKEN_REGEX, (raw, key) => {
				const def = BY_KEY[key];
				return def ? `[${def.label}]` : raw;
			})
			.replace(/\s+/g, " ")
			.trim();
		if (source.length <= maxLen) return source;
		return source.slice(0, Math.max(0, maxLen - 1)).trimEnd() + "…";
	}

	function extractContext(review = null, options = {}) {
		const readDomMetrics = options?.readDomMetrics !== false;

		const placementStudent =
			readDomMetrics && typeof document !== "undefined"
				? document.querySelector("div.review-workspace header .review-student-main") ||
					document.querySelector("section.review-card-panel")
				: null;

		const tags = placementStudent
			? placementStudent.querySelectorAll("div.review-student-tags > span")
			: [];

		const studentName = String(
			review?.student_name || placementStudent?.querySelector("h2")?.textContent || ""
		).trim();
		const groupName = String(review?.group_name || tags[0]?.textContent || "").trim();
		const subjectName = String(review?.subject_name || tags[1]?.textContent || "").trim();

		const metricBlocks =
			readDomMetrics && typeof document !== "undefined"
				? document.querySelectorAll(
						"div.review-workspace section.review-card-section div.review-metrics div.review-metric"
					)
				: [];

		const metrics = {};
		const subInfo = [];

		for (const field of METRIC_FIELDS) {
			const block = metricBlocks[field.index];
			const objects = block ? block.querySelectorAll("span, strong") : null;
			const rawVal =
				objects && objects.length === 2 ? String(objects[1].textContent || "").trim() : "";

			if (rawVal && rawVal !== "—") {
				metrics[field.key] = rawVal;
				subInfo.push(field.label + rawVal);
			} else {
				metrics[field.key] = "";
			}
		}

		let statsText = subInfo.join(", ");
		if (statsText.length > 0) {
			statsText = statsText[0].toUpperCase() + statsText.slice(1) + ".";
		}

		const loyalAi = Boolean(
			typeof CurrentSettings !== "undefined" && CurrentSettings?.LoyalAI
		);

		return {
			studentName,
			groupName,
			subjectName,
			metrics,
			statsText,
			loyalAi
		};
	}

	function parse(template) {
		const source = normalizeTemplate(template);
		const segments = [];
		let lastIndex = 0;

		TOKEN_REGEX.lastIndex = 0;
		let match;
		while ((match = TOKEN_REGEX.exec(source)) !== null) {
			const raw = match[0];
			const key = match[1];
			const def = BY_KEY[key];

			if (match.index > lastIndex) {
				segments.push({ type: "text", value: source.slice(lastIndex, match.index) });
			}

			if (def) {
				segments.push({ type: "token", key, def });
			} else {
				segments.push({ type: "text", value: raw });
			}

			lastIndex = match.index + raw.length;
		}

		if (lastIndex < source.length) {
			segments.push({ type: "text", value: source.slice(lastIndex) });
		}

		return segments;
	}

	function compileSegments(template, ctx) {
		const parsed = parse(template);
		return parsed.map((seg) => {
			if (seg.type !== "token") return seg;
			const value = String(seg.def.resolve(ctx) ?? "");
			return {
				type: "resolved",
				key: seg.key,
				label: seg.def.label,
				group: seg.def.group,
				value,
				empty: !value
			};
		});
	}

	function compile(template, ctx) {
		const source = normalizeTemplate(template);
		const replaced = source.replace(TOKEN_REGEX, (raw, key) => {
			const def = BY_KEY[key];
			if (!def) return raw;
			return String(def.resolve(ctx) ?? "");
		});

		return replaced
			.replace(/[ \t]+\n/g, "\n")
			.replace(/\n{3,}/g, "\n\n")
			.trim();
	}

	window.PromptTokens = {
		LOYAL_PROMPT_NOTE,
		METRIC_FIELDS,
		GROUPS,
		DEFINITIONS,
		BY_KEY,
		DEFAULT_TEMPLATE,
		normalizeTemplate,
		formatFallbackName,
		formatTemplateSnippet,
		extractContext,
		parse,
		compileSegments,
		compile
	};
})();
