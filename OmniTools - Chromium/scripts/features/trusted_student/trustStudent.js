let TrustedStudDB = null;
let trustedStudDBInitPromise = null;

async function InitTrustedStudDB() {
	if (TrustedStudDB !== null) {
		return TrustedStudDB;
	}
	if (!trustedStudDBInitPromise) {
		trustedStudDBInitPromise = GlobalDatabase.getDB("TrustedPerson")
			.then((db) => {
				TrustedStudDB = db;
				if (typeof RunTrustedStudPageLoader === "function") {
					RunTrustedStudPageLoader();
				}
				return db;
			})
			.catch((err) => {
				trustedStudDBInitPromise = null;
				throw err;
			});
	}
	return trustedStudDBInitPromise;
}

async function ensureTrustedStudDB() {
	if (typeof TeacherUID === "undefined" || TeacherUID === null) return null;
	const uid = String(TeacherUID).trim();
	if (!uid) return null;
	const db = TrustedStudDB ?? (await InitTrustedStudDB());
	return { db, uid };
}

const TrustedStudentManager = {
	isReady: () => {
		return (TrustedStudDB !== null && TeacherUID !== null)
	},
	
	
	// Get STUD_ID via function `GetStudentID` (3 args, check codeBunch.js)
	
	
	isTrusted: async (studId) => {
		return (await TrustedStudDB.get(studId, null, TeacherUID)) === true
	},

	getAllTrusted: async () => {
		const ctx = await ensureTrustedStudDB();
		if (!ctx) return [];
		const all = await ctx.db.getAll(ctx.uid);
		if (!all || typeof all !== "object") return [];
		return Object.keys(all).filter((key) => all[key] === true);
	},
	
	setTrusted: async (studId, state) => {
		if (state) {
			await TrustedStudDB.set(studId, true, TeacherUID);
		} else {
			await TrustedStudentManager.forgetTrusted(studId);
		}
	},
	
	forgetTrusted: async (studId) => {
		await TrustedStudDB.delete(studId, TeacherUID);
	},

	clearAll: async () => {
		const ctx = await ensureTrustedStudDB();
		if (!ctx) return;
		await ctx.db.clear(ctx.uid);
	},

	setList: async (studIds, replace = true) => {
		const ctx = await ensureTrustedStudDB();
		if (!ctx) return 0;
		const list = studIds instanceof Set ? Array.from(studIds) : studIds;
		if (!Array.isArray(list)) return 0;

		const normalized = Array.from(
			new Set(
				list
					.filter((id) => typeof id === "string")
					.map((id) => id.trim())
					.filter((id) => id.length > 0)
			)
		);

		if (replace) {
			await ctx.db.clear(ctx.uid);
		}

		for (const studId of normalized) {
			await ctx.db.set(studId, true, ctx.uid);
		}

		return normalized.length;
	}
}


InitTrustedStudDB().catch((err) => console.warn("Failed to init TrustedStudDB:", err));