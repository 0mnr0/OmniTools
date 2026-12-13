(async () => {
	function createScript(src) {
		const script = document.createElement("script");
		script.src = src;
		script.onload = () => script.remove();
		(document.head || document.documentElement).appendChild(script);
	}
	
	
	log(BrowserContext)
	function doFetchDbgBridge() {
		createScript(BrowserContext.runtime.getURL("scripts/fetcher/fetcher.js"));
	}
	
	const dbgInjectParserFunction = await Settings.get('dbgInjectParserFunction')
	if (dbgInjectParserFunction) {doFetchDbgBridge();}
})()