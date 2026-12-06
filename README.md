# Neural Atlas / أطلس الشبكات العصبية

النسخة الكاملة الأحدث من الموقع، وتشمل تحديث التدريب بالإنجليزي.

- الأسئلة والاختيارات بالإنجليزي في اللغتين.
- شرح وتفسير عربي مع المصطلحات العلمية بالإنجليزي.
- 7 وحدات، 129 سؤال MCQ، 26 مثالًا محلولًا، وملحق ART/SOM.
- تغيير اللغة والثيم بانتقال دائري سلس، مع رسوم تفاعلية وGSAP.
- ملفات المحاضرات والامتحانات والخطوط ومكتبة GSAP مرفقة.

## الرفع على GitHub

فك الضغط وارفع المحتويات نفسها إلى جذر الريبو. يجب أن يظهر index.html مباشرة
في قائمة ملفات الريبو، بجانب app.js وcourse.js وstyle.css وmotion.js وlabs.js.
حافظ على مجلدات assets وvendor وsources ومحتوياتها.

## النشر على Vercel

هذا موقع HTML/CSS/JavaScript ثابت، لا يحتاج تثبيت حزم أو أمر Build.
إذا كانت إعدادات مشروعك القديم تشير إلى dist أو مجلد آخر، عدّلها لتشير إلى
المجلد الذي يحتوي index.html في هذه النسخة (جذر الريبو).

## التشغيل محليًا

افتح index.html في متصفح حديث، أو شغّل خادم ملفات من جذر المشروع:

    python -m http.server 8765

ثم افتح http://localhost:8765

## التحقق (اختياري، يتطلب Node.js)

    node checks/verify.mjs
    node checks/verify-motion.mjs
    node checks/verify-study-language.mjs

التقدّم والإجابات المحفوظة محلية في متصفح المستخدم. الروابط والتنقل داخل
الموقع يستخدمان hash routing، ولا يحتاجان إعداد إعادة كتابة لمسارات الصفحات.

The complete editable static website is at the archive root. No build or package
installation is needed. Original lecture and exam files and supplemental
references are attributed within the Sources page.
