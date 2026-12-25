function iAmLateFeature() {
	let loc = location.hash.replace('#', '');
	
	if (loc.startsWith("/presents")) {
		RunPresentsCode();
	} else {
		lastSelectedGroup = null;
		lastTimeMissPos = null;
		isTimeMissLoaded = false;
		missPresentsLoaded = false;
		lastParsedPresents = null;
	}
}


let timeMissBlocks = [];
let lastTimeMissPos = null;
let lastSelectedGroup = null;
let missPresentsLoaded = false;
let lastParsedPresents = null;
let isTimeMissLoaded = false;
function RunPresentsCode() {
	if (lastCityId === null) return; // Not Loaded Yet
	let groupName = GetCurrentLentaGroup();
	let tabList = document.querySelectorAll('.presents .pars li');
	let activeTab = GetActiveLenta();
	if (!activeTab.tab || !groupName) return; // Not Loaded Yet.
	
	
	if (activeTab.pos === -1) return; // Not Loaded Yet.
	if (activeTab.pos !== lastTimeMissPos) {
		lastTimeMissPos = activeTab.pos;
		missPresentsLoaded = false;
		isTimeMissLoaded = false;
		lastSelectedGroup = null;
		lastParsedPresents = null;
	} else {
		return
	}
	
	
	let today = new Date().toLocaleDateString('en-CA')
	if (!missPresentsLoaded || lastSelectedGroup === null || lastParsedPresents === null) {
		fetcher('https://omni.top-academy.ru/presents/get-presents', 'POST',
			{
				lenta: activeTab.pos,
				date: today
			}
		).then(res => {
			if (!res.ok) {return}
			const payload = res.data;
			missPresentsLoaded = true;
			let groupId = payload.cur_group;
			lastSelectedGroup = groupId;
			lastParsedPresents = payload;
			LoadMissedTable(Number(groupId), payload);
		})
		.catch((error) => {
			missPresentsLoaded = false;
			console.error("An error occurred:", error.message);
		});
	} else {
		if (lastSelectedGroup === null || lastParsedPresents === null) {
			return
		}
		LoadMissedTable(lastSelectedGroup, lastParsedPresents);
	}
}

async function LoadMissedTable(groupId, presentsRes) {
	const serverUrl = await EnsureServerURL();
	if (groupId === null || groupId === undefined) return; // failed to load
	
	fetcher(serverUrl + `/api/late/get`, 'POST', {
		cityId: lastCityId, // cityId
		groupId: groupId   // groupId
	}).then(res => {
		if (!res.ok) return;
		const payload = res.data;
		
		let studentDisplayedList = findAll(".table-wrapper.wrapper-students tbody tr.presents_stud")
		
		for (let i = 0; i < studentDisplayedList.length; i++) {
			let parsedStudent = presentsRes.students[i];
			let displayedStudent = studentDisplayedList[i];
			
			let displayedStudentName = displayedStudent.querySelector('td.name p');
			if (displayedStudentName === undefined) return; // Empty lesson
			if (parsedStudent.fio_stud === displayedStudentName.textContent) {
				let IamLate = GetInfoForStud(payload, Number(parsedStudent.id_stud), Number(groupId))
				if (IamLate === null) {continue}
				
				let lateMark = GenerateLateMark(IamLate);
				displayedStudentName.after(lateMark);
				displayedStudentName.classList.add("timeMissUp");
				displayedStudentName.parentElement.parentElement.classList.add("timeMissBlock");
			}
		}
		isTimeMissLoaded = true;
	})
}

function GenerateLateMark(StudInfo) {
	let lateMark = document.createElement('span');
	if (StudInfo.late === "?") StudInfo.late = "unk"; // client-side patch
	lateMark.className = "timeMiss miss"+StudInfo.late
	
	let vals = {
		"15": [
			"Опаздываю примерно на 15 минут"
		],
		"30": [
			"Опаздываю примерно на 30 минут"
		],
		"unk": [
			"Постараюсь придти как можно быстрее"
		],
	}
	let txtVariants = vals[StudInfo.late]
	if (txtVariants === undefined) {
		txtVariants = [`Приду в течении ${StudInfo.late} мин.`];
		lateMark.classList.add("colorUnknown");
	}
	let randomText = txtVariants[Math.floor(Math.random() * txtVariants.length)];
	
	lateMark.textContent = randomText;
	lateMark.title = `Информация от ученика получена в: ${StudInfo.userTime}. Отображено с помощью Omni Tools`;
	return lateMark;
}

function GetInfoForStud(ApiLateRes, stud_id, group_id) {
	for (let stud of ApiLateRes.values) {
		if (stud.studentId === stud_id && stud.groupId === group_id)
			{ return stud }
	}
	
	return null;
}