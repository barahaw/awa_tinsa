# معمارية مشروع «اوعى تنسى»

## شجرة الملفات

```
awa-tensa/
  supabase/
    migrations/         (SQL migrations)
    functions/          (Supabase edge functions)
  golden/               (جمل اللهجة والنتائج المتوقعة للفهم)
  public/               (أيقونات PWA)
  src/
    main.jsx            (نقطة البداية)
    App.jsx             (التطبيق الرئيسي)
    index.css           (@import "tailwindcss" + @theme)
    app/                (نقطة التركيب الوحيدة - composition root)
      providers/        (AuthProvider, ShopProvider, AdaptersProvider)
      routes.jsx
      pwa/              (registerSW, InstallPrompt, UpdateBanner)
    engine/             (نقي - بدون React أو Supabase أو Dexie أو DOM)
      tx/               (أنواع الحركات)
        registry.js     (سجل الأنواع)
        types/          (ملف لكل نوع حركة)
      ledger/           (حساب الأثر والأرصدة)
      nlu/              (الفهم - normalize, pipeline, packs)
      index.js          (الواجهة العامة الوحيدة)
    ports/              (عقود JSDoc فقط)
      storage.js        (listPersons, addTransaction, voidTransaction, getBalances)
      understand.js     (understand(sentence, context))
      speech.js         (listen())
    adapters/           (تنفيذ الـports)
      supabase/         (client.js, storage.js)
      local/            (db.js - Dexie, queue.js)
      speech/           (webSpeech.js)
      understand/       (stub.js)
    modes/              (أنواع الشغل: أعلاف، بقالة، أغنام)
    features/           (ميزات مستقلة)
      auth/ onboarding/ home/ composer/ transactions/ persons/
      close-day/ fx/ backup/ settings/
    ui/                 (مكوّنات عامة: Button, Card, Money, Sheet, Toast)
    lib/                (money.js, dates.js, env.js, i18n/ar.js)
  .env.example
  vite.config.js
  vitest.config.js
  eslint.config.js
  jsconfig.json
```

## مسؤولية كل مجلد

- **app/**: نقطة التركيب الوحيدة. تجمع providers وroutes وPWA.
- **engine/**: منطق نقي - لا يعرف شي عن React أو Supabase أو Dexie. قابل للاختبار بمعزل.
- **ports/**: العقود (JSDoc). تحدد ماذا، مش كيف.
- **adapters/**: تنفيذ العقود. Supabase للسحابة، Dexie للمحلي.
- **modes/**: manifests لأنواع الشغل (ثيم، أيقونات، قاموس).
- **features/**: كل ميزة مجلد مستقل بـcomponents وhooks وindex.js.
- **ui/**: مكوّنات عامة بدون منطق أعمال.
- **lib/**: أدوات مساعدة (أموال، تواريخ، i18n).

## قواعد الاعتماد (إجبارية)

1. **engine** لا يستورد من: react، @supabase، dexie، features، adapters، ui، app.
2. **ports** لا يستورد من أي شي عدا engine.
3. **adapters** تنفّذ ports. الميزات ما بتستورد adapters أبداً - بتاخدهم من الـContext.
4. **features** تستورد من: engine، ports، modes، ui، lib. وميزة لا تستورد من ميزة ثانية إلا عبر index.js تبعها.
5. **modes** تستورد من engine بس.
6. **ui** لا يستورد من features ولا adapters.
7. الاتجاه الوحيد: `app ← features ← (modes, ui, lib) ← ports ← engine`. وadapters تحت app بس.

الفرض بـESLint عبر `no-restricted-imports`. أي مخالفة = `npm run lint` بيفشل.

## كيف أضيف نوع حركة جديد؟

1. أنشئ ملف جديد في `src/engine/tx/types/` (مثال: `installments.js`).
2. صدّر: `{ type, validate, effects, describe, cardTemplate }`.
3. سجّله بـ`src/engine/tx/registry.js`.
4. ضيفه لقائمة `txTypes` بـ`src/modes/[mode].js`.
5. **خلص.** ما في تعديل بأي مكان ثاني.

## كيف أضيف نوع شغل جديد؟

1. أنشئ ملف جديد في `src/modes/` (مثال: `sheep.js`).
2. صدّر manifest: `{ id, name, color, icon, txTypes, homeLayout }`.
3. سجّله بـ`src/modes/index.js`.
4. **خلص.** التطبيق بيتعرف عليه تلقائياً.

## كيف أبدّل adapter؟

1. أنشئ ملف جديد في `src/adapters/[contract]/` ينفّذ نفس عقد الـport.
2. عدّل الـprovider المقابل في `src/app/providers/` ليستورد التنفيذ الجديد.
3. **خلص.** الميزات ما بتتأثر لأنها بتاخد الـadapter من الـContext.
