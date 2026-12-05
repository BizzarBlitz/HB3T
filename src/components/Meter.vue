<script setup lang="ts">
const props = defineProps<{
	values: number[]
	added?: {
		index: number
		value: number
	}
	recolorAdded?: boolean // If true, uses gold instead of green for gains color
	stripeWidth?: string
}>()

const METER_COLORS = [
	"#5a8bf0", // Blue
	"#e05c5c", // Red
	"#3fc478", // Green
	"#ffd35c", // Yellow
]

const total = computed(() => props.values.reduce((all, current) => all + current))
const addedTotal = computed(() => total.value + (props.added?.value ?? 0))
</script>

<template>
	<div
		class="flex flex-row overflow-hidden rounded-sm border-1 border-[#3a6b45] text-white"
		:style="`--total: ${addedTotal}`"
	>
		<div
			v-for="(meterValue, i) in values"
			class="pool-bar flex min-w-0 shrink-1 grow basis-(--width) flex-row flex-nowrap content-center items-center gap-[0.5ch] font-black whitespace-nowrap transition-[flex-basis] will-change-[flex-basis] text-shadow-[0_1px_2px_black]"
			:class="[
				{
					'pl-2': i === 0,
					'text-left': i === 0,
					'pr-2': i === values.length - 1,
					'text-right': i === values.length - 1,
					'flex-row-reverse': i === values.length - 1,
					// grow: i === participants.length - 1, // Close 1px gap between last element and border
				},
			]"
			:style="{
				'--value': meterValue,
				'--width': `calc(var(--value)/var(--total) * 100%)`,
				'background-color': ` ${METER_COLORS[i]}`,
				order: i * 10,
			}"
		>
			<span class="z-1">{{ meterValue.toLocaleString() }}</span>
			<span
				v-show="added?.index === i && added?.value !== 0"
				class="z-1"
				:class="recolorAdded ? 'text-gold' : 'text-cash'"
				>+</span
			>
			<span
				v-show="added?.index === i && added?.value !== 0"
				class="z-1"
				:class="recolorAdded ? 'text-gold' : 'text-cash'"
			>
				{{ added?.value.toLocaleString() }}
			</span>
		</div>

		<div
			class="border-0 bg-fixed duration-200 will-change-[flex-basis] motion-safe:transition-[flex-basis]"
			:class="{
				'border-l-0': added?.index !== values.length - 1,
				'border-r-0': added?.index === values.length - 1,
				// 'opacity-0': !(wager > 0 && selectedParticipant !== undefined),
			}"
			style="
				background: repeating-linear-gradient(
					45deg,
					var(--selected-color),
					var(--selected-color) var(--stripe-width),
					var(--selected-color) var(--stripe-width),
					var(--selected-color) calc(var(--stripe-width) * 2)
				);
			"
			:style="{
				'--stripe-width': stripeWidth ?? '5px',
				'--selected-color': METER_COLORS[added?.index ?? 0],
				'--stripe-color': recolorAdded ? 'var(--color-gold)' : 'var(--color-cash)',
				'--added': added?.value ?? 0,
				'--width': 'calc(var(--added)/var(--total) * 100%)',
				order: (added?.index === values.length - 1 ? -1 : 1) + (added?.index ?? 0) * 10,
				'flex-basis': 'var(--width)',
				'border-color': 'var(--selected-color)',
			}"
		>
			<div class="wager-stripes h-full w-full will-change-[opacity,_background-position]"></div>
		</div>
	</div>
</template>

<style scoped>
@keyframes scroll-stripes {
	0% {
		background-position: 0 0;
	}
	100% {
		background-position: calc(4 * var(--stripe-width, 5px) * sqrt(2)) 0;
	}
}
.wager-stripes {
	background-size: calc(2 * var(--stripe-width) * sqrt(2));
	/* background-size: 200% 200%; */
	background-image: repeating-linear-gradient(
		45deg,
		color-mix(in oklab, var(--stripe-color) 80%, transparent),
		color-mix(in oklab, var(--stripe-color) 80%, transparent) var(--stripe-width),
		var(--selected-color) var(--stripe-width),
		var(--selected-color) calc(var(--stripe-width) * 2)
	);

	@media (prefers-reduced-motion: no-preference) {
		animation:
			scroll-stripes 2s linear infinite,
			var(--animate-pulse) /* pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite */;
	}
}
</style>
