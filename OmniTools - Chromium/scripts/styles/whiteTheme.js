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
	
	body div.CustomHWDiv div.content div.hwBlock div.info span[ico] span#FileExt {
		color: #333;
	}
	
	div.CustomHWDiv div.content div.hwBlock div.denialDivide img.Delete,
	div.CustomHWDiv div.content div.hwBlock div.info span.badge img[badgeicon],
	div.CustomHWDiv div.content div.Comment div.fileInput .input-file span::before {
		filter: brightness(0.5) invert(1);
	}
	
	body div.CustomHWDiv div.content div.hwBlock div.info span.badge[devBadge] {
		background: #cfa559;
		color: #616161;
	}
	
	body div.CustomHWDiv div.content div.hwBlock div.info span.badge[trustbadge] {
		background: #3a992f91;
		color: #616161;
	}
	
	body div.CustomHWDiv div.WindowHelper div.SCPreview span {color: white}
	
	body div.CustomHWDiv .topLine.filters select, body div.CustomHWDiv .topLine.filters input,
	div.CustomHWDiv .topLine select#reviewTypes,
	body div.CustomHWDiv div.topPanel h4 {
		color: black;
	}
	
	.presents .number__presents .dropdown-list {
		backdrop-filter: brightness(0.7) blur(12px);
	}
	
	main.content .presents .table-wrapper img.TrustBadgePresent {
		filter: invert(0.5)
	}
`