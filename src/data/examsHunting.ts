import { buildExam, examQuestion } from './examSchema';

const q = examQuestion;

export const HUNTING_CLOUD_EXAMS = [
  buildExam('threat_hunting', [
    q(
      'hunt-hypothesis',
      'concept',
      ['ما الذي يميّز الصيد الاستباقي عن متابعة التنبيهات؟', 'What separates proactive hunting from working alerts?'],
      [
        ['يبدأ بفرضية عن سلوك ثم يبحث عنها في البيانات', 'It starts from a behaviour hypothesis and searches the data for it'],
        ['ينتظر تنبيهاً عالياً', 'It waits for a high-severity alert'],
        ['يعيد تشغيل الأنظمة', 'It reboots systems'],
        ['يحدّث مضاد الفيروسات', 'It updates antivirus'],
      ],
      0,
      [
        'الصيد يفترض أن ضابطاً قد فشل وأن الأثر موجود بلا تنبيه، فيبحث عن الدليل بنفسه.',
        'Hunting assumes a control failed and traces exist without an alert, so it looks for the evidence itself.',
      ],
    ),
    q(
      'hunt-ttp',
      'analysis',
      ['لماذا تُفضَّل أساليب المهاجم (TTPs) على المؤشرات البسيطة؟', 'Why prefer attacker tactics and techniques over simple indicators?'],
      [
        ['لأن المؤشرات تتغير سريعاً بينما الأسلوب يبقى', 'Indicators change fast while behaviour persists'],
        ['لأنها أسهل في الكتابة', 'They are easier to write'],
        ['لأنها لا تحتاج بيانات', 'They need no data'],
        ['لأنها تمنع كل الهجمات', 'They stop every attack'],
      ],
      0,
      [
        'تغيير عنوان IP أو اسم ملف سهل على المهاجم؛ تغيير أسلوب العمل مكلف ويكشفه سلوكه.',
        'Changing an IP or a filename is cheap for an attacker; changing behaviour is expensive and reveals them.',
      ],
    ),
    q(
      'hunt-sources',
      'operations',
      ['أي مصادر بيانات تلزم لصيد حركة جانبية داخلية؟', 'Which data sources are needed to hunt lateral movement?'],
      [
        ['سجلات المصادقة والوصول للشبكة وأحداث الأجهزة', 'Authentication logs, network access and endpoint events'],
        ['سجلات الطابعة فقط', 'Printer logs only'],
        ['ملفات التعريف فقط', 'Only profile files'],
        ['سجلات النسخ الاحتياطي فقط', 'Only backup logs'],
      ],
      0,
      [
        'الحركة الجانبية تظهر في المصادقة البعيدة واتصالات المنافذ الإدارية؛ بدونها لا دليل.',
        'Lateral movement shows in remote authentication and admin-port connections; without them there is no evidence.',
      ],
    ),
    q(
      'hunt-success',
      'analysis',
      ['كيف يُقاس نجاح جلسة صيد؟', 'How is a hunting session measured?'],
      [
        ['بالنتائج المكتشفة والكشف الجديد المضاف', 'By findings and new detection added'],
        ['بعدد الساعات', 'By hours spent'],
        ['بعدد الاستعلامات', 'By query count'],
        ['بعدد الاجتماعات', 'By meeting count'],
      ],
      0,
      [
        'جلسة بلا نتيجة لكنها أنتجت قاعدة كشف جديدة نجحت؛ الصيد يحوّل الفرضية إلى ضابط دائم.',
        'A session with no finding that yields a new detection rule succeeded; hunting turns a hypothesis into a lasting control.',
      ],
    ),
  ]),

  buildExam('mitre_attack', [
    q(
      'attack-tactic-technique',
      'concept',
      ['ما الفرق بين التكتيك والتقنية في ATT&CK؟', 'In ATT&CK, how do tactics and techniques differ?'],
      [
        ['التكتيك الهدف، والتقنية الطريقة', 'The tactic is the goal, the technique is how it is done'],
        ['التكتيك أداة، والتقنية شركة', 'A tactic is a tool, a technique a vendor'],
        ['لا فرق', 'No difference'],
        ['التقنية أوسع من التكتيك', 'A technique is broader than a tactic'],
      ],
      0,
      [
        'التكتيك مثل «الوصول الأولي» والتقنية مثل «تصيّد مرفق ضار»؛ الجمع يبني خريطة سلوك.',
        'A tactic is initial access; a technique is a malicious attachment phishing lure; together they map behaviour.',
      ],
    ),
    q(
      'attack-coverage',
      'operations',
      ['كيف يُستخدم ATT&CK لقياس التغطية؟', 'How is ATT&CK used to measure coverage?'],
      [
        ['بربط قواعد الكشف بالتقنيات وتحديد الفراغات', 'Mapping detection rules to techniques to expose gaps'],
        ['بعدّ عدد الصفحات', 'Counting pages'],
        ['بتشغيل ماسح ثغرات', 'Running a vulnerability scanner'],
        ['بمقارنة الشعارات', 'Comparing logos'],
      ],
      0,
      [
        'الخريطة تُظهر ما لا تملك له كشفاً؛ الفجوة في تغطية تقنية أهم من عدد القواعد.',
        'The map shows what has no detection; a gap in technique coverage matters more than rule count.',
      ],
    ),
    q(
      'attack-not-scanner',
      'analysis',
      ['هل ATT&CK أداة فحص؟', 'Is ATT&CK a scanning tool?'],
      [
        ['لا، هو إطار معرفي لتصنيف السلوك', 'No, it is a knowledge framework for classifying behaviour'],
        ['نعم، يفحص الشبكة', 'Yes, it scans the network'],
        ['نعم، يصد الهجمات', 'Yes, it blocks attacks'],
        ['نعم، يشفر البيانات', 'Yes, it encrypts data'],
      ],
      0,
      [
        'الإطار ينظّم المعرفة ويوجّه الاختبار والكشف؛ التنفيذ يأتي من أدوات أخرى.',
        'The framework organises knowledge and guides testing and detection; execution comes from other tools.',
      ],
    ),
    q(
      'attack-subtechniques',
      'operations',
      ['ما فائدة التقنيات الفرعية (Sub-techniques)؟', 'What is the benefit of sub-techniques?'],
      [
        ['تمييز دقيق يوجّه الكشف لعائلة سلوك محددة', 'Precision that points detection at a specific behaviour family'],
        ['زيادة عدد الملفات', 'More files'],
        ['إلغاء التكتيكات', 'Replacing tactics'],
        ['إخفاء الأدلة', 'Hiding evidence'],
      ],
      0,
      [
        '«استغلال خدمة عامة» تختلف عن «استغلال تطبيق ويب»؛ التمييز يجعل القاعدة قابلة للاختبار.',
        'Exploiting a public service differs from exploiting a web app; the split makes rules testable.',
      ],
    ),
  ]),

  buildExam('cloud_iam', [
    q(
      'iam-roles-not-keys',
      'operations',
      ['ما الأفضل لتطبيق يعمل داخل السحابة يحتاج صلاحية؟', 'What is best for an in-cloud application needing permissions?'],
      [
        ['دور مؤقت بهوية يحصل عليها تلقائياً', 'A temporary role with an automatically issued identity'],
        ['مفتاح ثابت مخزّن في الكود', 'A static key stored in code'],
        ['حساب مستخدم بكلمة مرور', 'A user account with a password'],
        ['مشاركة مفتاح بين الخدمات', 'A shared key across services'],
      ],
      0,
      [
        'الأدوار تدور تلقائياً ولا تُخزَّن؛ المفاتيح الثابتة تبقى خطراً لا ينتهي حتى تُلغى.',
        'Roles rotate automatically and are never stored; static keys stay a risk until revoked.',
      ],
    ),
    q(
      'iam-privesc',
      'analysis',
      ['ما الذي يجعل صلاحية مثل تمرير الدور خطيرة؟', 'What makes a pass-role style permission dangerous?'],
      [
        ['تسمح بتبنّي صلاحيات دور أقوى', 'It lets the caller assume a stronger role'],
        ['تزيد استهلاك الشبكة', 'It uses more network'],
        ['تمنع النسخ', 'It blocks backups'],
        ['تحذف السجلات', 'It deletes logs'],
      ],
      0,
      [
        'تمرير دور إلى خدمة يعني منحها صلاحياته؛ تقييد من يمكنه التمرير ومَن يملك الأدوار يحمي التصعيد.',
        'Passing a role to a service grants its rights; limiting who may pass and which roles exist contains escalation.',
      ],
    ),
    q(
      'iam-root-hygiene',
      'operations',
      ['كيف يُتعامل مع حساب الجذر (Root) في السحابة؟', 'How is the cloud root account handled?'],
      [
        ['MFA ثم قفل مفاتيحه وعدم استخدامه يومياً', 'MFA, then no access keys and no daily use'],
        ['استخدامه لكل المهام', 'Used for all tasks'],
        ['مشاركته مع الفريق', 'Shared with the team'],
        ['تعطيل السجلات له', 'With logging disabled'],
      ],
      0,
      [
        'الجذر يتجاوز كل الحدود؛ استخدامه اليومي يحوّل خطأً واحداً إلى اختراق كامل.',
        'Root bypasses every boundary; daily use turns one mistake into a full breach.',
      ],
    ),
    q(
      'iam-boundaries',
      'concept',
      ['ما وظيفة حدود الصلاحيات (Permission Boundaries) في السحابة؟', 'What do permission boundaries do?'],
      [
        ['تضع سقفاً أعلى للصلاحيات القابلة للمنح', 'They cap the maximum rights that can be granted'],
        ['تشفر البيانات', 'They encrypt data'],
        ['تسرّع الطلبات', 'They speed up requests'],
        ['تحل محل السجلات', 'They replace logs'],
      ],
      0,
      [
        'السقف يمنع خطأ التكوين من منح صلاحية واسعة، فيبقى الأثر محدوداً بحدود معروفة.',
        'The cap stops a misconfiguration from granting broad rights, keeping impact inside known limits.',
      ],
    ),
  ]),

  buildExam('cloud_trail', [
    q(
      'trail-what',
      'concept',
      ['ما الذي تسجّله خدمة تتبع API في السحابة؟', 'What does a cloud API audit trail record?'],
      [
        ['من استدعى أي واجهة ومتى ومن أين وبأي نتيجة', 'Who called which API, when, from where and with what result'],
        ['محتوى كل ملف تلقائياً', 'Every file content automatically'],
        ['حركة الحزم في الشبكة', 'Network packet flows'],
        ['كلمات المرور', 'Passwords'],
      ],
      0,
      [
        'السجل يوثق قرارات التحكم (من/ماذا/متى)؛ قراءة الكائنات تحتاج تفعيل سجلات بيانات منفصلة.',
        'The trail documents control-plane decisions (who/what/when); object reads need separate data-event logging.',
      ],
    ),
    q(
      'trail-tamper',
      'operations',
      ['كيف تُحصَّن سجلات التدقيق ضد الحذف؟', 'How are audit logs hardened against deletion?'],
      [
        ['تصديرها لحساب منفصل مع قفل الكائنات', 'Export to a separate account with object lock'],
        ['حفظها على نفس الجهاز', 'Keep them on the same host'],
        ['تعطيل التحقق', 'Disable validation'],
        ['ضغطها فقط', 'Compress them only'],
      ],
      0,
      [
        'مهاجم يملك الحساب قد يعطّل التسجيل أو يحذفه؛ النسخة الخارجية المقفلة تحفظ الدليل.',
        'An attacker holding the account may disable or delete logs; the locked external copy preserves the evidence.',
      ],
    ),
    q(
      'trail-detection',
      'analysis',
      ['أي حدث في السجلات يستحق تحقيقاً فورياً؟', 'Which audit event deserves immediate investigation?'],
      [
        ['تعطيل التسجيل أو نشاط في منطقة غير معتادة', 'Logging disabled or activity in an unusual region'],
        ['إنشاء مجلد جديد', 'Creating a folder'],
        ['تحديث صورة', 'Updating an image'],
        ['قراءة ملف توثيق', 'Reading documentation'],
      ],
      0,
      [
        'إسكات التسجيل خطوة تمهيدية شائعة قبل أعمال خبيثة؛ وتغيير المنطقة قد يعني تجاوز السياسة.',
        'Silencing logging is a common precursor to malicious work, and a region switch can mean a policy bypass.',
      ],
    ),
    q(
      'trail-integrity',
      'operations',
      ['ما فائدة التحقق من سلامة ملفات السجلات؟', 'What does log file integrity validation provide?'],
      [
        ['كشف التعديل أو الحذف بعد التسجيل', 'Detecting modification or deletion after the fact'],
        ['تشفير المحتوى', 'Encrypting the content'],
        ['تقليل الحجم', 'Reducing size'],
        ['تسريع الاستعلام', 'Speeding queries'],
      ],
      0,
      [
        'الملفات تُوقَّع دورياً، فأي تغيير خارج المسار يظهر عند التحقق.',
        'Files are signed periodically, so any out-of-band change shows up at validation.',
      ],
    ),
  ]),
];
