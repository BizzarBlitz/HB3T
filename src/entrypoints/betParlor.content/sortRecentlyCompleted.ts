import watchForChildren from "@/modules/watchForChildren"

const COLUMNS = ["Player", "Pick", "Wager", "Result", "Payout"]

function sortBy(rowA: HTMLTableRowElement, rowB: HTMLTableRowElement, index: number, type: "text" | "number"): number {
	const valA = rowA.cells[index]?.textContent.trim() ?? ""
	const valB = rowB.cells[index]?.textContent.trim() ?? ""

	if (type === "number") {
		const numA = parseInt(valA.replaceAll(/\D/g, ""))
		const numB = parseInt(valB.replaceAll(/\D/g, ""))

		return numB - numA // Descending order
	}

	return valA.localeCompare(valB) // Alphabetical order
}

export default function () {
	const openMatches = document.body.querySelector("#recently-completed-list")
	watchForChildren(openMatches!, ".match-card", (matchCard) => {
		const table = matchCard.querySelector("table")
		if (!table) return

		const tbody = table.querySelector("tbody")!
		const rows = Array.from(tbody.querySelectorAll("tr"))

		rows.sort((rowA, rowB) => {
			// Sort by payout (this automatically sorts by win as well)
			let sort = sortBy(rowA, rowB, COLUMNS.indexOf("Payout"), "number")
			if (sort !== 0) {
				return sort
			}

			// Sort alphabetically by pick (this only matters when more than 2 participants are in the match)
			sort = sortBy(rowA, rowB, COLUMNS.indexOf("Pick"), "text")
			if (sort !== 0) {
				return sort
			}

			// Sort by wager
			sort = sortBy(rowA, rowB, COLUMNS.indexOf("Wager"), "number")
			if (sort !== 0) {
				return sort
			}

			return sort
		})

		// Move rows
		tbody.append(...rows)
	})
}
