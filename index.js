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
