# مغامرة أبطال اللغة العربية | Arabic Champions Adventure

**[جرّب اللعبة الآن | Live demo](https://mohammed-abdelwahed.github.io/arabic-champions-grade4/)**

An interactive learning game for the Arabic subject «أحب لغتي» (I Love My Language), Grade 4, Term 1 (parts 1 and 2), Sultanate of Oman. Works in any browser, no install, no account.

لعبة تعليمية إلكترونية لمادة **أحب لغتي** للصف الرابع الأساسي، الفصل الدراسي الأول (الجزء الأول والجزء الثاني)، سلطنة عُمان.

<img width="720" alt="Arabic Champions start screen" src="https://github.com/user-attachments/assets/c567b0f5-44be-4190-9501-683ec3b572aa" />

## مميزات اللعبة | Features
- ٢٠ يومًا و١٠ مستويات و١٢٠ تحديًا مبنية على دروس الكتابين.
- نجوم وجواهر وشارات يومية ورئيسية ومفاتيح ذهبية وصناديق كنز وكأس ذهبي وشهادة إنجاز.
- لوحة للمعلم (الرمز الافتراضي ١٢٣٤، ويمكن تغييره من داخلها) فيها تقدم الطلاب ووضع معاينة لفتح كل الأيام.
- يُحفظ التقدم تلقائيًا في متصفح الطالب (localStorage) على نفس الجهاز. لنقل التقدم إلى جهاز آخر استخدم «حفظ التقدم برمز».
- 20 days, 10 levels, 120 challenges. Stars, gems, badges, treasure chests, a golden cup and a completion certificate.
- Teacher dashboard with student progress and a preview mode that unlocks every day.
- No backend and no tracking: progress lives in the student's browser.

## الفريق | Credits
- مدرسة البشرى الخاصة، سلطنة عُمان
- المشرفة: الأستاذة أميرة خرفوش
- معلمة المادة (إعداد وتنفيذ): الأستاذة مروة محمود
- برمجة: المهندس محمد عبد الواحد

## التشغيل | Run and build
افتح `index.html` في المتصفح، أو انشر المجلد على GitHub Pages أو أي استضافة ملفات ثابتة.

Open `index.html` in a browser, or host the folder on any static host. To rebuild:

```bash
npm install
npx esbuild src/main.tsx --bundle --minify --outfile=app.js --loader:.jpg=dataurl --jsx=automatic --target=es2019
```

Stack: TypeScript and React, bundled with esbuild, hosted on GitHub Pages.

## ملاحظات | Notes
- الأسئلة صيغت من صفحات الكتابين المقررين، ويُنصح بمراجعتها من المعلمة قبل الاستخدام مع الطلاب.
- شعار المدرسة والكتب المدرسية ملك لأصحابها.
- Questions were written from the two prescribed textbooks and should be reviewed by the teacher. The school logo and textbooks belong to their owners.

## الترخيص | License
All rights reserved by the author for the code. Made for a specific school and class; please ask before reuse. Contact: https://wa.me/96871787129

Author: [Mohammed Abdelwahed](https://github.com/mohammed-abdelwahed), software developer since 2007.
