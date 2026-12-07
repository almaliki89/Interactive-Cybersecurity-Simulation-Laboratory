import { buildExam, examQuestion } from './examSchema';

const q = examQuestion;

export const IR_EXAMS = [
  buildExam('volatility', [
    q(
      'mem-why-memory',
      'concept',
      ['ما الذي نجده في الذاكرة ولا نجده على القرص؟', 'What exists in memory but not on disk?'],
      [
        ['مفاتيح التشفير والعمليات الجارية واتصالات مفتوحة', 'Encryption keys, running processes and open connections'],
        ['الملفات المؤرشفة', 'Archived files'],
        ['نسخ النظام الاحتياطية', 'System backups'],
        ['سجلات الطابعة', 'Printer logs'],
      ],
      0,
      [
        'البرمجيات الخبيثة التي تعمل من الذاكرة فقط قد لا تترك ملفاً؛ ولهذا تُجمع الذاكرة أولاً.',
        'Fileless malware may leave no file at all, which is why memory is captured first.',
      ],
    ),
    q(
      'mem-profile',
      'operations',
      ['لماذا تحتاج أدوات تحليل الذاكرة إلى ملف رموز (Profile)؟', 'Why do memory tools need a profile or symbols file?'],
      [
        ['لأن بنية الكيرنل تختلف بين النسخ فتُقرأ العناوين بدقة', 'Kernel structures differ between builds, so addresses must be known'],
        ['لتشفير الصورة', 'To encrypt the image'],
        ['لضغط الذاكرة', 'To compress memory'],
        ['لحذف العمليات المخفية', 'To delete hidden processes'],
      ],
      0,
      [
        'القراءة الخاطئة للبنية تعطي نتائج كاذبة؛ الدقة تأتي من مطابقة النسخة.',
        'Misreading the structures yields false results; accuracy comes from matching the exact build.',
      ],
    ),
    q(
      'mem-order',
      'analysis',
      ['وصلت لجهاز يعمل ويُشتبه بإصابته. ما أول خطوة؟', 'A running suspect machine. What is the first step?'],
      [
        ['أخذ صورة الذاكرة قبل الإطفاء', 'Capture a memory image before shutdown'],
        ['إطفاء الجهاز', 'Shut it down'],
        ['فصل القرص', 'Pull the disk'],
        ['إعادة التشغيل للتحقق', 'Reboot to verify'],
      ],
      0,
      [
        'الإطفاء يمحو محتوى الذاكرة؛ الترتيب الصحيح يحفظ الحالة الحيّة قبل أي إجراء.',
        'Shutdown wipes memory, so the live state is captured before anything else.',
      ],
    ),
    q(
      'mem-indicators',
      'analysis',
      ['أي مؤشر في صورة الذاكرة يرجّح حقن كود؟', 'Which memory indicator suggests code injection?'],
      [
        ['ذاكرة قابلة للتنفيذ غير مرتبطة بملف على القرص', 'Executable memory not backed by a file on disk'],
        ['ارتفاع استخدام القرص', 'High disk usage'],
        ['كثرة الملفات المؤقتة', 'Many temp files'],
        ['زيادة حجم الصفحة', 'Bigger page file'],
      ],
      0,
      [
        'العمليات المشروعة تنفّذ من ملفات معروفة؛ ذاكرة تنفيذية بلا مصدر خلفي بصمة كلاسيكية للحقن.',
        'Legitimate processes execute from known files; executable memory with no backing file is a classic injection signature.',
      ],
    ),
  ]),

  buildExam('registry', [
    q(
      'reg-run-keys',
      'operations',
      ['أين يوجد أشهر موضع لاستمرارية التشغيل التلقائي؟', 'Where is the best-known autostart persistence location?'],
      [
        ['HKCU/HKLM Run وRunOnce', 'HKCU/HKLM Run and RunOnce'],
        ['HKEY_CLASSES_ROOT', 'HKEY_CLASSES_ROOT'],
        ['ملف hosts', 'The hosts file'],
        ['مجلد Temp', 'The Temp folder'],
      ],
      0,
      [
        'مفاتيح Run تُنفَّذ عند تسجيل الدخول أو الإقلاع؛ وهي من أوائل ما يُفحص في تشخيص الاستمرارية.',
        'Run keys execute at sign-in or boot and are among the first places checked for persistence.',
      ],
    ),
    q(
      'reg-amcache',
      'analysis',
      ['ماذا يدل وجود اسم برنامج في Amcache أو ShimCache؟', 'What does a program name in Amcache or ShimCache indicate?'],
      [
        ['أن النظام رآه أو جرّب تشغيله، لا أنه نُفّذ بنجاح', 'The system saw or attempted it, not that it ran successfully'],
        ['أنه مصاب بالضرورة', 'That it is necessarily malicious'],
        ['أنه محذوف نهائياً', 'That it was deleted for good'],
        ['أنه موقّع', 'That it is signed'],
      ],
      0,
      [
        'هذه السجلات تساعد على توقيت الوجود على الجهاز، وتُقرأ مع أدلة أخرى لا منفردة.',
        'These artifacts date an item to the machine and are read with corroborating evidence, not alone.',
      ],
    ),
    q(
      'reg-sam',
      'concept',
      ['ما الذي يحتويه فرع SAM؟', 'What does the SAM hive hold?'],
      [
        ['حسابات المستخدمين المحليين وتجزئات كلمات مرورهم', 'Local accounts and their password hashes'],
        ['ملفات النظام', 'System files'],
        ['سجلات الطابعة', 'Printer logs'],
        ['إعدادات الشاشة', 'Display settings'],
      ],
      0,
      [
        'الوصول إلى SAM يسمح بهجوم تخمين خارجي؛ لذلك لا يُفتح الفرع أثناء تحليل حيّ بلا ضرورة.',
        'Access to SAM enables offline cracking, so the hive is not opened during live analysis without need.',
      ],
    ),
    q(
      'reg-live-read',
      'operations',
      ['كيف تُفحص قيم التسجيل بأمان أثناء تحليل حيّ؟', 'How are registry values read safely during live analysis?'],
      [
        ['قراءة فقط عبر أداة تحليل مع تسجيل كل خطوة', 'Read-only access through an analysis tool with every step documented'],
        ['تحرير القيم لحذف المشتبه', 'Editing values to delete suspects'],
        ['تشغيل برامج من مفتاح Run', 'Running programs from Run keys'],
        ['إعادة تشغيل الجهاز', 'Rebooting'],
      ],
      0,
      [
        'التحرير الحيّ يعدّل الدليل؛ القراءة الموثقة تحفظ القيمة الإثباتية.',
        'Live edits alter the evidence; documented read-only access preserves its value.',
      ],
    ),
  ]),

  buildExam('incident_response', [
    q(
      'ir-phases',
      'concept',
      ['ما الترتيب الصحيح لدورة الاستجابة للحوادث؟', 'What is the correct incident response cycle?'],
      [
        ['تحضير ثم تحديد ثم احتواء ثم استئصال ثم استعادة ثم دروس', 'Prepare, identify, contain, eradicate, recover, lessons'],
        ['استئصال ثم تحديد ثم احتواء', 'Eradicate, identify, contain'],
        ['احتواء ثم تحضير ثم تحديد', 'Contain, prepare, identify'],
        ['استعادة ثم تحضير فقط', 'Recover, then prepare only'],
      ],
      0,
      [
        'الاحتواء قبل الاستئصال يمنع الانتشار أثناء التنظيف؛ والدروس تُغلق الدورة بمنع التكرار.',
        'Containment before eradication stops spread during cleanup; lessons close the loop by preventing recurrence.',
      ],
    ),
    q(
      'ir-containment-tradeoff',
      'analysis',
      ['ما المقايضة عند عزل خادم إنتاج مصاب؟', 'What is the trade-off in isolating an infected production server?'],
      [
        ['إيقاف الانتشار مقابل تعطيل الخدمة', 'Stopping spread against taking the service down'],
        ['زيادة السرعة مقابل الأمان', 'More speed against security'],
        ['تقليل التكلفة مقابل الدقة', 'Lower cost against accuracy'],
        ['لا مقايضة', 'There is no trade-off'],
      ],
      0,
      [
        'القرار يُبنى على الأثر: خدمة حرجة قد تحتاج احتواء جزئياً بشبكة معزولة مع مراقبة لصيقة.',
        'The call rests on impact: a critical service may need partial containment on an isolated network under close watch.',
      ],
    ),
    q(
      'ir-evidence-first',
      'operations',
      ['قبل إعادة بناء جهاز مخترق، ما الخطوة اللازمة؟', 'Before rebuilding a compromised host, what must happen?'],
      [
        ['حفظ صورة وأدلة تكفي للتحقيق', 'Preserving an image and evidence sufficient for investigation'],
        ['حذف كل شيء فوراً', 'Deleting everything at once'],
        ['إعادة التشغيل فقط', 'Just rebooting'],
        ['تغيير كلمة المرور فقط', 'Only rotating the password'],
      ],
      0,
      [
        'بدون صورة تختفي أدلة طريقة الدخول، فيتكرر الاختراق بنفس الثغرة.',
        'Without an image the entry path is lost, and the same hole is used again.',
      ],
    ),
    q(
      'ir-lessons',
      'concept',
      ['ما هدف مراجعة ما بعد الحادث؟', 'What is the post-incident review for?'],
      [
        ['تحديد جذور الفشل وتحسين الكشف والاستجابة', 'Finding failure causes and improving detection and response'],
        ['تحديد المسؤول للمعاقبة', 'Naming someone to punish'],
        ['إخفاء الحادث', 'Hiding the incident'],
        ['إغلاق التذاكر', 'Closing tickets'],
      ],
      0,
      [
        'المراجعة بلا لوم تُنتج تغييرات ملموسة في الضوابط والتدريب والتصميم.',
        'A blameless review produces concrete changes to controls, training and design.',
      ],
    ),
  ]),

  buildExam('reporting', [
    q(
      'rep-audience',
      'concept',
      ['ما الفرق بين الملخص التنفيذي والتقرير التقني؟', 'How does an executive summary differ from a technical report?'],
      [
        ['الأول يشرح الأثر والقرار، والثاني التفاصيل والأدلة', 'The first covers impact and decisions, the second details and evidence'],
        ['لا فرق بينهما', 'There is no difference'],
        ['التقني أقصر دائماً', 'The technical one is always shorter'],
        ['التنفيذي يحتوي السجلات الخام', 'The executive one holds raw logs'],
      ],
      0,
      [
        'كل جمهور يقرأ لقرار مختلف؛ خلط الاثنين يجعل التقرير طويلاً وغير قابل للتنفيذ.',
        'Each audience reads for a different decision; blending them yields a long, unusable report.',
      ],
    ),
    q(
      'rep-content',
      'operations',
      ['ما العناصر الأساسية في تقرير حادث؟', 'What are the core elements of an incident report?'],
      [
        ['الخط الزمني والأثر والمؤشرات والإجراءات', 'Timeline, impact, indicators and actions'],
        ['الشعار والألوان', 'Logo and colours'],
        ['أسماء الفريق فقط', 'Only the team names'],
        ['ملخص المحادثات', 'Meeting notes'],
      ],
      0,
      [
        'الخط الزمني يربط الأحداث، والمؤشرات تسمح بالبحث عن أثر مماثل في أنظمة أخرى.',
        'The timeline ties events together and the indicators let others hunt for the same trace elsewhere.',
      ],
    ),
    q(
      'rep-confidence',
      'analysis',
      ['كيف تُكتب استنتاجات غير مؤكدة؟', 'How are unconfirmed conclusions written?'],
      [
        ['مع وسم درجة الثقة والدليل الداعم', 'Labelled with confidence and supporting evidence'],
        ['كحقائق مطلقة', 'As absolute facts'],
        ['تُحذف من التقرير', 'Removed from the report'],
        ['تُنسب لشخص', 'Attributed to a person'],
      ],
      0,
      [
        'الفصل بين ما ثبت وما رُجّح يحمي مصداقية التقرير ويوجّه التحقيق التالي.',
        'Separating proven from probable protects the report credibility and guides the next step.',
      ],
    ),
    q(
      'rep-reproducible',
      'operations',
      ['لماذا تُرفق البصمات والأوامر المستخدمة؟', 'Why attach hashes and the commands used?'],
      [
        ['لتمكين التحقق وإعادة النتيجة', 'So results can be verified and reproduced'],
        ['لزيادة حجم التقرير', 'To make the report bigger'],
        ['لإخفاء الطريقة', 'To hide the method'],
        ['لأنه مطلوب شكلياً', 'Because it is a formality'],
      ],
      0,
      [
        'القابلية للتكرار تفصل التحليل عن الرأي، وتسمح لزميل بالوصول للنتيجة نفسها.',
        'Reproducibility separates analysis from opinion and lets a colleague reach the same result.',
      ],
    ),
  ]),
];
