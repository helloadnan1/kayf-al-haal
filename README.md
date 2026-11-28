# কাইফ আল হাল? (Kayf al-Haal)

> জীবনের প্রতিটি অবস্থায় আয়াত, হাদিস ও হিকমাহর সন্ধানে

একটা বাংলা-ভাষী চ্যাটবট যা ব্যবহারকারীর মানসিক অবস্থা, জীবনের পরিস্থিতি বা যেকোনো
টপিক পড়ে প্রাসঙ্গিক কুরআনের আয়াত, হাদিস এবং ইসলামী স্কলারদের হিকমাহ খুঁজে বের করে —
মূল আরবি টেক্সট, বাংলা অনুবাদ, এবং বই/লেখকের রেফারেন্সসহ।

প্রম্পট উদাহরণ: "আমি টেনশনে আছি", "দ্রুত বিয়ে করতে চাই", "পড়ালেখা নিয়ে দুশ্চিন্তায় আছি" ইত্যাদি। 


## টেক স্ট্যাক

- **ফ্রন্টএন্ড:** React + Vite
- **ব্যাকএন্ড:** Netlify Functions (serverless, ES Module format, v2)
- **অনুবাদ:** Google Gemini API (`gemini-flash-lite-latest`)
- **ইসলামী লাইব্রেরি:** [Qaf API](https://docs.qaf.ai)


## লোকাল সেটআপ

### প্রয়োজনীয় জিনিস

- Node.js (v18+)
- [Qaf API key](https://docs.qaf.ai)
- [Google Gemini API key](https://aistudio.google.com)
- Netlify CLI: `npm install -g netlify-cli`
