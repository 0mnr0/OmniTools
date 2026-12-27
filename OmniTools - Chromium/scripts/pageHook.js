const Listeners = {
	Enter: {
		Homework: Homework_DOMChange,
		TrustSystem: RunTrustedStudPageLoader,
		TrustManager: LoadTrustedWindowManager,
		SyncIcon: ForSyncIconEvent
		// Dossier: Dossier_DOMChange
	},
	Leave: {
		TrustSystem: ResetStudPageLoader,
		// Dossier: Dossier_DOMLeave
	}
}

function onDomChange() {
	let loc = location.href;
	
	
	InjectSettingsButton();
	if (loc.includes("/login/")) {
		lastCityId = null;
		onAccountReset(); // in customAvatars
	}
	
	window.LoadPromptsData();
	Listeners.Leave.TrustSystem();
	
	Listeners.Enter.TrustSystem();
	Listeners.Enter.SyncIcon();
		
	
	if (loc.endsWith("/homeWork")) {
		Listeners.Enter.Homework();
	}
	
	if (loc.endsWith("/students/list")) {
		Listeners.Enter.TrustManager();
	}
	
	// if (loc.endsWith("/dossier")) {
	// 	Listeners.Enter.Dossier();
	// } else {Listeners.Leave.Dossier();}
	
	iAmLateFeature();
	if (loc.includes("students/comment")) {
		setGenAi();
		aiReviewAnimationWasShown = true;
	} else {
		aiReviewAnimationWasShown = false;
	}	
}

function onPageChange() {
	
}



let timeout;
const observer = new MutationObserver(() => {
    clearTimeout(timeout);
    timeout = setTimeout(onDomChange, 200);
});

observer.observe(document.body, {
    childList: true,
    subtree: true
});



function interceptHistory() {
    const changeState = (type) => {
        const original = history[type];
        return function () {
            const result = original.apply(this, arguments);
            const event = new CustomEvent(type.toLowerCase(), { detail: { arguments } });
            window.dispatchEvent(event);
            return result;
        };
    };

    history.pushState = changeState('pushState');
    history.replaceState = changeState('replaceState');
}
interceptHistory();

window.addEventListener('pushstate', () => {
    onPageChange();
});

window.addEventListener('replacestate', () => {
    onPageChange();
});



function Parse(url, method, data = null) {
    const options = {
        method: method
    };

    if (data !== null && method.toUpperCase() === "POST") {
        options.headers = {
            "Content-Type": "application/json"
        };
        options.body = JSON.stringify(data);
    }

    return fetch(url, options)
        .then(res => {
            if (!res.ok) {
                throw new Error(`HTTP ${res.status}`);
            }

            return res.json();
        }).catch((e) => {
			// log(e);
			return {ok: false, success: false}
		})
}

function toNormalDate(dateString) {
  const [yyyy, mm, dd] = dateString.split('-'); // Разбиваем строку на части
  return `${dd}-${mm}-${yyyy}`; // Собираем в новом порядке
}

function toNormalDateS(dateString) {
	const date = new Date(dateString);

	const day = String(date.getDate()).padStart(2, '0');
	const month = String(date.getMonth() + 1).padStart(2, '0');
	const year = date.getFullYear();

	return `${day}-${month}-${year}`;
}

EnsureServerURL().then(() => {
	initStartupData();
});