class ServerManager {
	static DEFAULT_SERVERS = [
		{
			address: "https://journalui.ru",
			text: "Официальный сервер для подключения в любой момент",
			visible: true
		},
		{
			address: "http://0.0.0.0",
			text: "Доступ к развёрнутому серверу",
			visible: true
		},
		{
			address: "http://127.0.0.1",
			text: "Локальный сервер для разворачивания на текущей машине",
			visible: true
		},
		{
			address: "http://127.0.0.1:4890",
			text: "Developer Server",
			visible: false
		}
	];

	constructor(servers = ServerManager.DEFAULT_SERVERS, options = {}) {
		this._servers = servers.map(server => this._normalizeServer(server));
		this._defaultTimeout = options.timeout ?? 5000;
		this._defaultPingPath = options.pingPath ?? "";
		this._pingCache = new Map();
	}

	_normalizeAddress(address) {
		if (typeof address !== "string") return "";
		return address.trim().replace(/\/+$/, "");
	}

	_normalizeServer(server) {
		if (!server || typeof server.address !== "string") {
			throw new Error("Server entry must have a string address");
		}
		const normalized = this._normalizeAddress(server.address);
		if (!normalized) {
			throw new Error("Server address cannot be empty");
		}
		return {
			...server,
			address: normalized,
			text: server.text ?? "",
			visible: Boolean(server.visible)
		};
	}

	_buildPingUrl(address, path = "") {
		if (!path) return address;
		const cleanPath = String(path).replace(/^\/+/, "");
		return cleanPath ? `${address}/${cleanPath}` : address;
	}

	getAll() {
		return this._servers.map(server => ({ ...server }));
	}

	getVisible(includeHidden = false) {
		const list = includeHidden
			? this._servers
			: this._servers.filter(server => server.visible === true);
		return list.map(server => ({ ...server }));
	}

	getByAddress(address) {
		const normalized = this._normalizeAddress(address);
		if (!normalized) return null;
		const found = this._servers.find(server => server.address === normalized);
		return found ? { ...found } : null;
	}

	add(server) {
		const normalized = this._normalizeServer(server);
		const index = this._servers.findIndex(item => item.address === normalized.address);
		if (index !== -1) {
			this._servers[index] = normalized;
		} else {
			this._servers.push(normalized);
		}
		return { ...normalized };
	}

	remove(address) {
		const normalized = this._normalizeAddress(address);
		const index = this._servers.findIndex(server => server.address === normalized);
		if (index === -1) return false;
		this._servers.splice(index, 1);
		this._pingCache.delete(normalized);
		return true;
	}

	setVisibility(address, visible) {
		const normalized = this._normalizeAddress(address);
		const found = this._servers.find(server => server.address === normalized);
		if (!found) return false;
		found.visible = Boolean(visible);
		return true;
	}

	async ping(target, options = {}) {
		const rawAddress = typeof target === "string"
			? target
			: (target && typeof target === "object" ? target.address : "");
		const address = this._normalizeAddress(rawAddress);

		if (!address) {
			return {
				address: "",
				url: "",
				ok: false,
				reachable: false,
				status: 0,
				latency: null,
				opaque: false,
				timedOut: false,
				error: "Invalid server address",
				checkedAt: Date.now()
			};
		}

		const path = options.path
			?? (target && typeof target === "object" ? target.pingPath : undefined)
			?? this._defaultPingPath;
		const url = this._buildPingUrl(address, path);
		const timeout = options.timeout ?? this._defaultTimeout;

		const controller = new AbortController();
		const timerId = setTimeout(() => controller.abort(), timeout);

		const fetchOptions = {
			method: "HEAD",
			cache: "no-store",
			signal: controller.signal
		};
		if (options.mode !== undefined) {
			fetchOptions.mode = options.mode;
		}
		if (options.headers !== undefined) {
			fetchOptions.headers = options.headers;
		}

		const startedAt = performance.now();
		let result;

		try {
			const response = await fetch(url, fetchOptions);
			const latency = Math.round(performance.now() - startedAt);
			const opaque = response.type === "opaque";
			const ok = opaque ? true : response.ok;

			result = {
				address,
				url,
				ok,
				reachable: true,
				status: response.status,
				latency,
				opaque,
				timedOut: false,
				error: ok ? null : `HTTP ${response.status}`,
				checkedAt: Date.now()
			};
		} catch (err) {
			const timedOut = err?.name === "AbortError";
			result = {
				address,
				url,
				ok: false,
				reachable: false,
				status: 0,
				latency: null,
				opaque: false,
				timedOut,
				error: timedOut ? `Timeout after ${timeout}ms` : (err?.message || String(err)),
				checkedAt: Date.now()
			};
		} finally {
			clearTimeout(timerId);
		}

		this._pingCache.set(address, result);
		return { ...result };
	}

	async pingAll(options = {}) {
		const { includeHidden = false, ...pingOptions } = options;
		const targets = this.getVisible(includeHidden);

		return Promise.all(
			targets.map(async server => ({
				...server,
				ping: await this.ping(server, pingOptions)
			}))
		);
	}

	getLastPing(address) {
		const normalized = this._normalizeAddress(address);
		if (!normalized) return null;
		const cached = this._pingCache.get(normalized);
		return cached ? { ...cached } : null;
	}

	clearPingCache() {
		this._pingCache.clear();
	}
}

const serverManager = new ServerManager();
