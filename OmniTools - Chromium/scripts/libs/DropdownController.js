class DropDownController {
  constructor(root, rules) {
    this.root = root;
    this.input = root.querySelector("input");
    this.list = root.querySelector(".dropdown-list");
    this.onchoice = null;
	this.rules = rules;
	// { 
	//     showAllAnytime (bool): -> show all even if in input value is any value
	//     YDirectionDownOnly (bool): -> 
	//     TextForeverDisplay (str): ->  display some text item avoiding filtering 
	// }
		
	
	
	if (typeof rules !== "object" || rules === null) {this.rules = {}}

    this.list.style.display = "none";
    this._bindEvents();
  }

  _bindEvents() {
	  this.list.addEventListener("mousedown", (e) => e.preventDefault());

	  this.input.addEventListener("focus", () => this._showList());
	  this.input.addEventListener("click", () => this._showList());
	  this.input.addEventListener("blur", () => {
		this.list.style.display = "none";
	  });

	  this.input.addEventListener("input", (e) => {
		if (!e.isTrusted) return;
		const filter = this.input.value.toLowerCase();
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

		if (shown === 0) this.list.style.display = "none";
		else if (this.list.style.display === "none") this._showList();
	  });

	  this.list.addEventListener("click", (e) => {
		const item = e.target.closest(".dropdown-list > *");
		if (item) this._select(item.textContent);
	  });
	}

  _showList() {
	  if (this.list.children.length === 0) return;
	  this.list.style.display = "flex";
	  this.list.classList.remove("up", "down");
	  this.list.style.left = "";
	  this.list.style.right = "";

	  const rect = this.list.getBoundingClientRect();
	  const inputRect = this.input.getBoundingClientRect();
	  const windowHeight = window.innerHeight;
	  const spaceBelow = windowHeight - inputRect.bottom;
	  const spaceAbove = inputRect.top;

	  if ((spaceAbove > rect.height || spaceBelow < rect.height) && !this.rules.YDirectionDownOnly) {
		this.list.classList.add("up");
	  } else {
		this.list.classList.add("down");
	  }

	  const listRect = this.list.getBoundingClientRect();
	  if (listRect.right > window.innerWidth) {
		this.list.style.right = "0";
		this.list.style.left = "auto";
	  } else if (listRect.left < 0) {
		this.list.style.left = "0";
		this.list.style.right = "auto";
	  }
	}


  _select(value) {
	  this.input.value = value;
	  this.list.style.display = "none";
	  for (const item of this.list.children) item.style.display = "flex";
	  this.input.dispatchEvent(new Event("input", { bubbles: true }));
	  if (this.onchoice) this.onchoice(value);
  }

  setOptions(options) {
	let newOptions = [...options];
    this.list.innerHTML = "";
	if (this.rules.TextForeverDisplay !== undefined) { newOptions.unshift(this.rules.TextForeverDisplay) }
	
    for (const opt of newOptions) {
      const div = document.createElement("div");
      div.textContent = opt;
      this.list.appendChild(div);
    }
  }

  get value() {
    return this.input.value;
  }

  setOnChoice(callback) {
    this.onchoice = callback;
  }

  static register(element, rules) {
    return new DropDownController(element, rules);
  }
}