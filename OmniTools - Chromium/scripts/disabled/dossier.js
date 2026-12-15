

let DDCData = {};
function Dossier_DOMChange() {
	// InjectDossierButton();
	// I ran some tests, and overall, there’s no error, but it seems the avatar field (photo_pas) simply cannot be rewritten.
	// You can enable it ofc, but i dont think it would work
	
	// Shit, i've just did a "GET" to /save-profile (its POST method) and server didnt checked it and saved null data. Like, what is ts bullshit. i've erased profile data, glad i had a backup
}

function Dossier_DOMLeave() {
	DDCData = {};
}


function InjectDossierButton() {
	let placement = find('.dossier__teacher.teacher.header');
	if (!placement || DDCData.lastBtn) return;
	
	let btn = document.createElement('button');
	btn.className='dossierSetCustomAvatar waves-effect waves-light btn md-button md-ink-ripple ';
	btn.textContent = "Установить аватарку";
	placement.appendChild(btn);
	btn.onclick = () => {
		RunDossierInteractive();
	}
	DDCData.lastBtn = btn;	
}

function SetDenyDossierChange(Win) {
	let denyBtn = Win.findAll('button[deny]');
	denyBtn.forEach(btn => {
		btn.onclick = () => {
			Win.destroy();
		}	
	})
}

async function RunDossierInteractive() {
	let Win = document.createElement('div');
	Win.className = 'absoluteCenter DossierUploader';
	if (DDCData.Win) {
		DDCData.Win.remove();
	}
	DDCData.Win = Win;
	
	document.body.appendChild(Win);
	Win.innerHTML = `
		<div class="LoadingScreen">
			<h3> Получаем текущее досъе... </h3>
			<m3loader></m3loader>
		</div>
		<button deny> Отмена </button>
	`;
	let m3 = new MaterialLoader(Win.find('m3loader'), {doSetSize: false, fill: "#22aa90"});
	SetDenyDossierChange(Win)
	
	let currentDossier = await fetcher('/profile/get-profile', 'GET');
	if (currentDossier.ok) {
		ConfirmDossier(currentDossier.data, Win);
	} else {
		Win.innerHTML = `
			<div class="DSSR LoadingScreen">
				<h3> Что-то пошло не так :( </h3>
				<m3loader></m3loader>
			</div>
			<button deny> Понятно, как всегда </button>
		`
		SetDenyDossierChange(Win)
	}
}

async function ConfirmDossier(dossierData, Win) {
	let data = dossierData.teach_info;
	Win.innerHTML = `
			<div class="DSSR ConfirmDossier">
				<h3> Подтвердите что всё совпадает: </h3>
				<div content>
					<span confirm> ФИО: <span>${data.fio_teach}</span></span>
					<span confirm> Телефон: <span>${data.mobilphone_teach}</span></span>
					<span confirm> ДР: <span>${data.birthdat_teach}</span></span>
					<span confirm confirm_avtr> Текущее фото: <img dssr_avtr src="${data.photo_pas}"> </span>
				</div>
				<span warning> Если хоть что-то из этого не совпадает - отклоните операцию, иначе скрипт может перезаписать эти данные (я не тестировал что будет при неверных данных и тестировать не хочу, но приблизительно зная как работает бэкенд, скорее всего поля возможно переписать без проверок) </span>
				<div class="confirmation">
					<button ok> Продолжить </button>
					<button deny> Отмена </button>
				</div>
			</div>
		`;
	SetDenyDossierChange(Win)
	let okBtn = Win.find('div.confirmation button[ok]');
	
	okBtn.onclick = () => {
		GetNewAvatarForDossier(dossierData, Win);
	}
}

async function GetNewAvatarForDossier(dossierData, Win) {
	let data = dossierData.teach_info;
	Win.innerHTML = `
			<div class="DSSR ConfirmDossier">
				<h3> Изменение аватарки: </h3>
				<div class="SetAvatar">
					<div setcontent>
						<input placeholder="URL изображения" id="avatarurl"></input>
						<img class="preview"></img>
					</div>
					<button class="SetDefault"> Установить стандартный аватар </button> 
				</div>
				
				<span warning> Метода для постоянного хранения файлов учителей я не нашёл, так что испольтзуйте ссылки. Поддерживаются все форматы которые могут читать браузеры в поле &lt;img&gt;. Ссылка должна начинаться с https://. Это не кастомная аватарка, её должны видеть ученики и админы </span>
				
				<div class="confirmation">
					<button ok> Продолжить </button>
					<button deny> Отмена </button>
				</div>
			</div>
			<div class="DSSR FinalConfirmation">
				<h3> Изменить аватарку? </h3>
				<span warning> Хоть я и создаю "копию" досье и изменяю одно поле, если разработчики захотят изменить API код может сработать не так. Я не несу ответственность за последствия </span>
				
				<div class="PreviewBox">
					<img src="${data.photo_pas}">
					<img arrow src="${getIcon('icons/arrow_left.svg')}"> 
					<img finalAvtr src>
				</div>
			
				<div class="confirmation final">
					<button ok> Я понял </button>
					<button cancel> Назад </button>
				</div>
			
			</div>
		`;
	SetDenyDossierChange(Win);
	let inputBox = Win.find('div.SetAvatar > div input#avatarurl');
	let imgPreviewBox = Win.find('div.SetAvatar > div img.preview');
	let imgFinalBox = Win.find('div.FinalConfirmation div.PreviewBox img[finalAvtr]');
	let setDefaultBtn = Win.find('div.SetAvatar button.SetDefault');
	let continueBtn = Win.find('div.confirmation button[ok]');
	let FinalConfirmationDiv = Win.find('div.FinalConfirmation');
	let SetupDiv = Win.find('div.ConfirmDossier');
	
	imgPreviewBox.src="failing_url";
	inputBox.oninput = () => {
		imgPreviewBox.src = inputBox.value;	
		imgFinalBox.src = inputBox.value;
		if (isDossierValueIsValid(inputBox).descision) { // is url valid
			inputBox.classList.remove("notValid");
		} else {
			inputBox.classList.add("notValid");
		}
	}
	setDefaultBtn.onclick = () => {
		inputBox.value = "https://omni.top-academy.ru/img/avatarka.svg";
		inputBox.dispatchEvent(new Event('input', { bubbles: true }));
	}
	continueBtn.onclick = () => {
		let isValid = isDossierValueIsValid(inputBox);
		log(isValid);
		if (!isValid.descision) {
			Toast.create(isValid.reason, 4000, {});
			return;
		}
		
		FinalConfirmationDiv.classList.add('shown');
		SetupDiv.classList.add('Hidden');
	}
	
	FinalConfirmationDiv.find('div.confirmation.final button[cancel]').onclick = () => {
		FinalConfirmationDiv.classList.remove('shown');
		SetupDiv.classList.remove('Hidden');
	}
	
	FinalConfirmationDiv.find('div.confirmation.final button[ok]').onclick = () => {
		SetNewAvatarInDossier(dossierData, inputBox, Win);
	}
}

function isDossierValueIsValid(inputBox) {
	if (inputBox.value.length === 0) {
		return {descision: false, reason: "Кажется в поле со ссылкой пусто, проверьте ещё раз!"}
	}
	if (inputBox.value.includes(' ')) {
		return {descision: false, reason: "В ссылке есть пробел, обычно их нет в ссылках, проверьте поле"}
	}
	if (!inputBox.value.startsWith('https://')) {
		return {descision: false, reason: "Кажется это не https ссылка, проверьте поле"}	
	}
	return {descision: true}
}

async function SetNewAvatarInDossier(dossierData, inputBox, Win) {
	let data = dossierData.teach_info;
	let isValid = isDossierValueIsValid(inputBox);
	if (!isValid.descision) {
		Toast.create(isValid.reason, 4000, {});
		return;
	}
	
	const newImageUrl = inputBox.value;
	// -----
	let birthDate = data.birthdat_teach;
	if (birthDate && !birthDate.includes('T')) {
		const parsed = new Date(birthDate);
		if (!Number.isNaN(parsed.getTime())) {
			birthDate = parsed.toISOString();
		}
	}

	const newDossier = {
		...data,
		birthdat_teach: birthDate,
		photo_pas: newImageUrl,
		socialLink: dossierData.social_link ?? []
	};
	log("NEW DOSSIER:", newDossier);
	
	const formData = new FormData();
	formData.append('form', JSON.stringify(newDossier));
	
	
	Win.innerHTML = `
		<div class="LoadingScreen">
			<h3> Идёт изменение аватарки </h3>
			<m3loader></m3loader>
		</div>
	`;
	let m3 = new MaterialLoader(Win.find('m3loader'), {doSetSize: false, fill: "#22aa90"});
	
	
	function SetSuccessOp() {
		Win.innerHTML = `
			<div class="FinalScreen">
				<h3> Кажется готово </h3>
				<span> Настоятельно рекомендуем перезагрузить страницу дабы синхронизировать изменения </span>
				<button deny> Закрыть </button>
			</div>
		`;
	}
	function SetFailOp(code, reason) {
		Win.innerHTML = `
			<div class="FinalScreen">
				<h3> Что-то пошло не так </h3>
				${
					reason 
						? `<span> ${reason} </span>`
						: `<span> Я надеюсь просто лёг бэкенд. ${code ? "Ошибка: "+code : ""} </span>`
				}
				<button deny> Ясно, понятно </button>
			</div>
		`
	}
	

	fetcher('https://omni.top-academy.ru/profile/save-profile', 'POST', formData).then(res => {
		if (res.ok) {
			SetSuccessOp();
		} else {
			SetFailOp(res.status, null);
		}
		SetDenyDossierChange(Win);
	}).catch(err => {
		SetFailOp(null, err);
		SetDenyDossierChange(Win);
	})	
}