<script setup lang="ts">
import betData, {type Match, type Participant} from "@/modules/betData.ts"
import BetButton from "./BetButton.vue"
import WagerRow from "./WagerRow.vue"
import isLargeWager from "@/modules/isLargeWager.ts"
import Meter from "./Meter.vue"

const props = defineProps<{
	match: Match
	selectedParticipant?: Participant
}>()

const selectedParticipantId = defineModel<string>()
const selectedParticipantIndex = computed(() => {
	const index = props.match.participants.findIndex((participant) => participant.id === props.selectedParticipant?.id)
	if (index === -1) {
		return undefined
	} else {
		return index
	}
})
const placedBetParticipantIndex = computed(() => {
	if (placedBet.value) {
		return props.match.participants.findIndex((participant) => participant.id === placedBet.value?.participantId)
	}
})

const pools = computed(() => {
	const pools: number[] = []

	props.match.participants.forEach((participant) => {
		pools.push(participant.pool)
	})

	return pools
})
const total = computed(() => {
	return pools.value.reduce((total, current) => total + current, 0)
})

const placedBet = computed(() => {
	return betData.placedBets.find((bet) => bet.matchId === props.match.id)
})
const largeWager = computed(() => isLargeWager(wager.value, placedBet.value))

watchEffect(() => {
	console.log(selectedParticipantIndex.value, placedBet.value)
})

const wager = ref(0)
const payoutInfo = ref({
	pool: 1,
	total: 2,
	multiplier: 2,
	payout: 0,
	profit: 0,
})

function setMidpointWager() {
	if (props.match.participants.length !== 2) return

	const participant0 = props.match.participants[0]!
	const participant1 = props.match.participants[1]!

	if (participant0.pool === participant1.pool) {
		wager.value = 0
		return
	}

	selectedParticipantId.value = participant0.pool < participant1.pool ? participant0.id : participant1.id
	wager.value = Math.abs(participant0.pool - participant1.pool)
}
</script>

<template>
	<button
		title="Set wager to midpoint"
		@click="setMidpointWager()"
		class="zen:hidden cursor-ball-pointer absolute left-1/2 h-min w-[20px] -translate-x-1/2 -translate-y-[calc(100%+2px)] text-center text-[#f0c94a] select-none hover:text-white"
		style="text-box-edge: cap alphabetic; text-box-trim: trim-both"
	>
		▼
	</button>
	<Meter
		:values="
			match.participants.map((participant) =>
				placedBet?.participantId === participant.id ? participant.pool - placedBet.wager : participant.pool,
			)
		"
		:added="
			selectedParticipantIndex !== undefined || placedBetParticipantIndex !== undefined
				? {
						index: selectedParticipantIndex ?? placedBetParticipantIndex ?? 0,
						value: placedBet?.wager ?? wager,
					}
				: undefined
		"
		:recolor-added="largeWager"
		class="zen:hidden h-8"
	/>
	<Meter
		:values="match.participants.map((participant) => participant.backers)"
		:added="
			selectedParticipantIndex !== undefined || placedBetParticipantIndex !== undefined
				? {
						index: selectedParticipantIndex ?? placedBetParticipantIndex ?? 0,
						value: (placedBet?.wager ?? wager) === 0 ? 0 : 1, // Only show if wager is above 0 coins
					}
				: undefined
		"
		:recolor-added="largeWager"
		stripe-width="2px"
		class="zen:hidden mt-0.5 h-4 text-sm"
	/>
	<WagerRow
		v-if="!placedBet"
		v-model="wager"
		:total
		:selected-participant
		@payout-info-updated="
			(value) => {
				payoutInfo = value
			}
		"
	/>

	<BetButton :match :wager :selected-participant />
</template>
