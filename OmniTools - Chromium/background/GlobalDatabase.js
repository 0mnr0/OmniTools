// THIS File running in background script
const isFirefox = navigator.userAgent.toLowerCase().includes("firefox");
const BrowserContext = isFirefox ? browser : (typeof chrome !== "undefined" ? chrome : browser);

const GlobalDatabase = {
	DEFAULT_STORE_NAME: "kv",
	_dbs: new Map(),
	_openQueues: new Map(),
	_bridgeRegistered: false,

	_validateDbName(dbName) {
		if (typeof dbName !== "string" || !dbName.trim()) {
			throw new Error("GlobalDatabase: dbName must be a non-empty string");
		}
	},

	_resolveStoreName(storeName) {
		const resolved = storeName == null ? this.DEFAULT_STORE_NAME : storeName;
		if (typeof resolved !== "string" || !resolved.trim()) {
			throw new Error("GlobalDatabase: tableName must be a non-empty string");
		}
		return resolved;
	},

	_attachDbLifecycle(db, dbName) {
		db.onversionchange = () => {
			if (this._dbs.get(dbName) === db) {
				this._dbs.delete(dbName);
			}
			db.close();
		};
		db.onclose = () => {
			if (this._dbs.get(dbName) === db) {
				this._dbs.delete(dbName);
			}
		};
	},

	_openRaw(dbName, version, ensureStoreName) {
		return new Promise((resolve, reject) => {
			const request = version === undefined
				? indexedDB.open(dbName)
				: indexedDB.open(dbName, version);

			request.onupgradeneeded = (event) => {
				const db = event.target.result;
				if (!db.objectStoreNames.contains(ensureStoreName)) {
					db.createObjectStore(ensureStoreName);
				}
			};

			request.onsuccess = (event) => {
				resolve(event.target.result);
			};

			request.onerror = (event) => {
				reject(event.target.error);
			};

			request.onblocked = () => {
				reject(new Error(`IndexedDB open blocked for "${dbName}"`));
			};
		});
	},

	_openDB(dbName, storeName) {
		this._validateDbName(dbName);
		const targetStore = this._resolveStoreName(storeName);

		const cachedDb = this._dbs.get(dbName);
		if (cachedDb && cachedDb.objectStoreNames.contains(targetStore)) {
			return Promise.resolve(cachedDb);
		}

		const prev = this._openQueues.get(dbName) ?? Promise.resolve();
		const next = prev.catch(() => {}).then(async () => {
			let db = this._dbs.get(dbName);
			if (db && db.objectStoreNames.contains(targetStore)) {
				return db;
			}

			if (!db) {
				db = await this._openRaw(dbName, undefined, targetStore);
				if (db.objectStoreNames.contains(targetStore)) {
					this._attachDbLifecycle(db, dbName);
					this._dbs.set(dbName, db);
					return db;
				}
			}

			const nextVersion = db.version + 1;
			if (this._dbs.get(dbName) === db) {
				this._dbs.delete(dbName);
			}
			db.onclose = null;
			db.onversionchange = null;
			db.close();

			const upgradedDb = await this._openRaw(dbName, nextVersion, targetStore);
			this._attachDbLifecycle(upgradedDb, dbName);
			this._dbs.set(dbName, upgradedDb);
			return upgradedDb;
		});

		const tracked = next.finally(() => {
			if (this._openQueues.get(dbName) === tracked) {
				this._openQueues.delete(dbName);
			}
		});
		this._openQueues.set(dbName, tracked);
		return tracked;
	},

	async _tx(dbName, mode, storeName) {
		const targetStore = this._resolveStoreName(storeName);
		let db = await this._openDB(dbName, targetStore);
		try {
			const tx = db.transaction(targetStore, mode);
			return { tx, store: tx.objectStore(targetStore) };
		} catch (err) {
			if (err?.name === "InvalidStateError") {
				if (this._dbs.get(dbName) === db) {
					this._dbs.delete(dbName);
				}
				db = await this._openDB(dbName, targetStore);
				const tx = db.transaction(targetStore, mode);
				return { tx, store: tx.objectStore(targetStore) };
			}
			throw err;
		}
	},

	async open(dbName, storeName) {
		await this._openDB(dbName, storeName);
		return true;
	},

	async get(dbName, key, defValue, storeName) {
		const { store } = await this._tx(dbName, "readonly", storeName);
		return new Promise((resolve, reject) => {
			const req = store.get(key);
			req.onsuccess = () => resolve(req.result === undefined ? defValue : req.result);
			req.onerror = () => reject(req.error);
		});
	},

	async set(dbName, key, value, storeName) {
		const { tx, store } = await this._tx(dbName, "readwrite", storeName);
		return new Promise((resolve, reject) => {
			store.put(value, key);
			tx.oncomplete = () => resolve();
			tx.onerror = () => reject(tx.error);
			tx.onabort = () => reject(tx.error || new Error("Transaction aborted"));
		});
	},

	async delete(dbName, key, storeName) {
		const { tx, store } = await this._tx(dbName, "readwrite", storeName);
		return new Promise((resolve, reject) => {
			store.delete(key);
			tx.oncomplete = () => resolve();
			tx.onerror = () => reject(tx.error);
			tx.onabort = () => reject(tx.error || new Error("Transaction aborted"));
		});
	},

	async clear(dbName, storeName) {
		const { tx, store } = await this._tx(dbName, "readwrite", storeName);
		return new Promise((resolve, reject) => {
			store.clear();
			tx.oncomplete = () => resolve();
			tx.onerror = () => reject(tx.error);
			tx.onabort = () => reject(tx.error || new Error("Transaction aborted"));
		});
	},

	async isKeyExists(dbName, key, storeName) {
		const { store } = await this._tx(dbName, "readonly", storeName);
		return new Promise((resolve, reject) => {
			const req = store.getKey(key);
			req.onsuccess = () => resolve(req.result !== undefined);
			req.onerror = () => reject(req.error);
		});
	},

	async getAll(dbName, storeName) {
		const { store } = await this._tx(dbName, "readonly", storeName);
		return new Promise((resolve, reject) => {
			const keysReq = store.getAllKeys();
			const valsReq = store.getAll();
			keysReq.onerror = () => reject(keysReq.error);
			valsReq.onerror = () => reject(valsReq.error);
			valsReq.onsuccess = () => {
				const result = {};
				keysReq.result.forEach((k, i) => {
					result[k] = valsReq.result[i];
				});
				resolve(result);
			};
		});
	},

	_sizeOf(key, value) {
		const enc = (this._enc ??= new TextEncoder());
		let bytes = enc.encode(String(key)).length;
		if (value instanceof Blob) bytes += value.size;
		else if (value instanceof ArrayBuffer) bytes += value.byteLength;
		else bytes += enc.encode(JSON.stringify(value) ?? "").length;
		return bytes;
	},

	async getSize(dbName, storeName) {
		const { store } = await this._tx(dbName, "readonly", storeName);
		return new Promise((resolve, reject) => {
			let bytes = 0;
			let count = 0;
			const req = store.openCursor();
			req.onsuccess = (e) => {
				const cursor = e.target.result;
				if (!cursor) {
					resolve({ count, kb: +(bytes / 1024).toFixed(2) });
					return;
				}
				bytes += this._sizeOf(cursor.key, cursor.value);
				count++;
				cursor.continue();
			};
			req.onerror = () => reject(req.error);
		});
	},

	registerBridge() {
		if (this._bridgeRegistered) return;
		this._bridgeRegistered = true;

		BrowserContext.runtime.onMessage.addListener((msg, sender, sendResponse) => {
			if (!msg || msg.__globalDbBridge !== true) {
				return false;
			}

			const { dbName, storeName, method, args = [] } = msg;

			if (!Array.isArray(args)) {
				sendResponse({ ok: false, error: "GlobalDatabase args must be an array" });
				return false;
			}

			const dispatch = {
				open: () => this.open(dbName, storeName),
				get: () => this.get(dbName, args[0], args[1], storeName),
				set: () => this.set(dbName, args[0], args[1], storeName),
				delete: () => this.delete(dbName, args[0], storeName),
				clear: () => this.clear(dbName, storeName),
				isKeyExists: () => this.isKeyExists(dbName, args[0], storeName),
				getAll: () => this.getAll(dbName, storeName),
				getSize: () => this.getSize(dbName, storeName)
			};

			const handler = Object.prototype.hasOwnProperty.call(dispatch, method) ? dispatch[method] : null;
			if (!handler) {
				sendResponse({ ok: false, error: `Unknown GlobalDatabase method: ${method}` });
				return false;
			}

			try {
				handler()
					.then((result) => {
						sendResponse({ ok: true, result });
					})
					.catch((err) => {
						sendResponse({ ok: false, error: String(err?.message ?? err) });
					});
			} catch (err) {
				sendResponse({ ok: false, error: String(err?.message ?? err) });
				return false;
			}

			return true;
		});
	}
};

export default GlobalDatabase;
