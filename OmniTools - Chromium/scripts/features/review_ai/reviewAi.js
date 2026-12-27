let aiReviewAnimationWasShown = false;
let AINameList = ["Auto (Recommended)", "Google Gemma (Recommended)", "DeepSeek", "Qwen3"];
let AIProvidesList = ["JournalUI: Server", "google/gemma-3-27b-it:free", "deepseek/deepseek-chat-v3-0324:free", "qwen/qwen3-coder:free"];

function setGenAi() {
	placeAiGenButton();
}


// section.review-card-panel section.review-editor
function placeAiGenButton() {
	if (document.getElementById("AIGenButton")) return	
	
	let placement = document.querySelector('div.review-workspace div.review-card section.review-editor');
	if (placement === null) return;
	
	
	let AIGenButton = document.createElement('button');
	AIGenButton.id="AIGenButton";
	AIGenButton.style=`--ai-icon-url: url('${getIcon('/icons/wand.svg')}')`;
	AIGenButton.innerHTML="<span> Сгенерировать отзыв </span>";
	AIGenButton.disabled = true;
	
	if (aiReviewAnimationWasShown) {
		AIGenButton.classList.add('end');
		AIGenButton.classList.add('mini');
		placement.classList.add('moveSendButton');
		AIGenButton.disabled = false;
	} else {
		setTimeout(() => {
			AIGenButton.classList.add('mini');
			placement.classList.add('moveSendButton');
			setTimeout(() => {AIGenButton.classList.add('end'); AIGenButton.disabled = false; }, 800)
		}, 2500);
	}
	
	placement.prepend(AIGenButton);
	const AIGenText = AIGenButton.find('span');
	AIGenButton.onclick = () => {
		GenerateAiCallback(AIGenButton, AIGenText);
	}
}

const BlockDefinitionNames = {
	0: "прошедшее кол-во уроков: ",
	1: "посещаемость: ",
	2: "средняя оценка за работу в классе: ",
	3: "средняя оценка за контрольные работы: ",
	4: "средняя оценка за практические работы: ",
	5: "средняя оценка за домашние задания: ",
	6: "средняя оценка за лабораторные работы: ",
	7: "средняя оценка за прошедшие экзамены: ",
}

function setTextWithAnim(target, text) {
	target.textContent = text;
	target.style.width = `${target.scrollWidth}px`
}
function setTextWithWidth(target, text, width) {
	target.textContent = text;
	target.style.width = `${width}px`
}
function clearTextWithWidth(target) {
	target.style.width = '';
}

async function GenerateAiCallback(fromButton, AIGenText) {
	fromButton.disabled = true;
	fromButton.classList.add("workingOnIt");
	setTextWithAnim(AIGenText, "Работаем...");
	
	let placementArea = document.querySelector('.review-workspace .review-editor md-input-container textarea.md-input');
	if (placementArea === null) {
		fromButton.disabled = false;
		fromButton.classList.remove("workingOnIt");
		clearTextWithWidth(AIGenText);
		return;
	}
	
	const activeInfo = typeof window.GetActiveReviewInfo === "function"
		? await window.GetActiveReviewInfo()
		: null;
	
	const ctx = PromptTokens.extractContext(activeInfo?.review);
	let template = PromptTokens.DEFAULT_TEMPLATE;
	try {
		const resolved =
			typeof PromptHelperManager !== "undefined"
				? await PromptHelperManager.resolveEffectiveTemplate(activeInfo?.studId)
				: null;
		if (resolved?.template) {
			template = resolved.template;
		}
	} catch (err) {
		console.warn("Не удалось загрузить пользовательский промпт, используется стандартный:", err);
	}
	
	const Prompt = PromptTokens.compile(template, ctx);
	
	
	
	function parseFail() {
		fromButton.classList.add("somethingIsWrong");
		setTextWithAnim(AIGenText, "Что-то пошло не так :(");
		setTimeout(() => {
			fromButton.disabled = false;
			fromButton.classList.remove("somethingIsWrong");
			fromButton.classList.remove("workingOnIt");
			fromButton.classList.remove("ready");
			
			setTextWithWidth(AIGenText, "Сгенерировать отзыв", 0);
			setTimeout(() => {
					fromButton.disabled = false;
					clearTextWithWidth(AIGenText);
				}, 1000);
		}, 3000)
	}
	
	const serverUrl = await EnsureServerURL();
	fetcher(serverUrl + "/teacherTools/v2/ai.generateText", "POST", { prompt: Prompt }, false, GetServerHeaders()).then((res) => {
		if (res.ok) {
			placementArea.value = res.data.text;
			placementArea.dispatchEvent(new Event('input', { bubbles: true }));
			fromButton.classList.add("ready");
			setTextWithAnim(AIGenText, "Готово!");
			
			setTimeout(() => {
				fromButton.classList.remove("ready");
				fromButton.classList.remove("workingOnIt");
				setTextWithWidth(AIGenText, "Сгенерировать отзыв", 0);
				
				setTimeout(() => {
					clearTextWithWidth(AIGenText);
					fromButton.disabled = false;
				}, 1000);
			}, 2000)
		} else {
			if (res.data?.reason === "INCORRECT_UID") {
				Toast.create("Не удалось определить UID для работы генератора, попробуйте перезагрузить страницу!", 5000, {});
			}
			if (res.data?.reason === "AI_BANNED") {
				Toast.create("Ваш аккаунт получил блокировку генерации отзывов!", 5000, {});
			}
			log(res);
			parseFail();
		}
		
	}).catch((err) => {
		console.warn(err);
		parseFail();
	});
	
}