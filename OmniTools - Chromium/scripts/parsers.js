let ServerURL = "https://journalui.ru";
// ServerURL = "http://127.0.0.1:4890";

async function FetchFileToken() {
	return fetcher("https://omni.top-academy.ru/auth/file-token", "POST", null)
}

