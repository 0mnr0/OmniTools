// THIS File running in background script
const BrowserContext = typeof chrome !== "undefined" ? chrome : browser;


const IDBSettings = {
	DB_NAME: "HWCacheDB",
	DB_VERSION: 4,
	STORE_NAME: "kv2",
	META_STORE_NAME: "meta",
	OLD_STORE_NAME: "kv",
	COMPRESSION_ALGO: "deflate-raw",
	COMPRESS_MIN_BYTES: 2048,
	MAX_CONCURRENT_CODEC: 6,

	_dbPromise: null,
	_metaMap: null,
	_metaTotalBytes: 0,
	_metaLoadPromise: null,
	_writeQueue: Promise.resolve(),
	_codecActive: 0,
	_codecWaiters: [],
	_enc: null,
	_dec: null,

	_getEncoder() {
		return (this._enc ??= new TextEncoder());
	},

	_getDecoder() {
		return (this._dec ??= new TextDecoder());
	},

	_canCompress() {
		return typeof CompressionStream === "function" && typeof DecompressionStream === "function";
	},

	_resetMetaCache() {
		this._metaMap = null;
		this._metaTotalBytes = 0;
		this._metaLoadPromise = null;
	},

	_enqueueWrite(fn) {
		const next = this._writeQueue.catch(() => {}).then(fn);
		this._writeQueue = next.catch(() => {});
		return next;
	},

	async _runCodec(fn) {
		if (this._codecActive >= this.MAX_CONCURRENT_CODEC) {
			await new Promise((resolve) => this._codecWaiters.push(resolve));
		}
		this._codecActive++;
		try {
			return await fn();
		} finally {
			this._codecActive--;
			const next = this._codecWaiters.shift();
			if (next) next();
		}
	},

	async _compressString(str) {
		if (typeof str !== "string" || str.length < 512 || !this._canCompress()) {
			return null;
		}
		return this._runCodec(async () => {
			try {
				const raw = this._getEncoder().encode(str);
				if (raw.byteLength < this.COMPRESS_MIN_BYTES) {
					return null;
				}
				const cs = new CompressionStream(this.COMPRESSION_ALGO);
				const buf = await new Response(new Blob([raw]).stream().pipeThrough(cs)).arrayBuffer();
				if (buf.byteLength >= raw.byteLength) {
					return null;
				}
				return buf;
			} catch (err) {
				console.warn("[cache] failed to compress entry:", err);
				return null;
			}
		});
	},

	async _decompressToString(data, algo) {
		return this._runCodec(async () => {
			const ds = new DecompressionStream(algo || this.COMPRESSION_ALGO);
			const buf = await new Response(new Blob([data]).stream().pipeThrough(ds)).arrayBuffer();
			return this._getDecoder().decode(buf);
		});
	},

	_isCompressedRecord(value) {
		return !!(
			value &&
			typeof value === "object" &&
			typeof value.__compressed === "string" &&
			(value.content instanceof ArrayBuffer || ArrayBuffer.isView(value.content))
		);
	},

	_shouldPurgeUncompressedRecord(value) {
		if (!this._canCompress()) return false;
		if (!value || typeof value !== "object") return false;
		if (this._isCompressedRecord(value)) return false;
		if (typeof value.content !== "string" || value.content.length < 512) return false;
		return this._getEncoder().encode(value.content).byteLength >= this.COMPRESS_MIN_BYTES;
	},

	async _packHWValue(value) {
		if (!value || typeof value.content !== "string") {
			return value;
		}
		const compressedBuf = await this._compressString(value.content);
		if (!compressedBuf) {
			return value;
		}
		return {
			...value,
			content: compressedBuf,
			__compressed: this.COMPRESSION_ALGO
		};
	},

	async _unpackValue(value) {
		if (!this._isCompressedRecord(value)) {
			return value;
		}
		try {
			const content = await this._decompressToString(value.content, value.__compressed);
			const unpacked = { ...value, content };
			delete unpacked.__compressed;
			return unpacked;
		} catch (err) {
			console.warn("[cache] failed to decompress entry:", err);
			return undefined;
		}
	},

	_extractTs(value) {
		const d = value?.date;
		if (d == null) return null;
		const ts = d instanceof Date ? d.getTime() : new Date(d).getTime();
		return Number.isNaN(ts) ? null : ts;
	},

	_storedSizeOf(key, value) {
		const enc = this._getEncoder();
		let bytes = enc.encode(String(key)).length;
		if (value instanceof Blob) {
			bytes += value.size;
		} else if (value instanceof ArrayBuffer || ArrayBuffer.isView(value)) {
			bytes += value.byteLength;
		} else if (this._isCompressedRecord(value)) {
			bytes += value.content.byteLength;
			const metaOnly = {
				displayAs: value.displayAs,
				type: value.type,
				date: value.date,
				__compressed: value.__compressed
			};
			bytes += enc.encode(JSON.stringify(metaOnly) ?? "").length;
		} else {
			bytes += enc.encode(JSON.stringify(value) ?? "").length;
		}
		return bytes;
	},

	_sizeOf(key, value) {
		return this._storedSizeOf(key, value);
	},

	async init() {
		await this._openDB();
		return true;
	},

	_openDB() {
		if (this._dbPromise) return this._dbPromise;

		this._dbPromise = new Promise((resolve, reject) => {
			const request = indexedDB.open(this.DB_NAME, this.DB_VERSION);

			request.onupgradeneeded = (event) => {
				const db = event.target.result;
				const tx = event.target.transaction;
				const oldVersion = event.oldVersion;

				this._resetMetaCache();

				if (!db.objectStoreNames.contains(this.STORE_NAME)) {
					db.createObjectStore(this.STORE_NAME);
				}

				if (!db.objectStoreNames.contains(this.META_STORE_NAME)) {
					db.createObjectStore(this.META_STORE_NAME);
				}

				if (db.objectStoreNames.contains(this.OLD_STORE_NAME)) {
					db.deleteObjectStore(this.OLD_STORE_NAME);
				}

				if (oldVersion > 0 && oldVersion < 4) {
					const newStore = tx.objectStore(this.STORE_NAME);
					const metaStore = tx.objectStore(this.META_STORE_NAME);
					metaStore.clear();

					let purgedCount = 0;
					let keptCount = 0;
					newStore.openCursor().onsuccess = (e) => {
						const cursor = e.target.result;
						if (!cursor) {
							if (purgedCount > 0) {
								console.log(`[cache] migration v${oldVersion}->v${this.DB_VERSION}: purged ${purgedCount} uncompressed entries (kept ${keptCount})`);
							}
							return;
						}
						const key = cursor.key;
						const val = cursor.value;
						if (this._shouldPurgeUncompressedRecord(val)) {
							cursor.delete();
							purgedCount++;
						} else {
							metaStore.put(
								{ size: this._storedSizeOf(key, val), ts: this._extractTs(val) },
								key
							);
							keptCount++;
						}
						cursor.continue();
					};
				}
			};

			request.onsuccess = (event) => {
				const db = event.target.result;
				db.onversionchange = () => {
					this._dbPromise = null;
					this._resetMetaCache();
					db.close();
				};
				db.onclose = () => {
					this._dbPromise = null;
					this._resetMetaCache();
				};
				resolve(db);
			};
			request.onerror = (event) => {
				this._dbPromise = null;
				reject(event.target.error);
			};
			request.onblocked = () => {
				this._dbPromise = null;
				reject(new Error("IndexedDB open blocked"));
			};
		});

		return this._dbPromise;
	},

	async _tx(mode, storeNames = this.STORE_NAME) {
		const db = await this._openDB();
		const tx = db.transaction(storeNames, mode);
		if (Array.isArray(storeNames)) {
			const stores = {};
			for (const name of storeNames) {
				stores[name] = tx.objectStore(name);
			}
			return { tx, stores };
		}
		return { tx, store: tx.objectStore(storeNames) };
	},

	async _rebuildMetaFromStore() {
		const { tx, stores } = await this._tx("readwrite", [this.STORE_NAME, this.META_STORE_NAME]);
		const kvStore = stores[this.STORE_NAME];
		const metaStore = stores[this.META_STORE_NAME];

		return new Promise((resolve, reject) => {
			const map = new Map();
			let total = 0;

			metaStore.clear();
			const req = kvStore.openCursor();
			req.onsuccess = (e) => {
				const cursor = e.target.result;
				if (!cursor) return;
				const entry = {
					size: this._storedSizeOf(cursor.key, cursor.value),
					ts: this._extractTs(cursor.value)
				};
				metaStore.put(entry, cursor.key);
				map.set(cursor.key, entry);
				total += entry.size;
				cursor.continue();
			};
			req.onerror = () => reject(req.error);
			tx.oncomplete = () => resolve({ map, total });
			tx.onerror = () => reject(tx.error);
			tx.onabort = () => reject(tx.error || new Error("Transaction aborted"));
		});
	},

	async _ensureMetaIndex() {
		if (this._metaMap) return this._metaMap;
		if (this._metaLoadPromise) return this._metaLoadPromise;

		const loadPromise = (async () => {
			const { store } = await this._tx("readonly", this.META_STORE_NAME);
			const loaded = await new Promise((resolve, reject) => {
				const keysReq = store.getAllKeys();
				const valsReq = store.getAll();
				keysReq.onerror = () => reject(keysReq.error);
				valsReq.onerror = () => reject(valsReq.error);
				valsReq.onsuccess = () => {
					const map = new Map();
					let total = 0;
					const keys = keysReq.result;
					const vals = valsReq.result;
					for (let i = 0; i < keys.length; i++) {
						const v = vals[i];
						const entry = {
							size: Number(v?.size) || 0,
							ts: typeof v?.ts === "number" && !Number.isNaN(v.ts) ? v.ts : null
						};
						map.set(keys[i], entry);
						total += entry.size;
					}
					resolve({ map, total });
				};
			});

			let { map, total } = loaded;

			if (map.size === 0) {
				const { store: kvStore } = await this._tx("readonly", this.STORE_NAME);
				const kvCount = await new Promise((resolve, reject) => {
					const req = kvStore.count();
					req.onsuccess = () => resolve(req.result);
					req.onerror = () => reject(req.error);
				});
				if (kvCount > 0) {
					const rebuilt = await this._rebuildMetaFromStore();
					map = rebuilt.map;
					total = rebuilt.total;
				}
			}

			this._metaMap = map;
			this._metaTotalBytes = total;
			return map;
		})();

		this._metaLoadPromise = loadPromise;
		try {
			return await loadPromise;
		} finally {
			if (this._metaLoadPromise === loadPromise) {
				this._metaLoadPromise = null;
			}
		}
	},

	_applyMetaSet(key, entry) {
		if (!this._metaMap) return;
		const prev = this._metaMap.get(key);
		if (prev) this._metaTotalBytes -= prev.size;
		this._metaMap.set(key, entry);
		this._metaTotalBytes += entry.size;
		if (this._metaTotalBytes < 0) this._metaTotalBytes = 0;
	},

	_applyMetaDelete(key) {
		if (!this._metaMap) return;
		const prev = this._metaMap.get(key);
		if (prev) {
			this._metaTotalBytes -= prev.size;
			this._metaMap.delete(key);
			if (this._metaTotalBytes < 0) this._metaTotalBytes = 0;
		}
	},

	async get(key, defValue) {
		const { store } = await this._tx("readonly");
		const raw = await new Promise((resolve, reject) => {
			const req = store.get(key);
			req.onsuccess = () => resolve(req.result);
			req.onerror = () => reject(req.error);
		});
		if (raw === undefined) return defValue;
		const unpacked = await this._unpackValue(raw);
		return unpacked === undefined ? defValue : unpacked;
	},

	async _getMaxBytes() {
		const BC = BrowserContext;
		const res = await new Promise(r => BC.storage.local.get("MaxCacheSize", r));
		const mb = Number(res.MaxCacheSize);
		return Number.isFinite(mb) && mb > 0 ? mb * 1024 * 1024 : 0;
	},

	async set(key, value) {
		return this._enqueueWrite(async () => {
			await this._ensureMetaIndex();
			const metaEntry = {
				size: this._storedSizeOf(key, value),
				ts: this._extractTs(value)
			};
			const { tx, stores } = await this._tx("readwrite", [this.STORE_NAME, this.META_STORE_NAME]);
			return new Promise((resolve, reject) => {
				stores[this.STORE_NAME].put(value, key);
				stores[this.META_STORE_NAME].put(metaEntry, key);
				tx.oncomplete = () => {
					this._applyMetaSet(key, metaEntry);
					resolve();
				};
				tx.onerror = () => reject(tx.error);
				tx.onabort = () => reject(tx.error || new Error("Transaction aborted"));
			});
		});
	},

	async delete(key) {
		return this._enqueueWrite(async () => {
			await this._ensureMetaIndex();
			const { tx, stores } = await this._tx("readwrite", [this.STORE_NAME, this.META_STORE_NAME]);
			return new Promise((resolve, reject) => {
				stores[this.STORE_NAME].delete(key);
				stores[this.META_STORE_NAME].delete(key);
				tx.oncomplete = () => {
					this._applyMetaDelete(key);
					resolve();
				};
				tx.onerror = () => reject(tx.error);
				tx.onabort = () => reject(tx.error || new Error("Transaction aborted"));
			});
		});
	},

	async clear() {
		return this._enqueueWrite(async () => {
			const { tx, stores } = await this._tx("readwrite", [this.STORE_NAME, this.META_STORE_NAME]);
			return new Promise((resolve, reject) => {
				stores[this.STORE_NAME].clear();
				stores[this.META_STORE_NAME].clear();
				tx.oncomplete = () => {
					this._metaMap = new Map();
					this._metaTotalBytes = 0;
					this._metaLoadPromise = null;
					resolve();
				};
				tx.onerror = () => reject(tx.error);
				tx.onabort = () => reject(tx.error || new Error("Transaction aborted"));
			});
		});
	},

	async isKeyExists(key) {
		const { store } = await this._tx("readonly");
		return new Promise((resolve, reject) => {
			const req = store.getKey(key);
			req.onsuccess = () => resolve(req.result !== undefined);
			req.onerror = () => reject(req.error);
		});
	},

	async getAll() {
		const { store } = await this._tx("readonly");
		const { keys, vals } = await new Promise((resolve, reject) => {
			const keysReq = store.getAllKeys();
			const valsReq = store.getAll();
			keysReq.onerror = () => reject(keysReq.error);
			valsReq.onerror = () => reject(valsReq.error);
			valsReq.onsuccess = () => {
				resolve({ keys: keysReq.result, vals: valsReq.result });
			};
		});
		const unpackedVals = await Promise.all(vals.map((v) => this._unpackValue(v)));
		const result = {};
		for (let i = 0; i < keys.length; i++) {
			if (unpackedVals[i] !== undefined) {
				result[keys[i]] = unpackedVals[i];
			}
		}
		return result;
	},

	async getSize() {
		await this._ensureMetaIndex();
		const { store } = await this._tx("readonly", this.META_STORE_NAME);
		const dbCount = await new Promise((resolve, reject) => {
			const req = store.count();
			req.onsuccess = () => resolve(req.result);
			req.onerror = () => reject(req.error);
		});
		if (dbCount !== this._metaMap.size) {
			this._resetMetaCache();
			await this._ensureMetaIndex();
		}
		return {
			count: this._metaMap.size,
			kb: +(this._metaTotalBytes / 1024).toFixed(2)
		};
	},

	async ensureUID(uid) {
		const existing = await this.get(uid);
		if (existing) return existing;
		const fresh = { data: {} };
		await this.set(uid, fresh);
		return fresh;
	},

	async setUIDData(uid, data) {
		const entry = await this.ensureUID(uid);
		entry.data = { ...entry.data, ...data };
		await this.set(uid, entry);
		return entry;
	},

	async deleteExpired(days = 3) {
		const threshold = Date.now() - days * 24 * 60 * 60 * 1000;
		return this._enqueueWrite(async () => {
			const metaMap = await this._ensureMetaIndex();
			const expiredKeys = [];
			for (const [k, meta] of metaMap.entries()) {
				if (meta.ts !== null && meta.ts <= threshold) {
					expiredKeys.push(k);
				}
			}
			if (expiredKeys.length === 0) return 0;

			const { tx, stores } = await this._tx("readwrite", [this.STORE_NAME, this.META_STORE_NAME]);
			const kvStore = stores[this.STORE_NAME];
			const metaStore = stores[this.META_STORE_NAME];

			return new Promise((resolve, reject) => {
				for (const k of expiredKeys) {
					kvStore.delete(k);
					metaStore.delete(k);
				}
				tx.oncomplete = () => {
					for (const k of expiredKeys) {
						this._applyMetaDelete(k);
					}
					resolve(expiredKeys.length);
				};
				tx.onerror = () => reject(tx.error);
				tx.onabort = () => reject(tx.error || new Error("Transaction aborted"));
			});
		});
	},

	_hwidKey(uid, hwidName) {
		return `${uid}::HW::${hwidName}`;
	},

	async _putWithEviction(key, storedValue, maxBytes) {
		return this._enqueueWrite(async () => {
			const metaMap = await this._ensureMetaIndex();
			const newSize = this._storedSizeOf(key, storedValue);
			const newTs = this._extractTs(storedValue);
			const oldSizeOfKey = metaMap.get(key)?.size ?? 0;

			if (newSize > maxBytes) {
				console.warn(`[cache] entry (${newSize} B) is bigger than MaxCacheSize (${maxBytes} B)`);
			}

			const toDelete = [];
			let need = this._metaTotalBytes - oldSizeOfKey + newSize - maxBytes;
			if (need > 0) {
				const candidates = [];
				for (const [k, meta] of metaMap.entries()) {
					if (k === key || meta.ts === null) continue;
					candidates.push({ key: k, size: meta.size, ts: meta.ts });
				}
				candidates.sort((a, b) => a.ts - b.ts);
				for (const c of candidates) {
					if (need <= 0) break;
					toDelete.push(c.key);
					need -= c.size;
				}
				if (need > 0) {
					console.warn("[cache] not enough evictable entries, cache is still over limit");
				}
			}

			const metaEntry = { size: newSize, ts: newTs };
			const { tx, stores } = await this._tx("readwrite", [this.STORE_NAME, this.META_STORE_NAME]);
			const kvStore = stores[this.STORE_NAME];
			const metaStore = stores[this.META_STORE_NAME];

			return new Promise((resolve, reject) => {
				for (const k of toDelete) {
					kvStore.delete(k);
					metaStore.delete(k);
				}
				kvStore.put(storedValue, key);
				metaStore.put(metaEntry, key);

				tx.oncomplete = () => {
					for (const k of toDelete) {
						this._applyMetaDelete(k);
					}
					this._applyMetaSet(key, metaEntry);
					resolve();
				};
				tx.onerror = () => reject(tx.error);
				tx.onabort = () => reject(tx.error || new Error("Transaction aborted"));
			});
		});
	},

	async setHWID(uid, hwidName, { displayAs = "text", content = "", type } = {}) {
		const value = { displayAs, content, date: new Date() };

		if (type !== undefined && type !== null) {
			value.type = type;
		}

		const key = this._hwidKey(uid, hwidName);
		const [storedValue, maxBytes] = await Promise.all([
			this._packHWValue(value),
			this._getMaxBytes()
		]);

		if (maxBytes > 0) {
			await this._putWithEviction(key, storedValue, maxBytes);
		} else {
			await this.set(key, storedValue);
		}
		return value;
	},

	async getHWID(uid, hwidName) {
		return await this.get(this._hwidKey(uid, hwidName), undefined);
	},

	async deleteHWID(uid, hwidName) {
		await this.delete(this._hwidKey(uid, hwidName));
	},

	async getAllHWS(uid) {
		const prefix = `${uid}::HW::`;
		const { store } = await this._tx("readonly");
		const range = typeof IDBKeyRange === "function"
			? IDBKeyRange.bound(prefix, prefix + "\uffff")
			: undefined;

		const { keys, vals } = await new Promise((resolve, reject) => {
			const keysReq = range ? store.getAllKeys(range) : store.getAllKeys();
			const valsReq = range ? store.getAll(range) : store.getAll();
			keysReq.onerror = () => reject(keysReq.error);
			valsReq.onerror = () => reject(valsReq.error);
			valsReq.onsuccess = () => {
				resolve({ keys: keysReq.result, vals: valsReq.result });
			};
		});

		const matching = [];
		for (let i = 0; i < keys.length; i++) {
			if (typeof keys[i] === "string" && keys[i].startsWith(prefix)) {
				matching.push({ key: keys[i], val: vals[i] });
			}
		}

		const unpacked = await Promise.all(matching.map((item) => this._unpackValue(item.val)));
		const result = {};
		for (let i = 0; i < matching.length; i++) {
			if (unpacked[i] !== undefined) {
				result[matching[i].key.slice(prefix.length)] = unpacked[i];
			}
		}
		return result;
	},

	async deleteUID(uid) {
		const prefix = `${uid}::HW::`;
		return this._enqueueWrite(async () => {
			const metaMap = await this._ensureMetaIndex();
			const keysToDelete = [];
			if (metaMap.has(uid)) {
				keysToDelete.push(uid);
			}
			for (const k of metaMap.keys()) {
				if (typeof k === "string" && k.startsWith(prefix)) {
					keysToDelete.push(k);
				}
			}
			if (keysToDelete.length === 0) return;

			const { tx, stores } = await this._tx("readwrite", [this.STORE_NAME, this.META_STORE_NAME]);
			const kvStore = stores[this.STORE_NAME];
			const metaStore = stores[this.META_STORE_NAME];

			return new Promise((resolve, reject) => {
				for (const k of keysToDelete) {
					kvStore.delete(k);
					metaStore.delete(k);
				}
				tx.oncomplete = () => {
					for (const k of keysToDelete) {
						this._applyMetaDelete(k);
					}
					resolve();
				};
				tx.onerror = () => reject(tx.error);
				tx.onabort = () => reject(tx.error || new Error("Transaction aborted"));
			});
		});
	},



	registerBridge() {
		if (this._bridgeRegistered) return;
		this._bridgeRegistered = true;

		const ALLOWED_METHODS = new Set([
			"get", "set", "delete", "clear", "isKeyExists", "getAll",
			"ensureUID", "setUIDData", "setHWID", "getHWID",
			"deleteHWID", "getAllHWS", "deleteUID", "getSize",
			"deleteExpired"
		]);

		BrowserContext.runtime.onMessage.addListener((msg, sender, sendResponse) => {
			if (!msg || msg.__idbBridge !== true) {
				return false;
			}

			const { method, args = [] } = msg;

			if (!ALLOWED_METHODS.has(method) || typeof this[method] !== "function") {
				sendResponse({ ok: false, error: `Unknown IDBSettings method: ${method}` });
				return false;
			}

			this[method](...args)
				.then((result) => {
					sendResponse({ ok: true, result });
				})
				.catch((err) => {
					sendResponse({ ok: false, error: String(err?.message ?? err) });
				});

			return true;
		});
	},
};

export default IDBSettings;