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

        async function askGemini(promptText) {
      const res = await fetch(AI_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: promptText }]
          }]
        })
      });
      const data = await res.json();
      return data.candidates?.[0]?.content
        ?.parts?.[0]?.text || "";
    }

    async function generateQuestion(sub, year) {
      const prompt =
        "Generate 1 authentic Ethiopian Grade 12 " +
        "Entrance Exam MCQ for " + sub + " from " +
        year + " E.C. (2008-2018 E.C. curriculum). " +
        "Return ONLY valid JSON without markdown:\n" +
        '{"question":"...","A":"...","B":"...",' +
        '"C":"...","D":"...","answer":"A",' +
        '"explanation":"Explain why the right ' +
        'answer is correct AND why each of the ' +
        'other 3 options is wrong."}';

      const raw = await askGemini(prompt);
      const clean = raw
        .replace(/```json|```/g, "")
        .trim();
      return JSON.parse(clean);
    }

    async function verifyReceipt(text, hasPhoto) {
      if (hasPhoto) return true;
      const prompt =
        "Is this a valid Ethiopian bank or " +
        "Telebirr payment receipt for at least " +
        "100 ETB (Telebirr, CBE, BOA, " +
        "Berhan Wodaje, TXN ID)? " +
        "Reply ONLY YES or NO. Text: " + text;

      const reply = await askGemini(prompt);
      return reply.toUpperCase().includes("YES");
    }

        if (update.message) {
      const msg = update.message;
      const chatId = msg.chat.id;
      const text = msg.text || "";
      const hasPhoto = Boolean(msg.photo);
      const user = await getUser(chatId);

      if (text === "/start") {
        const welcome =
          "👋 **እንኳን ወደ 12ኛ ክፍል Entrance " +
          "መለማመጃ ቦት በደህና መጡ!**\n\n" +
          "ከ2008 - 2018 ዓ/ም ያሉ ጥያቄዎችን " +
          "ከነሙሉ ማብራሪያቸው ይለማመዱ።\n" +
          "🎁 መጀመሪያ **5 ጥያቄዎችን በነፃ** " +
          "መስራት ይችላሉ!";
        await sendMsg(chatId, welcome, mainMenu);
        return new Response("OK");
      }

      if (!user.paid && (hasPhoto || text.length > 8)) {
        const ok = await verifyReceipt(text, hasPhoto);
        if (ok) {
          user.paid = true;
          await saveUser(chatId, user);
          if (ADMIN_ID) {
            const info = hasPhoto ? "የደረሰኝ ፎቶ" : text;
            const alert =
              "💰 አዲስ 100 ብር ክፍያ ተፈጽሟል!\n" +
              "ተጠቃሚ ID: `" + chatId + "`\n" +
              "መረጃ: " + info;
            await sendMsg(ADMIN_ID, alert);
          }
          const doneMsg =
            "✅ **ክፍያዎ በተሳካ ሁኔታ ተረጋግጧል!**\n\n" +
            "አሁን ሁሉንም ጥያቄዎች እና የAI ጥያቄ " +
            "መመለሻውን ያለገደብ መጠቀም ይችላሉ።";
          await sendMsg(chatId, doneMsg, mainMenu);
          return new Response("OK");
        }
      }

      if (text && !text.startsWith("/")) {
        if (!user.paid && user.freeUsed >= 5) {
          const limitMsg =
            "⚠️ **የነፃ 5 ጥያቄ ዕድልዎን ጨርሰዋል!**\n\n" +
            "ሙሉ አገልግሎቱን ለመክፈት **100 ብር** ይፈጽሙ፦\n\n" +
            PAYMENT_INFO;
          await sendMsg(chatId, limitMsg, mainMenu);
          return new Response("OK");
        }

        if (!user.paid) {
          user.freeUsed += 1;
          await saveUser(chatId, user);
        }

        const aiPrompt =
          "You are an expert Ethiopian Grade 12 " +
          "Entrance Exam tutor. Answer clearly. " +
          "If multiple choice (A,B,C,D), explain " +
          "why the right answer is correct AND why " +
          "each wrong option is wrong. Question: " +
          text;

        const ans = await askGemini(aiPrompt);
        const reply = ans ||
          "ይቅርታ፣ ጥያቄውን መመለስ አልቻልኩም። እንደገና ይሞክሩ።";
        const homeBtn = [[{
          text: "🏠 ዋና ማውጫ",
          callback_data: "home"
        }]];
        await sendMsg(chatId, reply, homeBtn);
        return new Response("OK");
      }
    }

