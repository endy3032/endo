import type { EventHandler } from "modules/types"
import { Client, type ClientEvents, Shard } from "oceanic.js"

export const name: keyof ClientEvents = "error"

export const handler: EventHandler<typeof name> = async (info, shard: any) => {
	console.error(`<shardbreak${shard}!>`)

	console.error(info.constructor.name, shard.constructor.name)

	if (shard instanceof Shard) console.error(`Something broke on shard ${shard?.id}!`)
	else if (shard !== undefined && !(shard instanceof Client)) console.error(typeof shard, shard)

	console.error(info instanceof Error ? Object.entries(info) : info)

	console.error(`</shardbreak${shard}!>`)
}
