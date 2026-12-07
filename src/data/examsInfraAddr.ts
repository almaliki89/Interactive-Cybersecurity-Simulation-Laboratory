import { buildExam, examQuestion } from './examSchema';

const q = examQuestion;

export const INFRA_ADDR_EXAMS = [
  buildExam('ipv4', [
    q(
      'ipv4-private-ranges',
      'concept',
      ['أي نطاق من التالي مخصص للعناوين الخاصة (RFC 1918)؟', 'Which range is reserved for private use (RFC 1918)?'],
      [
        ['172.16.0.0 ‏–‏ 172.31.255.255', '172.16.0.0 ‏–‏ 172.31.255.255'],
        ['172.0.0.0 ‏–‏ 172.255.255.255', '172.0.0.0 ‏–‏ 172.255.255.255'],
        ['192.0.2.0 ‏–‏ 192.0.2.255', '192.0.2.0 ‏–‏ 192.0.2.255'],
        ['224.0.0.0 ‏–‏ 239.255.255.255', '224.0.0.0 ‏–‏ 239.255.255.255'],
      ],
      0,
      [
        'النطاقات الخاصة: 10/8 و172.16/12 و192.168/16. النطاق 192.0.2 مخصص للتوثيق و224 للبث المتعدد.',
        'Private ranges are 10/8, 172.16/12 and 192.168/16; 192.0.2 is documentation and 224 is multicast.',
      ],
    ),
    q(
      'ipv4-apipa',
      'analysis',
      ['جهاز حصل على عنوان 169.254.12.30. ماذا يعني ذلك؟', 'A host ends up with 169.254.12.30. What does that mean?'],
      [
        ['لم يحصل على عنوان من DHCP فاستخدم عنواناً ذاتياً', 'It got no DHCP answer and self-assigned a link-local address'],
        ['عنوانه عام ويحتاج جدار حماية', 'It holds a public address needing a firewall'],
        ['تم تسريب عنوان داخلي', 'An internal address leaked'],
        ['الشبكة تستخدم IPv6', 'The network runs IPv6'],
      ],
      0,
      [
        'عنوان APIPA يعني فشل DHCP؛ التشخيص يبدأ بالوصلة والخادم ونطاق التوزيع لا بعنوان الجهاز.',
        'An APIPA address means DHCP failed; diagnose the link, the server and the scope rather than the host address.',
      ],
    ),
    q(
      'ipv4-cidr-blocks',
      'operations',
      ['كم عدد العناوين الكلي في ‎/28؟', 'How many total addresses are in a ‎/28?'],
      [
        ['16', '16'],
        ['14', '14'],
        ['32', '32'],
        ['8', '8'],
      ],
      0,
      [
        '‎/28 يترك 4 بتات للمضيفين: 2 أس 4 = 16 عنواناً، منها 14 صالحاً للاستخدام.',
        '‎/28 leaves 4 host bits: 2 to the 4th is 16 addresses, 14 of them usable.',
      ],
    ),
    q(
      'ipv4-subnet-mask',
      'concept',
      ['ما قناع الشبكة المقابل للبادئة ‎/26؟', 'Which netmask matches a ‎/26 prefix?'],
      [
        ['255.255.255.192', '255.255.255.192'],
        ['255.255.255.128', '255.255.255.128'],
        ['255.255.255.224', '255.255.255.224'],
        ['255.255.255.240', '255.255.255.240'],
      ],
      0,
      [
        '26 بتاً منها 24 كاملة وتساويان 192 في الربع الأخير: 11111111.11111111.11111111.11000000.',
        '26 bits means the last octet holds 11000000, which is 192.',
      ],
    ),
  ]),

  buildExam('subnetting', [
    q(
      'subnet-borrow-bits',
      'operations',
      ['اقترضت 3 بتات من شبكة ‎/24. كم شبكة فرعية تحصل عليها؟', 'You borrow 3 bits from a ‎/24. How many subnets do you get?'],
      [
        ['8 شبكات ببادئة ‎/27', '8 subnets at ‎/27'],
        ['6 شبكات ببادئة ‎/27', '6 subnets at ‎/27'],
        ['3 شبكات ببادئة ‎/26', '3 subnets at ‎/26'],
        ['16 شبكة ببادئة ‎/28', '16 subnets at ‎/28'],
      ],
      0,
      [
        '2 أس 3 = 8 شبكات، والبادئة تصبح 27 بعد إضافة البتات المقترضة.',
        '2 to the 3rd is 8 subnets, and the prefix becomes 27.',
      ],
    ),
    q(
      'subnet-vlsm',
      'analysis',
      ['ما الذي يحققه VLSM؟', 'What does VLSM achieve?'],
      [
        ['أقنعة مختلفة لكل مقطع بحسب حاجته فيوفّر العناوين', 'Different masks per segment so addresses are not wasted'],
        ['يزيد سرعة التبديل', 'Higher switching speed'],
        ['يمنع البث نهائياً', 'Eliminating broadcasts entirely'],
        ['يلغي الحاجة للتوجيه', 'Removing the need for routing'],
      ],
      0,
      [
        'مقطع بوصلتين لا يحتاج ‎/24؛ VLSM يعطيه ‎/30 ويترك الباقي لمقاطع أكبر.',
        'A two-host link does not need a ‎/24; VLSM gives it a ‎/30 and frees the rest for bigger segments.',
      ],
    ),
    q(
      'subnet-host-formula',
      'concept',
      ['ما صيغة عدد الأجهزة الصالحة عند وجود h بتاً للمضيف؟', 'With h host bits, what is the usable host count?'],
      [
        ['2 أس h ناقص 2', '2 to the h minus 2'],
        ['2 أس h', '2 to the h'],
        ['2 أس h زائد 2', '2 to the h plus 2'],
        ['h ضرب 2', 'h times 2'],
      ],
      0,
      [
        'يُطرح عنوان الشبكة وعنوان البث من الإجمالي؛ وهذا سبب أن ‎/30 تعطي جهازين.',
        'The network and broadcast addresses are subtracted, which is why a ‎/30 gives two hosts.',
      ],
    ),
    q(
      'subnet-overlap',
      'analysis',
      ['ما أثر تداخل شبكتين فرعيتين على الموجّه؟', 'What does overlapping subnets do to a router?'],
      [
        ['غموض في اختيار المسار وتعطّل جزئي', 'Ambiguous path selection and partial outages'],
        ['لا أثر إطلاقاً', 'No effect at all'],
        ['يزيد سرعة التوجيه', 'Faster routing'],
        ['يحوّل الشبكة إلى IPv6', 'Converts the network to IPv6'],
      ],
      0,
      [
        'التداخل يجعل عنواناً واحداً ينتمي لمسارات متعارضة، فتضيع الحزم أو تذهب للجهة الخطأ.',
        'Overlap makes one address match conflicting routes, so packets are dropped or misrouted.',
      ],
    ),
  ]),

  buildExam('routing', [
    q(
      'route-longest-prefix',
      'concept',
      ['بين مسارين مطابقين، كيف يختار الموجّه؟', 'Between two matching routes, how does a router choose?'],
      [
        ['الأطول بادئةً', 'The longest prefix'],
        ['الأقدم إنشاءً', 'The oldest one'],
        ['الأقصر بادئةً', 'The shortest prefix'],
        ['الأبجدي رقماً', 'The lowest number'],
      ],
      0,
      [
        'أطول بادئة = أدق وصف. هذا ما يجعل ‎/32 لجهاز واحد تتقدم على ‎/8.',
        'Longest prefix is the most specific description, which is why a ‎/32 for one host beats a ‎/8.',
      ],
    ),
    q(
      'route-default',
      'concept',
      ['ماذا يعني المسار 0.0.0.0/0؟', 'What does the route 0.0.0.0/0 mean?'],
      [
        ['المسار الافتراضي لكل ما لا يطابق غيره', 'The default route for anything else'],
        ['شبكة محلية واحدة', 'A single local subnet'],
        ['مسار محظور', 'A blocked route'],
        ['مسار بث متعدد', 'A multicast route'],
      ],
      0,
      [
        'البادئة الصفرية تطابق كل العناوين، فتُستخدم كخيار أخير بعد فشل المسارات الأدق.',
        'The zero prefix matches everything, so it acts as the last resort after more specific routes.',
      ],
    ),
    q(
      'route-metric',
      'operations',
      ['في معظم بروتوكولات التوجيه، ماذا تعني قيمة metric أقل؟', 'In most routing protocols, what does a lower metric mean?'],
      [
        ['مسار أفضل ومفضّل', 'A better, preferred path'],
        ['قاعدة أقدم', 'An older rule'],
        ['خطر أكبر', 'More risk'],
        ['عرض نطاق أوسع', 'More bandwidth'],
      ],
      0,
      [
        'المقياس يقيس التكلفة؛ الأقل أقصر أو أسرع حسب البروتوكول، لكنه المفضّل دائماً.',
        'The metric measures cost; lower is shorter or faster depending on the protocol, but it always wins.',
      ],
    ),
    q(
      'route-no-match',
      'analysis',
      ['حزمة لا تطابق أي مسار ولا يوجد مسار افتراضي. ما الذي يحدث؟', 'A packet matches no route and there is no default. What happens?'],
      [
        ['تُسقط الحزمة ويُبلَّغ المرسل بخطأ', 'It is dropped and the sender is told'],
        ['تُبث للجميع', 'It is broadcast to everyone'],
        ['تُخزَّن حتى يتوفر مسار', 'It is queued until a route appears'],
        ['تتحول إلى UDP', 'It turns into UDP'],
      ],
      0,
      [
        'الإسقاط هو السلوك الصحيح؛ إرسال رسالة ICMP unreachable يجعل التشخيص ممكناً بدل الصمت.',
        'Dropping is correct; an ICMP unreachable lets the sender diagnose instead of hitting silence.',
      ],
    ),
  ]),

  buildExam('switching', [
    q(
      'switch-mac-learning',
      'concept',
      ['كيف يبني المبدّل جدول CAM؟', 'How does a switch build its CAM table?'],
      [
        ['من عنوان المصدر في كل إطار يصل', 'From the source address of every arriving frame'],
        ['من عنوان الهدف', 'From the destination address'],
        ['من خادم DHCP', 'From the DHCP server'],
        ['يدوياً فقط', 'Manually only'],
      ],
      0,
      [
        'كل إطار يُعلّم المبدّل أن المصدر موجود على هذا المنفذ، فيتعلّم باستمرار دون إعداد.',
        'Every frame teaches the switch that the source sits on this port, so it learns continuously without configuration.',
      ],
    ),
    q(
      'switch-unknown-unicast',
      'operations',
      ['وصل إطار لعنوان هدف غير موجود في الجدول. ما رد المبدّل؟', 'A frame arrives for a destination absent from the table. What does the switch do?'],
      [
        ['يبثّه على كل المنافذ ما عدا منفذ المصدر', 'Floods it out every port except the source'],
        ['يسقطه', 'Drops it'],
        ['يبثّه للإنترنت', 'Broadcasts it to the internet'],
        ['يحوّله إلى IP', 'Converts it to IP'],
      ],
      0,
      [
        'البث المجهول (Unknown Unicast Flooding) هو الحل المؤقت حتى يتعلم العنوان؛ وكثرة حدوثه دليل على تضخم نطاق الطبقة الثانية.',
        'Unknown-unicast flooding is the temporary fallback until the address is learned; frequent floods point at an oversized layer-two domain.',
      ],
    ),
    q(
      'switch-stp',
      'analysis',
      ['ما وظيفة بروتوكول الشجرة الممتدة STP؟', 'What does Spanning Tree (STP) do?'],
      [
        ['يمنع حلقات الطبقة الثانية بإيقاف مسار زائد', 'Prevents layer-two loops by blocking a redundant path'],
        ['يشفّر الإطارات', 'Encrypts frames'],
        ['يوزّع عناوين IP', 'Hands out IP addresses'],
        ['يترجم VLAN', 'Translates VLANs'],
      ],
      0,
      [
        'حلقة في الطبقة الثانية تجعل الإطارات تدور وتنفجر الحركة؛ STP يقطع الحلقة منطقياً.',
        'A layer-two loop makes frames circle and the traffic explode; STP breaks the loop logically.',
      ],
    ),
    q(
      'switch-trunk',
      'operations',
      ['كيف يحمل عدة شبكات VLAN بين مبدّلين؟', 'How are several VLANs carried between two switches?'],
      [
        ['رابط Trunk بوسم 802.1Q', 'A trunk link with 802.1Q tagging'],
        ['كابل لكل جهاز', 'One cable per host'],
        ['نسخ الجدول يدوياً', 'Copying the table by hand'],
        ['تغيير البوابة الافتراضية', 'Changing the default gateway'],
      ],
      0,
      [
        'وسم 802.1Q يضع معرّف VLAN في الإطار، فتعرف الطرفان إلى أي شبكة ينتمي.',
        'The 802.1Q tag carries the VLAN id in the frame so both ends know which network it belongs to.',
      ],
    ),
  ]),
];
