import React, { useState, useEffect, useMemo } from 'react';
import {
  Globe, ShoppingBag, Cpu, Menu, X, FileText, LogOut, Bell,
  Shield, Heart, UserPlus, Send, CheckCircle, Briefcase,
  UserCheck, Vote, Key, Loader2, ArrowRight, Facebook,
  Instagram, Linkedin, Package, Calendar, BookOpen,
  Search, Users2, Wrench, Clock, Zap,
} from 'lucide-react';

// ─── FIREBASE SAFE INIT ───────────────────────────────────────
let FB = { signIn:null, gSignIn:null, out:null, watch:null };
(async()=>{
  try {
    const k = import.meta.env.VITE_FIREBASE_API_KEY;
    if (!k || k==='undefined' || k==='your_api_key_here') return;
    const {initializeApp} = await import('firebase/app');
    const {getAuth,signInWithEmailAndPassword,signInWithPopup,GoogleAuthProvider,onAuthStateChanged,signOut} = await import('firebase/auth');
    const app = initializeApp({ apiKey:k, authDomain:import.meta.env.VITE_FIREBASE_AUTH_DOMAIN, projectId:import.meta.env.VITE_FIREBASE_PROJECT_ID, storageBucket:import.meta.env.VITE_FIREBASE_STORAGE_BUCKET, messagingSenderId:import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID, appId:import.meta.env.VITE_FIREBASE_APP_ID });
    const auth = getAuth(app); const gp = new GoogleAuthProvider();
    FB = { signIn:(e,p)=>signInWithEmailAndPassword(auth,e,p), gSignIn:()=>signInWithPopup(auth,gp), out:()=>signOut(auth), watch:(cb)=>onAuthStateChanged(auth,cb) };
  } catch(e){ console.warn('Firebase non configuré.'); }
})();

// ─── WEBHOOK ─────────────────────────────────────────────────
const HOOK = import.meta.env.VITE_WEBHOOK_URL||'';
const ship = async(d)=>{ if(!HOOK) return; try{ await fetch(HOOK,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...d,ts:new Date().toISOString()})}); }catch(e){} };


// ─── LOGO SVG — FIDÈLE AU NOUVEAU LOGO, ADAPTÉ AUX COULEURS DU SITE ──
// Adapté : rouge #DC2626/#7f1d1d, or #F59E0B/#FCD34D, transparent bg

// ─── LOGO COMPONENTS — MÊME LOGO PNG, FOND BLANC SUPPRIMÉ ─────
// Technique : filtre SVG feColorMatrix qui rend les pixels blancs
// transparents tout en préservant exactement les couleurs rouge/or.
// alpha = 1.5 - 0.5*(R+G+B)  → blanc(1,1,1)=0 | rouge(0.86,.15,.15)=0.92

function LogoFull({ size = 120 }) {
  const w = size;
  const h = Math.round(size * 1.5); // ratio portrait 1024x1536
  return (
    <svg
      width={w}
      height={h}
      viewBox="0 0 1024 1536"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="أحرار الوطن"
      style={{ overflow: 'visible' }}
    >
      <defs>
        {/* Supprime le fond blanc, garde rouge + or intacts */}
        <filter id="lf-nowhite" x="0%" y="0%" width="100%" height="100%"
                colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix"
            values="1 0 0 0 0
                    0 1 0 0 0
                    0 0 1 0 0
                   -0.5 -0.5 -0.5 2 -0.5"/>
        </filter>
        {/* Halo rouge autour du logo pour l'intégration au site */}
        <radialGradient id="lf-halo" cx="50%" cy="35%" r="55%">
          <stop offset="0%" stopColor="#DC2626" stopOpacity="0.18"/>
          <stop offset="100%" stopColor="#DC2626" stopOpacity="0"/>
        </radialGradient>
      </defs>
      {/* Halo d'ambiance rouge (intégration design site) */}
      <ellipse cx="512" cy="520" rx="480" ry="480" fill="url(#lf-halo)"/>
      {/* Logo original, fond blanc rendu transparent */}
      <image
        href="/logo-new.png"
        x="0" y="0"
        width="1024" height="1536"
        filter="url(#lf-nowhite)"
        preserveAspectRatio="xMidYMid meet"
      />
    </svg>
  );
}

// Version icône navbar — recadrage sur l'emblème seul (haut du logo)
function LogoIcon({ size = 36 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="100 0 824 900"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="أحرار الوطن"
      style={{ overflow: 'hidden' }}
    >
      <defs>
        <filter id="li-nowhite" x="0%" y="0%" width="100%" height="100%"
                colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix"
            values="1 0 0 0 0
                    0 1 0 0 0
                    0 0 1 0 0
                   -0.5 -0.5 -0.5 2 -0.5"/>
        </filter>
      </defs>
      <image
        href="/logo-new.png"
        x="0" y="0"
        width="1024" height="1536"
        filter="url(#li-nowhite)"
        preserveAspectRatio="xMidYMin meet"
      />
    </svg>
  );
}

// ─── CONSTANTS ───────────────────────────────────────────────
const GOVS_AR = ['تونس','أريانة','بن عروس','منوبة','بنزرت','نابل','زغوان','باجة','جندوبة','الكاف','سليانة','سوسة','المنستير','المهدية','صفاقس','القيروان','القصرين','سيدي بوزيد','قابس','مدنين','تطاوين','قفصة','توزر','قبلي'];
const GOVS_FR = ['Tunis','Ariana','Ben Arous','Manouba','Bizerte','Nabeul','Zaghouan','Béja','Jendouba','Le Kef','Siliana','Sousse','Monastir','Mahdia','Sfax','Kairouan','Kasserine','Sidi Bouzid','Gabès','Médenine','Tataouine','Gafsa','Tozeur','Kébili'];
const ICONS = { Vote, Cpu, Shield, Globe, Briefcase, ShoppingBag, UserCheck, Heart };

// ─── ACTIONS DATA ─────────────────────────────────────────────
const CATS = {
  ar:[{key:'organize',l:'تنظيم الأنشطة'},{key:'manifestation',l:'في التظاهرات'},{key:'caravane',l:'تنظيم القوافل'},{key:'program',l:'نشر البرنامج'},{key:'debate',l:'النقاش والحوار'},{key:'solidarity',l:'أعمال التضامن'},{key:'online',l:'الفعل الرقمي'},{key:'twitter',l:'على تويتر'},{key:'facebook',l:'على فيسبوك'},{key:'group',l:'إدارة مجموعة'},{key:'finance',l:'الشؤون المالية'},{key:'misc',l:'متنوع'}],
  fr:[{key:'organize',l:'Organiser des actions'},{key:'manifestation',l:'En manifestation'},{key:'caravane',l:'Caravanes'},{key:'program',l:'Faire connaître le programme'},{key:'debate',l:'Discuter et débattre'},{key:'solidarity',l:'Actions de solidarité'},{key:'online',l:'Agir en ligne'},{key:'twitter',l:'Agir sur Twitter'},{key:'facebook',l:'Agir sur Facebook'},{key:'group',l:"Animer un groupe"},{key:'finance',l:'Finances'},{key:'misc',l:'Divers'}],
};
const AX = {
  ar:{
    organize:[{t:'تنظيم حملة قافلة',p:'5 أشخاص',m:'سيارة، طاولات، لافتة، منشورات',d:'3 ساعات'},{t:'طرق الأبواب',p:'2 شخص',m:'منشورات',d:'30 دق - 2 ساعة'},{t:'توزيع المنشورات',p:'2-4 أشخاص',m:'منشورات',d:'30 دق - 2 ساعة'},{t:'تنظيم لقاء مناضلين',p:'3-35 شخص',m:'طاولة، مشروبات',d:'2-3 ساعات'},{t:'لصق الملصقات',p:'2-4 أشخاص',m:'غراء، ملصقات',d:'20 دق - 2 ساعة'},{t:'تنظيم ندوة عامة',p:'+5 أشخاص',m:'مكان، مكبر صوت، شاشة',d:'2-4 ساعات'}],
    manifestation:[{t:'المشاركة في مظاهرة',p:'فردي',m:'لافتة، ماء',d:'2-4 ساعات'},{t:'تصوير وتوثيق الحدث',p:'1-2 شخص',m:'هاتف أو كاميرا',d:'طوال الحدث'},{t:'التنسيق الميداني',p:'3-5 أشخاص',m:'هاتف، صدرية مميزة',d:'طوال الحدث'}],
    caravane:[{t:'قافلة في الأحياء',p:'5-10 أشخاص',m:'سيارات، مكبر صوت، منشورات',d:'3-4 ساعات'},{t:'قافلة في الأسواق',p:'4-8 أشخاص',m:'طاولة، لافتات، منشورات',d:'4-5 ساعات'},{t:'قافلة بين الجهات',p:'+10 أشخاص',m:'حافلة، خيمة، معدات',d:'يوم كامل'}],
    program:[{t:'تقديم البرنامج الجهوي',p:'2-5 أشخاص',m:'بروجكتور، منشورات',d:'1-2 ساعة'},{t:'جلسة إعلامية في المقهى',p:'3-10 أشخاص',m:'منشورات',d:'1 ساعة'},{t:'عرض تقديمي في مدرسة',p:'2 شخص',m:'حاسوب، شاشة',d:'45 دقيقة'}],
    debate:[{t:'نقاش في المقهى',p:'3-10 أشخاص',m:'لا شيء',d:'1-2 ساعة'},{t:'حلقة نقاش منظمة',p:'5-20 شخص',m:'مكان، ورق، أقلام',d:'2-3 ساعات'}],
    solidarity:[{t:'تنظيف حي أو شارع',p:'5-15 شخص',m:'أكياس، قفازات',d:'2-3 ساعات'},{t:'توزيع مساعدات غذائية',p:'3-8 أشخاص',m:'مواد غذائية',d:'2-4 ساعات'},{t:'دعم طلاب في الامتحانات',p:'2-5 أشخاص',m:'لوازم مدرسية',d:'متواصل'}],
    online:[{t:'نشر المحتوى الرقمي',p:'1 شخص',m:'هاتف أو حاسوب',d:'15-30 دقيقة'},{t:'إنشاء محتوى مرئي',p:'1-2 شخص',m:'هاتف، تطبيق مونتاج',d:'1 ساعة'},{t:'بث مباشر ميداني',p:'2 شخص',m:'هاتف، اتصال بالإنترنت',d:'30 دق - 2 ساعة'}],
    twitter:[{t:'حملة هاشتاق منسقة',p:'+10 أشخاص',m:'هاتف أو حاسوب',d:'1 ساعة'},{t:'الرد على الأخبار الخاطئة',p:'1-3 أشخاص',m:'هاتف',d:'15-30 دقيقة'}],
    facebook:[{t:'إدارة صفحة الحزب',p:'1-2 شخص',m:'حاسوب',d:'يومي'},{t:'حملة إعلامية على فيسبوك',p:'2-5 أشخاص',m:'محتوى جاهز',d:'2-3 أيام'}],
    group:[{t:'إدارة مجموعة واتساب محلية',p:'1 مشرف',m:'هاتف',d:'يومي'},{t:'اجتماع أسبوعي للمناضلين',p:'5-20 شخص',m:'مكان اجتماع',d:'1-2 ساعة'}],
    finance:[{t:'حملة تبرعات شعبية',p:'3-5 أشخاص',m:'صندوق تبرعات، وصل',d:'يوم كامل'},{t:'تنظيم بازار خيري',p:'5-10 أشخاص',m:'بضاعة، طاولات',d:'4-6 ساعات'}],
    misc:[{t:'تسجيل شهادات مواطنين',p:'2 شخص',m:'هاتف',d:'1-3 ساعات'},{t:'زيارة عائلات شهداء',p:'3-5 أشخاص',m:'هدية رمزية',d:'1-2 ساعة'}],
  },
  fr:{
    organize:[{t:'Organiser une campagne de caravane',p:'5 personnes min.',m:'Voiture, tables, banderole, tracts',d:'3 heures'},{t:'Porte-à-porte',p:'2 personnes',m:'Tracts',d:'30 min à 2h'},{t:'Distribuer des tracts',p:'2 à 4 personnes',m:'Tracts',d:'30 min à 2h'},{t:'Organiser un apéro militant',p:'3 à 35 personnes',m:'Table, boissons',d:'2 à 3h'},{t:'Coller des affiches',p:'2 à 4 personnes',m:'Colle, affiches',d:'20 min à 2h'},{t:'Organiser une réunion publique',p:'5+ personnes',m:'Salle, micro, écran',d:'2 à 4h'}],
    manifestation:[{t:'Participer à une manifestation',p:'Individuel',m:'Pancarte, eau',d:'2 à 4h'},{t:'Filmer et documenter',p:'1 à 2 personnes',m:'Téléphone ou caméra',d:'Toute la durée'},{t:'Coordination terrain',p:'3 à 5 personnes',m:'Téléphone, chasuble',d:'Toute la durée'}],
    caravane:[{t:'Caravane dans les quartiers populaires',p:'5 à 10 personnes',m:'Voitures, sono, tracts',d:'3 à 4h'},{t:'Caravane aux marchés hebdomadaires',p:'4 à 8 personnes',m:'Table, banderoles, tracts',d:'4 à 5h'},{t:'Caravane inter-régions',p:'10+ personnes',m:'Bus, tente, matériel',d:'Journée complète'}],
    program:[{t:'Présenter le programme régional',p:'2 à 5 personnes',m:'Vidéoprojecteur, tracts',d:'1 à 2h'},{t:'Session info au café',p:'3 à 10 personnes',m:'Tracts',d:'1h'},{t:'Présentation dans une école',p:'2 personnes',m:'Ordinateur, écran',d:'45 min'}],
    debate:[{t:'Débat au café',p:'3 à 10 personnes',m:'Aucun',d:'1 à 2h'},{t:'Table ronde organisée',p:'5 à 20 personnes',m:'Salle, papier, stylos',d:'2 à 3h'}],
    solidarity:[{t:'Nettoyage de quartier',p:'5 à 15 personnes',m:'Sacs, gants',d:'2 à 3h'},{t:'Distribution alimentaire',p:'3 à 8 personnes',m:'Denrées alimentaires',d:'2 à 4h'},{t:'Soutien scolaire',p:'2 à 5 personnes',m:'Fournitures scolaires',d:'Continu'}],
    online:[{t:'Publier du contenu numérique',p:'1 personne',m:'Téléphone ou ordinateur',d:'15 à 30 min'},{t:'Créer du contenu vidéo',p:'1 à 2 personnes',m:'Téléphone, app montage',d:'1h'},{t:'Live streaming terrain',p:'2 personnes',m:'Téléphone, connexion internet',d:'30 min à 2h'}],
    twitter:[{t:'Campagne hashtag coordonnée',p:'10+ personnes',m:'Téléphone ou ordinateur',d:'1h'},{t:'Répondre aux fake news',p:'1 à 3 personnes',m:'Téléphone',d:'15 à 30 min'}],
    facebook:[{t:'Gérer la page du parti',p:'1 à 2 personnes',m:'Ordinateur',d:'Quotidien'},{t:'Campagne de sensibilisation FB',p:'2 à 5 personnes',m:'Contenu prêt',d:'2 à 3 jours'}],
    group:[{t:'Gérer un groupe WhatsApp local',p:'1 modérateur',m:'Téléphone',d:'Quotidien'},{t:'Réunion hebdomadaire des militants',p:'5 à 20 personnes',m:'Salle de réunion',d:'1 à 2h'}],
    finance:[{t:'Collecte de dons populaire',p:'3 à 5 personnes',m:'Tirelire, reçus',d:'Journée complète'},{t:'Organiser un bazar caritatif',p:'5 à 10 personnes',m:'Marchandises, tables',d:'4 à 6h'}],
    misc:[{t:'Recueillir des témoignages citoyens',p:'2 personnes',m:'Téléphone',d:'1 à 3h'},{t:'Visite aux familles de martyrs',p:'3 à 5 personnes',m:'Cadeau symbolique',d:'1 à 2h'}],
  },
};

// ─── TRANSLATIONS ─────────────────────────────────────────────
const T = {
  ar:{
    navFlyers:'طلب منشورات',navEvents:'تنظيم حدث',navGuide:'دليل النضال',
    heroTitle:'أحرار الوطن',heroTagline:'أول ثورة سياسية رقمية',
    heroSub:'لسنا حزباً تقليدياً.. نحن منظومة حكم جديدة: الشعب يكتب برنامجه، يراقبه، ويحاسبه.',
    heroSlogan:'الالتزام الصادق',ctaJoin:'أنضم لأحرار الوطن',ctaProgram:'نكتب برنامج جهتي',
    authBtn:'فضاء المناضلين',loginTitle:'فضاء المناضلين',loginSub:'الولوج الآمن للمنصة السيادية',
    loginBtn:'تسجيل الدخول',googleBtn:'الدخول عبر جوجل',loginErr:'خطأ في الاتصال.',loginPwLabel:'كلمة المرور',loginBack:'العودة',
    sectionTitle:'النظام الجديد - الشعب يحكم',
    sectors:[
      {id:1,ic:'Vote',title:'1. برنامج جهوي تشاركي',intro:'كل جهة تكتب برنامجها الرسمي:',bullets:['مشاكل يحدّدها المواطنون حسب الأولوية','حلول من الميدان يصادق عليها بالتصويت','متابعة التنفيذ مباشرة وشفافة','لوحة متابعة تفاعلية بمؤشرات الأداء'],punch:'الدولة تنفّذ إرادة الشعب.'},
      {id:2,ic:'Cpu',title:'2. ثورة رقمية كاملة',intro:'دولة رقمية = نهاية الإهانة الإدارية',bullets:['حساب مواطن موحّد بجميع الإدارات','لا ورق، لا طوابير، متابعة مباشرة','تقييم علني للإدارات والموظفين','تتبّع كامل للموازنات عبر بلوك تشين'],punch:'الفساد يصبح مرئيًا وغير ممكن.'},
      {id:3,ic:'Shield',title:'3. الأمن الذكي والمواطِني',intro:'وزارة الداخلية تتعاون مع المواطنين:',bullets:['PNSA: دمج البيانات، تحليل تنبؤي','تطبيق الأمن 360°: تبليغ فوري','لوحة متابعة علنية للفرق الأمنية','كاميرات جسدية للشرطة'],punch:'أمن وطني يحكمه المواطنون.'},
      {id:4,ic:'Globe',title:'4. تونس حلقة وصل 2035',intro:'تونس حلقة وصل اقتصادية استراتيجية:',bullets:['منصات لوجستية ومناطق ابتكار رقمي','ممرات التجارة الإلكترونية','مشاريع جهوية بمشاركة المواطنين','طموح 2035: تحول رقمي شامل'],punch:'تونس مركزاً استراتيجياً نحو 2035.'},
      {id:5,ic:'Briefcase',title:'5. التشغيل: لا إقصاء',intro:'تحويل البطالة إلى فرص:',bullets:['قطب تشغيل رقمي جهوي','مطابقة ذكية بالذكاء الاصطناعي','تكوين سريع وممول للنساء والشباب','الدولة محاسبة على النتائج'],punch:'البطالة مؤشر للمسؤولية السياسية.'},
      {id:6,ic:'ShoppingBag',title:'6. التجارة الإلكترونية',intro:'bii3.com محرك التجارة المواطِنة:',bullets:['سوق رقمية وطنية لجميع المنتجين','واجهة للمناطق المهمشة','تتبع سلاسل القيمة عبر البلوك تشين','تصدير رقمي آمن عالمي'],punch:'bii3.com يحوّل كل منتج إلى سفير.'},
      {id:7,ic:'UserCheck',title:'7. الحوكمة والمسؤولية',intro:'المندوبون خدمة عامة قابلة للقياس:',bullets:['تقييم علني بالملفات المحلَّة','رضا المواطنين كمعيار للبقاء','مشاركة النساء في كل التشاورات','تقارير حية على كل إجراء'],punch:'السلطة مرتبطة بالأداء الفعلي.'},
      {id:8,ic:'Heart',title:'8. المرأة: قلب التحول',intro:'لا سيادة إلا بطاقة المرأة الكاملة:',bullets:['تمثيل مضمون في المجالس','وصول مباشر لـ bii3.com وتمويل','برامج إرشاد في المهارات الرقمية','تطبيق تبليغ لحماية الحقوق'],punch:'المرأة فاعلة ومستفيدة مباشرة.'},
    ],
    finalTitle:'« المواطنون في القيادة »',
    finalContent:'هذا الحراك للمواطنين الذين يريدون استعادة السلطة الحقيقية وتغيير جهتهم.',
    finalBullets:['شارك في كتابة تاريخ جهتك.','كن فاعلًا في الثورة الرقمية.'],
    finalBtn:'ابدأ الآن',
    formTitle:'طلب انضمام وصياغة البرنامج الجهوي',formOk:'تم استلام طلبك! تونس الغد تبدأ بك.',
    fn:'الاسم',ln:'اللقب',ph:'الهاتف',em:'البريد الإلكتروني',
    gv:'الولاية',ct:'المدينة',jb:'المهنة',sc:'المستوى الدراسي',
    nd:'احتياجات مدينتك؟',mt:'هل تشارك في الاجتماعات؟',ys:'نعم',no:'لا',
    ad:'عنوان التوصيل',qt:'الكمية',ms:'ملاحظات',
    evN:'اسم الحدث',evT:'نوع الحدث',evD:'تاريخ الحدث',evDs:'وصف الحدث',evP:'عدد المشاركين',
    sj:'إرسال طلب الانضمام',sf:'إرسال الطلب',se:'إرسال المقترح',sc2:'تأكيد المشاركة',
    flyT:'طلب منشورات',flySb:'اطلب منشوراتك لحملاتك الميدانية',flyCt:'اطلب الآن',flyOk:'تم استلام طلبك! سيتواصل معك الفريق.',
    evtT:'اقتراح حدث شعبي',evtSb:'نظّم حدثاً في جهتك وكن عنصراً في التغيير',evtCt:'اقترح حدثاً',evtOk:'مقترح حدثك وصلنا! سيتابع معك المسؤول الجهوي.',
    evtTypes:['تنظيف بيئي','اجتماع مفتوح','توعية وتحسيس','قافلة تضامن','نشاط شبابي','أخرى'],
    gdT:'دليل العمل الميداني',gdSb:'بطاقات عملية لكل مناضل',gdSr:'ابحث عن نشاط...',
    gdPe:'الأشخاص',gdMa:'المعدات',gdDu:'المدة',gdEn:'أشارك في هذا النشاط',
    gdCT:'تأكيد المشاركة',gdCS:'أترك بياناتك للتنسيق مع الفريق',
    nlT:'النشرة الإخبارية',nlSb:'كن أول من يتلقى تحديثات الثورة الرقمية.',nlPh:'بريدك الإلكتروني',nlBt:'اشترك الآن',
    appName:'أحرار الوطن',slogan:'الالتزام الصادق',connected:'متصل',
  },
  fr:{
    navFlyers:'Commander des flyers',navEvents:'Organiser un événement',navGuide:'Guide militant',
    heroTitle:'LES LIBRES DE LA NATION',heroTagline:'La première révolution politique numérique',
    heroSub:"Ce n'est pas un parti traditionnel. C'est un nouveau système : le peuple écrit son programme, le contrôle et le sanctionne.",
    heroSlogan:"L'Engagement Sincère",ctaJoin:'Je rejoins Les Libres de la Nation',ctaProgram:'Écrire le programme de ma région',
    authBtn:'Espace Militant',loginTitle:'Espace Militant',loginSub:'Accès sécurisé à la plateforme souveraine',
    loginBtn:'Se connecter',googleBtn:'Connexion avec Google',loginErr:'Erreur de connexion. Vérifiez vos identifiants.',loginPwLabel:'Mot de passe',loginBack:'Retour',
    sectionTitle:'LE NOUVEAU SYSTÈME — LE PEUPLE GOUVERNE',
    sectors:[
      {id:1,ic:'Vote',title:'1. Programme participatif',intro:'Chaque région construit son programme :',bullets:['Problèmes identifiés par les citoyens','Solutions locales validées par vote public','Suivi de mise en œuvre transparent','Budget régional avec indicateurs'],punch:"L'État exécute ce que le peuple décide."},
      {id:2,ic:'Cpu',title:'2. Révolution numérique totale',intro:"État 100% digital = Fin de l'humiliation",bullets:['Compte Citoyen Unique connecté','Zéro papier, suivi direct en ligne','Évaluation publique des services','Traçabilité blockchain des budgets'],punch:'La corruption devient impossible.'},
      {id:3,ic:'Shield',title:'3. La sécurité citoyenne',intro:'Le Ministère collabore avec les citoyens :',bullets:['Plateforme PNSA : IA prédictive',"Application Sécurité 360° : signalement",'Tableau de bord public par brigade','Bodycams pour chaque intervention'],punch:'Ministère et citoyens gouvernent ensemble.'},
      {id:4,ic:'Globe',title:'4. Économie : Tunisie Hub 2035',intro:'La Tunisie devient un hub visionnaire :',bullets:['Hubs logistiques et innovation connectés',"Corridors e-commerce : faciliter l'export",'Projets locaux co-conçus','Ambition 2035 : Transformation durable'],punch:'La Tunisie devient carrefour futuriste.'},
      {id:5,ic:'Briefcase',title:'5. Emploi & Jeunesse : Zéro exclusion',intro:'Objectif : Aucun jeune ni femme exclu',bullets:['Pôle emploi numérique régional dédié','Matching intelligent IA vers les métiers','Formations accélérées avec quotas femmes',"Obligation de résultat de l'État"],punch:'Le chômage devient une responsabilité politique.'},
      {id:6,ic:'ShoppingBag',title:'6. Commerce électronique',intro:"bii3.com moteur de l'export international :",bullets:['Marketplace nationale : producteurs inclus','Vitrine des régions oubliées','Traçabilité totale blockchain','Export digital sécurisé direct'],punch:'bii3.com transforme chaque produit en ambassadeur.'},
      {id:7,ic:'UserCheck',title:'7. Gouvernance & Redevabilité',intro:'Des délégués mesurables par les citoyens :',bullets:['Score de résolution des problèmes locaux','Satisfaction citoyenne via vote direct','Inclusion des femmes dans chaque décision','Reporting temps réel sur blockchain'],punch:'Pouvoir conditionné par la performance réelle.'},
      {id:8,ic:'Heart',title:"8. Femmes : Cœur de la transformation",intro:'La souveraineté par le potentiel féminin :',bullets:['Représentation garantie aux conseils locaux','Accès bii3.com et micro-finance dédié','Mentorat leadership technologique','Protection & signalement des violences'],punch:'Actrice, décideuse et bénéficiaire directe.'},
    ],
    finalTitle:'« Citoyens aux commandes »',
    finalContent:"Ce mouvement n'est pas pour ceux qui regardent. Il est pour les citoyens qui veulent transformer leur territoire.",
    finalBullets:["Participe à l'écriture de l'histoire de ta région.",'Deviens acteur de la révolution numérique.'],
    finalBtn:'Commencer maintenant',
    formTitle:'Adhésion et Programme Régional',formOk:'Candidature reçue. La révolution commence avec vous !',
    fn:'Prénom',ln:'Nom',ph:'Téléphone',em:'E-mail',
    gv:'Gouvernorat',ct:'Ville / Délégation',jb:'Métier / Spécialité',sc:'Niveau scolaire',
    nd:'Quels sont les besoins de votre ville ?',mt:'Souhaitez-vous participer aux réunions ?',ys:'Oui',no:'Non',
    ad:'Adresse de livraison',qt:'Quantité de flyers',ms:'Message / Remarques',
    evN:"Nom de l'événement",evT:"Type d'événement",evD:"Date de l'événement",evDs:"Description de l'événement",evP:'Nombre de participants attendus',
    sj:'Envoyer ma demande',sf:'Envoyer la commande',se:'Envoyer la proposition',sc2:'Confirmer ma participation',
    flyT:'Commander des flyers',flySb:'Commandez vos flyers pour vos campagnes de terrain',flyCt:'Commander maintenant',flyOk:"Commande reçue ! L'équipe vous contactera très prochainement.",
    evtT:'Proposer un événement populaire',evtSb:'Organisez un événement dans votre région',evtCt:'Proposer un événement',evtOk:'Votre proposition a bien été reçue !',
    evtTypes:['Nettoyage environnemental','Réunion publique','Sensibilisation','Caravane de solidarité','Activité jeunesse','Autre'],
    gdT:"Guide de l'action militante",gdSb:'Fiches pratiques pour chaque militant',gdSr:'Rechercher une action...',
    gdPe:'Personnes',gdMa:'Matériel',gdDu:'Durée',gdEn:'Je participe à cette action',
    gdCT:'Confirmer la participation',gdCS:'Laissez vos coordonnées pour la coordination',
    nlT:'Newsletter',nlSb:'Recevez les dernières mises à jour de la révolution numérique.',nlPh:'Votre adresse e-mail',nlBt:"S'inscrire",
    appName:'Les Libres de la Nation',slogan:"L'Engagement Sincère",connected:'Connecté',
  },
};

// ─── SHARED UI ────────────────────────────────────────────────
const IC = 'w-full h-11 bg-white/5 border border-white/5 px-4 rounded-xl focus:border-red-600 outline-none text-xs font-bold text-white transition-all';
const SC = 'w-full h-11 bg-neutral-800 border border-white/5 px-4 rounded-xl focus:border-red-600 outline-none text-xs font-bold text-white transition-all appearance-none';

const F = ({label,children})=>(<div className="space-y-1"><label className="block text-[9px] font-black uppercase text-white/30 px-1">{label}</label>{children}</div>);
const Btn = ({loading,label})=>(<button type="submit" disabled={loading} className="w-full py-3 mt-2 bg-red-600 text-white rounded-xl font-black uppercase text-xs hover:bg-white hover:text-red-950 transition-all shadow-xl flex items-center justify-center gap-2 disabled:opacity-60">{loading?<Loader2 size={16} className="animate-spin"/>:<Send size={14}/>} {label}</button>);
const OK = ({msg})=>(<div className="flex flex-col items-center justify-center text-center py-16"><CheckCircle size={48} className="text-green-500 mb-6 animate-bounce"/><p className="text-xs text-white/50 max-w-xs leading-relaxed">{msg}</p></div>);

function Mdl({title,sub,onClose,children}) {
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/95 backdrop-blur-md" onClick={onClose}/>
      <div className="relative w-full max-w-xl bg-neutral-900 border border-white/10 rounded-3xl shadow-2xl overflow-hidden max-h-[95vh] flex flex-col">
        <div className="px-6 py-4 border-b border-white/5 flex justify-between items-center shrink-0" style={{background:'rgba(255,255,255,0.05)'}}>
          <div><h2 className="text-sm font-black italic uppercase text-white">{title}</h2>{sub&&<p className="text-[9px] text-white/30 mt-0.5">{sub}</p>}</div>
          <button onClick={onClose} className="p-1.5 hover:bg-white/10 rounded-full text-white/40 transition-colors"><X size={20}/></button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
}

// ─── FORMS ────────────────────────────────────────────────────
function JoinForm({t,lang,onClose}) {
  const [ok,setOk]=useState(false);const [ld,setLd]=useState(false);
  const govs=lang==='ar'?GOVS_AR:GOVS_FR;
  const sub=async(e)=>{e.preventDefault();setLd(true);await ship({type:'join',lang,...Object.fromEntries(new FormData(e.target))});setLd(false);setOk(true);setTimeout(()=>{setOk(false);onClose();},3500);};
  return <Mdl title={t.formTitle} onClose={onClose}>{ok?<OK msg={t.formOk}/>:(
    <form onSubmit={sub} className="space-y-4">
      <div className="grid grid-cols-2 gap-4"><F label={t.fn}><input name="firstName" type="text" required className={IC} placeholder={t.fn}/></F><F label={t.ln}><input name="lastName" type="text" required className={IC} placeholder={t.ln}/></F></div>
      <div className="grid grid-cols-2 gap-4"><F label={t.em}><input name="email" type="email" required className={IC} placeholder="email@..."/></F><F label={t.ph}><input name="phone" type="tel" required className={IC} placeholder="+216..."/></F></div>
      <div className="grid grid-cols-2 gap-4"><F label={t.gv}><select name="gov" required className={SC}><option value="">--</option>{govs.map(g=><option key={g} value={g}>{g}</option>)}</select></F><F label={t.ct}><input name="city" type="text" required className={IC} placeholder={t.ct}/></F></div>
      <div className="grid grid-cols-2 gap-4"><F label={t.jb}><input name="job" type="text" required className={IC} placeholder={t.jb}/></F><F label={t.sc}><input name="school" type="text" required className={IC} placeholder={t.sc}/></F></div>
      <F label={t.nd}><textarea name="needs" rows="2" required className={`${IC} h-auto py-3 resize-none`} placeholder={t.nd}/></F>
      <div className="p-4 rounded-xl border border-white/5" style={{background:'rgba(255,255,255,0.05)'}}>
        <p className="text-[9px] font-black uppercase text-red-500 mb-3">{t.mt}</p>
        <div className="flex gap-6">
          <label className="flex items-center gap-2 cursor-pointer text-[10px] font-bold text-white/60"><input type="radio" name="meeting" value="yes" required className="accent-red-600"/>{t.ys}</label>
          <label className="flex items-center gap-2 cursor-pointer text-[10px] font-bold text-white/60"><input type="radio" name="meeting" value="no" className="accent-red-600"/>{t.no}</label>
        </div>
      </div>
      <Btn loading={ld} label={t.sj}/>
    </form>
  )}</Mdl>;
}

function FlyerForm({t,lang,onClose}) {
  const [ok,setOk]=useState(false);const [ld,setLd]=useState(false);
  const govs=lang==='ar'?GOVS_AR:GOVS_FR;
  const sub=async(e)=>{e.preventDefault();setLd(true);await ship({type:'flyer',lang,...Object.fromEntries(new FormData(e.target))});setLd(false);setOk(true);setTimeout(()=>{setOk(false);onClose();},3500);};
  return <Mdl title={t.flyT} sub={t.flySb} onClose={onClose}>{ok?<OK msg={t.flyOk}/>:(
    <form onSubmit={sub} className="space-y-4">
      <div className="grid grid-cols-2 gap-4"><F label={t.fn}><input name="firstName" type="text" required className={IC} placeholder={t.fn}/></F><F label={t.ln}><input name="lastName" type="text" required className={IC} placeholder={t.ln}/></F></div>
      <div className="grid grid-cols-2 gap-4"><F label={t.em}><input name="email" type="email" required className={IC} placeholder="email@..."/></F><F label={t.ph}><input name="phone" type="tel" required className={IC} placeholder="+216..."/></F></div>
      <div className="grid grid-cols-2 gap-4"><F label={t.gv}><select name="gov" required className={SC}><option value="">--</option>{govs.map(g=><option key={g} value={g}>{g}</option>)}</select></F><F label={t.ct}><input name="city" type="text" required className={IC} placeholder={t.ct}/></F></div>
      <F label={t.qt}><select name="quantity" required className={SC}><option value="">--</option>{['100','250','500','1000','2000','5000'].map(q=><option key={q} value={q}>{q}</option>)}</select></F>
      <F label={t.ad}><input name="address" type="text" required className={IC} placeholder={t.ad}/></F>
      <F label={t.ms}><textarea name="message" rows="2" className={`${IC} h-auto py-3 resize-none`} placeholder={t.ms}/></F>
      <Btn loading={ld} label={t.sf}/>
    </form>
  )}</Mdl>;
}

function EventForm({t,lang,onClose}) {
  const [ok,setOk]=useState(false);const [ld,setLd]=useState(false);
  const govs=lang==='ar'?GOVS_AR:GOVS_FR;
  const sub=async(e)=>{e.preventDefault();setLd(true);await ship({type:'event',lang,...Object.fromEntries(new FormData(e.target))});setLd(false);setOk(true);setTimeout(()=>{setOk(false);onClose();},3500);};
  return <Mdl title={t.evtT} sub={t.evtSb} onClose={onClose}>{ok?<OK msg={t.evtOk}/>:(
    <form onSubmit={sub} className="space-y-4">
      <div className="grid grid-cols-2 gap-4"><F label={t.fn}><input name="firstName" type="text" required className={IC} placeholder={t.fn}/></F><F label={t.ln}><input name="lastName" type="text" required className={IC} placeholder={t.ln}/></F></div>
      <div className="grid grid-cols-2 gap-4"><F label={t.em}><input name="email" type="email" required className={IC} placeholder="email@..."/></F><F label={t.ph}><input name="phone" type="tel" required className={IC} placeholder="+216..."/></F></div>
      <F label={t.evN}><input name="eventName" type="text" required className={IC} placeholder={t.evN}/></F>
      <div className="grid grid-cols-2 gap-4">
        <F label={t.evT}><select name="eventType" required className={SC}><option value="">--</option>{t.evtTypes.map(tp=><option key={tp} value={tp}>{tp}</option>)}</select></F>
        <F label={t.gv}><select name="gov" required className={SC}><option value="">--</option>{govs.map(g=><option key={g} value={g}>{g}</option>)}</select></F>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <F label={t.evD}><input name="eventDate" type="date" required className={IC} style={{colorScheme:'dark'}}/></F>
        <F label={t.evP}><input name="participants" type="number" min="1" required className={IC} placeholder="50"/></F>
      </div>
      <F label={t.evDs}><textarea name="description" rows="3" required className={`${IC} h-auto py-3 resize-none`} placeholder={t.evDs}/></F>
      <Btn loading={ld} label={t.se}/>
    </form>
  )}</Mdl>;
}

// ─── GUIDE VIEW ───────────────────────────────────────────────
function GuideView({t,lang,isRTL}) {
  const [cat,setCat]=useState('organize');const [q,setQ]=useState('');const [item,setItem]=useState(null);
  const cats=CATS[lang];const ax=AX[lang];
  const list=useMemo(()=>{if(!q.trim())return ax[cat]||[];const low=q.toLowerCase();return Object.values(ax).flat().filter(a=>a.t.toLowerCase().includes(low)||a.m.toLowerCase().includes(low));},[q,cat,ax]);
  const doEngage=async(e)=>{e.preventDefault();await ship({type:'engage',action:item.t,lang,...Object.fromEntries(new FormData(e.target))});setItem(null);};
  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-4xl font-black uppercase italic tracking-tighter text-white mb-3">{t.gdT}</h2>
          <p className="text-xs text-white/40 font-bold uppercase">{t.gdSb}</p>
          <div className="w-12 h-1 bg-red-600 rounded-full mx-auto mt-4"/>
        </div>
        <div className="relative max-w-md mx-auto mb-10">
          <Search size={14} className={`absolute top-1/2 -translate-y-1/2 text-white/30 pointer-events-none ${isRTL?'right-4':'left-4'}`}/>
          <input value={q} onChange={e=>setQ(e.target.value)} placeholder={t.gdSr} className={`w-full h-12 bg-white/5 border border-white/10 rounded-xl ${isRTL?'pr-10 pl-4':'pl-10 pr-4'} text-xs font-bold text-white outline-none focus:border-red-600 transition-all`}/>
        </div>
        {!q&&<div className="flex flex-wrap gap-2 justify-center mb-10">{cats.map(c=><button key={c.key} onClick={()=>setCat(c.key)} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all border ${cat===c.key?'bg-red-600 border-red-600 text-white shadow-lg shadow-red-600/30':'bg-white/5 border-white/5 text-white/50 hover:border-white/20 hover:text-white'}`}>{c.l}</button>)}</div>}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {list.map((a,i)=>(
            <div key={i} className="bg-neutral-900/80 border border-white/5 rounded-2xl p-5 hover:border-red-600/30 transition-all group flex flex-col shadow-xl">
              <h4 className="text-[11px] font-black uppercase text-white/90 mb-4 leading-tight">{a.t}</h4>
              <div className="flex-1 space-y-2 mb-4">
                <div className="flex items-start gap-2 text-[10px] text-white/50"><Users2 size={11} className="text-red-500 shrink-0 mt-0.5"/><span><span className="text-white/25 text-[8px] font-black uppercase">{t.gdPe}: </span>{a.p}</span></div>
                <div className="flex items-start gap-2 text-[10px] text-white/50"><Wrench size={11} className="text-red-500 shrink-0 mt-0.5"/><span><span className="text-white/25 text-[8px] font-black uppercase">{t.gdMa}: </span>{a.m}</span></div>
                <div className="flex items-start gap-2 text-[10px] text-white/50"><Clock size={11} className="text-red-500 shrink-0 mt-0.5"/><span><span className="text-white/25 text-[8px] font-black uppercase">{t.gdDu}: </span>{a.d}</span></div>
              </div>
              <button onClick={()=>setItem(a)} className="w-full h-9 bg-white/5 border border-white/5 rounded-xl text-[9px] font-black uppercase text-white/40 hover:bg-red-600 hover:text-white hover:border-red-600 transition-all flex items-center justify-center gap-2"><Zap size={11}/>{t.gdEn}</button>
            </div>
          ))}
        </div>
      </div>
      {item&&<Mdl title={t.gdCT} sub={t.gdCS} onClose={()=>setItem(null)}>
        <div className="p-4 rounded-xl border border-white/5 mb-5" style={{background:'rgba(255,255,255,0.05)'}}>
          <p className="text-xs font-black uppercase text-white mb-3">{item.t}</p>
          <div className="space-y-1.5 text-[10px] text-white/50">
            <div className="flex gap-2"><Users2 size={11} className="text-red-500 shrink-0 mt-0.5"/><span>{item.p}</span></div>
            <div className="flex gap-2"><Wrench size={11} className="text-red-500 shrink-0 mt-0.5"/><span>{item.m}</span></div>
            <div className="flex gap-2"><Clock size={11} className="text-red-500 shrink-0 mt-0.5"/><span>{item.d}</span></div>
          </div>
        </div>
        <form onSubmit={doEngage} className="space-y-3">
          <div className="grid grid-cols-2 gap-3"><F label={t.fn}><input name="firstName" type="text" required className={IC} placeholder={t.fn}/></F><F label={t.ph}><input name="phone" type="tel" required className={IC} placeholder="+216..."/></F></div>
          <Btn loading={false} label={t.sc2}/>
        </form>
      </Mdl>}
    </div>
  );
}

// ─── LOGIN VIEW ───────────────────────────────────────────────
function LoginView({t,isRTL,onBack}) {
  const [ld,setLd]=useState(false);const [err,setErr]=useState('');
  const doEmail=async(e)=>{e.preventDefault();setLd(true);setErr('');try{if(FB.signIn)await FB.signIn(e.target.email.value,e.target.password.value);else setErr('Firebase non configuré');}catch{setErr(t.loginErr);}finally{setLd(false);}};
  const doGoogle=async()=>{setLd(true);setErr('');try{if(FB.gSignIn)await FB.gSignIn();else setErr('Firebase non configuré');}catch{setErr(t.loginErr);}finally{setLd(false);}};
  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative">
      <div className="absolute inset-0" style={{background:'linear-gradient(135deg,rgb(127,29,29),rgb(69,10,10),black)'}}/>
      <div className="relative z-10 w-full max-w-sm">
        <div className="border border-white/10 rounded-[2.5rem] p-8 shadow-2xl" style={{background:'rgba(255,255,255,0.05)',backdropFilter:'blur(40px)'}}>
          <div className="flex flex-col items-center mb-8">
            <div className="mb-4"><LogoFull size={72}/></div>
            <h2 className="text-xl font-black uppercase italic tracking-tighter text-white text-center">{t.loginTitle}</h2>
            <p className="text-[9px] text-white/40 font-bold uppercase mt-1 tracking-widest text-center">{t.loginSub}</p>
          </div>
          {err&&<p className="text-red-400 text-[9px] font-bold text-center mb-4 p-2 rounded-lg border border-red-600/20" style={{background:'rgba(220,38,38,0.1)'}}>{err}</p>}
          <form onSubmit={doEmail} className="space-y-4">
            <F label="Email"><input name="email" type="email" required className={IC} placeholder="email@ahrar.tn"/></F>
            <F label={t.loginPwLabel}><input name="password" type="password" required className={IC} placeholder="••••••••"/></F>
            <button type="submit" disabled={ld} className="w-full h-12 bg-white text-red-950 rounded-xl font-black uppercase text-[10px] hover:scale-[1.02] transition-all shadow-2xl mt-4 flex items-center justify-center gap-2 disabled:opacity-60">
              {ld?<Loader2 size={16} className="animate-spin"/>:<Key size={14}/>} {t.loginBtn}
            </button>
          </form>
          <div className="relative my-6"><div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/5"/></div><div className="relative flex justify-center"><span className="px-2 text-white/20 text-[8px] font-black uppercase" style={{background:'#0a0a0a'}}>OU</span></div></div>
          <button onClick={doGoogle} disabled={ld} className="w-full h-12 bg-white/5 border border-white/10 text-white rounded-xl font-black uppercase text-[10px] hover:bg-white/10 transition-all flex items-center justify-center gap-3 disabled:opacity-60">
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/smartlock/google.svg" className="w-5 h-5" alt="G"/> {t.googleBtn}
          </button>
          <button onClick={onBack} className="w-full text-center text-white/20 text-[9px] font-black mt-8 hover:text-white transition-colors uppercase flex items-center justify-center gap-1.5">
            <ArrowRight size={12} className={isRTL?'rotate-180':''}/> {t.loginBack}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────
export default function App() {
  const [lang,setLang]=useState('ar');
  const [view,setView]=useState('public');
  const [user,setUser]=useState(null);
  const [menu,setMenu]=useState(false);
  const [modal,setModal]=useState(null);
  const t=T[lang];const rtl=lang==='ar';
  const govs=rtl?GOVS_AR:GOVS_FR;

  useEffect(()=>{
    if(!FB.watch) return;
    const unsub=FB.watch(u=>{const ru=u&&!u.isAnonymous?u:null;setUser(ru);if(ru&&view==='login')setView('public');});
    return()=>unsub();
  },[view]);

  const openM=(m)=>{setMenu(false);setModal(m);};
  const closeM=()=>setModal(null);
  const doLogout=async()=>{if(FB.out)await FB.out();setUser(null);setView('public');};

  return (
    <div className={`min-h-screen text-white ${rtl?'font-arabic':'font-sans'}`} dir={rtl?'rtl':'ltr'}
      style={{background:'linear-gradient(to bottom,#991b1b,#450a0a,#171717,#0a0a0a)'}}>

      {/* ── NAV ── */}
      <nav className="fixed top-0 w-full z-[100] px-4 py-2">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-5 py-2 rounded-xl shadow-2xl"
          style={{background:'rgba(0,0,0,0.45)',backdropFilter:'blur(20px)',border:'1px solid rgba(255,255,255,0.05)'}}>

          {/* Logo with new SVG icon */}
          <button onClick={()=>setView('public')} className="flex items-center gap-3">
            <div className="shrink-0"><LogoIcon size={36}/></div>
            <div className="hidden sm:block text-start">
              <p className="text-[11px] font-black uppercase leading-none tracking-tight">{t.appName}</p>
              <p className="text-[7px] text-white/50 font-bold uppercase mt-0.5">{t.slogan}</p>
            </div>
          </button>

          <div className="hidden lg:flex items-center gap-1">
            {[[t.navFlyers,()=>openM('flyer')],[t.navEvents,()=>openM('event')],[t.navGuide,()=>setView('guide')]].map(([lbl,fn])=>(
              <button key={lbl} onClick={fn} className="text-[9px] font-black uppercase px-3 py-1.5 rounded-lg opacity-50 hover:opacity-100 hover:bg-white/10 transition-all">{lbl}</button>
            ))}
            {user&&<span className="ml-2 text-[8px] font-black uppercase bg-green-500/10 text-green-400 px-2 py-0.5 rounded-full border border-green-500/20 flex items-center gap-1.5"><span className="w-1 h-1 bg-green-400 rounded-full animate-pulse inline-block"/>{t.connected}</span>}
          </div>

          <div className="flex items-center gap-2">
            <button onClick={()=>setLang(l=>l==='ar'?'fr':'ar')} className="w-8 h-8 rounded-lg text-[9px] font-black transition-all" style={{background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.05)'}}>
              {rtl?'FR':'AR'}
            </button>
            {user?(
              <button onClick={doLogout} className="h-8 px-3 text-red-500 rounded-lg text-[9px] font-black uppercase flex items-center transition-all hover:bg-red-600 hover:text-white" style={{background:'rgba(220,38,38,0.1)',border:'1px solid rgba(220,38,38,0.2)'}}>
                <LogOut size={14}/>
              </button>
            ):(
              <button onClick={()=>setView('login')} className="h-8 px-4 bg-white text-red-950 rounded-lg text-[9px] font-black uppercase tracking-wider hover:bg-red-50 transition-all shadow-lg">
                {t.authBtn}
              </button>
            )}
            <button className="lg:hidden p-1.5" onClick={()=>setMenu(v=>!v)}>{menu?<X size={18}/>:<Menu size={18}/>}</button>
          </div>
        </div>
      </nav>

      {/* ── MOBILE MENU ── */}
      {menu&&(
        <div className="fixed inset-0 z-[90] lg:hidden flex flex-col items-center justify-center gap-6 p-8" style={{background:'rgba(10,10,10,0.98)'}}>
          <button onClick={()=>setMenu(false)} className="absolute top-6 right-6 text-white/40"><X size={28}/></button>
          <div className="mb-2"><LogoFull size={80}/></div>
          {[['الرئيسية / Accueil',()=>{setView('public');setMenu(false);}],[t.navFlyers,()=>openM('flyer')],[t.navEvents,()=>openM('event')],[t.navGuide,()=>{setView('guide');setMenu(false);}]].map(([lbl,fn])=>(
            <button key={lbl} onClick={fn} className="text-lg font-black italic uppercase text-white/70 hover:text-white transition-colors text-center">{lbl}</button>
          ))}
          <button onClick={()=>openM('join')} className="mt-4 h-12 px-10 bg-white text-red-950 rounded-xl font-black uppercase text-xs flex items-center gap-2"><UserPlus size={16}/>{t.ctaJoin}</button>
        </div>
      )}

      {/* ── VIEWS ── */}
      {view==='login'&&<LoginView t={t} isRTL={rtl} onBack={()=>setView('public')}/>}
      {view==='guide'&&<GuideView t={t} lang={lang} isRTL={rtl}/>}

      {view==='public'&&(
        <main className="pt-16">

          {/* HERO */}
          <section className="relative min-h-[85vh] flex items-center justify-center px-6 overflow-hidden">
            <div className="absolute inset-0 z-0">
              <div className="absolute inset-0 z-10" style={{background:'linear-gradient(to bottom,rgba(127,29,29,0.6),rgba(69,10,10,0.92),rgb(69,10,10))'}}/>
              <img src="/IMG_2726.png" alt="" className="w-full h-full object-cover opacity-40 mix-blend-overlay animate-slow-zoom" onError={e=>{e.target.style.display='none'}}/>
            </div>
            <div className="relative z-20 w-full max-w-5xl flex flex-col items-center px-4 text-center">

              {/* NEW SVG LOGO in hero */}
              <div className="mb-6 relative">
                <div className="absolute inset-0 rounded-full" style={{background:'#dc2626',filter:'blur(40px)',opacity:0.18}}/>
                <div className="relative">
                  <LogoFull size={120}/>
                </div>
              </div>

              <h1 className="text-3xl md:text-6xl font-black uppercase drop-shadow-2xl mb-4 tracking-tight"
                style={{background:'linear-gradient(to bottom,white,rgba(255,255,255,0.8))',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',backgroundClip:'text'}}>
                {t.heroTitle}
              </h1>
              <div className="mb-6 h-12 flex items-center justify-center">
                <p className="text-red-400 text-lg md:text-2xl font-black italic uppercase animate-glow-pulse tracking-widest">{t.heroTagline}</p>
              </div>
              <p className="text-[10px] md:text-xs text-white/60 font-medium leading-relaxed max-w-3xl mb-12 italic">{t.heroSub}</p>
              <div className="mb-14 relative">
                <div className="absolute inset-0 rounded-full" style={{background:'#dc2626',filter:'blur(60px)',opacity:0.2}}/>
                <p className="text-red-400 text-2xl sm:text-3xl md:text-4xl font-black italic uppercase relative z-10 animate-glow-pulse">{t.heroSlogan}</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <button onClick={()=>openM('join')} className="h-14 px-10 bg-white text-red-950 rounded-xl font-black uppercase text-[10px] hover:scale-105 transition-all shadow-xl flex items-center justify-center gap-3">
                  <UserPlus size={18}/><span>{t.ctaJoin}</span>
                </button>
                <button onClick={()=>openM('join')} className="h-14 px-10 text-white rounded-xl font-black uppercase text-[10px] transition-all flex items-center justify-center gap-3" style={{background:'rgba(255,255,255,0.1)',border:'1px solid rgba(255,255,255,0.2)',backdropFilter:'blur(20px)'}}>
                  <FileText size={18}/><span>{t.ctaProgram}</span>
                </button>
              </div>
              <div className="flex flex-wrap gap-3 mt-8 justify-center">
                {[[Package,t.navFlyers,()=>openM('flyer')],[Calendar,t.navEvents,()=>openM('event')],[BookOpen,t.navGuide,()=>setView('guide')]].map(([Icon,lbl,fn])=>(
                  <button key={lbl} onClick={fn} className="h-10 px-5 text-white/60 rounded-lg font-black uppercase text-[9px] transition-all flex items-center gap-2 hover:text-red-400" style={{background:'rgba(0,0,0,0.3)',border:'1px solid rgba(255,255,255,0.1)'}}>
                    <Icon size={12}/>{lbl}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* SECTORS */}
          <section className="py-24 px-6" style={{background:'rgba(69,10,10,0.2)'}}>
            <div className="max-w-7xl mx-auto">
              <div className="flex flex-col items-center mb-16 text-center">
                <h3 className="text-sm sm:text-base font-black italic uppercase mb-2 tracking-tighter text-white/50">{t.sectionTitle}</h3>
                <div className="w-12 h-1 bg-red-600 rounded-full"/>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {t.sectors.map(s=>{const Icon=ICONS[s.ic]||Vote;return(
                  <div key={s.id} className="border border-white/5 p-5 rounded-2xl hover:border-red-600/30 transition-all group flex flex-col h-full shadow-2xl" style={{background:'rgba(23,23,23,0.6)',backdropFilter:'blur(12px)'}}>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-2 rounded-lg transition-all group-hover:bg-red-600" style={{background:'rgba(220,38,38,0.1)',color:'#ef4444'}}><Icon size={16}/></div>
                      <h4 className="text-[11px] font-black uppercase leading-tight text-white/90">{s.title}</h4>
                    </div>
                    <div className="flex-1">
                      <p className="text-[8px] font-black text-white/30 uppercase mb-3 italic">{s.intro}</p>
                      <ul className="space-y-1.5 mb-6">{s.bullets.map((b,i)=><li key={i} className="flex items-start gap-2 text-[10px] text-white/60 leading-tight"><div className="w-1 h-1 bg-red-600 rounded-full mt-1.5 shrink-0"/><span>{b}</span></li>)}</ul>
                    </div>
                    <div className="pt-4 border-t border-white/5"><div className="text-[9px] font-black uppercase text-red-500/60 group-hover:text-red-500 transition-colors flex items-center gap-1.5"><span>👉</span><span className="italic">{s.punch}</span></div></div>
                  </div>
                );})}
              </div>
            </div>
          </section>

          {/* TEASER CARDS */}
          <section className="py-16 px-6">
            <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
              <button onClick={()=>openM('flyer')} className="text-start rounded-2xl p-8 hover:border-red-500/50 transition-all group shadow-2xl border border-red-600/20" style={{background:'linear-gradient(135deg,rgba(127,29,29,0.4),rgb(69,10,10))'}}>
                <Package size={32} className="text-red-500 mb-4 group-hover:scale-110 transition-transform"/>
                <h3 className="text-lg font-black uppercase italic mb-2">{t.flyT}</h3>
                <p className="text-[10px] text-white/40 font-bold">{t.flySb}</p>
                <div className="mt-6 flex items-center gap-2 text-[9px] font-black uppercase text-red-500"><span>{t.flyCt}</span><ArrowRight size={12} className={rtl?'rotate-180':''}/></div>
              </button>
              <button onClick={()=>openM('event')} className="text-start rounded-2xl p-8 hover:border-red-500/50 transition-all group shadow-2xl border border-white/10" style={{background:'rgba(23,23,23,0.8)'}}>
                <Calendar size={32} className="text-red-500 mb-4 group-hover:scale-110 transition-transform"/>
                <h3 className="text-lg font-black uppercase italic mb-2">{t.evtT}</h3>
                <p className="text-[10px] text-white/40 font-bold">{t.evtSb}</p>
                <div className="mt-6 flex items-center gap-2 text-[9px] font-black uppercase text-red-500"><span>{t.evtCt}</span><ArrowRight size={12} className={rtl?'rotate-180':''}/></div>
              </button>
            </div>
          </section>

          {/* FINAL CTA */}
          <section className="py-24 px-6">
            <div className="max-w-4xl mx-auto">
              <div className="border border-white/10 rounded-[2.5rem] p-8 md:p-14 text-center relative overflow-hidden"
                style={{background:'linear-gradient(135deg,rgba(127,29,29,0.4),rgba(69,10,10,0.6),black)',boxShadow:'0 40px 100px -15px rgba(0,0,0,0.8)'}}>
                <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full pointer-events-none" style={{background:'rgba(220,38,38,0.2)',filter:'blur(100px)'}}/>
                <h3 className="text-xl md:text-2xl font-black italic uppercase tracking-tighter mb-4 text-white">{t.finalTitle}</h3>
                <p className="text-[11px] md:text-xs text-white/50 mb-8 max-w-2xl mx-auto leading-relaxed font-bold">{t.finalContent}</p>
                <div className="flex flex-wrap justify-center gap-6 mb-12">
                  {t.finalBullets.map((b,i)=><div key={i} className="flex items-center gap-2 text-[9px] md:text-[10px] font-black uppercase text-white/90"><span className="text-red-500">👉</span><span>{b}</span></div>)}
                </div>
                <button onClick={()=>openM('join')} className="h-14 px-12 bg-white text-red-950 rounded-xl font-black uppercase text-[10px] hover:scale-105 transition-all" style={{boxShadow:'0 15px 40px rgba(255,255,255,0.1)'}}>
                  {t.finalBtn}
                </button>
              </div>
            </div>
          </section>
        </main>
      )}

      {/* ── FOOTER ── */}
      {view!=='login'&&(
        <footer className="py-20 px-6 border-t border-white/5" style={{background:'linear-gradient(to top,rgb(69,10,10),rgb(10,10,10),rgb(10,10,10))'}}>
          <div className="max-w-4xl mx-auto flex flex-col items-center gap-12 text-center">
            <div className="w-full max-w-2xl border border-white/10 p-8 rounded-[2.5rem] shadow-2xl" style={{background:'rgba(255,255,255,0.05)',backdropFilter:'blur(20px)'}}>
              <div className="flex flex-col items-center mb-6">
                <Bell size={24} className="text-red-500 mb-3 animate-bounce"/>
                <h3 className="text-lg font-black uppercase italic tracking-tighter text-white">{t.nlT}</h3>
                <p className="text-[10px] text-white/40 font-bold mt-1 uppercase">{t.nlSb}</p>
              </div>
              <form className="flex flex-col sm:flex-row gap-3" onSubmit={e=>e.preventDefault()}>
                <input type="email" required placeholder={t.nlPh} className="flex-1 h-12 px-6 rounded-xl focus:border-red-600 outline-none text-xs font-bold text-white transition-all" style={{background:'rgba(0,0,0,0.4)',border:'1px solid rgba(255,255,255,0.05)'}}/>
                <button type="submit" className="h-12 px-8 bg-white text-red-950 rounded-xl font-black uppercase text-[10px] hover:bg-red-600 hover:text-white transition-all shadow-xl">{t.nlBt}</button>
              </form>
            </div>

            {/* Footer logo — uses new SVG */}
            <button onClick={()=>setView('public')} className="flex items-center gap-4">
              <LogoFull size={48}/>
              <div className="text-start">
                <p className="text-[11px] font-black uppercase tracking-widest">{t.appName}</p>
                <p className="text-[9px] text-white/30 font-bold uppercase tracking-wider mt-0.5">{t.slogan}</p>
              </div>
            </button>

            <div className="flex flex-wrap justify-center gap-8 text-[8px] font-black uppercase tracking-widest text-white/20">
              {[[t.navFlyers,()=>openM('flyer')],[t.navEvents,()=>openM('event')],[t.navGuide,()=>setView('guide')]].map(([lbl,fn])=>(<button key={lbl} onClick={fn} className="hover:text-white transition-colors">{lbl}</button>))}
              <a href="https://bii3.com" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">Bii3.com</a>
            </div>
            <div className="flex items-center justify-center gap-6">
              {[Facebook,Instagram,Linkedin].map((Icon,i)=>(<a key={i} href="#" className="text-white/20 hover:text-white hover:scale-110 transition-all duration-300"><Icon size={18}/></a>))}
              <a href="#" className="text-white/20 hover:text-white hover:scale-110 transition-all duration-300"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/></svg></a>
            </div>
            <p className="text-white/10 text-[10px] font-bold uppercase tracking-[0.4em]">© 2025 {t.slogan}</p>
          </div>
        </footer>
      )}

      {/* ── MODALS ── */}
      {modal==='join'&&<JoinForm t={t} lang={lang} onClose={closeM}/>}
      {modal==='flyer'&&<FlyerForm t={t} lang={lang} onClose={closeM}/>}
      {modal==='event'&&<EventForm t={t} lang={lang} onClose={closeM}/>}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800;900&family=Noto+Kufi+Arabic:wght@400;700;900&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        html{scroll-behavior:smooth}
        body{background:#0a0a0a;color:white;overflow-x:hidden}
        .font-sans{font-family:'Plus Jakarta Sans',sans-serif}
        .font-arabic{font-family:'Noto Kufi Arabic',sans-serif}
        .animate-slow-zoom{animation:slowZoom 30s infinite alternate}
        @keyframes slowZoom{from{transform:scale(1)}to{transform:scale(1.1)}}
        @keyframes glow-pulse{0%,100%{opacity:.8;transform:scale(1);filter:drop-shadow(0 0 10px rgba(220,38,38,.4))}50%{opacity:1;transform:scale(1.02);filter:drop-shadow(0 0 30px rgba(220,38,38,.8))}}
        .animate-glow-pulse{animation:glow-pulse 2.5s infinite ease-in-out}
        @keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
        .animate-bounce{animation:bounce 1.5s infinite}
        @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
        .animate-spin{animation:spin .7s linear infinite}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
        .animate-pulse{animation:pulse 2s cubic-bezier(.4,0,.6,1) infinite}
        input[type=date]{color-scheme:dark}
        select option{background:#171717;color:white}
        input[type=radio]{accent-color:#dc2626}
      `}</style>
    </div>
  );
}
