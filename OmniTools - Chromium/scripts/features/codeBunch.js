const DeveloperHash = "82cb119234503";
const isFirefox = navigator.userAgent.toLowerCase().includes('firefox');
const BrowserContext = isFirefox ? browser : chrome;
let lastCityId = null;
let CurrentSettings = {};
let TeacherUID = null;
let TeacherToken = null;

function GetHeaderTeacherUID() {
	if (!TeacherUID) return null;
	return encodeURI(TeacherUID)
}

function GetServerHeaders() {
	return {'TeacherUID': GetHeaderTeacherUID(), 'UIAuthToken': TeacherToken}
}

function downloadFileOld(url, fileName) {
  const a = document.createElement('a');
  a.href = url;
  if (fileName) { a.download = fileName; }
  a.style.display = 'none';
  a.setAttribute('target', '_blank');
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

function awaitWithTimeout(ms, promise) {
  let timer;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error("Превышено время ожидания (Timeout)")), ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timer));
}

async function downloadFile(url, fileName) {
  try {
    const r = await awaitWithTimeout(
      5000,
      BrowserContext.runtime.sendMessage({ type: "DownloadFile", url, filename: fileName })
    );
    if (!r?.ok) throw new Error(r?.error || "Пустой ответ от background");
  } catch (e) {
    console.warn(e);
    downloadFileOld(url, fileName);
  }
}

function getIcon(path) {
	return BrowserContext.runtime.getURL(path)
}

const IFrameMetaPatch = `
<meta charset="utf-8">
`

const IFRAME_HOTKEY_BRIDGE_MSG_TYPE = "OMNI_IFRAME_HOTKEY_BRIDGE";

function BuildIFrameHotkeyBridgePatch(token, targetOrigin) {
	if (typeof token !== "string" || !/^[A-Za-z0-9_-]{16}$/.test(token)) {
		throw new Error("Invalid IFrame hotkey bridge token");
	}
	const safeOrigin = JSON.stringify(
		typeof targetOrigin === "string" && targetOrigin.length > 0 ? targetOrigin : "*"
	).replace(/</g, "\\u003c");
	const safeToken = JSON.stringify(token).replace(/</g, "\\u003c");
	const safeMsgType = JSON.stringify(IFRAME_HOTKEY_BRIDGE_MSG_TYPE).replace(/</g, "\\u003c");

	return `<script>
(function () {
	"use strict";
	const cur = document.currentScript;
	if (cur && cur.parentNode) {
		cur.parentNode.removeChild(cur);
	}

	const TOKEN = ${safeToken};
	const MSG_TYPE = ${safeMsgType};
	const TARGET_ORIGIN = ${safeOrigin};

	const parentWin = window.parent;
	if (!parentWin || parentWin === window) return;

	const call = Function.prototype.call;
	const bind = Function.prototype.bind;
	const uncurry = (fn) => (typeof fn === "function" ? call.bind(fn) : null);
	const getOwnDesc = Object.getOwnPropertyDescriptor;
	const getGetter = (proto, prop) => {
		if (!proto) return null;
		const desc = getOwnDesc(proto, prop);
		return desc && typeof desc.get === "function" ? uncurry(desc.get) : null;
	};

	const postToParent = typeof parentWin.postMessage === "function"
		? bind.call(parentWin.postMessage, parentWin)
		: null;
	if (!postToParent) return;

	const getEventType = getGetter(typeof Event !== "undefined" ? Event.prototype : null, "type");
	const getEventTarget = getGetter(typeof Event !== "undefined" ? Event.prototype : null, "target");
	const getKey = getGetter(typeof KeyboardEvent !== "undefined" ? KeyboardEvent.prototype : null, "key");
	const getCode = getGetter(typeof KeyboardEvent !== "undefined" ? KeyboardEvent.prototype : null, "code");
	const getRepeat = getGetter(typeof KeyboardEvent !== "undefined" ? KeyboardEvent.prototype : null, "repeat");

	const getDocActiveEl = getGetter(typeof Document !== "undefined" ? Document.prototype : null, "activeElement");
	const getShadowRoot = getGetter(typeof Element !== "undefined" ? Element.prototype : null, "shadowRoot");
	const getShadowActiveEl = getGetter(typeof ShadowRoot !== "undefined" ? ShadowRoot.prototype : null, "activeElement");
	const getTagName = getGetter(typeof Element !== "undefined" ? Element.prototype : null, "tagName");
	const getIsContentEditable = getGetter(typeof HTMLElement !== "undefined" ? HTMLElement.prototype : null, "isContentEditable");
	const toUpper = uncurry(String.prototype.toUpperCase);

	if (!getEventType || !getKey || !getCode) return;

	function isFocusedInInput() {
		try {
			if (!getDocActiveEl || !getTagName || !toUpper) return false;
			let el = getDocActiveEl(document);
			let depth = 0;
			while (el && depth < 16 && getShadowRoot && getShadowActiveEl) {
				let sr = null;
				try {
					sr = getShadowRoot(el);
				} catch (_) {
					break;
				}
				if (!sr) break;
				const inner = getShadowActiveEl(sr);
				if (!inner || inner === el) break;
				el = inner;
				depth++;
			}
			if (!el) return false;
			const tag = getTagName(el);
			if (typeof tag === "string") {
				const upper = toUpper(tag);
				if (upper === "INPUT" || upper === "TEXTAREA") return true;
			}
			if (getIsContentEditable) {
				try {
					if (getIsContentEditable(el) === true) return true;
				} catch (_) {}
			}
		} catch (_) {}
		return false;
	}

	function onKey(e) {
		if (!e || e.isTrusted !== true) return;
		let eventType;
		let code;
		let key;
		let repeat = false;
		try {
			eventType = getEventType(e);
			if (eventType !== "keydown" && eventType !== "keyup") return;
			code = getCode(e);
			key = getKey(e);
			if (getRepeat) repeat = !!getRepeat(e);
		} catch (_) {
			return;
		}
		try {
			postToParent({
				__proto__: null,
				type: MSG_TYPE,
				token: TOKEN,
				eventType: eventType,
				code: typeof code === "string" ? code : "",
				key: typeof key === "string" ? key : "",
				repeat: repeat,
				inInput: isFocusedInInput()
			}, TARGET_ORIGIN);
		} catch (_) {}
	}

	function onBlur(e) {
		if (!e || e.isTrusted !== true) return;
		let eventType;
		let target;
		try {
			eventType = getEventType(e);
			target = getEventTarget ? getEventTarget(e) : null;
		} catch (_) {
			return;
		}
		if (eventType !== "blur" || target !== window) return;
		try {
			postToParent({
				__proto__: null,
				type: MSG_TYPE,
				token: TOKEN,
				eventType: "blur"
			}, TARGET_ORIGIN);
		} catch (_) {}
	}

	window.addEventListener("keydown", onKey, true);
	window.addEventListener("keyup", onKey, true);
	window.addEventListener("blur", onBlur, false);
})();
</script>
`;
}

const IFrameCSSPatch = `
<style>
html, body {
    width: 100%;
    margin: 0;
	white-space: pre-wrap;
}

img, video {
    max-width: 100%;
    max-height: 100%;
	width: auto;
	height: auto;
	border-radius: 6px
}

::-webkit-scrollbar {
    width: 6px;
    max-width: 6px;
	max-height: 6px;
    border-radius: 10px;
}

::-webkit-scrollbar-track {
    background: transparent;
    width: 6px;
    border-radius: 10px;
}

::-webkit-scrollbar-thumb {
    background: #7f7f7f8c;
    border-radius: 10px;
}

::-webkit-scrollbar-thumb:hover {
  background: #4f4f4f;
}

.modal-controls button#btn-copy-text, .modal-controls button#btn-text-download {display: none}

</style>
`

const IFrameThemeBridgePatch = `
<script>
  window.addEventListener('message', (event) => {
    if (!event.data) return;
    if (event.data.type === 'UPDATE_SINGLE_STYLE') {
      const { styleId, cssContent, isDarkTheme } = event.data;
      
      let styleTag = document.getElementById(styleId);
      
      if (!styleTag) {
        styleTag = document.createElement('style');
        styleTag.id = styleId;
        document.head.appendChild(styleTag);
      }
      
      styleTag.textContent = cssContent;

      if (styleId === 'THEME_MANAGE' && window.__omniContrastFix && typeof isDarkTheme === 'boolean') {
        window.__omniContrastFix.updateTheme(isDarkTheme);
      }
    } else if (event.data.type === 'UPDATE_CONTRAST_FIX') {
      if (window.__omniContrastFix) {
        window.__omniContrastFix.setEnabled(!!event.data.enabled, !!event.data.isDarkTheme);
      }
    }
  });
</script>

`

const IFrameContrastFixPatch = `
<script>
  (function () {
    const MIN_CONTRAST = 3.0;
    const SKIP_TAGS = new Set([
      'SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'SVG', 'MATH',
      'CANVAS', 'IMG', 'VIDEO', 'AUDIO', 'IFRAME', 'OBJECT', 'EMBED',
      'HEAD', 'META', 'LINK', 'TITLE'
    ]);

    let enabled = true;
    let isDarkTheme = false;
    let rafId = 0;
    const imagePixelCache = new WeakMap();
    const watchedImages = new WeakSet();

    function parseColor(str) {
      if (!str || str === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };
      let m = str.match(/^rgba?\\(\\s*([\\d.]+)[,\\s]+([\\d.]+)[,\\s]+([\\d.]+)(?:\\s*[,\\/]\\s*([\\d.]+)(%?))?\\s*\\)$/i);
      if (m) {
        let a = m[4] !== undefined ? parseFloat(m[4]) : 1;
        if (m[5] === '%') a /= 100;
        return {
          r: Math.min(255, Math.max(0, parseFloat(m[1]))),
          g: Math.min(255, Math.max(0, parseFloat(m[2]))),
          b: Math.min(255, Math.max(0, parseFloat(m[3]))),
          a: Math.min(1, Math.max(0, a))
        };
      }
      m = str.match(/^color\\(\\s*srgb\\s+([\\d.]+)\\s+([\\d.]+)\\s+([\\d.]+)(?:\\s*\\/\\s*([\\d.]+)(%?))?\\s*\\)$/i);
      if (m) {
        let a = m[4] !== undefined ? parseFloat(m[4]) : 1;
        if (m[5] === '%') a /= 100;
        return {
          r: Math.min(255, Math.max(0, parseFloat(m[1]) * 255)),
          g: Math.min(255, Math.max(0, parseFloat(m[2]) * 255)),
          b: Math.min(255, Math.max(0, parseFloat(m[3]) * 255)),
          a: Math.min(1, Math.max(0, a))
        };
      }
      return null;
    }

    function blendOver(fg, bg) {
      if (!fg || fg.a <= 0) return bg;
      if (fg.a >= 1) return { r: fg.r, g: fg.g, b: fg.b, a: 1 };
      const a = fg.a;
      return {
        r: fg.r * a + bg.r * (1 - a),
        g: fg.g * a + bg.g * (1 - a),
        b: fg.b * a + bg.b * (1 - a),
        a: 1
      };
    }

    function srgbToLinear(c) {
      c /= 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    }

    function relativeLuminance(rgb) {
      return 0.2126 * srgbToLinear(rgb.r) + 0.7152 * srgbToLinear(rgb.g) + 0.0722 * srgbToLinear(rgb.b);
    }

    function contrastRatio(l1, l2) {
      const hi = Math.max(l1, l2);
      const lo = Math.min(l1, l2);
      return (hi + 0.05) / (lo + 0.05);
    }

    function pickContrastColor(bgLum) {
      return contrastRatio(1, bgLum) > contrastRatio(0, bgLum) ? '#f5f5f5' : '#111111';
    }

    function hasDirectText(el) {
      for (let n = el.firstChild; n; n = n.nextSibling) {
        if (n.nodeType === 3 && n.nodeValue && n.nodeValue.trim().length > 0) {
          return true;
        }
      }
      return false;
    }

    function getEffectiveBg(el, baseBg, bgCache) {
      if (!el || el.nodeType !== 1) return baseBg;
      if (bgCache.has(el)) return bgCache.get(el);

      const style = getComputedStyle(el);
      const bg = parseColor(style.backgroundColor);
      const hasBgImage = style.backgroundImage && style.backgroundImage !== 'none';

      let res;
      if (bg && bg.a >= 0.95 && !hasBgImage) {
        res = { r: bg.r, g: bg.g, b: bg.b, a: 1 };
      } else if (hasBgImage && (!bg || bg.a < 0.95)) {
        res = null;
      } else {
        const parentBg = getEffectiveBg(el.parentElement, baseBg, bgCache);
        if (parentBg === null) {
          res = null;
        } else {
          res = (bg && bg.a > 0) ? blendOver(bg, parentBg) : parentBg;
        }
      }

      bgCache.set(el, res);
      return res;
    }

    function getImagePixelData(bgImg, rectW, rectH) {
      if (imagePixelCache.has(bgImg)) return imagePixelCache.get(bgImg);
      const scale = Math.min(1, 1024 / Math.max(rectW, rectH, 1));
      const cw = Math.max(1, Math.round(rectW * scale));
      const ch = Math.max(1, Math.round(rectH * scale));
      try {
        const canvas = document.createElement('canvas');
        canvas.width = cw;
        canvas.height = ch;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return null;
        ctx.drawImage(bgImg, 0, 0, cw, ch);
        const imgData = ctx.getImageData(0, 0, cw, ch);
        const entry = { data: imgData.data, w: cw, h: ch };
        imagePixelCache.set(bgImg, entry);
        return entry;
      } catch (e) {
        imagePixelCache.set(bgImg, null);
        return null;
      }
    }

    function getPageBgSampler(el, pageCache) {
      const page = el.closest ? el.closest('.page') : null;
      if (!page) return null;
      if (pageCache.has(page)) return pageCache.get(page);

      let bgImg = null;
      for (let c = page.firstElementChild; c; c = c.nextElementSibling) {
        if (c.tagName === 'IMG' && c.classList && c.classList.contains('bg')) {
          bgImg = c;
          break;
        }
      }

      if (!bgImg) {
        pageCache.set(page, null);
        return null;
      }

      if (!bgImg.complete || bgImg.naturalWidth === 0) {
        if (!watchedImages.has(bgImg)) {
          watchedImages.add(bgImg);
          bgImg.addEventListener('load', schedule, { once: true });
        }
        pageCache.set(page, null);
        return null;
      }

      const imgRect = bgImg.getBoundingClientRect();
      if (imgRect.width < 1 || imgRect.height < 1) {
        pageCache.set(page, null);
        return null;
      }

      const pixels = getImagePixelData(bgImg, imgRect.width, imgRect.height);
      if (!pixels) {
        pageCache.set(page, null);
        return null;
      }

      const { data, w, h } = pixels;
      const sampler = {
        samplePoint(clientX, clientY) {
          const rx = (clientX - imgRect.left) / imgRect.width;
          const ry = (clientY - imgRect.top) / imgRect.height;
          if (rx < 0 || rx > 1 || ry < 0 || ry > 1) return null;
          const px = Math.min(w - 1, Math.max(0, Math.floor(rx * w)));
          const py = Math.min(h - 1, Math.max(0, Math.floor(ry * h)));
          const idx = (py * w + px) * 4;
          return { r: data[idx], g: data[idx + 1], b: data[idx + 2], a: data[idx + 3] / 255 };
        },
        sampleBox(rect) {
          const cx = rect.left + rect.width * 0.5;
          const cy = rect.top + rect.height * 0.5;
          if (rect.height < 4) return this.samplePoint(cx, cy);
          const dy = rect.height * 0.2;
          const pts = [
            this.samplePoint(cx, cy - dy),
            this.samplePoint(cx, cy),
            this.samplePoint(cx, cy + dy)
          ].filter(Boolean);
          if (pts.length === 0) return null;
          let r = 0, g = 0, b = 0, a = 0;
          for (let i = 0; i < pts.length; i++) {
            r += pts[i].r; g += pts[i].g; b += pts[i].b; a += pts[i].a;
          }
          const n = pts.length;
          return { r: r / n, g: g / n, b: b / n, a: a / n };
        }
      };

      pageCache.set(page, sampler);
      return sampler;
    }

    function setElContrastColor(el, target) {
      el.setAttribute('data-ot-orig-color', el.style.getPropertyValue('color'));
      el.setAttribute('data-ot-orig-prio', el.style.getPropertyPriority('color'));
      el.setAttribute('data-ot-contrast-fixed', '1');
      el.style.setProperty('color', target, 'important');
    }

    function fixElementOverBgImage(el, fgRaw, fallbackBg, sampler) {
      const elRect = el.getBoundingClientRect();
      if (elRect.width < 1 || elRect.height < 1) return false;

      const step = Math.max(3, Math.min(6, elRect.height * 0.4));
      const cy = elRect.top + elRect.height * 0.5;
      let hasBad = false;
      let hasGood = false;
      let firstTarget = null;
      let allSameTarget = true;

      for (let x = elRect.left + 1; x <= elRect.right - 1; x += step) {
        const rawBg = sampler.samplePoint(x, cy);
        if (!rawBg) continue;
        const bg = blendOver(rawBg, fallbackBg);
        const effFg = blendOver(fgRaw, bg);
        const bgLum = relativeLuminance(bg);
        const fgLum = relativeLuminance(effFg);
        if (contrastRatio(fgLum, bgLum) < MIN_CONTRAST) {
          hasBad = true;
          const t = pickContrastColor(bgLum);
          if (firstTarget === null) firstTarget = t;
          else if (firstTarget !== t) allSameTarget = false;
        } else {
          hasGood = true;
        }
      }

      if (!hasBad) return true;

      if (!hasGood && allSameTarget && firstTarget) {
        setElContrastColor(el, firstTarget);
        return true;
      }

      // Mixed background across this element: split text runs per character
      const textNodes = [];
      for (let n = el.firstChild; n; n = n.nextSibling) {
        if (n.nodeType === 3 && n.nodeValue && n.nodeValue.trim().length > 0) {
          textNodes.push(n);
        }
      }

      const range = document.createRange();
      for (let tIdx = 0; tIdx < textNodes.length; tIdx++) {
        const node = textNodes[tIdx];
        const text = node.nodeValue;
        const len = text.length;
        const targets = new Array(len);
        let anyFix = false;

        for (let i = 0; i < len; i++) {
          const ch = text[i];
          if (ch === ' ' || ch === '\\t' || ch === '\\n' || ch === '\\r') {
            targets[i] = 'WS';
            continue;
          }
          range.setStart(node, i);
          range.setEnd(node, i + 1);
          const cr = range.getBoundingClientRect();
          if (cr.width < 0.5 && cr.height < 0.5) {
            targets[i] = null;
            continue;
          }
          const rawBg = sampler.sampleBox(cr);
          if (!rawBg) {
            targets[i] = null;
            continue;
          }
          const bg = blendOver(rawBg, fallbackBg);
          const effFg = blendOver(fgRaw, bg);
          const bgLum = relativeLuminance(bg);
          const fgLum = relativeLuminance(effFg);
          if (contrastRatio(fgLum, bgLum) < MIN_CONTRAST) {
            targets[i] = pickContrastColor(bgLum);
            anyFix = true;
          } else {
            targets[i] = null;
          }
        }

        if (!anyFix) continue;

        // Resolve whitespace runs to avoid splitting inside highlighted phrases
        for (let i = 0; i < len; i++) {
          if (targets[i] !== 'WS') continue;
          let prev = null;
          for (let j = i - 1; j >= 0; j--) {
            if (targets[j] !== 'WS') { prev = targets[j]; break; }
          }
          let next = null;
          for (let j = i + 1; j < len; j++) {
            if (targets[j] !== 'WS') { next = targets[j]; break; }
          }
          targets[i] = (prev && prev === next) ? prev : null;
        }

        const frag = document.createDocumentFragment();
        let runStart = 0;
        let runTarget = targets[0];
        for (let i = 1; i <= len; i++) {
          if (i === len || targets[i] !== runTarget) {
            const slice = text.slice(runStart, i);
            if (runTarget) {
              const span = document.createElement('span');
              span.setAttribute('data-ot-contrast-run', '1');
              span.style.setProperty('color', runTarget, 'important');
              span.textContent = slice;
              frag.appendChild(span);
            } else {
              frag.appendChild(document.createTextNode(slice));
            }
            runStart = i;
            runTarget = targets[i];
          }
        }

        if (node.parentNode) {
          node.parentNode.replaceChild(frag, node);
        }
      }
      return true;
    }

    function restore() {
      const runs = document.querySelectorAll('[data-ot-contrast-run]');
      if (runs.length > 0) {
        const parentsToNormalize = new Set();
        for (let i = 0; i < runs.length; i++) {
          const run = runs[i];
          const parent = run.parentNode;
          if (!parent) continue;
          parentsToNormalize.add(parent);
          while (run.firstChild) {
            parent.insertBefore(run.firstChild, run);
          }
          parent.removeChild(run);
        }
        parentsToNormalize.forEach(p => p.normalize());
      }

      const fixed = document.querySelectorAll('[data-ot-contrast-fixed]');
      for (let i = 0; i < fixed.length; i++) {
        const el = fixed[i];
        const orig = el.getAttribute('data-ot-orig-color');
        const prio = el.getAttribute('data-ot-orig-prio') || '';
        if (orig !== null && orig !== '') {
          el.style.setProperty('color', orig, prio);
        } else {
          el.style.removeProperty('color');
        }
        el.removeAttribute('data-ot-contrast-fixed');
        el.removeAttribute('data-ot-orig-color');
        el.removeAttribute('data-ot-orig-prio');
      }
    }

    function apply() {
      restore();
      if (!enabled || !document.body) return;

      const baseBg = isDarkTheme
        ? { r: 37, g: 37, b: 37, a: 1 }
        : { r: 255, g: 255, b: 255, a: 1 };
      const bgCache = new WeakMap();
      const pageCache = new WeakMap();

      function walk(el) {
        if (!el || el.nodeType !== 1 || SKIP_TAGS.has(el.tagName)) return;

        const style = getComputedStyle(el);
        if (style.display === 'none' || parseFloat(style.opacity) < 0.05) return;

        if (style.visibility !== 'hidden' && hasDirectText(el)) {
          const fgRaw = parseColor(style.color);
          if (fgRaw && fgRaw.a >= 0.05) {
            const ownBg = parseColor(style.backgroundColor);
            const hasOpaqueOwnBg = ownBg && ownBg.a >= 0.95;
            const effBg = getEffectiveBg(el, baseBg, bgCache);

            let handledByBgImg = false;
            if (!hasOpaqueOwnBg && effBg) {
              const sampler = getPageBgSampler(el, pageCache);
              if (sampler) {
                handledByBgImg = fixElementOverBgImage(el, fgRaw, effBg, sampler);
              }
            }

            if (!handledByBgImg && effBg) {
              const effFg = blendOver(fgRaw, effBg);
              const bgLum = relativeLuminance(effBg);
              const fgLum = relativeLuminance(effFg);
              if (contrastRatio(fgLum, bgLum) < MIN_CONTRAST) {
                setElContrastColor(el, pickContrastColor(bgLum));
              }
            }
          }
        }

        for (let child = el.firstElementChild; child; child = child.nextElementSibling) {
          if (child.getAttribute && child.getAttribute('data-ot-contrast-run')) continue;
          walk(child);
        }
      }

      walk(document.body);
    }

    function schedule() {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        apply();
      });
    }

    window.__omniContrastFix = {
      updateTheme(dark) {
        isDarkTheme = !!dark;
        schedule();
      },
      setEnabled(state, dark) {
        enabled = !!state;
        if (typeof dark === 'boolean') isDarkTheme = dark;
        schedule();
      },
      run: schedule
    };

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', schedule, { once: true });
    } else {
      schedule();
    }
    window.addEventListener('load', schedule, { once: true });
  })();
</script>
`


const CSSImprove = `
	.hw-md_single__select-mark md-radio-button .md-label button span { top: -1px; position: relative } /* Fixes mark pos in hw check */
	.students .card .card-internal {border-radius: 8px} /* Students Tab */
	.groups .presents table {
		border-radius: 10px;
		overflow: hidden;
	}
	
	.has_header md-content md-select-header input {
		left: 0px;
		width: calc(100% - 16px);
		padding: 4px 8px;
	}
	
	.md-dialog-container {
		position: fixed;
		top: 0px !important;
		z-index: 101;
		height: 100% !important
	}
	
	.binding_materials .binding-materials-table pre {
		font-size: 13px;
	}
	
	@media (max-width: 1200px) {
		.binding_materials .binding-materials-table .cutted_wrap {
			width: fit-content; min-width: 30%; margin-bottom: 0px;
		}
	}
	
	.binding_materials .binding-materials-table tr {border-radius: 10px;}
	
	.hw-md_single_stud-work__answer-text { max-width: 100%; line-break: anywhere }
	.internal-wrap-global md-input-container .md-placeholder, .internal-wrap-global md-input-container label {transition: all .2s}
	
	.teacher-availability__apply-option input[type=radio]:checked+label:after {
		top: 5px; left: 4px; scale: 1.1;
	}
	
	body md-datepicker .md-datepicker-triangle-button.md-button.md-icon-button:after,
	body .teacher-availability__rule-period md-datepicker .md-datepicker-triangle-button.md-button.md-icon-button:after {
		top: 10px;
		left: -10px;
	}
	
	.md-datepicker-input-mask {display: none}
	.md-datepicker-calendar md-calendar>div {margin-top: 0px}
	.md-datepicker-calendar-pane.md-pane-open {
		transform: translateY(25px);
		border: none;
	}
`

const CustomHwWindowHelper = `
	<h2> Рекомендации по работе с новым окном ДЗ </h2>
	<span class="warn"> 
		Это окно является полностью самописным, давая полный контроль над происходящим. Т.к. документаций нет - для разработки использовался реверс инжиниринг.
		Возможны ошибки в работе окна, если возникают проблемы - сообщите мне в <a href="https://dsvl0.t.me/" target='_blank' >Telegram</a>.
		<br>
		<br>
		Работа каждой горячей клавиши настраивается отдельно в настройках расширения
	</span>	
	
	<span type=divider></span>
	
	<div class="FAQ">
		<h4 title> Быстрые ответы на вопросы </h4>
		
		<div class="Question">
			<h5> А где Send&Mark? </h5>
			<span> Он переехал. Справа снизу есть иконка трёх точек, как только вы поставите (но не отправите) оценки там будет кнопка "Отправить всё" </span>
		</div>
		
		<div class="Question">
			<h5> Почему определённые типы файлов иногда можно предпросмотреть а иногда нет? </h5>
			<span> На сервере стоит ограничение по размеру файла. Для конвертации файлов и экономии оперативной памяти я храню и работаю с исходнымии файлами скачивая их в кэш-папку. Она так-же держит сконвертированный результат какое-то время для эконономии процессорных ресурсов. </span>
		</div>
		
		<div class="Question">
			<h5> Почему я стараюсь экономить серверные ресурсы? </h5>
			<span> О своих ресурсах я пока что пока не беспокоюсь, сервер достаточно неплохой но я не смогу держать его вечно. Как только я приведу серверный исходный код в порядок, я  выложу его на свой GitHub. Последнее время я стараюсь как можно сильнее его оптимизировать чтобы вы могли запустить сервер почти на любых печках и продолжать пользоваться расширением если поддержка моего сервера закончится </span>
		</div>
	</div>
	
	<span type=divider></span>
	
	
	<div class="Shortcuts">
		<h4 title> Горячие клавишы </h4>
		
		<div class="ShortcutInfo">
			<div class="SCPreview">
				<span class="SCDemoKey"> SHIFT </span>
				<span class="SCDemoPlus"> + </span>
				<span class="SCDemoKey"> W </span>
			</div>
			<span> — Удерживая эти клавишы, поставьте оценку, и работа автоматически отправится с выбранной отметкой </span>		
		</div>
		
		<div class="ShortcutInfo">
			<div class="SCPreview">
				<span class="SCDemoKey"> SHIFT </span>
				<span class="SCDemoPlus"> + </span>
				<span class="SCDemoKey"> F </span>
			</div>
			<span> — Удерживая эти клавишы, наведитесь мышкой на работу чтобы поставить максимальную оценку</span>		
		</div>
		
		<div class="ShortcutInfo">
			<div class="SCPreview">
				<span class="SCDemoKey"> SHIFT </span>
				<span class="SCDemoPlus"> + </span>
				<span class="SCDemoKey"> X </span>
			</div>
			<span> — Переключиться на предыдущую работу </span>		
		</div>
		
		<div class="ShortcutInfo">
			<div class="SCPreview">
				<span class="SCDemoKey"> SHIFT </span>
				<span class="SCDemoPlus"> + </span>
				<span class="SCDemoKey"> C </span>
			</div>
			<span> — Переключиться на следующую работу </span>		
		</div>
		
		<div class="ShortcutInfo">
			<div class="SCPreview">
				<span class="SCDemoKey"> SHIFT </span>
				<span class="SCDemoPlus"> + </span>
				<span class="SCDemoKey"> V </span>
			</div>
			<span> — Удерживая эти клавиши, наведите мышкой на предпросмотр, чтобы расширить его до 50% ширины карточки </span>		
		</div>
		
		
	</div>
	
	<button class="HelperGoBack"> Назад </button>
			
`


const TEACHER_TOKEN_REFRESH_INTERVAL_MS = 60 * 120 * 1000;
const TEACHER_TOKEN_RETRY_INTERVAL_MS = 60 * 1000;
const TEACHER_TOKEN_REQUEST_TIMEOUT_MS = 15 * 1000;

let teacherTokenTimerId = null;
let teacherTokenRequestSeq = 0;
let teacherTokenInFlight = false;
let lastSyncedTeacherUID = null;

function clearTeacherTokenTimer() {
	if (teacherTokenTimerId !== null) {
		clearTimeout(teacherTokenTimerId);
		teacherTokenTimerId = null;
	}
}

function scheduleTeacherTokenRefresh(delayMs, expectedSeq) {
	clearTeacherTokenTimer();
	teacherTokenTimerId = setTimeout(() => {
		teacherTokenTimerId = null;
		if (expectedSeq !== teacherTokenRequestSeq) return;
		FetchTeacherToken({ expectedSeq });
	}, delayMs);
}

async function StartSync() {
	await AccountSync.onAccountLogin();
}

function ResetTeacherAuth() {
	if (
		TeacherUID === null &&
		TeacherToken === null &&
		lastSyncedTeacherUID === null &&
		teacherTokenTimerId === null &&
		!teacherTokenInFlight
	) {
		return;
	}
	teacherTokenRequestSeq++;
	teacherTokenInFlight = false;
	clearTeacherTokenTimer();
	TeacherToken = null;
	TeacherUID = null;
	lastSyncedTeacherUID = null;
	if (typeof AccountSync !== "undefined" && typeof AccountSync.reset === "function") {
		AccountSync.reset();
	}
}

function RefreshTeacherToken({ resetToken = false } = {}) {
	teacherTokenRequestSeq++;
	teacherTokenInFlight = false;
	clearTeacherTokenTimer();
	if (resetToken) {
		TeacherToken = null;
	}
	return FetchTeacherToken({ expectedSeq: teacherTokenRequestSeq });
}

async function FetchTeacherToken({ expectedSeq } = {}) {
	if (expectedSeq === undefined || expectedSeq === null) {
		return RefreshTeacherToken({ resetToken: false });
	}
	if (expectedSeq !== teacherTokenRequestSeq) return false;
	if (!TeacherUID || TeacherUID.length <= 3 || location.href.includes('/login/')) {
		clearTeacherTokenTimer();
		return false;
	}

	const requestedUID = TeacherUID;
	teacherTokenInFlight = true;
	try {
		const serverURL = await EnsureServerURL();
		if (expectedSeq !== teacherTokenRequestSeq || requestedUID !== TeacherUID || location.href.includes('/login/')) {
			return false;
		}

		let res;
		try {
			res = await awaitWithTimeout(
				TEACHER_TOKEN_REQUEST_TIMEOUT_MS,
				fetcher(serverURL + '/teacherTools/auth', 'POST', { uid: requestedUID })
			);
		} catch (error) {
			res = { ok: false, status: 0, data: null, error };
		}

		if (expectedSeq !== teacherTokenRequestSeq || requestedUID !== TeacherUID || location.href.includes('/login/')) {
			return false;
		}

		const token = typeof res?.data?.token === 'string' ? res.data.token.trim() : '';
		if (res?.ok && token.length > 0) {
			TeacherToken = token;
			console.debug('TeacherToken обновлен, следующее обновление через 60 мин');
			scheduleTeacherTokenRefresh(TEACHER_TOKEN_REFRESH_INTERVAL_MS, expectedSeq);
			if (lastSyncedTeacherUID !== requestedUID) {
				lastSyncedTeacherUID = requestedUID;
				await StartSync();
			}
			return true;
		}

		console.warn(
			'Не удалось получить TeacherToken от сервера, повторная попытка через 1 мин:',
			res?.error || ('HTTP ' + (res?.status ?? 0)),
			res?.data
		);
		scheduleTeacherTokenRefresh(TEACHER_TOKEN_RETRY_INTERVAL_MS, expectedSeq);
		return false;
	} finally {
		if (expectedSeq === teacherTokenRequestSeq) {
			teacherTokenInFlight = false;
		}
	}
}

async function UpdateTeacherUID(payload) {
	if (payload?.branch?.id_city === undefined) {console.error("Couldn't get start part of teacher UID: ", payload); return}
	
	fetcher('https://omni.top-academy.ru/profile/get-profile', 'POST', null).then((res) => {
		const ProfileInfo = res.data?.teach_info;
		if (!res.data || !ProfileInfo) {console.error("Couldn't get full teacher UID!"); return}
		
		if (!ProfileInfo.fio_teach || !ProfileInfo.id_teach) {console.error("Couldn't get parts of full teacher UID: ", ProfileInfo); return}
		
		
		let teachIdWasChanged = TeacherUID;
		TeacherUID = `${payload.branch.id_city}_${ProfileInfo.id_teach}_${ProfileInfo.fio_teach.replaceAll(" ",'')}`
		teachIdWasChanged = teachIdWasChanged !== TeacherUID;
		
		if (typeof RunTrustedStudPageLoader === "function") {
			RunTrustedStudPageLoader();
		}
		
		if (TeacherUID && TeacherUID.length > 3) {
			if (teachIdWasChanged) {
				RefreshTeacherToken({ resetToken: true });
			} else if (!TeacherToken && !teacherTokenInFlight && teacherTokenTimerId === null) {
				RefreshTeacherToken({ resetToken: false });
			}
		}
		
	})
}


const activeScrollAnimations = new WeakMap();

function isScrolling(container = window) {
	const target = container || window;
	return activeScrollAnimations.has(target);
}

function cancelScrolling(container = window) {
	const target = container || window;
	const prevRafId = activeScrollAnimations.get(target);
	if (prevRafId) {
		cancelAnimationFrame(prevRafId);
		activeScrollAnimations.delete(target);
	}
}

function doScrolling(elementY, duration = 300, container = window) {
	const target = container || window;
	const isWindow = target === window;
	const maxScrollY = isWindow
		? Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
		: Math.max(0, target.scrollHeight - target.clientHeight);
	const targetY = Math.min(Math.max(0, elementY), maxScrollY);

	cancelScrolling(target);

	const startingY = isWindow
		? (window.scrollY ?? window.pageYOffset ?? 0)
		: target.scrollTop;
	const diff = targetY - startingY;

	if (Math.abs(diff) < 0.5 || !duration || duration <= 0) {
		if (isWindow) {
			window.scrollTo(0, targetY);
		} else {
			target.scrollTop = targetY;
		}
		return;
	}

	let start = null;
	function step(timestamp) {
		if (start === null) start = timestamp;
		const time = timestamp - start;
		const progress = Math.min(time / duration, 1);
		const eased = 1 - Math.pow(1 - progress, 3);
		const nextY = startingY + diff * eased;

		if (isWindow) {
			window.scrollTo(0, nextY);
		} else {
			target.scrollTop = nextY;
		}

		if (progress < 1) {
			activeScrollAnimations.set(target, window.requestAnimationFrame(step));
		} else {
			activeScrollAnimations.delete(target);
		}
	}

	activeScrollAnimations.set(target, window.requestAnimationFrame(step));
}



function IsRapidMarkActive() {
	if (typeof window.IsRapidMarkOpen === "function") {
		return window.IsRapidMarkOpen();
	}
	return Boolean(document.querySelector("div.CustomHWDiv.RapidShown"));
}

// SHIFT + W
KeyboardController.when(
	["shift", "w"],
	() => {
		if (CurrentSettings.HotKey_OneClickSend && !IsRapidMarkActive()) {
			document.body.classList.add("ShiftW")
		}
	}
)
KeyboardController.after(
	["shift", "w"],
	() => {document.body.classList.remove("ShiftW")}
)


// SHIFT + F
KeyboardController.when(
	["shift", "F"],
	() => { 
		if (CurrentSettings.HotKey_HoldToSetMark && !IsRapidMarkActive()) {
			HwFastMarkStart();
		}
	},
	{ onDownEvent: true, ignoreInInput: true }
)
KeyboardController.after(
	["shift", "F"],
	() => {HwFastMarkStop();},
	{ onReleaseEvent: true }
)

function ProcessTrustedBadges(StudUID, state) {
	let TargetedPersonBlocks = findAll(`div.CustomHWDiv div.content div.hwBlock[stud_uid="${StudUID}"]`);
	TargetedPersonBlocks.forEach(block => {
		
		let BadgeListDiv = block.find('div.BadgeList');
		let TargetBadges = BadgeListDiv.findAll('span[trustbadge]');
		if (!state) {
			TargetBadges.forEach(b => b.remove());
		} else {
			BadgeListDiv.insertAdjacentHTML('beforeend', GetTrustedStudBadge());
		}
		UpdateBadgeBlockVisibity(block);
	})
}

function UpdateBadgeBlockVisibity(block) {
	const badges = block.findAll('div.BadgeList span');
	if (badges.length === 0) { block.classList.add('noBadges'); } else {block.classList.remove('noBadges');}
}


function GetStudentID(city_id, id_stud, name) {
	if (!name || id_stud === undefined || id_stud === null || city_id === undefined || city_id === null || name.length === 0) {return null;}
	return `${city_id}_${id_stud}_${name.replaceAll(' ','')}`
}
function isStudentTrusted(studId) {
	return 
}


// SHIFT + C / SHIFT + X
const cardNavigationHotkeys = [
	{ keys: ["shift", "c"], handler: () => { if (!IsRapidMarkActive()) ScrollToNextHwCard(); } },
	{ keys: ["shift", "x"], handler: () => { if (!IsRapidMarkActive()) ScrollToPreviousHwCard(); } },
];
cardNavigationHotkeys.forEach(({ keys, handler }) => {
	KeyboardController.when(keys, handler, { onDownEvent: true, ignoreInInput: true, reactWhenHold: true });
});

// SHIFT + V
KeyboardController.when(
	["shift", "v"],
	() => {
		if (CurrentSettings.HotKey_ExpandPreview && !IsRapidMarkActive()) {
			document.body.classList.add("ShiftV");
		}
	},
	{ ignoreInInput: true }
);
KeyboardController.after(
	["shift", "v"],
	() => {
		document.body.classList.remove("ShiftV");
	}
);



// PRESENTS (Attendance) Page
function GetCurrentLentaGroup() {
	let group = document.querySelector('.presents .group span.groupName.ng-binding');
	return group?.textContent;
}

function GetActiveLenta() {
	let tabList = document.querySelectorAll('.presents .pars li');
	let activeTab = document.querySelector('.presents .pars li.active');
	
	let currentPos = -1;
	for (let tab of tabList) {
		if (tab === activeTab) {break}
		currentPos += 1;
	}
	currentPos += 1;
	
	return {tab: activeTab, pos: currentPos};
	
}


function escapeHtml(str) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return String(str).replace(/[&<>"']/g, (m) => map[m]);
}



const TrustedStudentBadgeHint = "Ставьте статус надежности тем ученикам которые действительно всё знают и не подводят. Напротив таких ребят будет соответствующий бейджик. Rapid Mark может автоматически ставить таким чувачкам наивысшую оценку в из работах";
const RapidFuzzIcon = getIcon('icons/function.svg');



Array.prototype.remove = function(value) {
  const index = this.indexOf(value);
  if (index !== -1) {
    this.splice(index, 1);
  }
  return this;
};