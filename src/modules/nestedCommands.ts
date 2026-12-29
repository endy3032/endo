import { join } from "node:path"
import { type ApplicationCommandOptionsSubCommandGroup, ApplicationCommandOptionTypes, ApplicationCommandTypes, Collection,
	type CreateChatInputApplicationCommandOptions } from "oceanic.js"
import { getFiles } from "./getFiles"
import { permString } from "./permissions"
import type { Handlers, Key, NestedCommandFile, SubcommandFile, SubcommandGroupFile } from "./types"

type ExcludedCommandProperties = Key<
	CreateChatInputApplicationCommandOptions,
	"name" | "description" | "type" | "options" | "id" | "dmPermission"
>
type ExtraCommandOptions = Omit<CreateChatInputApplicationCommandOptions, ExcludedCommandProperties>

export async function createNestedCommand(
	name: string,
	description: string,
	importMeta: ImportMeta,
	options?: ExtraCommandOptions,
): Promise<NestedCommandFile> {
	const cmd: CreateChatInputApplicationCommandOptions = {
		name,
		description,
		type: ApplicationCommandTypes.CHAT_INPUT,
		defaultMemberPermissions: permString("USE_APPLICATION_COMMANDS"),
		...options,
	}
	const handlers: Handlers = new Collection()

	const refresh = async () => {
		cmd.options = []
		const { dir } = importMeta

		for await (const file of await getFiles(dir)) {
			const command = await import(join(dir, file.name) + `?t=${Date.now()}`) as SubcommandFile
			cmd.options.push(command.cmd)
			handlers.set(`${name}/${command.cmd.name}`, command)
		}

		for await (const folder of await getFiles(dir, { fileTypes: ["folders"] })) {
			const command = await import(join(dir, folder.name, "index.ts") + `?t=${Date.now()}`) as SubcommandGroupFile
			await command.refresh()
			cmd.options.push(command.cmd)
			command.handlers.forEach((e, k) => handlers.set(`${name}/${k}`, e))
		}
	}

	return { cmd, handlers, refresh }
}

type ExcludedGroupProperties = Key<
	ApplicationCommandOptionsSubCommandGroup,
	"name" | "description" | "type" | "required" | "options"
>
type ExtraGroupOptions = Omit<ApplicationCommandOptionsSubCommandGroup, ExcludedGroupProperties>

export async function createGroup(
	name: string,
	description: string,
	importMeta: ImportMeta,
	options?: ExtraGroupOptions,
): Promise<SubcommandGroupFile> {
	const cmd: ApplicationCommandOptionsSubCommandGroup = {
		name,
		description,
		type: ApplicationCommandOptionTypes.SUB_COMMAND_GROUP,
		...options,
	}
	const handlers: Handlers = new Collection()

	const refresh = async () => {
		cmd.options = []

		for await (const file of await getFiles(importMeta.dir)) {
			const command = await import(join(importMeta.dir, file.name) + `?t=${Date.now()}`) as SubcommandFile
			cmd.options.push(command.cmd)
			handlers.set(`${name}/${command.cmd.name}`, command)
		}
	}

	return { cmd, handlers, refresh }
}
