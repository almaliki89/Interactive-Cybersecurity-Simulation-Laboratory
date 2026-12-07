import { buildExam, examQuestion } from './examSchema';

const q = examQuestion;

export const INFRA_PROTO_EXAMS = [
  buildExam('vlan', [
    q(
      'vlan-broadcast',
      'concept',
      ['ما الذي تعنيه VLAN واحدة؟', 'What does a single VLAN define?'],
      [
        ['نطاق بث منطقي مستقل داخل نفس المبدّل', 'An independent logical broadcast domain on the same switch'],
        ['سرعة ربط مختلفة', 'A different link speed'],
        ['قناع شبكة مختلف', 'An alternative netmask'],
        ['مزود خدمة مختلف', 'A different carrier'],
      ],
      0,
      [
        'VLAN تفصل البث منطقياً دون كابل جديد؛ لكن الفصل الأمني يبقى مرتبطاً بمنع التوجيه بينها.',
        'A VLAN splits broadcast logically without new cabling, but the security separation still depends on controlling routing between them.',
      ],
    ),
    q(
      'vlan-inter',
      'analysis',
      ['جهازان في VLANين مختلفين يحتاجان الاتصال. ما اللازم؟', 'Hosts on two VLANs must talk. What is required?'],
      [
        ['موجّه أو واجهة L3 بين الشبكتين مع سياسة', 'A router or layer-three interface between them with a policy'],
        ['لا شيء، الاتصال تلقائي', 'Nothing, it works automatically'],
        ['استخدام نفس عنوان IP', 'Sharing the same IP address'],
        ['تعطيل STP', 'Disabling STP'],
      ],
      0,
      [
        'VLAN مختلفة = شبكتان منفصلتان. الاتصال قرار توجيه صريح، وهذه نقطة فرض السياسة.',
        'Different VLANs are separate networks, so connecting them is an explicit routing decision and the policy point.',
      ],
    ),
    q(
      'vlan-trunk-native',
      'analysis',
      ['ما الخطر في عدم تطابق Native VLAN بين طرفي Trunk؟', 'What is the risk of a native-VLAN mismatch across a trunk?'],
      [
        ['تسرّب إطارات بين شبكتين وثقب فاصل', 'Frame leakage between networks and a hole in the boundary'],
        ['توقف الكهرباء', 'Power failure'],
        ['بطء كابل الألياف', 'Fibre lag'],
        ['تغيّر عناوين MAC', 'MAC addresses changing'],
      ],
      0,
      [
        'الإطارات غير الموسومة تُنسب لشبكة مختلفة عند كل طرف، فيحدث تسريب وسوء تصنيف.',
        'Untagged frames map to different networks at each end, which leaks traffic and misclassifies it.',
      ],
    ),
    q(
      'vlan-isolation',
      'operations',
      ['كيف تعزل شبكة الزوار عن الشبكة الداخلية؟', 'How do you isolate the guest network from the internal one?'],
      [
        ['VLAN منفصلة بلا توجيه ولا مسار إلى الداخل', 'A separate VLAN with no routing into the internal network'],
        ['نفس VLAN بقواعد أسماء', 'The same VLAN with naming rules'],
        ['تغيير قناع الشبكة فقط', 'Changing only the netmask'],
        ['إخفاء عنوان البوابة', 'Hiding the gateway address'],
      ],
      0,
      [
        'العزل الحقيقي هو غياب المسار؛ أي توجيه بين الشبكتين يعيد المخاطرة.',
        'Real isolation is the absence of a path; any routing between them restores the risk.',
      ],
    ),
  ]),

  buildExam('dhcp', [
    q(
      'dhcp-dora',
      'concept',
      ['ما ترتيب رسائل DHCP؟', 'What is the DHCP message order?'],
      [
        ['Discover ثم Offer ثم Request ثم Ack', 'Discover, Offer, Request, Ack'],
        ['Request ثم Offer ثم Discover ثم Ack', 'Request, Offer, Discover, Ack'],
        ['Offer ثم Discover ثم Ack ثم Request', 'Offer, Discover, Ack, Request'],
        ['Syn ثم Ack ثم Request', 'Syn, Ack, Request'],
      ],
      0,
      [
        'العميل يبحث (Discover)، يعرض الخادم (Offer)، يطلب العميل (Request)، يؤكد الخادم (Ack).',
        'The client discovers, the server offers, the client requests, the server acknowledges.',
      ],
    ),
    q(
      'dhcp-snooping',
      'operations',
      ['كيف تمنع خادماً مزيفاً يوزّع عناوين في الشبكة؟', 'How do you stop a rogue DHCP server from handing out addresses?'],
      [
        ['DHCP Snooping يسمح بالرد من منافذ موثوقة فقط', 'DHCP snooping accepts replies only on trusted ports'],
        ['تعطيل DHCP كلياً', 'Disabling DHCP entirely'],
        ['تغيير عنوان الشبكة', 'Changing the network address'],
        ['إطالة مدة الإيجار', 'Longer lease times'],
      ],
      0,
      [
        'الخادم المزيف يعطي بوابة للمهاجم ليعترض الحركة؛ Snooping يحدد مصدر الرد الموثوق.',
        'A rogue server hands out the attacker as gateway; snooping pins where valid replies may come from.',
      ],
    ),
    q(
      'dhcp-lease',
      'concept',
      ['ما الذي يحدده مدة الإيجار (Lease)؟', 'What does the lease time decide?'],
      [
        ['مدة استخدام العميل للعنوان قبل تجديده أو إعادته', 'How long the client may keep the address before renewing'],
        ['نطاق العناوين المتاحة', 'The available address range'],
        ['سرعة الشبكة', 'Network speed'],
        ['قناع إخفاء العنوان', 'Address hiding'],
      ],
      0,
      [
        'إيجار قصير يعيد العناوين أسرع ويناسب شبكات الزوار؛ طويل يقلل الطلبات في الشبكات الثابتة.',
        'A short lease recycles addresses faster for guest networks; a long one cuts requests on stable networks.',
      ],
    ),
    q(
      'dhcp-static-servers',
      'operations',
      ['لماذا تُمنح الخوادم عناوين ثابتة أو حجوزات؟', 'Why do servers get static addresses or reservations?'],
      [
        ['لتظل عناوينها معروفة للقواعد والسجلات', 'So their addresses stay known to rules and logs'],
        ['لأن DHCP لا يدعم الخوادم', 'Because DHCP cannot serve servers'],
        ['لتقليل استهلاك الطاقة', 'To save power'],
        ['لمنع تشفير الحركة', 'To prevent encryption'],
      ],
      0,
      [
        'قواعد الجدار والتوثيق والسجلات تعتمد على عنوان ثابت؛ تغيّره يجعلها تصيب هدفاً خاطئاً.',
        'Firewall rules, documentation and logs rely on a stable address; if it moves they point at the wrong target.',
      ],
    ),
  ]),

  buildExam('nat', [
    q(
      'nat-pat',
      'concept',
      ['كيف يسمح PAT لعشرات الأجهزة بمشاركة عنوان عام واحد؟', 'How does PAT let dozens of hosts share one public address?'],
      [
        ['بتمييز كل اتصال برقم منفذ مصدر مختلف', 'By tagging each connection with a distinct source port'],
        ['بتغيير عنوان MAC', 'By rewriting the MAC address'],
        ['بتقسيم العنوان إلى أجزاء', 'By splitting the address'],
        ['بتشفير الرؤوس', 'By encrypting headers'],
      ],
      0,
      [
        'الجدول يربط (IP داخلي، منفذ) بـ(IP عام، منفذ)؛ لذلك يمكن آلاف الاتصالات خلف عنوان واحد.',
        'The table maps internal IP and port to public IP and port, so thousands of connections share one address.',
      ],
    ),
    q(
      'nat-snat-dnat',
      'concept',
      ['ما الفرق بين SNAT وDNAT؟', 'What is the difference between SNAT and DNAT?'],
      [
        ['SNAT يعدّل المصدر وDNAT يعدّل الهدف', 'SNAT rewrites the source, DNAT rewrites the destination'],
        ['SNAT يشفر وDNAT يفك', 'SNAT encrypts, DNAT decrypts'],
        ['DNAT للصادر فقط', 'DNAT is outbound only'],
        ['لا فرق بينهما', 'There is no difference'],
      ],
      0,
      [
        'SNAT يخفي الداخل عند الخروج، وDNAT يوجّه القادم إلى خادم داخلي (Port Forwarding).',
        'SNAT hides the inside on the way out; DNAT steers inbound traffic to an internal server.',
      ],
    ),
    q(
      'nat-logging',
      'analysis',
      ['ما التحدي الجنائي عند وجود NAT؟', 'What forensic challenge does NAT create?'],
      [
        ['عناوين داخلية كثيرة تظهر بعنوان عام واحد فتحتاج سجلات الترجمة', 'Many internal hosts appear as one public address, so translation logs are essential'],
        ['يمنع السجلات نهائياً', 'It disables logging'],
        ['يجعل العناوين غير قابلة للتغيير', 'It makes addresses immutable'],
        ['يشفّر الحزم', 'It encrypts packets'],
      ],
      0,
      [
        'بدون جدول ترجمة مؤرخ لا يمكن الجزم بأي جهاز أرسل الحركة؛ لهذا تُحفظ سجلات NAT مع السجلات الأخرى.',
        'Without a timestamped translation table you cannot prove which host sent traffic; NAT logs are kept with the rest.',
      ],
    ),
    q(
      'nat-end-to-end',
      'analysis',
      ['لماذا يوصف NAT بأنه يكسر مبدأ الطرف إلى الطرف؟', 'Why is NAT said to break end-to-end connectivity?'],
      [
        ['الأطراف الخارجية لا تستطيع بدء اتصال مباشر بالداخل', 'Outside parties cannot open a direct connection inward'],
        ['لأنه يقلل السرعة فقط', 'Because it only slows traffic'],
        ['لأنه يمنع IPv6', 'Because it blocks IPv6'],
        ['لأنه يغيّر المنافذ فقط', 'Because it only changes ports'],
      ],
      0,
      [
        'لا يوجد مسار ابتدائي نحو عنوان داخلي، فتحتاج الخدمات إلى منفذ مُشرَع أو وسيط — ولهذا ظهرت تقنيات العبور.',
        'There is no initiating path to an internal address, so services need an exposed port or a relay — hence traversal techniques.',
      ],
    ),
  ]),

  buildExam('udp', [
    q(
      'udp-connectionless',
      'concept',
      ['ما الذي يميّز UDP عن TCP؟', 'What distinguishes UDP from TCP?'],
      [
        ['بلا اتصال وبلا تسليم مضمون', 'Connectionless with no delivery guarantee'],
        ['أسرع لأنه يشفّر', 'Faster because it encrypts'],
        ['يضمن الترتيب دائماً', 'It always preserves ordering'],
        ['يستخدم مصافحة ثلاثية', 'It uses a three-way handshake'],
      ],
      0,
      [
        'UDP يرسل فقط؛ الترتيب وإعادة الإرسال مسؤولية التطبيق، وهذا سبب خفته وزمنه المنخفض.',
        'UDP just sends; ordering and retransmission belong to the application, which is why it is light and low-latency.',
      ],
    ),
    q(
      'udp-dns',
      'operations',
      ['لماذا تستخدم استعلامات DNS عادةً UDP 53؟', 'Why do DNS queries usually use UDP 53?'],
      [
        ['استعلام واحد ورد واحد بلا حاجة لمصافحة', 'One query, one reply, no handshake needed'],
        ['لأن UDP يشفر الأسماء', 'Because UDP encrypts names'],
        ['لمنع التخزين المؤقت', 'To prevent caching'],
        ['لأن TCP محظور', 'Because TCP is blocked'],
      ],
      0,
      [
        'السرعة أهم من الضمان لاستعلام صغير؛ وتُستخدم TCP عند الردود الكبيرة أو نقل المنطقة.',
        'Speed matters more than guarantees for a small query; TCP takes over for large answers and zone transfers.',
      ],
    ),
    q(
      'udp-amplification',
      'analysis',
      ['كيف يُستغل UDP في هجمات تضخيم الحركة؟', 'How is UDP abused for amplification attacks?'],
      [
        ['طلبات صغيرة بمصدر مزوّر تُولّد ردوداً أكبر نحو الضحية', 'Small spoofed requests generate larger replies aimed at the victim'],
        ['بتشفير الرؤوس', 'By encrypting headers'],
        ['بإعادة ترتيب الحزم', 'By reordering packets'],
        ['بإبطال التوجيه', 'By cancelling routing'],
      ],
      0,
      [
        'لأن UDP لا يتحقق من المصدر بسهولة، يُزوَّر المصدر فيتجه الرد الكبير إلى الضحية مضاعفاً.',
        'Because UDP does not easily validate the source, a forged source aims the larger reply at the victim.',
      ],
    ),
    q(
      'udp-app-reliability',
      'operations',
      ['تطبيق صوتي يعاني تقطعاً على UDP. ما المعالجة الصحيحة؟', 'A voice app stutters on UDP. What is the right handling?'],
      [
        ['تحسين الأولوية وضبط الحزم المفقودة في التطبيق', 'Prioritise traffic and handle loss inside the application'],
        ['تحويله إلى TCP رغم تأخير إعادة الإرسال', 'Move it to TCP despite retransmission delay'],
        ['زيادة مدة الإيجار', 'Increase the lease time'],
        ['تعطيل الجدار الناري', 'Disable the firewall'],
      ],
      0,
      [
        'الصوت يفضّل خسارة قليلة على تأخير؛ لذلك تُعالج الخسارة داخل التطبيق وتُعطى الحركة أولوية.',
        'Voice prefers a little loss over delay, so loss is handled in the app and the flow gets priority.',
      ],
    ),
  ]),
];
