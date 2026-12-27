(() => {
	let syncedUID = null;
	let inFlight = false;
	let lastSyncTime = null;
	let lastStatus = "idle"; // "idle" | "loading" | "synced" | "load_failed" | "save_failed"

	function hasValidAuth() {
		return (
			typeof TeacherUID === "string" &&
			TeacherUID.trim().length > 0 &&
			Boolean(TeacherToken)
		);
	}

	function refreshSyncMenu() {
		if (typeof syncIcon !== "undefined" && typeof syncIcon.refreshMenu === "function") {
			syncIcon.refreshMenu();
		}
	}

	window.AccountSync = {
		hasSynced: () => {
			return hasValidAuth() && syncedUID === TeacherUID;
		},

		isBusy: () => {
			return inFlight;
		},

		getStatus: () => {
			return {
				status: lastStatus,
				hasSynced: hasValidAuth() && syncedUID === TeacherUID,
				inFlight,
				lastSyncTime,
				hasAuth: hasValidAuth()
			};
		},

		reset: () => {
			syncedUID = null;
			lastSyncTime = null;
			lastStatus = "idle";
			if (typeof syncIcon !== "undefined") {
				syncIcon.setDefault();
				refreshSyncMenu();
			}
		},

		onAccountLogin: async () => {
			if (syncedUID !== TeacherUID) {
				lastStatus = "idle";
				lastSyncTime = null;
			}
			return await AccountSync.get({ silent: true });
		},
		
		get: async ({ silent = false } = {}) => {
			if (inFlight) {
				return { ok: false, busy: true };
			}

			inFlight = true;
			lastStatus = "loading";
			syncIcon.setLoading();
			syncIcon.setHint("Загрузка данных с сервера...");
			refreshSyncMenu();

			let r;
			try {
				r = await AccountSync.nativeGet();
			} finally {
				inFlight = false;
			}

			if (r.ok) {
				syncedUID = TeacherUID;
				lastSyncTime = new Date();
				lastStatus = "synced";
				syncIcon.setDone("Вы синхронизированы");
				syncIcon.setDelay(syncIcon.setDefault, 15000);
				refreshSyncMenu();
				if (!silent && typeof Toast !== "undefined") {
					Toast.create(
						r.synced.length > 0
							? "Загружено с сервера: " + r.synced.join(", ")
							: "Данные с сервера загружены",
						4000,
						{}
					);
				}
			} else if (!r.stale) {
				lastStatus = "load_failed";
				syncIcon.setFail("Не удалось загрузить данные с сервера");
				refreshSyncMenu();
				if (!silent && typeof Toast !== "undefined") {
					Toast.create("Не удалось загрузить данные с сервера", 4500, {});
				}
			}

			return r;
		},

		nativeGet: async () => {
			if (!hasValidAuth()) {
				return { ok: false, synced: [] };
			}

			const expectedUID = TeacherUID;
			const sURL = await EnsureServerURL();
			const res = await fetcher(
				sURL + "/teacherTools/getSync",
				"GET",
				null,
				false,
				GetServerHeaders()
			);

			if (!res?.ok || !res.data || typeof res.data !== "object") {
				console.warn("AccountSync.get failed:", res);
				return { ok: false, synced: [], response: res };
			}

			if (TeacherUID !== expectedUID) {
				return { ok: false, synced: [], stale: true };
			}

			const data = res.data;
			const synced = [];

			if (Array.isArray(data.TrustedStudents)) {
				const trustedIds = data.TrustedStudents.filter(
					(id) => typeof id === "string" && id.trim().length > 0
				);
				if (trustedIds.length > 0) {
					if (TeacherUID !== expectedUID) {
						return { ok: false, synced, stale: true };
					}
					try {
						const count = await TrustedStudentManager.setList(trustedIds, true);
						if (count > 0) {
							synced.push("Список доверенных учеников");
						}
					} catch (err) {
						console.warn("AccountSync.get TrustedStudents failed:", err);
					}
				}
			}

			if (Array.isArray(data.AiReviewRules)) {
				const reviewRules = data.AiReviewRules.filter(
					(item) =>
						item &&
						typeof item === "object" &&
						typeof item.studId === "string" &&
						item.studId.trim().length > 0 &&
						typeof item.template === "string" &&
						item.template.trim().length > 0
				);
				if (reviewRules.length > 0) {
					if (TeacherUID !== expectedUID) {
						return { ok: false, synced, stale: true };
					}
					try {
						const count = await PromptHelperManager.setStudentPromptsList(
							reviewRules,
							true
						);
						if (count > 0) {
							synced.push("Список кастомных промптов");
						}
					} catch (err) {
						console.warn("AccountSync.get AiReviewRules failed:", err);
					}
				}
			}

			if (typeof data.AiReviewGlobal === "string" && data.AiReviewGlobal.trim().length > 0) {
				if (TeacherUID !== expectedUID) {
					return { ok: false, synced, stale: true };
				}
				try {
					await PromptHelperManager.setGlobalPrompt(data.AiReviewGlobal);
					synced.push("Общий промпт");
				} catch (err) {
					console.warn("AccountSync.get AiReviewGlobal failed:", err);
				}
			}

			if (TeacherUID !== expectedUID) {
				return { ok: false, synced, stale: true };
			}

			return { ok: true, synced, data };
		},

		send: async (createdByScript) => {
			if (!hasValidAuth()) {
				return { ok: false, reason: "NO_AUTH" };
			}

			if (!AccountSync.hasSynced()) {
				lastStatus = "load_failed";
				syncIcon.setFail("Сначала загрузите данные с сервера");
				refreshSyncMenu();
				return { ok: false, reason: "NOT_SYNCED_YET" };
			}

			if (inFlight) {
				return { ok: false, busy: true };
			}

			const expectedUID = TeacherUID;
			inFlight = true;
			lastStatus = "loading";

			try {
				const allTrusted = await TrustedStudentManager.getAllTrusted();
				const reviewGlobal = await PromptHelperManager.getGlobalPrompt();
				const allReviews = await PromptHelperManager.getAllStudentPrompts();
				const sURL = await EnsureServerURL();

				if (TeacherUID !== expectedUID) {
					return { ok: false, stale: true };
				}
				
				syncIcon.setLoading();
				syncIcon.setHint("Сохранение на сервер...");
				refreshSyncMenu();
				if (createdByScript) { await sleep(200); }

				const payload = {
					TrustedStudents: allTrusted,
					AiReviewGlobal: reviewGlobal,
					AiReviewRules: allReviews
				};

				const res = await fetcher(
					sURL + "/teacherTools/pushSync",
					"POST",
					payload,
					false,
					GetServerHeaders()
				);

				if (TeacherUID !== expectedUID) {
					return { ok: false, stale: true };
				}

				if (res?.ok) {
					lastSyncTime = new Date();
					lastStatus = "synced";
					syncIcon.setDone("Все параметры сохранены!");
					syncIcon.setDelay(syncIcon.setDefault, 7500);
				} else {
					lastStatus = "save_failed";
					syncIcon.setFail("Не удалось сохранить данные на сервер");
				}
				refreshSyncMenu();

				return res;
			} finally {
				inFlight = false;
			}
		}
	};
})();
