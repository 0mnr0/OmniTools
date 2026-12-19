const DEFAULT_SERVER_URL = "https://journalui.ru";
let ServerURL = DEFAULT_SERVER_URL;
// ServerURL = "http://127.0.0.1:4890";

function normalizeServerURL(url) {
	if (typeof url !== "string") return "";
	return url.trim().replace(/\/+$/, "");
}

async function EnsureServerURL() {
	if (typeof ServerURLReady !== "undefined") {
		await ServerURLReady;
	}
	return ServerURL;
}

async function FetchFileToken() {
	return fetcher("https://omni.top-academy.ru/auth/file-token", "POST", null)
}

