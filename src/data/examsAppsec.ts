import { buildExam, examQuestion } from './examSchema';

const q = examQuestion;

export const APPSEC_EXAMS = [
  buildExam('http', [
    q(
      'http-401-403',
      'concept',
      ['ما الفرق بين 401 و403؟', 'What separates 401 from 403?'],
      [
        ['401 تعني لا مصادقة، و403 تعني مصادقة بلا صلاحية', '401 means unauthenticated, 403 means authenticated without permission'],
        ['401 للخادم و403 للشبكة', '401 is server-side, 403 is network-side'],
        ['كلاهما خطأ في المسار', 'Both are path errors'],
        ['401 نجاح و403 تحويل', '401 is success, 403 is a redirect'],
      ],
      0,
      [
        'الخلط بينهما يخفي مشكلة صلاحيات حقيقية ويشوّش السجلات؛ 403 دليل أن الهوية عُرفت ورُفضت.',
        'Mixing them hides real authorisation bugs and muddies logs; a 403 shows identity was known and refused.',
      ],
    ),
    q(
      'http-idempotent',
      'concept',
      ['أي مجموعة من الطرق آمنة التكرار (Idempotent)؟', 'Which methods are idempotent?'],
      [
        ['GET وPUT وDELETE', 'GET, PUT and DELETE'],
        ['POST وPATCH فقط', 'Only POST and PATCH'],
        ['POST فقط', 'Only POST'],
        ['CONNECT وTRACE', 'CONNECT and TRACE'],
      ],
      0,
      [
        'إعادة الطلب تعطي النتيجة نفسها؛ POST يُنشئ سجلاً جديداً كل مرة، وهذا فرق جوهري في التصميم.',
        'Repeating the request yields the same result; POST creates a new record each time, a fundamental design difference.',
      ],
    ),
    q(
      'http-cookie-flags',
      'operations',
      ['أي إعداد لملف تعريف الارتباط يحمي الجلسة أكثر؟', 'Which cookie setting best protects a session?'],
      [
        ['Secure وHttpOnly وSameSite=Strict', 'Secure, HttpOnly and SameSite=Strict'],
        ['بدون أي أعلام', 'No flags at all'],
        ['HttpOnly فقط', 'HttpOnly only'],
        ['Domain واسع بلا Secure', 'A wide Domain without Secure'],
      ],
      0,
      [
        'Secure يمنع الإرسال بلا تشفير، HttpOnly يمنع قراءته بالسكربت، SameSite يقلل طلبات المواقع الأخرى.',
        'Secure blocks cleartext sending, HttpOnly blocks script reads, SameSite limits cross-site requests.',
      ],
    ),
    q(
      'http-lifecycle',
      'analysis',
      ['ما ترتيب مراحل فتح صفحة HTTPS؟', 'What is the order of opening an HTTPS page?'],
      [
        ['DNS ثم TCP ثم TLS ثم HTTP', 'DNS, TCP, TLS, then HTTP'],
        ['TCP ثم DNS ثم HTTP ثم TLS', 'TCP, DNS, HTTP, then TLS'],
        ['TLS ثم DNS ثم TCP', 'TLS, DNS, TCP'],
        ['HTTP ثم DNS ثم TLS', 'HTTP, DNS, TLS'],
      ],
      0,
      [
        'تحتاج العنوان أولاً، ثم اتصالاً، ثم قناة موثوقة، ثم طلب التطبيق — وكل طبقة تكشف مشكلة مختلفة.',
        'Name first, then a connection, then a trusted channel, then the application request — each layer exposes a different fault.',
      ],
    ),
  ]),

  buildExam('appsec_api', [
    q(
      'api-bola',
      'analysis',
      ['واجهة تعيد بيانات فاتورة رقمها في الرابط بلا التحقق من مالكها. ما اسم الخلل؟', 'An API returns an invoice by id from the URL without checking ownership. What is this?'],
      [
        ['تصريح على مستوى الكائن المفقود (BOLA/IDOR)', 'Broken object-level authorisation (BOLA/IDOR)'],
        ['حقن SQL', 'SQL injection'],
        ['إساءة استخدام الموارد', 'Resource abuse'],
        ['خطأ في التشفير', 'A crypto error'],
      ],
      0,
      [
        'المصادقة تثبت من أنت، والتصريح يثبت أنك تملك هذا الكائن؛ غيابه أكثر ثغرات الويب شيوعاً.',
        'Authentication proves who you are; authorisation proves you own this object; its absence is the most common API flaw.',
      ],
    ),
    q(
      'api-jwt',
      'operations',
      ['كيف تُتحقق من رمز JWT بشكل صحيح؟', 'How is a JWT validated correctly?'],
      [
        ['التحقق من التوقيع بمفتاح الخادم مع فحص exp وiss وaud', 'Verify the signature with the server key and check exp, iss and aud'],
        ['فك الترميز وقراءة الحقول فقط', 'Just decode and read the claims'],
        ['مقارنة الرمز بسلسلة ثابتة', 'Compare the token to a fixed string'],
        ['الاعتماد على طول الرمز', 'Rely on the token length'],
      ],
      0,
      [
        'فك الترميز بلا تحقق توقيع يعني قبول أي رمز مزوّر؛ وأهم خطأ هو قبول خوارزمية «none».',
        'Decoding without signature checks accepts any forged token; accepting the "none" algorithm is the classic fatal error.',
      ],
    ),
    q(
      'api-rate-limit',
      'operations',
      ['ما الذي يمنعه تحديد المعدل (Rate Limiting)؟', 'What does rate limiting stop?'],
      [
        ['التخمين الآلي وإغراق الخدمة', 'Automated guessing and service flooding'],
        ['سرقة الشهادات', 'Certificate theft'],
        ['أخطاء التوجيه', 'Routing errors'],
        ['تضخم قواعد البيانات', 'Database growth'],
      ],
      0,
      [
        'تحديد المعدل يبطئ كلمات المرور والتعداد والتكلفة؛ لكنه لا يغني عن التصريح الصحيح.',
        'Rate limiting slows password guessing, enumeration and cost, but it does not replace correct authorisation.',
      ],
    ),
    q(
      'api-input',
      'concept',
      ['ما الأسلوب الأقوى للتحقق من مدخلات الواجهة؟', 'What is the strongest input validation approach?'],
      [
        ['قائمة سماح صريحة بالنوع والطول والصيغة', 'An explicit allow-list on type, length and format'],
        ['حظر الكلمات الخطيرة', 'Blocking dangerous words'],
        ['الاعتماد على الواجهة الأمامية', 'Trusting the front end'],
        ['تحويل كل شيء إلى نص', 'Converting everything to text'],
      ],
      0,
      [
        'القائمة السوداء قابلة للتجاوز بالترميز؛ والقائمة البيضاء ترفض ما لا تفهمه افتراضياً.',
        'Blacklists are bypassed by encoding; allow-lists reject what they do not understand by default.',
      ],
    ),
  ]),

  buildExam('sql_injection', [
    q(
      'sqli-root-cause',
      'concept',
      ['ما السبب الجذري لحقن SQL؟', 'What is the root cause of SQL injection?'],
      [
        ['دمج مدخل المستخدم في نص الاستعلام', 'Concatenating user input into the query text'],
        ['استخدام HTTPS', 'Using HTTPS'],
        ['زيادة عدد الجداول', 'Having many tables'],
        ['تشغيل الجدار الناري', 'Running a firewall'],
      ],
      0,
      [
        'حين يصبح المدخل جزءاً من بنية الاستعلام يفهمه المحرك كأمر؛ الفصل بين الكود والبيانات هو الحل.',
        'When input becomes part of the query structure the engine reads it as code; separating code from data is the fix.',
      ],
    ),
    q(
      'sqli-fix',
      'operations',
      ['ما الإصلاح الصحيح لحقن SQL؟', 'What is the correct SQL injection fix?'],
      [
        ['استعلامات مُعاملة (Parameterised queries)', 'Parameterised queries'],
        ['حذف علامات الاقتباس', 'Removing quote characters'],
        ['إخفاء رسائل الخطأ', 'Hiding error messages'],
        ['تشفير المدخلات', 'Encrypting the input'],
      ],
      0,
      [
        'التعامل مع المدخل كقيمة معطاة لا كنص يُركَّب يمنعه تماماً؛ إخفاء الأخطاء يقلل الكشف فقط.',
        'Passing input as a bound value rather than pasted text stops it entirely; hiding errors only reduces disclosure.',
      ],
    ),
    q(
      'sqli-signal',
      'analysis',
      ['أي مؤشر في السجلات يرجّح محاولة حقن؟', 'Which log signal suggests injection attempts?'],
      [
        ['فهارس SQL وعلامات تعليق في معاملات الطلب', 'SQL keywords and comment markers in request parameters'],
        ['تكرار طلب صورة', 'Repeated image requests'],
        ['زيادة حجم النسخ', 'Larger backups'],
        ['خطأ في الشهادة', 'A certificate error'],
      ],
      0,
      [
        'الأنماط المتكررة من مصدر واحد مع اختلافات ترميز هي بصمة التخمين الآلي.',
        'Repeated patterns from one source with varying encodings are the fingerprint of automated probing.',
      ],
    ),
    q(
      'sqli-least-priv',
      'analysis',
      ['لماذا يقلّل حساب قاعدة بيانات محدود الصلاحيات أثر الحقن؟', 'Why does a low-privilege database account limit injection impact?'],
      [
        ['يحصر ما يمكن قراءته أو تغييره بالجداول المسموحة', 'It confines what can be read or changed to permitted tables'],
        ['يمنع الاستعلامات نهائياً', 'It blocks queries entirely'],
        ['يزيد سرعة الاستعلام', 'It speeds up queries'],
        ['يشفّر الجداول', 'It encrypts the tables'],
      ],
      0,
      [
        'الحقن يستعمل صلاحيات الحساب المستخدم؛ حصرها يقلل الأثر من اختراق كامل إلى جزء محدود.',
        'Injection runs with the account rights; narrowing them shrinks the impact from total breach to a limited slice.',
      ],
    ),
  ]),

  buildExam('xss', [
    q(
      'xss-stored',
      'concept',
      ['ما الذي يميّز XSS المخزّن؟', 'What distinguishes stored XSS?'],
      [
        ['يُحفظ السكربت في الخادم ويعمل عند كل زائر', 'The script is stored server-side and runs for every visitor'],
        ['يعمل في متصفح المهاجم فقط', 'It only runs in the attacker browser'],
        ['لا يحتاج صفحة', 'It needs no page'],
        ['يستهدف الخادم فقط', 'It targets the server only'],
      ],
      0,
      [
        'الحفظ يجعل الضحية أي زائر لاحق، فالأثر أوسع من الانعكاسي الذي يحتاج رابطاً مخادعاً.',
        'Storage makes every later visitor a victim, a far wider impact than reflected XSS with a lure link.',
      ],
    ),
    q(
      'xss-mitigation',
      'operations',
      ['ما الضابط الأساسي ضد XSS؟', 'What is the primary XSS control?'],
      [
        ['ترميز المخرجات بحسب سياقها', 'Context-aware output encoding'],
        ['تعطيل JavaScript كلياً', 'Disabling JavaScript entirely'],
        ['تشفير قاعدة البيانات', 'Encrypting the database'],
        ['تغيير رقم المنفذ', 'Changing the port'],
      ],
      0,
      [
        'الترميز يمنع تفسير البيانات ككود في HTML أو السمة أو السكربت، وكل سياق يحتاج ترميزاً مختلفاً.',
        'Encoding keeps data from being read as code in HTML, attributes or script blocks, and each context differs.',
      ],
    ),
    q(
      'xss-csp',
      'analysis',
      ['ماذا تفعل سياسة CSP الصارمة؟', 'What does a strict CSP do?'],
      [
        ['تحدد مصادر السكربت المسموحة وتحدّ من التنفيذ المضمّن', 'It limits allowed script sources and inline execution'],
        ['تشفر الاتصال', 'It encrypts the connection'],
        ['تخفي أخطاء الخادم', 'It hides server errors'],
        ['تمنع XSS نهائياً وحدها', 'It alone ends XSS'],
      ],
      0,
      [
        'CSP طبقة دفاع عميقة تقيّد أثر الحقن؛ لكن أي ثغرة تسمح بملف خارجي موثوق قد تُبطلها.',
        'CSP is a defence-in-depth layer that limits injected payloads, though a hole allowing a trusted external file can defeat it.',
      ],
    ),
    q(
      'xss-httponly',
      'analysis',
      ['ماذا يحقق HttpOnly في مواجهة XSS؟', 'What does HttpOnly achieve against XSS?'],
      [
        ['يمنع قراءة الكوكي بالجافاسكربت لكنه لا يمنع XSS', 'It stops script reads of the cookie but does not stop XSS'],
        ['يوقف كل سكربت', 'It halts every script'],
        ['يشفّر الكوكي', 'It encrypts the cookie'],
        ['يمنع إرسال الكوكي', 'It blocks sending the cookie'],
      ],
      0,
      [
        'يحمي سرقة الجلسة لكن السكربت يبقى قادراً على التصرف باسم المستخدم داخل الصفحة.',
        'It protects the session token, but the script can still act as the user inside the page.',
      ],
    ),
  ]),
];
