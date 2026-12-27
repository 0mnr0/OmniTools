(() => {

	let icon = undefined;	
	let dropdown = undefined;
	let delayedFunc = undefined;
	
	const icons = {
		DEFAULT: getIcon('icons/sync.svg'),
		FAIL: getIcon('icons/sync_problem.svg'),
		SAVE: getIcon('icons/save.svg'),
		DONE: getIcon('icons/sync_done.svg'),
		DOWNLOAD: getIcon('icons/cloud_download.svg'),
		UPLOAD: getIcon('icons/cloud_upload.svg')
	}
	
	let targetData = {
		icon: icons.DEFAULT,
		classList: [],
		hint: null
	}

	function formatSyncTime(date) {
		const hours = String(date.getHours()).padStart(2, '0');
		const minutes = String(date.getMinutes()).padStart(2, '0');
		return `${hours}:${minutes}`;
	}

	const syncIcon = {
		get: () => { return icon; },
		
		setDelay: (fun, timer) => {
			syncIcon.clearDelay();
			delayedFunc = setTimeout(fun, timer);
		},
		
		clearDelay: () => {
			if (delayedFunc !== undefined) {
				clearTimeout(delayedFunc);
				delayedFunc = undefined;
			}
		},
		
		reset: () => {
			targetData.classList = [];
			targetData.hint = null;
			syncIcon.clearDelay();
		},
		
		setLoading: () => {
			const preservedHint = targetData.classList.includes('spinning') ? targetData.hint : null;
			syncIcon.reset();
			targetData.hint = preservedHint;
			targetData.icon = icons.DEFAULT;
			targetData.classList.push('spinning');
			SyncIconPrivate.Update();
		},
		
		setDefault: () => {
			syncIcon.reset();
			targetData.icon = icons.DEFAULT;
			SyncIconPrivate.Update();
		},
		
		setDone: (hint) => {
			syncIcon.reset();
			targetData.icon = icons.DONE;
			targetData.hint = hint || 'Данные синхронизированы';
			SyncIconPrivate.Update();
			syncIcon.setDelay(syncIcon.setDefault, 7500);
		},
		
		setFail: (hint) => {
			syncIcon.reset();
			targetData.icon = icons.FAIL;
			targetData.hint = hint || (
				typeof AccountSync !== "undefined" && !AccountSync.hasSynced()
					? 'Сначала загрузите данные с сервера'
					: 'Не удалось провести синхронизацию :('
			);
			SyncIconPrivate.Update();
		},
		
		setHint: (text) => {
			targetData.hint = text;
			SyncIconPrivate.Update();
		},

		refreshMenu: () => {
			if (dropdown && dropdown.isOpen) {
				dropdown.refresh();
			}
		}
	}
	
	
	const SyncIconPrivate = {
		Update: () => {
			if (!icon) return; // navBar didn't loaded yet, so when icon will be created it will be applied automatically
			icon.className = "SyncIcon";
			if (targetData.classList.length > 0) {
				icon.classList.add(...targetData.classList);
			}
			icon.src = targetData.icon || icons.DEFAULT;
			icon.title = targetData.hint || '';
		},
		
		MakeItExists: () => {
			if (navBar.find('img.SyncIcon[ext]') || icon) { return; }
			
			
			let divSync =  document.createElement('div');
			divSync.className = 'SyncDiv';
			divSync.innerHTML = `
				<img src="${icons.DEFAULT}" class="SyncIcon" ext>
				<img src="${getIcon('icons/question.svg')}" class="WhatIsThis">
			`
			
			navBar.prepend(divSync);
			
			icon = divSync.find('img.SyncIcon');
			SyncIconPrivate.InitDropdown();
			
			const iconHelper = divSync.find('img.WhatIsThis');
			iconHelper.onclick = SyncIconPrivate.WhatIsThis;
			SyncIconPrivate.Update();
		},

		InitDropdown: () => {
			if (!icon || dropdown) return;

			dropdown = AnchorDropdownController.register(icon, {
				CleanDOM: true,
				mountToBody: true,
				YDirectionDownOnly: true,
				closeOnSelect: true
			});
			dropdown.list.classList.add('SyncDropdownList');

			dropdown.setOptions([
				{
					type: 'info',
					text: 'Синхронизация',
					callBefore: ({ option, item }) => {
						const st = AccountSync.getStatus();
						if (st.inFlight) {
							option.text = 'Идёт синхронизация...';
							item.dataset.status = 'loading';
						} else if (!st.hasAuth) {
							option.text = 'Ожидание авторизации...';
							item.dataset.status = 'idle';
						} else if (st.status === 'load_failed' && !st.hasSynced) {
							option.text = 'Ошибка загрузки с сервера';
							item.dataset.status = 'error';
						} else if (st.status === 'save_failed') {
							option.text = 'Ошибка сохранения';
							item.dataset.status = 'error';
						} else if (st.hasSynced) {
							option.text = st.lastSyncTime
								? `Синхронизировано (${formatSyncTime(st.lastSyncTime)})`
								: 'Синхронизировано';
							item.dataset.status = 'ok';
						} else {
							option.text = 'Данные не загружены';
							item.dataset.status = 'idle';
						}
					}
				},
				{
					type: 'option',
					text: 'Загрузить с сервера',
					icon: icons.DOWNLOAD,
					callbackName: 'syncPull',
					hint: 'Скачать доверенных учеников и промпты с сервера',
					callBefore: ({ option }) => {
						const st = AccountSync.getStatus();
						option.setDisabled(st.inFlight || !st.hasAuth);
					}
				},
				{
					type: 'option',
					text: 'Сохранить на сервер',
					icon: icons.UPLOAD,
					callbackName: 'syncPush',
					hint: 'Отправить синхронизируемые параметры на сервер',
					visible: false,
					callBefore: ({ option }) => {
						const st = AccountSync.getStatus();
						option.setVisible(st.hasSynced);
						option.setDisabled(st.inFlight || !st.hasAuth);
					}
				}
			]);

			dropdown.setOnChoice(async (choice) => {
				if (choice.callbackName === 'syncPull') {
					await AccountSync.get({ silent: false });
				} else if (choice.callbackName === 'syncPush') {
					const result = await AccountSync.send(false);
					if (result?.ok) {
						Toast.create(
							"Изменения сохранены, на других устройствах новые данные появятся после перезагрузки страницы",
							5000,
							{}
						);
					} else if (result?.reason === 'NOT_SYNCED_YET') {
						Toast.create("Сначала загрузите данные с сервера", 4500, {});
					} else if (!result?.busy && !result?.stale) {
						Toast.create("Не удалось сохранить данные на сервер :(", 4500, {});
					}
				}
			});
		},
		
		WhatIsThis: () => {
			BrowserContext.runtime.sendMessage({
				type: 'OPEN_POPUP',
				highlight: { tab: 'AuthorsTab', click: '.ReadFAQDiv', highlight: 'div.Question.WhatIsSync' }
			});
		}
	}
	
	
	window.ForSyncIconEvent = () => {
		SyncIconPrivate.MakeItExists();
	}
	window.syncIcon = syncIcon;
	

})()