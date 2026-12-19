import { App } from "@slack/bolt";
import { config } from "dotenv";

config();

const token = process.env.SLACK_BOT_TOKEN;
const signingSecret = process.env.SLACK_SIGNING_SECRET;

if (!token || !signingSecret) {
    throw new Error("Missing Slack environment variables!");
}

const app = new App({
    token,
    signingSecret,
});

const icebreakers = [
    "If you could build any invention, what would it be?",
    "What's one technology you wish existed?",
    "What's a project you're currently working on?",
    "If you could learn any new skill, what would it be?",
    "What's your favourite thing about this community?",
    "What is one random fact about yourself?"
];

app.event("member_joined_channel", async ({ event, say }) => {
    if (event.channel === process.env.CHANNEL_ID) {
        await say(` Hi <@${event.user}>! Welcome to the community!`);
    }
});

app.message(/\bblueberry\b/i, async ({ message, say }) => {
    if (!("user" in message) || typeof message.user !== "string") {
        return;
    }
    const question =
        icebreakers[Math.floor(Math.random() * icebreakers.length)] ??
        "What's something interesting about you?";
    await say(
        `🫐🫐🫐 *SECRET CODEWORD UNLOCKED!*\n\n` +
        `Hey <@${message.user}>! Here's your random icebreaker:\n\n` +
        `${question}`
    );
});

app.command("/introduce", async ({ command, ack, respond }) => {
    await ack();
    const name = command.text.trim()
        ? command.text.trim()
        : `<@${command.user_id}>`;
    await respond({
        response_type: "in_channel",
        text:
            ` *${name} is introducing themselves!*\n\n` +
            `Copy and fill out this little introduction:\n\n` +
            ` *Name:*\n` +
            ` *Interests:*\n` +
            ` *Something I'm working on:*\n` +
            ` *Fun fact about me:*\n\n` +
            `Everyone, make them feel welcome!`
    });
});

(async () => {
    await app.start(Number(process.env.PORT) || 3000);
    app.logger.info("Your Slack Welcomer Bot is running!");
})();
