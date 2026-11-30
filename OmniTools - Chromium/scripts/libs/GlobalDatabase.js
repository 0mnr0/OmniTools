// Content-Script side

const GlobalDatabase = (() => {
	function getBrowserContext() {
		try {
			if (typeof BrowserContext !== "undefined") return BrowserContext;
		} catch (_) {}
		const isFirefox = typeof navigator !== "undefined" && navigator.userAgent.toLowerCase().includes("firefox");
		return isFirefox && typeof browser !== "undefined"
			? browser
			: (typeof chrome !== "undefined" ? chrome : browser);
	}

	function callBridge(dbName, storeName, method, args = []) {
		const ctx = getBrowserContext();
		return new Promise((resolve, reject) => {
			ctx.runtime.sendMessage(
				{ __globalDbBridge: true, dbName, storeName, method, args },
				(response) => {
					if (ctx.runtime.lastError) {
						reject(new Error(ctx.runtime.lastError.message));
						return;
					}
					if (!response) {
						reject(new Error("No response from background (is GlobalDatabase.registerBridge() called?)"));
						return;
					}
					if (!response.ok) {
						reject(new Error(response.error));
						return;
					}
					resolve(response.result);
				}
			);
		});
	}

	function createDBHandle(dbName, defaultTableName) {
		const resolveTable = (tableName) => (tableName === undefined ? defaultTableName : tableName);

		return {
			dbName,
			tableName: defaultTableName ?? "kv",
			getAll(tableName) {
				return callBridge(dbName, resolveTable(tableName), "getAll");
			},
			async get(key, defaultValue, tableName) {
				const value = await callBridge(dbName, resolveTable(tableName), "get", [key]);
				return value === undefined ? defaultValue : value;
			},
			set(key, value, tableName) {
				return callBridge(dbName, resolveTable(tableName), "set", [key, value]);
			},
			isKeyExists(key, tableName) {
				return callBridge(dbName, resolveTable(tableName), "isKeyExists", [key]);
			},
			delete(key, tableName) {
				return callBridge(dbName, resolveTable(tableName), "delete", [key]);
			},
			clear(tableName) {
				return callBridge(dbName, resolveTable(tableName), "clear");
			},
			getSize(tableName) {
				return callBridge(dbName, resolveTable(tableName), "getSize");
			}
		};
	}

	return {
		async getDB(dbName, defaultTableName) {
			if (typeof dbName !== "string" || !dbName.trim()) {
				throw new Error("GlobalDatabase.getDB: dbName must be a non-empty string");
			}
			if (defaultTableName !== undefined && (typeof defaultTableName !== "string" || !defaultTableName.trim())) {
				throw new Error("GlobalDatabase.getDB: defaultTableName must be a non-empty string");
			}
			await callBridge(dbName, defaultTableName, "open");
			return createDBHandle(dbName, defaultTableName);
		}
	};
})();

// let UID_Cache = await GlobalDatabase.getDB("DatabaseName");
// await UID_Cache.getAll();
// await UID_Cache.getAll("tableName");
// await UID_Cache.get(key, defaultValue, "tableName");
// await UID_Cache.set(key, value, "tableName");
// await UID_Cache.isKeyExists(key, "tableName");
// await UID_Cache.delete(key, "tableName");
