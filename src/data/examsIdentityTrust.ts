import { buildExam, examQuestion } from './examSchema';

const q = examQuestion;

export const IDENTITY_TRUST_EXAMS = [
  buildExam('active_directory', [
    q(
      'ad-kerberos-flow',
      'concept',
      ['ما ترتيب الحصول على تذكرة خدمة في Kerberos؟', 'What is the order for obtaining a Kerberos service ticket?'],
      [
        ['TGT من KDC ثم ST من TGS', 'TGT from the KDC, then ST from the TGS'],
        ['ST ثم TGT', 'ST, then TGT'],
        ['NTLM ثم TGT', 'NTLM, then TGT'],
        ['شهادة TLS ثم ST', 'A TLS certificate, then ST'],
      ],
      0,
      [
        'المصادقة الأولية تعطي TGT، ثم يُقدَّم TGT لطلب تذكرة الخدمة المحددة.',
        'Initial authentication yields a TGT, which is then presented to request a specific service ticket.',
      ],
    ),
    q(
      'ad-golden-ticket',
      'analysis',
      ['ما جوهر هجوم التذكرة الذهبية؟', 'What is the essence of a golden-ticket attack?'],
      [
        ['تزوير TGT بتجزئة حساب krbtgt', 'Forging a TGT with the krbtgt hash'],
        ['سرقة كلمة مرور مستخدم عادي', 'Stealing a normal user password'],
        ['تعطيل DNS', 'Disabling DNS'],
        ['إعادة تشغيل وحدة التحكم', 'Rebooting the domain controller'],
      ],
      0,
      [
        'من يملك تجزئة krbtgt يصنع تذاكر صالحة لأي هوية بأي صلاحية؛ لهذا يُغيَّر مرتين بعد الاختراق.',
        'Whoever holds the krbtgt hash mints valid tickets for any identity at any privilege, so it is rotated twice after a breach.',
      ],
    ),
    q(
      'ad-ntlm-vs-kerberos',
      'analysis',
      ['ما الفرق الجوهري بين NTLM وKerberos؟', 'What is the core difference between NTLM and Kerberos?'],
      [
        ['Kerberos يعتمد تذاكر موقوتة وNTLM تحدٍّ واستجابة بلا تذاكر', 'Kerberos uses time-bound tickets; NTLM is challenge-response without tickets'],
        ['NTLM أحدث وأقوى', 'NTLM is newer and stronger'],
        ['Kerberos لا يحتاج خادماً', 'Kerberos needs no server'],
        ['كلاهما يشفر البيانات', 'Both encrypt the data'],
      ],
      0,
      [
        'التذاكر تجعل المصادقة قابلة للتتبع ومرتبطة بالوقت، بينما NTLM يعتمد سرّ التجزئة في كل محاولة.',
        'Tickets make authentication traceable and time-bound, while NTLM leans on the hash secret on every attempt.',
      ],
    ),
    q(
      'ad-tiering',
      'operations',
      ['كيف تُقلّل خطر سرقة حساب مدير النطاق؟', 'How do you reduce the risk of domain-admin theft?'],
      [
        ['حسابات منفصلة للعمل اليومي مع محطات إدارة معزولة', 'Separate daily accounts with isolated admin workstations'],
        ['استخدام حساب مدير واحد للفريق', 'One shared admin account for the team'],
        ['تسجيل الدخول من أي جهاز', 'Signing in from any device'],
        ['تعطيل التدقيق', 'Disabling auditing'],
      ],
      0,
      [
        'نموذج الطبقات يمنع وصول بيانات اعتماد عليا إلى أجهزة ملوثة؛ مشاركة الحساب تُفقد التتبع.',
        'Tiering keeps high credentials off contaminated machines; sharing an account destroys attribution.',
      ],
    ),
  ]),

  buildExam('crypto', [
    q(
      'crypto-avalanche',
      'concept',
      ['ما أثر تغيير بت واحد في المُدخل على تجزئة آمنة؟', 'What does a one-bit input change do to a secure hash?'],
      [
        ['يتغير نحو نصف البتات الناتجة', 'About half the output bits change'],
        ['يتغير بت واحد فقط', 'A single output bit changes'],
        ['لا يتغير الناتج', 'The output is unchanged'],
        ['يتضاعف حجم الناتج', 'The output doubles'],
      ],
      0,
      [
        'أثر الانهيار (Avalanche) يجعل الناتج لا يشبه الأصل، فيمنع التنبؤ والتقريب.',
        'The avalanche effect makes the digest unrelated to the input, blocking prediction and approximation.',
      ],
    ),
    q(
      'crypto-hash-oneway',
      'concept',
      ['لماذا لا تصلح التجزئة لتشفير البيانات القابلة للاستعادة؟', 'Why cannot a hash be used to encrypt recoverable data?'],
      [
        ['لأنها أحادية الاتجاه ولا يمكن عكسها', 'It is one-way and cannot be reversed'],
        ['لأنها بطيئة جداً', 'It is far too slow'],
        ['لأنها تحتاج مفتاحاً عاماً', 'It needs a public key'],
        ['لأنها تنتج نصاً أطول دائماً', 'It always produces longer text'],
      ],
      0,
      [
        'التجزئة تُثبت التطابق ولا تُرجع الأصل؛ للتشفير القابل للعكس يُستخدم مفتاح.',
        'A hash proves a match but never returns the original; reversible encryption needs a key.',
      ],
    ),
    q(
      'crypto-salt',
      'operations',
      ['ما دور الملح (Salt) في تخزين كلمات المرور؟', 'What is the role of a salt in password storage?'],
      [
        ['يجعل كل تجزئة فريدة فيُبطل الجداول الجاهزة', 'Making every digest unique so precomputed tables fail'],
        ['يزيد طول كلمة المرور', 'Lengthening the password'],
        ['يشفّر كلمة المرور', 'Encrypting the password'],
        ['يسرّع الحساب', 'Speeding up hashing'],
      ],
      0,
      [
        'الملح يمنع مقارنة التجزئات جماعياً؛ ويُضاف إلى التكلفة (bcrypt/argon2) لإبطاء التخمين.',
        'A salt stops bulk comparison across digests; a cost factor (bcrypt or argon2) then slows guessing.',
      ],
    ),
    q(
      'crypto-hmac',
      'analysis',
      ['ماذا تضيف HMAC على التجزئة العادية؟', 'What does HMAC add over a plain hash?'],
      [
        ['إثبات أن الرسالة من حامل المفتاح ولم تُعدَّل', 'Proof the message came from the key holder and is unaltered'],
        ['سرّية المحتوى', 'Content confidentiality'],
        ['ضغط الرسالة', 'Message compression'],
        ['توزيع المفاتيح', 'Key distribution'],
      ],
      0,
      [
        'HMAC يربط السلامة بمفتاح، فيكشف التعديل ويمنع الانتحال بخلاف التجزئة المفتوحة.',
        'HMAC binds integrity to a key, so it detects tampering and blocks forgery, unlike an open hash.',
      ],
    ),
  ]),

  buildExam('tls', [
    q(
      'tls-forward-secrecy',
      'concept',
      ['ما الذي يمنح السرّية الأمامية في TLS 1.3؟', 'What provides forward secrecy in TLS 1.3?'],
      [
        ['تبادل مفاتيح مؤقت (ECDHE) لكل جلسة', 'An ephemeral key exchange (ECDHE) per session'],
        ['شهادة RSA طويلة العمر', 'A long-lived RSA certificate'],
        ['ضغط الرؤوس', 'Header compression'],
        ['ملفات تعريف الارتباط', 'Cookies'],
      ],
      0,
      [
        'المفتاح المؤقت يُهمل بعد الجلسة، فسرقة المفتاح الخاص لاحقاً لا تفكّ التسجيلات القديمة.',
        'The ephemeral key is discarded after the session, so later theft of the private key cannot open old captures.',
      ],
    ),
    q(
      'tls-cert-validation',
      'operations',
      ['ما الذي يجب التحقق منه في شهادة الخادم؟', 'What must be validated in a server certificate?'],
      [
        ['سلسلة الثقة وتاريخ الصلاحية ومطابقة الاسم', 'The trust chain, validity dates and name match'],
        ['حجم الملف فقط', 'Only the file size'],
        ['لغة الشهادة', 'The certificate language'],
        ['سرعة الاتصال', 'The link speed'],
      ],
      0,
      [
        'غياب أي شرط يفتح الباب لانتحال الخادم؛ التطبيقات تُهمل التحقق فيظهر الخطأ.',
        'Missing any check opens the door to impersonation; apps that skip validation show up as errors.',
      ],
    ),
    q(
      'tls-pinning',
      'analysis',
      ['ماذا يحمي التثبيت (Pinning)؟', 'What does certificate pinning protect against?'],
      [
        ['اعتراض حركة عبر شهادة صادرة من جهة موثوقة مخترقة', 'Interception with a certificate from a compromised authority'],
        ['هجمات حجب الخدمة', 'Denial-of-service'],
        ['تسريب قواعد البيانات', 'Database leaks'],
        ['أخطاء التكوين', 'Configuration mistakes'],
      ],
      0,
      [
        'التثبيت يحدد الشهادة أو مفتاحها المتوقع، فيكشف وسيطاً يملك شهادة صحيحة الشكل.',
        'Pinning fixes the expected certificate or key, exposing an intermediary holding a formally valid certificate.',
      ],
    ),
    q(
      'tls-scope',
      'concept',
      ['ماذا يحمي TLS فعلاً؟', 'What does TLS actually protect?'],
      [
        ['البيانات أثناء النقل بين طرفين', 'Data in transit between two parties'],
        ['البيانات المخزّنة على القرص', 'Data stored on disk'],
        ['صلاحيات المستخدمين', 'User permissions'],
        ['نسخ البيانات الاحتياطية', 'Backups'],
      ],
      0,
      [
        'TLS يحمي القناة لا الأطراف؛ البيانات تُفك عند الطرف وتبقى مسؤوليته.',
        'TLS protects the channel, not the endpoints; data is decrypted at the endpoint and stays its responsibility.',
      ],
    ),
  ]),

  buildExam('zero_trust', [
    q(
      'zt-principle',
      'concept',
      ['ما المبدأ الأساسي في الثقة الصفرية؟', 'What is the core zero-trust principle?'],
      [
        ['لا ثقة ضمنية، تحقّق من كل طلب', 'No implicit trust, verify every request'],
        ['منع كل الاتصالات', 'Blocking all traffic'],
        ['الثقة بالشبكة الداخلية', 'Trusting the internal network'],
        ['الاعتماد على جدار واحد', 'Relying on one firewall'],
      ],
      0,
      [
        'الثقة تُبنى لكل طلب من هوية وجهاز وسياق، لا من موقع الشبكة.',
        'Trust is built per request from identity, device and context, not from network location.',
      ],
    ),
    q(
      'zt-microsegmentation',
      'operations',
      ['ما الذي تحققه التقسيم الدقيق (Microsegmentation)؟', 'What does microsegmentation achieve?'],
      [
        ['تقييد الحركة الجانبية بين الخوادم', 'Restricting lateral movement between servers'],
        ['زيادة سرعة النسخ', 'Faster backups'],
        ['تشفير الأقراص', 'Disk encryption'],
        ['توزيع عناوين IP', 'IP distribution'],
      ],
      0,
      [
        'السياسة تُطبَّق بين كل عبء عمل والآخر، فلا تكفي نقطة مخترقة للوصول إلى بقية البيئة.',
        'Policy applies between individual workloads, so one compromised point is not a path to the rest.',
      ],
    ),
    q(
      'zt-vpn',
      'analysis',
      ['هل يكفي VPN وحده لتحقيق الثقة الصفرية؟', 'Is a VPN alone enough for zero trust?'],
      [
        ['لا، لأنه يمنح ثقة واسعة بعد الاتصال', 'No, it grants broad trust once connected'],
        ['نعم تماماً', 'Yes, completely'],
        ['نعم إن كان مشفراً', 'Yes if it is encrypted'],
        ['لا لأن VPN يفك التشفير', 'No because a VPN decrypts traffic'],
      ],
      0,
      [
        'VPN يثبت الوصول للشبكة لا لكل تطبيق؛ الثقة الصفرية تطالب بتحقق لكل خدمة على حدة.',
        'A VPN proves network access rather than per-application rights; zero trust verifies each service separately.',
      ],
    ),
    q(
      'zt-signals',
      'analysis',
      ['أي إشارة تناسب قرار وصول في نموذج الثقة الصفرية؟', 'Which signal fits an access decision in zero trust?'],
      [
        ['هوية مستخدم مع جهاز ممتثل وسياق الطلب', 'User identity with a compliant device and request context'],
        ['رقم المنفذ فقط', 'The port number only'],
        ['اسم الشبكة', 'The network name'],
        ['عنوان MAC', 'The MAC address'],
      ],
      0,
      [
        'القرار يجمع الهوية والجهاز والحساسية والسلوك؛ كل إشارة وحدها قابلة للانتحال.',
        'The decision combines identity, device, sensitivity and behaviour; any single signal can be spoofed.',
      ],
    ),
  ]),
];
