let TrustedStudDB = null;
async function InitTrustedStudDB() {
	TrustedStudDB = await GlobalDatabase.getDB("TrustedPerson");
}

const TrustedStudentManager = {
	isReady: () => {
		return (TrustedStudDB !== null && TeacherUID !== null)
	},
	
	isTrusted: async (studId) => {
		return (await TrustedStudDB.get(studId, null, TeacherUID)) === true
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