
let inMenuButton = null;
function InjectSettingsButton() {
	searchForNavBar();
	if (inMenuButton) {return}
	createInMenuButton();
}

let navBar = undefined;
function searchForNavBar() {
	let bar = find('body.main main.content md-sidenav')
	if (!bar) return null;
	navBar = bar;
	return bar;
}


function createInMenuButton() {
	let placement = searchForNavBar();
	if (placement === null) {return}
	navBar = placement;
	
	inMenuButton = document.createElement('div');
	inMenuButton.classList = "inMenuButton Injected";
	inMenuButton.innerHTML = `
		<img src="${getIcon("/icons/settings.svg")}">
		<span> Настройки расширения </span>
	`
	inMenuButton.onclick = () => {
		let overlay = document.createElement('div')
		overlay.style=`
			width: 100%;
			height: 100%;
			top: 0px;
			transition: all .2s;
			position: fixed;
			left: 0px;
			z-index: 99999999999999;
		`
		document.body.after(overlay);
		setTimeout(() => {overlay.style.background = "#11111190"}, 10)
		setTimeout(() => {overlay.style.background = ""}, 1500)
		setTimeout(() => {overlay.remove()}, 1800)
		
		BrowserContext.runtime.sendMessage({ type: 'OPEN_POPUP', asNewTab: CurrentSettings.dbgOpenTabOnSettingsClick });
	}
	
	placement.appendChild(inMenuButton);
}

