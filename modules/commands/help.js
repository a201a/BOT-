module.exports.config = {
    name: "help",
    version: "1.0.3",
    hasPermssion: 0,
    credits: "Mirai Team",
    description: "عرض قائمة الأوامر المتاحة، أو عرض شرح وطريقة استخدام أمر محدد.",
    commandCategory: "system",
    usages: "[command name | page number]",
    cooldowns: 5,
    envConfig: {
        autoUnsend: true,
        delayUnsend: 60
    }
};

module.exports.languages = {
    "vi": {
        "moduleInfo": "「 %1 」\\n%2\\n\\n❯ Usage: %3\\n❯ Category: %4\\n❯ Cooldown: %5 seconds\\n❯ Permission: %6\\n\\n» Module by %7 «",
        "helpList": "[There are %1 available commands. Use \"%2help <command>\" to view command details.]",
        "user": "User",
        "adminGroup": "Group administrator",
        "adminBot": "Bot administrator",
        "page": "Page",
        "pageHint": "Use \"%1help <command>\" to view command details."
    },
    "en": {
        "moduleInfo": "「 %1 」\\n%2\\n\\n❯ Usage: %3\\n❯ Category: %4\\n❯ Cooldown: %5 seconds\\n❯ Permission: %6\\n\\n» Module by %7 «",
        "helpList": "[There are %1 available commands. Use \"%2help <command>\" to view command details.]",
        "user": "User",
        "adminGroup": "Group administrator",
        "adminBot": "Bot administrator",
        "page": "Page",
        "pageHint": "Use \"%1help <command>\" to view command details."
    }
};

module.exports.handleEvent = function ({ api, event, getText }) {
    const { commands } = global.client;
    const { threadID, messageID, body } = event;

    if (!body || typeof body !== "string" || !body.toLowerCase().startsWith("help")) return;

    const splitBody = body.trim().split(/\\s+/);
    if (splitBody.length < 2 || !commands.has(splitBody[1].toLowerCase())) return;

    const threadSetting = global.data.threadData.get(parseInt(threadID)) || {};
    const command = commands.get(splitBody[1].toLowerCase());
    const prefix = threadSetting.hasOwnProperty("PREFIX") ? threadSetting.PREFIX : global.config.PREFIX;

    return api.sendMessage(
        getText(
            "moduleInfo",
            command.config.name,
            command.config.description || "No description available.",
            `${prefix}${command.config.name} ${command.config.usages || ""}`,
            command.config.commandCategory,
            command.config.cooldowns,
            command.config.hasPermssion === 0
                ? getText("user")
                : command.config.hasPermssion === 1
                    ? getText("adminGroup")
                    : getText("adminBot"),
            command.config.credits
        ),
        threadID,
        messageID
    );
};

module.exports.run = function ({ api, event, args, getText }) {
    const { commands } = global.client;
    const { threadID, messageID } = event;
    const threadSetting = global.data.threadData.get(parseInt(threadID)) || {};
    const { autoUnsend, delayUnsend } = global.configModule[this.config.name];
    const prefix = threadSetting.hasOwnProperty("PREFIX") ? threadSetting.PREFIX : global.config.PREFIX;
    const requestedCommand = (args[0] || "").toLowerCase();
    const command = commands.get(requestedCommand);

    if (command) {
        return api.sendMessage(
            getText(
                "moduleInfo",
                command.config.name,
                command.config.description || "No description available.",
                `${prefix}${command.config.name} ${command.config.usages || ""}`,
                command.config.commandCategory,
                command.config.cooldowns,
                command.config.hasPermssion === 0
                    ? getText("user")
                    : command.config.hasPermssion === 1
                        ? getText("adminGroup")
                        : getText("adminBot"),
                command.config.credits
            ),
            threadID,
            messageID
        );
    }

    const commandsPerPage = 20;
    const totalPages = Math.max(1, Math.ceil(commands.size / commandsPerPage));
    const page = Math.min(Math.max(parseInt(args[0], 10) || 1, 1), totalPages);
    const commandList = [...commands.values()]
        .sort((a, b) => a.config.name.localeCompare(b.config.name))
        .slice((page - 1) * commandsPerPage, page * commandsPerPage)
        .map((item, index) => `${(page - 1) * commandsPerPage + index + 1}. ${item.config.name} — ${item.config.description || "No description available."}`);

    const message = [
        `📖 Available commands — ${getText("page")} ${page}/${totalPages}`,
        "",
        commandList.join("\\n"),
        "",
        getText("pageHint", prefix),
        getText("helpList", commands.size, prefix)
    ].join("\\n");

    return api.sendMessage(message, threadID, async (error, info) => {
        if (!error && autoUnsend && info && info.messageID) {
            await new Promise(resolve => setTimeout(resolve, delayUnsend * 1000));
            return api.unsendMessage(info.messageID);
        }
    });
};
