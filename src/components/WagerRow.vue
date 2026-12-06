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

const CHIP_VALUES = {
	base: [10, 50, 100, 500], // Vanilla website values
	large: [10, 100, 1000, 10000], // Default extension values
	percentage: [5e-2, 10e-2, 20e-2, 25e-2], // Percentage values
	percentageLarge: [10e-2, 20e-2, 25e-2, 50e-2], // Larger percentage values
}

const CHIP_COLORS: [string, string][] = [
	["#5a8bf0", "#2a4f9c"],
	["#e05c5c", "#8f2323"],
	["#3fc478", "#146834"],
	["#ffd35c", "#a06a10"],
]
const ALL_IN_CHIP_COLORS: [string, string] = ["#3a3a3a", "#0a0a0a"]

const wager = defineModel<number>({
	default: 0,
})

const emit = defineEmits<{
	payoutInfoUpdated: [payoutInfo: PayoutInfo]
}>()

const userCoins = computed(() => {
	const coinText = document.querySelector("#hbb-pw-coins")?.textContent // "XX,XXX coins"
	if (!coinText) return 0 // Profile widget doesn't exist for some reason

	const coinAmount = parseInt(coinText.replaceAll(/\D/g, "")) // Remove non-numbers from text
	return isNaN(coinAmount) ? 0 : coinAmount
})

const useLargerChipValues = useStoredValue("local:setting-larger-chip-values", true)
const usePercentage = useStoredValue("local:setting-percentage-chips", false)

const chipValues = computed(() => {
	const largeChips = useLargerChipValues.isLoading.value || useLargerChipValues.state.value
	const percentageChips = usePercentage.isLoading.value || usePercentage.state.value

	if (percentageChips) {
		const percentages = largeChips ? CHIP_VALUES.percentageLarge : CHIP_VALUES.percentage
		return percentages.map((percentage) => Math.round(percentage * userCoins.value))
	}

	return largeChips ? CHIP_VALUES.large : CHIP_VALUES.base
})

const chipLabels = computed(() => {
	return chipValues.value.map((chipValue) => {
		// Percentage value
		if (usePercentage.isLoading.value || usePercentage.state.value) {
			return `${Math.round((chipValue / userCoins.value) * 100)}%`
		}

		// Regular value
		if (chipValue >= 1) {
			return chipValue.toLocaleString()
		}

		// Custom value (-1)
		return "ALL IN"
	})
})

const wagerInput = ref("")
watch(wagerInput, (newInput) => {
	const wagerNumber = parseInt(newInput)
	wager.value = isNaN(wagerNumber) ? 0 : wagerNumber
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
	wagerInput.value = userCoins.value.toString()
}
</script>

<template>
	<div class="mt-3 flex items-center gap-2">
		<Chip
			v-for="(value, i) in chipValues"
			:amount="value"
			:chipLabel="chipLabels[i]"
			:color0="CHIP_COLORS[i]?.[0] ?? CHIP_COLORS[0]![0]"
			:color1="CHIP_COLORS[i]?.[1] ?? CHIP_COLORS[0]![1]"
			@click="incrementWager(value)"
		/>
		<Chip
			:amount="-1"
			chipLabel="ALL IN"
			:color0="ALL_IN_CHIP_COLORS[0]"
			:color1="ALL_IN_CHIP_COLORS[1]"
			@click="incrementWager(-1)"
			style="color: var(--color-amber-300); /* Tailwind class gets overridden */"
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
