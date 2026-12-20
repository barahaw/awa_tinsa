# اوعى تنسى

دفتر حسابات يومي للتاجر الصغير في فلسطين.

## التقنيات

- React + Vite + Tailwind CSS v4
- PWA (vite-plugin-pwa)
- Supabase (auth + database)
- Dexie (IndexedDB للشغل بدون نت)
- Vitest (فحوصات)

## التشغيل

```bash
npm install
cp .env.example .env  # ثم عدّل القيم
npm run dev
```

## الاختبارات

```bash
npm test      # Vitest
npm run lint  # ESLint
npm run build # Build
```

## البنية

شوف [ARCHITECTURE.md](ARCHITECTURE.md).
## اختبار المايك

- يحتاج HTTPS أو `localhost` (على HTTP العادي المايك غالباً لن يعمل).
- المتصفح المدعوم عملياً: Chrome (Web Speech API).
- لازم إذن المايك من المتصفح/النظام.
- التعرف الصوتي في Web Speech API يحتاج إنترنت عادةً.
- إذا المايك غير مدعوم أو الاتصال غير آمن: سيظهر تنبيه وتعطيل لزر «احكي»، ويمكنك استخدام الإدخال اليدوي.
