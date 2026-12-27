let styles = document.createElement('style');
styles.textContent = `


.input-file {
	position: relative;
	display: inline-block;
}
.input-file span {
	position: relative;
	display: inline-block;
	cursor: pointer;
	outline: none;
	text-decoration: none;
	font-size: 14px;
	vertical-align: middle;
	text-align: center;
	border-radius: 4px;
	color: #22aa90;
	line-height: 22px;
	height: 32px;
	box-sizing: border-box;
	border: none;
	margin: 0;
	transition: all 0.2s;
}
.input-file input[type=file] {
	position: absolute;
	z-index: -1;
	opacity: 0;
	display: block;
	width: 0;
	height: 0;
}
 
.input-file input[type=file]:focus + span {
	box-shadow: 0 0 0 0.2rem rgba(0,123,255,.25);
}
 
.input-file:hover span {
	/* background-color: #b1632bbd; */
}
.input-file:active span {
	/* background-color: #ab4f0dbd; */
}
.input-file.filled span {
	color: white;
	background-color: #22aa90;
}
 
.input-file input[type=file]:disabled + span {
	background-color: #eee;
}






button.customBtn.mini {
	width: fit-content;
	padding: 8px 20px;
	border-radius: 6px;
}

button.homeworkModal {
	position: absolute;
	right: 40px;
	top: 8px;
}

.absoluteCenter {
	top: 50%;
	left: 50%;
	transform: translate(-50%, -50%);
}

div.CustomHWDiv, div.CustomHWDiv * {
	position: relative;
	width: auto
}

div.CustomHWDiv {
	position: fixed;
	z-index: 1001;
	width: 80%;
	height: auto;
	max-height: 90%;
	overflow: hidden;
	padding: 12px;
	border-radius: 16px;
	background: white;
	display: flex;
	flex-direction: column;
	transition: all .2s;
	interpolate-size: allow-keywords;
	container-type: inline-size;
	container-name: CustomHWDiv;
}

div.CustomHWDiv.fullscreen {
    width: 100%;
    height: 100%;
    max-height: 100%;
    border-radius: 0px;
    margin-bottom: 0px;
	padding: 4px;
    padding-bottom: 0px;
	
	div.topPanel {
		margin-bottom: 0px
	}
}

div.CustomHWDiv.fullscreen .topLine select#reviewTypes {
	top: 2px
}

div.CustomHWDiv div.topPanel div.backGuestures { transition: all .3s }

div.CustomHWDiv.fullscreen div.topPanel div.backGuestures {
	top: 8px;
}

html.no-scrollbar {
	overflow: hidden !important;
}

div.CustomHWDiv m3loader {
	position: absolute;
	top: 50%;
	left: 50%;
	transform: translate(-50%, -50%);
	display: flex;
	width: 100%;
	height: 100%;
	max-height: 120px;
	z-index: -1;
	padding: 8px 10px
}


div.CustomHWDiv m3loader svg {
	width: auto;
	height: 100%;
	aspect-ratio: 1/1;
}

div.CustomHWDiv div.topPanel {
	transition: all .2s;
	interpolate-size: allow-keywords;
	margin-bottom: 6px;
	z-index: 20;
}

div.CustomHWDiv div.topPanel h4 {
	font-size: x-large;
	color: #6d6d6d;
	font-weight: 500;
	padding: 6px 2px;
}


div.CustomHWDiv div.topPanel div.backGuestures {
    display: flex;
    position: absolute;
    top: 2px;
    right: 0px;
    height: 26px;
    gap: 5px;
}

div.CustomHWDiv div.topPanel div.backGuestures img {
	cursor: pointer;
	transition: all .2s;
	background: transparent;
	padding: 3px;
	filter: invert(1);
	border-radius: 5px
}

div.CustomHWDiv div.topPanel div.backGuestures img:hover,
div.CustomHWDiv div.topPanel div.backGuestures img#filter.open {
	background: #80808040;
}

div.CustomHWDiv div.topPanel div.backGuestures img#filter {
	border: solid 2px transparent;
	padding: 0px
}
div.CustomHWDiv div.topPanel div.backGuestures img#filter.active {
    border: solid 2px #22aa90;
}

div.CustomHWDiv div.topPanel div.backGuestures img#filter.open:hover {
	background: #535353;
}

div.CustomHWDiv div.topPanel img#close {
    position: relative;
    height: 100%;
    display: flex;
    align-items: center;
    font-weight: 700;
    font-size: 150%;
	cursor: pointer;
}


div.CustomHWDiv div.topPanel img#back {
	aspect-ratio: 1/1;
	width: 30px;
	padding: 2px;
	filter: invert(1);
	cursor: pointer;
	border-radius: 6px;
	transition: all .2s;
}

div.CustomHWDiv div.topPanel img#back:hover {
	background: #71717160;
}


div.CustomHWDiv div.content {
	border-top: 1px solid gray;
	padding-top: 10px;
	padding-right: 10px;
	width: 100%;
	transition: all .5s;
	interpolate-size: allow-keywords;
	overflow: auto
}

div.CustomHWDiv div.content div.hwBlock {
    padding: 6px 0px;
    width: 100%;
    margin-bottom: 20px;
    padding-top: 0px;
    padding-bottom: 10px;
    border-bottom: solid 1px #80808096;
    display: flex;
    gap: 10px;
    height: auto;
    min-height: 500px;
    overflow-x: clip;
    interpolate-size: allow-keywords;
    transition: all .5s cubic-bezier(0.22, 0.61, 0.36, 1);
}


div.CustomHWDiv div.content div.hwBlock.ApplyOrDeny div.Comment,
div.CustomHWDiv div.content div.hwBlock.ApplyOrDeny div.SetMark {
	display: none
}

div.CustomHWDiv div.content div.hwBlock.closed {
	overflow: hidden;
	pointer-events: none;
	min-height: 0px;
	height: 0px;
	padding: 0px;
	margin: 0px;
	border: none;
	margin-top: -1px;
	opacity: 0
}

div.CustomHWDiv div.content div.hwBlock.busy div.hwPreview {
	opacity: 0.75;
}

div.CustomHWDiv div.content div.hwBlock.busy {
    pointer-events: none;
    filter: grayscale(1);
    animation: 2.6s BusyAnimation infinite;
}

@keyframes BusyAnimation {
  0% {
    opacity: 0.75
  }
  50% {
    opacity: 0.4
  }
  100% {
    opacity: 0.75
  }
}


@keyframes conicAiGen {
  0% {
    transform: translate(-50%, -50%) rotate(0deg);
  }
  100% {
    transform: translate(-50%, -50%) rotate(360deg);
  }
}

div.CustomHWDiv div.content div.hwBlock div.info {
    display: flex;
    width: 100%;
    flex-direction: column;
}

md-dialog-content.hw-md_single__content p.hw-md_single_stud-work__answer-text {
    margin-top: 8px;
    margin-bottom: 16px;
}

div.CustomHWDiv div.content div.hwBlock div.info div.BadgeList {display: none}

div.CustomHWDiv div.content div.hwBlock div.info > block1, div.CustomHWDiv div.content div.hwBlock div.info > block2 {
	width: 50%;
}

div.CustomHWDiv div.content div.hwPreview span.loaderStatus {
	position: absolute;
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    height: 100%;
	text-align: center;
    justify-content: center;
    flex-direction: column-reverse;
    font-size: 120%;
    font-weight: 500;
}

div.CustomHWDiv div.content div.hwPreview.notLoaded span.loaderStatus span.icon {
	display: block;
}


div.CustomHWDiv div.content div.hwPreview span.loaderStatus span.icon {
    display: none;
    font-size: 500%;
    width: auto;
    color: #ff0000a8;
}


div.CustomHWDiv div.content div.hwBlock div.info span { width: 100%; display: inline-block; margin-bottom: 1px; padding: 3px 0px }
div.CustomHWDiv div.content div.hwBlock div.info span#commentCharCounter {
    position: absolute;
    width: fit-content;
    right: 0px;
    top: 0px;
    font-size: 75%;
    padding: 0px;
    padding-right: 2px;
    opacity: 0.75;
}

div.CustomHWDiv div.content div.hwBlock div.info span b { font-weight: bold }
div.CustomHWDiv div.content div.hwBlock div.info span b[500], div.CustomHWDiv div.content div.hwBlock div.info span b.500 { font-weight: 500 }
div.CustomHWDiv div.content div.hwBlock div.info span.fioStud {
	font-size: 135%;
	color: black;
	font-weight: bold;
	padding-bottom: 2px;
	display: flex;
}

div.CustomHWDiv div.content span.nothingToShow {
    padding: 120px 40px;
    width: 100%;
    display: block;
    text-align: center;
    font-size: 300%;
}


div.CustomHWDiv div.content div.hwBlock div.info span.group {
    font-size: large;
    font-weight: 500;
    padding-top: 4px;
    padding-bottom: 11px;
}

div.CustomHWDiv div.content div.hwBlock div.info div.BadgeList {
    display: flex;
    gap: 5px;
    margin-bottom: 16px;
}

div.CustomHWDiv div.content div.hwBlock div.info span.badge {
    display: flex;
    width: fit-content;
    gap: 8px;
	cursor: help;
    align-items: center;
    padding: 0px 8px;
	padding-right: 10px
}

div.CustomHWDiv div.content div.hwBlock div.info span.badge img[badgeicon] {
    max-height: 24px;
	aspect-ratio: 1/1;
}

div.CustomHWDiv div.content div.hwBlock div.info span.badge[trustbadge] {
	background: #73bf6a91;
}

div.CustomHWDiv div.content div.hwBlock div.info span.badge[devBadge] {
    background: #956815;
}

div.CustomHWDiv div.content div.hwBlock div.info span.badge[birthdayBadge] {
    background: linear-gradient(152deg, #ff0000d9 4%, #00b8ffd9 50%, #cc00ffd9 82%);
}

div.CustomHWDiv .topLine select#reviewTypes {
    width: fit-content;
    padding: 8px;
    border-radius: 10px;
}
div.CustomHWDiv.fullscreen .topLine{
	margin-bottom: 5px
}

div.CustomHWDiv div.WindowHelper span.warn {
    padding: 7px;
    background: #ff99007a;
    border-radius: 10px;
}

div.CustomHWDiv div.content div.hwBlock div.info .b500 {
    font-weight: 500
}

div.CustomHWDiv div.content div.hwBlock div.info div.HwActions {
    display: flex;
    flex-direction: column;
    margin: 16px 0px;
}

div.CustomHWDiv div.content div.hwBlock div.info div.HwActions > div {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
}

div.CustomHWDiv div.content div.hwBlock div.info div.HwActions .StudentResponse {
	word-break: break-word;
    padding: 10px;
    border: solid 1px black;
    border-radius: 10px;
    margin-top: 8px;
	display: none;
}

div.CustomHWDiv div.content div.hwBlock div.info div.HwActions .StudentResponse.visible {
	display: block;
}

div.CustomHWDiv div.content div.hwBlock div.info span[second] {
    text-align: end;
    width: auto;
    flex-shrink: 0;
}


div.CustomHWDiv div.content div.hwBlock div.info div.HwActions span[ico] {
	cursor: pointer;
	color: black;
	display: inline-block;
	position: relative;
	width: auto;
	padding-left: 23px;
}

div.CustomHWDiv div.content div.hwBlock div.info div.HwActions span[ico].FileRestored {
    cursor: help;
	font-weight: 400;
	font-style: italic
}

div.CustomHWDiv div.content div.hwBlock div.info span[ico].FileRestored::before {
	cursor: pointer
}

div.CustomHWDiv div.content div.hwBlock div.info div.HwActions span.FileStud[disabled] {
	pointer-events: none;
	filter: grayscale(1);
	
}

div.CustomHWDiv div.content div.hwBlock div.info div.HwActions span[second] b {
	font-weight: 500
}

div.CustomHWDiv div.content div.hwBlock div.info span[ico].FileTeach::before {
	filter: hue-rotate(170deg);
}

div.CustomHWDiv div.content div.hwBlock div.info span[ico].FileStud::before {
	filter: hue-rotate(295deg);
}

div.CustomHWDiv div.content div.hwBlock div.info span[ico]::before {
    content: "";
    position: absolute;
    left: 0;
    top: calc(50% - 1px);
    transform: translateY(-50%);
    width: 18px;
    height: auto;
    aspect-ratio: 1/1;
    display: inline-block;
    background: url('/img/home-work/down-arrow.png');
    background-size: contain;
    background-repeat: no-repeat;
    background-position: center;
}

div.CustomHWDiv div.content div.hwBlock div.info span[ico] span#FileExt {
	display: none;
    background: #22aa9094;
    width: fit-content;
    padding: 3px;
    border-radius: 6px;
	height: fit-content;
    font-size: 80%;
    margin-left: 2px;
    white-space: nowrap;
}

div.CustomHWDiv div.content div.hwBlock div.info span[ico] span#FileExt.defined {display: inline}

div.CustomHWDiv div.content div.SetMark, div.CustomHWDiv div.content div.Comment {
    padding-top: 16px;
}

div.CustomHWDiv div.content div.SetMark h4, div.CustomHWDiv div.content div.Comment h4 {
    font-weight: 600;
	color: black
}

div.CustomHWDiv div.content div.SetMark div.list {
    display: flex;
	gap: 3px;
	margin-top: 5px;
	width: fit-content;
	top: 0px;
	transition: all .2s;
}

div.CustomHWDiv div.content div.hwBlock div.SetMark {
	transition: all .2s;
}

div.CustomHWDiv div.content div.hwBlock.DenialActive div.SetMark {
	opacity: 0.66;
}


body.ShiftW div.CustomHWDiv div.content div.hwBlock:not(.DenialActive) div.SetMark div.list {
	top: 5px;
}

div.CustomHWDiv div.content div.Comment {
    margin-top: 36px;
    margin-bottom: 40px;
    padding-top: 0px;
}

div.CustomHWDiv div.content div.Comment textarea {
    width: 100%;
	min-height: 100px;
	margin: 6px 0px;
	transition: all .2s;
	border-radius: 12px 12px 0px 0px;
	padding: 6px
}

div.CustomHWDiv div.content div.Comment textarea:focus {
	border-color: white;
}

div.CustomHWDiv div.content div.hwBlock div.info div.SetMark > div.list span {
    width: auto;
    height: 38px;
    aspect-ratio: 1/1;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0px;
    font-size: 125%;
    border: solid 1px gray;
    font-weight: 300;
    border-radius: 10px;
    cursor: pointer;
	left: 0px;
	transition: all .25s;
	outline: solid 0px transparent !important;
    padding: 4px;
}

body div.CustomHWDiv div.content div.hwBlock div.info div.SetMark > div.list span.AutoSendingRequest {
	left: 7px;
	scale: 1.25;
	border: solid 0px transparent;
	outline: solid 1px #808080 !important;
	background: conic-gradient(from 0deg, #22aa9094 var(--percentage), transparent var(--percentage));
	animation: RoundRadialGradient 1s linear forwards;
	animation-delay: 0s !important;
}

body div.CustomHWDiv div.content div.hwBlock div.info div.SetMark > div.list span.active.AutoSendingRequest {
	background: conic-gradient(from 0deg, transparent var(--percentage), #22aa90 var(--percentage));
	color: inherit;
	transition: all .25s, background-color 0s;
}

body div.CustomHWDiv div.content div.hwBlock.noBadges div.info div.BadgeList {display: none}

body.ShiftW div.CustomHWDiv div.content div.hwBlock:not(.DenialActive) div.info div.SetMark > div.list span.AutoSendingRequest {
	animation: RoundRadialGradient 1s linear forwards, MarkShaking .45s infinite;
	animation-delay: 0s !important;
}

@property --percentage {
  syntax: '<percentage>';
  inherits: false;
  initial-value: 0%;
}

@keyframes RoundRadialGradient {
	from {
		--percentage: 0%;
	}
	to {
		--percentage: 100%;
	}
}

div.CustomHWDiv div.content div.hwBlock div.info span b {
	color: black;
}

.noselect {
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
  user-select: none;
}

div.CustomHWDiv div.content div.hwBlock div.info div.SetMark > div.list span.active {
    background: #22aa90;
    border: none;
    color: white;
    font-weight: 400;
}
div.CustomHWDiv div.content div.hwBlock div.info div.SetMark > div.list span[oub] {
	opacity: 0.5;
}
div.CustomHWDiv div.content div.hwBlock div.info div.SetMark > div.list span[oub].active {
	opacity: 1;
}

div.CustomHWDiv div.content div.hwBlock div.info div.SetMark > div.list span:hover:not(.active) {
	border-color: #22aa90
}

body.ShiftW div.CustomHWDiv div.content div.hwBlock:not(.DenialActive) div.info div.SetMark > div.list span {
	animation: MarkShaking .45s infinite;
}
body.ShiftW div.CustomHWDiv div.content div.hwBlock:not(.DenialActive) div.info div.SetMark > div.list span:hover {
	border-top: solid 3px #22aa90;
}

@keyframes MarkShaking {
	0% {
		transform: translateY(0px);
	}
	
	50% {
		transform: translateY(3px);
	}
	
	100% {
		transform: translateY(0px);
	}
}

div.CustomHWDiv div.content div.hwBlock div.Tools {
    display: flex;
	width: 100%;
    justify-content: space-between;
	align-self: flex-end;
	margin-top: auto;
}

div.CustomHWDiv div.content div.hwBlock button.HWSend {
    right: 0px;
    background: #22aa90;
    color: white;
    top: 0px;
    border: none;
    border-radius: 6px;
	min-width: 33%;
	transition: all .15s
}

div.CustomHWDiv div.content div.hwBlock button.HWSend.homeworkModal.customBtn.mini.deny {
    background: #9f3f20;
}

div.CustomHWDiv div.content div.hwBlock button.HWSend.denial {
    background: #c33d3d;
}

div.CustomHWDiv div.content div.hwBlock div.denialDivide span.denialText {
	width: fit-content;
}
div.CustomHWDiv div.content div.hwBlock div.denialDivide {
    display: flex;
    align-items: center;
    gap: 10px;
    justify-content: flex-start;
	transition: all .2s;
	cursor: pointer
}

div.CustomHWDiv div.hwPreview.hideBlock {
    width: 0%;
    padding: 0px !important;
    border: none !important;
}

div.CustomHWDiv div.hwPreview {
    padding: 0px 10px;
    width: 100%;
    margin-left: 0%;
    margin-right: 0%;
    transition: all .3s;
    interpolate-size: allow-keywords;
    overflow: hidden;
    max-width: 33%;
}

body.ShiftV div.CustomHWDiv:not(.RapidShown) div.content div.hwBlock:not(.closed) div.hwPreview:not(.hideBlock):hover {
    max-width: 40%;
    flex-shrink: 0;
}

body.ShiftV div.CustomHWDiv:not(.RapidShown) div.content div.hwBlock:not(.closed):has(> div.hwPreview:not(.hideBlock):hover) div.info {
    min-width: 0;
    overflow: hidden;
}

body.ShiftV:not([data-card-side="-1"]):not([data-card-side="1"]) div.CustomHWDiv:not(.RapidShown) div.content div.hwBlock:not(.closed):has(> div.hwPreview.studentPreview:not(.hideBlock):hover) > div.hwPreview.teacherPreview:not(.hideBlock) {
    margin-left: -16.5%;
    flex-shrink: 0;
}

body.ShiftV:not([data-card-side="-1"]):not([data-card-side="1"]) div.CustomHWDiv:not(.RapidShown) div.content div.hwBlock:not(.closed):has(> div.hwPreview.teacherPreview:not(.hideBlock):hover) > div.hwPreview.studentPreview:not(.hideBlock) {
    margin-right: -16.5%;
    flex-shrink: 0;
}

body.ShiftV[data-card-side="1"] div.CustomHWDiv:not(.RapidShown) div.content div.hwBlock:not(.closed):has(> div.hwPreview.teacherPreview:not(.hideBlock):hover) > div.hwPreview.studentPreview:not(.hideBlock) {
    max-width: 26%;
    flex-shrink: 0;
}

body.ShiftV[data-card-side="1"] div.CustomHWDiv:not(.RapidShown) div.content div.hwBlock:not(.closed):has(> div.hwPreview.studentPreview:not(.hideBlock):hover) > div.hwPreview.teacherPreview:not(.hideBlock) {
    margin-left: -7%;
    flex-shrink: 0;
}

body.ShiftV[data-card-side="-1"] div.CustomHWDiv:not(.RapidShown) div.content div.hwBlock:not(.closed):has(> div.hwPreview.studentPreview:not(.hideBlock):hover) > div.hwPreview.teacherPreview:not(.hideBlock) {
    max-width: 26%;
    flex-shrink: 0;
}

body.ShiftV[data-card-side="-1"] div.CustomHWDiv:not(.RapidShown) div.content div.hwBlock:not(.closed):has(> div.hwPreview.teacherPreview:not(.hideBlock):hover) > div.hwPreview.studentPreview:not(.hideBlock) {
    margin-right: -7%;
    flex-shrink: 0;
}

div.CustomHWDiv div.hwPreview.teacherPreview {
	padding-right: 0px;	
	padding-left: 3px;	
}

div.CustomHWDiv div.hwPreview.studentPreview.asClient {
    padding: 0px 8px
}

div.CustomHWDiv div.hwPreviewStat {
	opacity: 0.75;
	color: white;
    display: flex;
    position: absolute;
    gap: 4px;
    border-radius: 7px;
    z-index: 10;
    right: -1px;
    bottom: -1px;
    font-size: 70%;
    transition: all .2s;
}

div.CustomHWDiv div.hwPreviewStat span {
    min-height: 19px;
    display: flex;
    align-items: center;
}

div.CustomHWDiv div.hwPreviewStat span#FileType {
    padding: 4px;
	display: none;
    border-radius: 6px;
    font-weight: 700;
}

div.CustomHWDiv div.hwPreviewStat span#FileType.defined {
	display: inline-flex;
}

div.CustomHWDiv div.hwPreviewStat.studentSide {
    background: #004f00;
}

div.CustomHWDiv div.hwPreviewStat.teacherSide {
    background: #691d00;
}

div.CustomHWDiv div.hwPreview:hover div.hwPreviewStat {
	bottom: -30px
}

div.CustomHWDiv div.hwPreview.asClient {
    display: flex;
    justify-content: center;
    align-items: center;
    border: none;
    width: 100%;
    padding: 20px;
    padding-left: 10px;
}

div.CustomHWDiv div.hwPreview.studentPreview {
	padding-left: 0px;
	padding-right: 0px
}

div.CustomHWDiv div.hwPreview.asClient img#IMAGEContent, div.CustomHWDiv div.hwPreview.asClient video#VIDEOContent {
    max-width: 100%;
    max-height: 400px;
    object-fit: contain;
	border-radius: 6px;
	margin: 10px
}

div.CustomHWDiv div.hwPreview m3loader span {
	top: 130%;
	colotr: #1c8974
}

.presents .table thead th.number {border-start-start-radius: 16px}
.presents .table thead th:last-child {border-start-end-radius: 16px}

div.CustomHWDiv div.hwPreview iframe.HTMLContent {
	width: 100%; 
	height: 100%;
	border-radius: 12px;
	padding: 6px
}

div.CustomHWDiv div.hwPreview.teacherPreview {
    border-right: solid 3px orangered;
}
div.CustomHWDiv div.hwPreview.studentPreview {
	border-left: solid 3px green;
}

div.CustomHWDiv div.content div.Comment div.fileInput {
    display: flex;
    justify-content: space-between;
    flex-direction: row;
    border: solid 1px gray;
    padding: 6px 8px;
    border-radius: 0px 0px 12px 12px;
    margin-top: -4px;
}

div.CustomHWDiv div.content div.Comment div.fileInput .input-file span {
    padding: 5px 20px;
    white-space: nowrap;
    text-overflow: ellipsis;
    max-width: 200px;
    width: fit-content;
    max-height: 100%;
    overflow: hidden;
    word-wrap: anywhere;
}

div.CustomHWDiv div.WindowHelper {
	--basic-outline-color: black;
    display: flex;
    flex-direction: column;
    gap: 10px;
	interpolate-size: allow-keywords;
	height: 0px;
	overflow: hidden;
	transition: all .5s, z-index 0s;
	margin: 0px;
	padding: 0px 15px;
	opacity: 0;
	height: 0px;
	background: transparent;
	position: absolute;
	top: -10px;
	margin: 0px;
	left: 0px;
	width: 100%;
	color: transparent;
	z-index: 10;
	outline: solid 0px transparent;
}

div.CustomHWDiv.tellMeAboutThis {
	div.WindowHelper {
		height: calc(100% - 10px);
		width: calc(100% - 10px);
		opacity: 1;
		color: black;
		background: var(--accent-2);
		overflow: auto;
		z-index: 160;
		margin: 5px;
		top: 0px;
		background: #f5f5f5;
		border-radius: 10px;
		padding: 15px 15px;
		outline: solid 5px var(--basic-outline-color) !IMPORTANT;
		position: absolute;
	}
	
	div.content, div.topPanel {
		filter: blur(10px);
	}
}

div.CustomHWDiv div.WindowHelper {
	h1 {font-size: 200%}
	h2 {font-size: 180%}
	h3 {font-size: 160%}
	h4 {font-size: 140%}
	h5 {font-size: 120%}
}

div.CustomHWDiv div.WindowHelper button.HelperGoBack {
    position: absolute;
    top: 10px;
    right: 15px;
    background: gray;
    border: none;
    padding: 10px;
    border-radius: 6px;
}

div.CustomHWDiv div.WindowHelper div.Shortcuts h4[title] {
    margin-bottom: 15px;
}

div.CustomHWDiv div.WindowHelper div.ShortcutInfo {
    margin: 15px 0px;
	display: flex;
	align-items: center;
}


div.CustomHWDiv div.WindowHelper div.SCPreview {
    display: flex;
    height: fit-content;
	margin: 0px 10px;
	font-size: 140%;
    gap: 10px;
}

div.CustomHWDiv div.WindowHelper div.SCPreview span {
	display: flex; align-items: center; justify-content: center;
}
div.CustomHWDiv div.WindowHelper div.SCPreview span.SCDemoKey {
	background: #0000008a;
	padding: 10px;
	border-radius: 10px;
	
}

div.CustomHWDiv span[type=divider] {
    width: 100%;
    height: 1px;
    background: #808080ad;
}

div.CustomHWDiv div.content div.Comment div.fileInput .input-file span::before {
    position: relative;
    background: var(--attach-file-icon-url);
    background-size: 100%;
    background-position: center;
    overflow: visible;
    scale: 1.75;
    rotate: 30deg;
    content: "";
    display: inline-block;
    width: 10px;
    height: 10px;
    margin-left: -10px;
    margin-right: 5px;
}

div.CustomHWDiv div.content div.Comment h4#tellMeWhyyy[describingdenial="true"] {
    text-decoration: underline
}

div.CustomHWDiv div.content div.Comment div.fileInput span.fileUploaderReset {
    text-align: end;
    width: fit-content;
    display: flex;
    align-items: center;
	cursor: pointer;
}


div.CustomHWDiv div.content div.Comment div.fileInput input {
	cursor: pointer;
}



.flex {
	display: flex;
}
.flex.h, .flex.horizontal {
	display: flex;
	flex-direction: column
}

div.CustomHWDiv .topLine {
    display: flex;
    gap: 10px;
    margin-top: -4px;
	height: auto;
	interpolate-size: allow-keywords;
    margin-bottom: 4px;
    align-items: center;
}

div.CustomHWDiv .previewProgress {
    display: flex;
    flex-direction: column;
    width: calc(100% + 31px);
    height: 20px;
	opacity: 0.5;
    border-radius: 10px 0px;
    overflow: hidden;
    margin: 0px 10px;
    background: #80808085;
    position: absolute;
	transition: all .25s;
    top: -23px;
    left: -24px;
}

div.CustomHWDiv .previewProgress.done {
	top: -28px;
	opacity: 0;
}

.previewProgress span {
    height: 100%;
    width: 0px;
    max-width: 100%;
    --w: 8px;
    top: 0px;
    position: absolute;
    transition: all .2s ease-out;
}

.previewProgress span#taskPreview {
	background: orangered;
}

.previewProgress span#hwPreview {
	background: green;
}

div.CustomHWDiv .topLine select {
	cursor: pointer;
}

div.CustomHWDiv .topLine.filters select, div.CustomHWDiv .topLine.filters input {
    border-radius: 12px;
    padding: 8px 12px;
    height: 100%;
}

div.CustomHWDiv .topLine.filters .dropdown-wrap {
    position: relative;
    height: 100%;
}

div.CustomHWDiv .topLine.filters .dropdown-list {
    left: 0;
    width: max-content;
    max-width: 320px;
    max-height: 260px;
    overflow-x: hidden;
    overflow-y: auto;
    box-sizing: border-box;
    margin-top: 4px;
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.25);
}

div.CustomHWDiv .topLine.filters .dropdown-list > div {
    white-space: normal;
    overflow-wrap: anywhere;
    word-break: break-word;
    line-height: 1.3;
    box-sizing: border-box;
    max-width: 100%;
}

div.CustomHWDiv .topLine.filters .dropdown-list > div:hover {
    background: #22aa90;
}

div.CustomHWDiv .topLine.filters select#dateSelector {
	margin-left: auto;
	align-self: flex-end;
}


div.CustomHWDiv .topLine.filters {
    max-height: 0px;
    display: flex;
	flex-direction: column;
    opacity: 0.1;
    gap: 10px;
	margin-bottom: 4px;
    overflow: hidden;
    transition: all .25s;
    interpolate-size: allow-keywords;
}

div.CustomHWDiv .topLine.filters.visible {
    max-height: fit-content;
    padding-top: 7px;
    opacity: 1;
    border-top: dashed 1px #80808078;
    margin-top: 7px;
    overflow: visible;
}

div.CustomHWDiv .topLine.filters div.line {
	width: 100%;
	display: flex;
	gap: 10px;
	flex-wrap: wrap;
	align-items: center;
	border-radius: 10px;
	overflow: hidden;
}

div.CustomHWDiv div.moreActions button {
	transition: all .25s;
    padding: 10px 0px;
    border: none;
	color: white;
    background: #22aa90;
    border-radius: 12px;
}

div.moreActions {
    position: absolute;
    bottom: -8px;
    right: -8px;
    padding: 0px 5px;
    z-index: 10;
    display: flex;
    gap: 0px;
    min-width: 43px;
    transition: all .6s;
    interpolate-size: allow-keywords;
    width: fit-content;
    border-radius: 12px;
    justify-content: flex-end;
    background: #292929;
}

div.moreActions .bottomOverlay {
    position: absolute;
    bottom: -10px;
    right: -10px;
    height: 120%;
    width: 100%;
    z-index: -1;
}

.binding_materials .binding-materials-table tr {position: relative}
.binding_materials .binding-materials-table .number {
	font-size: 125%;
	color: #000000ac;
	z-index: 2;
	top: 5px;
	right: 10px;
	text-align: right;
	position: absolute;
	width: fit-content !important;
}
.binding_materials .binding-materials-table pre {background: transparent}
.binding_materials .materials-table td.transcription {max-width: 90%; margin-bottom: 16px;}

div.moreActions:hover {
	width: auto;
	opacity: 1;
	padding: 5px;
    bottom: 6px;
    right: 6px;
	
	[expandable] {
		width: auto;
		margin-left: 0px;
		margin-right: 10px;
		filter: none;
		opacity: 1;
		
		button.showMoreBtn {
			scale: 1 !important;
		}
	}
}


div.CustomHWDiv div.moreActions:hover button {
	padding: 10px 12px;
}

div.CustomHWDiv div.moreActions button.SendAllMarked[len="0"],
div.CustomHWDiv div.moreActions button.SendAllMarked[disabled] {
	filter: grayscale(1);
	pointer-events: none;
	cursor: default;
}

div.moreActions [expandable] {
    transition: all .4s;
    interpolate-size: allow-keywords;
    width: 0px;
    display: flex;
	opacity: 0;
	padding: 0px;
    white-space: nowrap;
    gap: 4px;
	filter: blur(4px);
	border-radius: 10px;
    overflow: hidden;
}

div.moreActions div.showMore span[divider] {
	margin-left: 6px;
	margin-right: 0px
}

div.moreActions span[divider] {
	min-width: 1px;
	background: gray;
}

div.CustomHWDiv div.moreActions div.showMore button {
	scale: 0.75;
	transition: all .4s;
	border-radius: 10px;
}

div.moreActions img[more-icon] {
    margin: 0px 4px;
}

div.inMenuButton.Injected {
    width: 100%;
    display: flex;
    align-items: center;
    white-space: nowrap;
	color: #63d3bd;
    position: absolute;
    bottom: 10px;
	cursor: pointer;
	transition: all .2s;
	font-weight: 300
}

div.inMenuButton.Injected:hover {
	color: white
}

div.inMenuButton.Injected:hover img {
	transform: rotate(90deg)
}

div.inMenuButton.Injected img {
    height: 32px;
    aspect-ratio: 1/1;
    width: auto;
	transition: all .2s;
    margin: 0px 6px;
}


.table-wrapper.wrapper-students table td.name p.timeMissUp {
	top: -14px;
	position: relative
}
	
.table-wrapper.wrapper-students span.timeMiss {
	white-space: nowrap;
    width: auto;
    position: absolute;
    padding: 4px 8px;
    display: inline-block;
    max-width: 100%;
    word-break: break-all;
    color: white;
    font-weight: 500;
    border-radius: 10px;
    font-size: 14px;
    left: 5px;
    bottom: 5px;
}
	
div.review-card, div.review-card section.review-editor {
	position: relative;
}
	
.table-wrapper.wrapper-students span.timeMiss.miss15 {
	background: #a38800;
}
.table-wrapper.wrapper-students span.timeMiss.miss30 {
	background: #af6900;
}
.table-wrapper.wrapper-students span.timeMiss.missunk {
	background: #b54300;
}
.table-wrapper.wrapper-students span.timeMiss.colorUnknown {
	background: #595959;
}

.presents .number .user-photo__presents:hover span img {display: none}
.presents .number .user-photo__presents {z-index: 3; transition: all .6s; background-position: center; position: relative; top: 0px ; left: 0px}
.presents .number .user-photo__presents:hover { scale: 2.25; z-index: 10; border-radius: 10px }
.customAvatar { object-fit: cover; border-radius: 200px; }
.presents .number video.customAvatar {width: 80px; height: 80px; aspect-ratio: 1/1;position: relative; border-radius: 40px; left: 0px; top: 0px; transition: all .6s ease; cursor: pointer}
.presents .number video.customAvatar:hover {scale: 2.25; z-index: 10; border-radius: 10px}
.presents .number video.customAvatar:active {scale: 7.5; position: relative; z-index: 100; left: 350px; border-radius: 5px !important}
.presents .number .user-photo__presents:active {scale: 7.5; position: relative; z-index: 100; left: 350px; border-radius: 5px !important}
	md-backdrop.md-opaque {height: 100%}
	
.presents .number__presents {display: flex; top: 20px; left: 20px; top: 0px}
.presents .number .user-photo__presents {margin-top: 0px; top: 0px; position: relative; left: 0px}
.presents .number__presents span {align-content: center; position: absolute; top: 50%; transform: translateY(-50%)}
	
.students .card .card-image video {width: 75px; aspect-ratio: 1/1; height: 75px; object-fit: cover}
.student-info .mobile_profile .profileImg video.customAvatar {width: 100%; max-height: 160px; object-fit: cover}
.student-info .reviews-wrap .reviews-wrap__left .profileImg video.customAvatar {width: 116px; height: 116px; transition: all .6s; object-fit: cover;}
@media (max-width: 1600px) and (min-width: 768px) {
	.student-info .reviews-wrap .reviews-wrap__left .profileImg video.customAvatar {width: 86px; height: 86px;}
}
.student-info .reviews-wrap .student_card .profileImg, .mobile_profile .student_card .profileImg, .students .card .card-image {position: relative;}
img.birthdayBadge, .students .card .card-image img.birthdayBadge { 
	width: 30px !important;
	height: 30px !important;
	top: 0px;
	right: 0px;
	position: absolute;
	z-index: 1;
	filter: drop-shadow(0px 0px 2px black);
}
img.birthdayBadge:hover, .students .card .card-image img.birthdayBadge:hover, .student-info .reviews-wrap .reviews-wrap__left .profileImg img.birthdayBadge:hover {
	scale: 1.6;
}
.presents .table td i.user-photo span img.birthdayBadge {
	transition: all .3s;
	display: block !important;
	left: 10px
}

@media (max-width: 1300px) {
	.wrapper-students table.table tr.presents_stud .number .user-photo span img.birthdayBadge {
		position: relative !important;
		top: 15px;
		left: -5px;
	}
	div.wrapper-students table.table tr.presents_stud .number .user-photo span {
		transform: none;
		left: 0px;
		position: relative;
	}
	
	.wrapper-students table.table tr.presents_stud .number .user-photo__presents {pointer-events: none}
	
	div.wrapper-students table.table tr.presents_stud .number {
		left: 0px
	}
}

div.inMenuButton.Injected span {left: 2px; position: relative}


.presents .number__presents span { left: -32px }

@media (max-width: 1300px) {
	.presents .table th.selector_students {border-start-start-radius: 16px; border-start-end-radius: 16px}
	.presents .table th.diamonds {border-end-start-radius: 16px; border-end-end-radius: 16px}
	.wrapper-students table.table tr.presents_stud {
		border-radius: 12px;
		-webkit-border-radius: 12px
	}
	.wrapper-students table.table tr {margin-bottom: 0px; margin-right: 0px}
	.wrapper-students table.table tbody {gap: 15px; justify-content: center; padding: 15px}
	
	.presents .number video.customAvatar {margin-right: 8px}
	.table-wrapper.wrapper-students span.timeMiss {
		position: relative; left: 0px; bottom: 0px
	}
	
	.table-wrapper.wrapper-students table td.name p.timeMissUp {top: 0px}
}


section.review-card-panel section.review-editor {position: relative}
section.review-card-panel section.review-editor button#AIGenButton {
    position: absolute;
    display: flex;
    z-index: 2;
    gap: 6px;
	background: transparent;
    padding: 10px;
    border: none;
	overflow: hidden;
	transition: all .3s, left .3s, top .85s;
    border-radius: 30px;
    top: -55px;
    right: 78px;
    align-items: center;
	
	span {
		interpolate-size: allow-keywords;
		width: auto;
		color: black;
		overflow: hidden;
		white-space: nowrap;
		transition: all .5s ease-out;
	}
}

section.review-card-panel section.review-editor button#AIGenButton:after {
    content: "";
    display: block;
    width: 100%;
    height: auto;
	aspect-ratio: 1/1;
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    z-index: -1;
    transform-origin: center;
    filter: brightness(0.7);
    transition: all 1s;
	animation: conicAiGen 16s infinite linear;
    background: conic-gradient(red, orange, yellow, green, cyan, blue, violet, red);
}

section.review-card-panel section.review-editor button#AIGenButton:before {
    content: "";
    display: flex;
    width: 30px;
    height: 30px;
    position: relative;
    transition: all .4s;
    transition-delay: 0.1s;
    background: var(--ai-icon-url);
    background-repeat: no-repeat;
    background-position: center;
    background-size: cover;
}

section.review-card-panel section.review-editor button#AIGenButton.mini {
	gap: 0px;
    background: #22aa90;
	right: 15px;
	top: 2px;
	
	span {
		width: 0px;
		opacity: 0.25;
	}
	
	&:after {
		transition-delay: 0.15s;
		opacity: 0;
		width: 200px;
	}
}

section.review-card-panel section.review-editor button#AIGenButton.end.workingOnIt {
	background: transparent;
	padding: 5px 20px;
	top: -50px;
	
	span {
		opacity: 1;
		width: auto;
	}
	
	&:before {
		width: 0px;
		height: 30px;
		opacity: 0
	}
	
	&:after {
		animation: conicAiGen 16s infinite linear;
		opacity: 0.5;
	}
}
section.review-card-panel section.review-editor button#AIGenButton.end.somethingIsWrong {
	background: transparent;
	span {
		opacity: 1;
		width: auto;
	}
	
	&:before {
		width: 0px;
		height: 30px;
		opacity: 0
	}
	
	&:after {
		animation: conicAiGen 16s infinite linear;
		opacity: 0.75;
		background: repeating-conic-gradient(black 0deg 25%, red 0deg 50%);
	}
}


section.review-card-panel section.review-editor button#AIGenButton.end {
    transition: all 0s, top .3s, padding .3s;
	
	&:after {
		animation: none;
	}
}

section.review-card-panel section.review-editor button#AIGenButton.animEnd {
	&:after {
		animation: none;
	}
}

section.review-card-panel section.review-editor .review-send-button {
    transition: all .35s; top: 0px
}

section.review-card-panel section.review-editor.moveSendButton .review-send-button {
    top: 25px;
}

img[workoptional]  {
	cursor: pointer;
    align-items: end;
    align-self: center;
    margin-left: auto;
    margin-right: 10px;
    opacity: 0.8;
}

.dropdown-list,
div.CustomHWDiv .dropdown-list {
    position: absolute;
    flex-direction: column;
    padding: 5px;
    height: fit-content;
    gap: 5px;
    z-index: 100;
    backdrop-filter: blur(12px);
    border-radius: 12px;
}

.dropdown-list.down { top: 100%; }
.dropdown-list.up { bottom: 100%; }
div.CustomHWDiv div.content div.hwBlock div.dropdown-list.up div[data-type="checkbox"] span {padding: 0px; margin: 0px}

.dropdown-list > div:hover { background: #71717136 }

.dropdown-list > div {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 12px;
    background: #00000090;
    color: #fff;
    border-radius: 10px;
	cursor: pointer;
}

.dropdown-list > div input[type="checkbox"] {
    margin: 0;
    cursor: pointer;
    accent-color: #22aa90;
}


@container CustomHWDiv (max-width: 470px) {
	div.CustomHWDiv div.content div.hwBlock[currentlyshown="None"] div.info div.HwActions {gap: 16px;}
	div.CustomHWDiv div.content div.hwBlock[currentlyshown="None"] div.info div.HwActions > div {
		flex-direction: column;
		gap: 4px;
		align-items: flex-start;
	}
}

@container CustomHWDiv (max-width: 650px) {
	div.CustomHWDiv div.content div.hwBlock[currentlyshown="One"] div.info div.HwActions {gap: 16px;}
	div.CustomHWDiv div.content div.hwBlock[currentlyshown="One"] div.info div.HwActions > div {
		flex-direction: column;
		gap: 4px;
		align-items: flex-start;
	}
}

@container CustomHWDiv (max-width: 860px) {
	div.CustomHWDiv div.content div.hwBlock[currentlyshown="Two"] div.info div.HwActions {gap: 16px;}
	div.CustomHWDiv div.content div.hwBlock[currentlyshown="Two"] div.info div.HwActions > div {
		flex-direction: column;
		gap: 4px;
		align-items: flex-start;
	}
}

.dossier__teacher.teacher.header {position: relative;} 
.dossier__teacher.teacher.header button.dossierSetCustomAvatar {
    position: absolute;
    padding: 8px 12px;
	bottom: 32px;
	right: 32px;
}

div.DossierUploader {
    position: absolute;
    background: darkgray;
    padding: 16px;
    display: flex;
    flex-direction: column;
    border-radius: 20px;
}

div.DossierUploader h3 {
	font-size: 270%;
	margin-bottom: 32px;
}

div.DossierUploader div.DSSR {
    display: flex;
    flex-direction: column;
}

div.DossierUploader div[content] {
    display: flex;
    flex-direction: column;
	gap: 4px
}

div.DossierUploader div[content] span[confirm] {
    font-weight: 700
}
div.DossierUploader div[content] span[confirm] > span {
    font-weight: 400
}

div.DossierUploader span[warning] {
	display: block;
    margin: 20px 0px;
    padding: 8px;
    background: #b77b0d;
    border-radius: 10px;
}


div.DossierUploader div.LoadingScreen m3loader {
    margin-bottom: 30px;
    left: 50%;
    transform: translateX(-50%);
}

div.DossierUploader div[content] span[confirm_avtr] {display: flex; align-items: center; gap: 6px;}

div.DossierUploader div[content] span[confirm] img[dssr_avtr] {
    max-width: 35px;
}
div.DossierUploader div.confirmation {
    display: flex;
	width: 100%;
	gap: 5px;
}
div.DossierUploader div.confirmation > button {
	width: 100%;
    padding: 10px 12px;
	border-radius: 7px;
	border: none;
}
div.DossierUploader div.confirmation > button[ok] {
	background: #00ff0085;
}
div.DossierUploader button[deny], div.DossierUploader button[cancel] {
	background: #ff000087;
	border-radius: 7px;
	border: none;
	padding: 6px 12px;
}

div.DossierUploader .SetAvatar span[warning] {display: block; margin-bottom: 5px; margin-top: 20px;}
div.DossierUploader .SetAvatar div[setcontent] {
    display: flex;
	gap: 5px;
	margin-bottom: 5px;
	
	input#avatarurl {
		border-radius: 8px;
		height: 35px;
	}
	
	img.preview {
		width: 35px;
		aspect-ratio: 1/1;
		border-radius: 10px;
		transition: all .25s;
		&:hover {
			scale: 2.5;
		}
	}
}
div.DossierUploader .SetAvatar {
	button.SetDefault {
		width: 100%;
		padding: 6px;
		border: none;
		border-radius: 8px;
	}
}

div.DossierUploader .DSSR.Hidden {
	display: none;
}

div.DossierUploader .DSSR.FinalConfirmation {
	display: none;
	
	div.PreviewBox {
		display: flex;
		justify-content: space-evenly;
		margin-bottom: 32px;
		
		img {
			width: 125px;
			aspect-ratio: 1/1;
			border-radius: 100%;
		}
		
		img[arrow] {
			rotate: 180deg;
		}
	}
}

div.DossierUploader .DSSR.FinalConfirmation.shown {
	display: flex;
}
div.DossierUploader div.FinalScreen {
	display: flex;
	flex-direction: column;
	gap: 10px;
}

.internal-wrap-global button.md-button.customFastEnterButton.btn {
	margin-left: 10px;
}


div.CustomHWDiv.RapidShown {
	min-height: min(560px, 85vh);
	div.topLine, div.content, div.moreActions { opacity: 0.4; pointer-events: none; }
}


div.CustomHWDiv.RapidShown div.hwPreview * {opacity: 0} 

div.CustomHWDiv.RapidShown div.topLine img { opacity: 0; }

div.CustomHWDiv:not(.RapidShown) div.RapidWindow {
	display: none;
}

div.backgroundOverlay {
    position: fixed;
    top: 0px;
    left: 0px;
    width: 100%;
    height: 100%;
    background: #0000009c;
    z-index: 110;
}

div.CustomHWDiv.NoBackButton img#back {
	display: none !important;
}

div.FAQ div.Question {
    margin: 16px 0px;
    display: flex;
    flex-direction: column;
    gap: 4px;
}

div.FAQ div.Question h5 {
    font-style: italic;
    text-shadow: 0 0 3px white;
}

div.FAQ div.Question span {
	opacity: 0.86;
}

div.CustomHWDiv div.RapidWindow {
    position: absolute;
    top: 0px;
    left: 0px;
    transition: all .25s;
    width: 100%;
    height: 100%;
    z-index: 100;
    padding: 14px 16px;
    box-sizing: border-box;
    display: flex;
    color: white;
    flex-direction: column;
    backdrop-filter: brightness(0.9) blur(15px);
    overflow: hidden;
}

div.CustomHWDiv div.RapidWindow div.title {
    display: flex;
    justify-content: space-between;
    align-items: center;
	margin-bottom: 6px;
	
	
	h3 {
		font-size: 145%;
		margin: 0;
		font-weight: 600;
	}
}

div.CustomHWDiv div.RapidWindow #rapidCloseWin {
    width: 26px;
    height: 26px;
    padding: 3px;
    border-radius: 5px;
    cursor: pointer;
    filter: invert(1);
    transition: background .2s;
}

div.CustomHWDiv div.RapidWindow #rapidCloseWin:hover {
    background: #80808040;
}

div.CustomHWDiv div.RapidWindow span.RapidDescription {
    font-size: 92%;
    opacity: 0.78;
}

div.CustomHWDiv div.RapidWindow span[type=divider] {
    display: block;
    width: 100%;
    height: 1px;
    background: #808080ad;
	margin: 10px 0px;
}

div.CustomHWDiv div.RapidWindow div.RapidColumns {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
    flex: 1;
    min-height: 0;
    margin: 4px 0 10px 0;
}

div.CustomHWDiv div.RapidWindow div.RapidColumn {
    display: flex;
    flex-direction: column;
    min-height: 0;
    border: 1px solid rgba(0, 0, 0, 0.1);
    border-radius: 16px;
    padding: 10px;
    gap: 8px;
}

div.CustomHWDiv div.RapidWindow div.RapidColumnHeader {
    display: flex;
    align-items: center;
    gap: 8px;
}

div.CustomHWDiv div.RapidWindow span.RapidStepNum {
    width: 22px;
    height: 22px;
    border-radius: 7px;
    background: #22aa90;
    color: #fff;
    font-size: 12px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}

div.CustomHWDiv div.RapidWindow h4.RapidColumnTitle {
    margin: 0;
    font-size: 105%;
    font-weight: 600;
    flex: 1;
    min-width: 0;
}

div.CustomHWDiv div.RapidWindow span.RapidLimitBadge {
    font-size: 11px;
    font-weight: 600;
    padding: 2px 7px;
    border-radius: 999px;
    background: rgba(34, 170, 144, 0.14);
    color: #17856f;
    flex-shrink: 0;
}

div.CustomHWDiv div.RapidWindow span.RapidColumnContext {
    font-size: 85%;
    opacity: 0.72;
}

div.CustomHWDiv div.RapidWindow div.RapidColumnBody {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding-right: 2px;
}

div.CustomHWDiv div.RapidWindow div.RapidEmptyState {
    margin: auto 0;
    padding: 14px 10px;
    text-align: center;
    font-size: 88%;
    line-height: 1.4;
    opacity: 0.65;
    border: 1px dashed rgba(128, 128, 128, 0.35);
    border-radius: 10px;
}

div.CustomHWDiv div.RapidWindow div.RapidRuleCard {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 10px 10px;
    border-radius: 10px;
    background: #ffffff;
    border: 1px solid rgba(0, 0, 0, 0.1);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
    transition: border-color .15s, box-shadow .15s;
}

div.CustomHWDiv div.RapidWindow div.RapidRuleMainRow {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 8px;
    width: 100%;
}

div.CustomHWDiv div.RapidWindow div.RapidRuleCard.is-invalid {
    border-color: #d94848;
    box-shadow: 0 0 0 1px rgba(217, 72, 72, 0.15);
}

div.CustomHWDiv div.RapidWindow div.RapidRuleBody {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 5px;
    font-size: 92%;
    line-height: 1.45;
    flex: 1;
    min-width: 0;
}

div.CustomHWDiv div.RapidWindow span.RapidRuleText {
    word-break: break-word;
}

div.CustomHWDiv div.RapidWindow .RapidParamInput,
div.CustomHWDiv div.RapidWindow .RapidParamSelect {
    height: 28px;
    padding: 2px 7px;
    border-radius: 6px;
    border: 1px solid rgba(0, 0, 0, 0.22);
    background: #f8fafb;
    color: #1f2328;
    font-size: 13px;
    outline: none;
    transition: border-color .15s, box-shadow .15s;
}

div.CustomHWDiv div.RapidWindow .RapidParamInput:focus,
div.CustomHWDiv div.RapidWindow .RapidParamSelect:focus {
    border-color: #22aa90;
    box-shadow: 0 0 0 2px rgba(34, 170, 144, 0.18);
}

div.CustomHWDiv div.RapidWindow .RapidParamNumber {
    width: 68px;
    text-align: center;
}

div.CustomHWDiv div.RapidWindow .RapidParamText {
    width: 140px;
    max-width: 100%;
}

div.CustomHWDiv div.RapidWindow .RapidParamSelect {
    min-width: 64px;
    cursor: pointer;
}

div.CustomHWDiv div.RapidWindow div.RapidDateListField {
    flex: 1 0 100%;
    width: 100%;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 6px;
    border-radius: 8px;
    border: 1px solid rgba(0, 0, 0, 0.16);
    background: #f8fafb;
    margin-top: 2px;
    cursor: text;
    transition: border-color .15s, box-shadow .15s;
}

div.CustomHWDiv div.RapidWindow div.RapidDateListField:focus-within {
    border-color: #22aa90;
    box-shadow: 0 0 0 2px rgba(34, 170, 144, 0.18);
}

div.CustomHWDiv div.RapidWindow div.RapidDateChips {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
}

div.CustomHWDiv div.RapidWindow div.RapidDateChips:empty {
    display: none;
}

div.CustomHWDiv div.RapidWindow span.RapidDateChip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 6px 2px 8px;
    border-radius: 6px;
    background: rgba(34, 170, 144, 0.13);
    border: 1px solid rgba(34, 170, 144, 0.3);
    color: #147a66;
    font-size: 12px;
    font-weight: 500;
    line-height: 1.3;
    max-width: 100%;
    box-sizing: border-box;
}

div.CustomHWDiv div.RapidWindow span.RapidDateChipText {
    word-break: break-word;
}

div.CustomHWDiv div.RapidWindow button.RapidDateChipRemove {
    width: 16px;
    height: 16px;
    padding: 0;
    border: none;
    border-radius: 4px;
    background: transparent;
    color: inherit;
    opacity: 0.75;
    font-size: 14px;
    line-height: 1;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: background .15s, opacity .15s, color .15s;
}

div.CustomHWDiv div.RapidWindow button.RapidDateChipRemove:hover {
    opacity: 1;
    background: rgba(217, 72, 72, 0.16);
    color: #c93434;
}

div.CustomHWDiv div.RapidWindow div.RapidDateInputRow {
    display: flex;
    align-items: center;
    gap: 5px;
    width: 100%;
}

div.CustomHWDiv div.RapidWindow input.RapidDateListInput {
    flex: 1;
    min-width: 0;
    height: 24px;
    padding: 0 4px;
    border: none;
    background: transparent;
    color: #1f2328;
    font-size: 12.5px;
    outline: none;
}

div.CustomHWDiv div.RapidWindow button.RapidDateAddBtn {
    width: 24px;
    height: 24px;
    padding: 0;
    border-radius: 6px;
    border: 1px solid rgba(34, 170, 144, 0.45);
    background: rgba(34, 170, 144, 0.12);
    color: #147a66;
    font-size: 15px;
    font-weight: 700;
    line-height: 1;
    cursor: pointer;
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: background .15s, border-color .15s;
}

div.CustomHWDiv div.RapidWindow button.RapidDateAddBtn:hover {
    background: rgba(34, 170, 144, 0.24);
    border-color: #22aa90;
}

div.CustomHWDiv div.RapidWindow button.RapidNegateToggle {
    height: 26px;
    padding: 0 8px;
    border-radius: 6px;
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    background: rgba(34, 170, 144, 0.12);
    border: 1px solid rgba(34, 170, 144, 0.42);
    color: #147a66;
    transition: background .15s, border-color .15s, color .15s;
}

div.CustomHWDiv div.RapidWindow button.RapidNegateToggle:hover {
    background: rgba(34, 170, 144, 0.22);
    border-color: #22aa90;
}

div.CustomHWDiv div.RapidWindow button.RapidNegateToggle.is-negated {
    background: rgba(217, 72, 72, 0.13);
    border-color: rgba(217, 72, 72, 0.45);
    color: #c93434;
}

div.CustomHWDiv div.RapidWindow button.RapidNegateToggle.is-negated:hover {
    background: rgba(217, 72, 72, 0.22);
    border-color: #d94848;
}

div.CustomHWDiv div.RapidWindow span.RapidIconMask {
    display: inline-block;
    flex-shrink: 0;
    pointer-events: none;
    background-color: currentColor;
    -webkit-mask-image: var(--rapid-icon-url);
    mask-image: var(--rapid-icon-url);
    -webkit-mask-size: contain;
    mask-size: contain;
    -webkit-mask-repeat: no-repeat;
    mask-repeat: no-repeat;
    -webkit-mask-position: center;
    mask-position: center;
}

div.CustomHWDiv div.RapidWindow button.RapidRemoveRuleBtn {
    width: 24px;
    height: 24px;
    position: absolute;
    right: 0px;
    padding: 0;
    border: none;
    border-radius: 6px;
    background: transparent;
    color: #777;
    cursor: pointer;
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: background .15s, color .15s;
}

div.CustomHWDiv div.RapidWindow button.RapidRemoveRuleBtn span.RapidRemoveRuleIcon {
    width: 18px;
    height: 18px;
}

div.CustomHWDiv div.RapidWindow button.RapidRemoveRuleBtn:hover {
    background: rgba(217, 72, 72, 0.14);
    color: #c93434;
}

div.CustomHWDiv div.RapidWindow div.RapidColumnFooter {
    padding-top: 4px;
}

div.CustomHWDiv div.RapidWindow button.RapidAddRuleBtn {
    width: 100%;
    padding: 12px 10px;
    border-radius: 8px;
    border: none;
    background: rgba(34, 170, 144, 0.08);
    color: #167c68;
    font-weight: 600;
    font-size: 90%;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    transition: background .15s, border-color .15s, opacity .15s;
}

div.CustomHWDiv div.RapidWindow button.RapidAddRuleBtn span.RapidAddRuleIcon {
    width: 18px;
    height: 18px;
    margin-left: -2px;
}

div.CustomHWDiv div.RapidWindow button.RapidAddRuleBtn:hover:not(:disabled) {
    background: rgba(34, 170, 144, 0.18);
    border-color: #22aa90;
}

div.CustomHWDiv div.RapidWindow button.RapidAddRuleBtn.is-replace {
    background: rgba(34, 170, 144, 0.14);
}

div.CustomHWDiv div.RapidWindow button.RapidAddRuleBtn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
}

div.CustomHWDiv div.RapidWindow .dropdown-list,
div.dropdown-list.RapidDropdownList {
    z-index: 1100;
    max-width: 340px;
    max-height: 240px;
    overflow-y: auto;
}

div.CustomHWDiv div.RapidWindow .dropdown-list:empty,
div.dropdown-list.RapidDropdownList:empty {
    display: none !important;
}

div.CustomHWDiv div.RapidWindow .dropdown-list > div,
div.dropdown-list.RapidDropdownList > div {
    white-space: normal;
    line-height: 1.3;
    font-size: 13px;
}

div.CustomHWDiv div.RapidWindow div.RapidFooter {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 12px 16px;
    border-radius: 12px;
    background: rgba(245, 247, 249, 0.96);
    border: 1px solid rgba(0, 0, 0, 0.08);
}

div.CustomHWDiv div.RapidWindow div.RapidPreviewBox {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
}

div.CustomHWDiv div.RapidWindow div.RapidPreviewHeader {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    font-size: 12px;
    line-height: 1.3;
}

div.CustomHWDiv div.RapidWindow span.RapidMetaSep {
    opacity: 0.4;
    user-select: none;
}

div.CustomHWDiv div.RapidWindow span.RapidValidationBadge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 600;
    padding: 0;
    background: transparent;
}

div.CustomHWDiv div.RapidWindow span.RapidValidationBadge::before {
    content: "";
    width: 7px;
    height: 7px;
    border-radius: 50%;
    flex-shrink: 0;
}

div.CustomHWDiv div.RapidWindow span.RapidValidationBadge.is-valid {
    color: #147a66;
}

div.CustomHWDiv div.RapidWindow span.RapidValidationBadge.is-valid::before {
    background: #22aa90;
}

div.CustomHWDiv div.RapidWindow span.RapidValidationBadge.is-incomplete {
    color: #57606a;
}

div.CustomHWDiv div.RapidWindow span.RapidValidationBadge.is-incomplete::before {
    background: #8b949e;
}

div.CustomHWDiv div.RapidWindow span.RapidValidationBadge.is-error {
    color: #c93434;
}

div.CustomHWDiv div.RapidWindow span.RapidValidationBadge.is-error::before {
    background: #d94848;
}

div.CustomHWDiv div.RapidWindow span.RapidMatchCountBadge {
    font-size: 12px;
    font-weight: 500;
    padding: 0;
    background: transparent;
    font-variant-numeric: tabular-nums;
}

div.CustomHWDiv div.RapidWindow span.RapidMatchCountBadge.is-matched {
    color: #4b5563;
}

div.CustomHWDiv div.RapidWindow span.RapidMatchCountBadge.is-zero {
    color: #9a6700;
}

div.CustomHWDiv div.RapidWindow span.RapidMatchCountBadge.is-pending {
    color: #6e7781;
}

div.CustomHWDiv div.RapidWindow div.RapidPreviewContent {
    display: flex;
    flex-direction: column;
    gap: 4px;
    height: auto;
    padding-right: 2px;
}

div.CustomHWDiv div.RapidWindow div.RapidPreviewChips {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    line-height: 1.4;
}

div.CustomHWDiv div.RapidWindow span.RapidPreviewJoiner {
    opacity: 0.62;
    font-size: 12.5px;
}

div.CustomHWDiv div.RapidWindow span.RapidPreviewChip {
    padding: 2px 8px;
    border-radius: 6px;
    font-weight: 500;
    line-height: 1.35;
    border: 1px solid transparent;
}

div.CustomHWDiv div.RapidWindow span.RapidPreviewChip.is-selection,
div.CustomHWDiv div.RapidWindow span.RapidPreviewChip.is-condition {
    background: rgba(0, 0, 0, 0.045);
    border-color: rgba(0, 0, 0, 0.08);
    color: #1f2328;
}

div.CustomHWDiv div.RapidWindow span.RapidPreviewChip.is-condition.is-negated {
    background: rgba(217, 72, 72, 0.1);
    border-color: rgba(217, 72, 72, 0.25);
    color: #b92b2b;
}

div.CustomHWDiv div.RapidWindow span.RapidPreviewChip.is-mark {
    background: rgba(34, 170, 144, 0.14);
    border-color: rgba(34, 170, 144, 0.28);
    color: #147a66;
    font-weight: 600;
}

div.CustomHWDiv div.RapidWindow span.RapidPreviewChip.is-placeholder {
    background: transparent;
    border: 1px dashed rgba(128, 128, 128, 0.35);
    color: #6e7781;
    font-style: normal;
}

div.CustomHWDiv div.RapidWindow div.RapidPreviewErrors {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    font-size: 12px;
    color: #c93434;
}

div.CustomHWDiv div.RapidWindow div.RapidFooterActions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
    padding-left: 16px;
    border-left: 1px solid rgba(0, 0, 0, 0.08);
}

div.CustomHWDiv div.RapidWindow button.RapidResetBtn {
    height: 36px;
    padding: 0 12px;
    border-radius: 8px;
    border: 1px solid transparent;
    background: transparent;
    color: #57606a;
    font-weight: 500;
    font-size: 13px;
    cursor: pointer;
    transition: background .15s, color .15s, opacity .15s;
}

div.CustomHWDiv div.RapidWindow button.RapidResetBtn:hover:not(:disabled) {
    background: rgba(0, 0, 0, 0.055);
    color: #1f2328;
}

div.CustomHWDiv div.RapidWindow button.RapidResetBtn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
}

div.CustomHWDiv div.RapidWindow button.RapidSubmitBtn {
    height: 36px;
    padding: 0 16px;
    border-radius: 8px;
    border: none;
    background: #22aa90;
    color: #ffffff;
    font-weight: 600;
    font-size: 13px;
    cursor: pointer;
    transition: background .15s, opacity .15s, transform .1s;
}

div.CustomHWDiv div.RapidWindow button.RapidSubmitBtn:hover:not(:disabled) {
    background: #1c927b;
}

div.CustomHWDiv div.RapidWindow button.RapidSubmitBtn:active:not(:disabled) {
    transform: scale(0.98);
}

div.CustomHWDiv div.RapidWindow button.RapidSubmitBtn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
}

div.CustomHWDiv div.RapidProgressOverlay {
    position: absolute;
    inset: 0;
    z-index: 150;
    background: rgba(0, 0, 0, 0.45);
    backdrop-filter: blur(6px);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    box-sizing: border-box;
}

div.CustomHWDiv div.RapidProgressModal {
    width: min(620px, 100%);
    max-height: 100%;
    overflow: auto;
    background: #ffffff;
    color: #1f2328;
    border-radius: 14px;
    border: 1px solid rgba(0, 0, 0, 0.12);
    box-shadow: 0 18px 48px rgba(0, 0, 0, 0.28);
    padding: 18px 20px;
    display: flex;
    flex-direction: column;
    gap: 14px;
    box-sizing: border-box;
}

div.CustomHWDiv div.RapidProgressModal div.RapidProgressHeader {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
}

div.CustomHWDiv div.RapidProgressModal h4.RapidProgressTitle {
    margin: 0;
    padding: 0;
    font-size: 120%;
    font-weight: 700;
    color: inherit;
}

div.CustomHWDiv div.RapidProgressModal span.RapidProgressStatePill {
    padding: 3px 10px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 600;
    flex-shrink: 0;
}

div.CustomHWDiv div.RapidProgressModal span.RapidProgressStatePill.is-ready,
div.CustomHWDiv div.RapidProgressModal span.RapidProgressStatePill.is-running {
    background: rgba(34, 170, 144, 0.16);
    color: #147a66;
}

div.CustomHWDiv div.RapidProgressModal span.RapidProgressStatePill.is-paused {
    background: rgba(210, 153, 34, 0.18);
    color: #9a6700;
}

div.CustomHWDiv div.RapidProgressModal span.RapidProgressStatePill.is-done {
    background: rgba(34, 170, 144, 0.2);
    color: #147a66;
}

div.CustomHWDiv div.RapidProgressModal span.RapidProgressStatePill.is-cancelled {
    background: rgba(217, 72, 72, 0.16);
    color: #c93434;
}

div.CustomHWDiv div.RapidProgressModal div.RapidProgressSection {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin: 16px 0px;
}

div.CustomHWDiv div.RapidProgressModal div.RapidProgressMetaRow {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: 90%;
}

div.CustomHWDiv div.RapidProgressModal span.RapidProgressCounter {
    font-weight: 600;
}

div.CustomHWDiv div.RapidProgressModal span.RapidProgressPercent {
    font-weight: 700;
    opacity: 0.78;
}

div.CustomHWDiv div.RapidProgressModal div.RapidProgressTrack {
    width: 100%;
    height: 10px;
    border-radius: 999px;
    background: rgba(0, 0, 0, 0.08);
    overflow: hidden;
}

div.CustomHWDiv div.RapidProgressModal div.RapidProgressFill {
    width: 0%;
    height: 100%;
    border-radius: 999px;
    background: #22aa90;
    transition: width .2s ease-out;
}

div.CustomHWDiv div.RapidProgressModal div.RapidProgressStats {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}

div.CustomHWDiv div.RapidProgressModal span.RapidStatPill {
    font-size: 12px;
    font-weight: 600;
    padding: 4px 9px;
    border-radius: 999px;
}

div.CustomHWDiv div.RapidProgressModal span.RapidStatPill.is-sent {
    background: rgba(34, 170, 144, 0.14);
    color: #147a66;
}

div.CustomHWDiv div.RapidProgressModal span.RapidStatPill.is-skipped {
    background: rgba(210, 153, 34, 0.16);
    color: #9a6700;
}

div.CustomHWDiv div.RapidProgressModal span.RapidStatPill.is-error {
    background: rgba(217, 72, 72, 0.15);
    color: #c93434;
}

div.CustomHWDiv div.RapidProgressModal div.RapidProgressWorkCard {
    position: relative;
    overflow: hidden;
    border-radius: 12px;
    border: 1px solid rgba(0, 0, 0, 0.1);
    border-left: 4px solid rgba(128, 128, 128, 0.4);
    background: #f8fafb;
    padding: 14px 16px 18px 16px;
    min-height: 310px;
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    transition: border-color .2s;
}

div.CustomHWDiv div.RapidProgressModal div.RapidProgressWorkCard.is-ready,
div.CustomHWDiv div.RapidProgressModal div.RapidProgressWorkCard.is-matched {
    border-left-color: #22aa90;
}

div.CustomHWDiv div.RapidProgressModal div.RapidProgressWorkCard.is-skipped {
    border-left-color: #d29922;
}

div.CustomHWDiv div.RapidProgressModal div.RapidProgressWorkCard.is-error {
    border-left-color: #d94848;
}

div.CustomHWDiv div.RapidProgressModal div.RapidProgressWorkCard.is-done {
    border-left-color: #22aa90;
}

div.CustomHWDiv div.RapidProgressModal div.RapidProgressWorkCard.is-cancelled {
    border-left-color: #d94848;
}

div.CustomHWDiv div.RapidProgressModal div.RapidWorkBody {
    display: flex;
    flex-direction: column;
    gap: 6px;
    flex: 1;
}

div.CustomHWDiv div.RapidProgressModal div.RapidWorkBadgesRow {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    margin-bottom: 2px;
}

div.CustomHWDiv div.RapidProgressModal span.RapidWorkStatusBadge {
    font-size: 11.5px;
    font-weight: 700;
    padding: 2px 8px;
    border-radius: 6px;
}

div.CustomHWDiv div.RapidProgressModal span.RapidWorkStatusBadge.is-ready,
div.CustomHWDiv div.RapidProgressModal span.RapidWorkStatusBadge.is-matched {
    background: rgba(34, 170, 144, 0.16);
    color: #147a66;
}

div.CustomHWDiv div.RapidProgressModal span.RapidWorkStatusBadge.is-skipped {
    background: rgba(210, 153, 34, 0.18);
    color: #9a6700;
}

div.CustomHWDiv div.RapidProgressModal span.RapidWorkStatusBadge.is-error {
    background: rgba(217, 72, 72, 0.16);
    color: #c93434;
}

div.CustomHWDiv div.RapidProgressModal span.RapidWorkTrustedBadge {
    font-size: 11.5px;
    font-weight: 600;
    padding: 2px 8px;
    border-radius: 6px;
    background: rgba(115, 191, 106, 0.22);
    color: #2d7a2d;
}

div.CustomHWDiv div.RapidProgressModal button.RapidWorkSkipBtn {
    margin-left: auto;
    padding: 4px 11px;
    border-radius: 7px;
    border: 1px solid rgba(210, 153, 34, 0.35);
    background: rgba(210, 153, 34, 0.14);
    color: #9a6700;
    font-size: 12px;
    font-weight: 600;
    line-height: 1.3;
    cursor: pointer;
    flex-shrink: 0;
    transition: background .15s, border-color .15s, opacity .15s, transform .1s;
}

div.CustomHWDiv div.RapidProgressModal button.RapidWorkSkipBtn:hover:not(:disabled) {
    background: rgba(210, 153, 34, 0.24);
    border-color: rgba(210, 153, 34, 0.55);
}

div.CustomHWDiv div.RapidProgressModal button.RapidWorkSkipBtn:active:not(:disabled) {
    transform: scale(0.97);
}

div.CustomHWDiv div.RapidProgressModal button.RapidWorkSkipBtn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
}

div.CustomHWDiv div.RapidProgressModal div.RapidWorkStudent {
    font-size: 112%;
    font-weight: 700;
    word-break: break-word;
}

div.CustomHWDiv div.RapidProgressModal div.RapidWorkFieldGroup {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
}

div.CustomHWDiv div.RapidProgressModal span.RapidWorkFieldItem {
    display: inline-flex;
    align-items: center;
    padding: 3px 9px;
    border-radius: 7px;
    background: rgba(0, 0, 0, 0.065);
    border: 1px solid rgba(0, 0, 0, 0.08);
    line-height: 1.35;
    max-width: 100%;
    word-break: break-word;
    box-sizing: border-box;
}

div.CustomHWDiv div.RapidProgressModal div.RapidWorkMeta {
    font-size: 88%;
    font-weight: 500;
    color: rgba(31, 35, 40, 0.88);
}

div.CustomHWDiv div.RapidProgressModal div.RapidWorkTheme {
    font-size: 88%;
    opacity: 0.82;
    word-break: break-word;
}

div.CustomHWDiv div.RapidProgressModal div.RapidWorkDates {
    font-size: 82%;
    color: rgba(31, 35, 40, 0.72);
}

div.CustomHWDiv div.RapidProgressModal div.RapidWorkFiles {
    margin-top: 2px;
    margin-bottom: 4px;
}

div.CustomHWDiv div.RapidProgressModal button.RapidWorkFileBtn {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 6px 10px 2px 28px;
    border-radius: 7px;
    border: 1px solid rgba(0, 0, 0, 0.12);
    background: rgba(255, 255, 255, 0.9);
    color: #1f2328;
    font-size: 12px;
    font-weight: 500;
    line-height: 1.3;
    cursor: pointer;
    transition: background .15s, border-color .15s, transform .1s, opacity .15s;
}

div.CustomHWDiv div.RapidProgressModal button.RapidWorkFileBtn::before {
    content: "";
    position: absolute;
    left: 8px;
    top: 50%;
    transform: translateY(-50%);
    width: 15px;
    height: 15px;
    background: url('/img/home-work/down-arrow.png');
    background-size: contain;
    background-repeat: no-repeat;
    background-position: center;
}

div.CustomHWDiv div.RapidProgressModal button.RapidWorkFileBtn.is-teach::before {
    filter: hue-rotate(170deg);
}

div.CustomHWDiv div.RapidProgressModal button.RapidWorkFileBtn.is-stud::before {
    filter: hue-rotate(295deg);
}

div.CustomHWDiv div.RapidProgressModal button.RapidWorkFileBtn:hover:not(:disabled) {
    background: rgba(34, 170, 144, 0.1);
    border-color: rgba(34, 170, 144, 0.42);
}

div.CustomHWDiv div.RapidProgressModal button.RapidWorkFileBtn:active:not(:disabled) {
    transform: scale(0.97);
}

div.CustomHWDiv div.RapidProgressModal button.RapidWorkFileBtn:disabled {
    opacity: 0.48;
    cursor: not-allowed;
    filter: grayscale(1);
}

div.CustomHWDiv div.RapidProgressModal div.RapidWorkMarkCallout {
    margin-top: auto;
    padding: 10px;
    border-radius: 18px;
    background: rgba(34, 170, 144, 0.12);
    border: none;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
}

div.CustomHWDiv div.RapidProgressModal div.RapidWorkMarkLabelWrap {
    display: flex;
    flex-direction: column;
    gap: 2px;
}

div.CustomHWDiv div.RapidProgressModal span.RapidWorkMarkLabel {
    font-size: 92%;
    font-weight: 700;
    color: #147a66;
}

div.CustomHWDiv div.RapidProgressModal span.RapidWorkMarkNote {
    font-size: 80%;
    opacity: 0.8;
}

div.CustomHWDiv div.RapidProgressModal button.RapidWorkMarkPill {
    min-width: 48px;
    height: 40px;
    padding: 0 11px;
    border-radius: 10px;
    border: 1px solid transparent;
    background: #22aa90;
    color: #ffffff;
    font-size: 130%;
    font-weight: 700;
    margin-right: 2px;
    scale: 1.2;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    flex-shrink: 0;
    box-sizing: border-box;
    cursor: pointer;
    transition: background .15s, transform .12s, box-shadow .15s, opacity .15s;
}

div.CustomHWDiv div.RapidProgressModal button.RapidWorkMarkPill:hover:not(:disabled) {
    background: #1c927b;
    box-shadow: 0 3px 10px rgba(34, 170, 144, 0.35);
}

div.CustomHWDiv div.RapidProgressModal button.RapidWorkMarkPill:active:not(:disabled) {
    transform: scale(0.96);
}

div.CustomHWDiv div.RapidProgressModal button.RapidWorkMarkPill:disabled {
    cursor: default;
    opacity: 0.85;
}

div.CustomHWDiv div.RapidProgressModal button.RapidWorkMarkPill span.RapidWorkMarkCaret {
    width: 18px;
    height: 18px;
    margin: 0 -4px;
    display: inline-block;
    flex-shrink: 0;
    pointer-events: none;
    background-color: currentColor;
    -webkit-mask-image: var(--rapid-icon-url);
    mask-image: var(--rapid-icon-url);
    -webkit-mask-size: contain;
    mask-size: contain;
    -webkit-mask-repeat: no-repeat;
    mask-repeat: no-repeat;
    -webkit-mask-position: center;
    mask-position: center;
    opacity: 0.9;
    transition: transform .15s ease;
}

div.CustomHWDiv div.RapidProgressModal button.RapidWorkMarkPill.is-open span.RapidWorkMarkCaret {
    transform: rotate(180deg);
}

div.CustomHWDiv div.RapidProgressModal button.RapidWorkMarkPill:disabled span.RapidWorkMarkCaret {
    display: none;
}

div.CustomHWDiv div.RapidProgressModal div.dropdown-list.RapidMarkPickerList,
div.dropdown-list.RapidMarkPickerList {
    z-index: 1150;
    max-height: 220px;
    overflow-y: auto;
    padding: 4px;
    gap: 3px;
    min-width: 58px;
    background: rgba(255, 255, 255, 0.96);
    border: 1px solid rgba(0, 0, 0, 0.14);
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.22);
    border-radius: 10px;
}

div.CustomHWDiv div.RapidProgressModal div.dropdown-list.RapidMarkPickerList > div,
div.dropdown-list.RapidMarkPickerList > div {
    justify-content: center;
    padding: 6px 12px;
    border-radius: 7px;
    font-size: 13px;
    font-weight: 700;
    background: transparent;
    color: #1f2328;
    cursor: pointer;
    transition: background .12s, color .12s;
}

div.CustomHWDiv div.RapidProgressModal div.dropdown-list.RapidMarkPickerList > div:hover,
div.dropdown-list.RapidMarkPickerList > div:hover {
    background: rgba(34, 170, 144, 0.14);
    color: #147a66;
}

div.CustomHWDiv div.RapidProgressModal div.dropdown-list.RapidMarkPickerList > div.is-selected,
div.dropdown-list.RapidMarkPickerList > div.is-selected {
    background: #22aa90;
    color: #ffffff;
}

div.CustomHWDiv div.RapidProgressModal div.RapidWorkReasonBox {
    margin-top: auto;
    padding: 10px 12px;
    border-radius: 10px;
    background: rgba(210, 153, 34, 0.12);
    border: 1px solid rgba(210, 153, 34, 0.32);
    display: flex;
    flex-direction: column;
    gap: 4px;
}

div.CustomHWDiv div.RapidProgressModal div.RapidWorkReasonTitle {
    font-size: 88%;
    font-weight: 700;
    color: #9a6700;
}

div.CustomHWDiv div.RapidProgressModal ul.RapidWorkReasonList {
    margin: 0;
    padding-left: 18px;
    font-size: 86%;
    line-height: 1.4;
    word-break: break-word;
}

div.CustomHWDiv div.RapidProgressModal div.RapidWorkErrorBox {
    margin-top: auto;
    padding: 10px 12px;
    border-radius: 10px;
    background: rgba(217, 72, 72, 0.12);
    border: 1px solid rgba(217, 72, 72, 0.35);
    display: flex;
    flex-direction: column;
    gap: 4px;
}

div.CustomHWDiv div.RapidProgressModal div.RapidWorkErrorTitle {
    font-size: 88%;
    font-weight: 700;
    color: #c93434;
}

div.CustomHWDiv div.RapidProgressModal div.RapidWorkErrorText {
    font-size: 86%;
    word-break: break-word;
}

div.CustomHWDiv div.RapidProgressModal div.RapidReadyBox {
    margin: auto 0;
    display: flex;
    flex-direction: column;
    gap: 10px;
}

div.CustomHWDiv div.RapidProgressModal div.RapidReadyTitle {
    font-size: 108%;
    font-weight: 700;
}

div.CustomHWDiv div.RapidProgressModal div.RapidReadyStats {
    font-size: 90%;
    color: rgba(31, 35, 40, 0.86);
}

div.CustomHWDiv div.RapidProgressModal div.RapidReadyHint {
    font-size: 86%;
    opacity: 0.72;
}

div.CustomHWDiv div.RapidProgressModal div.RapidSummaryBox {
    margin: auto 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
}

div.CustomHWDiv div.RapidProgressModal div.RapidSummaryTitle {
    font-size: 108%;
    font-weight: 700;
}

div.CustomHWDiv div.RapidProgressModal div.RapidSummaryStatsText {
    font-size: 90%;
    color: rgba(31, 35, 40, 0.84);
}

div.CustomHWDiv div.RapidProgressModal div.RapidSummaryErrors {
    max-height: 140px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-top: 4px;
}

div.CustomHWDiv div.RapidProgressModal div.RapidSummaryErrorRow {
    padding: 6px 10px;
    border-radius: 8px;
    background: rgba(217, 72, 72, 0.1);
    border: 1px solid rgba(217, 72, 72, 0.25);
    display: flex;
    flex-direction: column;
    gap: 2px;
    font-size: 84%;
}

div.CustomHWDiv div.RapidProgressModal span.RapidSummaryErrorStudent {
    font-weight: 700;
}

div.CustomHWDiv div.RapidProgressModal span.RapidSummaryErrorMsg {
    color: #c93434;
    word-break: break-word;
}

div.CustomHWDiv div.RapidProgressModal div.RapidStepTimerTrack {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 4px;
    background: rgba(0, 0, 0, 0.08);
}

div.CustomHWDiv div.RapidProgressModal div.RapidStepTimerFill {
    width: 0%;
    height: 100%;
    background: #22aa90;
    transition: width .1s linear;
}

div.CustomHWDiv div.RapidProgressModal div.RapidProgressWorkCard.is-skipped div.RapidStepTimerFill {
    background: #d29922;
}

div.CustomHWDiv div.RapidProgressModal div.RapidProgressWorkCard.is-error div.RapidStepTimerFill {
    background: #d94848;
}

div.CustomHWDiv div.RapidProgressModal div.RapidProgressControls {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

div.CustomHWDiv div.RapidProgressModal div.RapidTimingControls {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 10px 14px;
}

div.CustomHWDiv div.RapidProgressModal div.RapidTimeScaleControl {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
}

div.CustomHWDiv div.RapidProgressModal span.RapidTimeScaleLabel {
    font-size: 86%;
    font-weight: 600;
    opacity: 0.78;
    white-space: nowrap;
}

div.CustomHWDiv div.RapidProgressModal div.RapidTimeScaleGroup {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    padding: 3px;
    border-radius: 9px;
    background: rgba(0, 0, 0, 0.06);
    border: 1px solid rgba(0, 0, 0, 0.08);
    transition: opacity .15s;
}

div.CustomHWDiv div.RapidProgressModal div.RapidTimeScaleGroup.is-bypassed {
    opacity: 0.48;
}

div.CustomHWDiv div.RapidProgressModal button.RapidTimeScaleBtn {
    height: 26px;
    min-width: 36px;
    padding: 0 7px;
    border-radius: 6px;
    border: none;
    background: transparent;
    color: #3b434b;
    font-size: 12px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    cursor: pointer;
    transition: background .15s, color .15s, opacity .15s;
}

div.CustomHWDiv div.RapidProgressModal button.RapidTimeScaleBtn:hover:not(:disabled):not(.is-active) {
    background: rgba(0, 0, 0, 0.08);
    color: #1f2328;
}

div.CustomHWDiv div.RapidProgressModal button.RapidTimeScaleBtn.is-active {
    background: #22aa90;
    color: #ffffff;
}

div.CustomHWDiv div.RapidProgressModal button.RapidTimeScaleBtn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
}

div.CustomHWDiv div.RapidProgressModal label.RapidSkipToggle {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    cursor: pointer;
    user-select: none;
    margin: 0;
    font-size: 90%;
    font-weight: 500;
    color: inherit;
}

div.CustomHWDiv div.RapidProgressModal input.RapidSkipCheckbox {
    position: absolute;
    opacity: 0;
    width: 0;
    height: 0;
    pointer-events: none;
}

div.CustomHWDiv div.RapidProgressModal span.RapidSkipSlider {
    position: relative;
    display: inline-block;
    width: 38px;
    height: 22px;
    border-radius: 999px;
    background: rgba(0, 0, 0, 0.2);
    transition: background .18s ease;
    flex-shrink: 0;
}

div.CustomHWDiv div.RapidProgressModal span.RapidSkipSlider::before {
    content: "";
    position: absolute;
    top: 3px;
    left: 3px;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: #ffffff;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
    transition: transform .18s ease;
}

div.CustomHWDiv div.RapidProgressModal input.RapidSkipCheckbox:checked + span.RapidSkipSlider {
    background: #22aa90;
}

div.CustomHWDiv div.RapidProgressModal input.RapidSkipCheckbox:checked + span.RapidSkipSlider::before {
    transform: translateX(16px);
}

div.CustomHWDiv div.RapidProgressModal input.RapidSkipCheckbox:focus-visible + span.RapidSkipSlider {
    box-shadow: 0 0 0 2px rgba(34, 170, 144, 0.35);
}

div.CustomHWDiv div.RapidProgressModal div.RapidProgressButtons {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
}

div.CustomHWDiv div.RapidProgressModal button.RapidCtrlBtn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 8px 14px;
    border-radius: 8px;
    font-size: 90%;
    font-weight: 600;
    cursor: pointer;
    transition: background .15s, opacity .15s;
}

div.CustomHWDiv div.RapidProgressModal button.RapidCtrlBtn img {
    width: 18px;
    height: 18px;
    flex-shrink: 0;
    pointer-events: none;
}

div.CustomHWDiv div.RapidProgressModal button.RapidCtrlBtn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
}

@keyframes rapidStartPulse {
    0% {
        box-shadow: 0 0 0 0 rgba(34, 170, 144, 0.55);
        transform: scale(1);
    }
    50% {
        box-shadow: 0 0 0 9px rgba(34, 170, 144, 0);
        transform: scale(1.035);
    }
    100% {
        box-shadow: 0 0 0 0 rgba(34, 170, 144, 0);
        transform: scale(1);
    }
}

div.CustomHWDiv div.RapidProgressModal button.RapidCtrlBtn.is-start {
    background: #22aa90;
    color: #ffffff;
    border: none;
}

div.CustomHWDiv div.RapidProgressModal button.RapidCtrlBtn.is-start:hover:not(:disabled) {
    background: #1c927b;
}

div.CustomHWDiv div.RapidProgressModal button.RapidCtrlBtn.is-start img {
    filter: none !important;
}

div.CustomHWDiv div.RapidProgressModal button.RapidCtrlBtn.is-start.is-pulsing:not(:disabled) {
    animation: rapidStartPulse 1.6s ease-in-out infinite;
}

div.CustomHWDiv div.RapidProgressModal button.RapidCtrlBtn.is-start.is-pulsing:hover:not(:disabled) {
    animation-play-state: paused;
}

@media (prefers-reduced-motion: reduce) {
    div.CustomHWDiv div.RapidProgressModal button.RapidCtrlBtn.is-start.is-pulsing:not(:disabled) {
        animation: none;
    }
}

div.CustomHWDiv div.RapidProgressModal button.RapidCtrlBtn.is-pause {
    background: #f0f2f4;
    color: #222222;
    border: 1px solid rgba(0, 0, 0, 0.14);
}

div.CustomHWDiv div.RapidProgressModal button.RapidCtrlBtn.is-pause:hover:not(:disabled) {
    background: #e4e7eb;
}

div.CustomHWDiv div.RapidProgressModal button.RapidCtrlBtn.is-pause img {
    filter: invert(1);
}

div.CustomHWDiv div.RapidProgressModal button.RapidCtrlBtn.is-cancel {
    background: #d94848;
    color: #ffffff;
    border: none;
}

div.CustomHWDiv div.RapidProgressModal button.RapidCtrlBtn.is-cancel:hover:not(:disabled) {
    background: #c13b3b;
}

div.CustomHWDiv div.RapidProgressModal button.RapidCtrlBtn.is-cancel img {
    filter: none;
}

div.CustomHWDiv div.RapidProgressModal button.RapidCtrlBtn.is-close {
    background: #22aa90;
    color: #ffffff;
    border: none;
}

div.CustomHWDiv div.RapidProgressModal button.RapidCtrlBtn.is-close:hover:not(:disabled) {
    background: #1c927b;
}

div.CustomHWDiv div.RapidProgressModal button.RapidCtrlBtn.is-close img {
    filter: none;
}

div.CustomHWDiv.fullscreen div.RapidWindow {
    padding: 10px;
}

div.CustomHWDiv div.rapidControlBtns {
    display: flex;
    gap: 4px;
}

main.content .presents .table-wrapper img.TrustBadgePresent {
    position: absolute;
    height: 25px;
    bottom: 0px;
    right: 18px;
    transform: none;
    width: fit-content;
    z-index: 6;
}
main.content .presents .table-wrapper img.TrustBadgeInline {
    position: absolute;
    z-index: 3;
    height: 25px;
    aspect-ratio: 1/1;
    background: #4a9b7c;
    width: auto;
    padding: 3px;
    left: 0px;
    top: 7px;
    border-radius: 6px;
}

.presents .number__presents .dropdown-list span {
    left: 0px;
    position: relative;
    top: 0px;
    transform: none;
    font-size: 100% !important;
	color: white;
	display: inline-block !important;
}

@media (max-width: 1300px) {
	.wrapper-students table.table tr.presents_stud img.TrustBadgePresent {
		right: 0px
	}
	.wrapper-students table.table tr.presents_stud img.TrustBadgeInline {
		top: -4px
	}
}

.students.tasks div.tabs > ul {
	display: flex;
	list-style: none;
	gap: 6px;
}
.students.tasks div.tabs ul li.EnterTrustedManager {
	margin-left: auto;
	cursor: pointer;
}

div.TrustedManagerOverlay {
	position: fixed;
	inset: 0;
	z-index: 1050;
	background: rgba(0, 0, 0, 0.45);
	backdrop-filter: blur(3px);
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 16px;
	box-sizing: border-box;
}

div.TrustedManagerModal {
	width: min(540px, 92vw);
	max-height: min(720px, 84vh);
	background: #ffffff;
	color: #1f2328;
	border-radius: 20px;
	box-shadow: 0 20px 50px rgba(0, 0, 0, 0.28);
	display: flex;
	flex-direction: column;
	overflow: hidden;
	box-sizing: border-box;
}

div.TrustedManagerHeader {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 12px;
	padding: 10px 14px;
	border-bottom: 1px solid rgba(0, 0, 0, 0.08);
	flex-shrink: 0;
	
	img.TrustedManagerIcon {
		width: 32px;
	}
}

div.TrustedManagerTitleWrap {
	display: flex;
	align-items: center;
	gap: 10px;
	min-width: 0;
}

div.TrustedManagerTitleWrap h3 {
	margin: 0;
	font-size: 17px;
	font-weight: 700;
	color: inherit;
}

img.TrustedManagerIcon {
	width: 24px;
	height: 24px;
	padding: 4px;
	border-radius: 7px;
	background: #22aa90;
	box-sizing: border-box;
	flex-shrink: 0;
}

span.TrustedManagerCount {
	background: rgba(34, 170, 144, 0.14);
	color: #147a66;
	border-radius: 999px;
	padding: 2px 9px;
	font-size: 12px;
	font-weight: 700;
	line-height: 1.4;
}

button.TrustedManagerClose {
	width: 30px;
	height: 30px;
	padding: 5px;
	border-radius: 8px;
	border: none;
	background: transparent;
	cursor: pointer;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	transition: background .15s;
	flex-shrink: 0;
}

button.TrustedManagerClose:hover {
	background: rgba(0, 0, 0, 0.08);
}

button.TrustedManagerClose img {
	width: 100%;
	height: 100%;
	filter: invert(1);
	pointer-events: none;
}

div.TrustedManagerAddSection {
	padding: 10px 14px;
	border-bottom: 1px solid rgba(0, 0, 0, 0.08);
	flex-shrink: 0;
}

div.TrustedManagerModal div.faqDiv {
	padding-bottom: 10px;
	border-bottom: solid 1px rgba(255, 255, 255, 0.1);
	
	span {
		margin: 10px;
		margin-bottom: 0px;
		border-radius: 10px;
		background: #8e6b474f;
		padding: 10px;
		display: block;
	
		img {
			display: inline-block;
			top: 2px;
			position: relative;
			background: #11111180;
			padding: 1px;
			margin: 0px 14px;
			height: 10px;
			border-radius: 3px;
			scale: 2.5;
		}
	}
	
}

div.TrustedManagerLoadingBar {
	display: flex;
	align-items: center;
	gap: 10px;
	font-size: 13px;
	opacity: 0.85;
	min-height: 36px;
}

div.TrustedManagerLoadingBar m3loader {
	flex-shrink: 0;
}

div.TrustedManagerAddWrap {
	position: relative;
	width: 100%;
}

input.TrustedManagerAddInput {
	width: 100%;
	box-sizing: border-box;
	padding: 9px 12px;
	border-radius: 10px;
	border: 1px solid rgba(0, 0, 0, 0.16);
	background: #f6f8fa;
	color: #1f2328;
	font-size: 14px;
	outline: none;
	transition: border-color .15s, box-shadow .15s;
}

input.TrustedManagerAddInput:focus {
	border-color: #22aa90;
	box-shadow: 0 0 0 2px rgba(34, 170, 144, 0.2);
}

div.dropdown-list.TrustedManagerDropdownList {
	z-index: 1150;
	max-height: 260px;
	overflow-y: auto;
	padding: 5px;
	gap: 4px;
	background: rgba(255, 255, 255, 0.97);
	border: 1px solid rgba(0, 0, 0, 0.14);
	box-shadow: 0 12px 30px rgba(0, 0, 0, 0.2);
	border-radius: 12px;
	box-sizing: border-box;
}

div.dropdown-list.TrustedManagerDropdownList > div {
	padding: 8px 12px;
	border-radius: 8px;
	background: transparent;
	color: #1f2328;
	font-size: 13.5px;
	cursor: pointer;
	transition: background .12s, color .12s;
}

div.dropdown-list.TrustedManagerDropdownList > div:hover {
	background: rgba(34, 170, 144, 0.14);
	color: #147a66;
}

div.TrustedManagerBody {
	flex: 1;
	overflow-y: auto;
	padding: 10px 14px 14px;
	min-height: 160px;
}

div.TrustedManagerList {
	display: flex;
	flex-direction: column;
	gap: 8px;
}

div.TrustedManagerItem {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 12px;
	padding: 8px 10px;
	padding-right: 8px;
	border-radius: 10px;
	background: #f6f8fa;
	border: 1px solid rgba(0, 0, 0, 0.08);
}

div.TrustedManagerItemInfo {
	display: flex;
	flex-direction: column;
	gap: 2px;
	min-width: 0;
}

div.TrustedManagerItemName {
	font-size: 14px;
	font-weight: 500;
	word-break: break-word;
}

div.TrustedManagerItemSub {
	font-size: 12px;
	opacity: 0.65;
}

button.TrustedManagerRemoveBtn {
	padding: 6px 10px;
	border-radius: 4px;
	border: none;
	background: rgba(217, 72, 72, 0.08);
	color: #c93434;
	font-size: 12px;
	font-weight: 600;
	cursor: pointer;
	flex-shrink: 0;
	transition: background .15s, opacity .15s;
}

button.TrustedManagerRemoveBtn:hover:not(:disabled) {
	background: rgba(217, 72, 72, 0.18);
}

button.TrustedManagerRemoveBtn:disabled {
	opacity: 0.55;
	cursor: wait;
}

button.TrustedManagerRetryBtn {
	padding: 6px 12px;
	border-radius: 8px;
	border: none;
	background: #22aa90;
	color: #ffffff;
	font-size: 12.5px;
	font-weight: 600;
	cursor: pointer;
	transition: background .15s;
}

button.TrustedManagerRetryBtn:hover {
	background: #1c927b;
}

div.TrustedManagerEmpty {
	padding: 36px 16px;
	text-align: center;
	opacity: 0.65;
	font-size: 14px;
}



img.OT_promptEditorButton {
    position: absolute;
    right: 2px;
    top: 2px;
    z-index: 10;
    width: 22px;
    height: 22px;
    background: #156f5d;
    padding: 1px;
    object-fit: contain;
    cursor: pointer;
    border-radius: 5px;
}
 
 
div.PromptEditor {
	position: fixed;
	inset: 0;
	z-index: 100000000;
	background: rgba(0, 0, 0, 0.45);
	backdrop-filter: blur(4px);
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 20px;
	box-sizing: border-box;
}

div.PromptEditor div.Content {
    display: flex;
    interpolate-size: allow-keywords;
    flex-direction: column;
    transition: all .25s;
    width: min(760px, 94vw);
    max-height: 90vh;
    padding: 18px 20px;
    background: #ffffff;
    color: #1f2328;
    border-radius: 16px;
    border: 1px solid rgba(0, 0, 0, 0.1);
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.28);
    box-sizing: border-box;
    overflow: hidden;
}

div.PromptEditor div.Content * {
	font-family: 'Roboto', system-ui, sans-serif;
	box-sizing: border-box;
}

div.PromptEditor div.Content h3 {
	font-size: 19px;
	font-weight: 600;
	margin: 0;
	line-height: 1.3;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

div.PromptEditor div.Content div.Title {
	display: flex;
	align-items: center;
	gap: 10px;
	padding-bottom: 12px;
	border-bottom: 1px solid rgba(0, 0, 0, 0.1);
	margin-bottom: 14px;
	flex-shrink: 0;
}

div.PromptEditor div.Content div.Title img {
	width: 28px;
	height: 28px;
	padding: 3px;
	border-radius: 8px;
	cursor: pointer;
	flex-shrink: 0;
	filter: invert(0.8);
	opacity: 0.72;
	transition: opacity .15s, background .15s;
}

div.PromptEditor div.Content div.Title img:hover {
	opacity: 1;
}

div.PromptEditor div.Content div.TitleActions,
div.PromptEditor div.Content div.PromptTitleActions {
	margin-left: auto;
	display: flex;
	align-items: center;
	gap: 6px;
	flex-shrink: 0;
}

div.PromptEditor.is-fullscreen {
	padding: 0;
}

div.PromptEditor.is-fullscreen div.Content {
	width: 100vw;
	height: 100vh;
	max-height: 100vh;
	border-radius: 0;
	border: none;
}

div.PromptEditor div.PromptEditorWorkspace {
	display: flex;
	flex-direction: column;
	gap: 12px;
	min-height: 0;
}

div.PromptEditor.is-fullscreen div.Content div.Editor.Visible {
	flex: 1;
	min-height: 0;
	overflow: hidden;
}

div.PromptEditor.is-fullscreen div.PromptEditorWorkspace {
	display: grid;
	grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
	gap: 14px;
	flex: 1;
	min-height: 0;
	align-items: stretch;
}

div.PromptEditor.is-fullscreen div.PromptRichEditorWrap {
	display: flex;
	flex-direction: column;
	min-width: 0;
	min-height: 0;
}

div.PromptEditor.is-fullscreen div.PromptRichEditor {
	flex: 1;
	min-height: 0;
	max-height: none;
}

div.PromptEditor.is-fullscreen div.PromptPreviewBox {
	min-width: 0;
	min-height: 0;
}

div.PromptEditor.is-fullscreen div.PromptPreviewBody {
	flex: 1;
	min-height: 0;
	max-height: none;
}

@media (max-width: 720px) {
	div.PromptEditor.is-fullscreen div.PromptEditorWorkspace {
		grid-template-columns: 1fr;
	}
	div.PromptEditor.is-fullscreen div.Content div.Editor.Visible {
		overflow-y: auto;
	}
}

div.PromptEditor.is-fullscreen div.PromptManagerView {
	flex: 1;
}

div.PromptEditor div.RunVariants {
	display: none;
}

div.PromptEditor.VariationChoose div.Content div.RunVariants {
	display: flex;
	gap: 10px;
	flex-direction: column;
}

div.PromptEditor.VariationChoose div.Content div.Title img#GoBack,
div.PromptEditor.UidMissing div.Content div.Title img#GoBack {
	display: none;
}

div.PromptEditor.VariationChoose div.Content div.Editor,
div.PromptEditor.UidMissing div.Content div.Editor,
div.PromptEditor.ManageMode div.Content div.Editor {
	display: none;
}

div.PromptEditor.UidMissing div.Content div.RunVariants,
div.PromptEditor.ManageMode div.Content div.RunVariants {
	display: none;
}

div.PromptEditor:not(.UidMissing) div.PromptUidError {
	display: none;
}

div.PromptEditor:not(.ManageMode) div.PromptManagerView {
	display: none;
}

div.PromptEditor div.PromptUidError {
	display: flex;
	flex-direction: column;
	align-items: center;
	text-align: center;
	gap: 12px;
	padding: 28px 20px;
	border-radius: 12px;
	background: rgba(217, 72, 72, 0.06);
	border: 1px solid rgba(217, 72, 72, 0.25);
}

div.PromptEditor h4.PromptUidErrorTitle {
	margin: 0;
	font-size: 16px;
	font-weight: 600;
	color: #c93434;
}

div.PromptEditor p.PromptUidErrorText {
	margin: 0;
	max-width: 480px;
	font-size: 13.5px;
	line-height: 1.5;
	opacity: 0.85;
}

div.PromptEditor button.PromptUidRetryBtn {
	padding: 9px 18px;
	border-radius: 9px;
	font-size: 13px;
	font-weight: 600;
	cursor: pointer;
	border: none;
}

div.PromptEditor div.PromptManagerView {
	display: flex;
	flex-direction: column;
	gap: 12px;
	min-height: 0;
	flex: 1;
}

div.PromptEditor div.PromptManageToolbar {
	display: flex;
	align-items: center;
	gap: 10px;
	flex-shrink: 0;
}

div.PromptEditor input.PromptManageSearch {
	flex: 1;
	min-width: 0;
	padding: 8px 12px;
	border-radius: 9px;
	border: 1px solid rgba(0, 0, 0, 0.16);
	background: #f6f8fa;
	color: #1f2328;
	font-size: 13.5px;
	outline: none;
	transition: border-color .15s, box-shadow .15s;
}

div.PromptEditor input.PromptManageSearch:focus {
	border-color: #22aa90;
	box-shadow: 0 0 0 2px rgba(34, 170, 144, 0.2);
}

div.PromptEditor span.PromptManageCount {
	flex-shrink: 0;
	font-size: 12.5px;
	font-weight: 500;
	opacity: 0.7;
	white-space: nowrap;
}

div.PromptEditor div.PromptManageList {
	display: flex;
	flex-direction: column;
	gap: 8px;
	overflow-y: auto;
	min-height: 140px;
	padding-right: 2px;
	flex: 1;
}

div.PromptEditor div.PromptManageItem {
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	gap: 12px;
	padding: 10px 12px;
	border-radius: 10px;
	background: #f6f8fa;
	border: 1px solid rgba(0, 0, 0, 0.08);
}

div.PromptEditor div.PromptManageItemInfo {
	display: flex;
	flex-direction: column;
	gap: 3px;
	min-width: 0;
	flex: 1;
}

div.PromptEditor div.PromptManageItemNameRow {
	display: flex;
	align-items: center;
	gap: 8px;
	flex-wrap: wrap;
}

div.PromptEditor span.PromptManageItemName {
	font-size: 14px;
	font-weight: 600;
	word-break: break-word;
}

div.PromptEditor span.PromptManageCurrentTag {
	padding: 1px 7px;
	border-radius: 999px;
	font-size: 11px;
	font-weight: 600;
	background: rgba(34, 170, 144, 0.16);
	color: #147a66;
}

div.PromptEditor span.PromptManageItemMeta {
	font-size: 12px;
	opacity: 0.68;
}

div.PromptEditor div.PromptManageItemSnippet {
	font-size: 12.5px;
	line-height: 1.4;
	opacity: 0.82;
	word-break: break-word;
}

div.PromptEditor div.PromptManageItemActions {
	display: flex;
	align-items: center;
	gap: 6px;
	flex-shrink: 0;
}

div.PromptEditor button.PromptManageEditBtn,
div.PromptEditor button.PromptManageDeleteBtn {
	padding: 6px 10px;
	border-radius: 7px;
	font-size: 12px;
	font-weight: 600;
	cursor: pointer;
	border: 1px solid transparent;
	transition: background .15s, border-color .15s, opacity .15s;
}

div.PromptEditor button.PromptManageEditBtn {
	background: rgba(34, 170, 144, 0.12);
	color: #147a66;
	border-color: rgba(34, 170, 144, 0.3);
}

div.PromptEditor button.PromptManageEditBtn:hover:not(:disabled) {
	background: rgba(34, 170, 144, 0.22);
}

div.PromptEditor button.PromptManageDeleteBtn {
	background: rgba(217, 72, 72, 0.08);
	color: #c93434;
	border-color: rgba(217, 72, 72, 0.25);
}

div.PromptEditor button.PromptManageDeleteBtn:hover:not(:disabled) {
	background: rgba(217, 72, 72, 0.18);
}

div.PromptEditor button.PromptManageEditBtn:disabled,
div.PromptEditor button.PromptManageDeleteBtn:disabled {
	opacity: 0.5;
	cursor: wait;
}

div.PromptEditor div.PromptManageEmpty {
	padding: 32px 16px;
	text-align: center;
	font-size: 13.5px;
	opacity: 0.6;
	border: 1px dashed rgba(0, 0, 0, 0.14);
	border-radius: 10px;
}

div.PromptEditor div.RunVariants button.Variant {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 14px;
	width: 100%;
	text-align: left;
	padding: 14px 16px;
	border-radius: 12px;
	background: rgba(0, 0, 0, 0.12);
	border: none;
	color: #1f2328;
	cursor: pointer;
	transition: background .15s, border-color .15s, transform .12s;
}

div.PromptEditor div.RunVariants button.Variant:hover:not(:disabled) {
	background: #7575755c;
}

div.PromptEditor div.RunVariants button.Variant:disabled {
	opacity: 0.55;
	cursor: not-allowed;
}

div.PromptEditor div.PromptVariantMain {
	display: flex;
	flex-direction: column;
	gap: 3px;
	min-width: 0;
}

div.PromptEditor span.PromptVariantTitle {
	font-size: 14.5px;
	font-weight: 600;
}

div.PromptEditor span.PromptVariantDesc {
	font-size: 12.5px;
	opacity: 0.7;
	word-break: break-word;
}

div.PromptEditor span.PromptVariantBadge {
	flex-shrink: 0;
	padding: 4px 9px;
	border-radius: 999px;
	font-size: 11.5px;
	font-weight: 600;
	background: rgba(0, 0, 0, 0.07);
	color: #57606a;
}

div.PromptEditor span.PromptVariantBadge.is-custom {
	background: rgba(34, 170, 144, 0.16);
	color: #147a66;
}

div.PromptEditor div.Content div.Editor:not(.Visible) {
	display: none;
}

div.PromptEditor div.Content div.Editor.Visible {
	display: flex;
	flex-direction: column;
	gap: 12px;
	min-height: 0;
	overflow-y: auto;
	padding-right: 2px;
}

div.PromptEditor span.PromptEditorSubtitle {
	font-size: 13px;
	opacity: 0.75;
	line-height: 1.4;
}

div.PromptEditor div.PromptTokenPalette {
	display: flex;
	flex-direction: column;
	gap: 8px;
	padding: 10px 12px;
	border-radius: 10px;
	background: rgb(0 0 0 / 12%);
	border: none;
}

div.PromptEditor div.PromptPaletteLabel {
	font-size: 12px;
	font-weight: 500;
	opacity: 0.72;
}

div.PromptEditor div.PromptPaletteItems {
	display: flex;
	flex-wrap: wrap;
	gap: 6px;
}

div.PromptEditor button.PromptPaletteChip {
	display: inline-flex;
	align-items: center;
	padding: 4px 10px;
	border-radius: 7px;
	font-size: 12.5px;
	font-weight: 500;
	line-height: 1.3;
	border: 1px solid transparent;
	cursor: grab;
	user-select: none;
	transition: transform .12s, box-shadow .12s, background .15s, opacity .15s;
}

div.PromptEditor button.PromptPaletteChip:hover {
	transform: translateY(-1px);
	box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
}

div.PromptEditor button.PromptPaletteChip:active,
div.PromptEditor button.PromptPaletteChip.is-dragging {
	cursor: grabbing;
	opacity: 0.55;
}

div.PromptEditor button.PromptPaletteChip.is-used {
	display: none;
}

div.PromptEditor span.PromptPaletteEmpty {
	font-size: 12.5px;
	opacity: 0.55;
	font-style: italic;
	padding: 3px 2px;
}

div.PromptEditor button.PromptPaletteChip.is-student,
div.PromptEditor span.PromptToken.is-student,
div.PromptEditor span.PromptPreviewValue.is-student {
	background: rgba(34, 170, 144, 0.13);
	border-color: rgba(34, 170, 144, 0.35);
	color: #147a66;
}

div.PromptEditor button.PromptPaletteChip.is-stats,
div.PromptEditor span.PromptToken.is-stats,
div.PromptEditor span.PromptPreviewValue.is-stats {
	background: rgba(59, 130, 246, 0.12);
	border-color: rgba(59, 130, 246, 0.35);
	color: #1d4ed8;
}

div.PromptEditor button.PromptPaletteChip.is-settings,
div.PromptEditor span.PromptToken.is-settings,
div.PromptEditor span.PromptPreviewValue.is-settings {
	background: rgba(210, 153, 34, 0.15);
	border-color: rgba(210, 153, 34, 0.45);
	color: #9a6700;
}

div.PromptEditor div.PromptRichEditorWrap {
	position: relative;
	width: 100%;
}

div.PromptEditor div.PromptRichEditor {
	min-height: 180px;
	max-height: 300px;
	overflow-y: auto;
	padding: 12px 14px;
	border-radius: 10px;
	border: 1px solid rgba(0, 0, 0, 0.18);
	background: #f8fafb;
	color: #1f2328;
	font-size: 13.5px;
	line-height: 1.75;
	white-space: pre-wrap;
	word-break: break-word;
	outline: none;
	transition: border-color .15s, box-shadow .15s, background .15s;
}

div.PromptEditor div.PromptRichEditor:focus,
div.PromptEditor div.PromptRichEditor.is-dragover {
	border-color: #22aa90;
	box-shadow: 0 0 0 2px rgba(34, 170, 144, 0.2);
}

div.PromptEditor div.PromptRichEditor:empty::before {
	content: attr(data-placeholder);
	opacity: 0.45;
	pointer-events: none;
}

div.PromptEditor span.PromptToken {
	display: inline-flex;
	align-items: center;
	gap: 4px;
	padding: 1px 5px 1px 8px;
	margin: 0 2px;
	border-radius: 6px;
	border: 1px solid transparent;
	font-size: 12.5px;
	font-weight: 500;
	line-height: 1.35;
	vertical-align: baseline;
	user-select: none;
	cursor: grab;
	transition: opacity .15s, box-shadow .15s;
}

div.PromptEditor span.PromptToken:active {
	cursor: grabbing;
}

div.PromptEditor span.PromptToken.is-dragging {
	opacity: 0.4;
}

div.PromptEditor button.PromptTokenRemove {
	width: 16px;
	height: 16px;
	padding: 0;
	border: none;
	border-radius: 4px;
	background: transparent;
	color: inherit;
	opacity: 0.72;
	font-size: 14px;
	line-height: 1;
	cursor: pointer;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	transition: background .15s, opacity .15s, color .15s;
}

div.PromptEditor button.PromptTokenRemove:hover {
	opacity: 1;
	background: rgba(217, 72, 72, 0.16);
	color: #c93434;
}

div.PromptEditor div.PromptDropCaret {
	position: absolute;
	width: 2px;
	background: #22aa90;
	border-radius: 2px;
	pointer-events: none;
	display: none;
	z-index: 5;
	box-shadow: 0 0 6px rgba(34, 170, 144, 0.55);
}

div.PromptEditor div.PromptPreviewBox {
	display: flex;
	flex-direction: column;
	gap: 6px;
	padding: 10px 12px;
	border-radius: 10px;
	background: rgba(0, 0, 0, 0.03);
	border: none;
}

div.PromptEditor div.PromptPreviewHeader {
	font-size: 11.5px;
	font-weight: 600;
	opacity: 0.65;
	text-transform: uppercase;
	letter-spacing: 0.04em;
}

div.PromptEditor div.PromptPreviewBody {
	max-height: 160px;
	overflow-y: auto;
	font-size: 12.5px;
	line-height: 1.55;
	white-space: pre-wrap;
	word-break: break-word;
}

div.PromptEditor span.PromptPreviewValue {
	padding: 0 4px;
	border-radius: 4px;
	border: 1px solid transparent;
	font-weight: 500;
}

div.PromptEditor span.PromptPreviewValue.is-empty {
	opacity: 0.55;
	font-style: italic;
}

div.PromptEditor span.PromptPreviewEmpty {
	opacity: 0.5;
	font-style: italic;
}

div.PromptEditor div.PromptEditorFooter {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 10px;
	padding-top: 10px;
	border-top: 1px solid rgba(0, 0, 0, 0.08);
	flex-shrink: 0;
}

div.PromptEditor div.PromptFooterLeft,
div.PromptEditor div.PromptFooterRight {
	display: flex;
	align-items: center;
	gap: 8px;
}

div.PromptEditor div.PromptEditorFooter button {
	padding: 8px 14px;
	border-radius: 9px;
	font-size: 13px;
	font-weight: 600;
	cursor: pointer;
	border: 1px solid transparent;
	transition: background .15s, border-color .15s, opacity .15s;
}

div.PromptEditor div.PromptEditorFooter button:disabled {
	opacity: 0.45;
	cursor: not-allowed;
}

div.PromptEditor button.PromptResetBtn {
	background: rgba(217, 72, 72, 0.08);
	color: #c93434;
	border-color: rgba(217, 72, 72, 0.25);
}

div.PromptEditor button.PromptResetBtn:hover:not(:disabled) {
	background: rgba(217, 72, 72, 0.16);
}

div.PromptEditor button.PromptSecondaryBtn {
	background: transparent;
	color: #57606a;
	border-color: rgba(0, 0, 0, 0.16);
}

div.PromptEditor button.PromptSecondaryBtn:hover:not(:disabled) {
	background: rgba(0, 0, 0, 0.05);
}

div.PromptEditor button.PromptSaveBtn {
	background: #22aa90;
	color: #ffffff;
}

div.PromptEditor button.PromptSaveBtn:hover:not(:disabled) {
	background: #1c927b;
}


main.content md-sidenav div.SyncDiv {
    position: fixed;
    height: 45px;
    aspect-ratio: 1/1;
    left: 0px;
    top: 7px;
    z-index: 1000;
    padding: 7px;
    cursor: pointer;
	display: flex;
}

main.content md-sidenav div.SyncDiv img.WhatIsThis {
	height: 60%;
	top: -6px;
	position: relative;
	left: -4px;
	opacity: 0;
	z-index: -1;
	pointer-events: none;
	transition: all .2s;
}

main.content md-sidenav.sidenav-active div.SyncDiv {
	img.WhatIsThis {
		opacity: 0.75;
		pointer-events: all;
	}
}

main.content md-sidenav div.SyncDiv img.SyncIcon {
    height: 100%;
	z-index: 3;
	width: auto;
}

img.SyncIcon.spinning {
	animation: JustASpin 1.75s infinite linear;
}

@keyframes JustASpin {
	0% {rotate: 0deg}
	100% {rotate: -360deg}
}

div.dropdown-list.SyncDropdownList {
	z-index: 1200;
	min-width: 215px;
	margin-top: 6px;
	padding: 5px;
	gap: 4px;
	background: rgba(255, 255, 255, 0.97);
	border: 1px solid rgba(0, 0, 0, 0.14);
	box-shadow: 0 12px 30px rgba(0, 0, 0, 0.2);
	border-radius: 12px;
	box-sizing: border-box;
}

div.dropdown-list.SyncDropdownList > div {
	display: flex;
	align-items: center;
	gap: 9px;
	padding: 8px 11px;
	border-radius: 8px;
	background: transparent;
	color: #1f2328;
	font-size: 13.5px;
	white-space: nowrap;
	cursor: pointer;
	transition: background .12s, color .12s;
}

div.dropdown-list.SyncDropdownList > div:hover {
	background: rgba(34, 170, 144, 0.14);
	color: #147a66;
}

div.dropdown-list.SyncDropdownList > div img.dropdown-option-icon {
	width: 18px;
	height: 18px;
	flex-shrink: 0;
	filter: brightness(0.28);
	transition: filter .12s;
}

div.dropdown-list.SyncDropdownList > div:hover img.dropdown-option-icon {
	filter: brightness(0.2);
}

div.dropdown-list.SyncDropdownList > div[data-type="info"] {
	font-size: 12px;
	font-weight: 600;
	color: #57606a;
	padding: 6px 11px 8px;
	margin-bottom: 2px;
	border-radius: 0;
	border-bottom: 1px solid rgba(0, 0, 0, 0.08);
	cursor: default;
}

div.dropdown-list.SyncDropdownList > div[data-type="info"]:hover {
	background: transparent;
	color: #57606a;
}

div.dropdown-list.SyncDropdownList > div[data-type="info"][data-status="ok"],
div.dropdown-list.SyncDropdownList > div[data-type="info"][data-status="ok"]:hover {
	color: #147a66;
}

div.dropdown-list.SyncDropdownList > div[data-type="info"][data-status="error"],
div.dropdown-list.SyncDropdownList > div[data-type="info"][data-status="error"]:hover {
	color: #cf222e;
}

div.dropdown-list.SyncDropdownList > div.is-disabled {
	opacity: 0.45;
	cursor: default;
}

div.dropdown-list.SyncDropdownList > div.is-disabled:hover {
	background: transparent;
	color: #1f2328;
}

div.dropdown-list.SyncDropdownList > div.is-disabled:hover img.dropdown-option-icon {
	filter: brightness(0.28);
}
 
`; document.body.after(styles);