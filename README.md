# أنشطة أشكال الجزيئات (ED640 – TMA02)

صفحات تعليمية ثابتة بالعربية لكيمياء الصف الحادي عشر، مصممة لطالب لديه عسر في القراءة والكتابة. الحالة المذكورة في الواجب افتراضية.

- **النشاط 1: اسمع، توقّع، ابنِ** — `activity-1/`

## كيف بُنيت

- بُنيت الصفحات بمساعدة Claude Code.
- الصوت مولّد مسبقًا بـ ElevenLabs، بنموذج Eleven v4 Turbo (`eleven_v4_turbo`).
- الصوت: Mohammed Falahy - Calm، ومعرّفه `2zldB3qI9i9bkcac9EkN`.
- المجسمات بمكتبة Three.js (r128) من cdnjs، والخط IBM Plex Sans Arabic من Google Fonts.

## الخصوصية

لا تسجيل دخول ولا تحليلات. النتائج تُحفظ في `localStorage` داخل متصفح الطالب، وتسجيل الصوت يبقى في جهازه.

## توليد الصوت

النصوص في `activity-1/texts.json`: الحقل `text` هو ما يظهر، و`say` هو النص المشكّل للنطق. الأداة تتخطى الملفات الموجودة.

```
node --env-file=<مسار .env خارج المستودع> tools/make_audio.mjs activity-1 --voice <voice_id>
```

تحتاج الأداة إلى Node.js 22 أو أحدث، والمفتاح في المتغير `ELEVENLABS_API_KEY`.

## التشغيل محليًا

```
python -m http.server 8000
```
