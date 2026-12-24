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

	const GLOBAL_KEY = "__global__";
	const STUDENT_KEY_PREFIX = "student:";
	const studentKey = (studId) => `${STUDENT_KEY_PREFIX}${studId}`;
	let dbCache = { uid: null, promise: null };

	function getTeacherUID() {
		if (typeof TeacherUID === "undefined" || TeacherUID === null) return null;
		const trimmed = String(TeacherUID).trim();
		return trimmed.length > 0 ? trimmed : null;
	}

	function createMissingUidError() {
		const err = new Error("Не получен TeacherUID");
		err.code = "TEACHER_UID_MISSING";
		return err;
	}

	function normalizeStudentEntry(studId, raw) {
		if (typeof raw === "string" && raw.trim().length > 0) {
			return {
				studId,
				template: normalizeTemplate(raw),
				studentName: formatFallbackName(studId),
				groupName: "",
				subjectName: "",
				updatedAt: 0
			};
		}
		if (
			raw &&
			typeof raw === "object" &&
			typeof raw.template === "string" &&
			raw.template.trim().length > 0
		) {
			return {
				studId,
				template: normalizeTemplate(raw.template),
				studentName: String(raw.studentName || "").trim() || formatFallbackName(studId),
				groupName: String(raw.groupName || "").trim(),
				subjectName: String(raw.subjectName || "").trim(),
				updatedAt: Number(raw.updatedAt) || 0
			};
		}
		return null;
	}

	async function getDb() {
		const uid = getTeacherUID();
		if (!uid) {
			throw createMissingUidError();
		}
		if (dbCache.uid !== uid || !dbCache.promise) {
			const promise = GlobalDatabase.getDB("PromptHelper", uid).catch((err) => {
				if (dbCache.promise === promise) {
					dbCache = { uid: null, promise: null };
				}
				throw err;
			});
			dbCache = { uid, promise };
		}
		const db = await dbCache.promise;
		return { db, uid };
	}

	const storage = {
		getTeacherUID,

		hasTeacherUID() {
			return Boolean(getTeacherUID());
		},

		async getGlobalPrompt() {
			const { db, uid } = await getDb();
			const val = await db.get(GLOBAL_KEY, null, uid);
			return typeof val === "string" && val.length > 0 ? val : null;
		},

		async setGlobalPrompt(template) {
			const { db, uid } = await getDb();
			if (typeof template !== "string" || template.trim().length === 0) {
				await db.delete(GLOBAL_KEY, uid);
				return;
			}
			await db.set(GLOBAL_KEY, normalizeTemplate(template), uid);
		},

		async clearGlobalPrompt() {
			const { db, uid } = await getDb();
			await db.delete(GLOBAL_KEY, uid);
		},

		async getStudentPromptEntry(studId) {
			if (!studId) return null;
			const { db, uid } = await getDb();
			const raw = await db.get(studentKey(studId), null, uid);
			return normalizeStudentEntry(studId, raw);
		},

		async getStudentPrompt(studId) {
			const entry = await this.getStudentPromptEntry(studId);
			return entry ? entry.template : null;
		},

		async setStudentPrompt(studId, template, meta = {}) {
			if (!studId) return;
			const { db, uid } = await getDb();
			if (typeof template !== "string" || template.trim().length === 0) {
				await db.delete(studentKey(studId), uid);
				return;
			}
			const record = {
				template: normalizeTemplate(template),
				studentName: String(meta?.studentName || "").trim() || formatFallbackName(studId),
				groupName: String(meta?.groupName || "").trim(),
				subjectName: String(meta?.subjectName || "").trim(),
				updatedAt: Date.now()
			};
			await db.set(studentKey(studId), record, uid);
		},

		async clearStudentPrompt(studId) {
			if (!studId) return;
			const { db, uid } = await getDb();
			await db.delete(studentKey(studId), uid);
		},

		async getAllStudentPrompts() {
			const { db, uid } = await getDb();
			const all = await db.getAll(uid);
			if (!all || typeof all !== "object") return [];
			const entries = [];
			for (const [key, raw] of Object.entries(all)) {
				if (!key.startsWith(STUDENT_KEY_PREFIX)) continue;
				const studId = key.slice(STUDENT_KEY_PREFIX.length);
				if (!studId) continue;
				const entry = normalizeStudentEntry(studId, raw);
				if (entry) entries.push(entry);
			}
			entries.sort((a, b) =>
				a.studentName.localeCompare(b.studentName, "ru", { sensitivity: "base" })
			);
			return entries;
		},

		async resolveEffectiveTemplate(studId) {
			if (!getTeacherUID()) {
				return { template: DEFAULT_TEMPLATE, source: "default", missingUid: true };
			}

			if (studId) {
				const studentTemplate = await this.getStudentPrompt(studId);
				if (studentTemplate) {
					return { template: studentTemplate, source: "student" };
				}
			}

			const globalTemplate = await this.getGlobalPrompt();
			if (globalTemplate) {
				return { template: globalTemplate, source: "global" };
			}

			return { template: DEFAULT_TEMPLATE, source: "default" };
		}
	};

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
		compile,
		storage
	};
})();
