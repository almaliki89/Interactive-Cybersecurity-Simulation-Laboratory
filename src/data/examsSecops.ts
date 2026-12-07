import { buildExam, examQuestion } from './examSchema';

const q = examQuestion;

export const SECOPS_EXAMS = [
  buildExam('siem', [
    q(
      'siem-correlation',
      'concept',
      ['ما الذي يميّز SIEM عن مجرد تخزين سجلات؟', 'What sets a SIEM apart from plain log storage?'],
      [
        ['ربط الأحداث من مصادر متعددة في تنبيه واحد', 'Correlating events across sources into one alert'],
        ['ضغط الملفات', 'Compressing files'],
        ['نسخ الملفات احتياطياً', 'Backing up files'],
        ['حجب المنافذ', 'Blocking ports'],
      ],
      0,
      [
        'القيمة في الربط: فشل دخول متبوع بوصول جديد من عنوان غريب يصبح قصة لا سطرين منفصلين.',
        'Value comes from correlation: failed logins followed by access from a new address become a story, not two lines.',
      ],
    ),
    q(
      'siem-tuning',
      'operations',
      ['قاعدة تنبيه تُطلق مئات المرات يومياً بلا قيمة. ما الإجراء الصحيح؟', 'A rule fires hundreds of times a day with no value. What is the right action?'],
      [
        ['معايرة القاعدة أو الاستثناءات لا تعطيل المراقبة', 'Tune the rule or add exclusions rather than stopping monitoring'],
        ['حذف كل القواعد', 'Deleting all rules'],
        ['تجاهل التنبيهات', 'Ignoring the alerts'],
        ['إيقاف جمع السجلات', 'Stopping log collection'],
      ],
      0,
      [
        'التنبيهات الكاذبة المتكررة تُولّد عادة تجاهل تؤدي إلى تفويت هجوم حقيقي؛ المعايرة تحفظ الكشف.',
        'Repeated false positives train analysts to ignore alerts, which is how real attacks pass; tuning keeps detection.',
      ],
    ),
    q(
      'siem-time-sync',
      'analysis',
      ['لماذا يُعدّ تزامن الوقت (NTP) شرطاً لتحليل سليم؟', 'Why is time synchronisation a requirement for sound analysis?'],
      [
        ['ترتيب الأحداث عبر المصادر يعتمد على طوابع زمنية متسقة', 'Ordering events across sources depends on consistent timestamps'],
        ['لأنه يقلل حجم السجلات', 'It shrinks logs'],
        ['لأنه يشفّر السجلات', 'It encrypts logs'],
        ['لأنه يمنع التكرار', 'It blocks duplicates'],
      ],
      0,
      [
        'خطأ دقائق يجعل الحدث التالي يبدو سابقاً، فتبنى الفرضية على تسلسل خاطئ.',
        'A few minutes of drift makes the later event look earlier, building the hypothesis on a wrong sequence.',
      ],
    ),
    q(
      'siem-retention',
      'operations',
      ['ما الذي يحدد مدة الاحتفاظ بالسجلات؟', 'What should determine log retention?'],
      [
        ['المتطلبات التنظيمية وقدرة التحقيق على تغطية الهجوم', 'Regulatory needs and how far back an investigation must reach'],
        ['سرعة الشبكة', 'Network speed'],
        ['عدد الموظفين', 'Headcount'],
        ['نوع المتصفح', 'Browser type'],
      ],
      0,
      [
        'الهجمات المتقدمة تبقى أشهراً؛ احتفاظ أقصر من دورة الاختراق يعني تحقيقاً أعمى.',
        'Sophisticated intrusions last months; retaining less than the breach cycle means investigating blind.',
      ],
    ),
  ]),

  buildExam('soc', [
    q(
      'soc-triage-order',
      'operations',
      ['لديك ثلاثة تنبيهات، كيف ترتب؟', 'Three alerts on the queue. How do you order them?'],
      [
        ['حسب الأثر والخطورة لا حسب وقت الوصول', 'By impact and severity, not arrival time'],
        ['الأقدم أولاً دائماً', 'Oldest always first'],
        ['الأحدث أولاً دائماً', 'Newest always first'],
        ['حسب اسم النظام أبجدياً', 'Alphabetically by system name'],
      ],
      0,
      [
        'آخر تنبيه قد يكون اختراقاً جارياً؛ الفرز يقوم على الحساسية والأدلة لا على الطابور.',
        'The newest alert may be an active breach; triage ranks on sensitivity and evidence, not queue order.',
      ],
    ),
    q(
      'soc-containment-first',
      'analysis',
      ['تأكدت إصابة جهاز ويستمر في الاتصال بالشبكة. ما الأولوية؟', 'A host is confirmed compromised and still online. What comes first?'],
      [
        ['العزل مع حفظ الأدلة', 'Isolation while preserving evidence'],
        ['مسح القرص فوراً', 'Wiping the disk at once'],
        ['إعادة تثبيت النظام', 'Reinstalling the system'],
        ['تغيير كل كلمات المرور فوراً', 'Changing every password at once'],
      ],
      0,
      [
        'المسح يمحو الدليل ويترك المهاجم حراً في مكان آخر؛ العزل يوقف الأثر ويحفظ الحالة.',
        'Wiping destroys evidence and leaves the attacker free elsewhere; isolation stops impact and saves state.',
      ],
    ),
    q(
      'soc-evidence',
      'concept',
      ['عند جمع دليل رقمي، ما الذي يحفظ قيمته؟', 'When collecting digital evidence, what preserves its value?'],
      [
        ['التوثيق والبصمة وسلسلة الحيازة', 'Documentation, hashing and chain of custody'],
        ['نسخه على جهاز شخصي', 'Copying it to a personal device'],
        ['تصويره بالهاتف فقط', 'Photographing it with a phone only'],
        ['حذفه بعد الفحص', 'Deleting it after review'],
      ],
      0,
      [
        'بدون بصمة وسلسلة موثقة يمكن الطعن بأن الدليل عُدّل، فيفقد أثره.',
        'Without a hash and a documented chain the evidence can be challenged as altered and loses its weight.',
      ],
    ),
    q(
      'soc-escalation',
      'concept',
      ['متى يُصعَّد الحادث إلى فريق الاستجابة؟', 'When is an incident escalated to incident response?'],
      [
        ['عند تأكيد أثر على أنظمة أو بيانات حساسة', 'When impact on sensitive systems or data is confirmed'],
        ['عند كل تنبيه منخفض', 'On every low-severity alert'],
        ['بعد أسبوع من الرصد', 'A week after monitoring'],
        ['عندما يطلب المستخدم', 'When a user asks'],
      ],
      0,
      [
        'التصعيد مقياس أثر لا عدد تنبيهات؛ معايير مكتوبة مسبقاً تمنع التأخير والارتباك.',
        'Escalation measures impact rather than alert count; written criteria prevent delay and confusion.',
      ],
    ),
  ]),

  buildExam('forensics', [
    q(
      'for-volatility-order',
      'concept',
      ['ما ترتيب الجمع الصحيح حسب تقلّب البيانات؟', 'What is the correct collection order by volatility?'],
      [
        ['الذاكرة أولاً ثم القرص ثم الوسائط', 'Memory first, then disk, then media'],
        ['القرص ثم الذاكرة', 'Disk, then memory'],
        ['الوسائط ثم الذاكرة', 'Media, then memory'],
        ['لا يهم الترتيب', 'Order does not matter'],
      ],
      0,
      [
        'الذاكرة تفقد محتواها بالإطفاء؛ القرص يبقى. تُجمع الأسرع تلاشياً أولاً.',
        'Memory vanishes on power-off while the disk persists, so the fastest-fading source is captured first.',
      ],
    ),
    q(
      'for-write-blocker',
      'operations',
      ['ما وظيفة حاجب الكتابة (Write Blocker)؟', 'What does a write blocker do?'],
      [
        ['يمنع أي تعديل على الوسيط أثناء الفحص', 'Prevents any modification of the medium during examination'],
        ['يشفّر القرص', 'Encrypts the disk'],
        ['يسرّع النسخ', 'Speeds up copying'],
        ['يضغط الصور', 'Compresses the image'],
      ],
      0,
      [
        'الفحص يجب أن يكون على نسخة مطابقة؛ أي كتابة تغيّر الدليل وتُبطل صلاحيته.',
        'Examination must run on an exact copy; any write alters the evidence and voids it.',
      ],
    ),
    q(
      'for-hash',
      'operations',
      ['لماذا تُحسب بصمة الصورة فور أخذها؟', 'Why hash an image right after acquisition?'],
      [
        ['لإثبات عدم تغيّرها لاحقاً', 'To prove it did not change later'],
        ['لتقليل حجمها', 'To shrink it'],
        ['لتشفيرها', 'To encrypt it'],
        ['لتسريع التحليل', 'To speed analysis'],
      ],
      0,
      [
        'البصمة تُقارن عند كل استخدام، فأي اختلاف يكشف العبث ويثبت السلامة إن تطابقت.',
        'The hash is compared at each use, so any difference shows tampering and a match proves integrity.',
      ],
    ),
    q(
      'for-no-boot',
      'analysis',
      ['لماذا لا يُشغَّل جهاز مشتبه به بالطريقة العادية؟', 'Why not boot a suspect machine normally?'],
      [
        ['لأن التشغيل يعدّل القرص ويطمس آثاراً', 'Booting writes to the disk and overwrites traces'],
        ['لأنه يستهلك الكهرباء', 'It uses power'],
        ['لأنه يمسح كلمات المرور', 'It erases passwords'],
        ['لأنه يمنع التصوير', 'It prevents imaging'],
      ],
      0,
      [
        'سجلات التشغيل والملفات المؤقتة والطوابع الزمنية تتغيّر؛ لذلك تُصوَّر الوسائط قبل أي تشغيل.',
        'Boot logs, temp files and timestamps all change, so media are imaged before any boot.',
      ],
    ),
  ]),

  buildExam('chain_of_custody', [
    q(
      'coc-record',
      'concept',
      ['ما الذي يجب أن تُثبته سلسلة الحيازة؟', 'What must a chain of custody record?'],
      [
        ['من حاز الدليل ومتى وكيف ولماذا في كل انتقال', 'Who held it, when, how and why at every transfer'],
        ['اسم المحقق فقط', 'Only the investigator name'],
        ['حجم الملف فقط', 'Only the file size'],
        ['رقم القضية فقط', 'Only the case number'],
      ],
      0,
      [
        'الفراغ في السلسلة يفتح باب الطعن بأن الدليل تغيّر أو اختلط بغيره.',
        'A gap invites the challenge that the evidence changed or was mixed with other items.',
      ],
    ),
    q(
      'coc-break',
      'analysis',
      ['ما أثر انقطاع في سلسلة الحيازة على القضية؟', 'What does a break in the chain of custody do to a case?'],
      [
        ['يضعف قبول الدليل ويسمح بالتشكيك فيه', 'Weakens admissibility and invites doubt'],
        ['يحسّن الدليل', 'Improves the evidence'],
        ['لا أثر', 'No effect'],
        ['يحذف السجلات', 'Deletes the logs'],
      ],
      0,
      [
        'حتى لو لم يحدث تلاعب فعلي، غياب الإثبات يجعل الدليل غير موثوق قانونياً.',
        'Even with no actual tampering, missing proof leaves the evidence legally unreliable.',
      ],
    ),
    q(
      'coc-packaging',
      'operations',
      ['كيف تُحفظ الوسائط المنقولة؟', 'How are transported media handled?'],
      [
        ['بتغليف موقّع ومرقّم ومسجّل في سجل النقل', 'Sealed, labelled and logged packaging with a transport record'],
        ['بدون تغليف لتسهيل الفحص', 'Unpackaged for easy examination'],
        ['في حقيبة شخصية', 'In a personal bag'],
        ['مع ملفات أخرى بلا تمييز', 'Mixed with other files unlabelled'],
      ],
      0,
      [
        'التغليف الموقّع يبيّن أي محاولة فتح، والرقم الفريد يربط القطعة بسجلها.',
        'Sealed packaging reveals any attempt to open it, and the unique number ties the item to its record.',
      ],
    ),
    q(
      'coc-verify',
      'operations',
      ['عند كل تسليم، ما التحقق الذي يُسجَّل؟', 'At each handover, what verification is recorded?'],
      [
        ['مطابقة البصمة ورقم القطعة', 'Matching the hash and the exhibit number'],
        ['الوزن فقط', 'Weight only'],
        ['اسم المستلم فقط', 'The recipient name only'],
        ['لا شيء', 'Nothing'],
      ],
      0,
      [
        'إعادة حساب البصمة عند التسليم تثبت أن المحتوى لم يتغيّر بين الحيازتين.',
        'Recomputing the hash at handover proves the content is unchanged between custodians.',
      ],
    ),
  ]),
];
