export default {
  async fetch(request, env) {
    if (request.method !== "POST") {
      return new Response("Bot OK!", { status: 200 });
    }

    const update = await request.json();
    const BOT_TOKEN = env.BOT_TOKEN;
    const GEMINI_KEY = env.GEMINI_API_KEY;
    const ADMIN_ID = env.ADMIN_ID;

    const TG_URL = ["https:/", "api.telegram.org", "bot" + BOT_TOKEN].join("/");
    const AI_HOST = "generativelanguage" + ".googleapis.com";
    const AI_URL =
      "https://" +
      AI_HOST +
      "/v1beta/models/gemini-3.5-flash-lite:generateContent?key=" +
      GEMINI_KEY;
    const PAYMENT_INFO =
      "💳 *የክፍያ አማራጮች (100 ብር ብቻ)*\n\n" +
      "በ *Telebirr*: 0907075069\n" +
      "በ *CBE*: 1000220905784\n" +
      "በ *BOA*: 150033519\n" +
      "👤 *ስም*: Berhan Wodaje\n\n" +
      "📌 *ማሳሰቢያ*: *100 ብር* ከከፈሉ በኋላ " +
      "*የደረሰኙን ፎቶ* ወይም *የትራንዛክሽን ቁጥሩን* " +
      "እዚህ ይላኩ። ሲስተሙ ወዲያውኑ ይከፍትልዎታል!";

      async function getUser(chatId) {
      const key = "user_" + chatId;
      let user = await env.BOT_KV.get(key, { type: "json" });
      if (!user) {
        user = {
          paid: false,
          freeUsed: 0,
          qNum: 0,
          correct: 0,
          currentAnswer: "",
          currentExp: "",
          selectedSubject: "",
          selectedYear: "",
          askedQuestions: []
        };
        await env.BOT_KV.put(key, JSON.stringify(user));
        const rawTotal = await env.BOT_KV.get("total_users");
        const total = parseInt(rawTotal || "0");
        await env.BOT_KV.put("total_users", (total + 1).toString());
      }
      if (!user.askedQuestions) user.askedQuestions = [];
      if (
        String(chatId).trim() === "8874739322" ||
        (ADMIN_ID && String(chatId).trim() === String(ADMIN_ID).trim())
      ) {
        user.paid = true;
      }
      return user;
    }

    async function saveUser(chatId, data) {
      await env.BOT_KV.put("user_" + chatId, JSON.stringify(data));
    }

    async function sendMsg(chatId, text, kb = null) {
      const body = {
        chat_id: chatId,
        text: text,
        parse_mode: "Markdown"
      };
      if (kb) {
        body.reply_markup = { inline_keyboard: kb };
      }
      const res = await fetch(TG_URL + "/sendMessage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      if (!res.ok) {
        delete body.parse_mode;
        await fetch(TG_URL + "/sendMessage", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body)
        });
      }
    }

    const mainMenu = [
      [{ text: "📝 ጥያቄ መለማመድ ጀምር (2008-2018)", callback_data: "start_exam" }],
      [
        { text: "📊 ውጤቴን አሳይ (%)", callback_data: "my_score" },
        { text: "👥 የተጠቃሚ ብዛት", callback_data: "stats" }
      ],
      [{ text: "💳 ክፍያ መፈጸሚያ & መክፈቻ (100 ብር)", callback_data: "pay_info" }]
    ];

    async function askGemini(promptText, isJson = false) {
      const payload = {
        contents: [{ parts: [{ text: promptText }] }]
      };
      if (isJson) {
        payload.generationConfig = { responseMimeType: "application/json" };
      }
      const res = await fetch(AI_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.error) {
        throw new Error(data.error.message || "Gemini API Error");
      }
      return data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    }

   function formatTextbook(str) {
      if (!str) return "";
      const sup = {
        "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴",
        "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹",
        "+": "⁺", "-": "⁻", "=": "⁼", "(": "⁽", ")": "⁾",
        "n": "ⁿ", "x": "ˣ", "y": "ʸ", "a": "ᵃ", "b": "ᵇ", "c": "ᶜ", "i": "ⁱ"
      };
      const sub = {
        "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄",
        "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉",
        "+": "₊", "-": "₋", "=": "₌", "(": "₍", ")": "₎",
        "a": "ₐ", "e": "ₑ", "o": "ₒ", "x": "ₓ", "n": "ₙ"
      };
      return str
        .replace(/\^\{([0-9+\-=()nxyabci]+)\}/g, (_, m) =>
          m.split("").map((c) => sup[c] || c).join("")
        )
        .replace(/\^([0-9+\-=()nxyabci]+)/g, (_, m) =>
          m.split("").map((c) => sup[c] || c).join("")
        )
        .replace(/_\{([0-9+\-=()aeoxn]+)\}/g, (_, m) =>
          m.split("").map((c) => sub[c] || c).join("")
        )
        .replace(/_([0-9+\-=()aeoxn]+)/g, (_, m) =>
          m.split("").map((c) => sub[c] || c).join("")
        );
    }

    async function generateQuestion(sub, year, askedList = []) {
      const noDollarRule =
        sub === "Economics"
          ? "Only use $ for money/currency amounts, never for math formulas."
          : "NEVER use dollar signs ($), caret (^), or underscore (_). Write textbook Unicode superscripts and subscripts like x², x³, eˣ, 1s², H₂O, CO₂.";

      const avoidText =
        askedList.length > 0
          ? " IMPORTANT: Do NOT repeat or rephrase any of these previously asked questions. Pick a completely different topic/chapter: [" +
            askedList.join(" | ") +
            "]."
          : "";

      const prompt =
        "Generate 1 authentic, unique Ethiopian Grade 12 Entrance Exam MCQ for " +
        sub +
        " specifically from the " +
        year +
        " E.C. Ethiopian National Exam. " +
        noDollarRule +
        avoidText +
        " Return ONLY valid JSON:\n" +
        '{"question":"...","A":"...","B":"...","C":"...","D":"...","answer":"A","explanation":"Solve any formula or calculation step-by-step clearly using textbook Unicode superscripts (x², x³, eˣ). Explain why the right answer is correct AND why each of the other 3 options is wrong."}';

      let parsed;
      try {
        const raw = await askGemini(prompt, true);
        parsed = JSON.parse(raw.trim());
      } catch (e) {
        const rawRetry = await askGemini(prompt, true);
        const match = rawRetry.match(/\{[\s\S]*\}/);
        if (!match) throw new Error("JSON አልተገኘም");
        parsed = JSON.parse(match[0]);
      }

      if (Array.isArray(parsed)) {
        parsed = parsed[0] || {};
      }

      const cleanField = (val) => {
        let out = formatTextbook(String(val || ""));
        if (sub !== "Economics") {
          out = out.replace(/\$/g, "");
        }
        return out;
      };

      parsed.question = cleanField(parsed.question);
      parsed.A = cleanField(parsed.A);
      parsed.B = cleanField(parsed.B);
      parsed.C = cleanField(parsed.C);
      parsed.D = cleanField(parsed.D);
      parsed.answer = String(parsed.answer || "A");
      parsed.explanation = cleanField(parsed.explanation);

      return parsed;
    }

  async function verifyReceipt(text, hasPhoto) {
      if (hasPhoto) return true;
      const prompt =
        "Is this a valid Ethiopian bank or Telebirr payment receipt for at least 100 ETB (Telebirr, CBE, BOA, Berhan Wodaje, TXN ID)? Reply ONLY YES or NO. Text: " +
        text;
      const reply = await askGemini(prompt);
      return reply.toUpperCase().includes("YES");
    }

    if (update.message) {
      const msg = update.message;
      const chatId = msg.chat.id;
      const text = msg.text || "";
      const hasPhoto = Boolean(msg.photo);
      const user = await getUser(chatId);

      if (text === "/myid") {
        await sendMsg(chatId, "የእርስዎ ID: " + chatId + "");
        return new Response("OK");
      }

      if (text === "/start") {
        const welcome =
          "👋 *እንኳን ወደ 12ኛ ክፍል Entrance መለማመጃ ቦት በደህና መጡ!*\n\n" +
          "ከ2008 - 2018 ዓ/ም ያሉ ጥያቄዎችን በትምህርት አይነት እና በዓመተ ምህረት መርጠው ይለማመዱ።\n" +
          "🎁 መጀመሪያ *5 ጥያቄዎችን በነፃ* መስራት ይችላሉ!";
        await sendMsg(chatId, welcome, mainMenu);
        return new Response("OK");
      }

      if (!user.paid && (hasPhoto || text.length > 8)) {
        try {
          const ok = await verifyReceipt(text, hasPhoto);
          if (ok) {
            user.paid = true;
            await saveUser(chatId, user);
            if (ADMIN_ID) {
              const info = hasPhoto ? "የደረሰኝ ፎቶ" : text;
              const alert =
                "💰 አዲስ 100 ብር ክፍያ ተፈጽሟል!\n" +
                "ተጠቃሚ ID: " + chatId + "\n" +
                "መረጃ: " + info;
              await sendMsg(ADMIN_ID, alert);
            }
            const doneMsg =
              "✅ *ክፍያዎ በተሳካ ሁኔታ ተረጋግጧል!*\n\n" +
              "አሁን ሁሉንም ጥያቄዎች እና የAI ጥያቄ መመለሻውን ያለገደብ መጠቀም ይችላሉ።";
            await sendMsg(chatId, doneMsg, mainMenu);
            return new Response("OK");
          }
        } catch (e) {}
      }

      if (text && !text.startsWith("/")) {
        if (!user.paid && user.freeUsed >= 5) {
          const limitMsg =
            "⚠️ *የነፃ 5 ጥያቄ ዕድልዎን ጨርሰዋል!*\n\n" +
            "ሙሉ አገልግሎቱን ለመክፈት *100 ብር* ይፈጽሙ፦\n\n" +
            PAYMENT_INFO;
          await sendMsg(chatId, limitMsg, mainMenu);
          return new Response("OK");
        }

        if (!user.paid) {
          user.freeUsed += 1;
          await saveUser(chatId, user);
        }

      try {
          const aiPrompt =
            "You are an expert Ethiopian Grade 12 Entrance Exam tutor. Solve any math or science formulas step-by-step clearly. Do NOT use dollar signs ($) or LaTeX formatting unless referring to money in Economics. If multiple choice (A,B,C,D), explain why the right answer is correct AND why each wrong option is wrong. Question: " +
            text;
          const ans = await askGemini(aiPrompt);
        
         const cleanAns = ans
            ? formatTextbook(
                ans
                  .replace(/\*\*/g, "*")
                  .replace(/\$/g, "")
              )
            : "";
  
          const reply =
            cleanAns || "ይቅርታ፣ ጥያቄውን መመለስ አልቻልኩም። እንደገና ይሞክሩ።";
          const homeBtn = [[{ text: "🏠 ዋና ማውጫ", callback_data: "home" }]];
          await sendMsg(chatId, reply, homeBtn);
        } catch (err) {
          await sendMsg(chatId, "⚠️ የAI ስህተት፦ " + err.message);
        }
        return new Response("OK");
      }
    }

if (update.callback_query) {
      const cq = update.callback_query;
      const chatId = cq.message.chat.id;
      const data = cq.data;
      const user = await getUser(chatId);

      await fetch(TG_URL + "/answerCallbackQuery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ callback_query_id: cq.id })
      });

      const homeKb = [[{ text: "🏠 ዋና ማውጫ", callback_data: "home" }]];

      if (data === "home") {
        await sendMsg(chatId, "🏠 *ዋና ማውጫ* — የሚፈልጉትን ይምረጡ፦", mainMenu);
        return new Response("OK");
      }

      if (data === "pay_info") {
        await sendMsg(chatId, PAYMENT_INFO, homeKb);
        return new Response("OK");
      }

      if (data === "stats") {
        const total = (await env.BOT_KV.get("total_users")) || "1";
        await sendMsg(
          chatId,
          "👥 *ጠቅላላ ተጠቃሚዎች፦* " + total + " ተማሪዎች",
          homeKb
        );
        return new Response("OK");
      }

      if (data === "my_score") {
        const pct =
          user.qNum > 0 ? Math.round((user.correct / user.qNum) * 100) : 0;
        const scoreMsg =
          "📊 *የእርስዎ የልምምድ ውጤት*\n\n" +
          "✅ ትክክለኛ መልሶች፦ *" + user.correct + "*\n" +
          "📝 ጠቅላላ ጥያቄዎች፦ *" + user.qNum + "*\n" +
          "🏆 አጠቃላይ ውጤት፦ *" + pct + "%*";
        const scoreKb = [
          [{ text: "➡️ ቀጥል (Next)", callback_data: "next_q" }],
          [{ text: "📚 Subject / ዓ/ም ቀይር", callback_data: "start_exam" }],
          [{ text: "🏠 ዋና ማውጫ", callback_data: "home" }]
        ];
        await sendMsg(chatId, scoreMsg, scoreKb);
        return new Response("OK");
      }

      if (data === "start_exam") {
        const subKb = [
          [
            { text: "🧬 Biology", callback_data: "sub_Biology" },
            { text: "🧪 Chemistry", callback_data: "sub_Chemistry" }
          ],
          [
            { text: "⚛️ Physics", callback_data: "sub_Physics" },
            { text: "📐 Mathematics", callback_data: "sub_Mathematics" }
          ],
          [
            { text: "📖 English", callback_data: "sub_English" },
            { text: "🧠 Aptitude", callback_data: "sub_Aptitude" }
          ],
          [
            { text: "🌍 Geography", callback_data: "sub_Geography" },
            { text: "🏛️ History", callback_data: "sub_History" }
          ],
          [
            { text: "💰 Economics", callback_data: "sub_Economics" },
            { text: "🏠 ዋና ማውጫ", callback_data: "home" }
          ]
        ];
        await sendMsg(chatId, "📚 *1. የትምህርት አይነት (Subject) ይምረጡ፦*", subKb);
        return new Response("OK");
      }

      if (data.startsWith("sub_")) {
        user.selectedSubject = data.replace("sub_", "");
        await saveUser(chatId, user);

        const yrKb = [
          [
            { text: "2008 ዓ/ም", callback_data: "yr_2008" },
            { text: "2009 ዓ/ም", callback_data: "yr_2009" },
            { text: "2010 ዓ/ም", callback_data: "yr_2010" }
          ],
          [
            { text: "2011 ዓ/ም", callback_data: "yr_2011" },
            { text: "2012 ዓ/ም", callback_data: "yr_2012" },
            { text: "2013 ዓ/ም", callback_data: "yr_2013" }
          ],
          [
            { text: "2014 ዓ/ም", callback_data: "yr_2014" },
            { text: "2015 ዓ/ም", callback_data: "yr_2015" },
            { text: "2016 ዓ/ም", callback_data: "yr_2016" }
          ],
          [
            { text: "2017 ዓ/ም", callback_data: "yr_2017" },
            { text: "2018 ዓ/ም", callback_data: "yr_2018" },
            { text: "🎲 ሁሉም (Random)", callback_data: "yr_ALL" }
          ],
          [
            { text: "⬅️ Subject ቀይር", callback_data: "start_exam" },
            { text: "🏠 ዋና ማውጫ", callback_data: "home" }
          ]
        ];
        await sendMsg(
          chatId,
          "📅 *2. ለ " + user.selectedSubject + " ዓመተ ምህረት (ዓ/ም) ይምረጡ፦*",
          yrKb
        );
        return new Response("OK");
      }
  
if (data.startsWith("yr_") || data === "next_q") {
        if (data.startsWith("yr_")) {
          user.selectedYear = data.replace("yr_", "");
          await saveUser(chatId, user);
        }

        if (!user.selectedSubject) {
          await sendMsg(
            chatId,
            "⚠️ እባክዎ መጀመሪያ Subject ይምረጡ፦",
            [[{ text: "📚 Subject ምረጥ", callback_data: "start_exam" }]]
          );
          return new Response("OK");
        }

        if (!user.paid && user.freeUsed >= 5) {
          const stopMsg =
            "⚠️ *የ5 ነፃ ጥያቄ ዕድልዎን ጨርሰዋል!*\n\n" +
            "ለመቀጠል *100 ብር* ይፈጽሙ፦\n\n" +
            PAYMENT_INFO;
          await sendMsg(chatId, stopMsg, mainMenu);
          return new Response("OK");
        }

        const yrs = [
          "2008", "2009", "2010", "2011", "2012",
          "2013", "2014", "2015", "2016", "2017", "2018"
        ];
        const sub = user.selectedSubject;
        const yr =
          !user.selectedYear || user.selectedYear === "ALL"
            ? yrs[Math.floor(Math.random() * yrs.length)]
            : user.selectedYear;
      try {
          const q = await generateQuestion(sub, yr, user.askedQuestions || []);
          user.qNum += 1;
          if (!user.paid) user.freeUsed += 1;
          user.currentAnswer = q.answer.trim().toUpperCase();
          user.currentExp = q.explanation;
          if (!user.askedQuestions) user.askedQuestions = [];
          user.askedQuestions.push(q.question.slice(0, 80));
          if (user.askedQuestions.length > 30) {
            user.askedQuestions.shift();
          }
          await saveUser(chatId, user);
        const qText =
            "📌 *ጥያቄ #" + user.qNum + "* | " +
            "📚 *" + sub + "* (" + yr + " ዓ/ም)\n\n" +
            q.question + "\n\n" +
            "*A)* " + q.A + "\n" +
            "*B)* " + q.B + "\n" +
            "*C)* " + q.C + "\n" +
            "*D)* " + q.D;

          const ansKb = [
            [
              { text: "A", callback_data: "ans_A" },
              { text: "B", callback_data: "ans_B" }
            ],
            [
              { text: "C", callback_data: "ans_C" },
              { text: "D", callback_data: "ans_D" }
            ],
            [
              { text: "📅 ዓ/ም ቀይር", callback_data: "sub_" + sub },
              { text: "📚 Subject ቀይር", callback_data: "start_exam" }
            ],
            [{ text: "🏠 ዋና ማውጫ", callback_data: "home" }]
          ];
          await sendMsg(chatId, qText, ansKb);
        } catch (err) {
          const errKb = [[{ text: "➡️ Next", callback_data: "next_q" }]];
          await sendMsg(
            chatId,
            "⚠️ ጥያቄውን ማምጣት አልተቻለም፦ " + err.message,
            errKb
          );
        }
        return new Response("OK");
      }

      if (data.startsWith("ans_")) {
        const chosen = data.replace("ans_", "");
        const right = chosen === user.currentAnswer;
        if (right) user.correct += 1;
        await saveUser(chatId, user);

        const pct =
          user.qNum > 0 ? Math.round((user.correct / user.qNum) * 100) : 0;
        const status = right
          ? "✅ *ትክክል ነው! (መልሱ " + user.currentAnswer + " ነው)*"
          : "❌ *ተሳስተዋል!* የመረጡት *" + chosen + "* ነው፤ ትክክለኛው *" + user.currentAnswer + "* ነው።";

        const feedback =
          status +
          "\n\n💡 *የሁሉም ምርጫዎች ማብራሪያ፦*\n" +
          user.currentExp +
          "\n\n📊 *የአሁኑ ውጤትዎ፦* " +
          user.correct +
          "/" +
          user.qNum +
          " (*" + pct + "%*)";

        const nextKb = [
          [{ text: "➡️ Next (ቀጣይ ጥያቄ)", callback_data: "next_q" }],
          [
            { text: "📅 ዓ/ም ቀይር", callback_data: "sub_" + user.selectedSubject },
            { text: "📚 Subject ቀይር", callback_data: "start_exam" }
          ],
          [
            { text: "📊 ሙሉ ውጤት", callback_data: "my_score" },
            { text: "🏠 ዋና ማውጫ", callback_data: "home" }
          ]
        ];
        await sendMsg(chatId, feedback, nextKb);
        return new Response("OK");
      }
    }

    return new Response("OK", { status: 200 });
  }
};
