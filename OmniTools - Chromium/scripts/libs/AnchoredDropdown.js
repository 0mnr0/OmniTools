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
   * Опции задаются через setOptions([{ text, type: "option"|"checkbox", checked?, callbackName? }, ...]).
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

      if (item.dataset.type === "checkbox") {
        const checkbox = item.querySelector('input[type="checkbox"]');
        if (!checkbox) return;
        if (e.target !== checkbox) checkbox.checked = !checkbox.checked;
        this._toggleCheckbox(item.textContent, checkbox.checked, item);
        return;
      }

      this._select(item.textContent, item);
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
        if (!this._open) return;
        if (this.anchor.contains(e.target) || this.list.contains(e.target)) return;
        this.close();
      });
      this._on(document, "keydown", (e) => {
        if (e.key === "Escape" && this._open) this.close();
      });
    }

    // при скролле/ресайзе пересчитываем позицию
    const reposition = () => { if (this._open) this._position(); };
    this._on(window, "resize", reposition);
    this._on(window, "scroll", reposition, true);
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

  open() {
    this._open = true;
    this._attach();
    this.list.style.display = "flex";
    this._position();
  }

  close() {
    this._open = false;
    this.list.style.display = "none";
    this._detach();
  }

  toggle() {
    this._open ? this.close() : this.open();
  }

  get isOpen() {
    return this._open;
  }

  _position() {
    const list = this.list;

    list.classList.remove("up", "down");
    list.style.left = "0px";
    list.style.top = "0px";
    list.style.right = "auto";
    list.style.bottom = "auto";
    list.style.minWidth = "";

    const anchorRect = this.anchor.getBoundingClientRect();
    list.style.minWidth = anchorRect.width + "px";

    // размеры измеряем уже после сброса и выставления minWidth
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

    for (const el of this.list.children) el.style.display = "flex";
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
   * @param {Array<{text: string, type?: "option"|"checkbox", checked?: boolean, callbackName?: string, hint?: string}>} options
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

      const type = opt.type || "option";
      const text = opt.text ?? "";
      const div = document.createElement("div");
      div.dataset.type = type;
      if (opt.callbackName !== undefined && opt.callbackName !== null) {
        div.dataset.callbackName = String(opt.callbackName);
      }

      const stored = { ...opt, text, type };
      if (type === "checkbox") {
        const checked = Boolean(opt.checked);
        stored.checked = checked;

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = checked;

        const label = document.createElement("span");
        label.textContent = text;

        div.append(checkbox, label);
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

  destroy() {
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