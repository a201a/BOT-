module.exports.config = {
    name: "menu",
    version: "1.0.3",
    hasPermssion: 0,
    credits: "Mirai Team",
    description: "عرض الأوامر مرتبة حسب الأقسام، مع إمكانية معرفة طريقة استخدام أمر محدد.",
    commandCategory: "system",
    usages: "[command name]",
    cooldowns: 5,
    envConfig: {
        autoUnsend: true,
        delayUnsend: 30
    }
};

module.exports.languages = {
    "vi": {
        "moduleInfo": "「 %1 」\\n%2\\n\\n❯ Usage: %3\\n❯ Category: %4\\n❯ Cooldown: %5 seconds\\n❯ Permission: %6\\n\\n» Module by %7 «",
        "helpList": "[There are %1 available commands. Use \"%2menu <command>\" to view command details.]",
        "user": "User",
        "adminGroup": "Group administrator",
        "adminBot": "Bot administrator"
    },
    "en": {
        "moduleInfo": "「 %1 」\\n%2\\n\\n❯ Usage: %3\\n❯ Category: %4\\n❯ Cooldown: %5 seconds\\n❯ Permission: %6\\n\\n» Module by %7 «",
        "helpList": "[There are %1 available commands. Use \"%2menu <command>\" to view command details.]",
        "user": "User",
        "adminGroup": "Group administrator",
        "adminBot": "Bot administrator"
    }
};

module.exports.handleEvent = function ({ api, event, getText }) {
    const { commands } = global.client;
    const { threadID, messageID, body } = event;

    if (!body || typeof body !== "string" || !body.toLowerCase().startsWith("menu")) return;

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
    const command = commands.get((args[0] || "").toLowerCase());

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

    const groups = new Map();
    for (const item of commands.values()) {
        const category = item.config.commandCategory || "Other";
        if (!groups.has(category)) groups.set(category, []);
        groups.get(category).push(item.config.name);
    }

    const message = [...groups.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([category, names]) => `📂 ${category} ( ${names.length} )\\n${names.sort().join(", ")}`)
        .join("\\n\\n");

    return api.sendMessage(
        message + "\\n\\n" + getText("helpList", commands.size, prefix),
        threadID,
        async (error, info) => {
            if (!error && autoUnsend && info && info.messageID) {
                await new Promise(resolve => setTimeout(resolve, delayUnsend * 1000));
                return api.unsendMessage(info.messageID);
            }
        }
    );
};
