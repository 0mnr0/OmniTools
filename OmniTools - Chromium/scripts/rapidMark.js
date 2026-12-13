(() => {
	let lastRapidWin = null;
	
	
	function OpenRapidMark(Win) {
		Win.classList.add('RapidShown');
		if (lastRapidWin) return;
		
		lastRapidWin = document.createElement('div');
		lastRapidWin.className = "RapidWindow";
		lastRapidWin.innerHTML = `
			<h3> Выставление отметок по правилам </h3>
			<span class="RapidDescription">Эта функция позволяет поставить отметки по установленым вами правилам</span>
			<span type="divider"></span>
			<div class="RapidRule">
			
				<div class="Line">
					<span class="SetMarkLine"> Поставить оценку: </span>
					<select>
						<option value="setDirect" selected>Фиксированную оценку</option>
						<option value="randomFromTo" selected>Случайно от X до X</option>
					</select>
				</div>
					
			</div>
		`
	}
	window.OpenRapidMark = OpenRapidMark;


})()