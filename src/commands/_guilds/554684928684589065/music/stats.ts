import { Subcommand } from "@/builders/commands"
import { Container, Text } from "@/builders/components"
import { hasPlayer } from "@/modules/music"
import { type AnyTextableGuildChannel, type CommandInteraction, MessageFlags } from "oceanic.js"

export const cmd = Subcommand("stats", "music node stats")

const label = ["d", "h", "m", "s"]

const msToTime = (ms: number) => {
	const seconds = Math.floor((ms / 1000) % 60)
	const minutes = Math.floor((ms / (1000 * 60)) % 60)
	const hours = Math.floor((ms / (1000 * 60 * 60)) % 24)
	const days = Math.floor(ms / (1000 * 60 * 60 * 24))

	return [days, hours, minutes, seconds].reduce((prev, cur, i) => prev + `${cur}${label[i]} `, "")
}

const progBar = (used1: number, used2: number, total = 1, length = 40) => {
	const r1 = Math.ceil((used1 / total) * length)
	const r2 = Math.ceil((used2 / total) * length) - r1

	return "═".repeat(r1) + (r2 ? "─".repeat(r2) : "") + "╌".repeat(length - r1 - r2)
}

const b2mb = (b: number) => (b / 1_000_000).toFixed(1) + "mb"

export async function main(interaction: CommandInteraction<AnyTextableGuildChannel>) {
	const player = await hasPlayer(interaction)
	if (!player) return

	const stats = await player.node.rest.getStats() || player.node.stats
	if (!stats || stats.uptime === 0) return await interaction.reply("no stats available yet")

	const { uptime, cpu, memory } = stats

	await interaction.reply({
		flags: MessageFlags.IS_COMPONENTS_V2 | MessageFlags.EPHEMERAL,
		components: [
			Container([
				Text(`node \`${player.node.options.identifier}\` up for ${msToTime(uptime)}`),
				Text(
					`### cpu: ${(cpu.lavalinkLoad * 100).toPrecision(2)}% / ${(cpu.systemLoad * 100).toPrecision(2)}%\n\`${
						progBar(cpu.lavalinkLoad, cpu.systemLoad)
					}\``,
				),
				Text(
					`### mem: ${b2mb(memory.used)} / ${b2mb(memory.reservable - memory.free)} / ${b2mb(memory.reservable)}\n\`${
						progBar(memory.used, memory.reservable - memory.free, memory.reservable)
					}\``,
				),
			]),
		],
	})
}
