const whiteThemeCssContent = `
	body div.CustomHWDiv div.RapidWindow {
		color: #222;
	}
	
	body div.CustomHWDiv div.RapidWindow div.RapidColumn {
		background: rgb(245 247 249 / 10%);
	}

	body div.RapidSubConditions div.dropdown-list.up,
	body div.CustomHWDiv div.RapidWindow .dropdown-list,
	body > div.dropdown-list.RapidDropdownList {
		background: #afafaf;
		color: black;
	}

	body div.CustomHWDiv div.RapidWindow .dropdown-list > div,
	body > div.dropdown-list.RapidDropdownList > div {
		background: #ffffff90;
		transition: all .25s;
		color: black;
	}

	body div.CustomHWDiv div.RapidWindow .dropdown-list > div:hover,
	body > div.dropdown-list.RapidDropdownList > div:hover {
		font-weight: 700;
	}
	
	div.CustomHWDiv div.content div.hwBlock div.denialDivide img.Delete {
		filter: brightness(0.5) inver(1);
	}
	
	body div.CustomHWDiv div.WindowHelper div.SCPreview span {color: white}
	
	body div.CustomHWDiv .topLine.filters select, body div.CustomHWDiv .topLine.filters input,
	body div.CustomHWDiv div.topPanel h4 {
		color: black;
	}
`