import { Container, Section, Text, Thumbnail } from "@/builders/components"
import { ManagerEventTypes, type Track } from "magmastream"
import { hexToDecimal, services } from "modules/colors"
import { formatDuration, randRange } from "modules/helpers"
import { prepareCrossfade, thumbnail } from "modules/music"
import type { MagmastreamEventHandler } from "modules/types"
import { MessageFlags } from "oceanic.js"

export const name = ManagerEventTypes.TrackStart

export const handler: MagmastreamEventHandler<typeof name> = async (player, track, payload, bot) => {
	if (track.track !== payload.track.encoded) {
		console.log(track, payload)
		track = {
			...track,
			...payload.track.info,
			track: payload.track.encoded,
			duration: payload.track.info.length,
		}
	}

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
	}

	if (player.isAutoplay && (await player.queue.getTracks()).length === 0) {
		const autoplay = await player.getRecommendedTracks(track)
		if (autoplay) {
			const nextTrack = autoplay[randRange(Math.min(autoplay.length - 1, 2), Math.min(autoplay.length - 1, 10))] as Track
			track = { ...nextTrack, requester: track.requester, isAutoplay: true }
			await player.queue.add(track)
			await player.preloadNextTrack(track)
		}
	} else {
		await prepareCrossfade(player)
	}
}
