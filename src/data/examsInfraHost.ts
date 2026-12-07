import { buildExam, examQuestion } from './examSchema';

const q = examQuestion;

export const INFRA_HOST_EXAMS = [
  buildExam('linux', [
    q(
      'linux-setuid-risk',
      'analysis',
      ['برنامج مملوك لـ root وعليه صلاحية setuid. ما أهم خطر؟', 'A root-owned binary carries the setuid bit. What is the main risk?'],
      [
        ['ينفّذ بأذونات root لمن يشغّله فيصبح هدف تصعيد صلاحيات', 'It runs with root rights for any caller, a privilege-escalation target'],
        ['يتوقف عن العمل لكل المستخدمين', 'It stops working for all users'],
        ['يفقد ملكية الملف', 'It loses file ownership'],
        ['يمنع التسجيل في syslog', 'It disables syslog'],
      ],
      0,
      [
        'setuid يعني «نفّذ بهوية المالك»؛ أي ثغرة في البرنامج تتحول إلى وصول كامل للنظام.',
        'setuid means run as the owner; any bug in that binary becomes full system access.',
      ],
    ),
    q(
      'linux-dir-execute',
      'concept',
      ['ماذا تعني صلاحية x على مجلد؟', 'What does the x bit mean on a directory?'],
      [
        ['السماح بعبور المجلد والوصول إلى محتوياته', 'Permission to traverse the directory and reach its entries'],
        ['تنفيذ كل ملف داخل المجلد', 'Execute every file inside it'],
        ['حذف المجلد', 'Delete the directory'],
        ['قراءة أسماء الملفات', 'Read the file names'],
      ],
      0,
      [
        'على المجلدات x تعني العبور، وr تعني قراءة الأسماء. بدون x لا تصل إلى الملف حتى لو عرفت مساره.',
        'On directories x means traverse and r means list names. Without x you cannot reach a file even knowing its path.',
      ],
    ),
    q(
      'linux-umask',
      'operations',
      ['ما نتيجة umask ‎022 لملف جديد عادي؟', 'What does umask 022 produce for a new regular file?'],
      [
        ['‎644', '‎644'],
        ['‎755', '‎755'],
        ['‎600', '‎600'],
        ['‎777', '‎777'],
      ],
      0,
      [
        'الملفات تبدأ من 666 ثم تُطرح منها قناع umask فينتج 644: المالك يكتب والبقية يقرؤون.',
        'Files start at 666 and the umask is subtracted, giving 644: owner writes, others read.',
      ],
    ),
    q(
      'linux-sudo-scope',
      'operations',
      ['سكربت يحتاج تنفيذ أمر واحد بصلاحية root. ما الحل الأنسب؟', 'A script needs to run one command as root. Which approach is best?'],
      [
        ['سطر sudoers يسمح بالأمر المحدد فقط', 'A sudoers entry allowing only that command'],
        ['جعل السكربت setuid', 'Making the script setuid'],
        ['تشغيل كل شيء كـ root دائماً', 'Running everything as root all the time'],
        ['إعطاء المستخدم كلمة سر root', 'Giving the user the root password'],
      ],
      0,
      [
        'تقييد sudo بالأمر المحدد يحفظ أقل صلاحية ويسجّل الاستخدام؛ setuid على سكربت خطر كبير.',
        'Restricting sudo to that command keeps least privilege and leaves an audit trail; setuid on a script is a serious risk.',
      ],
    ),
  ]),

  buildExam('windows', [
    q(
      'win-dacl-sacl',
      'concept',
      ['ما الفرق بين DACL وSACL؟', 'What is the difference between a DACL and a SACL?'],
      [
        ['DACL يقرر من يصل، وSACL يقرر ما يُسجَّل', 'The DACL decides access, the SACL decides what is audited'],
        ['DACL للتشفير وSACL للضغط', 'The DACL encrypts, the SACL compresses'],
        ['كلاهما يمنع الوصول', 'Both block access'],
        ['SACL يحدد المالك فقط', 'The SACL sets the owner only'],
      ],
      0,
      [
        'DACL قائمة تحكم بالوصول، وSACL قائمة تدقيق؛ الخلط بينهما سبب شائع لتقرير «الصالح لا يُسجَّل».',
        'The DACL governs access and the SACL governs auditing; mixing them is why valid logins go unrecorded.',
      ],
    ),
    q(
      'win-token',
      'concept',
      ['ما الذي يحمله رمز الوصول (Access Token) للمستخدم؟', 'What does a user access token carry?'],
      [
        ['معرّفات المجموعات والامتيازات ومستوى التكامل', 'Group SIDs, privileges and the integrity level'],
        ['كلمة المرور المشفرة', 'The encrypted password'],
        ['ملفات تعريف الارتباط', 'Browser cookies'],
        ['سجل التطبيقات', 'The application log'],
      ],
      0,
      [
        'النظام يقرر الصلاحيات من الرمز لا من الاسم؛ لذلك إضافة مستخدم لمجموعة تحتاج تسجيل دخول جديداً ليسري أثرها.',
        'Windows grants rights from the token, not the name; adding a group needs a fresh sign-in to take effect.',
      ],
    ),
    q(
      'win-uac',
      'analysis',
      ['ماذا يفعل UAC عند تسجيل دخول مسؤول؟', 'What does UAC do when an administrator signs in?'],
      [
        ['يمنحه رمزاً مقيداً ويطلب موافقة عند الحاجة للترفيع', 'Gives a filtered token and asks for approval when elevation is needed'],
        ['يعطّل كل الامتيازات نهائياً', 'Permanently removes all privileges'],
        ['يشفّر سجل الأحداث', 'Encrypts the event log'],
        ['يغيّر كلمة المرور', 'Rotates the password'],
      ],
      0,
      [
        'UAC يفصل العمل اليومي عن الترفيع، فيقلّل أثر أي برنامج خبيث يعمل بصلاحية المستخدم.',
        'UAC separates daily work from elevation, limiting what malware running as the user can do.',
      ],
    ),
    q(
      'win-debug-priv',
      'analysis',
      ['لماذا يُعدّ امتياز SeDebugPrivilege حساساً جداً؟', 'Why is SeDebugPrivilege so sensitive?'],
      [
        ['يسمح بفتح عمليات أخرى وحقن كود فيها', 'It allows opening other processes and injecting code'],
        ['يسمح بتغيير خلفية الشاشة', 'It allows changing the wallpaper'],
        ['يقرأ السجلات فقط', 'It only reads logs'],
        ['يزيد سرعة المعالج', 'It speeds up the CPU'],
      ],
      0,
      [
        'الوصول لعملية LSASS أو أي عملية عالية الصلاحية يعني سرقة بيانات اعتماد كاملة.',
        'Access to LSASS or any high-privilege process means full credential theft.',
      ],
    ),
  ]),

  buildExam('networking_map', [
    q(
      'map-broadcast-domain',
      'concept',
      ['ما الذي يفصل نطاقات البث (Broadcast Domains)؟', 'What separates broadcast domains?'],
      [
        ['الموجّه أو شبكة VLAN', 'A router or a VLAN'],
        ['المبدّل العادي', 'A plain switch'],
        ['كرت الشبكة', 'The network card'],
        ['خادم DNS', 'The DNS server'],
      ],
      0,
      [
        'المبدّل يوسّع نطاق البث نفسه، والموجّه أو VLAN يقطعانه إلى نطاقين.',
        'A switch extends the same broadcast domain; a router or VLAN splits it into two.',
      ],
    ),
    q(
      'map-default-gateway',
      'operations',
      ['ما وظيفة البوابة الافتراضية؟', 'What is the default gateway for?'],
      [
        ['مسار الحزم إلى الشبكات خارج الشبكة المحلية', 'The path for packets leaving the local subnet'],
        ['ترجمة الأسماء إلى عناوين', 'Translating names to addresses'],
        ['توزيع عناوين IP', 'Handing out IP addresses'],
        ['فلترة المنافذ', 'Filtering ports'],
      ],
      0,
      [
        'بدون بوابة تصل الأجهزة داخل الشبكة فقط؛ كل عنوان خارجي يحتاج قرار توجيه.',
        'Without a gateway hosts reach only their own subnet; any outside address needs a routing decision.',
      ],
    ),
    q(
      'map-arp-scope',
      'concept',
      ['إلى أي مدى يصل بث ARP؟', 'How far does an ARP broadcast reach?'],
      [
        ['داخل نطاق البث المحلي فقط', 'Only inside the local broadcast domain'],
        ['عبر الإنترنت كله', 'Across the whole internet'],
        ['حتى الموجّه التالي فقط', 'Only to the next router'],
        ['إلى خادم DNS', 'To the DNS server'],
      ],
      0,
      [
        'لهذا يحل الموجّه الحزمة في كل قفزة: كل شبكة لها جدول ARP خاص بها.',
        'That is why routers resolve per hop: every network has its own ARP table.',
      ],
    ),
    q(
      'map-troubleshoot-order',
      'analysis',
      ['الموقع لا يفتح من جهاز، والـ ping إلى 8.8.8.8 ينجح. ما الخطوة التالية المنطقية؟', 'A site will not open but ping 8.8.8.8 works. What is the logical next step?'],
      [
        ['اختبار تحليل الاسم ثم المنفذ 443', 'Test name resolution, then port 443'],
        ['استبدال كرت الشبكة', 'Replace the network card'],
        ['إعادة تثبيت النظام', 'Reinstall the operating system'],
        ['تغيير عنوان البوابة عشوائياً', 'Change the gateway address at random'],
      ],
      0,
      [
        'نجاح ping يعني أن الطبقة الثالثة تعمل؛ فينتقل التشخيص إلى DNS ثم إلى طبقة التطبيق.',
        'A working ping means layer three is fine, so the diagnosis moves to DNS and then the application layer.',
      ],
    ),
  ]),

  buildExam('arp', [
    q(
      'arp-mapping',
      'concept',
      ['ماذا يحوّل بروتوكول ARP؟', 'What does ARP translate?'],
      [
        ['عنوان IP إلى عنوان MAC', 'An IP address into a MAC address'],
        ['اسم النطاق إلى IP', 'A domain name into an IP'],
        ['MAC إلى اسم الجهاز', 'A MAC into a host name'],
        ['منفذ إلى خدمة', 'A port into a service'],
      ],
      0,
      [
        'ARP يعمل داخل الشبكة المحلية ويربط عنوان الشبكة المنطقي بالعنوان الفيزيائي.',
        'ARP works inside the local network and links the logical address to the physical one.',
      ],
    ),
    q(
      'arp-broadcast',
      'operations',
      ['كيف يُرسل طلب ARP الأول عادة؟', 'How is the initial ARP request sent?'],
      [
        ['بث إلى كل الأجهزة في الشبكة المحلية', 'Broadcast to every host on the local network'],
        ['إلى الموجّه فقط', 'Unicast to the router only'],
        ['إلى خادم DHCP', 'To the DHCP server'],
        ['إلى خادم الأسماء', 'To the naming server'],
      ],
      0,
      [
        'السائل لا يعرف MAC بعد فيبث السؤال؛ صاحب العنوان وحده يرد برد أحادي.',
        'The asker does not know the MAC yet, so it broadcasts; only the owner answers in unicast.',
      ],
    ),
    q(
      'arp-spoofing',
      'analysis',
      ['ما الذي يمكّنه تسميم ARP؟', 'What does ARP spoofing enable?'],
      [
        ['هجوم رجل في المنتصف بسرقة الحركة المحلية', 'A man-in-the-middle attack on local traffic'],
        ['تشفير الحركة', 'Encrypting traffic'],
        ['تسريع الشبكة', 'Speeding up the network'],
        ['توزيع عناوين بديلة', 'Handing out alternative addresses'],
      ],
      0,
      [
        'المزوّر يدّعي أنه البوابة فيمرّر الآخرون حركتهم عبره؛ وهذا سبب أسبقية HTTPS والتثبيت.',
        'The spoofer claims to be the gateway so others send traffic through it; that is why HTTPS and pinning matter.',
      ],
    ),
    q(
      'arp-mitigation',
      'operations',
      ['ما الضابط الفعّال ضد تسميم ARP في شبكة مؤسسية؟', 'Which control actually stops ARP spoofing on an enterprise LAN?'],
      [
        ['فحص ARP الديناميكي (DAI) مع DHCP Snooping', 'Dynamic ARP Inspection paired with DHCP snooping'],
        ['إطالة عمر الكاش', 'Longer cache lifetimes'],
        ['تعطيل المبدلات', 'Disabling the switches'],
        ['استخدام ARP الثابت فقط', 'Static ARP everywhere only'],
      ],
      0,
      [
        'DAI يتحقق من تطابق ARP مع ربط DHCP، فيسقط الرد المزوّر؛ والإدخال الثابت يدوي ولا يتوسّع.',
        'DAI checks ARP against the DHCP binding so forged replies are dropped; static entries are manual and do not scale.',
      ],
    ),
  ]),
];
