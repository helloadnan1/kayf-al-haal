// netlify/functions/ask.js

const QAF_API_URL = "https://api.qaf.ai/v1/search";
const GEMINI_MODEL = "gemini-flash-lite-latest";
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

export default async (req) => {
  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  let message;
  try {
    const body = await req.json();
    message = (body.message || "").trim();
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }

  if (!message) {
    return json({ error: "message is required" }, 400);
  }

  const QAF_API_KEY = process.env.QAF_API_KEY;
  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

  if (!QAF_API_KEY || !GEMINI_API_KEY) {
    return json({ error: "Server is missing API keys" }, 500);
  }

  try {
    const arabicQuery = await toArabicQuery(message, GEMINI_API_KEY);
    const passages = await searchQaf(arabicQuery, QAF_API_KEY);

    if (passages.length === 0) {
      return json({
        reply: "দুঃখিত, এই বিষয়ে সরাসরি কোনো আয়াত বা কিতাবের উদ্ধৃতি খুঁজে পাইনি। একটু ভিন্নভাবে লিখে আবার চেষ্টা করুন।",
        sources: [],
      });
    }

    const { reply, sources } = await toBanglaAnswer(message, passages, GEMINI_API_KEY);
    return json({ reply, sources });
  } catch (err) {
    console.error(err);
    return json({ error: err.message || "Something went wrong" }, 502);
  }
};

export const config = {
  path: "/api/ask",
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

async function callGemini(prompt, apiKey, retries = 2) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const res = await fetch(GEMINI_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
      }),
    });

    if (res.ok) {
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") || "";
      return text.trim();
    }

    // 503 (overloaded) বা 429 (rate limit) হলে একটু অপেক্ষা করে আবার চেষ্টা
    if ((res.status === 503 || res.status === 429) && attempt < retries) {
      const waitMs = 1000 * (attempt + 1); // ১সে, ২সে...
      await new Promise((r) => setTimeout(r, waitMs));
      continue;
    }

    const errText = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${errText}`);
  }
}

async function toArabicQuery(banglaMessage, apiKey) {
  const prompt = [
    "তুমি একজন ইসলামী লাইব্রেরি সার্চ সহায়ক। ব্যবহারকারী বাংলায় একটি অবস্থা, আবেগ, বা টপিক লিখবে।",
    "তোমার কাজ: এই বিষয়ের সাথে সম্পর্কিত ক্লাসিক্যাল আরবি পরিভাষা/শব্দগুচ্ছ (২-৬ শব্দ) লিখে দেওয়া।",
    "নিয়ম: শুধু আরবি টেক্সট আউটপুট করবে, অন্য কিছু না।",
    "",
    `ব্যবহারকারীর ইনপুট: ${banglaMessage}`,
    "",
    "আরবি সার্চ কোয়েরি:",
  ].join("\n");

  const arabicQuery = await callGemini(prompt, apiKey);
  return arabicQuery || banglaMessage;
}

async function searchQaf(query, apiKey) {
  const res = await fetch(QAF_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query, limit: 10 }),
  });

  if (res.status === 429) {
    const errData = await res.json().catch(() => ({}));
    const reason = errData?.data?.reason;
    if (reason === "week") {
      throw new Error("এই সপ্তাহের সার্চ কোটা শেষ হয়ে গেছে। কিছুদিন পর আবার চেষ্টা করুন।");
    }
    throw new Error("অনেক বেশি রিকোয়েস্ট হয়ে গেছে, একটু পরে আবার চেষ্টা করুন।");
  }

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Qaf API error (${res.status}): ${text}`);
  }

  const data = await res.json();
  return data.results || [];
}

async function toBanglaAnswer(originalMessage, passages, apiKey) {
  const passagesText = passages
    .map((p, i) => {
      const bookTitle = p.book?.title || p.title;
      const authorName = p.author?.name || "অজানা";
      return `[${i + 1}] বই: ${bookTitle}, লেখক: ${authorName}\nআরবি টেক্সট: ${p.text}`;
    })
    .join("\n\n");

  const prompt = [
    "তুমি একজন দক্ষ ইসলামী অনুবাদক ও সহায়ক, যে ক্লাসিক্যাল আরবি উৎস থেকে বাংলায় উত্তর তৈরি করো।",
    "",
    `ব্যবহারকারীর অবস্থা/প্রশ্ন (বাংলায়): ${originalMessage}`,
    "",
    "নিচে কিছু আরবি প্যাসেজ দেওয়া হলো:",
    "",
    passagesText,
    "",
    "তোমার কাজ:",
    "1. নিচের প্যাসেজগুলো বিশ্লেষণ করে ঠিক ৩টি বেছে নাও — একটি আয়াত, একটি হাদিস, একটি হিকমাহ/নসিহত (৫ নম্বর নিয়ম অনুযায়ী চিহ্নিত করে)। যদি কোনো একটি ক্যাটেগরির প্যাসেজ একেবারেই না থাকে candidate-গুলোর মধ্যে, তখনই সেই স্লটে দ্বিতীয় সবচেয়ে প্রাসঙ্গিক ক্যাটেগরি থেকে নাও",
    "2. প্রতিটা নির্বাচিত প্যাসেজের জন্য একটা পরিষ্কার, সহজ বাংলা অনুবাদ/অর্থ লেখো",
    "3. একটি ছোট, উষ্ণ, সহানুভূতিশীল বাংলা ভূমিকা লেখো — সবসময় 'প্রিয় ভাই/বোন,' দিয়ে শুরু করবে, যেন একজন আন্তরিক শুভাকাঙ্ক্ষী মুসলিম ভাই/বোন সান্ত্বনা ও আশার কথা বলছে (৩-৪ বাক্য, ব্যক্তিগত ও উষ্ণ সুরে)",
    "4. কোনোটাই প্রাসঙ্গিক না হলে items খালি রাখো এবং intro-তে honestly বলো",
    "",
    "5. বিভাগ ঠিক করার সময়: সরাসরি 'আয়াত:' বা ﴿ ﴾ চিহ্নযুক্ত অংশ থাকলে সেটা আয়াত; 'قال رسول الله ﷺ' বা হাদিসের সনদ-বাক্য থাকলে সেটা হাদিস; বাকিটা আলেম/ইমামের হিকমাহ/নসিহত হিসেবে ধরো",
    "6. প্রতিটা আইটেমের জন্য 'type' লেখো: 'ayat', 'hadith', অথবা 'hikmah'",
    "7. type 'ayat' হলে: টেক্সটে ۝ চিহ্নের পাশের সংখ্যা এবং [সূরার নাম: নম্বর] ফরম্যাট খুঁজে surahName (বাংলায় সূরার নাম, যেমন 'সূরা আর-রা'দ') ও ayahNumber (শুধু সংখ্যা) বের করো। না পেলে null দাও",
    "8. type 'hadith' হলে: টেক্সটে 'أخرجه' বা 'رواه' এর পরের নাম (যেমন البخاري → বুখারী, مسلم → মুসলিম, أحمد → আহমাদ, الترمذي → তিরমিযি) থেকে hadithSource (বাংলায়) বের করো। উল্লেখ না থাকলে null দাও",
    "",
    "শুধু নিচের JSON ফরম্যাটে উত্তর দাও, অন্য কোনো টেক্সট/ব্যাখ্যা/মার্কডাউন না:",
    '{"intro": "বাংলায় ভূমিকা", "items": [{"index": 1, "translation": "বাংলা অনুবাদ/অর্থ", "type": "ayat", "surahName": "সূরা আর-রা\'দ", "ayahNumber": "28", "hadithSource": null}, {"index": 3, "translation": "বাংলা অনুবাদ/অর্থ", "type": "hikmah", "surahName": null, "ayahNumber": null, "hadithSource": null}]}',
  ].join("\n");

  const raw = await callGemini(prompt, apiKey);
  const cleaned = raw.replace(/```json|```/g, "").trim();

  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    parsed = {
      intro: raw,
      items: passages.slice(0, 3).map((_, i) => ({ index: i + 1, translation: "" })),
    };
  }

  const items = (Array.isArray(parsed.items) ? parsed.items : []).slice(0, 3);

  const sources = items
    .map((item) => {
      const p = passages[item.index - 1];
      if (!p) return null;
      return {
        title: p.title,
        bookTitle: p.book?.title,
        author: p.author?.name,
        arabicText: p.text,
        banglaTranslation: item.translation || "",
        url: p.url,
        type: item.type || null,
        surahName: item.surahName || null,
        ayahNumber: item.ayahNumber || null,
        hadithSource: item.hadithSource || null,
      };
    })
    .filter(Boolean);

  return {
    reply: parsed.intro || "এই বিষয়ে প্রাসঙ্গিক কিছু উদ্ধৃতি পাওয়া গেছে:",
    sources,
  };
}