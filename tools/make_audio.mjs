// يولّد ملفات MP3 من texts.json عبر ElevenLabs (Eleven v4 Turbo).
// المفتاح يُقرأ من متغير البيئة ELEVENLABS_API_KEY فقط، ولا يُكتب في أي ملف.
//
// كل نصوص نشاط:  node --env-file=<مسار .env> tools/make_audio.mjs activity-1 --voice <voice_id>
// عيّنة صوت:     node --env-file=<مسار .env> tools/make_audio.mjs activity-1 --voice <voice_id> --only a1-01 --out <مجلد>
// حساب الأحرف دون إرسال: أضف --dry
//
// النموذج متاح عبر WebSocket الخاص بـ Text to Dialogue، وبصوت واحد لكل اتصال:
// https://elevenlabs.io/docs/eleven-api/guides/how-to/websockets/realtime-tdd
import fs from 'node:fs';
import path from 'node:path';

const MODEL = 'eleven_v4_turbo';
const URI = `wss://api.elevenlabs.io/v1/text-to-dialogue/stream-input?model_id=${MODEL}&output_format=mp3_44100_128`;

const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf('--' + name); return i < 0 ? undefined : args[i + 1]; };
const dir = args[0], voice = opt('voice'), only = opt('only'), dry = args.includes('--dry');
if (!dir || dir.startsWith('--') || (!voice && !dry)) {
  console.error('الاستخدام: node tools/make_audio.mjs <activity-dir> --voice <voice_id> [--only id] [--out dir] [--dry]');
  process.exit(1);
}
const key = process.env.ELEVENLABS_API_KEY;
if (!key && !dry) { console.error('ELEVENLABS_API_KEY غير موجود في البيئة.'); process.exit(1); }

function speak(text) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(URI), parts = [];
    let final = false;
    const timer = setTimeout(() => { reject(new Error('انتهت المهلة')); ws.close(); }, 60000);
    ws.onopen = () => {
      ws.send(JSON.stringify({ voices: [voice], xi_api_key: key }));
      ws.send(JSON.stringify({ inputs: [{ text: text + ' ', voice_id: voice, new_turn: false }] }));
      ws.send(JSON.stringify({ close_socket: true }));
    };
    ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (m.error) { clearTimeout(timer); reject(new Error(JSON.stringify(m).slice(0, 300))); ws.close(); return; }
      if (m.audio) parts.push(Buffer.from(m.audio, 'base64'));
      if (m.is_final) final = true;
    };
    ws.onerror = () => { clearTimeout(timer); reject(new Error('تعذّر الاتصال')); };
    ws.onclose = (e) => {
      clearTimeout(timer);
      const audio = Buffer.concat(parts);
      if (final && audio.length) resolve(audio);
      else reject(new Error(`أُغلق الاتصال قبل اكتمال الصوت (${e.code} ${e.reason})`));
    };
  });
}

const { items } = JSON.parse(fs.readFileSync(path.join(dir, 'texts.json'), 'utf8'));
const out = opt('out') ?? path.join(dir, 'audio');
fs.mkdirSync(out, { recursive: true });
let sent = 0, made = 0, skipped = 0;
const queue = [];
for (const it of items) {
  if (only && it.id !== only) continue;
  const file = path.join(out, only && opt('out') ? `${it.id}-${voice}.mp3` : it.file);
  if (fs.existsSync(file)) { skipped++; continue; } // لا يُصرف الرصيد مرتين
  const text = it.say ?? it.text;
  if (dry) sent += text.length; else queue.push({ id: it.id, file, text });
}
// ثلاثة اتصالات معًا. أول خطأ يوقف الباقي.
await Promise.all([1, 2, 3].map(async () => {
  while (queue.length && !process.exitCode) {
    const { id, file, text } = queue.shift();
    sent += text.length;
    try { fs.writeFileSync(file, await speak(text)); made++; console.log('ok', id, text.length); }
    catch (err) { console.error('فشل', id, err.message); process.exitCode = 1; }
  }
}));
console.log(dry ? `أحرف ستُرسل: ${sent}` : `ملفات جديدة: ${made}، متخطّاة: ${skipped}، أحرف أُرسلت: ${sent}`);
