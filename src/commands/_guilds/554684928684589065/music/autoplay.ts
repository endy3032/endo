import { Subcommand } from "@/builders/commands"
import { ActionRow, Button, Text } from "@/builders/components"
import { hasPlayer, inSameVC } from "@/modules/music"
import { type AnyTextableGuildChannel, CommandInteraction, ComponentInteraction, ComponentTypes, MessageFlags } from "oceanic.js"

export const cmd = Subcommand("autoplay", "Toggles autoplay")

export async function main(interaction: CommandInteraction<AnyTextableGuildChannel>) {
	const player = await hasPlayer(interaction)
	if (!player) return

	const vc = await inSameVC(interaction)
	if (!vc) return

	const autoplay = player.isAutoplay

	await interaction.reply({
		flags: MessageFlags.IS_COMPONENTS_V2,
		components: [
			Text(`autoplay is currently ${autoplay ? "on" : "off"}`),
			ActionRow([Button("autoplay", `turn ${autoplay ? "off" : "on"}`)]),
		],
	})
}

export async function button(interaction: ComponentInteraction<ComponentTypes.BUTTON, AnyTextableGuildChannel>) {
	const player = await hasPlayer(interaction)
	if (!player) return

	const vc = await inSameVC(interaction)
	if (!vc) return

	const autoplay = player.isAutoplay
	player.setAutoplay(!autoplay, interaction.user)

	await interaction.editParent({
		flags: MessageFlags.IS_COMPONENTS_V2,
		components: [
			Text(`autoplay is currently ${autoplay ? "off" : "on"}`),
			ActionRow([Button("autoplay", `turn ${autoplay ? "on" : "off"}`)]),
		],
	})
}
