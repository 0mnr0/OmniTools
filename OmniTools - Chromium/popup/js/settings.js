const findInput = (settingName) => {
	find(`input[SettingName="${settingName}"]`).click()
}

(async() => {
	UserSettings = await Settings.getAll();

	window.GenerateSettingsCode = async () => {
		function GetSwitch(settingName) {
			const isEnabled = UserSettings[settingName];
			return `
			<label class="toggle-switch">
				<input SettingName="${settingName}" type="checkbox" ${isEnabled ? 'checked' : ''}/>
				<span class="slider"></span>
			</label>
			<h2 data-i18n="${settingName}"></h2>
			`
		}
		return `
			<div class="SettingSection General Chosen">
				<div class="TypeRoulette" rouletteid=1>
					<option type=functions data-i18n="roulette.type.functions" rouletteid=1></option> 
					<option type=theme data-i18n="roulette.type.theme" rouletteid=1></option> 
					<option type=other data-i18n="roulette.type.other" rouletteid=1></option> 
				</div>
						
				
				
				
				<div type=functions class="TypeSelector" rouletteid=1>
					<div class="SettingLine">
						${GetSwitch('DoSessionUpdate')} 
						<p data-i18n="DoSessionUpdate.Desc"></p>
						<p style="font-weight: 800" data-i18n="DoSessionUpdate.Desc2"></h>
					</div>
				</div>				
				
				<div type=theme class="TypeSelector" rouletteid=1>
					<div class="SettingLine">
						${GetSwitch('DarkTheme')} 
						<p data-i18n="DarkTheme.Desc"></p>
					</div>
					<div class="SettingLine">
						${GetSwitch('ImproveSiteStyle')} 
						<p data-i18n="ImproveSiteStyle.Desc"></p>
					</div>
					<div class="SettingLine">
						${GetSwitch('LoadingIndicatorFix')} 
						<p data-i18n="LoadingIndicatorFix.Desc"></p>
					</div>
				</div>			
				
				<div type=other class="TypeSelector" rouletteid=1>
					<div class="SettingLine">
						${GetSwitch('LoyalAI')} 
						<p data-i18n="LoyalAI.Desc"></p>
					</div>
				</div>
			</div>
			
			
			
			
			
			
			<!---  ///////////////////////////////////////////////////////////////////// ---!>
			
			
			<div class="SettingSection HWPage">
				<div class="TypeRoulette" rouletteid=2 c=2>
					<option type=functions data-i18n="roulette.type.functions" rouletteid=2></option> 
					<option type=theme data-i18n="roulette.type.theme" rouletteid=2></option> 
					<option type=hotkeys data-i18n="roulette.type.hotkeys" rouletteid=2></option> 
				</div>
				
				<div type=functions class="TypeSelector" rouletteid=2>
					<div class="SettingLine">
						${GetSwitch('ShowTeacherPreview')} 
						<p data-i18n="ShowTeacherPreview.Desc"></p>
					</div>
				</div>
				
				<div type=theme class="TypeSelector" rouletteid=2>
					<div class="SettingLine">
						${GetSwitch('PreviewContrastFix')} 
						<p data-i18n="PreviewContrastFix.Desc"></p>
					</div>
					<div class="SettingLine">
						${GetSwitch('FullScreenHomeworkCard')} 
						<p data-i18n="FullScreenHomeworkCard.Desc"></p>
					</div>
					
					<div class="SettingLine">
						<h2 data-i18n="ShowSelectionPanelSide"></h2>
						<div class="MiniHWPanelSidePreview">
						
							<div class="Stud HWPreview Selection" value="-1">
								<span data-i18n="SideSetLeft"></span>
								<div class="WhenSelected">
									<span class="Selected" data-i18n="SideSelected"></span>
								</div>
								
								<div class="Anim">
									${GenerateAnimationBlocks()}
								</div>
							</div>
							
							<div class="SetTheMarkPreview Selection" value="0">
								<span data-i18n="SideSetCenter"></span>
								<div class="WhenSelected">
									<span class="Selected" data-i18n="SideSelected"></span>
								</div>
								
								<div class="Anim">
									${GenerateAnimationBlocks()}
								</div>
							</div>
							
							<div class="Teach HWPreview Selection" value="1">
								<span data-i18n="SideSetRight"></span>
								<div class="WhenSelected">
									<span class="Selected" data-i18n="SideSelected"></span>
								</div>
								
								<div class="Anim">
									${GenerateAnimationBlocks()}
								</div>
							</div>
						</div>
					</div>
				</div>
				
				<div type=hotkeys class="TypeSelector" rouletteid=2>
					<div class="SettingLine">
						${GetSwitch('HotKey_OneClickSend')} 
						<p data-i18n="HotKey.OneClickSend.Desc"></p>
					</div>
					<div class="SettingLine">
						${GetSwitch('HotKey_HoldToSetMark')} 
						<p data-i18n="HotKey.HoldToSetMark.Desc"></p>
					</div>
					<div class="SettingLine">
						${GetSwitch('HotKey_HW_CardMovement')} 
						<p data-i18n="HotKey.HWCardMovement.Desc"></p>
					</div>
					<div class="SettingLine">
						${GetSwitch('HotKey_ExpandPreview')} 
						<p data-i18n="HotKey.ExpandPreview.Desc"></p>
					</div>
					<div class="SettingLine">
						${GetSwitch('HotKey_IFrameBridge')} 
						<p data-i18n="HotKey.IFrameBridge.Desc"></p>
					</div>
				</div>
				
				
			</div>
			
			
			<div class="SettingSection ServerChoose">
				<div class="ServerChooseHeader">
					<div class="ServerChooseTitles">
						<h3 data-i18n="ChooseTheServerConnection"></h3>
						<p class="ServerChooseDesc" data-i18n="ChooseTheServerConnection.Desc"></p>
					</div>
					<button type="button" class="ServerPingRefresh" data-i18n="ServerPingRefresh"></button>
				</div>
				<div class="ServerIsOpenSource">
					<span class="OpenGitHub" data-i18n="OpenServerSideGitHub"></span>
				</div>
				<div class="ServerList"></div>
			</div>
			
			<div class="SettingSection DebugSection">
				<div class="SettingLine">
					${GetSwitch('dbgInjectParserFunction')} 
				</div>
				<div class="SettingLine">
					${GetSwitch('dbgAutoOpenCustomHW')} 
				</div>
				<div class="SettingLine">
					${GetSwitch('dbgAutoOpenRapid')} 
				</div>
				<div class="SettingLine">
					${GetSwitch('dbgOpenTabOnSettingsClick')} 
				</div>
				<div class="SettingLine">
					${GetSwitch('dbgAddDebugServer')} 
				</div>
			</div>
			
			
			<div class="SettingSection CacheControl">
				<h3 data-i18n="CacheControl" class="CacheControl"></h3>
				
				<div class="MemoryUsageStats">
					<span class="UsageLine">
						<h1 id="Usage"></h1>
						<span data-i18n="MegaBytes_Took"></span>
					</span>
						
				
					<div class="Line">
						<span id="Took" title="Cache Size"></span>
					</div>
				</div>
				

				<div class="MemoryUsageControl">
					<h5 data-i18n="MaxCacheSize"></h5>
					
					<div class="MemoryUsageControlList">
						<div class="UsageControlOption" mem=80>
							<span> 80 </span>
							<span data-i18n="MB"></span>
						</div>
						<div class="UsageControlOption" mem=150>
							<span> 150 </span>
							<span data-i18n="MB"></span>
						</div>
						<div class="UsageControlOption recommended" mem=200>
							<span> 200 </span>
							<span data-i18n="MB"></span>
							<span data-i18n="recommended" class="recommended"></span>
						</div>
						<div class="UsageControlOption" mem=300>
							<span> 300 </span>
							<span data-i18n="MB"></span>
						</div>
					</div>
				</div>
				
				<button id="resetOldCache" cacheReset data-i18n="ResetOldCache"> reset cache </button>
				<button id="resetAllCache" all cacheReset data-i18n="ResetAllCache"> hard cache reset </button>
			</div>
			
			
			
			<div class="SettingSection AuthorsTab">
				<h2 class="AuthorsTab" data-i18n="AboutProject"></h2> 
				
				<div class="AuthorList">
					<span data-i18n="AboutThisProject_P1" class="AboutThisProject"></span>					
					<span data-i18n="AboutThisProject_P2" class="AboutThisProject"></span>					
				</div>
				
				
				<div class="FAQList">
				
					<div class="Question GoBackFAQ">
						<img src="icons/back.svg" class="arrowDown">
						<span data-i18n="Back"></span>
					</div>
				
				
					${GenFaqQustion('WhatAboutAILearning')}
					${GenFaqQustion('IFrameHTML')}
					${GenFaqQustion('LocalServerREQ')}
					${GenFaqQustion('WhyDoesReviewAILagging')}
					${GenFaqQustion('WhatIsThisBehaivor')}
					${GenFaqQustion('WhatIsThatSyncIcon', 'WhatIsSync')}
					
				</div>
				
				
				<div class="flex github ReadFAQDiv">
					<span data-i18n="ReadFAQ"></span>
				</div>
				
				
				<div class="flex github OpenGitHub">
					<img src="icons/github.svg" loading="lazy">
					<span data-i18n="ProjectOnGitHub"></span>
				</div>
				<div class="flex github tg">
					<img src="../icons/telegram.svg" loading="lazy">
					<span data-i18n="ContactDev"></span>
				</div>
			</div>
			
			<div class="SettingSection OtherTab">
				
				
				<span class="madeWith"></span>
			</div>
				
			
			<div class="SettingSection changeLog">
				${LastChangeLogs}
			</div>
		`
	}
	
	document.runSettingBing();
})()


const UpdateSizeCounters = (kb) => {
	let H1Usage = find('div.CacheControl div.MemoryUsageStats span.UsageLine h1#Usage');
	let UsageBar = find('div.CacheControl div.MemoryUsageStats div.Line');
	
	
	let maxSize = Number(UserSettings.MaxCacheSize ? UserSettings.MaxCacheSize : 30); // MB
	let barWidth = ((kb/1024)/maxSize) * 100;
	
	H1Usage.textContent = (kb/1024).toFixed(2);
	const tookEl = UsageBar.find('#Took');
	tookEl.style.width = `${barWidth}%`
	if (barWidth > 2.9 && barWidth < 8) {
		tookEl.classList.add('mini')
	} else {
		tookEl.classList.remove('mini')
	}
	
	tookEl.textContent = barWidth > 2.9 ? (barWidth.toFixed(1)+'%') : '';
	UsageBar.classList.add("hidden");
	
	
	if (kb > 512 && barWidth > 2) {
		UsageBar.classList.remove("hidden");
	}
}


const UpdateTypes = (newType, rouletteId) => {
	findAll(`div.SettingSection > div.TypeSelector[rouletteid="${rouletteId}"]`).forEach(SettingLine => {
		if (newType && SettingLine.getAttribute('type') !== newType) {
			SettingLine.classList.add('typeIncompatible')
		} else {
			SettingLine.classList.remove('typeIncompatible')
		}
	})
	findAll(`div.SettingSection > div.TypeRoulette[rouletteid="${rouletteId}"] option`).forEach(opt => {
		opt.classList.remove('active')
	})
	
	
	if (newType) {
		find(`div.SettingSection > div.TypeRoulette[rouletteid="${rouletteId}"] option[type="${newType}"]`).classList.add('active')
	}
}

const TypesRegister = () => {
	
	findAll('div.TypeRoulette option').forEach(option => {
		option.addEventListener('click', () => {
			UpdateTypes(option.getAttribute('type'), option.getAttribute('rouletteid'));
		})
	})

}

const onSettingsChanged = async () => {

}
onSettingsChanged();


function GenFaqQustion(trasnlationKey, classNames=''){
	return `
		<div class="Question ${classNames}">
			<div class="Title">
				<span class="Title" data-i18n="${trasnlationKey}"></span>
				<img src="icons/arrow_down.svg" class="arrowDown">
			</div>			
				<div class="expandable">
				<span data-i18n="${trasnlationKey}.Awnser"></span>
			</div>
		</div>
	`
}

const MadeWithController = {
	runNextTimeout: 3500,
	display: undefined,
	varinats: [
		"for people", "with the soul", "with love", "with faith in the best", "by an 18 y.o. human", "while listening to Bi-2"
	],
	current: -1,
	
	get: () => {
		return MadeWithController.varinats[MadeWithController.current];
	},
	
	getPrev: () => {
		return MadeWithController.varinats[MadeWithController.current-1];
	},
	
	getNext: () => {
		return MadeWithController.varinats[MadeWithController.current+1];
	},
	
	init: () => {
		MadeWithController.display = find("span.madeWith");
		MadeWithController.display.innerHTML = `
			Made
			<div class="flex">
				<span class="prev">${MadeWithController.getPrev()}</span>
				<span class="displaying">${MadeWithController.get()}</span>
				<span class="next">${MadeWithController.getNext()}</span>
			</div>
		
		`
		if (isFirefox) {MadeWithController.display.classList.add("FF");}
		MadeWithController.showNext();
		setInterval(MadeWithController.showNext, MadeWithController.runNextTimeout);
	},
	
	showNext: () => {
		if (window.StopRoulette) {return}
		
		let display = MadeWithController.display;
		MadeWithController.current++;
		
		const DISPLAYING = "displaying"; const PREV = "prev";  const NEXT = "next"; 
		
		let previous = display.find(`.${PREV}`);
		let displaying = display.find(`.${DISPLAYING}`);
		let next = display.find(`.${NEXT}`);
		
		if (previous) { previous.remove(); previous = displaying; displaying.classList.add(PREV); displaying.classList.remove(DISPLAYING); }
		displaying = next;
		displaying.classList.add(DISPLAYING); displaying.classList.remove(NEXT); 
		
		
		next = document.createElement('span');
		next.classList.add(NEXT);
		next.textContent = MadeWithController.getNext();
		
		
		let div = display.find('div');
		div.appendChild(next);		
		display.style.paddingLeft = "20px";
		div.style.width = (displaying.realWidth + 20) +"px";
		
		
		if (MadeWithController.current >= MadeWithController.varinats.length-2) {
			MadeWithController.current = -2;			
		}
	}
	
	
	
}


const RandomAnimRotation = [-45, -30, 30, 45]
function GenerateAnimationBlocks() {
	let blocks = "";
	for (let i = 0; i < 15; i++) {
		let isTransparent = random(0, 100) >= 70;
		let left = `${(random(-5, 98))}%`;
		let haveRotation = random(0, 100) >= 50;
		let rotationItem = RandomAnimRotation[Math.floor(Math.random() * RandomAnimRotation.length)];
		let rotation = haveRotation ? `${rotationItem}deg` : '0deg';
		let haveDurationAnomaly = random(0, 100) >= 50;
		let duration = haveDurationAnomaly ? `animation-duration: ${random(2750, 3250)}ms;` : '';
		
		let block = `
			<div block style="
					${duration}
					rotate: ${rotation};
					animation-delay: ${random(100, 3100)}ms;
					left: ${left};
				"
				
				${isTransparent ? "transparent" : ""}
			></div>
		`
		
		blocks += block;
	}
	return blocks;
}