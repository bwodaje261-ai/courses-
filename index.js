export default {
  async fetch(request, env) {
    if (request.method !== "POST") {
      return new Response("Bot OK!", { status: 200 });
    }

    const update = await request.json();
    const BOT_TOKEN = env.BOT_TOKEN;
    const GEMINI_KEY = env.GEMINI_API_KEY;
    const ADMIN_ID = env.ADMIN_ID;

    const TG_URL = [
      "https:/",
      "api.telegram.org",
      "bot" + BOT_TOKEN
    ].join("/");

    const AI_BASE = [
      "https:/",
      "https://googleapis.com",
      "v1beta/models",
      "gemini-2.5-flash:generateContent"
    ].join("/");
    const AI_URL = AI_BASE + "?key=" + GEMINI_KEY;

    const PAYMENT_INFO =
      "💳 **የክፍያ አማራጮች (100 ብር ብቻ)**\n\n" +
      "በ **Telebirr**: `0907075069`\n" +
      "በ **CBE**: `1000220905784`\n" +
      "በ **BOA**: `150033519`\n" +
      "👤 **ስም**: Berhan Wodaje\n\n" +
      "📌 **ማሳሰቢያ**: **100 ብር** ከከፈሉ በኋላ " +
      "**የደረሰኙን ፎቶ** ወይም **የትራንዛክሽን ቁጥሩን** " +
      "እዚህ ይላኩ። ሲስተሙ ወዲያውኑ ይከፍትልዎታል!";

        async function getUser(chatId) {
      const key = "user_" + chatId;
      let user = await env.BOT_KV.get(key, {
        type: "json"
      });
      if (!user) {
        user = {
          paid: false,
          freeUsed: 0,
          qNum: 0,
          correct: 0,
          currentAnswer: "",
          currentExp: ""
        };
        await env.BOT_KV.put(
          key,
          JSON.stringify(user)
        );
        const rawTotal = await env.BOT_KV.get(
          "total_users"
        );
        const total = parseInt(rawTotal || "0");
        await env.BOT_KV.put(
          "total_users",
          (total + 1).toString()
        );
      }
      return user;
    }

    async function saveUser(chatId, data) {
      await env.BOT_KV.put(
        "user_" + chatId,
        JSON.stringify(data)
      );
    }

    async function sendMsg(chatId, text, kb = null) {
      const body = {
        chat_id: chatId,
        text: text,
        parse_mode: "Markdown"
      };
      if (kb) {
        body.reply_markup = {
          inline_keyboard: kb
        };
      }
      await fetch(TG_URL + "/sendMessage", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
      });
    }

    const mainMenu = [
      [{
        text: "📝 ጥያቄ መለማመድ ጀምር (2008-2018)",
        callback_data: "start_exam"
      }],
      [
        {
          text: "📊 ውጤቴን አሳይ (%)",
          callback_data: "my_score"
        },
        {
          text: "👥 የተጠቃሚ ብዛት",
          callback_data: "stats"
        }
      ],
      [{
        text: "💳 ክፍያ መፈጸሚያ & መክፈቻ (100 ብር)",
        callback_data: "pay_info"
      }]
    ];
