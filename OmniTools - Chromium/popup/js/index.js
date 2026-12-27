const isFirefox = navigator.userAgent.toLowerCase().includes('firefox');
const BrowserContext = isFirefox ? browser : (typeof chrome !== "undefined" ? chrome : browser);
const SettingsPane = find('.settingsPane');
let UserSettings = {};

let isPopupReady = false;
let skipSaveLastSection = false;
let pendingPopupHighlight = null;
const highlightTimers = new WeakMap();
const HIGHLIGHT_DURATION_MS = 3000;

function escapeCssIdent(value) {
	if (typeof CSS !== 'undefined' && typeof CSS.escape === 'function') {
		return CSS.escape(value);
	}
	return String(value).replace(/([^\w-])/g, '\\$1');
}

function clearHighlightState(el) {
	const existing = highlightTimers.get(el);
	if (!existing) return;
	if (existing.rafId !== null) {
		cancelAnimationFrame(existing.rafId);
	}
	if (existing.timeoutId !== null) {
		clearTimeout(existing.timeoutId);
	}
	highlightTimers.delete(el);
}

function queryInContext(section, selector) {
	if (typeof selector !== 'string' || !selector.trim()) return null;
	try {
		return section?.querySelector(selector) || find(selector);
	} catch (e) {
		warn('Invalid POPUP_HIGHLIGHT selector:', selector, e);
		return null;
	}
}

function handlePopupHighlight(what) {
	if (!what || typeof what !== 'object') {
		return { ok: false, reason: 'INVALID_PAYLOAD' };
	}

	let section = null;
	if (typeof what.tab === 'string' && what.tab.trim()) {
		const escapedTab = escapeCssIdent(what.tab.trim());
		const tabBtn = find(`div.leftPane div[SettingLinkedTo="${escapedTab}"]`);
		if (tabBtn) {
			skipSaveLastSection = true;
			try {
				tabBtn.click();
			} finally {
				skipSaveLastSection = false;
			}
		} else {
			warn('POPUP_HIGHLIGHT tab not found:', what.tab);
		}
		section = find(`div.SettingSection.${escapedTab}`);
	}

	const clickSelectors = Array.isArray(what.click)
		? what.click
		: (what.click ? [what.click] : []);

	for (const selector of clickSelectors) {
		const clickTarget = queryInContext(section, selector);
		if (clickTarget) {
			clickTarget.click();
		} else {
			warn('POPUP_HIGHLIGHT click target not found:', selector);
		}
	}

	if (typeof what.highlight === 'string' && what.highlight.trim()) {
		const target = queryInContext(section, what.highlight);
		if (!target) {
			warn('POPUP_HIGHLIGHT target not found:', what.highlight);
			return { ok: false, reason: 'HIGHLIGHT_TARGET_NOT_FOUND' };
		}

		clearHighlightState(target);
		target.classList.remove('HighLightAction');

		const rafId = requestAnimationFrame(() => {
			target.scrollIntoView({ behavior: 'smooth', block: 'center' });
			void target.offsetWidth;
			target.classList.add('HighLightAction');

			const timeoutId = setTimeout(() => {
				target.classList.remove('HighLightAction');
				highlightTimers.delete(target);
			}, HIGHLIGHT_DURATION_MS);

			highlightTimers.set(target, { rafId: null, timeoutId });
		});

		highlightTimers.set(target, { rafId, timeoutId: null });
	}

	return { ok: true };
}

BrowserContext.runtime.onMessage.addListener((msg, sender, sendResponse) => {
	if (msg?.type !== 'POPUP_HIGHLIGHT') return false;
	BrowserContext.runtime.sendMessage({ type: 'POPUP_CLEAR_HIGHLIGHT' }, () => {
		void BrowserContext.runtime.lastError;
	});
	if (!isPopupReady) {
		pendingPopupHighlight = msg.what;
		sendResponse({ ok: true, queued: true });
		return false;
	}
	sendResponse(handlePopupHighlight(msg.what));
	return false;
});

if (isFirefox) {
	document.body.classList.add('FF')
}

async function UpdateSize() {
	let res = await BrowserContext.runtime.sendMessage({ __idbBridge: true, method: "getSize", args: [] });
	if (!res.ok) {res = {result: {count: 0, kb: 0}}} // db was cleared
	let dbSize = res.result;
	UpdateSizeCounters(dbSize.kb);
}

(async () => {
	
	function GenerateSwitch(SettingName) {
		const isEnabled = false;
		return `
		<label class="toggle-switch">
			<input type="checkbox" ${isEnabled ? 'checked' : ''}/>
			<span class="slider"></span>
		</label>
		`
	}
	
	
	document.runSettingBing = async () => {
		const pendingHighlightPromise = BrowserContext.runtime
			.sendMessage({ type: 'POPUP_CONSUME_HIGHLIGHT' })
			.then((res) => res?.what || null)
			.catch(() => null);
		SettingsPane.innerHTML = await GenerateSettingsCode();
		TranslateAssistant.translate.all();
		
		
		SettingsPane.findAll('div.SettingLine h2').forEach(el => {
			el.onclick = () => {findInput(el.getAttribute('data-i18n'))}
		});
		
		SettingsPane.findAll('div.SettingLine input[type="checkbox"]').forEach(el => {
			el.onclick = () => {
				const settingName = el.getAttribute('SettingName');
				UserSettings[settingName] = el.checked;
				Settings.set(settingName, el.checked);
				if (settingName === 'dbgAddDebugServer') {
					ServerChooseController.onDebugServerToggle();
				}
			}
		});
		
		SettingsPane.findAll('div.SettingLine input[type="range"]').forEach(el => {
			let SetName = el.getAttribute('SettingName');
			
			
			
			el.addEventListener('input', async () => {
				notifySettingsChange();
				if (SetName) {
					let NewValue = Number(el.value);
					if (SetName === 'PatSpeed') {NewValue = Math.round(NewValue*100); if (NewValue>=98 && NewValue<=102) { el.value = 1; NewValue = 100;}}

					const RangeTextValue = el.nextElementSibling;
					if (RangeTextValue) {RangeTextValue.textContent = `${NewValue}%`}
				}
			});
			
			if (SetName === 'PatVolume') {
				el.addEventListener('change', async () => {
					let NewValue = Number(el.value)
					await Settings.set(SetName, NewValue);
					await loadPackData();
					runPatSound();
				})
			}
			
			if (SetName === 'PatSpeed') {
				el.addEventListener('change', async () => {
					let NewValue = Number(el.value)
					await Settings.set(SetName, NewValue);
					await loadPackData();
				})
			}
		});
		
		
		
			// Divides Switcher
			
			findAll('div.SettingsDiv div.leftPane > div > div').forEach(settingType => {
				
				settingType.onclick = () => {
					let newDivide = settingType.getAttribute('SettingLinkedTo')
					if (newDivide.toLowerCase() === "none") {return}
					
					ClearAllSettingTypes();
					UpdateSize();
					findAll('div.SettingSection').forEach(SettingDisplayingType => {
						SettingDisplayingType.classList.remove('Chosen');
						SettingDisplayingType.classList.add('Hidden');
					});
					if (!skipSaveLastSection) {
						LocalStorage.save('LastSection', newDivide);
					}
					let CurrentSetting = find(`div.SettingSection.${newDivide}`);
					if (!CurrentSetting) {warn('Setting Div is not found :('); return}
					CurrentSetting.classList.remove('Hidden');
					CurrentSetting.classList.add('Chosen');
					CurrentSetting.classList.remove('FAQVisible');
					settingType.classList.add('active');
					
					if (newDivide === 'ServerChoose') {
						ServerChooseController.onSectionOpen();
					}
				}
			});
			ServerChooseController.init();
		
		
		

		
		
		
		setGitListener();
		MadeWithController.init();
		TypesRegister();
		MaxCacheMemoryController();
		RegCacheCleaners();
		UpdateActiveCacheChoice();
		setOnFirefoxListener();
		setOnFAQListener();
		regPingStatus();
		ListenForSideSelection();
		UpdateTypes('functions', 1) // Global Settings Roulette
		UpdateTypes('functions', 2) // Homework Settings Roulette
		setTimeout(() => {
			CreateStyle('EnableTransitions', '* { transition: all .32s, scrollbar-color 0s, scrollbar-width 0s; }');
		}, 100);
		setInterval(UpdateSize, 2000);
		const consumedHighlight = await pendingHighlightPromise;
		const initialHighlight = pendingPopupHighlight ?? consumedHighlight;
		pendingPopupHighlight = null;

		if (!initialHighlight?.tab) {
			const LastSectionOpened = LocalStorage.get('LastSection');
			if (LastSectionOpened) {
				find(`div[settinglinkedto="${LastSectionOpened}"]`)?.click();
			}
		}

		isPopupReady = true;
		if (initialHighlight) {
			handlePopupHighlight(initialHighlight);
		}
	}
})();


async function ListenForSideSelection() {
	let previewDiv = find('div.MiniHWPanelSidePreview');
	let previews = findAll('div.MiniHWPanelSidePreview div.Selection');
	function UpdateMainDiv(num) {
		previewDiv.setAttribute('var', num);
	}
	
	previews.forEach(side => {
		side.onclick = async () => {
			let newSide = Number(side.getAttribute('value'));
			if (Number.isNaN(newSide)) return;
			
			await Settings.set("CardManagementSide", newSide);
			previews.forEach(s => {s.classList.remove('Chosen');})
			UpdateMainDiv(newSide);
			
			side.classList.add("Chosen");
		}
	});
	
	let currentSide = await Settings.get("CardManagementSide", 0);
	let targetSide = find(`div.MiniHWPanelSidePreview div.Selection[value="${currentSide}"]`);
	if (!targetSide) {
		warn("Value is corrupted, setting to default");
		previewDiv.find('div.Selection[value="0"]').classList.add('Chosen');
		await Settings.set("CardManagementSide", 0);
		UpdateMainDiv(0);
		return;
	}
	UpdateMainDiv(currentSide);
	
	targetSide.classList.add('Chosen');
	
}

function UpdateActiveCacheChoice() {
	let currentCacheSize = UserSettings.MaxCacheSize;
	let cacheField = find(`div.MemoryUsageControl div.MemoryUsageControlList div.UsageControlOption[mem="${currentCacheSize}"]`);
	findAll(`div.MemoryUsageControl div.MemoryUsageControlList div.UsageControlOption`).forEach(field => {
		field.classList.remove('active')
	})
	if (cacheField) {
		cacheField.classList.add('active')
	}
	
}

function setOnFirefoxListener() {
	let targetDiv = find('div.SettingSection.AuthorsTab div.NowInFirefox');
	
	if (!targetDiv) return
	targetDiv.onclick = () => {
		window.open('https://addons.mozilla.org/ru/firefox/addon/omni-tools/', target='_blank')
	}
}

function setOnFAQListener() {
	let targetDiv = find('div.ReadFAQDiv');
	let AuthorsTab = find('div.SettingSection.AuthorsTab')
	
	if (!targetDiv) return
	targetDiv.onclick = () => {
		AuthorsTab.classList.add('FAQVisible');
	}
	
	findAll('div.FAQList div.Question:not(.GoBackFAQ)').forEach(q => {
		q.onclick = () => {
			if (q.classList.contains('Expanded')) {
				q.classList.remove('Expanded');
			} else {
				q.classList.add('Expanded');
			}
		}
	})
	
	
	find('div.FAQList div.Question.GoBackFAQ').onclick = () => {
		AuthorsTab.classList.remove('FAQVisible');
	}
}

function notifySettingsChange(){
	BrowserContext.runtime.sendMessage({type: "OmniTools.events.SettingsChange"}, () => {});
	onSettingsChanged();
}
const PING_INTERVAL = 60_000;
const PING_TIME_KEY = 'regPingStatus:lastSuccess';
const PING_CACHE_KEY = 'regPingStatus:lastPayload';
let pingTimer = null;

function scheduleNextPing(delay) {
	clearTimeout(pingTimer);
	pingTimer = setTimeout(regPingStatus, delay);
}

function regPingStatus() {
	let ParentPingDiv = find('div.ServerStatuses');
	let PingingSpan = ParentPingDiv.find('span.LoadingServStat');
	PingingSpan.classList.add('Pinging');
	ParentPingDiv.onclick = () => {
		window.open('https://status.journalui.ru/', '_blank');
	};

	const Statuses = {
		"OK": {name: 'ok', filter: ''},
		"GLITCH": {name: 'glitch', filter: 'hue-rotate(265deg)'},
		"FAIL": {name: 'fail', filter: 'contrast(2) hue-rotate(265deg)'},
		"MALFUNCTION": {name: 'malf', filter: 'contrast(2) hue-rotate(225deg)'}
	};

	function StatusByRate(rate) {
		if (rate < 50) return Statuses.MALFUNCTION;
		if (rate < 75) return Statuses.FAIL;
		if (rate < 95) return Statuses.GLITCH;
		return Statuses.OK;
	}

	function GetServiceStatus(dat) {
		if (!dat || !dat.alive) return Statuses.MALFUNCTION;
		return StatusByRate(dat.successRate);
	}

	function CalcAvgStatus(payload) {
		const services = Object.values(payload);
		if (services.length === 0) return Statuses.MALFUNCTION;

		let sum = 0;
		for (const service of services) {
			sum += service.alive ? service.successRate : 0;
		}
		return StatusByRate(sum / services.length);
	}

	function UpdateIcons(OmniStatus, AverageStatus) {
		let OmniIcon = ParentPingDiv.find('div.Omni img.PingIco');
		OmniIcon.style.filter = OmniStatus.filter;

		let GlobalIcon = ParentPingDiv.find('div.Global img.PingIco');
		GlobalIcon.style.filter = AverageStatus.filter;
	}

	function ApplyPayload(payload) {
		const OmniStatus = GetServiceStatus(payload.Omni);
		const AverageStatus = CalcAvgStatus(payload);
		UpdateIcons(OmniStatus, AverageStatus);
		ParentPingDiv.classList.add('WasLoaded');
		PingingSpan.classList.add('Hidden');
		PingingSpan.classList.remove('Pinging');
	}


	const lastSuccess = Number(localStorage.getItem(PING_TIME_KEY)) || 0;
	const remaining = PING_INTERVAL - (Date.now() - lastSuccess);

	if (remaining > 0) {
		try {
			const cached = JSON.parse(localStorage.getItem(PING_CACHE_KEY));
			if (cached) ApplyPayload(cached);
		} catch (e) { }

		scheduleNextPing(remaining);
		return;
	}

	if (!ParentPingDiv.classList.contains('WasLoaded')) {
		PingingSpan.classList.remove('Hidden');
		PingingSpan.classList.add('Pinging');
	}

	fetcher('https://status.journalui.ru/health', 'GET', null).then(res => {
		if (!res.ok) throw new Error('Health check failed');
		const payload = res.data;

		ApplyPayload(payload);

		try {
			localStorage.setItem(PING_TIME_KEY, String(Date.now()));
			localStorage.setItem(PING_CACHE_KEY, JSON.stringify(payload));
		} catch (e) { console.log(e); }
		PingingSpan.classList.remove('Pinging');
	}).catch(err => {
		console.log(err);
		PingingSpan.classList.remove('Pinging');
		PingingSpan.classList.add('Hidden');
	}).finally(() => {
		scheduleNextPing(PING_INTERVAL);
	});
}

function MaxCacheMemoryController() {
	const allOptions = findAll('div.MemoryUsageControl div.MemoryUsageControlList div.UsageControlOption');
	allOptions.forEach(option => {
		option.addEvent('click', async () => {
			const targetMemory = option.getAttribute('mem');
			if (targetMemory < 30) {
				console.warn("Min cache size: 30");
				return
			}
			
			await Settings.set("MaxCacheSize", targetMemory);
			UserSettings.MaxCacheSize = Number(targetMemory);
			UpdateSize();
			UpdateActiveCacheChoice();
		})
	})
}

function RegCacheCleaners() {
	const clearOld = find('div.CacheControl button#resetOldCache')
	const clearAll = find('div.CacheControl button#resetAllCache')
	
	
	clearOld.onclick = async () => {
		clearOld.disabled = true;
		let res = await clearOldCacheFunc("HWCacheDB");
		
		if (res > 0) {			
			Toast.create(TranslateAssistant.translate.get('DoneAndCleared') + res, 3000, {});
		} else {
			Toast.create(TranslateAssistant.translate.get('DoneAndNotCleared'), 3000, {});
		}
		UpdateActiveCacheChoice();
		UpdateSize();
		clearOld.disabled = false;
	}
	
	clearAll.onclick = async () => {
		clearAll.disabled = true;
		let res = confirm(TranslateAssistant.translate.get('ResetAllCacheConfirm'));
		if (res) {
			await eraseIndexedDB("HWCacheDB")
			Toast.create(TranslateAssistant.translate.get('Done'), 3000, {});
			UpdateActiveCacheChoice();
			UpdateSize();
		}
		clearAll.disabled = false;
	}
}

const getCleanDomain = function(url) {
  try {
	  let checkUrl = url.startsWith('http://') || url.startsWith('https://') ? url : 'https://' + url;
	  
      let parsed = new URL(checkUrl);
      return parsed.hostname.replace(/^www\./, '').replaceAll("/","");
  } catch (e) {
      return null;
  }
}
function ClearAllSettingTypes() {
	findAll('div.SettingsDiv div.leftPane > div > div' ).forEach(settingType => { settingType.classList.remove('active'); })
}





const manifestData = BrowserContext.runtime.getManifest();
if (manifestData && manifestData.version) {
	let versionDisplay = find('span.Extension.version');
	
	versionDisplay.textContent = "2.0.0 Beta5";
	versionDisplay.onclick = () => {
		// return; // i dont want to show that afwul design
		ClearAllSettingTypes();
		
		findAll('div.SettingSection').forEach(SettingDisplayingType => {
			SettingDisplayingType.classList.remove('Chosen');
			SettingDisplayingType.classList.add('Hidden');
		});
		let CurrentSetting = find(`div.SettingSection.changeLog`);
		if (!CurrentSetting) {warn('Setting Div is not found :('); return}
		
		CurrentSetting.classList.remove('Hidden');
		CurrentSetting.classList.add('Chosen');
		
	};
}

function setGitListener() {
	find('div.OpenGitHub').onclick = () => {
		window.open('https://github.com/0mnr0/OmniTools/tree/main-v2', '_blank')
	}
	find('div.github.tg').onclick = () => {
		window.open('https://dsvl0.t.me/', '_blank')
	}
}











const ServerChooseController = {
	PING_TIMEOUT: 4000,
	AUTO_PING_STALE_MS: 15_000,

	initialized: false,
	isPingingAll: false,
	pingRunId: 0,
	lastFullPingAt: 0,
	sectionEl: null,
	listEl: null,
	refreshBtn: null,

	getSelectedAddress() {
		const raw = UserSettings.SelectedServer || ServerManager.DEFAULT_SERVERS[0]?.address || "";
		return serverManager._normalizeAddress(raw);
	},

	getVisibleServers() {
		return serverManager.getVisible(Boolean(UserSettings.dbgAddDebugServer));
	},

	init() {
		if (typeof serverManager === "undefined") return;
		this.sectionEl = find('div.SettingSection.ServerChoose');
		this.listEl = this.sectionEl?.querySelector('.ServerList') || null;
		this.refreshBtn = this.sectionEl?.querySelector('button.ServerPingRefresh') || null;
		if (!this.sectionEl || !this.listEl || !this.refreshBtn) return;

		this.refreshBtn.onclick = () => this.pingAllServers(true);
		this.initialized = true;
		this.renderList();
	},

	onSectionOpen() {
		if (!this.initialized) {
			this.init();
		}
		if (!this.initialized) return;

		this.renderList();
		if (!this.isPingingAll && (Date.now() - this.lastFullPingAt > this.AUTO_PING_STALE_MS)) {
			this.pingAllServers(false);
		}
	},

	onDebugServerToggle() {
		if (!this.initialized) return;
		this.lastFullPingAt = 0;
		this.renderList();
		if (this.sectionEl.classList.contains('Chosen')) {
			this.pingAllServers(true);
		}
	},

	renderList() {
		if (!this.listEl) return;
		const selectedAddress = this.getSelectedAddress();
		const servers = this.getVisibleServers();
		this.listEl.innerHTML = "";

		for (const server of servers) {
			const card = document.createElement('div');
			card.className = 'ServerCard';
			if (server.address === selectedAddress) {
				card.classList.add('active');
			}
			card.dataset.address = server.address;

			const header = document.createElement('div');
			header.className = 'ServerCardHeader';

			const titleWrap = document.createElement('div');
			titleWrap.className = 'ServerCardTitleWrap';

			const addressSpan = document.createElement('span');
			addressSpan.className = 'ServerAddress';
			addressSpan.textContent = server.address;
			titleWrap.appendChild(addressSpan);

			if (!server.visible) {
				const devBadge = document.createElement('span');
				devBadge.className = 'ServerDevBadge';
				devBadge.textContent = TranslateAssistant.translate.get('ServerDevBadge');
				titleWrap.appendChild(devBadge);
			}

			const pingBadge = document.createElement('div');
			pingBadge.className = 'ServerPingBadge idle';

			const pingIcon = document.createElement('img');
			pingIcon.className = 'ServerPingIco';
			pingIcon.src = 'icons/ping_icon.svg';
			pingIcon.alt = '';

			const pingText = document.createElement('span');
			pingText.className = 'ServerPingText';
			pingText.textContent = '—';

			pingBadge.appendChild(pingIcon);
			pingBadge.appendChild(pingText);

			header.appendChild(titleWrap);
			header.appendChild(pingBadge);

			const desc = document.createElement('p');
			desc.className = 'ServerDesc';
			desc.textContent = server.text || "";

			card.appendChild(header);
			card.appendChild(desc);

			card.addEventListener('click', () => this.selectServer(server.address));
			pingBadge.addEventListener('click', (e) => {
				e.stopPropagation();
				this.pingSingleServer(server);
			});

			this.listEl.appendChild(card);

			const cached = serverManager.getLastPing(server.address);
			this.applyCardPingState(server.address, cached ? 'done' : 'idle', cached);
		}
	},

	async selectServer(address) {
		const normalized = serverManager._normalizeAddress(address);
		if (!normalized) return;

		UserSettings.SelectedServer = normalized;
		await Settings.set("SelectedServer", normalized);

		if (!this.listEl) return;
		this.listEl.querySelectorAll('.ServerCard').forEach(card => {
			card.classList.toggle('active', card.dataset.address === normalized);
		});
	},

	findCard(address) {
		if (!this.listEl) return null;
		return Array.from(this.listEl.querySelectorAll('.ServerCard'))
			.find(el => el.dataset.address === address) || null;
	},

	async pingWithFallback(server) {
		let result = await serverManager.ping(server, { timeout: this.PING_TIMEOUT });
		if (!result.reachable && !result.timedOut) {
			result = await serverManager.ping(server, { timeout: this.PING_TIMEOUT, mode: "no-cors" });
		}
		return result;
	},

	applyCardPingState(address, state, pingResult = null) {
		const card = this.findCard(address);
		if (!card) return;
		const badge = card.querySelector('.ServerPingBadge');
		const textEl = card.querySelector('.ServerPingText');
		if (!badge || !textEl) return;

		badge.classList.remove('idle', 'checking', 'ok', 'warn', 'slow', 'offline');

		const msLabel = TranslateAssistant.translate.get('ServerPingMs');
		const clickHint = TranslateAssistant.translate.get('ServerPingClickHint');

		if (state === 'checking') {
			badge.classList.add('checking');
			textEl.textContent = TranslateAssistant.translate.get('ServerPingChecking');
			badge.title = clickHint;
			return;
		}

		if (state === 'idle' || !pingResult) {
			badge.classList.add('idle');
			textEl.textContent = '—';
			badge.title = clickHint;
			return;
		}

		if (pingResult.ok === true) {
			const statusClass = pingResult.latency <= 250
				? 'ok'
				: (pingResult.latency <= 700 ? 'warn' : 'slow');
			badge.classList.add(statusClass);
			textEl.textContent = `${pingResult.latency} ${msLabel}`;
			const statusPart = pingResult.status > 0 ? ` (HTTP ${pingResult.status})` : '';
			badge.title = `${pingResult.url} — ${pingResult.latency} ${msLabel}${statusPart}\n${clickHint}`;
			return;
		}

		if (pingResult.reachable === true && !pingResult.ok) {
			badge.classList.add(pingResult.status >= 500 ? 'offline' : 'warn');
			textEl.textContent = `${pingResult.latency} ${msLabel} (${pingResult.status})`;
			badge.title = `${pingResult.url} — HTTP ${pingResult.status} (${pingResult.latency} ${msLabel})\n${clickHint}`;
			return;
		}

		if (pingResult.timedOut === true) {
			badge.classList.add('offline');
			textEl.textContent = TranslateAssistant.translate.get('ServerPingTimeout');
			badge.title = `${pingResult.url} — ${pingResult.error}\n${clickHint}`;
			return;
		}

		badge.classList.add('offline');
		textEl.textContent = TranslateAssistant.translate.get('ServerPingOffline');
		badge.title = `${pingResult.url} — ${pingResult.error || 'Offline'}\n${clickHint}`;
	},

	async pingSingleServer(server) {
		this.applyCardPingState(server.address, 'checking');
		const result = await this.pingWithFallback(server);
		this.applyCardPingState(server.address, 'done', result);
	},

	async pingAllServers(force = false) {
		if (this.isPingingAll && !force) return;
		if (!this.initialized || !this.refreshBtn) return;

		const runId = ++this.pingRunId;
		this.isPingingAll = true;
		this.refreshBtn.disabled = true;

		const servers = this.getVisibleServers();
		for (const server of servers) {
			this.applyCardPingState(server.address, 'checking');
		}

		try {
			await Promise.all(
				servers.map(async (server) => {
					const result = await this.pingWithFallback(server);
					if (this.pingRunId === runId) {
						this.applyCardPingState(server.address, 'done', result);
					}
				})
			);
		} finally {
			if (this.pingRunId === runId) {
				this.lastFullPingAt = Date.now();
				this.isPingingAll = false;
				this.refreshBtn.disabled = false;
			}
		}
	}
};

