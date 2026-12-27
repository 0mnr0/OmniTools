import { getMedia } from "./lib/media.js";
import { toTransferable } from "./lib/transfer.js";
import IDBSettings from "./DBStore.js";
import GlobalDatabase from "./GlobalDatabase.js";

const isFirefox = navigator.userAgent.toLowerCase().includes('firefox');
const BrowserContext = isFirefox ? browser : (typeof chrome !== "undefined" ? chrome : browser);
const ExtensionVersion = BrowserContext.runtime.getManifest().version;
const log = console.log;
IDBSettings.registerBridge();
GlobalDatabase.registerBridge();

if (BrowserContext.runtime?.onInstalled) {
	BrowserContext.runtime.onInstalled.addListener((details) => {
		if (details?.reason === "update") {
			IDBSettings.init().catch((err) => {
				console.warn("[cache] failed to run migration on update:", err);
			});
		}
	});
}

const handlers = {
	async getMedia({ url, opts }) {
		return toTransferable(await getMedia(url, opts));
	}
};

BrowserContext.runtime.onMessage.addListener((msg, sender, sendResponse) => {
	const handler = handlers[msg?.type];
	if (!handler) return false;

	handler(msg)
		.then(sendResponse)
		.catch((e) => sendResponse({ ok: false, error: String(e) }));

	return true;
});




const DOMAIN = "omni.top-academy.ru";
const COOKIE_NAME = "city_id";

function phpUnserialize(str) {
    let match = str.match(/\{i:0;s:\d+:"([^"]+)";i:1;i:(\d+);}/);
    return match ? { [match[1]]: parseInt(match[2]) } : null;
}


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


let UserSettings = {};

const DefaultValues = {
	MaxCacheSize: 200,
	DarkTheme: true,
	ImproveSiteStyle: true,
	HotKey_OneClickSend: true,
	HotKey_IFrameBridge: true,
	LoadingIndicatorFix: true,
	AiLearning: true,
	PreviewContrastFix: true,
	CardManagementSide: 0,
	SelectedServer: "https://journalui.ru"
};





async function SetupDefault () {
	UserSettings = await Settings.getAll();
	
	const DefaultValuesKeys = Object.keys(DefaultValues);
	for (let i = 0; i < DefaultValuesKeys.length; i++) {
		const key = DefaultValuesKeys[i]
		if (await Settings.isKeyExists(key) === false) {
			await Settings.set(key, DefaultValues[key])
		}
	}
	
}
SetupDefault();





let pendingPopupHighlight = null;
const POPUP_HIGHLIGHT_TTL_MS = 10_000;

function setPendingPopupHighlight(what) {
	if (!what || typeof what !== 'object') {
		pendingPopupHighlight = null;
		return;
	}
	pendingPopupHighlight = { what, ts: Date.now() };
}

function consumePendingPopupHighlight() {
	const item = pendingPopupHighlight;
	pendingPopupHighlight = null;
	if (!item) return null;
	if (Date.now() - item.ts > POPUP_HIGHLIGHT_TTL_MS) return null;
	return item.what;
}

BrowserContext.runtime.onMessage.addListener((msg, sender, sendResponse) => {
	if (msg.type === "OmniTools.events.SettingsChange") {
		console.log("Settings changed!");
	    (async () => {
			const tabs = await BrowserContext.tabs.query({url: "*://omni.top-academy.ru/*"});
			await SetupDefault();

			for (const tab of tabs) {
				try {
					await BrowserContext.tabs.sendMessage(tab.id, {
						type: "OmniTools.events.SettingsChange"
					});
				} catch (e) {
					log(e);
				}
			}
			UserSettings = await Settings.getAll()
		})();
		sendResponse({ ok: true });
		return false;
	}
	
    if (msg.type === 'OPEN_POPUP') {
		if (msg.highlight) {
			setPendingPopupHighlight(msg.highlight);
		} else {
			pendingPopupHighlight = null;
		}
		const actionApi = BrowserContext.action ?? BrowserContext.browserAction;
		if (actionApi?.openPopup && !msg.asNewTab) {
			actionApi.openPopup().catch(() => {
				BrowserContext.tabs.create({
					url: BrowserContext.runtime.getURL('popup/settings.html')
				});
			});
		} else {
			BrowserContext.tabs.create({
				url: BrowserContext.runtime.getURL('popup/settings.html')
			});
		}
		return false;
	}

	if (msg.type === 'POPUP_HIGHLIGHT') {
		setPendingPopupHighlight(msg.what);
		return false;
	}

	if (msg.type === 'POPUP_CONSUME_HIGHLIGHT') {
		sendResponse({ ok: true, what: consumePendingPopupHighlight() });
		return false;
	}

	if (msg.type === 'POPUP_CLEAR_HIGHLIGHT') {
		pendingPopupHighlight = null;
		sendResponse({ ok: true });
		return false;
	}

    if (msg.type === 'OPEN_SETTINGS_TAB') {
		BrowserContext.tabs.create({
			url: BrowserContext.runtime.getURL('popup/settings.html')
		});
		sendResponse({ ok: true });
		return false;
	}
	
	if (msg.type === "VersionBumper") {
        sendResponse({ status: BrowserContext.runtime.getManifest() });
		return false;
    }

	if (msg.type === "DownloadFile") {
		if (!BrowserContext.downloads?.download) {
			sendResponse({ ok: false, error: "The downloads API is unavailable in Safari" });
			return false;
		}
		BrowserContext.downloads.download(
			{ url: msg.url, filename: msg.filename, conflictAction: "uniquify" },
			(id) => {
				if (BrowserContext.runtime.lastError) {
					sendResponse({ ok: false, error: BrowserContext.runtime.lastError.message });
				} else {
					sendResponse({ ok: true, id });
				}
			}
		);
		return true;
	}
  
	return false;
});