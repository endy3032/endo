import { deploy } from "modules/deploy"
import type { EventHandler } from "modules/types"
import readline from "node:readline"
import type { ClientEvents } from "oceanic.js"
import { reloadCommands } from "../commands"

export const name: keyof ClientEvents = "ready"

export const handler: EventHandler<typeof name> = async bot => {
	const identity = `${bot.user.username}#${bot.user.discriminator}`
	const location = `from ${process.platform}`
	const gatewayInfo = `(${(await bot.rest.getBotGateway()).sessionStartLimit.remaining} left)`
	console.log(`[Login] ${identity} ${location} ${gatewayInfo}`)

	if (Bun.argv.includes("deploy")) await deploy(bot, Bun.argv)

	if (!bot.ms.initiated) {
		await bot.ms.init({ clientId: bot.user.id })
		console.log("Magmastream Manager initialized")
	}

	// dev cli
	const commands = ["reload", "deploy"]

	const rl = readline.createInterface({
		prompt: "",
		input: process.stdin,
		output: process.stdout,
		completer(line: string) {
			const hits = commands.filter(command => command.startsWith(line))
			return [hits.length ? hits : commands, line]
		},
	})

	rl.prompt()

	rl.on("line", async line => {
		try {
			const [command] = line.trim().split(/\s+/)

			switch (command) {
				case "reload": {
					console.log("reloading commands")
					await reloadCommands()
					break
				}

				case "deploy": {
					console.log("redeploying")
					await deploy(bot, line.split(" "))
					break
				}
			}
		} catch (error) {
			console.error(error)
		}

		rl.prompt()
	})

	rl.on("SIGINT", async () => {
		console.log("Bot shutting down")
		rl.close()
		await bot.ms.handleShutdown()
		process.exit(0)
	})
}
