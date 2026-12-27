(() => {
	let lastSelectedCard = undefined;
	let lastCardLength = undefined;
	let lastCardIndex = undefined;
	let reviewsPromise = null;
	let activeReviewInfo = null;
	let activeModalCleanup = null;

	function GetReviews(forceReload = false) {
		if (!reviewsPromise || forceReload) {
			const request = (async () => {
				try {
					return await fetcher('https://omni.top-academy.ru/students/get-review-queue', 'POST', null);
				} catch (e) {
					if (reviewsPromise === request) reviewsPromise = null;
					throw e;
				}
			})();
			reviewsPromise = request;
		}
		return reviewsPromise;
	}

	function readDisplayedCardMeta() {
		const targetDiv = find('section.review-card-panel.ng-scope') || find('section.review-card-panel');
		if (!targetDiv) return null;
		const targetTags = [...targetDiv.findAll('div.review-student-tags span')];
		return {
			studentName: targetDiv.find('div.review-student-main > h2')?.textContent?.trim() || '',
			groupName: targetTags[0]?.textContent?.trim() || '',
			subjectName: targetTags[1]?.textContent?.trim() || ''
		};
	}

	function computeStudId(review) {
		if (!review || typeof GetStudentID !== 'function') return null;
		const cityId = typeof lastCityId !== 'undefined' ? lastCityId : null;
		if (cityId === null || cityId === undefined) return null;
		try {
			return GetStudentID(cityId, review.student_id, review.student_name);
		} catch (_) {
			return null;
		}
	}

	function isReviewMatchingMeta(review, meta) {
		if (!review || !meta || !meta.studentName) return false;
		if (String(review.student_name || '').trim() !== meta.studentName) return false;
		if (meta.groupName && String(review.group_name || '').trim() !== meta.groupName) return false;
		if (meta.subjectName && String(review.subject_name || '').trim() !== meta.subjectName) return false;
		return true;
	}

	window.LoadPromptsData = () => {
		if (!location.href.includes('students/comment')) {
			lastSelectedCard = undefined;
			lastCardLength = undefined;
			lastCardIndex = undefined;
			reviewsPromise = null;
			activeReviewInfo = null;
			return;
		}

		const allCards = [...findAll('.review-workspace .review-queue-item')];
		const currentReviewCard = find('.review-workspace .review-queue-item.is-selected');

		GetReviews(lastCardLength !== allCards.length)
			.catch(e => console.error('Не удалось загрузить очередь:', e));

		lastCardLength = allCards.length;
		if (allCards.length === 0 || !currentReviewCard) {
			activeReviewInfo = null;
			return;
		}

		lastCardIndex = allCards.indexOf(currentReviewCard);
		lastSelectedCard = currentReviewCard;

		CheckAndLoadActiveCard().catch(e => console.error(e));
	};

	window.GetActiveReviewInfo = async () => {
		const meta = readDisplayedCardMeta();
		if (activeReviewInfo && meta && isReviewMatchingMeta(activeReviewInfo.review, meta)) {
			const studId = activeReviewInfo.studId || computeStudId(activeReviewInfo.review);
			activeReviewInfo = { review: activeReviewInfo.review, studId };
			return activeReviewInfo;
		}

		if (!location.href.includes('students/comment') || !meta) return null;

		try {
			const reviewsRes = await GetReviews();
			if (!reviewsRes?.ok || !Array.isArray(reviewsRes?.data?.items)) return null;
			const items = reviewsRes.data.items;

			let match =
				typeof lastCardIndex === 'number' && lastCardIndex >= 0
					? items[lastCardIndex]
					: null;

			if (!isReviewMatchingMeta(match, meta)) {
				match = items.find((item) => isReviewMatchingMeta(item, meta)) || null;
			}

			if (!match) return null;
			activeReviewInfo = { review: match, studId: computeStudId(match) };
			return activeReviewInfo;
		} catch (_) {
			return null;
		}
	};

	async function CheckAndLoadActiveCard() {
		let reviews = await GetReviews();
		if (!reviews?.ok) return;
		const items = reviews.data?.items;
		if (!Array.isArray(items)) return;

		const meta = readDisplayedCardMeta();
		if (!meta) return;

		const targetReview = items[lastCardIndex];

		if (!meta.studentName || String(targetReview?.student_name || '').trim() !== meta.studentName) {
			RemoveIcons(1);
			return;
		}
		if (!meta.groupName || String(targetReview?.group_name || '').trim() !== meta.groupName) {
			RemoveIcons(2);
			return;
		}
		if (!meta.subjectName || String(targetReview?.subject_name || '').trim() !== meta.subjectName) {
			RemoveIcons(3);
			return;
		}

		const studId = computeStudId(targetReview);
		activeReviewInfo = { review: targetReview, studId };
		CreateIcons(targetReview, studId);
	}

	async function CreateIcons(review, studId) {
		const placement = find('section.review-card-panel section.review-editor');
		if (!placement || placement.find('.OT_promptEditorButton')) return;

		placement.insertAdjacentHTML(
			'beforeend',
			`<img class="OT_promptEditorButton" src="${escapeHtml(getIcon('icons/stylus.svg'))}" title="Редактировать промпт">`
		);
		const editorButton = placement.find('.OT_promptEditorButton');
		editorButton.onclick = () => {
			const info = activeReviewInfo || { review, studId: studId || computeStudId(review) };
			OpenPromptEditor(info.review, info.studId);
		};
	}

	function serializeNodes(nodeList) {
		let out = '';
		let hasContent = false;
		const nodes = Array.from(nodeList);
		const BLOCK_TAGS = new Set(['DIV', 'P', 'LI']);

		function isSingleBr(el) {
			return (
				el.childNodes.length === 1 &&
				el.childNodes[0].nodeType === Node.ELEMENT_NODE &&
				el.childNodes[0].tagName === 'BR'
			);
		}

		function walk(list, insideBlock = false) {
			for (let i = 0; i < list.length; i++) {
				const node = list[i];

				if (node.nodeType === Node.TEXT_NODE) {
					const text = node.nodeValue
						.replace(/\u200B/g, '')
						.replace(/\u00A0/g, ' ');
					if (text.length > 0) {
						out += text;
						hasContent = true;
					}
					continue;
				}

				if (node.nodeType !== Node.ELEMENT_NODE) continue;

				if (node.classList.contains('PromptToken')) {
					const key = node.dataset.token;
					if (key) {
						out += `{{${key}}}`;
						hasContent = true;
					}
					continue;
				}

				if (node.tagName === 'BR') {
					const isLast = i === list.length - 1;
					const isTrailingSentinel = isLast && (insideBlock || !hasContent);
					if (!isTrailingSentinel) {
						out += '\n';
						hasContent = true;
					}
					continue;
				}

				if (BLOCK_TAGS.has(node.tagName)) {
					if (hasContent) {
						out += '\n';
					}
					hasContent = true;
					if (!isSingleBr(node)) {
						walk(Array.from(node.childNodes), true);
					}
					continue;
				}

				walk(Array.from(node.childNodes), insideBlock);
			}
		}

		walk(nodes, false);
		return out;
	}

	function serializeEditor(editorEl) {
		return serializeNodes(editorEl.childNodes);
	}

	function buildTokenChipHtml(def, ctx) {
		const currentVal = String(def.resolve(ctx) ?? '').trim();
		const titleText = currentVal
			? `${def.hint} (сейчас: ${currentVal})`
			: `${def.hint} (сейчас: —)`;
		return `<span class="PromptToken is-${escapeHtml(def.group)}" contenteditable="false" draggable="true" data-token="${escapeHtml(def.key)}" title="${escapeHtml(titleText)}"><span class="PromptTokenText">${escapeHtml(def.label)}</span><button type="button" class="PromptTokenRemove" tabindex="-1" title="Удалить параметр">×</button></span>`;
	}

	function bindTokenChipEvents(chip, onRemove, onDragStart, onDragEnd) {
		const tokenKey = chip.dataset.token;
		const removeBtn = chip.find('button.PromptTokenRemove');
		if (removeBtn) {
			removeBtn.addEventListener('mousedown', (e) => {
				e.preventDefault();
				e.stopPropagation();
			});
			removeBtn.addEventListener('click', (e) => {
				e.preventDefault();
				e.stopPropagation();
				if (typeof onRemove === 'function') onRemove(chip);
			});
		}

		chip.addEventListener('dragstart', (e) => {
			if (typeof onDragStart === 'function') onDragStart(e, chip, tokenKey);
		});
		chip.addEventListener('dragend', () => {
			if (typeof onDragEnd === 'function') onDragEnd(chip);
		});
	}

	function createTokenChipElement(key, ctx, onRemove, onDragStart, onDragEnd) {
		const def = PromptTokens.BY_KEY[key];
		if (!def) return null;

		const holder = document.createElement('div');
		holder.innerHTML = buildTokenChipHtml(def, ctx);
		const chip = holder.firstElementChild;
		if (!chip) return null;

		bindTokenChipEvents(chip, onRemove, onDragStart, onDragEnd);
		return chip;
	}

	function notify(text, ms = 2500) {
		if (typeof Toast !== 'undefined' && typeof Toast.create === 'function') {
			Toast.create(text, ms, {});
		}
	}

	function closeActiveModal() {
		if (typeof activeModalCleanup === 'function') {
			const cleanup = activeModalCleanup;
			activeModalCleanup = null;
			cleanup();
		}
		const existing = document.querySelectorAll('div.PromptEditor');
		existing.forEach((el) => el.remove());
	}

	function OpenPromptEditor(review, studId) {
		if (typeof PromptTokens === 'undefined') {
			notify('Модуль PromptTokens не загружен', 3000);
			return;
		}

		if (typeof PromptHelperManager === 'undefined') {
			notify('Модуль PromptHelperManager не загружен', 3000);
			return;
		}

		closeActiveModal();

		const resolvedStudId = studId || computeStudId(review);
		const studentName = String(review?.student_name || 'Ученик').trim();
		const baseCtx = PromptTokens.extractContext(review, { readDomMetrics: true });
		let activeCtx = baseCtx;

		let currentMode = null; // 'global' | 'single'
		let returnView = 'choose'; // 'choose' | 'manage'
		let activeEditTarget = null; // { studId, studentName, groupName, subjectName, isCurrentCard }
		let allManagedEntries = [];
		let savedRange = null;
		let activeDrag = null; // { source: 'palette'|'editor', key: string, sourceEl: HTMLElement|null }
		let currentDropRange = null;
		let hasGlobalCustom = false;
		let hasStudentCustom = false;
		let studentPromptCount = 0;

		const paletteChipsHtml = PromptTokens.DEFINITIONS.map(
			(def) => `
				<button type="button" class="PromptPaletteChip is-${escapeHtml(def.group)}" draggable="true" data-token="${escapeHtml(def.key)}">${escapeHtml(def.label)}</button>
			`
		).join('');

		const Win = document.createElement('div');
		Win.className = 'PromptEditor VariationChoose';
		const code = `
			<div class="Content">
				<div class="Title">
					<img id="GoBack" src="${escapeHtml(getIcon('icons/arrow_left.svg'))}" alt="Назад" title="Назад">
					<h3 id="EDTR">Редактор промптов</h3>
					<div class="PromptTitleActions">
						<img id="ToggleFullscreen" src="${escapeHtml(getIcon('icons/fullscreen.svg'))}" alt="На весь экран" title="Переключить полный экран">
						<img id="CloseThis" src="${escapeHtml(getIcon('icons/close.svg'))}" alt="Закрыть" title="Закрыть">
					</div>
				</div>

				<div class="PromptUidError">
					<h4 class="PromptUidErrorTitle">Не получен UID преподавателя</h4>
					<p class="PromptUidErrorText">Не удалось получить TeacherUID — без него невозможно открыть управление промптами и загрузить сохранённые шаблоны. Дождитесь загрузки профиля или обновите страницу.</p>
					<button type="button" class="PromptSaveBtn PromptUidRetryBtn">Повторить</button>
				</div>

				<div class="RunVariants">
					<button type="button" class="Variant Global">
						<div class="PromptVariantMain">
							<span class="PromptVariantTitle">Редактировать общий промпт</span>
							<span class="PromptVariantDesc">Используется всеми учениками, у которых нет индивидуального промпта.</span>
						</div>
						<span class="PromptVariantBadge is-default">Стандартный</span>
					</button>

					<button type="button" class="Variant Single">
						<div class="PromptVariantMain">
							<span class="PromptVariantTitle">Редактировать промпт для этого ученика</span>
							<span class="PromptVariantDesc">${escapeHtml(studentName)}</span>
						</div>
						<span class="PromptVariantBadge is-default">Использует общий</span>
					</button>

					<button type="button" class="Variant Manage">
						<div class="PromptVariantMain">
							<span class="PromptVariantTitle">Управление индивидуальными промптами</span>
							<span class="PromptVariantDesc">Просмотр, редактирование и удаление всех индивидуальных промптов</span>
						</div>
						<span class="PromptVariantBadge is-default">0 шт.</span>
					</button>
				</div>

				<div class="PromptManagerView">
					<div class="PromptManageToolbar">
						<input type="search" class="PromptManageSearch" placeholder="Поиск по ученику, группе или тексту...">
						<span class="PromptManageCount">Всего: 0</span>
					</div>
					<div class="PromptManageList"></div>
				</div>

				<div class="Editor">
					<span class="PromptEditorSubtitle"></span>

					<div class="PromptTokenPalette">
						<div class="PromptPaletteLabel">Перетащите параметр в текст или кликните для вставки:</div>
						<div class="PromptPaletteItems">
							${paletteChipsHtml}
							<span class="PromptPaletteEmpty" style="display: none">Все параметры уже добавлены в промпт</span>
						</div>
					</div>

					<div class="PromptEditorWorkspace">
						<div class="PromptRichEditorWrap">
							<div class="PromptRichEditor" contenteditable="true" spellcheck="true" data-placeholder="Введите текст промпта и перетащите параметры сверху..."></div>
							<div class="PromptDropCaret"></div>
						</div>

						<div class="PromptPreviewBox">
							<div class="PromptPreviewHeader">Предпросмотр для: ${escapeHtml(studentName)}</div>
							<div class="PromptPreviewBody"></div>
						</div>
					</div>

					<div class="PromptEditorFooter">
						<div class="PromptFooterLeft">
							<button type="button" class="PromptResetBtn">Сбросить</button>
						</div>
						<div class="PromptFooterRight">
							<button type="button" class="PromptSecondaryBtn">Назад</button>
							<button type="button" class="PromptSaveBtn">Сохранить</button>
						</div>
					</div>
				</div>
			</div>
		`;

		Win.innerHTML = code;
		document.body.appendChild(Win);

		const goBackBtn = Win.find('img#GoBack');
		const heading = Win.find('h3#EDTR');
		const fullscreenBtn = Win.find('img#ToggleFullscreen');
		const closeBtn = Win.find('img#CloseThis');
		const uidRetryBtn = Win.find('button.PromptUidRetryBtn');
		const globalVariantBtn = Win.find('button.Variant.Global');
		const globalBadge = globalVariantBtn.find('span.PromptVariantBadge');
		const singleVariantBtn = Win.find('button.Variant.Single');
		const singleBadge = singleVariantBtn.find('span.PromptVariantBadge');
		const manageVariantBtn = Win.find('button.Variant.Manage');
		const manageBadge = manageVariantBtn.find('span.PromptVariantBadge');
		const managerSearch = Win.find('input.PromptManageSearch');
		const managerCount = Win.find('span.PromptManageCount');
		const managerList = Win.find('div.PromptManageList');
		const editorView = Win.find('div.Editor');
		const modeSubtitle = Win.find('span.PromptEditorSubtitle');
		const paletteEmptyEl = Win.find('span.PromptPaletteEmpty');
		const paletteButtons = [];
		const editorWrap = Win.find('div.PromptRichEditorWrap');
		const editorEl = Win.find('div.PromptRichEditor');
		const dropCaret = Win.find('div.PromptDropCaret');
		const previewHeader = Win.find('div.PromptPreviewHeader');
		const previewBody = Win.find('div.PromptPreviewBody');
		const resetBtn = Win.find('div.PromptEditorFooter button.PromptResetBtn');
		const cancelBtn = Win.find('div.PromptEditorFooter button.PromptSecondaryBtn');
		const saveBtn = Win.find('div.PromptEditorFooter button.PromptSaveBtn');

		function updateFullscreenButton() {
			const isFs = Win.classList.contains('is-fullscreen');
			fullscreenBtn.src = getIcon(isFs ? 'icons/fullscreen_close.svg' : 'icons/fullscreen.svg');
			fullscreenBtn.title = isFs ? 'Свернуть из полного экрана' : 'Переключить полный экран';
		}

		fullscreenBtn.onclick = () => {
			Win.classList.toggle('is-fullscreen');
			updateFullscreenButton();
		};

		function showUidMissingView() {
			currentMode = null;
			hideDropCaret();
			heading.textContent = 'Редактор промптов';
			editorView.classList.remove('Visible');
			Win.classList.remove('VariationChoose', 'ManageMode');
			Win.classList.add('UidMissing');
		}

		function isMissingUidError(err) {
			return err?.code === 'TEACHER_UID_MISSING';
		}

		function updatePaletteTooltips() {
			for (const { btn, def } of paletteButtons) {
				const currentVal = String(def.resolve(activeCtx) ?? '').trim();
				btn.title = currentVal
					? `${def.hint} (сейчас: ${currentVal})`
					: `${def.hint} (сейчас: —)`;
			}
		}

		function updatePreviewHeader() {
			if (currentMode === 'single' && activeEditTarget) {
				const targetName = activeEditTarget.studentName || 'Ученик';
				previewHeader.textContent = activeEditTarget.isCurrentCard
					? `Предпросмотр для: ${targetName}`
					: `Предпросмотр для: ${targetName} · метрики подставятся на карточке ученика`;
			} else {
				previewHeader.textContent = `Предпросмотр для: ${studentName}`;
			}
		}

		function hideDropCaret() {
			dropCaret.style.display = 'none';
			editorEl.classList.remove('is-dragover');
			currentDropRange = null;
		}

		function showDropCaret(range) {
			if (!range) {
				hideDropCaret();
				return;
			}

			let rect = null;
			const rects = range.getClientRects();
			if (rects && rects.length > 0) {
				rect = rects[0];
			} else {
				const marker = document.createElement('span');
				marker.textContent = '\u200B';
				const probe = range.cloneRange();
				try {
					probe.insertNode(marker);
					const mRect = marker.getBoundingClientRect();
					if (mRect && mRect.height > 0) {
						rect = mRect;
					}
					marker.remove();
				} catch (_) {
					marker.remove();
				}
			}

			const wrapRect = editorWrap.getBoundingClientRect();
			if (!rect) {
				const edRect = editorEl.getBoundingClientRect();
				dropCaret.style.left = `${edRect.left - wrapRect.left + 12}px`;
				dropCaret.style.top = `${edRect.top - wrapRect.top + 12}px`;
				dropCaret.style.height = '20px';
			} else {
				const height = Math.max(18, rect.height || 20);
				const top = rect.top - wrapRect.top;
				const left = rect.left - wrapRect.left;
				dropCaret.style.left = `${Math.max(0, left)}px`;
				dropCaret.style.top = `${Math.max(0, top)}px`;
				dropCaret.style.height = `${height}px`;
			}
			dropCaret.style.display = 'block';
		}

		function isRangeInsideEditor(range) {
			if (!range) return false;
			return editorEl === range.commonAncestorContainer || editorEl.contains(range.commonAncestorContainer);
		}

		function saveCurrentSelection() {
			const sel = window.getSelection();
			if (!sel || sel.rangeCount === 0) return;
			const range = sel.getRangeAt(0);
			if (isRangeInsideEditor(range)) {
				savedRange = range.cloneRange();
			}
		}

		function getInsertionRange() {
			const sel = window.getSelection();
			if (sel && sel.rangeCount > 0) {
				const current = sel.getRangeAt(0);
				if (isRangeInsideEditor(current)) {
					return current;
				}
			}
			if (savedRange && isRangeInsideEditor(savedRange)) {
				return savedRange.cloneRange();
			}
			const fallback = document.createRange();
			fallback.selectNodeContents(editorEl);
			fallback.collapse(false);
			return fallback;
		}

		function placeCaretAfterNode(node) {
			const range = document.createRange();
			range.setStartAfter(node);
			range.collapse(true);
			const sel = window.getSelection();
			if (sel) {
				sel.removeAllRanges();
				sel.addRange(range);
			}
			savedRange = range.cloneRange();
		}

		function handleChipRemove(chip) {
			const after = document.createRange();
			after.setStartAfter(chip);
			after.collapse(true);
			chip.remove();
			editorEl.focus();
			const sel = window.getSelection();
			if (sel) {
				sel.removeAllRanges();
				sel.addRange(after);
			}
			savedRange = after.cloneRange();
			updatePreview();
		}

		function handleChipDragStart(e, chip, tokenKey) {
			activeDrag = { source: 'editor', key: tokenKey, sourceEl: chip };
			e.dataTransfer.effectAllowed = 'move';
			e.dataTransfer.setData('application/x-omnitools-token', tokenKey);
			e.dataTransfer.setData('text/plain', `{{${tokenKey}}}`);
			requestAnimationFrame(() => {
				if (activeDrag && activeDrag.sourceEl === chip) {
					chip.classList.add('is-dragging');
				}
			});
		}

		function handleChipDragEnd(chip) {
			chip.classList.remove('is-dragging');
			hideDropCaret();
			activeDrag = null;
		}

		function bindChipEvents(chip) {
			bindTokenChipEvents(chip, handleChipRemove, handleChipDragStart, handleChipDragEnd);
		}

		function makeChip(key) {
			return createTokenChipElement(
				key,
				activeCtx,
				handleChipRemove,
				handleChipDragStart,
				handleChipDragEnd
			);
		}

		function getUsedTokenKeys() {
			const used = new Set();
			const tokens = editorEl.querySelectorAll('.PromptToken');
			for (const el of tokens) {
				const key = el.dataset.token;
				if (key) used.add(key);
			}
			return used;
		}

		function syncPaletteAvailability() {
			const used = getUsedTokenKeys();
			let remaining = 0;
			for (const { btn, def } of paletteButtons) {
				const isUsed = used.has(def.key);
				btn.classList.toggle('is-used', isUsed);
				btn.disabled = isUsed;
				btn.draggable = !isUsed;
				if (!isUsed) remaining++;
			}
			paletteEmptyEl.style.display = remaining === 0 ? '' : 'none';
		}

		function insertTokenAtRange(tokenKey, targetRange, options = {}) {
			const allowDuplicate = Boolean(options?.allowDuplicate);
			const chip = makeChip(tokenKey);
			if (!chip) return null;

			const range = targetRange ? targetRange.cloneRange() : getInsertionRange();
			if (!range.collapsed) {
				range.deleteContents();
			}
			if (!allowDuplicate && getUsedTokenKeys().has(tokenKey)) {
				return null;
			}
			range.insertNode(chip);
			editorEl.focus();
			placeCaretAfterNode(chip);
			updatePreview();
			return chip;
		}

		function getDropRangeFromPoint(clientX, clientY) {
			let range = null;
			if (typeof document.caretRangeFromPoint === 'function') {
				range = document.caretRangeFromPoint(clientX, clientY);
			} else if (typeof document.caretPositionFromPoint === 'function') {
				const pos = document.caretPositionFromPoint(clientX, clientY);
				if (pos) {
					range = document.createRange();
					range.setStart(pos.offsetNode, pos.offset);
					range.collapse(true);
				}
			}

			if (!range || (!editorEl.contains(range.startContainer) && range.startContainer !== editorEl)) {
				const endRange = document.createRange();
				endRange.selectNodeContents(editorEl);
				endRange.collapse(false);
				return endRange;
			}

			const containerEl =
				range.startContainer.nodeType === Node.ELEMENT_NODE
					? range.startContainer
					: range.startContainer.parentElement;

			const hitToken = containerEl?.closest?.('.PromptToken');
			if (hitToken && editorEl.contains(hitToken)) {
				const rect = hitToken.getBoundingClientRect();
				const snapped = document.createRange();
				if (clientX < rect.left + rect.width / 2) {
					snapped.setStartBefore(hitToken);
				} else {
					snapped.setStartAfter(hitToken);
				}
				snapped.collapse(true);
				return snapped;
			}

			range.collapse(true);
			return range;
		}

		function renderTemplateToEditor(template) {
			const segments = PromptTokens.parse(template);
			editorEl.innerHTML = segments
				.map((seg) => {
					if (seg.type === 'token') {
						const def = PromptTokens.BY_KEY[seg.key];
						return def ? buildTokenChipHtml(def, activeCtx) : '';
					}
					return seg.value ? escapeHtml(seg.value) : '';
				})
				.join('');
			editorEl.findAll('.PromptToken').forEach(bindChipEvents);
			savedRange = null;
			updatePreview();
		}

		function updatePreview() {
			syncPaletteAvailability();
			const template = serializeEditor(editorEl);
			const compiled = PromptTokens.compileSegments(template, activeCtx);

			if (!template.trim()) {
				previewBody.innerHTML = '<span class="PromptPreviewEmpty">Промпт пуст</span>';
				return;
			}

			previewBody.innerHTML = compiled
				.map((seg) => {
					if (seg.type === 'resolved') {
						return `<span class="PromptPreviewValue is-${escapeHtml(seg.group)}${seg.empty ? ' is-empty' : ''}" title="${escapeHtml(seg.label)}">${seg.empty ? '(пусто)' : escapeHtml(seg.value)}</span>`;
					}
					return escapeHtml(seg.value ?? '');
				})
				.join('');
		}

		function updateVariantBadges() {
			globalBadge.textContent = hasGlobalCustom ? 'Кастомный' : 'Стандартный';
			globalBadge.classList.toggle('is-custom', hasGlobalCustom);
			globalBadge.classList.toggle('is-default', !hasGlobalCustom);

			singleBadge.textContent = hasStudentCustom ? 'Индивидуальный' : 'Использует общий';
			singleBadge.classList.toggle('is-custom', hasStudentCustom);
			singleBadge.classList.toggle('is-default', !hasStudentCustom);

			manageBadge.textContent = `${studentPromptCount} шт.`;
			manageBadge.classList.toggle('is-custom', studentPromptCount > 0);
			manageBadge.classList.toggle('is-default', studentPromptCount === 0);

			if (!resolvedStudId) {
				singleVariantBtn.disabled = true;
				singleBadge.textContent = 'Недоступно';
				singleBadge.classList.remove('is-custom');
				singleBadge.classList.add('is-default');
			} else {
				singleVariantBtn.disabled = false;
			}

			if (currentMode === 'single') {
				const targetIsCurrent = activeEditTarget?.studId === resolvedStudId;
				resetBtn.disabled = targetIsCurrent ? !hasStudentCustom : false;
			} else if (currentMode === 'global') {
				resetBtn.disabled = false;
			}
		}

		async function refreshStorageStatus() {
			if (!PromptHelperManager.hasTeacherUID()) {
				showUidMissingView();
				return false;
			}
			try {
				const { global: g, students: all } = await PromptHelperManager.getAll();
				hasGlobalCustom = Boolean(g);
				allManagedEntries = Array.isArray(all) ? all : [];
				studentPromptCount = allManagedEntries.length;
				hasStudentCustom = Boolean(
					resolvedStudId && allManagedEntries.some((entry) => entry.studId === resolvedStudId)
				);
			} catch (err) {
				if (isMissingUidError(err)) {
					showUidMissingView();
					return false;
				}
				console.warn('Не удалось прочитать статус промптов:', err);
			}
			updateVariantBadges();
			return true;
		}

		function renderManagerList() {
			const query = managerSearch.value.trim().toLowerCase();
			const total = allManagedEntries.length;
			const filtered = query
				? allManagedEntries.filter((entry) => {
						const haystack = [
							entry.studentName,
							entry.groupName,
							entry.subjectName,
							entry.template
						]
							.join(' ')
							.toLowerCase();
						return haystack.includes(query);
					})
				: allManagedEntries;

			managerCount.textContent = query
				? `Найдено: ${filtered.length} из ${total}`
				: `Всего: ${total}`;

			if (filtered.length === 0) {
				const emptyText = total === 0
					? 'Индивидуальных промптов пока нет'
					: 'Ничего не найдено';
				managerList.innerHTML = `<div class="PromptManageEmpty">${escapeHtml(emptyText)}</div>`;
				return;
			}

			managerList.innerHTML = filtered
				.map((entry) => {
					const isCurrent = Boolean(resolvedStudId && entry.studId === resolvedStudId);
					const metaText = [entry.groupName, entry.subjectName].filter(Boolean).join(' · ');
					const snippet = PromptTokens.formatTemplateSnippet(entry.template, 140);
					return `
						<div class="PromptManageItem">
							<div class="PromptManageItemInfo">
								<div class="PromptManageItemNameRow">
									<span class="PromptManageItemName">${escapeHtml(entry.studentName ?? '')}</span>
									${isCurrent ? '<span class="PromptManageCurrentTag">текущий</span>' : ''}
								</div>
								${metaText ? `<span class="PromptManageItemMeta">${escapeHtml(metaText)}</span>` : ''}
								<div class="PromptManageItemSnippet">${escapeHtml(snippet)}</div>
							</div>
							<div class="PromptManageItemActions">
								<button type="button" class="PromptManageEditBtn">Редактировать</button>
								<button type="button" class="PromptManageDeleteBtn">Удалить</button>
							</div>
						</div>
					`;
				})
				.join('');

			managerList.findAll('div.PromptManageItem').forEach((item, idx) => {
				const entry = filtered[idx];
				const editBtn = item.find('button.PromptManageEditBtn');
				const deleteBtn = item.find('button.PromptManageDeleteBtn');

				editBtn.onclick = () => {
					const isCurrentCard = Boolean(resolvedStudId && entry.studId === resolvedStudId);
					openMode('single', {
						studId: entry.studId,
						studentName: entry.studentName,
						groupName: entry.groupName,
						subjectName: entry.subjectName,
						isCurrentCard,
						returnTo: 'manage'
					});
				};

				deleteBtn.onclick = async () => {
					deleteBtn.disabled = true;
					try {
						await PromptHelperManager.clearStudentPrompt(entry.studId);
						notify('Индивидуальный промпт удалён');
						await refreshManagerEntries();
					} catch (err) {
						if (isMissingUidError(err)) {
							showUidMissingView();
							return;
						}
						console.error('Ошибка удаления индивидуального промпта:', err);
						notify('Не удалось удалить промпт', 3000);
						deleteBtn.disabled = false;
					}
				};
			});
		}

		async function refreshManagerEntries() {
			if (!PromptHelperManager.hasTeacherUID()) {
				showUidMissingView();
				return false;
			}
			try {
				const entries = await PromptHelperManager.getAllStudentPrompts();
				allManagedEntries = Array.isArray(entries) ? entries : [];
				studentPromptCount = allManagedEntries.length;
				if (resolvedStudId) {
					hasStudentCustom = allManagedEntries.some((e) => e.studId === resolvedStudId);
				}
				updateVariantBadges();
				renderManagerList();
				return true;
			} catch (err) {
				if (isMissingUidError(err)) {
					showUidMissingView();
					return false;
				}
				console.error('Ошибка загрузки списка промптов:', err);
				notify('Не удалось загрузить список индивидуальных промптов', 3000);
				return false;
			}
		}

		// Bind palette chip events
		for (const chipBtn of Win.findAll('div.PromptPaletteItems button.PromptPaletteChip')) {
			const def = PromptTokens.BY_KEY[chipBtn.dataset.token];
			if (!def) continue;

			chipBtn.addEventListener('mousedown', (e) => {
				e.preventDefault();
			});

			chipBtn.addEventListener('click', () => {
				insertTokenAtRange(def.key, getInsertionRange());
			});

			chipBtn.addEventListener('dragstart', (e) => {
				if (getUsedTokenKeys().has(def.key)) {
					e.preventDefault();
					return;
				}
				activeDrag = { source: 'palette', key: def.key, sourceEl: null };
				e.dataTransfer.effectAllowed = 'copy';
				e.dataTransfer.setData('application/x-omnitools-token', def.key);
				e.dataTransfer.setData('text/plain', `{{${def.key}}}`);
				chipBtn.classList.add('is-dragging');
			});

			chipBtn.addEventListener('dragend', () => {
				chipBtn.classList.remove('is-dragging');
				hideDropCaret();
				activeDrag = null;
			});

			paletteButtons.push({ btn: chipBtn, def });
		}
		updatePaletteTooltips();

		// Manager search
		managerSearch.addEventListener('input', renderManagerList);

		// Editor events
		editorEl.addEventListener('input', updatePreview);
		editorEl.addEventListener('keyup', saveCurrentSelection);
		editorEl.addEventListener('mouseup', saveCurrentSelection);
		editorEl.addEventListener('focus', saveCurrentSelection);

		const onSelectionChange = () => {
			saveCurrentSelection();
		};
		document.addEventListener('selectionchange', onSelectionChange);

		editorEl.addEventListener('dragover', (e) => {
			const hasTokenType =
				Boolean(activeDrag) ||
				(e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('application/x-omnitools-token'));
			if (!hasTokenType) return;

			e.preventDefault();
			if (e.dataTransfer) {
				e.dataTransfer.dropEffect = activeDrag?.source === 'editor' ? 'move' : 'copy';
			}
			editorEl.classList.add('is-dragover');
			currentDropRange = getDropRangeFromPoint(e.clientX, e.clientY);
			showDropCaret(currentDropRange);
		});

		editorEl.addEventListener('dragleave', (e) => {
			if (!editorEl.contains(e.relatedTarget) && !dropCaret.contains(e.relatedTarget)) {
				hideDropCaret();
			}
		});

		editorEl.addEventListener('drop', (e) => {
			const tokenKey =
				activeDrag?.key || e.dataTransfer?.getData('application/x-omnitools-token') || '';
			if (!tokenKey || !PromptTokens.BY_KEY[tokenKey]) {
				hideDropCaret();
				return;
			}

			e.preventDefault();
			const dropRange = currentDropRange || getDropRangeFromPoint(e.clientX, e.clientY);
			const dragInfo = activeDrag;
			hideDropCaret();
			activeDrag = null;

			if (dragInfo?.source === 'editor' && dragInfo.sourceEl) {
				dragInfo.sourceEl.classList.remove('is-dragging');
				if (
					dropRange.startContainer === dragInfo.sourceEl ||
					dragInfo.sourceEl.contains(dropRange.startContainer)
				) {
					return;
				}
				insertTokenAtRange(tokenKey, dropRange, { allowDuplicate: true });
				dragInfo.sourceEl.remove();
				updatePreview();
			} else {
				insertTokenAtRange(tokenKey, dropRange);
			}
		});

		editorEl.addEventListener('keydown', (e) => {
			if (e.key !== 'Backspace' && e.key !== 'Delete') return;
			const sel = window.getSelection();
			if (!sel || sel.rangeCount === 0 || !sel.isCollapsed) return;

			const range = sel.getRangeAt(0);
			const { startContainer, startOffset } = range;

			let adjacent = null;
			if (startContainer.nodeType === Node.ELEMENT_NODE) {
				const idx = e.key === 'Backspace' ? startOffset - 1 : startOffset;
				adjacent = startContainer.childNodes[idx] || null;
			} else if (startContainer.nodeType === Node.TEXT_NODE) {
				if (e.key === 'Backspace' && startOffset === 0) {
					adjacent = startContainer.previousSibling;
				} else if (e.key === 'Delete' && startOffset === startContainer.nodeValue.length) {
					adjacent = startContainer.nextSibling;
				}
			}

			if (adjacent && adjacent.nodeType === Node.ELEMENT_NODE && adjacent.classList.contains('PromptToken')) {
				e.preventDefault();
				adjacent.remove();
				saveCurrentSelection();
				updatePreview();
			}
		});

		function handleCopyCut(e, isCut) {
			const sel = window.getSelection();
			if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return;
			const range = sel.getRangeAt(0);
			if (!isRangeInsideEditor(range)) return;

			const fragment = range.cloneContents();
			if (!fragment.querySelector || !fragment.querySelector('.PromptToken')) return;

			const plain = serializeNodes(fragment.childNodes);
			e.clipboardData.setData('text/plain', plain);
			e.preventDefault();
			if (isCut) {
				range.deleteContents();
				saveCurrentSelection();
				updatePreview();
			}
		}

		editorEl.addEventListener('copy', (e) => handleCopyCut(e, false));
		editorEl.addEventListener('cut', (e) => handleCopyCut(e, true));

		editorEl.addEventListener('paste', (e) => {
			e.preventDefault();
			const text = e.clipboardData?.getData('text/plain') || '';
			if (!text) return;

			const range = getInsertionRange();
			range.deleteContents();
			const used = getUsedTokenKeys();

			const segments = PromptTokens.parse(text);
			const frag = document.createDocumentFragment();
			let lastNode = null;

			for (const seg of segments) {
				let node = null;
				if (seg.type === 'token') {
					if (used.has(seg.key)) continue;
					used.add(seg.key);
					node = makeChip(seg.key);
				} else {
					node = document.createTextNode(seg.value);
				}
				if (node) {
					frag.appendChild(node);
					lastNode = node;
				}
			}

			range.insertNode(frag);
			if (lastNode) {
				placeCaretAfterNode(lastNode);
			}
			updatePreview();
		});

		// Navigation
		function showChooseView() {
			if (!PromptHelperManager.hasTeacherUID()) {
				showUidMissingView();
				return;
			}
			currentMode = null;
			activeEditTarget = null;
			returnView = 'choose';
			activeCtx = baseCtx;
			hideDropCaret();
			heading.textContent = 'Редактор промптов';
			editorView.classList.remove('Visible');
			Win.classList.remove('UidMissing', 'ManageMode');
			Win.classList.add('VariationChoose');
			updateVariantBadges();
		}

		async function openManageView() {
			if (!PromptHelperManager.hasTeacherUID()) {
				showUidMissingView();
				return;
			}
			currentMode = null;
			activeEditTarget = null;
			returnView = 'choose';
			hideDropCaret();
			heading.textContent = 'Индивидуальные промпты';
			editorView.classList.remove('Visible');
			Win.classList.remove('UidMissing', 'VariationChoose');
			Win.classList.add('ManageMode');
			await refreshManagerEntries();
		}

		function handleBack() {
			if (currentMode && returnView === 'manage') {
				openManageView();
			} else {
				showChooseView();
			}
		}

		async function openMode(mode, targetOptions = null) {
			if (!PromptHelperManager.hasTeacherUID()) {
				showUidMissingView();
				return;
			}

			let editTarget = null;
			if (mode === 'single') {
				if (targetOptions?.studId) {
					editTarget = {
						studId: targetOptions.studId,
						studentName: String(targetOptions.studentName || PromptTokens.formatFallbackName(targetOptions.studId) || 'Ученик').trim(),
						groupName: String(targetOptions.groupName || '').trim(),
						subjectName: String(targetOptions.subjectName || '').trim(),
						isCurrentCard: Boolean(targetOptions.isCurrentCard)
					};
				} else {
					if (!resolvedStudId) {
						notify('Не удалось определить ID ученика (город ещё не загружен)', 3000);
						return;
					}
					editTarget = {
						studId: resolvedStudId,
						studentName,
						groupName: String(review?.group_name || baseCtx.groupName || '').trim(),
						subjectName: String(review?.subject_name || baseCtx.subjectName || '').trim(),
						isCurrentCard: true
					};
				}
				returnView = targetOptions?.returnTo === 'manage' ? 'manage' : 'choose';
				activeCtx = editTarget.isCurrentCard
					? baseCtx
					: PromptTokens.extractContext(
							{
								student_name: editTarget.studentName,
								group_name: editTarget.groupName,
								subject_name: editTarget.subjectName
							},
							{ readDomMetrics: false }
						);
			} else {
				returnView = 'choose';
				activeCtx = baseCtx;
			}

			currentMode = mode;
			activeEditTarget = editTarget;
			Win.classList.remove('UidMissing', 'VariationChoose', 'ManageMode');
			editorView.classList.add('Visible');

			updatePaletteTooltips();
			updatePreviewHeader();

			if (mode === 'global') {
				heading.textContent = 'Общий промпт';
				modeSubtitle.textContent =
					'Все ученики без индивидуального промпта будут использовать этот шаблон.';
				resetBtn.textContent = 'Сбросить к стандартному';
				resetBtn.disabled = false;
			} else {
				heading.textContent = `Промпт: ${editTarget.studentName}`;
				modeSubtitle.textContent =
					`Индивидуальный промпт — применяется только для ученика (${editTarget.studentName}).`;
				resetBtn.textContent = 'Сбросить к общему';
				resetBtn.disabled = editTarget.isCurrentCard ? !hasStudentCustom : false;
			}

			let templateToLoad = PromptTokens.DEFAULT_TEMPLATE;
			try {
				if (mode === 'global') {
					const g = await PromptHelperManager.getGlobalPrompt();
					hasGlobalCustom = Boolean(g);
					templateToLoad = g || PromptTokens.DEFAULT_TEMPLATE;
				} else {
					const s = await PromptHelperManager.getStudentPrompt(editTarget.studId);
					if (editTarget.isCurrentCard) {
						hasStudentCustom = Boolean(s);
					}
					if (s) {
						templateToLoad = s;
					} else {
						const g = await PromptHelperManager.getGlobalPrompt();
						hasGlobalCustom = Boolean(g);
						templateToLoad = g || PromptTokens.DEFAULT_TEMPLATE;
					}
				}
			} catch (err) {
				if (isMissingUidError(err)) {
					showUidMissingView();
					return;
				}
				console.error('Ошибка загрузки промпта:', err);
				notify('Не удалось загрузить сохранённый промпт', 3000);
			}

			updateVariantBadges();
			renderTemplateToEditor(templateToLoad);
			editorEl.focus();
		}

		uidRetryBtn.onclick = async () => {
			if (!PromptHelperManager.hasTeacherUID()) {
				notify('TeacherUID ещё не получен', 2500);
				return;
			}
			const ok = await refreshStorageStatus();
			if (ok) {
				showChooseView();
			}
		};

		globalVariantBtn.onclick = () => openMode('global');
		singleVariantBtn.onclick = () => openMode('single');
		manageVariantBtn.onclick = () => openManageView();
		goBackBtn.onclick = handleBack;
		cancelBtn.onclick = handleBack;

		resetBtn.onclick = async () => {
			try {
				if (currentMode === 'global') {
					await PromptHelperManager.clearGlobalPrompt();
					hasGlobalCustom = false;
					renderTemplateToEditor(PromptTokens.DEFAULT_TEMPLATE);
					notify('Общий промпт сброшен к стандартному');
				} else if (currentMode === 'single' && activeEditTarget?.studId) {
					await PromptHelperManager.clearStudentPrompt(activeEditTarget.studId);
					if (activeEditTarget.isCurrentCard) {
						hasStudentCustom = false;
					}
					if (returnView === 'manage') {
						notify('Индивидуальный промпт удалён');
						await openManageView();
						return;
					}
					const g = await PromptHelperManager.getGlobalPrompt();
					hasGlobalCustom = Boolean(g);
					await refreshStorageStatus();
					renderTemplateToEditor(g || PromptTokens.DEFAULT_TEMPLATE);
					notify('Индивидуальный промпт удалён, используется общий');
				}
			} catch (err) {
				if (isMissingUidError(err)) {
					showUidMissingView();
					return;
				}
				console.error('Ошибка сброса промпта:', err);
				notify('Не удалось сбросить промпт', 3000);
			}
			updateVariantBadges();
		};

		saveBtn.onclick = async () => {
			const serialized = PromptTokens.normalizeTemplate(serializeEditor(editorEl));
			if (!serialized.trim()) {
				notify('Промпт не может быть пустым', 2500);
				return;
			}

			saveBtn.disabled = true;
			try {
				if (currentMode === 'global') {
					if (serialized === PromptTokens.DEFAULT_TEMPLATE) {
						await PromptHelperManager.clearGlobalPrompt();
						hasGlobalCustom = false;
					} else {
						await PromptHelperManager.setGlobalPrompt(serialized);
						hasGlobalCustom = true;
					}
					notify('Общий промпт сохранён');
				} else if (currentMode === 'single') {
					if (!activeEditTarget?.studId) {
						notify('Не удалось определить ID ученика', 3000);
						return;
					}
					await PromptHelperManager.setStudentPrompt(activeEditTarget.studId, serialized, {
						studentName: activeEditTarget.studentName,
						groupName: activeEditTarget.groupName,
						subjectName: activeEditTarget.subjectName
					});
					if (activeEditTarget.isCurrentCard) {
						hasStudentCustom = true;
					}
					await refreshStorageStatus();
					notify('Индивидуальный промпт сохранён');
				}
				closeBtn.click();
				updateVariantBadges();
				
				let sync = await AccountSync.send(true);
				if (sync.ok) { syncIcon.setDone(); } else {syncIcon.setFail(); }
				
			} catch (err) {
				if (isMissingUidError(err)) {
					showUidMissingView();
					return;
				}
				console.error('Ошибка сохранения промпта:', err);
				notify('Не удалось сохранить промпт', 3000);
			} finally {
				saveBtn.disabled = false;
			}
		};

		const onKeyDown = (e) => {
			if (e.key === 'Escape') {
				e.stopPropagation();
				closeActiveModal();
			}
		};

		const onBackdropClick = (e) => {
			if (e.target === Win) {
				closeActiveModal();
			}
		};

		closeBtn.onclick = closeActiveModal;
		Win.addEventListener('mousedown', onBackdropClick);
		document.addEventListener('keydown', onKeyDown);

		activeModalCleanup = () => {
			document.removeEventListener('selectionchange', onSelectionChange);
			document.removeEventListener('keydown', onKeyDown);
			Win.removeEventListener('mousedown', onBackdropClick);
			Win.remove();
		};

		if (!PromptHelperManager.hasTeacherUID()) {
			showUidMissingView();
		} else {
			refreshStorageStatus();
		}
	}

	function RemoveIcons(r) {
		console.debug('filter fail reason: ', r);
		activeReviewInfo = null;
	}
})();
