import type {
  BuiltinSubjectBank,
  DifficultyLevel,
  QuestionType,
} from '../types/assessment';

export const GRADES = Array.from({ length: 11 }, (_, i) => ({
  value: i + 1,
  label: `${i + 1}-ci sinif`.replace('6-cı', '6-cı').replace('9-cı', '9-cu').replace('10-cı', '10-cu').replace('3-cı', '3-cü').replace('4-cı', '4-cü'),
}));

// Proper Azerbaijani ordinal suffixes for 1..11
export function formatGradeLabel(grade: number): string {
  const map: Record<number, string> = {
    1: '1-ci sinif',
    2: '2-ci sinif',
    3: '3-cü sinif',
    4: '4-cü sinif',
    5: '5-ci sinif',
    6: '6-cı sinif',
    7: '7-ci sinif',
    8: '8-ci sinif',
    9: '9-cu sinif',
    10: '10-cu sinif',
    11: '11-ci sinif',
  };
  return map[grade] ?? `${grade}-ci sinif`;
}

export const SUBJECTS: string[] = [
  'Azərbaycan dili',
  'Riyaziyyat',
  'Həyat bilgisi',
  'Təbiət',
  'Biologiya',
  'Kimya',
  'Fizika',
  'Coğrafiya',
  'Azərbaycan tarixi',
  'Ümumi tarix',
  'İnformatika',
  'İngilis dili',
  'Rus dili',
  'Texnologiya',
  'Təsviri incəsənət',
  'Musiqi',
  'Fiziki tərbiyə',
];

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  mcq: 'Qapalı test',
  matching: 'Uyğunlaşdırma',
  true_false: 'Doğru / Yanlış',
  fill_blank: 'Boşluq doldurma',
  open_situation: 'Açıq və Situasiya',
};

export const DIFFICULTY_LABELS: Record<DifficultyLevel, string> = {
  1: 'I səviyyə (Asan)',
  2: 'II səviyyə (Orta)',
  3: 'III səviyyə (Çətin)',
  4: 'IV səviyyə (Yüksək / Təhlil)',
};

export const DIFFICULTY_ROMAN: Record<DifficultyLevel, string> = {
  1: 'I',
  2: 'II',
  3: 'III',
  4: 'IV',
};

export const BUILTIN_BANKS: BuiltinSubjectBank[] = [
  // =========================================================================
  // NÜMUNƏ DAXİLİ MƏNBƏ 1 — 6-cı sinif Təbiət
  // =========================================================================
  {
    grade: 6,
    subject: 'Təbiət',
    units: [
      {
        id: 'tebiet-6-u1',
        title: 'Canlıların müxtəlifliyi və təsnifatı',
        standards: ['1.1.1', '1.1.2', '1.2.1'],
        factualSummary:
          'Yaşıl bitkilərdə fotosintez prosesi xloroplastlarda günəş işığının təsiri ilə baş verir: karbon qazı (CO₂) və su (H₂O) iştirakı ilə üzvi maddə (qlükoza) və oksigen (O₂) əmələ gəlir. Canlılar aləmi bakteriyalar, göbələklər, bitkilər və heyvanlar aləmlərinə bölünür; onurğalı və onurğasız heyvanlar fərqləndirilir.',
        keyFacts: [
          'Fotosintez reaksiyası: 6CO₂ + 6H₂O + işıq enerjisi → C₆H₁₂O₆ (qlükoza) + 6O₂',
          'Xlorofil piqmenti günəş işığını udur və yarpaqlara yaşıl rəng verir.',
          'Onurğalı heyvanlar 5 sinfə bölünür: balıqlar, suda-quruda yaşayanlar, sürünənlər, quşlar, məməlilər.',
        ],
      },
      {
        id: 'tebiet-6-u2',
        title: 'İnsan orqanizmi və sağlamlıq',
        standards: ['2.1.1', '2.1.2', '2.2.1'],
        factualSummary:
          'İnsanın tənəffüs sistemi burun boşluğu, udlaq, qırtlaq, nəfəs borusu (traxeya), bronxlar və ağciyərlərdən ibarətdir; alveollarda qazlar mübadiləsi gedir. Qan-damar sistemi ürək və qan damarlarından (arteriya, vena, kapillyar) təşkil olunub, hüceyrələri oksigen və qida maddələri ilə təmin edir.',
        keyFacts: [
          'Arteriyalar qanı ürəkdən orqanlara, venalar isə orqanlardan ürəyə daşıyır.',
          'Kapillyarların divarı birqatlıdır və maddələr mübadiləsini təmin edir.',
          'Fiziki yük artdıqda hüceyrələrin oksigen tələbatı artır, nəbz və tənəffüs tezliyi yüksəlir.',
        ],
      },
      {
        id: 'tebiet-6-u3',
        title: 'Maddələr və onların xassələri',
        standards: ['3.1.1', '3.1.2', '3.2.1'],
        factualSummary:
          'Maddələr təbiətdə üç əsas aqreqat halında — bərk, maye və qaz halında mövcuddur. Bərk cisimlər öz forma və həcmini saxlayır; mayelər həcmini saxlayıb forması dəyişir; qazlar nə forma, nə də həcmi saxlayır. Metallar (mis, alüminium, dəmir) yüksək istilikkeçirmə və elektrikkeçirmə xassəsinə malikdir, taxta, şüşə və plastik isə izolyatordur.',
        keyFacts: [
          'Ərimə: bərk → maye; Buxarlanma: maye → qaz; Kondensasiya: qaz → maye.',
          'İstilikkeçirmə bərk cisimlərdə (xüsusilə metallarda) ən sürətli, qazlarda ən zəifdir.',
          'Qarışıqları süzmə, buxarlandırma, maqnitlə ayırma və durultma üsulları ilə ayırmaq olar.',
        ],
      },
      {
        id: 'tebiet-6-u4',
        title: 'Enerji, işıq və səs hadisələri',
        standards: ['4.1.1', '4.1.2', '4.2.1'],
        factualSummary:
          'İşıq bircins mühitdə düz xətt boyunca yayılır (300 000 km/san). İşığın maneədən qayıtması əksolunma, mühit sərhədində istiqamətini dəyişməsi isə sınma adlanır. Səs mexaniki rəqslərin mühitdə yayılmasıdır və vakuumda yayılmır; səs bərk cisimlərdə maye və qazlara nisbətən daha sürətli yayılır.',
        keyFacts: [
          'İşıq şəffaf, yarımşəffaf və qeyri-şəffaf cisimlərdən fərqli keçir; kölgə işığın düz xətt boyunca yayılmasının nəticəsidir.',
          'Səs havada təxminən 340 m/san, suda ~1500 m/san, poladda ~5000 m/san sürətlə yayılır.',
          'Bərpa olunan enerji mənbələri: Günəş, külək, su, geotermal enerji.',
        ],
      },
      {
        id: 'tebiet-6-u5',
        title: 'Yer kürəsi və ekosistemlər',
        standards: ['5.1.1', '5.1.2', '5.2.1'],
        factualSummary:
          'Ekosistemdə canlılar qidalanma əlaqələrinə görə produsentlərə (istehsalçılar — yaşıl bitkilər), konsumentlərə (istehlakçılar — otyeyən və ətyeyən heyvanlar) və redusentlərə (parçalayıcılar — bakteriya və göbələklər) bölünür. Qida zənciri boyunca enerji bir pillədən digərinə təxminən 10% ötürülür.',
        keyFacts: [
          'Produsentlər günəş enerjisindən istifadə edərək üzvi maddə sintez edir.',
          'Redusentlər ölü üzvi qalıqları qeyri-üzvi mineral maddələrə parçalayıb torpağa qaytarır.',
          'Ekoloji tarazlığın pozulması (meşələrin qırılması, su çirklənməsi) bütün qida zəncirinə təsir göstərir.',
        ],
      },
    ],
    questions: [
      {
        id: 't6-q1',
        type: 'mcq',
        difficulty: 1,
        standardCode: '1.1.1',
        prompt:
          'Yaşıl bitkilərdə fotosintez prosesinin baş verməsi üçün aşağıdakı maddə və amillərdən hansılar zəruridir?',
        options: [
          'Karbon qazı, su və günəş işığı',
          'Oksigen, azot və qaranlıq mühit',
          'Yalnız mineral duzlar və oksigen',
          'Qlükoza, azot və səs dalğaları',
          'Oksigen, su və karbon monoksid',
        ],
        correctOptionIndex: 0,
        visual: {
          type: 'diagram',
          diagramKind: 'photosynthesis',
          title: 'Fotosintez prosesinin sxemi',
          nodes: [
            { id: 'in1', label: 'Günəş işığı', sublabel: 'Enerji mənbəyi' },
            { id: 'in2', label: 'Karbon qazı (CO₂)', sublabel: 'Ağızcıqlardan' },
            { id: 'in3', label: 'Su (H₂O)', sublabel: 'Köklərdən' },
            { id: 'core', label: 'Xloroplast (Yarpaq)', sublabel: 'Xlorofil' },
            { id: 'out1', label: 'Qlükoza (C₆H₁₂O₆)', sublabel: 'Üzvi qida' },
            { id: 'out2', label: 'Oksigen (O₂)', sublabel: 'Atmosferə' },
          ],
          caption: 'Şəkil 1. Yaşıl yarpaqda fotosintez mərhələləri',
        },
      },
      {
        id: 't6-q2',
        type: 'open_situation',
        difficulty: 3,
        standardCode: '3.1.2',
        prompt:
          'Aşağıdakı cədvəldə müxtəlif materialların istilikkeçirmə və elektrikkeçirmə göstəriciləri verilmişdir. Cədvəli təhlil edərək tapşırıqları yerinə yetirin.',
        visual: {
          type: 'table',
          title: 'Müxtəlif materialların istilikkeçirmə və elektrikkeçirmə göstəriciləri',
          headers: [
            'Material',
            'İstilikkeçirmə (Vt/(m·K))',
            'Elektrikkeçirmə qabiliyyəti',
            'Tətbiq sahəsi',
          ],
          rows: [
            ['Mis', '401', 'Çox yüksək (Keçirici)', 'Elektrik naqilləri, qazan altlığı'],
            ['Alüminium', '237', 'Yüksək (Keçirici)', 'Mətbəx qabları, radiatorlar'],
            ['Dəmir', '80', 'Orta (Keçirici)', 'Tikinti konstruksiyaları'],
            ['Şüşə', '1.05', 'Keçirmir (İzolyator)', 'Pəncərə şüşəsi, laboratoriya qabları'],
            ['Taxta (quru)', '0.15', 'Keçirmir (İzolyator)', 'Qazan tutacaqları, mebel'],
          ],
        },
        subQuestions: [
          '1) Nə üçün çaydanın gövdəsi alüminiumdan, tutacağı isə taxtadan və ya plastikdən hazırlanır?',
          '2) Elektrik naqillərində dəmir əvəzinə misdən istifadə edilməsinin səbəbini cədvələ əsasən izah edin.',
        ],
        expectedAnswer:
          '1) Alüminium yüksək istilikkeçirmə qabiliyyətinə malik olduğu üçün suyu tez qızdırır; taxta isə istiliyi pis keçirdiyindən (0.15 Vt/(m·K)) əli yanmaqdan qoruyur. 2) Misin elektrikkeçirmə qabiliyyəti dəmirə nisbətən çox yüksəkdir və enerji itkisini azaldır.',
        rubricSteps: [
          { criterion: 'Alüminium və taxtanın istilikkeçirmə fərqini izah edir', points: 50 },
          { criterion: 'Misin elektrikkeçirmə üstünlüyünü cədvəllə əsaslandırır', points: 50 },
        ],
      },
      {
        id: 't6-q3',
        type: 'open_situation',
        difficulty: 4,
        standardCode: '1.1.2',
        prompt:
          'Qrafikdə su bitkisində (elodeya) fotosintez sürətinin ətraf mühit temperaturundan asılılığı (dəqiqədə ayrılan oksigen qabarcıqlarının sayı ilə) göstərilmişdir. Qrafiki analiz edərək suallara cavab verin.',
        visual: {
          type: 'chart',
          chartType: 'line',
          title: 'Temperaturun fotosintez sürətinə təsiri',
          xLabel: 'Temperatur (°C)',
          yLabel: 'Oksigen qabarcıqları (say/dəq)',
          data: [
            { label: '5°C', value: 8 },
            { label: '15°C', value: 22 },
            { label: '25°C', value: 44 },
            { label: '30°C', value: 52 },
            { label: '35°C', value: 40 },
            { label: '45°C', value: 10 },
          ],
        },
        subQuestions: [
          '1) Hansı temperaturda fotosintez prosesi maksimum sürətə çatır?',
          '2) 30°C-dən sonra temperatur artdıqca fotosintez sürətinin azalmasını necə izah edərdiniz?',
        ],
        expectedAnswer:
          '1) Fotosintez 30°C temperaturda maksimum sürətə (dəqiqədə 52 qabarcıq) çatır. 2) Yüksək temperaturda (35°C–45°C) bitki hüceyrələrindəki fermentlərin fəaliyyəti zəifləyir və ya pozulur, nəticədə fotosintez kəskin yavaşlayır.',
        rubricSteps: [
          { criterion: 'Optimal temperaturu (30°C) düzgün müəyyən edir', points: 40 },
          { criterion: '30°C-dən sonra fermentlərin pozulması ilə əlaqəli səbəbi izah edir', points: 60 },
        ],
      },
      {
        id: 't6-q4',
        type: 'matching',
        difficulty: 2,
        standardCode: '5.1.1',
        prompt:
          'Ekosistemdə canlıların qidalanma rolları ilə onlara uyğun nümunə və funksiyaları uyğunlaşdırın:',
        visual: {
          type: 'diagram',
          diagramKind: 'food_pyramid',
          title: 'Qida zənciri və ekoloji piramida',
          nodes: [
            { id: 'n1', label: 'Produsentlər', sublabel: 'Yaşıl bitkilər (100%)' },
            { id: 'n2', label: 'I dərəcəli konsumentlər', sublabel: 'Otyeyənlər (10%)' },
            { id: 'n3', label: 'II dərəcəli konsumentlər', sublabel: 'Ətyeyənlər (1%)' },
            { id: 'n4', label: 'Redusentlər', sublabel: 'Bakteriya və göbələklər' },
          ],
          caption: 'Sxem 2. Ekosistemdə maddə və enerji axını',
        },
        matchingLeft: [
          { id: '1', prompt: 'Produsentlər' },
          { id: '2', prompt: 'Konsumentlər' },
          { id: '3', prompt: 'Redusentlər' },
        ],
        matchingRight: [
          { key: 'a', text: 'Hazır üzvi maddələrlə qidalanan heyvanlar (dovşan, canavar)' },
          { key: 'b', text: 'Ölü qalıqları mineral maddələrə parçalayan bakteriya və göbələklər' },
          { key: 'c', text: 'Günəş enerjisi hesabına üzvi maddə sintez edən yaşıl bitkilər' },
          { key: 'd', text: 'Yalnız suda yaşayan mikroskopik viruslar' },
        ],
        matchingAnswers: { '1': 'c', '2': 'a', '3': 'b' },
      },
      {
        id: 't6-q5',
        type: 'true_false',
        difficulty: 1,
        standardCode: '2.1.2',
        prompt:
          'İnsan orqanizmində arteriya damarları qanı orqanlardan ürəyə doğru daşıyır.',
        trueFalseAnswer: false,
        trueFalseExplanation:
          'Yanlışdır. Arteriyalar qanı ürəkdən orqanlara daşıyır; venalar isə qanı orqanlardan ürəyə qaytarır.',
      },
      {
        id: 't6-q6',
        type: 'fill_blank',
        difficulty: 2,
        standardCode: '3.1.1',
        prompt:
          'Aşağıdakı mətndə buraxılmış boşluqları açar sözlərdən istifadə edərək tamamlayın:',
        fillBlankText:
          'Suyun qızdırılaraq maye haldan qaz halına keçməsi ___ adlanır. Qaz halında olan su buxarının soyuyaraq yenidən maye damcılarına çevrilməsi isə ___ prosesidir.',
        wordBank: ['buxarlanma', 'kondensasiya', 'ərimə', 'donma'],
        fillBlankAnswers: ['buxarlanma', 'kondensasiya'],
      },
      {
        id: 't6-q7',
        type: 'mcq',
        difficulty: 2,
        standardCode: '2.1.1',
        prompt:
          'İnsanın tənəffüs sistemində oksigenin qana, karbon qazının isə havaya keçdiyi əsas struktur hansıdır?',
        options: [
          'Ağciyər alveolları',
          'Burun boşluğu',
          'Qırtlaq qığırdaqları',
          'Nəfəs borusu (traxeya)',
          'Diafraqma əzələsi',
        ],
        correctOptionIndex: 0,
      },
      {
        id: 't6-q8',
        type: 'mcq',
        difficulty: 3,
        standardCode: '2.2.1',
        prompt:
          'Sütunlu diaqramda şagirdin müxtəlif fəaliyyətlər zamanı nəbz tezliyi göstərilmişdir. Fiziki yük artdıqca nəbz tezliyinin yüksəlməsinin əsas fizioloji səbəbi nədir?',
        visual: {
          type: 'chart',
          chartType: 'bar',
          title: 'Fiziki yükün nəbz tezliyinə təsiri',
          xLabel: 'Fəaliyyət növü',
          yLabel: 'Nəbz (vuruş/dəq)',
          data: [
            { label: 'Yuxu', value: 60 },
            { label: 'Oturaq dərs', value: 74 },
            { label: 'Sürətli yeriş', value: 108 },
            { label: 'Qaçış', value: 146 },
          ],
        },
        options: [
          'Əzələ hüceyrələrinin daha çox oksigen və enerji tələb etməsi',
          'Ağciyərlərin həcminin fiziki iş zamanı azalması',
          'Qanın temperaturunun kəskin şəkildə 0°C-yə düşməsi',
          'Ürəyin yalnız venoz qanı saxlaması',
          'Qida həzminin tamamilə dayanması',
        ],
        correctOptionIndex: 0,
      },
      {
        id: 't6-q9',
        type: 'true_false',
        difficulty: 2,
        standardCode: '4.1.2',
        prompt:
          'Səs dalğaları vakuumda (havasız fəzada) işıq sürəti ilə yayılır.',
        trueFalseAnswer: false,
        trueFalseExplanation:
          'Yanlışdır. Səs mexaniki dalğadır və yayılması üçün maddi mühit (qaz, maye və ya bərk cisim) tələb olunur; vakuumda yayılmır.',
      },
      {
        id: 't6-q10',
        type: 'fill_blank',
        difficulty: 3,
        standardCode: '5.1.2',
        prompt:
          'Qida zənciri qaydasına əsasən cümlədəki boşluqları uyğun terminlərlə tamamlayın:',
        fillBlankText:
          'Meşə ekosistemində "palıd → sincab → tülkü" qida zəncirində palıd ___, sincab I dərəcəli ___, torpaqdakı çürüntü bakteriyaları isə ___ hesab olunur.',
        wordBank: ['produsent', 'konsument', 'redusent'],
        fillBlankAnswers: ['produsent', 'konsument', 'redusent'],
      },
      {
        id: 't6-q11',
        type: 'mcq',
        difficulty: 2,
        standardCode: '3.2.1',
        prompt:
          'Dəmir tozu ilə qum qarışığını bir-birindən ayırmaq üçün ən səmərəli fiziki üsul hansıdır?',
        options: [
          'Maqnitlə təsir etmək',
          'Qarışığı qaynatmaq',
          'Süzgəc kağızından keçirmək',
          'Qarışığı dondurmaq',
          'Buxarlandırmaq',
        ],
        correctOptionIndex: 0,
      },
      {
        id: 't6-q12',
        type: 'matching',
        difficulty: 3,
        standardCode: '4.2.1',
        prompt:
          'Fiziki hadisələri və onlara uyğun təbiət nümunələrini uyğunlaşdırın:',
        matchingLeft: [
          { id: '1', prompt: 'İşığın düz xətt boyunca yayılması' },
          { id: '2', prompt: 'İşığın sınması' },
          { id: '3', prompt: 'İşığın əks olunması' },
        ],
        matchingRight: [
          { key: 'a', text: 'Güzgüdə əksimizin görünməsi' },
          { key: 'b', text: 'Günəşli gündə ağacın kölgəsinin yaranması' },
          { key: 'c', text: 'Su dolu stəkandakı qaşığın qırıq kimi görünməsi' },
          { key: 'd', text: 'Buzun otaq temperaturunda əriməsi' },
        ],
        matchingAnswers: { '1': 'b', '2': 'c', '3': 'a' },
      },
    ],
  },

  // =========================================================================
  // NÜMUNƏ DAXİLİ MƏNBƏ 2 — 9-cu sinif Biologiya
  // =========================================================================
  {
    grade: 9,
    subject: 'Biologiya',
    units: [
      {
        id: 'bio-9-u1',
        title: 'Hüceyrənin quruluşu və maddələr mübadiləsi',
        standards: ['1.1.1', '1.1.2', '1.2.1'],
        factualSummary:
          'Eukariot hüceyrələrdə irsi məlumat nüvədəki DNT-də saxlanılır. DNT replikasiyası yarımkonservativ üsulla S-fazada baş verir. Zülal sintezi iki əsas mərhələdən ibarətdir: transkripsiya (nüvədə DNT əsasında mRNT-nin sintezi) və translyasiya (riboosomlarda mRNT kodonlarına uyğun amin turşularından polipeptid zəncirinin yığılması). Mitoxondrilər ATF sintez edir.',
        keyFacts: [
          'Transkripsiya nüvədə, translyasiya sitoplazmada ribosomlarda baş verir.',
          'DNT-də A=T, G≡C; RNT-də Timin (T) əvəzinə Urasil (U) olur.',
          'Enerji mübadiləsinin oksigenli mərhələsində 1 mol qlükozadan cəmi 38 ATF sintez olunur.',
        ],
      },
      {
        id: 'bio-9-u2',
        title: 'Orqanizmlərin çoxalması və fərdi inkişafı',
        standards: ['2.1.1', '2.1.2', '2.2.1'],
        factualSummary:
          'Somatik hüceyrələr mitoz yolla bölünür: bir diploid (2n) hüceyrədən genetik cəhətdən eyni olan iki diploid (2n) qız hüceyrə yaranır. Cinsiyyət hüceyrələri (qametlər) meyoz bölünmə ilə əmələ gəlir: bir diploid (2n) hüceyrədən dörd haploid (n) hüceyrə formalaşır, profaza I-də krossinqover (gen mübadiləsi) baş verir.',
        keyFacts: [
          'Mitoz mərhələləri: Profaza, Metafaza, Anafaza, Telofaza (2n → 2n).',
          'Meyoz iki ardıcıl bölünmədən ibarətdir və xromosom sayı 2 dəfə azalır (2n → n).',
          'Mayalanma zamanı haploid qametlər (n + n) birləşərək diploid ziqot (2n) əmələ gətirir.',
        ],
      },
      {
        id: 'bio-9-u3',
        title: 'Genetika və irsiyyətin əsasları',
        standards: ['3.1.1', '3.1.2', '3.2.1'],
        factualSummary:
          'Qreqor Mendel noxud bitkisi üzərində apardığı təcrübələrlə irsiyyət qanunlarını kəşf etmişdir. Monohibrid çarpazlaşmada F₁ nəsli tam eynilik (dominantlıq), F₂ nəsli isə fenotipcə 3:1, genotipcə 1:2:1 nisbətində parçalanma verir. Dihibrid çarpazlaşmada (AaBb × AaBb) F₂ nəslində əlamətlərin sərbəst paylanması nəticəsində 9:3:3:1 fenotip nisbəti alınır.',
        keyFacts: [
          'Dominant allel (A) resessiv allelin (a) təsirini tam dominantlıqda örtür.',
          'İnsanda ABO qan qrupları I⁰, Iᴬ, Iᴮ allelləri ilə idarə olunur (Iᴬ və Iᴮ kodominantdır).',
          'Pennet cədvəli qametlərin mümkün birləşmə ehtimallarını hesablamaq üçün istifadə olunur.',
        ],
      },
      {
        id: 'bio-9-u4',
        title: 'Təkamül təlimi',
        standards: ['4.1.1', '4.1.2', '4.2.1'],
        factualSummary:
          'Çarlz Darvin təkamülün əsas hərəkətverici qüvvələri kimi irsi dəyişkənlik, yaşamaq uğrunda mübarizə və təbii seçməni göstərmişdir. Təbii seçmənin hərəkətverici, stabilləşdirici və dizruptiv formaları vardır. Homoloji orqanlar ümumi mənşəyi, analoji orqanlar isə konvergent təkamülü göstərir.',
        keyFacts: [
          'Populyasiya təkamülün ən kiçik elementar vahididir.',
          'Divergensiya homoloji orqanların, konvergensiya isə analoji orqanların yaranmasına səbəb olur.',
          'Rudimentlər və atavizmlər təkamülün müqayisəli-anatomik sübutlarıdır.',
        ],
      },
      {
        id: 'bio-9-u5',
        title: 'Ekologiya və biosfer',
        standards: ['5.1.1', '5.1.2', '5.2.1'],
        factualSummary:
          'Biosfer Yer kürəsinin canlılarla məskunlaşmış təbəqəsidir (V.İ.Vernadski). Populyasiyanın sayı doğum, ölüm və miqrasiya sürətindən asılıdır. Orqanizmin həyat fəaliyyətini ətraf mühitin abiotik, biotik və antropogen amilləri müəyyən edir; sinir və endokrin sistemlər orqanizmin xarici mühitə uyğunlaşmasını (homeostazı) tənzimləyir.',
        keyFacts: [
          'Sinir tənzimləməsi sürətli və qısamüddətli (reflekslərlə), endokrin (humoral) tənzimləmə isə hormonlar vasitəsilə yavaş və uzunmüddətlidir.',
          'Hipotalamus-hipofiz sistemi sinir və endokrin tənzimləməni əlaqələndirir.',
          'Azot və karbon dövranı biosferdə maddələrin biogen miqrasiyasının əsasını təşkil edir.',
        ],
      },
    ],
    questions: [
      {
        id: 'b9-q1',
        type: 'open_situation',
        difficulty: 3,
        standardCode: '2.1.1',
        prompt:
          'Aşağıdakı cədvəldə mitoz və meyoz hüceyrə bölünmələrinin əsas göstəriciləri verilmişdir. Cədvəli təhlil edin və verilmiş tapşırıqları cavablandırın.',
        visual: {
          type: 'table',
          title: 'Mitoz və Meyoz bölünmələrinin müqayisə cədvəli',
          headers: [
            'Müqayisə meyarı',
            'Mitoz bölünmə',
            'Meyoz bölünmə',
          ],
          rows: [
            ['Baş verdiyi hüceyrələr', 'Somatik (bədən) hüceyrələri', 'Cinsiyyət vəzisinin başlanğıc hüceyrələri'],
            ['Bölünmələrin sayı', '1 ardıcıl bölünmə', '2 ardıcıl bölünmə (Meyoz I və II)'],
            ['Yaranan qız hüceyrə sayı', '2 hüceyrə', '4 hüceyrə'],
            ['Xromosom dəstinin dəyişməsi', '2n → 2n (dəyişmir)', '2n → n (2 dəfə azalır)'],
            ['Krossinqover (gen mübadiləsi)', 'Baş vermir', 'Profaza I-də baş verir'],
          ],
        },
        subQuestions: [
          '1) İnsanın somatik hüceyrəsində 46 xromosom (2n=46) varsa, mitoz və meyoz bölünmə nəticəsində yaranan hüceyrələrdə neçə xromosom olar?',
          '2) Meyoz bölünmədə krossinqoverin bioloji əhəmiyyətini izah edin.',
        ],
        expectedAnswer:
          '1) Mitoz nəticəsində yaranan somatik hüceyrələrdə 46 xromosom (2n), meyoz nəticəsində yaranan qametlərdə isə 23 xromosom (n) olur. 2) Krossinqover homoloji xromosomlar arasında gen mübadiləsi apararaq qametlərdə yeni gen kombinasiyaları yaradır və irsi müxtəlifliyi təmin edir.',
        rubricSteps: [
          { criterion: 'Mitoz (46) və meyoz (23) xromosom sayını düzgün hesablayır', points: 40 },
          { criterion: 'Krossinqoverin kombinasiyalı dəyişkənlik və təkamül əhəmiyyətini izah edir', points: 60 },
        ],
      },
      {
        id: 'b9-q2',
        type: 'mcq',
        difficulty: 2,
        standardCode: '1.2.1',
        prompt:
          'Zülal sintezi zamanı nüvədə DNT molekulunun bir zənciri əsasında məlumat RNT-sinin (mRNT) sintez olunması prosesi necə adlanır və hansı orqanoiddə/strukturdа baş verir?',
        visual: {
          type: 'diagram',
          diagramKind: 'cell_structure',
          title: 'Zülal biosintezi mərhələləri (Mərkəzi doqma)',
          nodes: [
            { id: 'dna', label: 'DNT (Nüvə)', sublabel: 'Replikasiya (S-faza)' },
            { id: 'mrna', label: 'mRNT (Transkripsiya)', sublabel: 'Nüvədə sintez' },
            { id: 'ribo', label: 'Ribosom (Translyasiya)', sublabel: 'Sitoplazma' },
            { id: 'prot', label: 'Polipeptid (Zülal)', sublabel: 'Amin turşuları' },
          ],
          caption: 'Sxem 1. Genetik informasiyanın ötürülmə ardıcıllığı',
        },
        options: [
          'Transkripsiya — nüvədə',
          'Translyasiya — ribosomda',
          'Replikasiya — mitoxondridə',
          'Denaturasiya — Holci aparatında',
          'Krossinqover — lizosomda',
        ],
        correctOptionIndex: 0,
      },
      {
        id: 'b9-q3',
        type: 'open_situation',
        difficulty: 4,
        standardCode: '3.1.2',
        prompt:
          'Noxud bitkisində sarı toxum (A) yaşıl toxuma (a), hamar səth (B) qırışıq səthə (b) dominantlıq edir. İki diheteroziqot (AaBb × AaBb) bitkinin çarpazlaşdırılmasından alınan Pennet cədvəli və nisbətləri təhlil edin.',
        visual: {
          type: 'diagram',
          diagramKind: 'pennett_square',
          title: 'Dihibrid çarpazlaşma üzrə Mendel nisbəti (AaBb × AaBb)',
          nodes: [
            { id: 'p', label: 'Valideynlər (P)', sublabel: 'AaBb × AaBb' },
            { id: 'g', label: 'Qamet tipləri', sublabel: 'AB, Ab, aB, ab' },
            { id: 'f1', label: 'Sarı, hamar (A_B_)', sublabel: '9/16 (56.25%)' },
            { id: 'f2', label: 'Sarı, qırışıq (A_bb)', sublabel: '3/16 (18.75%)' },
            { id: 'f3', label: 'Yaşıl, hamar (aaB_)', sublabel: '3/16 (18.75%)' },
            { id: 'f4', label: 'Yaşıl, qırışıq (aabb)', sublabel: '1/16 (6.25%)' },
          ],
          caption: 'Pennet sxemi: F₂ nəslində fenotip parçalanması 9:3:3:1',
        },
        subQuestions: [
          '1) F₂ nəslində cəmi 320 toxum alınmışdırsa, onlardan təxminən neçəsi sarı-hamar və neçəsi yaşıl-qırışıq olar?',
          '2) Bu nəticə Mendelin hansı qanununu təsdiqləyir?',
        ],
        expectedAnswer:
          '1) Sarı-hamar toxumlar 9/16 hissədir: 320 × (9/16) = 180 ədəd. Yaşıl-qırışıq toxumlar 1/16 hissədir: 320 × (1/16) = 20 ədəd. 2) Bu nəticə Mendelin III qanununu — əlamətlərin sərbəst paylanması qanununu təsdiqləyir.',
        rubricSteps: [
          { criterion: 'Sarı-hamar (180) və yaşıl-qırışıq (20) toxum sayını düzgün hesablayır', points: 60 },
          { criterion: 'Mendelin III qanununu (sərbəst paylanma) düzgün adlandırır', points: 40 },
        ],
      },
      {
        id: 'b9-q4',
        type: 'mcq',
        difficulty: 3,
        standardCode: '3.2.1',
        prompt:
          'İnsanda ABO qan qrupları üzrə irsiyyət cədvəlinə əsasən II qrup (IᴬI⁰) ana ilə III qrup (IᴮI⁰) atanın övladlarında hansı qan qruplarının yaranması mümkündür?',
        visual: {
          type: 'table',
          title: 'ABO qan qrupları üzrə genotip və fenotip cədvəli',
          headers: ['Qan qrupu', 'Mümkün genotiplər', 'Allel qarşılıqlı təsiri'],
          rows: [
            ['I (O)', 'I⁰I⁰', 'Tam resessiv'],
            ['II (A)', 'IᴬIᴬ, IᴬI⁰', 'Iᴬ dominantdır I⁰ üzərində'],
            ['III (B)', 'IᴮIᴮ, IᴮI⁰', 'Iᴮ dominantdır I⁰ üzərində'],
            ['IV (AB)', 'IᴬIᴮ', 'Kodominantlıq'],
          ],
        },
        options: [
          'Bütün dörd qan qrupu (I, II, III, IV) mümkündür',
          'Yalnız II və III qan qrupları mümkündür',
          'Yalnız IV qan qrupu mümkündür',
          'Yalnız I və IV qan qrupları mümkündür',
          'Yalnız I qan qrupu mümkündür',
        ],
        correctOptionIndex: 0,
      },
      {
        id: 'b9-q5',
        type: 'open_situation',
        difficulty: 4,
        standardCode: '5.1.2',
        prompt:
          'Qrafikdə qapalı ekosistemdəki gəmirici populyasiyasının sayının illər üzrə dinamikası göstərilmişdir. Qrafiki analiz edərək suallara cavab verin.',
        visual: {
          type: 'chart',
          chartType: 'line',
          title: 'Populyasiya sayının zamandan asılı dinamikası',
          xLabel: 'Müşahidə ili',
          yLabel: 'Fərdlərin sayı (min ədəd)',
          data: [
            { label: '2020', value: 12 },
            { label: '2021', value: 28 },
            { label: '2022', value: 64 },
            { label: '2023', value: 58 },
            { label: '2024', value: 24 },
            { label: '2025', value: 30 },
          ],
        },
        subQuestions: [
          '1) Populyasiyanın sıxlığı hansı ildə maksimum həddə çatmışdır?',
          '2) 2022–2024-cü illər arasında populyasiya sayının kəskin azalmasına səbəb ola biləcək iki ekoloji amili qeyd edin.',
        ],
        expectedAnswer:
          '1) 2022-ci ildə populyasiya 64 min fərdlə maksimum həddə çatmışdır. 2) Yırtıcıların (tülkü, bayquş) sayının artması, qida ehtiyatının tükənməsi, yoluxucu xəstəliklərin yayılması və ya sərt iqlim şəraiti azalmaya səbəb ola bilər.',
        rubricSteps: [
          { criterion: 'Maksimum ili (2022) və dəyəri (64 min) düzgün göstərir', points: 40 },
          { criterion: 'Ən azı iki real biotik və ya abiotik məhdudlaşdırıcı amil göstərir', points: 60 },
        ],
      },
      {
        id: 'b9-q6',
        type: 'matching',
        difficulty: 2,
        standardCode: '5.2.1',
        prompt:
          'Orqanizmdə sinir və endokrin (humoral) tənzimləmə xüsusiyyətlərini uyğunlaşdırın:',
        matchingLeft: [
          { id: '1', prompt: 'Sinir tənzimləməsi' },
          { id: '2', prompt: 'Endokrin (humoral) tənzimləmə' },
          { id: '3', prompt: 'Hipotalamus-hipofiz sistemi' },
        ],
        matchingRight: [
          { key: 'a', text: 'Qan vasitəsilə hormonlarla ötürülür, yavaş başlayır, uzunmüddətlidir' },
          { key: 'b', text: 'Sinir və endokrin sistemlər arasında əlaqələndirici mərkəzdir' },
          { key: 'c', text: 'Sinir impulsları ilə saniyədə onlarla metr sürətlə ötürülür, qısamüddətlidir' },
          { key: 'd', text: 'Yalnız bitkilərdə fotosintezi tənzimləyir' },
        ],
        matchingAnswers: { '1': 'c', '2': 'a', '3': 'b' },
      },
      {
        id: 'b9-q7',
        type: 'true_false',
        difficulty: 1,
        standardCode: '1.1.2',
        prompt:
          'RNT molekulunun tərkibində azotlu əsaslardan Timin (T) yerinə Urasil (U) iştirak edir.',
        trueFalseAnswer: true,
        trueFalseExplanation:
          'Doğrudur. DNT-də A, T, G, C; RNT-də isə A, U, G, C azotlu əsasları mövcuddur.',
      },
      {
        id: 'b9-q8',
        type: 'fill_blank',
        difficulty: 2,
        standardCode: '3.1.1',
        prompt:
          'Monohibrid çarpazlaşma qaydasına əsasən cümləni tamamlayın:',
        fillBlankText:
          'İki heteroziqot (Aa × Aa) fərdin çarpazlaşması zamanı F₂ nəslində fenotipcə ___ , genotipcə isə ___ nisbətində parçalanma müşahidə olunur.',
        wordBank: ['3:1', '1:2:1', '9:3:3:1', '1:1'],
        fillBlankAnswers: ['3:1', '1:2:1'],
      },
      {
        id: 'b9-q9',
        type: 'mcq',
        difficulty: 2,
        standardCode: '4.1.2',
        prompt:
          'Balinanın üzgəci, yarasanın qanadı və insanın əli mənşəcə eyni olub müxtəlif funksiyalar yerinə yetirir. Bu orqanlar təkamül baxımından necə adlanır?',
        options: [
          'Homoloji orqanlar',
          'Analoji orqanlar',
          'Rudimentlər',
          'Atavizmlər',
          'Qametlər',
        ],
        correctOptionIndex: 0,
      },
      {
        id: 'b9-q10',
        type: 'true_false',
        difficulty: 2,
        standardCode: '2.1.2',
        prompt:
          'Mitoz bölünmənin metafaza mərhələsində xromosomlar hüceyrənin ekvator müstəvisində düzülür.',
        trueFalseAnswer: true,
        trueFalseExplanation:
          'Doğrudur. Metafazada maksimum spirallaşmış xromosomlar ekvator müstəvisində metafaza lövhəsi əmələ gətirir.',
      },
      {
        id: 'b9-q11',
        type: 'fill_blank',
        difficulty: 3,
        standardCode: '1.1.1',
        prompt:
          'Hüceyrədə maddələr və enerji mübadiləsinə dair cümlədəki boşluqları doldurun:',
        fillBlankText:
          'Hüceyrənin enerji stansiyası adlanan ___ orqanoidində üzvi maddələrin oksigenli parçalanması nəticəsində əsas enerji daşıyıcısı olan ___ molekulları sintez olunur.',
        wordBank: ['mitoxondri', 'ATF', 'ribosom', 'DNT'],
        fillBlankAnswers: ['mitoxondri', 'ATF'],
      },
      {
        id: 'b9-q12',
        type: 'mcq',
        difficulty: 3,
        standardCode: '1.2.1',
        prompt:
          'DNT zəncirinin bir hissəsində nukleotid ardıcıllığı A-T-G-C-C-A şəklindədirsə, onun əsasında sintez olunan mRNT zəncirinin nukleotid ardıcıllığı necə olacaqdır?',
        options: [
          'U-A-C-G-G-U',
          'T-A-C-G-G-T',
          'A-U-G-C-C-A',
          'U-T-C-G-G-U',
          'C-G-A-T-T-C',
        ],
        correctOptionIndex: 0,
      },
    ],
  },

  // =========================================================================
  // ƏLAVƏ HAZIR DƏSTƏK BAZALARI (Azərbaycan dili, Riyaziyyat, Fizika, Kimya və s.)
  // =========================================================================
  {
    grade: 6,
    subject: 'Azərbaycan dili',
    units: [
      {
        id: 'az-6-u1',
        title: 'Morfologiya: İsim və Sifət',
        standards: ['2.1.1', '4.1.1', '4.1.2'],
        factualSummary:
          'İsim əşyanın adını bildirir (kim? nə? hara?). Quruluşca sadə, düzəltmə və mürəkkəb olur; hallanır və mənsubiyyətə görə dəyişir. Sifət əşyanın əlamət və keyfiyyətini bildirir, adi, azaltma və çoxaltma dərəcələrinə malikdir.',
        keyFacts: [
          'İsmin 6 halı vardır: adlıq, yiyəlik, yönlük, təsirlik, yerlik, çıxışlıq.',
          'Sifətin çoxaltma dərəcəsi morfoloji (-ca, -rak və s. / m, p, r, s samitləri) və sintaktik (ən, lap, olduqca) üsulla düzəlir.',
        ],
      },
      {
        id: 'az-6-u2',
        title: 'Mətnin məzmunu və nitq mədəniyyəti',
        standards: ['1.1.1', '2.2.2', '3.1.1'],
        factualSummary:
          'Bədii və publisistik mətnlərdə əsas ideya, obrazların xarakteri və sözlərin məcazi mənası müəyyənləşdirilir. Frazeoloji birləşmələr sabit söz birləşməsi olub məcazi məna daşıyır.',
        keyFacts: [
          'Məcazi mənalı sözlər bədii təsvir vasitələrində (epitet, metafora) əsas rol oynayır.',
        ],
      },
    ],
    questions: [
      {
        id: 'az6-q1',
        type: 'mcq',
        difficulty: 1,
        standardCode: '4.1.1',
        prompt: 'Hansı cərgədəki bütün isimlər quruluşca düzəltmədir?',
        options: [
          'dənizçi, kitabxana, dostluq',
          'məktəb, çiçək, günəşli',
          'dəmiryol, yazıçı, qələm',
          'bağban, ağac, evcik',
          'gülüş, qızılı, su',
        ],
        correctOptionIndex: 0,
      },
      {
        id: 'az6-q2',
        type: 'matching',
        difficulty: 2,
        standardCode: '4.1.2',
        prompt: 'Sifətin dərəcələri ilə nümunələri uyğunlaşdırın:',
        matchingLeft: [
          { id: '1', prompt: 'Adi dərəcə' },
          { id: '2', prompt: 'Azaltma dərəcəsi' },
          { id: '3', prompt: 'Çoxaltma dərəcəsi' },
        ],
        matchingRight: [
          { key: 'a', text: 'sapsarı, ən gözəl' },
          { key: 'b', text: 'sarışın, ağımtıl' },
          { key: 'c', text: 'sarı, geniş, uca' },
          { key: 'd', text: 'beşinci, onlarla' },
        ],
        matchingAnswers: { '1': 'c', '2': 'b', '3': 'a' },
      },
      {
        id: 'az6-q3',
        type: 'true_false',
        difficulty: 1,
        standardCode: '4.1.1',
        prompt: '"Yarışda birinciliyi qazandıq" cümləsində "birinciliyi" sözü saydır.',
        trueFalseAnswer: false,
        trueFalseExplanation: 'Yanlışdır. "-lik" şəkilçisi qəbul etdiyi üçün isimləşmiş (düzəltmə isim) sözdür.',
      },
      {
        id: 'az6-q4',
        type: 'fill_blank',
        difficulty: 2,
        standardCode: '2.1.1',
        prompt: 'Boşluqları uyğun dilçilik terminləri ilə doldurun:',
        fillBlankText:
          'İsmin qrammatik məna növlərinə görə əşyanın başqasına aidliyini bildirən şəkilçilər ___ şəkilçiləri adlanır. Məsələn: "kitabım", "məktəbiniz".',
        wordBank: ['mənsubiyyət', 'hal', 'cəm', 'şəxs'],
        fillBlankAnswers: ['mənsubiyyət'],
      },
      {
        id: 'az6-q5',
        type: 'open_situation',
        difficulty: 3,
        standardCode: '2.2.2',
        prompt:
          'Mətndə verilmiş frazeoloji birləşməni təhlil edin: "Usta işini o qədər səliqəli gördü ki, bütün kəndin gözünə girdi."',
        subQuestions: [
          '1) Cümlədəki frazeoloji birləşməni müəyyən edin və mənasını izah edin.',
          '2) Həmin frazeoloji birləşməyə antonim olan bir ifadə yazın.',
        ],
        expectedAnswer:
          '1) "Gözünə girmək" — rəğbət qazanmaq, bəyənilmək mənasındadır. 2) Antonimi: "gözündən düşmək".',
        rubricSteps: [
          { criterion: 'Frazeoloji birləşməni və mənasını düzgün müəyyən edir', points: 60 },
          { criterion: 'Düzgün antonim frazeoloji birləşmə göstərir', points: 40 },
        ],
      },
    ],
  },
  {
    grade: 6,
    subject: 'Riyaziyyat',
    units: [
      {
        id: 'riy-6-u1',
        title: 'Adi və onluq kəsrlər, Nisbət və Faiz',
        standards: ['1.1.1', '1.2.2', '1.2.4'],
        factualSummary:
          'Kəsrlərin müqayisəsi, toplanması, çıxılması, vurulması və bölünməsi. Tənasübün əsas xassəsi (kənar hədlərin hasili orta hədlərin hasilinə bərabərdir). Faiz ədədin yüzdə bir hissəsidir.',
        keyFacts: [
          'a/b = c/d tənasübündə a·d = b·c',
          'Ədədin p%-ni tapmaq üçün ədədi p/100-ə vurmaq lazımdır.',
        ],
      },
    ],
    questions: [
      {
        id: 'r6-q1',
        type: 'mcq',
        difficulty: 1,
        standardCode: '1.2.2',
        prompt: '120 ədədinin 25%-i neçəyə bərabərdir?',
        options: ['30', '25', '40', '45', '20'],
        correctOptionIndex: 0,
      },
      {
        id: 'r6-q2',
        type: 'open_situation',
        difficulty: 3,
        standardCode: '1.2.4',
        prompt:
          'Dairəvi diaqramda məktəb kitabxanasındakı 800 kitabın bölmələr üzrə faiz paylanması verilmişdir. Diaqrama əsasən hesablamalar aparın.',
        visual: {
          type: 'chart',
          chartType: 'pie',
          title: 'Kitabxana fondunun paylanması (%)',
          xLabel: 'Bölmə',
          yLabel: 'Faiz',
          data: [
            { label: 'Bədii ədəbiyyat', value: 45 },
            { label: 'Dərsliklər', value: 30 },
            { label: 'Elmi-kütləvi', value: 15 },
            { label: 'Lüğətlər', value: 10 },
          ],
        },
        subQuestions: [
          '1) Kitabxanada neçə ədəd elmi-kütləvi kitab var?',
          '2) Bədii ədəbiyyat kitablarının sayı dərsliklərdən neçə ədəd çoxdur?',
        ],
        expectedAnswer:
          '1) 800 × 15% = 120 kitab. 2) Bədii: 800 × 45% = 360; Dərsliklər: 800 × 30% = 240; Fərq: 360 - 240 = 120 kitab.',
        rubricSteps: [
          { criterion: 'Elmi-kütləvi kitabların sayını (120) düzgün tapır', points: 50 },
          { criterion: 'Bədii və dərslik fərqini (120) düzgün hesablayır', points: 50 },
        ],
      },
      {
        id: 'r6-q3',
        type: 'matching',
        difficulty: 2,
        standardCode: '1.1.1',
        prompt: 'Adi kəsrləri onluq kəsr və faiz ifadələri ilə uyğunlaşdırın:',
        matchingLeft: [
          { id: '1', prompt: '3/4' },
          { id: '2', prompt: '2/5' },
          { id: '3', prompt: '1/8' },
        ],
        matchingRight: [
          { key: 'a', text: '0.4 (40%)' },
          { key: 'b', text: '0.125 (12.5%)' },
          { key: 'c', text: '0.75 (75%)' },
          { key: 'd', text: '0.5 (50%)' },
        ],
        matchingAnswers: { '1': 'c', '2': 'a', '3': 'b' },
      },
      {
        id: 'r6-q4',
        type: 'true_false',
        difficulty: 1,
        standardCode: '1.2.2',
        prompt: '3 : 4 = 9 : 12 ifadəsi doğru tənasübdür.',
        trueFalseAnswer: true,
        trueFalseExplanation: 'Doğrudur, çünki kənar hədlərin hasili (3×12=36) orta hədlərin hasilinə (4×9=36) bərabərdir.',
      },
      {
        id: 'r6-q5',
        type: 'fill_blank',
        difficulty: 2,
        standardCode: '1.1.1',
        prompt: 'Tənasübə aid qaydanı tamamlayın:',
        fillBlankText:
          'İki nisbətin bərabərliyinə ___ deyilir. Tənasübdə kənar hədlərin hasili ___ hasilinə bərabərdir.',
        wordBank: ['tənasüb', 'orta hədlərin', 'fərq', 'cəm'],
        fillBlankAnswers: ['tənasüb', 'orta hədlərin'],
      },
    ],
  },
];

// Fallback unit generator for any grade (1-11) & subject not explicitly listed in BUILTIN_BANKS
export function getSubjectUnits(grade: number, subject: string) {
  const exact = BUILTIN_BANKS.find(
    (b) => b.grade === grade && b.subject === subject
  );
  if (exact) return exact.units;

  const subjectSame = BUILTIN_BANKS.find((b) => b.subject === subject);
  if (subjectSame) {
    return subjectSame.units.map((u) => ({
      ...u,
      id: `${u.id}-g${grade}`,
    }));
  }

  return [
    {
      id: `generic-${grade}-${subject}-u1`,
      title: `${formatGradeLabel(grade)} · ${subject} — I Bölmə (Əsas anlayışlar və bacarıqlar)`,
      standards: ['1.1.1', '1.1.2', '2.1.1'],
      factualSummary: `${formatGradeLabel(grade)} "${subject}" fənni üzrə Azərbaycan Respublikasının dövlət ümumtəhsil kurikulum standartlarına uyğun təlim nəticələri, əsas elmi anlayışlar, tətbiqi tapşırıqlar və təhlil bacarıqları.`,
      keyFacts: [
        `${subject} fənni üzrə əsas məfhumların mənimsənilməsi və tətbiqi.`,
        `Məlumatların cədvəl, qrafik və mətn əsasında təhlil edilməsi.`,
      ],
    },
    {
      id: `generic-${grade}-${subject}-u2`,
      title: `${formatGradeLabel(grade)} · ${subject} — II Bölmə (Tətbiq və təhlil)`,
      standards: ['2.1.2', '3.1.1', '3.2.1'],
      factualSummary: `${formatGradeLabel(grade)} "${subject}" fənninin ikinci bölməsi üzrə praktik məsələlər, məntiqi əlaqələr və qiymətləndirmə standartları.`,
      keyFacts: [
        `Situasiya əsaslı tapşırıqlarda səbəb-nəticə əlaqələrinin qurulması.`,
      ],
    },
  ];
}
