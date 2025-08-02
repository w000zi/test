require("dotenv").config();
const { Client, GatewayIntentBits, Partials, PermissionsBitField } = require("discord.js");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ],
  partials: [Partials.Message, Partials.Channel]
});

client.once("ready", () => {
  console.log(`✅ Bot login sebagai ${client.user.tag}`);
});

// === 🔥 Mention Everyone jika ada kata kunci ===
const triggerWords = ["@all", "semua", "!semua", "!everyone"];
client.on("messageCreate", async (message) => {
  if (message.author.bot) return;

  // Panggil semua jika ada kata kunci
  if (triggerWords.some(word => message.content.toLowerCase().includes(word))) {
    // Cek izin bot
    if (!message.guild.members.me.permissions.has(PermissionsBitField.Flags.MentionEveryone)) {
      return message.reply("❌ Bot tidak memiliki izin untuk mention everyone.");
    }

    try {
      await message.channel.send({
        content: "@everyone ⚠️ Pesan untuk semua member!",
        allowedMentions: { parse: ["everyone"] }
      });
    } catch (err) {
      console.error("Gagal mention everyone:", err);
      message.reply("❌ Terjadi kesalahan saat mencoba mention everyone.");
    }
  }
});

// === 🗑️ Log jika pesan dihapus ===
client.on("messageDelete", async (message) => {
  if (message.partial) {
    try {
      await message.fetch();
    } catch (err) {
      console.log("❌ Gagal ambil pesan partial:", err);
      return;
    }
  }

  const logChannel = message.guild.channels.cache.find(
    (ch) => ch.name === "message-logs"
  );
  if (!logChannel) return;

  logChannel.send({
    content: `🗑️ Pesan dihapus:\n👤 Pengirim: ${message.author?.tag ?? "Unknown"}\n📍 Channel: ${message.channel}\n💬 Pesan: ${message.content || "Kosong atau embed."}`
  });
});

// === ✏️ Log jika pesan diubah ===
client.on("messageUpdate", async (oldMessage, newMessage) => {
  if (oldMessage.partial) await oldMessage.fetch();
  if (newMessage.partial) await newMessage.fetch();

  if (oldMessage.content === newMessage.content) return;

  const logChannel = oldMessage.guild.channels.cache.find(
    (ch) => ch.name === "message-logs"
  );
  if (!logChannel) return;

  logChannel.send({
    content: `✏️ Pesan diedit:\n👤 ${oldMessage.author?.tag ?? "Unknown"}\n📍 ${oldMessage.channel}\n🔸 Sebelumnya: ${oldMessage.content || "Kosong"}\n🔹 Sekarang: ${newMessage.content || "Kosong"}`
  });
});

client.login(process.env.DISCORD_TOKEN);
