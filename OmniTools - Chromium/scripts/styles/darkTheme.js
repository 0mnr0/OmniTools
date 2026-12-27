const darkThemeCssContent = `
	:root {
		--accent-0: #1c1c1c;
		--accent-1: #181818;
		--accent-2: #252525;
		--accent-3: #313131;
		--accent-5: #4f4f4f;
		--accent-text: #fff5ec;
		--accent-red: #ff8080;
		--accent-input-bg: #232323;
		--accent-toolbar-0: #54b18d;
		--accent-toolbar-1: #438f72;
		--accent-toolbar-2: #2e7359;
	}
	
	body.main main.content toolbar {
		background: var(--accent-toolbar-1)
	}
	body.main main.content md-sidenav {
		background: var(--accent-toolbar-2)
	}
	
	
	#cover, html, body.main, body.main main.content,
	.dossier.row .dossier__graph .dossier__subjects .subjects__list .list__item,
	.table-video-reports, .content__author
	{
		background: var(--accent-0);
		color: var(--accent-text);
	}
	
	#blockExamMark thead tr {background: transparent}
	
	.review-workspace, .presents .modal-footer.footer-table thead {
		background: var(--accent-1);
		color: var(--accent-text);
	}
	
	.lead-form-card, #myDialog.home_work_modal md-dialog,
	.hw-md_delete .md-dialog-content, body div.CustomHWDiv,
	div.CustomHWDiv .topLine.filters select,
	div.CustomHWDiv .topLine.filters input,
	.lead-form-card__title, .lead-form-field select, .lead-form-field input,
	div.CustomHWDiv .topLine select#reviewTypes,
	md-dialog#signal-layout, .review-card-panel,
	.sertificates.profile_page > div,
	md-select-header input[type=search],
	
	.teacher-availability,
	.review-workspace .review-mode-tabs, .review-workspace .review-queue-item,
	.review-workspace .review-editor md-input-container textarea.md-input, 
	.presents .table-overlay-wrap .table .comment textarea,
	.review-workspace .review-card, .review-lessons-table th:first-child,
	.review-workspace .review-queue-panel, .review-workspace .review-editor,
	.review-lessons-table th, .review-lessons-table td, .review-lessons-table thead th,
	.md-select-menu-container.md-active md-select-menu,
	.presents #presentsModal,
	.table .table, .teacher-availability__modal-dialog,
	div.CustomHWDiv div.content div.Comment textarea
	{
		background: var(--accent-2);
		color: var(--accent-text);
	}
	
	.teacher-availability__corner, .teacher-availability__scope-actions, .teacher-availability__day, .teacher-availability__hour,
	.teacher-availability__scope-editor>.mini_label, .teacher-availability__scope-editor>.teacher-availability__scope-option,
	.teacher-availability__apply-option {
		background: var(--accent-3);
	}
	
	.teacher-availability__slots.is-day-off, .teacher-availability__slots {
		background: repeating-linear-gradient(135deg, var(--accent-3), var(--accent-3) 5px, var(--accent-5) 5px, var(--accent-5) 10px)
	}
	
	
	md-dialog#signal-layout *,
	.sertificates.profile_page > div md-input-container input, 
	.review-workspace .review-metrics .review-metric span,
	.review-workspace .review-metrics .review-metric strong,
	.review-workspace .review-queue-header h3,
	.review-workspace .review-card-section h3,
	.hw-md_single_teacher__file-count,
	.presents #presentsModal md-input-container textarea.md-input,
	.presents #presentsModal md-input-container label,
	#blockExamMark .table>thead>tr>th,
	#blockExamMark .table tr>*:last-child *,
	.review-workspace .review-queue-student,
	.review-student-main h2
	{
		color: var(--accent-text);
	}
	
	.hw-md_single_teacher__file-count {opacity: 0.6;}
	
	.review-workspace .review-card .review-student-tags span,
	.review-workspace .review-metrics .review-metric
	{
		background: var(--accent-5);
		color: var(--accent-text);
	}
	
	.review-workspace .review-deadline strong { 
		filter: brightness(2);
	}
	.review-workspace .review-queue-header h3 {
		opacity: 0.85;
	}
	
	.md-open-menu-container md-menu-content, 
	.dossier.row, .dossier.row .header,
	.dossier.row .dossier__rating .rating__item,
	.dossier.row .dossier__graph .graph__item,
	.dossier.row .dossier__graph .dossier__subjects,
	.profile_page,
	.home_work-table .hw_buttons.hw_new {
		background: var(--accent-0);
	}
	
	
	body .teacher-availability__apply-option label {
		color: var(--accent-text);
	}
	body .teacher-availability__apply-option.is-selected {
		background: var(--accent-3);
	}
	body .teacher-availability__apply-option.is-selected label {
		color: var(--accent-toolbar-1);
	}
	
	.review-workspace .review-queue-item.is-selected {
		filter: brightness(1.15);
	}
	
	.modal-teaching-notifications#signal-layout {
		background: var(--accent-1);
	}
	.presents .table>thead>tr>th {
		background: var(--accent-2) !important;
	}
	
	.internal-wrap-global .btn,
	.presents .presents__lesson-actions .add-materials-btns .md-button {
		background: var(--accent-toolbar-1) !important;
	}
	
	.sertificates.profile_page .internal-wrap-global md-select {
		background: transparent;
	}
	
	.internal-wrap-global md-select, .presents .presents__lesson-topic .presents__lesson-topic-controls textarea
	{
		background: var(--accent-1);
		color: var(--accent-text);
	}
	
	md-select.md-default-theme[disabled] .md-select-value.md-select-placeholder, md-select[disabled] .md-select-value.md-select-placeholder {
		color: #ffffff90;
		opacity: 0.75;
	}
	.internal-wrap-global md-select:not([disabled]):focus .md-select-value {
		color: gray;
	}
	
	.review-workspace .review-metrics .review-metric strong {
		font-weight: 700
	}
	
	body md-select .md-select-value.md-select-placeholder {
		color: #ffffff90;
	}
	
	.teacher-availability__slot:not(:disabled):hover {
		background: var(--accent-2)
	}
	
	
	.tabs-global ul li a {
		background: var(--accent-toolbar-2) !important;	
		box-shadow: none !important
	}
	.tabs-global ul li a:after {
		display: none		
	}
	
	md-dialog-content.hw-md_single__content p.hw-md_single_stud-work__answer-text {color: white; opacity: 0.8}
	
	md-dialog#signal-layout input::placeholder,
	.sertificates.profile_page > div input::placeholder {
		color: gray;
	}
	
	md-dialog#dialog_students_traffic.layout-padding._md,
	md-dialog#dialog_students_traffic.layout-padding._md .texarea_stud {
		background: var(--accent-1);
		color: white;
	}
	
	.dossier.row .dossier__rating .rating__item p,
	.dossier.row .dossier__graph .graph__item {
		filter: brightness(1.4);
	}
	
	.modal-teaching-notifications .notifications-list * {
		color: var(--accent-text) !important;
		opacity: 0.95;
	}
	
	.hw-md_delete .md-dialog-content *,
	body div.CustomHWDiv div.topPanel h4,
	body div.CustomHWDiv div.content div.SetMark h4,
	body div.CustomHWDiv div.content div.Comment h4,
	body div.CustomHWDiv div.content div.hwBlock div.info span.fioStud
		{color: var(--accent-text)}
	
	div.CustomHWDiv div.content div.hwBlock div.denialDivide > img {
		filter: brightness(0.5);
	}
	
	
	.schedule .beetwen_nav {padding: 6px}
	.schedule .schedule_top .nav_week {padding-left: 3px}
	
	.schedule .schedule_top .nav_week i {
		padding-right: 30px;
		border: solid 2px;
		filter: hue-rotate(180deg) invert(1)
	}
	
	.dossier.row .dossier__graph .graph__item .chart.ng-isolate-scope,
    #myDialog.home_work_modal .hw-md__close	{
		filter: invert(1);
	}
	
	.hw-md_single__select-mark md-radio-button .md-label button {
		border-color: gray
	}
	
	#myDialog.home_work_modal .hw-md_theme, #myDialog.home_work_modal .hw-md_stud__group, #myDialog.home_work_modal .color-grey,
	#myDialog.home_work_modal .hw-md_stud-work__date, #myDialog.home_work_modal .hw-md_stud-work__date-pair,
	#myDialog.home_work_modal .hw-md__tabs_modal ul a{
		color: #ffffff80;
	}
	#myDialog.home_work_modal .hw-md_single_teacher__comment.custom-style textarea,
	#myDialog.home_work_modal .hw-md_single_teacher__comment.custom-style {
		color: #ffffffac
	}

	
	.schedule td div:before, .schedule td, .schedule tr>td:last-child>div:after {
		background: var(--accent-2);
	}
	
	.schedule tr {
		border-color: var(--accent-toolbar-2) !important;
	}
	
	.schedule td {
		border-left: solid 1px var(--accent-toolbar-2);
	}
	
	.dossier.row .header, .dossier.row .dossier__rating .rating__item,
    md-dialog#dialog_students_traffic.layout-padding._md {
		border-radius: 10px
	}
	
	
	.md-open-menu-container md-menu-content button, .dossier.row .header,
	#myDialog.home_work_modal .hw-md_single_stud-work__answer-text,
    .schedule th.angle {
		color: white
	}
	
	
	.px-3 {
		border-color: var(--accent-red) !important
	}
	
	input.form-control, input.form-control:focus {
		background: var(--accent-input-bg) !important;
		color: var(--accent-text);
	}
	
	input.form-control:active {
		filter: brightness(1.3);
	}
	
	.px-3 form a[class="ng-binding"] {
		color: var(--accent-text) !important;
	}
	
	.btn-group.mt-5.pt-3 button {
		background: var(--accent-input-bg) !important;
		color: var(--accent-text);
		border: none
	}
	
	.btn-group.mt-5.pt-3 button.active {
		filter: brightness(1.5);
	}


	.schedule th .blue_bg {
		background: var(--accent-toolbar-1);
	}
	.schedule .internal_wrap, .internal-wrap-global:not(.not-internal-wrap),
	.presents .interna-wrap {
		box-shadow: 0px 0px 8px 1px #4d4d4d
	}
	
	main.content .presents input {
		background: var(--accent-1);
		color: var(--accent-text)
	}
	
	.students .card .card-fio span, 
	md-input-container.md-input-focused .md-input, md-input-container.md-input-resized .md-input, md-input-container .md-input.ng-invalid.ng-dirty {
		color: var(--accent-text);
	}
	
	.student-info .table_vizit_info>table>tbody>tr td.col_1:after {
		background: var(--accent-2);
	}
	
	.hw-md_single md-dialog-content, .hw-md_single {
		background:  var(--accent-2);
		color: var(--accent-text);
	}
	
	.hw-md_single .hw-md_single__back img {
		filter: invert(1);
	}
	
	.hw-md_single .hw-md_single_stud__group,
	.hw-md_single .hw-md_single_theme, 
	.hw-md_single .font-w-400, 
	.hw-md_single .hw-md_single_teacher__file-count,
	.hw-md_single .color-grey {
		color: var(--accent-text);
		opacity: 0.65;
	}
	
	.hw-md_single .hw-md_single_teacher__comment#custom-style {
		color: var(--accent-text);
	}
	
	md-dialog md-dialog-content:not([layout=row])>:first-child:not(.md-subheader) {
		color: var(--accent-text);
		opacity: 0.8;
	}
	
	.student-info .all_comments .studentComment-wrapper textarea, .students .input-field-stud.stud_search input[type="search"] {
		background: var(--accent-2);
		color: var(--accent-text);
	}
	
	.groups .visits_wrap .marks div span {
		color: black
	}
	
	.internal-wrap-global md-input-container .md-placeholder, .internal-wrap-global md-input-container label:not(.md-no-float):not(.md-container-ignore) {
		color: gray
	}
	
	.report #report .table-wrapper.schedule td div:before {
		left: 0px;
		width: 100%;
		background: var(--accent-2);
	}
	
	.tabs-global ul li a, .presents .pars li a, .presents .groups li a{
		background: var(--accent-toolbar-2) !important;
		color: var(--accent-text) !important;
		filter: brightness(1.02)
	}
	
	.presents .pars li.active a, .presents .groups li.active a, .tabs-global ul li a.active,
	div.presents div.topPanel button.md-button.md-ink-ripple,
	.presents #presentsModal .btn.modal-close, .presents .left-form-side .modal-footer button.btn.btn-flat
	{
		background: var(--accent-toolbar-0) !important;
		color: var(--accent-text) !important;
	}
	
	.content__author .content-inner input {
		color: gray;
	}
	
	md-select-menu.md-default-theme md-content, md-select-menu md-content, 
	.has_header,
	.selectdemoSelectHeader input[type=search] {
		background: var(--accent-2);
		color: var(--accent-text);
	}
	
	md-select-menu.md-default-theme md-content md-option, md-select-menu md-content md-option,
	md-select-menu.md-default-theme md-content md-option:not([disabled]):focus, md-select-menu md-content md-option:not([disabled]):focus, md-select-menu.md-default-theme md-content md-option:not([disabled]):hover, md-select-menu md-content md-option:not([disabled]):hover
	{
		color: var(--accent-text);
	}
	
	md-select-menu.md-default-theme md-content md-option:hover, md-select-menu md-content md-option:hover,
	md-select-menu.md-default-theme md-content md-option:not([disabled]):focus, md-select-menu md-content md-option:not([disabled]):focus, md-select-menu.md-default-theme md-content md-option:not([disabled]):hover, md-select-menu md-content md-option:not([disabled]):hover
	{
		background: var(--accent-5) !important;
	}

	button.customBtn {
		background: var(--accent-2);
		border: solid 1px var(--accent-5);
		filter: brightness(1);
	}
	
	div.CustomHWDiv div.hwPreviewStat {opacity: 1}
	
	.dossier__students_who_need_help.ng-scope {margin-top: 40px; color: var(--accent-text)}
	.table-video-reports thead tr td, .table-video-reports thead tr, .table-video-reports tbody tr td {border: solid 1px #438f72}
	.table-video-reports tbody tr td {background: var(--accent-2);}
	.table-video-reports thead, .table-video-reports tbody {color: var(--accent-text)}
	
	.home_work-table .hw_buttons.hw_checked, .works div.tested-w:before { background: #589361; border-color: #589361 }
	.home_work-table .hw_buttons.hw_not-loaded, .works div.blocked-w:before { background: #a95776; border-color: #a95776 }
	.home_work-table .hw_buttons.hw_overdue.automark { background: #3b3b3b; border-color: #a95776 }
	
	body div.CustomHWDiv div.content div.hwBlock div.info div.HwActions .StudentResponse.visible {
		border-color: white
	}
	
	div.CustomHWDiv div.content div.hwBlock div.info div.HwActions,
	div.CustomHWDiv div.content div.hwBlock div.info span.theme,
	div.CustomHWDiv div.content div.hwBlock div.info span.group {
		color: #ffffffb5;
	}
	
	div.CustomHWDiv div.content div.hwBlock div.info span b,
	div.CustomHWDiv div.content div.hwBlock div.info div.HwActions span[ico] {
		color: white !important;
	}
	
	div.CustomHWDiv div.topPanel div.backGuestures img,
	div.CustomHWDiv div.topPanel img#back {
		filter: none !important;
	}
	
	body div.CustomHWDiv div.WindowHelper {
		color: white; --basic-outline-color: white;
	}
	
	body div.CustomHWDiv.tellMeAboutThis div.WindowHelper {
		background: var(--accent-2);
		color: var(--accent-text);
	}
	
	body div.moreActions {
		background: var(--accent-1);
	}
	
	body .binding_materials .binding-materials-table .number, body .binding_materials .binding-materials-table pre {
		color: var(--accent-text);
	}
	body .binding_materials .binding-materials-table pre {opacity: 0.85}
	.binding_materials .binding-materials-table tr {background: var(--accent-2)}
	
	.binding_materials .binding-materials-table .cutted_wrap span {
		color: black;
	}
	
	section.review-card-panel section.review-editor button#AIGenButton span {color: var(--accent-text) !important;}
	
	body div.DossierUploader {
		background: #4d4d4d;
	}
	
	body div.DossierUploader input#avatarurl {
		background: var(--accent-2);
		color: var(--accent-text);
	}
	
	body div.DossierUploader .SetAvatar button.SetDefault {
		background: var(--accent-1);
		color: var(--accent-text);
	}
	
	body .hw-md_delete_teacher__comment#custom-style {
		color: var(--accent-text);
	}
	
	body md-input-container.hw-md_delete_teacher__comment-wrap.md-icon-float.md-default-theme.md-input-has-value label {
		font-weight: 300px;
		color: var(--accent-text);
		opacity: 0.6;
	}

	div.CustomHWDiv div.RapidWindow {
		color: var(--accent-text);
	}

	div.CustomHWDiv div.RapidWindow #rapidCloseWin {
		filter: none !important;
	}

	body div.CustomHWDiv div.RapidWindow div.RapidFooter {
		background: rgba(24, 24, 24, 0.92);
		border-color: rgba(255, 255, 255, 0.08);
	}
	body div.CustomHWDiv div.RapidWindow div.RapidFooterActions {
		border-left-color: rgba(255, 255, 255, 0.08);
	}
	body div.CustomHWDiv div.RapidWindow div.RapidColumn {
		background: rgba(37, 37, 37, 0.1);
		border-color: rgba(255, 255, 255, 0.1);
	}

	body div.CustomHWDiv div.RapidWindow span.RapidLimitBadge {
		background: rgba(34, 170, 144, 0.22);
		color: #6ee7ce;
	}

	body div.CustomHWDiv div.RapidWindow div.RapidRuleCard {
		background: var(--accent-1);
		border-color: rgba(255, 255, 255, 0.12);
		color: var(--accent-text);
	}

	body div.CustomHWDiv div.RapidWindow .RapidParamInput,
	body div.CustomHWDiv div.RapidWindow .RapidParamSelect {
		background: var(--accent-input-bg);
		border-color: rgba(255, 255, 255, 0.18);
		color: var(--accent-text);
	}

	body div.CustomHWDiv div.RapidWindow div.RapidDateListField {
		background: var(--accent-input-bg);
		border-color: rgba(255, 255, 255, 0.18);
	}

	body div.CustomHWDiv div.RapidWindow span.RapidDateChip {
		background: rgba(34, 170, 144, 0.2);
		border-color: rgba(84, 177, 141, 0.45);
		color: #7ee3c3;
	}

	body div.CustomHWDiv div.RapidWindow button.RapidDateChipRemove:hover {
		background: rgba(255, 128, 128, 0.2);
		color: var(--accent-red);
	}

	body div.CustomHWDiv div.RapidWindow input.RapidDateListInput {
		color: var(--accent-text);
	}

	body div.CustomHWDiv div.RapidWindow button.RapidDateAddBtn {
		background: rgba(34, 170, 144, 0.18);
		border-color: rgba(84, 177, 141, 0.5);
		color: #7ee3c3;
	}

	body div.CustomHWDiv div.RapidWindow button.RapidDateAddBtn:hover {
		background: rgba(34, 170, 144, 0.3);
	}

	body div.CustomHWDiv div.RapidWindow button.RapidNegateToggle {
		background: rgba(34, 170, 144, 0.18);
		border-color: rgba(84, 177, 141, 0.5);
		color: #7ee3c3;
	}

	body div.CustomHWDiv div.RapidWindow button.RapidNegateToggle:hover {
		background: rgba(34, 170, 144, 0.28);
	}

	body div.CustomHWDiv div.RapidWindow button.RapidNegateToggle.is-negated {
		background: rgba(255, 128, 128, 0.18);
		border-color: rgba(255, 128, 128, 0.5);
		color: var(--accent-red);
	}

	body div.CustomHWDiv div.RapidWindow button.RapidNegateToggle.is-negated:hover {
		background: rgba(255, 128, 128, 0.28);
	}

	body div.CustomHWDiv div.RapidWindow button.RapidRemoveRuleBtn {
		color: rgba(255, 245, 236, 0.65);
	}

	body div.CustomHWDiv div.RapidWindow button.RapidRemoveRuleBtn:hover {
		background: rgba(255, 128, 128, 0.18);
		color: var(--accent-red);
	}

	body div.CustomHWDiv div.RapidWindow button.RapidAddRuleBtn {
		background: rgba(34, 170, 144, 0.15);
		border-color: rgb(84 177 141);
		color: #7ee3c3;
	}

	body div.CustomHWDiv div.RapidWindow button.RapidAddRuleBtn:hover:not(:disabled) {
		background: rgba(34, 170, 144, 0.26);
	}

	body div.CustomHWDiv div.RapidWindow span.RapidPreviewChip.is-selection,
	body div.CustomHWDiv div.RapidWindow span.RapidPreviewChip.is-condition {
		background: rgba(255, 255, 255, 0.06);
		border-color: rgba(255, 255, 255, 0.1);
		color: var(--accent-text);
	}

	body div.CustomHWDiv div.RapidWindow span.RapidPreviewChip.is-condition.is-negated {
		background: rgba(255, 128, 128, 0.12);
		border-color: rgba(255, 128, 128, 0.3);
		color: #ff9b9b;
	}

	body div.CustomHWDiv div.RapidWindow span.RapidPreviewChip.is-mark {
		background: rgba(34, 170, 144, 0.18);
		border-color: rgba(84, 177, 141, 0.35);
		color: #6ee7ce;
	}

	body div.CustomHWDiv div.RapidWindow span.RapidPreviewChip.is-placeholder {
		background: transparent;
		border-color: rgba(255, 255, 255, 0.18);
		color: rgba(255, 245, 236, 0.5);
	}

	body div.CustomHWDiv div.RapidWindow span.RapidValidationBadge.is-valid {
		background: transparent;
		color: #6ee7ce;
	}

	body div.CustomHWDiv div.RapidWindow span.RapidValidationBadge.is-valid::before {
		background: #22aa90;
	}

	body div.CustomHWDiv div.RapidWindow span.RapidValidationBadge.is-incomplete {
		background: transparent;
		color: rgba(255, 245, 236, 0.6);
	}

	body div.CustomHWDiv div.RapidWindow span.RapidValidationBadge.is-incomplete::before {
		background: rgba(255, 245, 236, 0.4);
	}

	body div.CustomHWDiv div.RapidWindow span.RapidValidationBadge.is-error {
		background: transparent;
		color: var(--accent-red);
	}

	body div.CustomHWDiv div.RapidWindow span.RapidValidationBadge.is-error::before {
		background: #ff6b6b;
	}

	body div.CustomHWDiv div.RapidWindow span.RapidMatchCountBadge.is-matched {
		background: transparent;
		color: rgba(255, 245, 236, 0.72);
	}

	body div.CustomHWDiv div.RapidWindow span.RapidMatchCountBadge.is-zero {
		background: transparent;
		color: #f3c86a;
	}

	body div.CustomHWDiv div.RapidWindow span.RapidMatchCountBadge.is-pending {
		background: transparent;
		color: rgba(255, 245, 236, 0.5);
	}

	body div.CustomHWDiv div.RapidWindow div.RapidPreviewErrors {
		color: var(--accent-red);
	}

	body div.CustomHWDiv div.RapidWindow button.RapidResetBtn {
		background: transparent;
		border-color: transparent;
		color: rgba(255, 245, 236, 0.68);
	}

	body div.CustomHWDiv div.RapidWindow button.RapidResetBtn:hover:not(:disabled) {
		background: rgba(255, 255, 255, 0.08);
		color: var(--accent-text);
	}

	body div.CustomHWDiv div.RapidProgressModal {
		background: var(--accent-2);
		color: var(--accent-text);
		border-color: rgba(255, 255, 255, 0.14);
	}

	body div.CustomHWDiv div.RapidProgressModal span.RapidProgressStatePill.is-ready,
	body div.CustomHWDiv div.RapidProgressModal span.RapidProgressStatePill.is-running,
	body div.CustomHWDiv div.RapidProgressModal span.RapidProgressStatePill.is-done {
		background: rgba(34, 170, 144, 0.22);
		color: #6ee7ce;
	}

	body div.CustomHWDiv div.RapidProgressModal span.RapidProgressStatePill.is-paused {
		background: rgba(210, 153, 34, 0.22);
		color: #f3c86a;
	}

	body div.CustomHWDiv div.RapidProgressModal span.RapidProgressStatePill.is-cancelled {
		background: rgba(255, 128, 128, 0.2);
		color: var(--accent-red);
	}

	body div.CustomHWDiv div.RapidProgressModal div.RapidProgressTrack,
	body div.CustomHWDiv div.RapidProgressModal div.RapidStepTimerTrack {
		background: rgba(255, 255, 255, 0.1);
	}

	body div.CustomHWDiv div.RapidProgressModal span.RapidStatPill.is-sent {
		background: rgba(34, 170, 144, 0.22);
		color: #6ee7ce;
	}

	body div.CustomHWDiv div.RapidProgressModal span.RapidStatPill.is-skipped {
		background: rgba(210, 153, 34, 0.22);
		color: #f3c86a;
	}

	body div.CustomHWDiv div.RapidProgressModal span.RapidStatPill.is-error {
		background: rgba(255, 128, 128, 0.2);
		color: var(--accent-red);
	}

	body div.CustomHWDiv div.RapidProgressModal div.RapidProgressWorkCard {
		background: var(--accent-1);
		border-color: rgba(255, 255, 255, 0.12);
	}

	body div.CustomHWDiv div.RapidProgressModal span.RapidWorkStatusBadge.is-ready,
	body div.CustomHWDiv div.RapidProgressModal span.RapidWorkStatusBadge.is-matched {
		background: rgba(34, 170, 144, 0.22);
		color: #6ee7ce;
	}

	body div.CustomHWDiv div.RapidProgressModal span.RapidWorkStatusBadge.is-skipped {
		background: rgba(210, 153, 34, 0.22);
		color: #f3c86a;
	}

	body div.CustomHWDiv div.RapidProgressModal span.RapidWorkStatusBadge.is-error {
		background: rgba(255, 128, 128, 0.2);
		color: var(--accent-red);
	}

	body div.CustomHWDiv div.RapidProgressModal span.RapidWorkTrustedBadge {
		background: rgba(115, 191, 106, 0.22);
		color: #a6e3a1;
	}

	body div.CustomHWDiv div.RapidProgressModal button.RapidWorkSkipBtn {
		background: rgb(199 199 199 / 18%);
		border-color: rgb(241 241 241 / 38%);
		color: #e7e7e7;
	}

	body div.CustomHWDiv div.RapidProgressModal button.RapidWorkSkipBtn:hover:not(:disabled) {
		background: rgb(255 255 255 / 20%);
		border-color: rgb(255 255 255 / 60%);
	}

	body div.CustomHWDiv div.RapidProgressModal span.RapidWorkFieldItem {
		background: rgba(0, 0, 0, 0.38);
		border-color: rgba(255, 255, 255, 0.09);
	}

	body div.CustomHWDiv div.RapidProgressModal div.RapidWorkMeta {
		color: rgba(255, 245, 236, 0.9);
	}

	body div.CustomHWDiv div.RapidProgressModal div.RapidWorkDates {
		color: rgba(255, 245, 236, 0.74);
	}

	body div.CustomHWDiv div.RapidProgressModal button.RapidWorkFileBtn {
		background: rgba(255, 255, 255, 0.06);
		border-color: rgba(255, 255, 255, 0.14);
		color: var(--accent-text);
	}

	body div.CustomHWDiv div.RapidProgressModal button.RapidWorkFileBtn:hover:not(:disabled) {
		background: rgba(255, 255, 255, 0.13);
		border-color: rgba(255, 255, 255, 0.32);
	}

	body div.CustomHWDiv div.RapidProgressModal div.RapidReadyStats,
	body div.CustomHWDiv div.RapidProgressModal div.RapidSummaryStatsText {
		color: rgba(255, 245, 236, 0.86);
	}

	body div.CustomHWDiv div.RapidProgressModal div.RapidWorkMarkCallout {
		background: rgba(34, 170, 144, 0.16);
	}

	body div.CustomHWDiv div.RapidProgressModal span.RapidWorkMarkLabel {
		color: #7ee3c3;
	}

	body div.CustomHWDiv div.RapidProgressModal div.dropdown-list.RapidMarkPickerList,
	body > div.dropdown-list.RapidMarkPickerList {
		background: rgba(32, 32, 32, 0.96);
		border-color: rgba(255, 255, 255, 0.14);
		box-shadow: 0 12px 30px rgba(0, 0, 0, 0.5);
	}

	body div.CustomHWDiv div.RapidProgressModal div.dropdown-list.RapidMarkPickerList > div,
	body > div.dropdown-list.RapidMarkPickerList > div {
		color: var(--accent-text);
	}

	body div.CustomHWDiv div.RapidProgressModal div.dropdown-list.RapidMarkPickerList > div:hover,
	body > div.dropdown-list.RapidMarkPickerList > div:hover {
		background: rgba(34, 170, 144, 0.22);
		color: #6ee7ce;
	}

	body div.CustomHWDiv div.RapidProgressModal div.dropdown-list.RapidMarkPickerList > div.is-selected,
	body > div.dropdown-list.RapidMarkPickerList > div.is-selected {
		background: #22aa90;
		color: #ffffff;
	}

	body div.CustomHWDiv div.RapidProgressModal div.RapidWorkReasonBox {
		background: rgba(210, 153, 34, 0.16);
		border-color: rgba(243, 200, 106, 0.4);
	}

	body div.CustomHWDiv div.RapidProgressModal div.RapidWorkReasonTitle {
		color: #f3c86a;
	}

	body div.CustomHWDiv div.RapidProgressModal div.RapidWorkErrorBox {
		background: rgba(255, 128, 128, 0.14);
		border-color: rgba(255, 128, 128, 0.4);
	}

	body div.CustomHWDiv div.RapidProgressModal div.RapidWorkErrorTitle,
	body div.CustomHWDiv div.RapidProgressModal span.RapidSummaryErrorMsg {
		color: var(--accent-red);
	}

	body div.CustomHWDiv div.RapidProgressModal span.RapidSkipSlider {
		background: rgba(255, 255, 255, 0.22);
	}

	body div.CustomHWDiv div.RapidProgressModal div.RapidTimeScaleGroup {
		background: rgba(255, 255, 255, 0.06);
		border-color: rgba(255, 255, 255, 0.12);
	}

	body div.CustomHWDiv div.RapidProgressModal button.RapidTimeScaleBtn {
		color: rgba(255, 245, 236, 0.78);
	}

	body div.CustomHWDiv div.RapidProgressModal button.RapidTimeScaleBtn:hover:not(:disabled):not(.is-active) {
		background: rgba(255, 255, 255, 0.1);
		color: var(--accent-text);
	}

	body div.CustomHWDiv div.RapidProgressModal button.RapidTimeScaleBtn.is-active {
		background: #22aa90;
		color: #ffffff;
	}

	body div.CustomHWDiv div.RapidProgressModal button.RapidCtrlBtn.is-pause {
		background: var(--accent-1);
		color: var(--accent-text);
		border-color: rgba(255, 255, 255, 0.16);
	}

	body div.CustomHWDiv div.RapidProgressModal button.RapidCtrlBtn.is-pause:hover:not(:disabled) {
		background: var(--accent-5);
	}

	body div.CustomHWDiv div.RapidProgressModal button.RapidCtrlBtn.is-pause img {
		filter: none !important;
	}
	
	body div.CustomHWDiv div.RapidWindow .dropdown-list,
	body > div.dropdown-list.RapidDropdownList {
		background: var(--accent-3);
	}
	
	
	.presents .number__presents .dropdown-list {
		backdrop-filter: brightness(2) blur(12px);
	}

	body div.TrustedManagerModal {
		background: var(--accent-2);
		color: var(--accent-text);
		border: 1px solid rgba(255, 255, 255, 0.1);
	}

	body div.TrustedManagerHeader,
	body div.TrustedManagerAddSection {
		border-color: rgba(255, 255, 255, 0.1);
	}

	body div.TrustedManagerModal span.TrustedManagerCount {
		background: rgba(34, 170, 144, 0.22);
		color: #6ee7ce;
	}

	body div.TrustedManagerModal button.TrustedManagerClose img {
		filter: none !important;
	}

	body div.TrustedManagerModal button.TrustedManagerClose:hover {
		background: rgba(255, 255, 255, 0.1);
	}

	body div.TrustedManagerModal input.TrustedManagerAddInput {
		background: var(--accent-input-bg);
		color: var(--accent-text);
		border-color: rgba(255, 255, 255, 0.16);
	}

	body div.TrustedManagerModal div.TrustedManagerItem {
		background: var(--accent-1);
		border-color: rgba(255, 255, 255, 0.1);
		color: var(--accent-text);
	}

	body div.TrustedManagerModal button.TrustedManagerRemoveBtn {
		background: rgba(255, 128, 128, 0.14);
		border-color: rgba(255, 128, 128, 0.35);
		color: var(--accent-red);
	}

	body div.TrustedManagerModal button.TrustedManagerRemoveBtn:hover:not(:disabled) {
		background: rgba(255, 128, 128, 0.26);
	}

	body > div.dropdown-list.TrustedManagerDropdownList,
	div.dropdown-list.TrustedManagerDropdownList {
		background: rgba(32, 32, 32, 0.97);
		border-color: rgba(255, 255, 255, 0.14);
		box-shadow: 0 12px 30px rgba(0, 0, 0, 0.5);
	}

	body > div.dropdown-list.TrustedManagerDropdownList > div,
	div.dropdown-list.TrustedManagerDropdownList > div {
		color: var(--accent-text);
	}

	body > div.dropdown-list.TrustedManagerDropdownList > div:hover,
	div.dropdown-list.TrustedManagerDropdownList > div:hover {
		background: rgba(34, 170, 144, 0.22);
		color: #6ee7ce;
	}

	body > div.dropdown-list.SyncDropdownList,
	div.dropdown-list.SyncDropdownList {
		background: rgba(32, 32, 32, 0.97);
		border-color: rgba(255, 255, 255, 0.14);
		box-shadow: 0 12px 30px rgba(0, 0, 0, 0.5);
	}

	body > div.dropdown-list.SyncDropdownList > div,
	div.dropdown-list.SyncDropdownList > div {
		color: var(--accent-text);
	}

	body > div.dropdown-list.SyncDropdownList > div:hover,
	div.dropdown-list.SyncDropdownList > div:hover {
		background: rgba(34, 170, 144, 0.22);
		color: #6ee7ce;
	}

	body > div.dropdown-list.SyncDropdownList > div img.dropdown-option-icon,
	div.dropdown-list.SyncDropdownList > div img.dropdown-option-icon {
		filter: none;
	}

	body > div.dropdown-list.SyncDropdownList > div:hover img.dropdown-option-icon,
	div.dropdown-list.SyncDropdownList > div:hover img.dropdown-option-icon {
		filter: brightness(1.15);
	}

	body > div.dropdown-list.SyncDropdownList > div[data-type="info"],
	div.dropdown-list.SyncDropdownList > div[data-type="info"],
	body > div.dropdown-list.SyncDropdownList > div[data-type="info"]:hover,
	div.dropdown-list.SyncDropdownList > div[data-type="info"]:hover {
		color: rgba(255, 245, 236, 0.72);
		border-bottom-color: rgba(255, 255, 255, 0.1);
		background: transparent;
	}

	body > div.dropdown-list.SyncDropdownList > div[data-type="info"][data-status="ok"],
	div.dropdown-list.SyncDropdownList > div[data-type="info"][data-status="ok"],
	body > div.dropdown-list.SyncDropdownList > div[data-type="info"][data-status="ok"]:hover,
	div.dropdown-list.SyncDropdownList > div[data-type="info"][data-status="ok"]:hover {
		color: #6ee7ce;
	}

	body > div.dropdown-list.SyncDropdownList > div[data-type="info"][data-status="error"],
	div.dropdown-list.SyncDropdownList > div[data-type="info"][data-status="error"],
	body > div.dropdown-list.SyncDropdownList > div[data-type="info"][data-status="error"]:hover,
	div.dropdown-list.SyncDropdownList > div[data-type="info"][data-status="error"]:hover {
		color: var(--accent-red);
	}

	body > div.dropdown-list.SyncDropdownList > div.is-disabled:hover,
	div.dropdown-list.SyncDropdownList > div.is-disabled:hover {
		background: transparent;
		color: var(--accent-text);
	}

	body > div.dropdown-list.SyncDropdownList > div.is-disabled:hover img.dropdown-option-icon,
	div.dropdown-list.SyncDropdownList > div.is-disabled:hover img.dropdown-option-icon {
		filter: none;
	}

	body div.PromptEditor div.Content {
		background: var(--accent-2);
		color: var(--accent-text);
		border-color: rgba(255, 255, 255, 0.14);
		box-shadow: 0 24px 64px rgba(0, 0, 0, 0.6);
	}

	body div.PromptEditor div.Content div.Title {
		border-bottom-color: rgba(255, 255, 255, 0.12);
	}

	body div.PromptEditor div.Content div.Title img {
		filter: none;
	}

	body div.PromptEditor div.Content div.Title img:hover {
		background: rgba(255, 255, 255, 0.1);
	}

	body div.PromptEditor div.RunVariants button.Variant {
		background: var(--accent-1);
		color: var(--accent-text);
		border-color: rgba(255, 255, 255, 0.12);
	}

	body div.PromptEditor div.RunVariants button.Variant:hover:not(:disabled) {
		background: rgba(34, 170, 144, 0.16);
		border-color: rgba(84, 177, 141, 0.55);
	}

	body div.PromptEditor span.PromptVariantBadge {
		background: rgba(255, 255, 255, 0.08);
		color: rgba(255, 245, 236, 0.72);
	}

	body div.PromptEditor span.PromptVariantBadge.is-custom {
		background: rgba(34, 170, 144, 0.22);
		color: #7ee3c3;
	}

	body div.PromptEditor div.PromptTokenPalette {
		background: var(--accent-1);
		border-color: rgba(255, 255, 255, 0.1);
	}

	body div.PromptEditor button.PromptPaletteChip.is-student,
	body div.PromptEditor span.PromptToken.is-student,
	body div.PromptEditor span.PromptPreviewValue.is-student {
		background: rgba(34, 170, 144, 0.2);
		border-color: rgba(84, 177, 141, 0.45);
		color: #7ee3c3;
	}

	body div.PromptEditor button.PromptPaletteChip.is-stats,
	body div.PromptEditor span.PromptToken.is-stats,
	body div.PromptEditor span.PromptPreviewValue.is-stats {
		background: rgba(59, 130, 246, 0.2);
		border-color: rgba(96, 165, 250, 0.45);
		color: #93c5fd;
	}

	body div.PromptEditor button.PromptPaletteChip.is-settings,
	body div.PromptEditor span.PromptToken.is-settings,
	body div.PromptEditor span.PromptPreviewValue.is-settings {
		background: rgba(210, 153, 34, 0.22);
		border-color: rgba(243, 200, 106, 0.5);
		color: #f3c86a;
	}

	body div.PromptEditor div.PromptRichEditor {
		background: var(--accent-input-bg);
		color: var(--accent-text);
		border-color: rgba(255, 255, 255, 0.16);
	}

	body div.PromptEditor button.PromptTokenRemove:hover {
		background: rgba(255, 128, 128, 0.22);
		color: var(--accent-red);
	}

	body div.PromptEditor div.PromptPreviewBox {
		background: rgba(255, 255, 255, 0.03);
		border-color: rgba(255, 255, 255, 0.14);
	}

	body div.PromptEditor div.PromptEditorFooter {
		border-top-color: rgba(255, 255, 255, 0.1);
	}

	body div.PromptEditor button.PromptResetBtn {
		background: rgba(255, 128, 128, 0.14);
		border-color: rgba(255, 128, 128, 0.35);
		color: var(--accent-red);
	}

	body div.PromptEditor button.PromptResetBtn:hover:not(:disabled) {
		background: rgba(255, 128, 128, 0.24);
	}

	body div.PromptEditor button.PromptSecondaryBtn {
		color: rgba(255, 245, 236, 0.78);
		border-color: rgba(255, 255, 255, 0.18);
	}

	body div.PromptEditor button.PromptSecondaryBtn:hover:not(:disabled) {
		background: rgba(255, 255, 255, 0.08);
		color: var(--accent-text);
	}

	body div.PromptEditor div.PromptUidError {
		background: rgba(255, 128, 128, 0.1);
		border-color: rgba(255, 128, 128, 0.35);
	}

	body div.PromptEditor h4.PromptUidErrorTitle {
		color: var(--accent-red);
	}

	body div.PromptEditor input.PromptManageSearch {
		background: var(--accent-input-bg);
		color: var(--accent-text);
		border-color: rgba(255, 255, 255, 0.16);
	}

	body div.PromptEditor div.PromptManageItem {
		background: var(--accent-1);
		border-color: rgba(255, 255, 255, 0.1);
		color: var(--accent-text);
	}

	body div.PromptEditor span.PromptManageCurrentTag {
		background: rgba(34, 170, 144, 0.22);
		color: #7ee3c3;
	}

	body div.PromptEditor button.PromptManageEditBtn {
		background: rgba(34, 170, 144, 0.18);
		border-color: rgba(84, 177, 141, 0.45);
		color: #7ee3c3;
	}

	body div.PromptEditor button.PromptManageEditBtn:hover:not(:disabled) {
		background: rgba(34, 170, 144, 0.28);
	}

	body div.PromptEditor button.PromptManageDeleteBtn {
		background: rgba(255, 128, 128, 0.14);
		border-color: rgba(255, 128, 128, 0.35);
		color: var(--accent-red);
	}

	body div.PromptEditor button.PromptManageDeleteBtn:hover:not(:disabled) {
		background: rgba(255, 128, 128, 0.24);
	}

	body div.PromptEditor div.PromptManageEmpty {
		border-color: rgba(255, 255, 255, 0.16);
	}
	
`

const IFrameDarkCssPatch = `
	* {color: white}
	::-webkit-scrollbar-track {
		background: #333333;
		width: 6px;
		border-radius: 10px;
	}

	::-webkit-scrollbar-thumb:hover {
	  background: #9b9b9b;
	}
`


