let PromptHelperDB = null;
let promptHelperDBInitPromise = null;

async function InitPromptHelperDB() {
	if (PromptHelperDB !== null) {
		return PromptHelperDB;
	}
	if (!promptHelperDBInitPromise) {
		promptHelperDBInitPromise = GlobalDatabase.getDB("PromptHelper")
			.then((db) => {
				PromptHelperDB = db;
				return db;
			})
			.catch((err) => {
				promptHelperDBInitPromise = null;
				throw err;
			});
	}
	return promptHelperDBInitPromise;
}

const PromptHelperManager = (() => {
	const GLOBAL_KEY = "__global__";
	const STUDENT_KEY_PREFIX = "student:";
	const studentKey = (studId) => `${STUDENT_KEY_PREFIX}${studId}`;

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

	function normalizeTemplate(template) {
		if (
			typeof PromptTokens !== "undefined" &&
			typeof PromptTokens.normalizeTemplate === "function"
		) {
			return PromptTokens.normalizeTemplate(template);
		}
		return String(template ?? "").replace(/\r\n?/g, "\n");
	}

	function formatFallbackName(studId) {
		if (
			typeof PromptTokens !== "undefined" &&
			typeof PromptTokens.formatFallbackName === "function"
		) {
			return PromptTokens.formatFallbackName(studId);
		}
		if (typeof studId !== "string" || !studId) return "";
		const parts = studId.split("_");
		if (parts.length < 3) return studId;
		const raw = parts.slice(2).join("_");
		if (!raw) return studId;
		return raw.replace(/([а-яёa-z])([А-ЯЁA-Z])/g, "$1 $2");
	}

	function getDefaultTemplate() {
		if (
			typeof PromptTokens !== "undefined" &&
			typeof PromptTokens.DEFAULT_TEMPLATE === "string"
		) {
			return PromptTokens.DEFAULT_TEMPLATE;
		}
		return "";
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

	async function ensureDB() {
		const uid = getTeacherUID();
		if (!uid) {
			throw createMissingUidError();
		}
		const db = PromptHelperDB ?? (await InitPromptHelperDB());
		return { db, uid };
	}

	function parseAllEntries(all) {
		if (!all || typeof all !== "object") {
			return { global: null, students: [] };
		}
		const rawGlobal = all[GLOBAL_KEY];
		const global =
			typeof rawGlobal === "string" && rawGlobal.length > 0 ? rawGlobal : null;
		const students = [];
		for (const [key, raw] of Object.entries(all)) {
			if (!key.startsWith(STUDENT_KEY_PREFIX)) continue;
			const studId = key.slice(STUDENT_KEY_PREFIX.length);
			if (!studId) continue;
			const entry = normalizeStudentEntry(studId, raw);
			if (entry) students.push(entry);
		}
		students.sort((a, b) =>
			a.studentName.localeCompare(b.studentName, "ru", { sensitivity: "base" })
		);
		return { global, students };
	}

	return {
		isReady: () => {
			return PromptHelperDB !== null && getTeacherUID() !== null;
		},

		getTeacherUID,

		hasTeacherUID: () => {
			return Boolean(getTeacherUID());
		},


		// Get STUD_ID via function `GetStudentID` (3 args, check codeBunch.js)


		getGlobalPrompt: async () => {
			const { db, uid } = await ensureDB();
			const val = await db.get(GLOBAL_KEY, null, uid);
			return typeof val === "string" && val.length > 0 ? val : null;
		},

		setGlobalPrompt: async (template) => {
			const { db, uid } = await ensureDB();
			if (typeof template !== "string" || template.trim().length === 0) {
				await db.delete(GLOBAL_KEY, uid);
				return;
			}
			await db.set(GLOBAL_KEY, normalizeTemplate(template), uid);
		},

		clearGlobalPrompt: async () => {
			const { db, uid } = await ensureDB();
			await db.delete(GLOBAL_KEY, uid);
		},

		getStudentPromptEntry: async (studId) => {
			if (!studId) return null;
			const { db, uid } = await ensureDB();
			const raw = await db.get(studentKey(studId), null, uid);
			return normalizeStudentEntry(studId, raw);
		},

		getStudentPrompt: async (studId) => {
			const entry = await PromptHelperManager.getStudentPromptEntry(studId);
			return entry ? entry.template : null;
		},

		setStudentPrompt: async (studId, template, meta = {}) => {
			if (!studId) return;
			const { db, uid } = await ensureDB();
			if (typeof template !== "string" || template.trim().length === 0) {
				await db.delete(studentKey(studId), uid);
				return;
			}
			const record = {
				template: normalizeTemplate(template),
				studentName: String(meta?.studentName || "").trim() || formatFallbackName(studId),
				groupName: String(meta?.groupName || "").trim(),
				subjectName: String(meta?.subjectName || "").trim(),
				updatedAt: Number(meta?.updatedAt) || Date.now()
			};
			await db.set(studentKey(studId), record, uid);
		},

		clearStudentPrompt: async (studId) => {
			if (!studId) return;
			const { db, uid } = await ensureDB();
			await db.delete(studentKey(studId), uid);
		},

		setStudentPromptsList: async (entries, replace = true) => {
			const { db, uid } = await ensureDB();
			if (!Array.isArray(entries)) return 0;

			const byId = new Map();
			for (const raw of entries) {
				if (!raw || typeof raw !== "object") continue;
				const studId = typeof raw.studId === "string" ? raw.studId.trim() : "";
				if (!studId) continue;
				const entry = normalizeStudentEntry(studId, raw);
				if (!entry) continue;
				byId.set(studId, entry);
			}

			if (replace) {
				const all = await db.getAll(uid);
				for (const key of Object.keys(all || {})) {
					if (
						key.startsWith(STUDENT_KEY_PREFIX) &&
						!byId.has(key.slice(STUDENT_KEY_PREFIX.length))
					) {
						await db.delete(key, uid);
					}
				}
			}

			for (const [studId, entry] of byId.entries()) {
				await db.set(
					studentKey(studId),
					{
						template: entry.template,
						studentName: entry.studentName,
						groupName: entry.groupName,
						subjectName: entry.subjectName,
						updatedAt: entry.updatedAt || Date.now()
					},
					uid
				);
			}

			return byId.size;
		},

		getAllStudentPrompts: async () => {
			const { db, uid } = await ensureDB();
			const all = await db.getAll(uid);
			return parseAllEntries(all).students;
		},

		getAll: async () => {
			const { db, uid } = await ensureDB();
			const all = await db.getAll(uid);
			return parseAllEntries(all);
		},

		clearAll: async () => {
			const { db, uid } = await ensureDB();
			await db.clear(uid);
		},

		resolveEffectiveTemplate: async (studId) => {
			if (!getTeacherUID()) {
				return { template: getDefaultTemplate(), source: "default", missingUid: true };
			}

			if (studId) {
				const studentTemplate = await PromptHelperManager.getStudentPrompt(studId);
				if (studentTemplate) {
					return { template: studentTemplate, source: "student" };
				}
			}

			const globalTemplate = await PromptHelperManager.getGlobalPrompt();
			if (globalTemplate) {
				return { template: globalTemplate, source: "global" };
			}

			return { template: getDefaultTemplate(), source: "default" };
		}
	};
})();


InitPromptHelperDB().catch((err) => console.warn("Failed to init PromptHelperDB:", err));
