import { magmaLog } from "@/magmastream"
import { ManagerEventTypes } from "magmastream"
import type { MagmastreamEventHandler } from "modules/types"

export const name = ManagerEventTypes.NodeLinkPlayerDestroyed

export const handler: MagmastreamEventHandler<typeof name> = async (player, payload) => {
	await magmaLog(`NodeLink destroyed player on guild ${payload.guildId}`)
	await player.destroy(true)
}
