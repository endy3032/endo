import { Subcommand } from "@/builders/commands"
import { inSameVC, isPlaying } from "modules/music"
import { type AnyTextableGuildChannel, CommandInteraction, MessageFlags } from "oceanic.js"

export const cmd = Subcommand("resume", "Resume musik")

export async function main(interaction: CommandInteraction<AnyTextableGuildChannel>) {
	await interaction.defer()

	const res = await isPlaying(interaction)
	if (!res || !await inSameVC(interaction)) return

	if (!res.player.paused) return await interaction.editOriginal("already playing", { flags: MessageFlags.EPHEMERAL })

	await res.player.pause(false)
	await interaction.editOriginal("resuming")
}
