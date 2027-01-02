/* Records the train-announcement phrases with Azure Speech into www/announce/*.mp3.b64.
   PowerShell:  $env:AZURE_SPEECH_KEY="..."; $env:AZURE_SPEECH_REGION="centralindia"; node scripts/make-announce-clips.mjs
   Existing clips are kept; delete one to record it again. Have a native speaker check the wording. */
import { existsSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const NAMES = ["attention", "train-number", "sched-arr", "sched-dep", "platform", "d0", "d1", "d2", "d3", "d4", "d5", "d6", "d7", "d8", "d9"];
// one line per language: voice, then the 15 phrases in NAMES order, separated by "|"
export const LANGS = {
  ta: ["ta-IN-PallaviNeural", "பயணிகளின் கனிவான கவனத்திற்கு|வண்டி எண்|வர வேண்டிய நேரம்|புறப்படும் நேரம்|நடைமேடை எண்|பூஜ்ஜியம்|ஒன்று|இரண்டு|மூன்று|நான்கு|ஐந்து|ஆறு|ஏழு|எட்டு|ஒன்பது"],
  te: ["te-IN-ShrutiNeural", "ప్రయాణికుల దయచేసి గమనించండి|రైలు నంబర్|చేరుకోవలసిన సమయం|బయలుదేరు సమయం|ప్లాట్‌ఫారమ్ నంబర్|సున్నా|ఒకటి|రెండు|మూడు|నాలుగు|ఐదు|ఆరు|ఏడు|ఎనిమిది|తొమ్మిది"],
  kn: ["kn-IN-SapnaNeural", "ಪ್ರಯಾಣಿಕರ ಗಮನಕ್ಕೆ|ರೈಲು ಸಂಖ್ಯೆ|ನಿಗದಿತ ಆಗಮನ ಸಮಯ|ನಿಗದಿತ ನಿರ್ಗಮನ ಸಮಯ|ಪ್ಲಾಟ್‌ಫಾರ್ಮ್ ಸಂಖ್ಯೆ|ಸೊನ್ನೆ|ಒಂದು|ಎರಡು|ಮೂರು|ನಾಲ್ಕು|ಐದು|ಆರು|ಏಳು|ಎಂಟು|ಒಂಬತ್ತು"],
  ml: ["ml-IN-SobhanaNeural", "യാത്രക്കാരുടെ ശ്രദ്ധയ്ക്ക്|ട്രെയിൻ നമ്പർ|എത്തിച്ചേരേണ്ട സമയം|പുറപ്പെടുന്ന സമയം|പ്ലാറ്റ്‌ഫോം നമ്പർ|പൂജ്യം|ഒന്ന്|രണ്ട്|മൂന്ന്|നാല്|അഞ്ച്|ആറ്|ഏഴ്|എട്ട്|ഒമ്പത്"],
  mr: ["mr-IN-AarohiNeural", "प्रवाशांनी कृपया लक्ष द्यावे|गाडी क्रमांक|येण्याची नियोजित वेळ|सुटण्याची नियोजित वेळ|फलाट क्रमांक|शून्य|एक|दोन|तीन|चार|पाच|सहा|सात|आठ|नऊ"],
  bn: ["bn-IN-TanishaaNeural", "যাত্রীগণ অনুগ্রহ করে শুনবেন|ট্রেন নম্বর|পৌঁছানোর নির্ধারিত সময়|ছাড়ার নির্ধারিত সময়|প্ল্যাটফর্ম নম্বর|শূন্য|এক|দুই|তিন|চার|পাঁচ|ছয়|সাত|আট|নয়"],
  gu: ["gu-IN-DhwaniNeural", "યાત્રીઓ કૃપા કરીને ધ્યાન આપો|ટ્રેન નંબર|આગમનનો નિર્ધારિત સમય|ઉપડવાનો નિર્ધારિત સમય|પ્લેટફોર્મ નંબર|શૂન્ય|એક|બે|ત્રણ|ચાર|પાંચ|છ|સાત|આઠ|નવ"],
  pa: ["pa-IN-VaaniNeural", "ਯਾਤਰੀ ਕਿਰਪਾ ਕਰਕੇ ਧਿਆਨ ਦੇਣ|ਗੱਡੀ ਨੰਬਰ|ਪਹੁੰਚਣ ਦਾ ਨਿਰਧਾਰਤ ਸਮਾਂ|ਚੱਲਣ ਦਾ ਨਿਰਧਾਰਤ ਸਮਾਂ|ਪਲੇਟਫਾਰਮ ਨੰਬਰ|ਸਿਫ਼ਰ|ਇੱਕ|ਦੋ|ਤਿੰਨ|ਚਾਰ|ਪੰਜ|ਛੇ|ਸੱਤ|ਅੱਠ|ਨੌਂ"],
  or: ["or-IN-SubhasiniNeural", "ଯାତ୍ରୀମାନେ ଦୟାକରି ଧ୍ୟାନ ଦିଅନ୍ତୁ|ଟ୍ରେନ ନମ୍ବର|ପହଞ୍ଚିବାର ନିର୍ଦ୍ଧାରିତ ସମୟ|ଛାଡ଼ିବାର ନିର୍ଦ୍ଧାରିତ ସମୟ|ପ୍ଲାଟଫର୍ମ ନମ୍ବର|ଶୂନ|ଏକ|ଦୁଇ|ତିନି|ଚାରି|ପାଞ୍ଚ|ଛଅ|ସାତ|ଆଠ|ନଅ"],
  as: ["as-IN-YashicaNeural", "যাত্ৰীসকলে অনুগ্ৰহ কৰি মন কৰিব|ৰেল নম্বৰ|আহি পোৱাৰ নিৰ্ধাৰিত সময়|এৰাৰ নিৰ্ধাৰিত সময়|প্লেটফৰ্ম নম্বৰ|শূন্য|এক|দুই|তিনি|চাৰি|পাঁচ|ছয়|সাত|আঠ|ন"],
};
for (const [l, [, text]] of Object.entries(LANGS)) if (text.split("|").length !== NAMES.length) throw new Error(`${l}: needs ${NAMES.length} phrases`);

const { AZURE_SPEECH_KEY: key, AZURE_SPEECH_REGION: region } = process.env;
if (!key || !region) {
  console.error("Set AZURE_SPEECH_KEY and AZURE_SPEECH_REGION first.");
  process.exit(1);
}
const out = join(dirname(fileURLToPath(import.meta.url)), "..", "www", "announce");
let made = 0;
const failed = [];
for (const [l, [voice, text]] of Object.entries(LANGS)) {
  for (const [i, phrase] of text.split("|").entries()) {
    const file = join(out, `${l}-${NAMES[i]}.mp3.b64`);
    if (existsSync(file)) continue;
    const ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xmlns:mstts="https://www.w3.org/2001/mstts" xml:lang="${l}-IN"><voice name="${voice}"><mstts:silence type="Leading-exact" value="0ms"/><mstts:silence type="Tailing-exact" value="40ms"/><prosody rate="+8%">${phrase}</prosody></voice></speak>`;
    let res;
    for (let attempt = 0; attempt < 6; attempt++) {
      res = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
        method: "POST",
        headers: { "Ocp-Apim-Subscription-Key": key, "Content-Type": "application/ssml+xml", "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3", "User-Agent": "announce-clips" },
        body: ssml,
      });
      if (res.status !== 429) break;
      await new Promise((r) => setTimeout(r, 15000)); // free tier allows about 20 requests a minute
    }
    const audio = res.ok ? Buffer.from(await res.arrayBuffer()) : null;
    if (!audio?.length) {
      failed.push(`${l}-${NAMES[i]} (${res.status})`);
      if (res.status === 401) break;
      continue;
    }
    writeFileSync(file, audio.toString("base64"));
    console.log(`made ${l}-${NAMES[i]}`);
    made++;
  }
}
console.log(`${made} clips recorded, ${failed.length} failed${failed.length ? ": " + failed.join(", ") : ""}`);
process.exit(failed.length ? 1 : 0);
