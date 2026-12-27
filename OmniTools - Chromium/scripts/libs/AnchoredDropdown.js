class AnchorDropdownController {
  /**
   * @param {HTMLElement} anchor - любой элемент, к которому привязано меню (button, div, span, input...)
   * @param {object} [rules]
   *   trigger ("click"|"hover"|"focus"|"manual"): чем открывается меню (по умолчанию "click";
   *       для input всегда focus+click)
   *   showAllAnytime (bool): не фильтровать список (только для input/contenteditable)
   *   YDirectionDownOnly (bool): всегда открывать вниз
   *   TextForeverDisplay (str|object): пункт, который показывается всегда, минуя фильтр
   *   setAnchorText (bool): после выбора option записывать текст в anchor (для не-input элементов)
   *   closeOnSelect (bool): закрывать после выбора option (по умолчанию true)
   *   closeOnCheckbox (bool): закрывать после переключения checkbox (по умолчанию false)
   *
   *   mountToBody (bool): вынести список в <body> (по умолчанию список вставляется после anchor,
   *       чтобы работали вложенные CSS-селекторы вроде .Tools .dropdown-list)
   *   CleanDOM (bool): список добавляется в DOM при открытии и удаляется из DOM при закрытии
   *       (вместо display: none). Пока меню закрыто, в документе его нет. Пункты, заданные
   *       через setOptions, сохраняются и появляются снова при следующем открытии.
   *
   * Опции задаются через setOptions([{ text, type: "option"|"checkbox", checked?, callbackName?, hint?, visible?, callBefore? }, ...]).
   * Список позиционируется через position: fixed. Реальное начало координат fixed
   * измеряется и вычитается, поэтому transform / filter / backdrop-filter у предков
   * положение не ломают.
   */
  constructor(anchor, rules) {
    if (!(anchor instanceof Element)) throw new TypeError("anchor must be an Element");

    this.anchor = anchor;
    this.rules = rules && typeof rules === "object" ? rules : {};
    this.onchoice = null;
    this._value = "";
    this._open = false;
    this._isOpening = false;
    this._openSeq = 0;
    this._openPromise = null;
    this._destroyed = false;
    this._unbind = [];
    this._optionData = new WeakMap();

    this.isInput =
      anchor instanceof HTMLInputElement ||
      anchor instanceof HTMLTextAreaElement ||
      anchor.isContentEditable;

    this.list = this._createList();
    this.list.style.display = "none";

    if (this.rules.CleanDOM) this._detach();
    else this._attach();

    this._bindEvents();
  }

  // ---------- list creation & DOM lifecycle ----------

  _createList() {
    const list = document.createElement("div");
    list.className = "dropdown-list";
    list.style.position = "fixed";
    list.style.margin = "0";
    return list;
  }

  // поставить список в DOM
  _attach() {
    const list = this.list;

    if (this.rules.mountToBody) {
      if (list.parentNode !== document.body) document.body.appendChild(list);
      return;
    }
    if (list.isConnected) return;

    this.anchor.insertAdjacentElement("afterend", list);
  }

  // убрать список из DOM (только в режиме CleanDOM)
  _detach() {
    if (this.rules.CleanDOM && this.list.parentNode) this.list.remove();
  }

  // ---------- events ----------

  _on(target, type, handler, opts) {
    target.addEventListener(type, handler, opts);
    this._unbind.push(() => target.removeEventListener(type, handler, opts));
  }

  // прямой потомок списка, внутри которого произошло событие
  _itemFromEvent(e) {
    let el = e.target;
    while (el && el.parentElement !== this.list) {
      if (el === this.list) return null;
      el = el.parentElement;
    }
    return el || null;
  }

  _bindEvents() {
    this._on(this.list, "mousedown", (e) => e.preventDefault());

    this._on(this.list, "click", (e) => {
      const item = this._itemFromEvent(e);
      if (!item) return;

      const opt = this._optionData.get(item);
      if (
        item.dataset.type === "info" ||
        item.dataset.disabled === "true" ||
        opt?.disabled
      ) {
        return;
      }

      if (item.dataset.type === "checkbox") {
        const checkbox = item.querySelector('input[type="checkbox"]');
        if (!checkbox) return;
        if (e.target !== checkbox) checkbox.checked = !checkbox.checked;
        this._toggleCheckbox(opt?.text ?? item.textContent, checkbox.checked, item);
        return;
      }

      this._select(opt?.text ?? item.textContent, item);
    });

    if (this.isInput) {
      this._on(this.anchor, "focus", () => this.open());
      this._on(this.anchor, "click", () => this.open());
      this._on(this.anchor, "blur", () => this.close());
      this._on(this.anchor, "input", (e) => {
        if (!e.isTrusted) return;
        this._filter();
      });
    } else {
      const trigger = this.rules.trigger || "click";

      if (trigger === "click") {
        this._on(this.anchor, "click", () => this.toggle());
      } else if (trigger === "focus") {
        this._on(this.anchor, "focus", () => this.open());
        this._on(this.anchor, "blur", () => this.close());
      } else if (trigger === "hover") {
        this._on(this.anchor, "mouseenter", () => this.open());
        this._on(this.anchor, "mouseleave", (e) => {
          if (!this.list.contains(e.relatedTarget)) this.close();
        });
        this._on(this.list, "mouseleave", (e) => {
          if (!this.anchor.contains(e.relatedTarget)) this.close();
        });
      }

      // у не-input нет blur с потерей фокуса — закрываем кликом снаружи и по Escape
      this._on(document, "mousedown", (e) => {
        if (!this._open && !this._isOpening) return;
        if (this.anchor.contains(e.target) || this.list.contains(e.target)) return;
        this.close();
      });
      this._on(document, "keydown", (e) => {
        if (e.key === "Escape" && (this._open || this._isOpening)) this.close();
      });
    }

    // при скролле/ресайзе пересчитываем позицию (игнорируем скролл самого списка)
    const onResize = () => { if (this._open) this._position(); };
    const onScroll = (e) => {
      if (!this._open) return;
      const target = e.target;
      if (target === this.list || (target instanceof Node && this.list.contains(target))) return;
      if (target === window || target === document || (target instanceof Node && target.contains(this.anchor))) {
        this._position();
      }
    };
    this._on(window, "resize", onResize);
    this._on(window, "scroll", onScroll, true);
  }

  // ---------- filtering (только для input) ----------

  _getText() {
    return "value" in this.anchor ? this.anchor.value : this.anchor.textContent;
  }

  _filter() {
    const filter = this._getText().toLowerCase();
    const forever = (this.rules.TextForeverDisplay || "").toLowerCase();
    let shown = 0;

    for (const item of this.list.children) {
      const opt = this._optionData.get(item);
      if (opt && opt.visible === false) {
        item.style.display = "none";
        continue;
      }
      const text = item.textContent.toLowerCase();
      const visible =
        this.rules.showAllAnytime ||
        text.includes(filter) ||
        (forever && text === forever);
      item.style.display = visible ? "flex" : "none";
      if (visible) shown++;
    }

    if (shown === 0) this.close();
    else if (!this._open) this.open();
  }

  // ---------- open / close ----------

  _syncItemAfterCallBefore(div, stored, snapshot, result) {
    if (result && typeof result === "object") {
      if ("checked" in result) stored.checked = Boolean(result.checked);
      if ("text" in result) stored.text = result.text ?? "";
      if ("hint" in result) stored.hint = result.hint;
      if ("callbackName" in result) stored.callbackName = result.callbackName;
      if ("visible" in result) stored.visible = Boolean(result.visible);
      if ("disabled" in result) stored.disabled = Boolean(result.disabled);
    }

    const {
      checkbox,
      label,
      prevChecked,
      prevText,
      prevHint,
      prevCallbackName,
      prevVisible,
      prevDisabled,
      prevDomChecked,
      prevDomText,
      prevDomHint,
      prevDomDisplay,
      prevDomDisabled,
    } = snapshot;

    if (stored.type === "checkbox") {
      if (stored.checked !== prevChecked) {
        stored.checked = Boolean(stored.checked);
        if (checkbox) checkbox.checked = stored.checked;
      } else if (checkbox && checkbox.checked !== prevDomChecked) {
        stored.checked = checkbox.checked;
      }
    }

    if (stored.text !== prevText) {
      const nextText = stored.text ?? "";
      stored.text = nextText;
      if (label) {
        label.textContent = nextText;
      } else {
        div.textContent = nextText;
      }
    } else {
      const domText = label ? label.textContent : div.textContent;
      if (domText !== prevDomText) stored.text = domText;
    }

    if (stored.hint !== prevHint) {
      div.title = stored.hint ? String(stored.hint) : "";
    } else if (div.title !== prevDomHint) {
      stored.hint = div.title;
    }

    if (stored.callbackName !== prevCallbackName) {
      if (stored.callbackName !== undefined && stored.callbackName !== null) {
        div.dataset.callbackName = String(stored.callbackName);
      } else {
        delete div.dataset.callbackName;
      }
    }

    if (stored.visible !== prevVisible) {
      stored.visible = Boolean(stored.visible);
      div.style.display = stored.visible ? "" : "none";
    } else if (div.style.display !== prevDomDisplay) {
      stored.visible = div.style.display !== "none";
    }

    if (stored.disabled !== prevDisabled) {
      stored.setDisabled(stored.disabled);
    } else if (div.classList.contains("is-disabled") !== prevDomDisabled) {
      stored.setDisabled(div.classList.contains("is-disabled"));
    }
  }

  _runCallBefore() {
    const promises = [];

    for (const div of [...this.list.children]) {
      const stored = this._optionData.get(div);
      if (!stored || typeof stored.callBefore !== "function") continue;

      const isCheckbox = stored.type === "checkbox";
      const checkbox = isCheckbox ? div.querySelector('input[type="checkbox"]') : null;
      const label = div.querySelector("span.dropdown-option-label") || (isCheckbox ? div.querySelector("span") : null);

      const snapshot = {
        checkbox,
        label,
        prevChecked: stored.checked,
        prevText: stored.text,
        prevHint: stored.hint,
        prevCallbackName: stored.callbackName,
        prevVisible: stored.visible,
        prevDisabled: stored.disabled,
        prevDomChecked: checkbox ? checkbox.checked : undefined,
        prevDomText: label ? label.textContent : div.textContent,
        prevDomHint: div.title,
        prevDomDisplay: div.style.display,
        prevDomDisabled: div.classList.contains("is-disabled"),
      };

      const ctx = {
        option: stored,
        item: div,
        checkbox,
        controller: this,
        setVisible: stored.setVisible,
        setDisabled: stored.setDisabled,
      };

      const res = stored.callBefore(ctx);
      if (res && typeof res.then === "function") {
        promises.push(
          res.then((resolved) => {
            this._syncItemAfterCallBefore(div, stored, snapshot, resolved);
          })
        );
      } else {
        this._syncItemAfterCallBefore(div, stored, snapshot, res);
      }
    }

    return promises.length > 0 ? Promise.all(promises) : null;
  }

  _finishOpen(seq) {
    if (this._destroyed || seq !== this._openSeq) return;
    this._isOpening = false;
    this._openPromise = null;
    this._open = true;
    this._attach();
    this.list.style.display = "flex";
    this._position();
  }

  open() {
    if (this._destroyed || this._open) return Promise.resolve();
    if (this._isOpening) return this._openPromise || Promise.resolve();

    const seq = ++this._openSeq;
    this._isOpening = true;

    let pending;
    try {
      pending = this._runCallBefore();
    } catch (err) {
      if (seq === this._openSeq) {
        this._isOpening = false;
        this._openPromise = null;
      }
      return Promise.reject(err);
    }

    if (pending && typeof pending.then === "function") {
      this._openPromise = pending.then(
        () => this._finishOpen(seq),
        (err) => {
          if (seq === this._openSeq) {
            this._isOpening = false;
            this._openPromise = null;
          }
          throw err;
        }
      );
      return this._openPromise;
    }

    this._finishOpen(seq);
    return Promise.resolve();
  }

  close() {
    this._openSeq++;
    this._isOpening = false;
    this._openPromise = null;
    this._open = false;
    this.list.style.display = "none";
    this._detach();
  }

  toggle() {
    if (this._open || this._isOpening) {
      this.close();
      return Promise.resolve();
    }
    return this.open();
  }

  get isOpen() {
    return this._open;
  }

  refresh() {
    if (!this._open || this._destroyed) return Promise.resolve();
    const pending = this._runCallBefore();
    if (pending && typeof pending.then === "function") {
      return pending.then(() => {
        if (this._open && !this._destroyed) this._position();
      });
    }
    this._position();
    return Promise.resolve();
  }

  _position() {
    const list = this.list;
    const anchorRect = this.anchor.getBoundingClientRect();

    list.classList.remove("up", "down");
    list.style.left = "0px";
    list.style.top = "0px";
    list.style.right = "auto";
    list.style.bottom = "auto";
    list.style.minWidth = anchorRect.width + "px";

    // размеры измеряем уже после сброса позиции и выставления minWidth
    const rect = list.getBoundingClientRect();

    // где на самом деле находится (0,0) для этого fixed-списка: у окна это 0,0,
    // а если у предка есть transform/backdrop-filter, то левый верхний угол предка
    const ox = rect.left;
    const oy = rect.top;

    const spaceBelow = window.innerHeight - anchorRect.bottom;
    const spaceAbove = anchorRect.top;

    const goUp =
      (spaceAbove > rect.height || spaceBelow < rect.height) &&
      !this.rules.YDirectionDownOnly;

    list.classList.add(goUp ? "up" : "down");

    // горизонталь: от левого края anchor, но не выходим за экран
    let left = anchorRect.left;
    if (left + rect.width > window.innerWidth) left = window.innerWidth - rect.width;
    if (left < 0) left = 0;

    const top = goUp ? anchorRect.top - rect.height : anchorRect.bottom;

    list.style.left = left - ox + "px";
    list.style.top = top - oy + "px";
  }

  // ---------- selection ----------

  _buildChoicePayload(item, extra = {}) {
    const opt = this._optionData.get(item) || {};
    const type = opt.type || item.dataset.type || "option";
    const text = opt.text ?? item.textContent;
    return {
      ...opt,
      text,
      value: text,
      type,
      callbackName: opt.callbackName ?? null,
      item,
      ...extra,
    };
  }

  _select(value, item) {
    this._value = value;

    if (this.isInput) {
      if ("value" in this.anchor) this.anchor.value = value;
      else this.anchor.textContent = value;
    } else if (this.rules.setAnchorText) {
      this.anchor.textContent = value;
    }

    for (const el of this.list.children) {
      const opt = this._optionData.get(el);
      el.style.display = opt && opt.visible === false ? "none" : (this.isInput ? "flex" : "");
    }
    if (this.rules.closeOnSelect !== false) this.close();

    // input-событие оставлено для совместимости с исходным контроллером
    if (this.isInput) this.anchor.dispatchEvent(new Event("input", { bubbles: true }));
    const payload = this._buildChoicePayload(item, { value, type: "option" });
    this.anchor.dispatchEvent(
      new CustomEvent("dropdownchange", {
        bubbles: true,
        detail: payload,
      })
    );

    if (this.onchoice) this.onchoice(payload);
  }

  _toggleCheckbox(value, checked, item) {
    const opt = this._optionData.get(item);
    if (opt) opt.checked = checked;

    if (this.rules.closeOnCheckbox) this.close();

    const payload = this._buildChoicePayload(item, { value, checked, type: "checkbox" });
    this.anchor.dispatchEvent(
      new CustomEvent("dropdownchange", {
        bubbles: true,
        detail: payload,
      })
    );

    if (this.onchoice) this.onchoice(payload);
  }

  // ---------- public API ----------

  /**
   * @param {Array<{text: string, type?: "option"|"checkbox"|"info", icon?: string, disabled?: boolean, checked?: boolean, callbackName?: string, hint?: string, visible?: boolean, callBefore?: (ctx: {option: object, item: HTMLDivElement, checkbox: HTMLInputElement|null, controller: AnchorDropdownController, setVisible: (visible: any) => object, setDisabled: (disabled: any) => object}) => any}>} options
   */
  setOptions(options) {
    const newOptions = [...options];
    this.list.innerHTML = "";
    this._optionData = new WeakMap();
    if (this.rules.TextForeverDisplay !== undefined) {
      const forever = this.rules.TextForeverDisplay;
      newOptions.unshift(
        typeof forever === "object" && forever !== null
          ? forever
          : { text: String(forever), type: "option" }
      );
    }

    for (const opt of newOptions) {
      if (!opt || typeof opt !== "object") {
        throw new TypeError("AnchorDropdownController.setOptions: each option must be an object { text, type }");
      }
      if (opt.callBefore !== undefined && opt.callBefore !== null && typeof opt.callBefore !== "function") {
        throw new TypeError("AnchorDropdownController.setOptions: opt.callBefore must be a function");
      }

      const type = opt.type || "option";
      const text = opt.text ?? "";
      const div = document.createElement("div");
      div.dataset.type = type;
      if (opt.callbackName !== undefined && opt.callbackName !== null) {
        div.dataset.callbackName = String(opt.callbackName);
      }

      const stored = {
        ...opt,
        text,
        type,
        visible: opt.visible === undefined ? true : Boolean(opt.visible),
        disabled: Boolean(opt.disabled),
      };
      stored.setVisible = (visible) => {
        const next = Boolean(visible);
        stored.visible = next;
        div.style.display = next ? "" : "none";
        return stored;
      };
      stored.setDisabled = (disabled) => {
        const next = Boolean(disabled);
        stored.disabled = next;
        div.classList.toggle("is-disabled", next);
        if (next) div.dataset.disabled = "true";
        else delete div.dataset.disabled;
        return stored;
      };
      if (!stored.visible) div.style.display = "none";
      if (stored.disabled) stored.setDisabled(true);
      if (type === "checkbox") {
        const checked = Boolean(opt.checked);
        stored.checked = checked;

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = checked;

        const label = document.createElement("span");
        label.textContent = text;

        div.append(checkbox, label);
      } else if (typeof opt.icon === "string" && opt.icon.length > 0) {
        const img = document.createElement("img");
        img.className = "dropdown-option-icon";
        img.src = opt.icon;
        img.alt = "";

        const label = document.createElement("span");
        label.className = "dropdown-option-label";
        label.textContent = text;

        div.append(img, label);
      } else {
        div.textContent = text;
      }
	  if (opt.hint) {
		  div.title = opt.hint;
	  }

      this._optionData.set(div, stored);
      this.list.appendChild(div);
    }
  }

  get value() {
    return this.isInput ? this._getText() : this._value;
  }

  setOnChoice(callback) {
    this.onchoice = callback;
  }

  setVisible(visible) {
    const next = Boolean(visible);
    this.anchor.style.display = next ? "" : "none";
    if (!next) this.close();
  }

  destroy() {
    this._destroyed = true;
    for (const off of this._unbind) off();
    this._unbind = [];
    this.close();
    this.list.remove();
  }

  /**
   * @param {Element|Element[]|NodeList|string} targets - один элемент, массив, NodeList
   *   или CSS-селектор (находит все совпадения)
   * @param {object} [rules] - одни и те же правила для всех targets
   * @returns {AnchorDropdownController|AnchorDropdownController[]}
   *   один контроллер для одиночного элемента, массив — для списка
   */
  static register(targets, rules) {
    const isMany =
      typeof targets === "string" ||
      Array.isArray(targets) ||
      targets instanceof NodeList ||
      targets instanceof HTMLCollection;

    if (!isMany) return new AnchorDropdownController(targets, rules);

    const elements =
      typeof targets === "string"
        ? document.querySelectorAll(targets)
        : targets;

    return Array.from(elements, (el) => new AnchorDropdownController(el, rules));
  }
}