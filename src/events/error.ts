import type { EventHandler } from "modules/types"
import { type ClientEvents, Shard } from "oceanic.js"

export const name: keyof ClientEvents = "error"

export const handler: EventHandler<typeof name> = async (info, shard) => {
	if (shard instanceof Shard) console.error(`Something broke on shard ${shard?.id}!`)
	else if (shard !== undefined) console.error(typeof shard, shard)

	console.error(info instanceof Error ? Object.entries(info) : info)

	console.error(`/shardbreak${shard}!`)
}
