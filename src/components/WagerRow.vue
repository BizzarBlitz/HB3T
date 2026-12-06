<script setup lang="ts">
import Chip from "./Chip.vue"
import Payout, {type PayoutInfo} from "./Payout.vue"
import useStoredValue from "@/modules/composables/useStoredValue.ts"

defineProps<{
	selectedParticipant?: {
		pool: number
		id: string
	}
	total: number
}>()

const wager = defineModel<number>({
	default: 0,
})

const emit = defineEmits<{
	payoutInfoUpdated: [payoutInfo: PayoutInfo]
}>()

const coinAmountString = computed(() => {
	const coinText = document.querySelector("#hbb-pw-coins")?.textContent // "XX,XXX coins"
	if (!coinText) return // Profile widget doesn't exist for some reason

	return coinText.replaceAll(/\D/g, "") // Remove commas and decimals (for europeans)
})

const coinAmount = computed(() => {
	if (!coinAmountString.value) return 0 // missing widget again
	return parseInt(coinAmountString.value)
})



const useLargerChipValues = useStoredValue("local:setting-larger-chip-values", true)
const usePercentage = useStoredValue("local:setting-percentage-wagers", false)

const chipPercentages = computed(() => {
	const largeChips = useLargerChipValues.isLoading.value || useLargerChipValues.state.value
	const multiplicationFactor = largeChips ? 2 : 1

	return [
	0.05 * multiplicationFactor, 
	0.1 * multiplicationFactor, 
	0.2 * multiplicationFactor, 
	0.25 * multiplicationFactor
	]
})

const chipValues = computed(() => {
	const largeChips = useLargerChipValues.isLoading.value || useLargerChipValues.state.value
	const percentageChips = usePercentage.isLoading.value || usePercentage.state.value

	if (percentageChips) {
		const [percentOne, percentTwo, percentThree, percentFour] = chipPercentages.value
		if (!percentOne || !percentTwo || !percentThree || !percentFour) return [0,0,0,0] // shut up compiler
		
		return [
		Math.round(percentOne * coinAmount.value), 
		Math.round(percentTwo * coinAmount.value), 
		Math.round(percentThree * coinAmount.value), 
		Math.round(percentFour * coinAmount.value)
		]
	}

	if (largeChips) {
		return [10, 100, 1000, 10000]
	} else {
		return [10, 50, 100, 500]
	}
})

const chipTexts = computed(() => {
	const [first, second, third, fourth] = chipValues.value
	if (!first || !second || !third || !fourth) return ["", "", "", "", "", "all in"]

	if (usePercentage.isLoading.value || usePercentage.state.value) {
		const [percentOne, percentTwo, percentThree, percentFour] = chipPercentages.value
		if (!percentOne || !percentTwo || !percentThree || !percentFour) return ["", "", "", "", "", "all in"]

		return [
			`${percentOne * 100}%`,
			`${percentTwo * 100}%`,
			`${percentThree * 100}%`,
			`${percentFour * 100}%`,
			"all in"
		]
	}

	return [
		first.toLocaleString(),
		second.toLocaleString(),
		third.toLocaleString(),
		fourth.toLocaleString(),
		"all in"
	]
})

const chipColors = [
	["#5a8bf0", "#2a4f9c"],
	["#e05c5c", "#8f2323"],
	["#3fc478", "#146834"],
	["#ffd35c", "#a06a10"],
]

const wagerInput = ref("")
watch(wagerInput, (newInput) => {
	if (Number.isNaN(parseInt(newInput))) {
		wager.value = 0
	} else {
		wager.value = parseInt(newInput)
	}
})

watch(wager, (value, previous) => {
	if (value >= 100_000_000 || previous >= 100_000_000) {
		wagerInput.value = "Relax."
	} else {
		wagerInput.value = value.toString()
	}
})

const chipsOverrideValues = useStoredValue("local:setting-chip-override", false)
function incrementWager(amount: number) {
	if (amount === -1) {
		goAllIn()
		return
	}

	if (chipsOverrideValues.isLoading.value || !chipsOverrideValues.state.value) {
		// Default behavior: Add chip value to wager
		wagerInput.value = (wager.value + amount).toString()
	} else {
		// Otherwise: Chip value overrides wager (like it does on the normal website)
		wagerInput.value = amount.toString()
	}
}

function goAllIn() {
	const coinText = document.querySelector("#hbb-pw-coins")?.textContent // "XX,XXX coins"
	if (!coinText) return // Profile widget doesn't exist for some reason

	const coins = coinText.replaceAll(/\D/g, "") // Remove commas and decimals (for europeans)
	wagerInput.value = coins
}
</script>

<template>
	<div class="mt-3 flex items-center gap-2">
		<Chip
			v-for="(value, i) in chipValues"
			:amount="value"
			:chipText="chipTexts[i] || value.toString()/* fallback to chip value to shut up compiler */" 
			:color0="chipColors[i]![0]!"
			:color1="chipColors[i]![1]!"
			@click="incrementWager(value)"
		/>
		<Chip
			:amount="-1"
			:chipText="'all in'"
			color0="#3a3a3a"
			color1="#0a0a0a"
			@click="incrementWager(-1)"
			style="color: var(--color-amber-300); /* Class gets overridden */"
		/>
		<input
			type="text"
			name="custom-wager"
			v-model="wagerInput"
			placeholder="Wager amount"
			autocomplete="off"
			spellcheck="false"
			class="ml-1 h-8 w-42 rounded-sm border-1 border-amber-300 bg-[#06180d] p-2 text-amber-300"
			style="box-shadow: inset 0 2px 5px white / 0.7"
		/>
		<Payout
			@payout-info-updated="
				(payoutInfo) => {
					emit('payoutInfoUpdated', payoutInfo)
				}
			"
			:wager
			:selected-participant
			:total
		/>
	</div>
</template>
