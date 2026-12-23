let TrustedStudDB = null;
async function InitTrustedStudDB() {
	TrustedStudDB = await GlobalDatabase.getDB("TrustedPerson");
	if (typeof RunTrustedStudPageLoader === "function") {
		RunTrustedStudPageLoader();
	}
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
		if (!TrustedStudentManager.isReady()) return [];
		const all = await TrustedStudDB.getAll(TeacherUID);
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
	}
}


InitTrustedStudDB();