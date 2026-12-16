import { Container, Section, Text, Thumbnail } from "@/builders/components"
import { ManagerEventTypes, type Track } from "magmastream"
import { hexToDecimal, services } from "modules/colors"
import { formatDuration } from "modules/helpers"
import { prepareCrossfade, thumbnail } from "modules/music"
import type { MagmastreamEventHandler } from "modules/types"
import { MessageFlags } from "oceanic.js"

export const name = ManagerEventTypes.TrackStart

export const handler: MagmastreamEventHandler<typeof name> = async (player, track, _, bot) => {
	const title = track.uri ? `[${track.title}](${track.uri})` : track.title
	const requester = track.isAutoplay ? "autoplay from" : "requested by"

	if (player.textChannelId) {
		await bot.rest.channels.createMessage(player.textChannelId, {
			flags: MessageFlags.IS_COMPONENTS_V2,
			allowedMentions: { users: false },
			components: [
				Text("now playing:"),
				Container([Section(
					[
						Text(`### ${title}\n**${track.author}**${formatDuration(track.duration)}\n`),
						Text(`-# ${requester} <@${track.requester?.id}>`),
					],
					Thumbnail(thumbnail(track)),
				)], { accentColor: hexToDecimal(services[track.sourceName]) }),
			],
		})

		// player.setNowPlayingMessage(message)
	}

	if (player.isAutoplay && (await player.queue.getTracks()).length === 0) {
		const current = await player.queue.getCurrent()
		if (current) {
			const autoplay = await player.getRecommendedTracks(current)
			if (autoplay) {
				const track = autoplay[Math.floor(Math.random() * (autoplay.length - 2) + 2)] as Track
				await player.queue.add({ ...track, requester: current.requester, isAutoplay: true })
			}
		}
	}

	await prepareCrossfade(player)
}
