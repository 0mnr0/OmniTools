const HomeworkFilterTypes = {
	Group: {
		"key": "Group",
		"name": "Фильтр групп",
		"field": "group",
		"mode": "exact"
	},
	StudentCreds: {
		"key": "StudentCreds",
		"name": "Фильтр по ФИО",
		"field": "fio_stud",
		"mode": "includes"
	},
	NameSpec: {
		"key": "NameSpec",
		"name": "Фильтр по предмету",
		"field": "name_spec",
		"mode": "exact"
	},
	GivenDate: {
		"key": "GivenDate",
		"name": "Фильтр по дате выдачи",
		"field": "teach_date",
		"mode": "date"
	},
}

const CurrentFilters = {
	HWWin: {},
	Rapid: []
}

const HomeworkFiltering = {
	// Selected Filter Storage is input value as: "CurrentFilters.HWWin"

	AddFilter: (selectedFilterStorage, filterType, value = null) => {
		if (!selectedFilterStorage || !filterType) return;
		if (Object.prototype.hasOwnProperty.call(selectedFilterStorage, filterType.key)) return;

		const filterCopy = { ...filterType };
		if (value !== null && value !== undefined && !(typeof value === "string" && value.trim() === "")) {
			filterCopy.value = value;
		}
		selectedFilterStorage[filterType.key] = filterCopy;
	},

	SetFilter: (selectedFilterStorage, filterType, value) => {
		if (!selectedFilterStorage || !filterType) return;
		if (value === null || value === undefined || (typeof value === "string" && value.trim() === "")) {
			HomeworkFiltering.RemoveFilter(selectedFilterStorage, filterType);
			return;
		}

		if (!Object.prototype.hasOwnProperty.call(selectedFilterStorage, filterType.key)) {
			selectedFilterStorage[filterType.key] = { ...filterType, value };
		} else {
			selectedFilterStorage[filterType.key].value = value;
		}
	},

	RemoveFilter: (selectedFilterStorage, filterType) => {
		if (!selectedFilterStorage || !filterType) return;
		const key = typeof filterType === "string" ? filterType : filterType.key;
		if (key && Object.prototype.hasOwnProperty.call(selectedFilterStorage, key)) {
			delete selectedFilterStorage[key];
		}
	},

	GetFilters: (selectedFilterStorage) => {
		return selectedFilterStorage;
	},

	ClearFilter: (selectedFilterStorage) => {
		if (!selectedFilterStorage) return;
		if (Array.isArray(selectedFilterStorage)) {
			selectedFilterStorage.length = 0;
		} else {
			Object.keys(selectedFilterStorage).forEach(key => {
				delete selectedFilterStorage[key];
			});
		}
	},

	HasActiveFilters: (selectedFilterStorage) => {
		if (!selectedFilterStorage) return false;
		const filters = Array.isArray(selectedFilterStorage)
			? selectedFilterStorage
			: Object.values(selectedFilterStorage);

		return filters.some(filter =>
			filter &&
			filter.value !== null &&
			filter.value !== undefined &&
			!(typeof filter.value === "string" && filter.value.trim() === "")
		);
	},

	Matches: (hw, selectedFilterStorage) => {
		if (!selectedFilterStorage) return true;
		const filters = Array.isArray(selectedFilterStorage)
			? selectedFilterStorage
			: Object.values(selectedFilterStorage);

		for (const filter of filters) {
			if (!filter || filter.value === null || filter.value === undefined) continue;
			if (typeof filter.value === "string" && filter.value.trim() === "") continue;

			const rawVal = hw?.[filter.field];
			if (rawVal === null || rawVal === undefined) return false;

			if (filter.mode === "includes") {
				const needle = String(filter.value).trim().toLowerCase();
				if (!String(rawVal).toLowerCase().includes(needle)) return false;
			} else if (filter.mode === "date") {
				const targetDate = String(filter.value).trim();
				const formatted = typeof toNormalDateS === "function" ? toNormalDateS(rawVal) : null;
				if (formatted !== targetDate && String(rawVal).trim() !== targetDate) return false;
			} else {
				if (String(rawVal) !== String(filter.value)) return false;
			}
		}

		return true;
	},

	ProcessThroughFilters: (HWList, selectedFilterStorage) => {
		if (!Array.isArray(HWList)) return [];
		if (!selectedFilterStorage) return [...HWList];
		return HWList.filter(hw => HomeworkFiltering.Matches(hw, selectedFilterStorage));
	}
}