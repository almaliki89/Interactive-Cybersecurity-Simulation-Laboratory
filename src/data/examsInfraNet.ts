import { buildExam, examQuestion } from './examSchema';

const q = examQuestion;

export const INFRA_NET_EXAMS = [
  buildExam('subnet_routing', [
    q(
      'subnet-hosts-26',
      'operations',
      ['كم عدد العناوين الصالحة للأجهزة في شبكة ‎/26؟', 'How many usable host addresses does a ‎/26 network have?'],
      [
        ['62', '62'],
        ['64', '64'],
        ['30', '30'],
        ['126', '126'],
      ],
      0,
      [
        '‎/26 يعني 64 عنواناً، منها عنوان الشبكة والبث، فيبقى 62 صالحاً للاستخدام.',
        '‎/26 holds 64 addresses; removing the network and broadcast addresses leaves 62 usable.',
      ],
    ),
    q(
      'subnet-broadcast',
      'operations',
      ['ما عنوان البث لشبكة 192.168.10.0 ‎/26؟', 'What is the broadcast address of 192.168.10.0 ‎/26?'],
      [
        ['192.168.10.63', '192.168.10.63'],
        ['192.168.10.64', '192.168.10.64'],
        ['192.168.10.127', '192.168.10.127'],
        ['192.168.10.255', '192.168.10.255'],
      ],
      0,
      [
        'الشبكة تبدأ من .0 وتنتهي عند .63؛ آخر عنوان هو عنوان البث.',
        'The block starts at .0 and ends at .63; the last address is the broadcast.',
      ],
    ),
    q(
      'subnet-longest-prefix',
      'analysis',
      ['لدى الموجّه المسارات 10.0.0.0/8 و10.1.0.0/16 و10.1.2.0/24. أيها يستخدم لحزمة إلى 10.1.2.50؟', 'A router holds 10.0.0.0/8, 10.1.0.0/16 and 10.1.2.0/24. Which carries a packet to 10.1.2.50?'],
      [
        ['10.1.2.0/24 لأنها الأطول تطابقاً', '10.1.2.0/24, the longest match'],
        ['10.0.0.0/8 لأنها الأقدم', '10.0.0.0/8 because it is older'],
        ['10.1.0.0/16 لأنها الأوسط', '10.1.0.0/16 because it is in the middle'],
        ['الثلاثة معاً بالتناوب', 'All three in rotation'],
      ],
      0,
      [
        'قاعدة أطول بادئة مطابقة تحكم: الأكثر تحديداً يفوز دائماً عند تعدد المطابقات.',
        'Longest-prefix match decides: the most specific route always wins when several match.',
      ],
    ),
    q(
      'subnet-arp-scope',
      'concept',
      ['مضيف يريد مراسلة عنوان في نفس الشبكة الفرعية. ما أول ما يفعله؟', 'A host must reach an address inside its own subnet. What does it do first?'],
      [
        ['يرسل ARP لمعرفة عنوان MAC', 'Sends ARP to learn the MAC address'],
        ['يرسل الحزمة إلى البوابة الافتراضية', 'Forwards to the default gateway'],
        ['يسأل خادم DNS عن MAC', 'Asks a DNS server for the MAC'],
        ['ينتظر جدول توجيه من الخادم', 'Waits for a routing table from a server'],
      ],
      0,
      [
        'الاتصال داخل الشبكة نفسها لا يمر بالبوابة؛ يحتاج MAC الهدف مباشرة عبر ARP.',
        'Same-subnet traffic does not cross the gateway; it needs the target MAC, found by ARP.',
      ],
    ),
  ]),

  buildExam('tcp', [
    q(
      'tcp-handshake-order',
      'concept',
      ['ما ترتيب رسائل المصافحة الثلاثية؟', 'What is the order of the three-way handshake?'],
      [
        ['SYN ثم SYN-ACK ثم ACK', 'SYN, then SYN-ACK, then ACK'],
        ['ACK ثم SYN ثم SYN-ACK', 'ACK, then SYN, then SYN-ACK'],
        ['SYN ثم ACK ثم FIN', 'SYN, then ACK, then FIN'],
        ['PSH ثم SYN ثم RST', 'PSH, then SYN, then RST'],
      ],
      0,
      [
        'العميل يبدأ بـ SYN، يستجيب الخادم بـ SYN-ACK، ويكمل العميل بـ ACK.',
        'The client opens with SYN, the server replies SYN-ACK, the client finishes with ACK.',
      ],
    ),
    q(
      'tcp-why-three-way',
      'analysis',
      ['ما القيمة الأمنية والعملية التي تحققها المصافحة الثلاثية؟', 'What practical guarantee does the three-way handshake establish?'],
      [
        ['تزامن أرقام التسلسل بين الطرفين وإثبات وصول كل اتجاه', 'Both sides synchronise sequence numbers and prove each direction works'],
        ['تشفير البيانات', 'Encrypting the data'],
        ['تحديد هوية المستخدم', 'Authenticating the user'],
        ['ضغط الحزم', 'Compressing packets'],
      ],
      0,
      [
        'المصافحة تتفق على أرقام التسلسل وتؤكد أن المسار يعمل في الاتجاهين؛ لا تشفّر ولا تعرّف هوية.',
        'It agrees sequence numbers and confirms both directions work; it neither encrypts nor identifies anyone.',
      ],
    ),
    q(
      'tcp-rst',
      'operations',
      ['خادم أغلق منفذاً فجأة، ما الرسالة التي تُعلم العميل بذلك فوراً؟', 'A server suddenly closes a port. Which message tells the client at once?'],
      [
        ['RST', 'RST'],
        ['FIN', 'FIN'],
        ['SYN', 'SYN'],
        ['ACK', 'ACK'],
      ],
      0,
      [
        'RST يقطع الاتصال فوراً بلا إنهاء مهذّب؛ FIN بداية إغلاق طبيعي.',
        'RST aborts the connection immediately without a graceful close; FIN begins a normal shutdown.',
      ],
    ),
    q(
      'tcp-connection-tuple',
      'concept',
      ['ما الذي يميّز اتصال TCP عن غيره على الخادم؟', 'What uniquely identifies one TCP connection on a server?'],
      [
        ['الرباعية: عنوان المصدر ومنفذه، وعنوان الهدف ومنفذه', 'The four-tuple: source IP and port, destination IP and port'],
        ['عنوان IP للعميل فقط', 'The client IP alone'],
        ['رقم المنفذ فقط', 'The port number alone'],
        ['عنوان MAC', 'The MAC address'],
      ],
      0,
      [
        'الرباعية هي مفتاح جدول الاتصالات؛ لهذا يمكن لآلاف العملاء استخدام المنفذ 443 في الوقت نفسه.',
        'The four-tuple is the connection-table key; that is how thousands of clients share port 443 at once.',
      ],
    ),
  ]),

  buildExam('dns', [
    q(
      'dns-recursive-iterative',
      'concept',
      ['ما الفرق بين الاستعلام التكراري والاستعلام المتسلسل في DNS؟', 'What separates a recursive DNS query from an iterative one?'],
      [
        ['التكراري يعيد الجواب النهائي، والمتسلسل يعيد إحالة لمخدم آخر', 'Recursive returns the final answer; iterative returns a referral'],
        ['التكراري يستخدم TCP فقط', 'Recursive uses TCP only'],
        ['المتسلسل لا يحتاج جذراً', 'Iterative needs no root servers'],
        ['لا فرق، الاسميان لمصدر واحد', 'No difference, the names are interchangeable'],
      ],
      0,
      [
        'المُحلِّل التكراري يتحمّل عبء التتبع ويعيد الجواب؛ المتسلسل يقول «اسأل هذا الخادم».',
        'A recursive resolver does the chasing and returns the answer; an iterative reply just points to the next server.',
      ],
    ),
    q(
      'dnssec-scope',
      'analysis',
      ['ماذا يضمن DNSSEC فعلاً؟', 'What does DNSSEC actually guarantee?'],
      [
        ['صحة السجلات وسلامتها، لا سرّيتها', 'Record authenticity and integrity, not confidentiality'],
        ['تشفير الاستعلامات', 'Encrypting queries'],
        ['إخفاء أسماء النطاقات', 'Hiding domain names'],
        ['منع هجمات حجب الخدمة', 'Preventing denial-of-service'],
      ],
      0,
      [
        'DNSSEC يوقّع السجلات فتكشف التلاعب، لكنه لا يخفي الاستعلام؛ التشفير مهمة DoH/DoT.',
        'DNSSEC signs records so tampering shows, but it hides nothing; encryption is DoH/DoT work.',
      ],
    ),
    q(
      'dns-ttl',
      'operations',
      ['ما وظيفة TTL في سجل DNS؟', 'What does the TTL on a DNS record control?'],
      [
        ['مدة بقاء السجل في الذاكرة المؤقتة', 'How long the record may be cached'],
        ['عدد الاستعلامات المسموحة', 'How many queries are allowed'],
        ['قوة التوقيع', 'The signature strength'],
        ['أولوية الخادم', 'Server priority'],
      ],
      0,
      [
        'TTL طويل يعني كاشاً ثابتاً وتغييراً بطيئاً؛ قصير يعني حداثة أكبر وحملاً أكبر على الخوادم.',
        'Long TTL means stable caching and slow changes; short means fresher answers and more server load.',
      ],
    ),
    q(
      'dns-cache-poisoning',
      'analysis',
      ['ما جوهر هجوم تسميم ذاكرة DNS؟', 'What is the essence of DNS cache poisoning?'],
      [
        ['إدخال سجل مزوّر في ذاكرة مُحلِّل ليُقدَّم للمستخدمين', 'Planting a forged record in a resolver cache served to users'],
        ['إغراق الخادم بالاستعلامات', 'Flooding the server with queries'],
        ['سرقة ملف المنطقة عبر TCP', 'Stealing a zone file over TCP'],
        ['تعطيل خدمة الجذر', 'Disabling the root service'],
      ],
      0,
      [
        'المهاجم يزرع جواباً كاذباً فيُقدَّم لاحقاً كحقيقة لكل من يسأل، مع أن السجل الأصلي سليم.',
        'The attacker plants a false answer that is later served as fact to everyone asking, while the real record is fine.',
      ],
    ),
  ]),

  buildExam('firewall', [
    q(
      'fw-default-deny',
      'operations',
      ['ما السياسة الافتراضية الصحيحة لجدار حماية يحمي خدمة داخلية؟', 'Which default policy is correct for a firewall guarding an internal service?'],
      [
        ['منع الكل ثم السماح لما يحتاجه العمل', 'Deny all, then allow what the business needs'],
        ['سماح الكل ثم منع المعروف فقط', 'Allow all, then block only what is known bad'],
        ['منع المنافذ الشائعة فقط', 'Deny only the common ports'],
        ['تعطيل القواعد وقت العمل', 'Disable rules during working hours'],
      ],
      0,
      [
        'المنع الافتراضي يجعل كل منفذ مسؤولية مبرَّرة؛ السماح الافتراضي يترك ثغرات لم تُكتشف بعد.',
        'Default deny makes every open port a justified decision; default allow leaves undiscovered holes.',
      ],
    ),
    q(
      'fw-stateful',
      'concept',
      ['ما ميزة جدار الحماية الذي يتتبع الحالة (Stateful)؟', 'What does a stateful firewall add?'],
      [
        ['يسمح تلقائياً بحزم الرد على اتصال بدأ من الداخل', 'It automatically permits replies to connections started from inside'],
        ['يشفّر الحزم', 'It encrypts packets'],
        ['يحدد هوية المستخدم', 'It authenticates users'],
        ['يترجم العناوين', 'It translates addresses'],
      ],
      0,
      [
        'جدول الحالة يعرف أن الرد شرعي، فلا حاجة لقاعدة عودة يدوية لكل اتصال.',
        'The state table knows the reply is legitimate, so no manual return rule is needed per connection.',
      ],
    ),
    q(
      'fw-rule-order',
      'analysis',
      ['قاعدتان: الأولى تمنع 10.0.0.5 والأخرى تسمح الشبكة 10.0.0.0/24. ماذا يحدث لـ 10.0.0.5؟', 'Two rules: the first blocks 10.0.0.5, the second allows 10.0.0.0/24. What happens to 10.0.0.5?'],
      [
        ['يُمنع لأن أول مطابقة تفوز', 'It is blocked because the first match wins'],
        ['يُسمح لأن قاعدة الشبكة أعمق', 'It is allowed because the network rule is broader'],
        ['يُمنع نصف الحزم', 'Half its packets are blocked'],
        ['يعتمد على نظام التشغيل', 'It depends on the operating system'],
      ],
      0,
      [
        'معظم الجدران تنفّذ أول مطابقة؛ لذلك تُرتَّب الاستثناءات قبل القواعد العامة.',
        'Most firewalls act on the first match, so exceptions go before broad rules.',
      ],
    ),
    q(
      'fw-any-any',
      'analysis',
      ['لماذا تُعدّ القاعدة «السماح من أي إلى أي» خطراً في الإنتاج؟', 'Why is an allow-any-to-any rule dangerous in production?'],
      [
        ['تلغي أثر بقية القواعد وتفتح مسار الحركة الجانبية', 'It cancels the other rules and opens lateral movement'],
        ['تُبطئ الشبكة فقط', 'It only slows the network'],
        ['تستهلك ذاكرة الجدار', 'It consumes firewall memory'],
        ['تمنع السجلات', 'It disables logging'],
      ],
      0,
      [
        'قاعدة مفتوحة تُبطل التقييد المخطط وتتناقض مع نموذج الثقة الصغرى.',
        'An open rule defeats the intended restriction and contradicts least-trust design.',
      ],
    ),
  ]),
];
