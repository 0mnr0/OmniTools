const Settings = {
	  get(key, defValue) {
		return new Promise(resolve => {
		  BrowserContext.storage.local.get(key, res => {
			if (res[key] === undefined) {resolve(defValue); return}
			resolve(res[key]);
		  });
		});
	  },

	  set(key, value) {
		return new Promise(resolve => {
		  BrowserContext.storage.local.set({ [key]: value }, resolve);
		});
	  },

	  delete(key) {
		return new Promise(resolve => {
		  BrowserContext.storage.local.remove(key, resolve);
		});
	  },

	  clear() {
		return new Promise(resolve => {
		  BrowserContext.storage.local.clear(resolve);
		});
	  },

	  async isKeyExists(key) {
		return new Promise(resolve => {
		  BrowserContext.storage.local.get(key, res => {
			resolve(Object.prototype.hasOwnProperty.call(res, key));
		  });
		});
	  },
	  
	  getAll() {
		return new Promise(resolve => {
		  BrowserContext.storage.local.get(null, res => {
			resolve(res);
		  });
		});
	  } 
	};

BrowserContext.runtime.onMessage.addListener((message, sender, sendResponse) => {
	if (message.type === "OmniTools.events.SettingsChange") {
		UpdateSettings();
	}
});


let _resolveServerURLReady;
const ServerURLReady = new Promise(resolve => {
	_resolveServerURLReady = resolve;
});

function applySelectedServer(selectedServer) {
	if (typeof ServerURL === "undefined") return;
	const prevServerURL = ServerURL;
	const normalized = typeof normalizeServerURL === "function"
		? normalizeServerURL(selectedServer)
		: (typeof selectedServer === "string" ? selectedServer.trim().replace(/\/+$/, "") : "");
	ServerURL = normalized || (typeof DEFAULT_SERVER_URL !== "undefined" ? DEFAULT_SERVER_URL : "https://journalui.ru");
	if (
		prevServerURL !== ServerURL &&
		typeof TeacherUID === "string" &&
		TeacherUID.length > 3 &&
		typeof RefreshTeacherToken === "function"
	) {
		RefreshTeacherToken({ resetToken: true });
	}
}

let darkThemeStyle = null;
let SettingsCssContent = null;
let lastWarnHwPreviewToastId = null;
async function UpdateSettings() {
	let newSettings;
	try {
		newSettings = await Settings.getAll();
		applySelectedServer(newSettings.SelectedServer);
	} finally {
		_resolveServerURLReady(ServerURL);
	}
	if (!SettingsCssContent) {
		SettingsCssContent = document.createElement('style');
		document.body.after(SettingsCssContent);
	}
	let cssContent = "";
		
	
	
	if (newSettings.DarkTheme) {
		cssContent += darkThemeCssContent;
	} else {
		cssContent += whiteThemeCssContent;
	}
	document.body.dataset.cardSide = String(newSettings.CardManagementSide ?? 0);
	if (newSettings.CardManagementSide !== 0) {
		cssContent += `
			div.CustomHWDiv div.content div.hwBlock div.info {order: ${newSettings.CardManagementSide}}
		`
		
		if (newSettings.CardManagementSide === -1) {
			cssContent += `
				div.CustomHWDiv div.content div.hwPreview.teacherPreview {border-left: solid 3px orangered; border-right: none}
			`
		}
		if (newSettings.CardManagementSide === 1) {
			cssContent += `
				div.CustomHWDiv div.content div.hwPreview.studentPreview {border-right: solid 3px green; border-left: none}
			`
		}
	}
	if (newSettings.DarkTheme !== CurrentSettings.DarkTheme) {
		AutoUpdateIFrameDarkTheme(newSettings.DarkTheme);
	}

	if (newSettings.PreviewContrastFix !== CurrentSettings.PreviewContrastFix) {
		AutoUpdateIFrameContrastFix(newSettings.PreviewContrastFix, newSettings.DarkTheme);
	}
	
	if (newSettings.ShowTeacherPreview !== CurrentSettings.ShowTeacherPreview) {
		if (find('div.CustomHWDiv') !== null) {
			if (Toast.find(lastWarnHwPreviewToastId) === null) {
				lastWarnHwPreviewToastId = 
					Toast.create("Некоторые изменения будут внесены только после повторного открытия окна с проверкой заданий", 4500, {zIndex: 100000000, closeText: "Понятно"})
			}			
		}
	}

	if (newSettings.HotKey_IFrameBridge !== CurrentSettings.HotKey_IFrameBridge) {
		if (!newSettings.HotKey_IFrameBridge) {
			if (typeof KeyboardController !== "undefined") KeyboardController.reset();
		} else if (find('div.CustomHWDiv') !== null && typeof HasUnbridgedPreviewFrames === "function" && HasUnbridgedPreviewFrames()) {
			if (Toast.find(lastWarnHwPreviewToastId) === null) {
				lastWarnHwPreviewToastId = 
					Toast.create("Некоторые изменения будут внесены только после повторного открытия окна с проверкой заданий", 4500, {zIndex: 100000000, closeText: "Понятно"})
			}
		}
	}

	if (!newSettings.HotKey_ExpandPreview) {
		document.body.classList.remove("ShiftV");
	}
	
	if (!newSettings.ShowTeacherPreview) {
		cssContent += `div.CustomHWDiv div.hwPreview.teacherPreview {display: none !important}`
	}
	
	
	if (newSettings.LoadingIndicatorFix) {
		cssContent += `
		body.main .loader {
			filter: hue-rotate(195deg);
			top: 50%;
			left: 50%;
			transform: translate(-50%, -50%);
			width: 0px;
			height: 0px;
		}`;
	}	
	
	if (newSettings.FullScreenHomeworkCard) {
		cssContent += `
			div.CustomHWDiv div.content {
				height: 100%;
			}
		
			body div.CustomHWDiv div.content div.hwBlock {
				min-height: 100%;
				margin-bottom: 5px;
				padding-top: 0px;
			}
			
		`
	}
	
	if (newSettings.ImproveSiteStyle) {
		cssContent += CSSImprove;
	}
	
	
	
	SettingsCssContent.textContent = cssContent;
	CurrentSettings = newSettings;
}


UpdateSettings();