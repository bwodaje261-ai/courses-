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
          [{ text: "📚 Subject ቀይር", callback_data: "start_exam" }],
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
        await sendMsg(chatId, "📚 *የትምህርት አይነት (Subject) ይምረጡ፦*", subKb);
        return new Response("OK");
      }

      if (data.startsWith("sub_") || data === "next_q") {
        if (data.startsWith("sub_")) {
          user.selectedSubject = data.replace("sub_", "");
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
        const yr = yrs[Math.floor(Math.random() * yrs.length)];

        try {
          const q = await generateQuestion(sub, yr);
          user.qNum += 1;
          if (!user.paid) user.freeUsed += 1;
          user.currentAnswer = q.answer.trim().toUpperCase();
          user.currentExp = q.explanation;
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
              { text: "📚 Subject ቀይር", callback_data: "start_exam" },
              { text: "🏠 ዋና ማውጫ", callback_data: "home" }
            ]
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
            { text: "📚 Subject ቀይር", callback_data: "start_exam" },
            { text: "📊 ሙሉ ውጤት", callback_data: "my_score" }
          ],
          [{ text: "🏠 ዋና ማውጫ", callback_data: "home" }]
        ];
        await sendMsg(chatId, feedback, nextKb);
        return new Response("OK");
      }
    }

    return new Response("OK", { status: 200 });
  }
};
