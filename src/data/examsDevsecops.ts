import { buildExam, examQuestion } from './examSchema';

const q = examQuestion;

export const DEVSECOPS_EXAMS = [
  buildExam('devsecops', [
    q(
      'ds-shift-left',
      'concept',
      ['ماذا يعني «الإزاحة لليسار» في DevSecOps؟', 'What does shifting left mean in DevSecOps?'],
      [
        ['كشف المشكلات مبكراً في دورة التطوير قبل الإنتاج', 'Finding problems early in the cycle, before production'],
        ['نقل الفريق إلى مكتب آخر', 'Moving the team to another office'],
        ['تقليل عدد الاختبارات', 'Fewer tests'],
        ['تأخير النشر', 'Delaying releases'],
      ],
      0,
      [
        'تكلفة الإصلاح ترتفع كلما تأخر الاكتشاف؛ الفحص المبكر أرخص وأسرع من حادث إنتاج.',
        'Fix cost rises the later a flaw is found; early checks are cheaper and faster than a production incident.',
      ],
    ),
    q(
      'ds-gate',
      'operations',
      ['كيف يعمل بوابة الجودة في الخط الآلي؟', 'How does a pipeline quality gate work?'],
      [
        ['توقف البناء عند نتيجة حرجة وتطلب معالجة', 'It blocks the build on a critical result and demands a fix'],
        ['تنبّه وتكمل دائماً', 'It warns and always continues'],
        ['تعمل بعد النشر فقط', 'It runs only after deploy'],
        ['تحذف النتائج', 'It deletes results'],
      ],
      0,
      [
        'البوابة تجعل الضابط إلزامياً لا اختيارياً؛ التنبيه وحده يُتجاهل تحت ضغط التسليم.',
        'A gate makes the control mandatory rather than optional; warnings alone get ignored under delivery pressure.',
      ],
    ),
    q(
      'ds-iac',
      'analysis',
      ['لماذا تُفحص ملفات البنية ككود (IaC)؟', 'Why scan infrastructure-as-code files?'],
      [
        ['لأن خطأ التكوين يصبح ثغرة في كل بيئة تُنشأ', 'A misconfiguration becomes a flaw in every environment built from it'],
        ['لأنها بطيئة', 'They are slow'],
        ['لأنها تحتوي كلمات مرور فقط', 'They only hold passwords'],
        ['لأنها تلغي الاختبارات', 'They replace tests'],
      ],
      0,
      [
        'قاعدة واحدة ناقصة تتكرر في كل النشرات؛ الفحص قبل التطبيق يمنع الانتشار بالتصميم.',
        'One missing rule repeats across every deployment; scanning before apply prevents spread by design.',
      ],
    ),
    q(
      'ds-break-glass',
      'operations',
      ['ما الضرورة الواجبة لأي تجاوز طارئ للبوابات؟', 'What must accompany any emergency gate bypass?'],
      [
        ['تسجيل وسبب موثّق ومراجعة لاحقة', 'Logging, a recorded reason and later review'],
        ['إخفاء العملية', 'Hiding the action'],
        ['تعطيل البوابة دائماً', 'Disabling the gate permanently'],
        ['مشاركة الحساب', 'Sharing the account'],
      ],
      0,
      [
        'الاستثناء الطارئ مقبول إن كان مرئياً ومحدوداً، لا إن صار طريقاً مختصراً دائماً.',
        'An emergency exception is acceptable when visible and bounded, not when it becomes the everyday shortcut.',
      ],
    ),
  ]),

  buildExam('sast', [
    q(
      'sast-what',
      'concept',
      ['ما الذي يفحصه تحليل الشيفرة الساكن (SAST)؟', 'What does static analysis (SAST) examine?'],
      [
        ['الشيفرة المصدرية دون تشغيل التطبيق', 'Source code without running the application'],
        ['حركة الشبكة', 'Network traffic'],
        ['ملفات السجلات', 'Log files'],
        ['قاعدة البيانات أثناء العمل', 'A live database'],
      ],
      0,
      [
        'التحليل الساكن يقرأ الأنماط ويجد مسارات خطر مبكراً؛ لكنه لا يرى مشكلات التشغيل والتكوين.',
        'Static analysis reads patterns and finds risky paths early, but it cannot see runtime or configuration issues.',
      ],
    ),
    q(
      'sast-false-positive',
      'operations',
      ['أداة تُنتج عشرات التنبيهات الكاذبة لكل بناء. ما الإجراء؟', 'A tool yields dozens of false positives per build. What do you do?'],
      [
        ['ضبط القواعد وقائمة أساس ومتابعة المتبقي', 'Tune rules, keep a baseline and triage the rest'],
        ['تعطيل الأداة', 'Disable the tool'],
        ['تجاهل كل النتائج', 'Ignore all results'],
        ['حذف الشيفرة', 'Delete the code'],
      ],
      0,
      [
        'البوابة المفيدة تحتاج ضجيجاً منخفضاً؛ قائمة الأساس تفصل القديم المعروف عن الجديد.',
        'A useful gate needs low noise; a baseline separates known legacy issues from new ones.',
      ],
    ),
    q(
      'sast-when',
      'operations',
      ['متى يكون الفحص الساكن أنفع؟', 'When is static analysis most useful?'],
      [
        ['عند طلب الدمج قبل قبول الشيفرة', 'On the pull request before the code merges'],
        ['بعد الحادث فقط', 'Only after an incident'],
        ['في نهاية السنة', 'At year end'],
        ['على النسخة الإنتاجية فقط', 'Only on the production copy'],
      ],
      0,
      [
        'الملاحظة عند الدمج تُصلَح ضمن العمل نفسه؛ وبعد النشر تصبح مشروعاً منفصلاً.',
        'Feedback at merge time is fixed inside the same work; after release it becomes a separate project.',
      ],
    ),
    q(
      'sast-limits',
      'analysis',
      ['ما الذي لا يستطيع SAST كشفه؟', 'What can static analysis not catch?'],
      [
        ['تكوين بيئة الإنتاج وسلوك التشغيل', 'Production configuration and runtime behaviour'],
        ['الأخطاء النحوية', 'Syntax errors'],
        ['استخدام دوال خطرة', 'Use of dangerous functions'],
        ['مسارات إدخال غير موثوقة', 'Untrusted input paths'],
      ],
      0,
      [
        'لهذا تُكمل الأدوات بعضها: ساكن للشيفرة، ديناميكي للتشغيل، وفحص تكوين للبيئة.',
        'That is why the tools complement each other: static for code, dynamic for runtime, config scanning for the environment.',
      ],
    ),
  ]),

  buildExam('secrets_scan', [
    q(
      'secrets-detection',
      'concept',
      ['على ماذا يعتمد كشف الأسرار في المستودعات؟', 'What does secret detection rely on?'],
      [
        ['أنماط معروفة وقياس عشوائية النص', 'Known patterns plus entropy scoring'],
        ['حجم الملف', 'File size'],
        ['عدد الأسطر', 'Line count'],
        ['اسم المؤلف', 'The author name'],
      ],
      0,
      [
        'المفاتيح تشبه أنماطاً معروفة أو نصوصاً عالية العشوائية؛ الجمع بين الاثنين يقلل الفوات.',
        'Keys match known formats or high-entropy strings; combining both reduces misses.',
      ],
    ),
    q(
      'secrets-rotate',
      'operations',
      ['اكتُشف مفتاح في تاريخ المستودع. ما الإجراء الأول؟', 'A key is found in repository history. First action?'],
      [
        ['إلغاؤه وتدوير بديل فوراً', 'Revoke it and rotate a replacement at once'],
        ['حذف الكوميت فقط', 'Deleting the commit only'],
        ['إضافة الملف إلى التجاهل', 'Adding the file to ignore'],
        ['تغيير اسم الملف', 'Renaming the file'],
      ],
      0,
      [
        'الحذف لا يمسح النسخ المستنسخة أو الذاكرة المؤقتة؛ المفتاح المكشوف يُعدّ محروقاً بمجرد ظهوره.',
        'Deleting leaves clones and caches intact; an exposed key is burned the moment it appears.',
      ],
    ),
    q(
      'secrets-prevention',
      'operations',
      ['ما أفضل منع لتسريب الأسرار؟', 'What best prevents secret leaks?'],
      [
        ['خطاف قبل الالتزام يمنع الكتابة', 'A pre-commit hook that blocks the write'],
        ['مراجعة يدوية سنوية', 'Yearly manual review'],
        ['تعطيل السجلات', 'Disabling logs'],
        ['تشفير الملفات بعد الدفع', 'Encrypting files after push'],
      ],
      0,
      [
        'المنع عند المصدر أرخص من التنظيف بعد الانتشار في فروع ونسخ لا تُحصى.',
        'Blocking at the source is cheaper than cleaning up after it spreads across branches and clones.',
      ],
    ),
    q(
      'secrets-ignore',
      'analysis',
      ['هل يكفي إضافة ملف الأسرار إلى قائمة التجاهل؟', 'Is adding the secret file to gitignore enough?'],
      [
        ['لا، لأنه لا يحمي ما سبق تتبعه ولا يمنع الالتزام القسري', 'No, it neither protects what was already tracked nor blocks a forced add'],
        ['نعم، يكفي تماماً', 'Yes, entirely'],
        ['نعم، مع تغيير الاسم', 'Yes, with a rename'],
        ['لا لأن الملفات لا تُتجاهل', 'No because files cannot be ignored'],
      ],
      0,
      [
        'التجاهل يمنع التتبع الجديد فقط؛ الأمان الحقيقي في إدارة أسرار وفحص تلقائي وتدوير.',
        'Ignoring only prevents new tracking; real safety is a secret manager, automated scanning and rotation.',
      ],
    ),
  ]),
];
