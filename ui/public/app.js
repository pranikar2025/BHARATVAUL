const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

const fmtInr = (n) =>
  n === null || n === undefined || Number.isNaN(n)
    ? '—'
    : '₹' + Math.round(Number(n)).toLocaleString('en-IN');

const fmtUsd = (n) =>
  n === null || n === undefined || Number.isNaN(n)
    ? '—'
    : '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const fmtPct = (n) => {
  if (n === null || n === undefined || Number.isNaN(n)) return '—';
  return `${n > 0 ? '+' : ''}${Number(n).toFixed(2)}%`;
};

// Navigation Tabs
$$('#nav-tabs .nav-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    $$('#nav-tabs .nav-btn').forEach((b) => b.classList.remove('active'));
    $$('.tab-panel').forEach((p) => p.classList.remove('active'));
    btn.classList.add('active');
    $(`#tab-${btn.dataset.tab}`).classList.add('active');
  });
});

// Vernacular Language Dictionary (EN / HI / TA) — covers ALL tabs & AA modal
const I18N = {
  en: {
    nav_payments: 'Payments & Inclusion',
    nav_lending: 'AI Lending',
    nav_investing: 'Investing & Hedge',
    nav_arch: 'Architecture',
    aa_ready: 'UPI + AA Ready',
    aa_partial: 'UPI Only (AA Paused)',
    aa_modal_title: 'UPI & AA Cashflow Connection',
    aa_modal_desc: 'Toggle consent for your Indian bank & UPI QR feeds. Disabling AA consent pauses instant cashflow lending while keeping basic UPI payments active.',
    aa_sync_btn: 'Sync Cashflow to AI',
    eyebrow: 'FINTECH & COMMERCE · BUILT FOR HOW INDIA ACTUALLY TRANSACTS',
    title: 'Turn Every <span class="silver-grad">UPI Transaction</span> Into Credit &amp; Wealth',
    desc: 'Designed for kirana merchants, gig workers, and first-time investors. Accept zero-friction UPI payments, unlock collateral-free working capital from cashflow, and auto-invest spare change on every scan.',
    kpi_bal: 'Merchant UPI Balance',
    kpi_bal_sub: '0% MDR Instant Settlement',
    kpi_ru: 'Auto Round-Up Vault',
    kpi_cred: 'Pre-Approved UPI Credit',
    kpi_cred_sub: 'No CIBIL / No Collateral Needed',
    kpi_inc: 'Inclusion Shield',
    upi_card_title: 'Live UPI Cashflow & Spare-Change Engine',
    upi_card_desc: 'Every outgoing UPI spend automatically rounds up to the nearest ₹10/₹50 into your micro-savings vault. Every incoming QR sale builds verifiable cashflow history for instant MSME credit.',
    btn_reset: 'Reset Ledger',
    coachTitle: 'Inclusion Intelligence',
    tips: [
      { sev: 'positive', t: 'UPI Round-Up Active', d: 'Rounding small daily UPI spends to the nearest ₹10–₹50 builds ₹15,000+ emergency savings a year painlessly.' },
      { sev: 'info', t: 'Zero-Collateral MSME Credit', d: '30 days of consistent QR sales unlocks working capital without property papers or legacy CIBIL history.' },
      { sev: 'warning', t: 'Safe Repayment Guardrail', d: 'Keep daily UPI loan deductions under 25% of average daily sales so slow days never hurt cashflow.' },
    ],
    arch_eyebrow: 'INDIA FINTECH & COMMERCE ARCHITECTURE',
    arch_title: 'Built for <span class="silver-grad">How India Actually Transacts</span>',
    arch_desc: 'Instead of forcing small merchants and daily earners into paperwork-heavy legacy banking, BharatVault AI connects UPI cashflows directly to credit underwriting, spare-change investing, and verifiable on-chain risk reserves.',
    eq_1: 'Daily Rails',
    eq_2: 'Cashflow Credit',
    eq_3_val: 'Inclusion',
    eq_3: 'Credit & Wealth',
    arch_s1: '1. Four-Pillar India Stack Flow',
    p1_tag: 'PILLAR 01 · PAYMENTS',
    p1_title: 'Zero-Friction UPI & QR',
    p1_desc: 'Captures everyday merchant QR sales and consumer UPI spends with zero MDR friction and instant round-up capture.',
    p2_tag: 'PILLAR 02 · LENDING',
    p2_title: 'Cashflow Underwriting',
    p2_desc: 'Scores 30-day UPI consistency and GST/ONDC invoices via Account Aggregator—unlocking working capital without collateral.',
    p3_tag: 'PILLAR 03 · INVESTING',
    p3_title: 'Sachet Micro-SIP & Hedge',
    p3_desc: 'Routes spare change (₹10–₹100/day) into liquid yield, gold, or capped downside-protection sleeves powered by our vault math.',
    p4_tag: 'PILLAR 04 · INCLUSION',
    p4_title: 'Vernacular AI Guidance',
    p4_desc: 'Explains credit terms, daily deductions, and market risk in English, Hindi, and Tamil with zero hidden jargon.',
    arch_s2: '2. Real Merchant Example (Kirana Store)',
    arch_s2_sub: 'Daily UPI Cashflow Model',
    ex1_tag: 'DAILY QR INFLOW: ₹3,200 / DAY (26 DAYS/MO)',
    ex1_main: 'AI Score: 785 · Prime Merchant',
    ex1_sub: 'Pre-approved for <strong>₹1,50,000</strong> working capital in seconds—zero physical collateral.',
    ex2_tag: 'REPAYMENT VIA DAILY UPI SPLIT',
    ex2_main: '₹1,714 / Day Auto-Settle',
    ex2_sub: 'Deducts automatically from daily QR settlements—never burdens low-sale days blindly.',
    ex3_tag: 'AUTOMATED WEALTH + RISK GUARDRAIL',
    ex3_main: '₹122 / Day Spare-Change Reserve',
    ex3_sub: 'Builds ₹46,000+/yr emergency buffer; AI blocks risky leverage for retail inclusion accounts.',
    arch_s3: '3. Safety, Privacy & On-Chain Verification',
    arch_s3_sub: 'Repo Integration',
    sf1_t: 'Consent-First AA Data',
    sf1_d: 'Credit scoring uses read-only cashflow metrics—bounce rate, active days, and ticket stability.',
    sf2_t: 'Sachet Repayment Cap',
    sf2_d: 'AI rejects any loan whose daily auto-deduction exceeds 25% of average daily UPI inflow.',
    sf3_t: 'Dual-Oracle Circuit Breaker',
    sf3_d: 'Hedging reserve inherits <code>BTCDownVault.sol</code> protections (&gt;1% oracle guard &amp; ±15% breaker).',
    sf4_t: 'Verified Simulation Suite',
    sf4_d: 'Includes 132 quant stress scenarios and 139 passing offline Foundry smart-contract tests.',
    lend_photo_cap: 'REAL MERCHANT PROFILE · KIRANA UPI QR',
    lend_photo_tag: 'ZERO COLLATERAL',
    lend_eyebrow: 'ACCOUNT AGGREGATOR + UPI UNDERWRITING',
    lend_hero_title: 'Instant Cashflow Credit Decision',
    lend_hero_desc: 'Evaluates 30-day UPI QR regularity, ticket stability, and GST invoices in real time—replacing legacy paperwork and physical collateral.',
    lend_inputs_title: 'Cashflow Inputs (AA / UPI)',
    lend_graph_title: 'Repayment Payoff vs. Cumulative UPI Inflow',
    lend_factor_title: 'AI Score Factor Breakdown',
    lend_decision_title: 'Underwriting Decision',
    tap_section_title: 'Tap Any Real-World Scenario to Simulate Live India Stack Flow',
    card1_pill: 'TAP TO SCAN QR (+₹500)',
    card1_title: 'Zero-MDR Merchant QR Sale',
    card1_desc: 'Instant settlement into merchant wallet &amp; live credit score boost.',
    card2_pill: 'TAP TO SPEND ₹187 → SAVE ₹13',
    card2_title: 'Automatic Spare-Change Vault',
    card2_desc: 'Rounds daily spends up to ₹200 and auto-invests the ₹13 difference.',
    card3_pill: 'TAP FOR GIG / ONDC PAYOUT (+₹1,280)',
    card3_title: 'Gig &amp; ONDC Cashflow Credit',
    card3_desc: 'Turns daily delivery &amp; ONDC payouts into collateral-free credit limit.',
    goal_lbl: '₹5,000 Safety Buffer',
  },
  hi: {
    nav_payments: 'पेमेंट और बचत',
    nav_lending: 'एआई लोन',
    nav_investing: 'निवेश और सुरक्षा',
    nav_arch: 'सिस्टम आर्किटेक्चर',
    aa_ready: 'UPI + AA चालू',
    aa_partial: 'सिर्फ UPI (AA बंद)',
    aa_modal_title: 'UPI और अकाउंट एग्रीगेटर कनेक्शन',
    aa_modal_desc: 'अपने बैंक और UPI QR डेटा की सहमति यहाँ नियंत्रित करें। AA बंद करने पर इंस्टेंट लोन रुकता है, लेकिन UPI पेमेंट चलता रहता है।',
    aa_sync_btn: 'AI में डेटा सिंक करें',
    eyebrow: 'फिनटेक और कॉमर्स · भारत के असली UPI लेनदेन के लिए निर्मित',
    title: 'हर <span class="silver-grad">UPI पेमेंट</span> को क्रेडिट और बचत में बदलें',
    desc: 'किराना दुकानदारों, गिग वर्कर्स और नए निवेशकों के लिए। बिना किसी शुल्क के UPI भुगतान लें, रोज़ की बिक्री से बिना गारंटी लोन पाएं और हर खर्च के साथ छोटी बचत जोड़ें।',
    kpi_bal: 'मर्चेंट UPI बैलेंस',
    kpi_bal_sub: '0% शुल्क · तुरंत सेटलमेंट',
    kpi_ru: 'ऑटो राउंड-अप बचत',
    kpi_cred: 'प्री-अप्रूव्ड UPI क्रेडिट',
    kpi_cred_sub: 'बिना CIBIL / बिना गारंटी',
    kpi_inc: 'सुरक्षा कवच',
    upi_card_title: 'लाइव UPI कैशफ्लो और चिल्लर बचत इंजन',
    upi_card_desc: 'हर UPI खर्च से ₹10/₹50 तक की बची रकम अपने-आप बचत में जुड़ती है और हर QR बिक्री से तुरंत लोन पात्रता बनती है।',
    btn_reset: 'रीसेट करें',
    coachTitle: 'एआई वित्तीय सलाहकार',
    tips: [
      { sev: 'positive', t: 'ऑटो राउंड-अप बचत चालू है', d: 'हर छोटे UPI खर्च पर ₹10–₹50 का राउंड-अप साल भर में ₹15,000+ की सुरक्षित बचत बना सकता है।' },
      { sev: 'info', t: 'बिना गारंटी व्यापार लोन', d: 'पिछले 30 दिनों की नियमित QR बिक्री के आधार पर तुरंत वर्किंग कैपिटल लिमिट मिलती है।' },
      { sev: 'warning', t: 'सुरक्षित किस्त सीमा (25%)', d: 'दैनिक UPI कटौती को अपनी औसत दैनिक बिक्री के 25% से कम रखें।' },
    ],
    arch_eyebrow: 'भारत फिनटेक और कॉमर्स आर्किटेक्चर',
    arch_title: '<span class="silver-grad">भारत के असली लेनदेन</span> के लिए निर्मित',
    arch_desc: 'छोटे दुकानदारों को कागज़ी बैंकिंग में उलझाने के बजाय, BharatVault AI सीधे UPI कैशफ्लो को लोन स्कोरिंग, ऑटो बचत और सुरक्षित रिज़र्व से जोड़ता है।',
    eq_1: 'रोज़ का UPI',
    eq_2: 'कैशफ्लो लोन',
    eq_3_val: 'वित्तीय समावेशन',
    eq_3: 'क्रेडिट और बचत',
    arch_s1: '1. चार-स्तरीय इंडिया स्टैक प्रवाह',
    p1_tag: 'स्तंभ 01 · पेमेंट',
    p1_title: 'बिना शुल्क UPI और QR',
    p1_desc: 'दुकानदार की QR बिक्री और रोज़ के UPI खर्च को तुरंत कैप्चर कर राउंड-अप बचत जोड़ता है।',
    p2_tag: 'स्तंभ 02 · लोन',
    p2_title: 'कैशफ्लो आधारित स्कोरिंग',
    p2_desc: '30 दिन के UPI रिकॉर्ड और GST/ONDC बिल से बिना गारंटी वर्किंग कैपिटल स्वीकृत करता है।',
    p3_tag: 'स्तंभ 03 · निवेश',
    p3_title: 'सैशे माइक्रो-SIP और हेज',
    p3_desc: '₹10–₹100 रोज़ की चिल्लर को लिक्विड फंड, गोल्ड या सुरक्षित हेज वॉल्ट में निवेश करता है।',
    p4_tag: 'स्तंभ 04 · समावेशन',
    p4_title: 'सरल भाषा में AI सलाह',
    p4_desc: 'लोन की शर्तें, दैनिक कटौती और जोखिम को हिंदी, तमिल और अंग्रेज़ी में स्पष्ट समझाता है।',
    arch_s2: '2. वास्तविक किराना स्टोर उदाहरण',
    arch_s2_sub: 'दैनिक UPI कैशफ्लो मॉडल',
    ex1_tag: 'दैनिक QR बिक्री: ₹3,200 / दिन (26 दिन/माह)',
    ex1_main: 'AI स्कोर: 785 · प्राइम मर्चेंट',
    ex1_sub: 'बिना किसी गारंटी के कुछ सेकंड में <strong>₹1,50,000</strong> तक वर्किंग कैपिटल स्वीकृत।',
    ex2_tag: 'दैनिक UPI से आसान किस्त',
    ex2_main: '₹1,714 / दिन ऑटो-सेटल',
    ex2_sub: 'रोज़ की QR कमाई से अपने-आप कटौती—कम बिक्री वाले दिन पर बोझ नहीं।',
    ex3_tag: 'ऑटो बचत + जोखिम सुरक्षा',
    ex3_main: '₹122 / दिन चिल्लर रिज़र्व',
    ex3_sub: 'सालाना ₹46,000+ इमरजेंसी फंड; AI छोटे निवेशकों को ज़्यादा जोखिम से बचाता है।',
    arch_s3: '3. सुरक्षा, गोपनीयता और सत्यापन',
    arch_s3_sub: 'रेपो एकीकरण',
    sf1_t: 'सहमति-आधारित AA डेटा',
    sf1_d: 'लोन स्कोरिंग केवल रीड-ओनली कैशफ्लो और बाउंस रेट पर आधारित होती है।',
    sf2_t: '25% दैनिक किस्त सीमा',
    sf2_d: 'यदि दैनिक किस्त औसत UPI आय के 25% से अधिक हो, तो AI लोन रोक देता है।',
    sf3_t: 'डुअल-ओरेकल सर्किट ब्रेकर',
    sf3_d: 'हेज रिज़र्व में <code>BTCDownVault.sol</code> की सुरक्षा (>1% ओरेकल गार्ड और ±15% ब्रेकर) है।',
    sf4_t: 'सत्यापित सिमुलेशन सूट',
    sf4_d: '132 क्वांट स्ट्रेस केस और 139 पासिंग स्मार्ट-कॉन्ट्रैक्ट टेस्ट शामिल हैं।',
    lend_photo_cap: 'वास्तविक मर्चेंट प्रोफ़ाइल · किराना UPI QR',
    lend_photo_tag: 'बिना गारंटी लोन',
    lend_eyebrow: 'अकाउंट एग्रीगेटर + UPI अंडरराइटिंग',
    lend_hero_title: 'तुरंत कैशफ्लो क्रेडिट निर्णय',
    lend_hero_desc: '30 दिन के UPI QR लेनदेन, टिकट स्थिरता और GST बिल के आधार पर तुरंत लोन पात्रता तय करता है।',
    lend_inputs_title: 'कैशफ्लो इनपुट (AA / UPI)',
    lend_graph_title: 'लोन भुगतान बनाम कुल UPI आय ग्राफ',
    lend_factor_title: 'AI स्कोर विश्लेषण ग्राफ',
    lend_decision_title: 'अंडरराइटिंग निर्णय',
    tap_section_title: 'लाइव UPI अनुभव के लिए किसी भी फोटो कार्ड पर टैप करें',
    card1_pill: 'QR स्कैन करें (+₹500)',
    card1_title: 'बिना शुल्क मर्चेंट QR बिक्री',
    card1_desc: 'मर्चेंट वॉलेट में तुरंत सेटलमेंट और क्रेडिट लिमिट में बढ़ोतरी।',
    card2_pill: '₹187 खर्च करें → ₹13 बचाएं',
    card2_title: 'ऑटोमैटिक चिल्लर बचत वॉल्ट',
    card2_desc: 'रोज़ के खर्च को ₹200 तक राउंड-अप कर ₹13 अपने-आप निवेश करता है।',
    card3_pill: 'ONDC / गिग पेआउट (+₹1,280)',
    card3_title: 'गिग और ONDC कैशफ्लो क्रेडिट',
    card3_desc: 'रोज़ की डिलीवरी और ONDC कमाई से बिना गारंटी लोन लिमिट बढ़ाएं।',
    goal_lbl: '₹5,000 इमरजेंसी सुरक्षा लक्ष्य',
  },
  ta: {
    nav_payments: 'பணம் & சேமிப்பு',
    nav_lending: 'AI கடன்',
    nav_investing: 'முதலீடு & பாதுகாப்பு',
    nav_arch: 'கட்டமைப்பு',
    aa_ready: 'UPI + AA தயார்',
    aa_partial: 'UPI மட்டும் (AA நிறுத்தம்)',
    aa_modal_title: 'UPI & அக்கவுண்ட் அக்ரிகேட்டர் இணைப்பு',
    aa_modal_desc: 'உங்கள் வங்கி மற்றும் UPI QR தரவு அனுமதியை இங்கே மாற்றலாம். AA நிறுத்தப்பட்டால் உடனடி கடன் தற்காலிகமாக நிற்கும்.',
    aa_sync_btn: 'AI உடன் ஒத்திசைக்கவும்',
    eyebrow: 'ஃபின்டெக் & வணிகம் · இந்தியாவின் அன்றாட UPI பரிவர்த்தனைக்காக',
    title: 'ஒவ்வொரு <span class="silver-grad">UPI பரிவர்த்தனையையும்</span> கடன் &amp; சேமிப்பாக மாற்றுங்கள்',
    desc: 'கிரானா கடைகள், கிக் தொழிலாளர்கள் மற்றும் புதிய முதலீட்டாளர்களுக்காக. கட்டணமில்லா UPI வசூல், பிணையில்லா தொழில் கடன் மற்றும் தானியங்கி சில்லறை சேமிப்பு.',
    kpi_bal: 'வணிகர் UPI இருப்பு',
    kpi_bal_sub: '0% கட்டணம் · உடனடி தீர்வு',
    kpi_ru: 'தானியங்கி சில்லறை சேமிப்பு',
    kpi_cred: 'முன்-அனுமதிக்கப்பட்ட கடன்',
    kpi_cred_sub: 'CIBIL / பிணை தேவையில்லை',
    kpi_inc: 'பாதுகாப்பு கவசம்',
    upi_card_title: 'நேரடி UPI பணப்புழக்கம் & சில்லறை சேமிப்பு',
    upi_card_desc: 'ஒவ்வொரு UPI செலவிலும் ₹10/₹50 சில்லறை தானாக சேமிக்கப்படும். ஒவ்வொரு QR விற்பனையும் உடனடி கடனுக்கான நம்பிக்கையை உருவாக்கும்.',
    btn_reset: 'மீட்டமை',
    coachTitle: 'AI நிதி ஆலோசகர்',
    tips: [
      { sev: 'positive', t: 'UPI சில்லறை சேமிப்பு செயல்பாட்டில்', d: 'அன்றாட UPI செலவுகளில் ₹10–₹50 ரவுண்ட்-அப் செய்வதால் ஆண்டுக்கு ₹15,000+ சேமிக்க முடியும்.' },
      { sev: 'info', t: 'பிணையில்லா வணிகக் கடன்', d: '30 நாள் QR விற்பனை ஒழுங்கை அடிப்படையாகக் கொண்டு உடனடி கடன் வரம்பு கிடைக்கும்.' },
      { sev: 'warning', t: 'பாதுகாப்பான தவணை வரம்பு', d: 'தினசரி UPI கழிப்பு சராசரி தினசரி வருமானத்தில் 25%-க்கு குறைவாக இருக்க வேண்டும்.' },
    ],
    arch_eyebrow: 'இந்தியா ஃபின்டெக் & வணிக கட்டமைப்பு',
    arch_title: '<span class="silver-grad">இந்தியாவின் அன்றாட பரிவர்த்தனைக்காக</span> வடிவமைக்கப்பட்டது',
    arch_desc: 'சிறு வணிகர்களை காகித வேலைகளில் சிக்க வைக்காமல், BharatVault AI நேரடியாக UPI பணப்புழக்கத்தை கடன் மதிப்பீடு, சில்லறை சேமிப்பு மற்றும் பாதுகாப்பான ரிசர்வுடன் இணைக்கிறது.',
    eq_1: 'தினசரி UPI',
    eq_2: 'பணப்புழக்க கடன்',
    eq_3_val: 'உள்ளடக்கம்',
    eq_3: 'கடன் & செல்வம்',
    arch_s1: '1. நான்கு தூண் இந்தியா ஸ்டாக் அமைப்பு',
    p1_tag: 'தூண் 01 · பணம் செலுத்தல்',
    p1_title: 'கட்டணமில்லா UPI & QR',
    p1_desc: 'கடைகளின் QR விற்பனை மற்றும் தினசரி UPI செலவுகளைப் பதிவு செய்து சில்லறை சேமிப்பைத் தொடங்குகிறது.',
    p2_tag: 'தூண் 02 · கடன்',
    p2_title: 'பணப்புழக்க கடன் மதிப்பீடு',
    p2_desc: '30 நாள் UPI ஒழுங்கு மற்றும் GST/ONDC பில்கள் மூலம் பிணையில்லா தொழில் கடன் வழங்குகிறது.',
    p3_tag: 'தூண் 03 · முதலீடு',
    p3_title: 'மைக்ரோ-SIP & பாதுகாப்பு',
    p3_desc: 'தினமும் ₹10–₹100 சில்லறையை லிக்விட் ஃபண்ட், தங்கம் அல்லது பாதுகாப்பான வால்ட்டில் முதலீடு செய்கிறது.',
    p4_tag: 'தூண் 04 · நிதி உள்ளடக்கம்',
    p4_title: 'தமிழ் / ஹிந்தி AI வழிகாட்டி',
    p4_desc: 'கடன் விதிமுறைகள், தினசரி கழிப்பு மற்றும் சந்தை அபாயங்களை எளிய மொழியில் விளக்குகிறது.',
    arch_s2: '2. கிரானா கடை உதாரணம்',
    arch_s2_sub: 'தினசரி UPI பணப்புழக்க மாதிரி',
    ex1_tag: 'தினசரி QR வரவு: ₹3,200 / நாள் (26 நாட்கள்)',
    ex1_main: 'AI மதிப்பெண்: 785 · பிரைம் வணிகர்',
    ex1_sub: 'பிணை இல்லாமல் நொடிகளில் <strong>₹1,50,000</strong> தொழில் கடன் முன்-அனுமதி.',
    ex2_tag: 'தினசரி UPI மூலம் தவணை',
    ex2_main: '₹1,714 / நாள் தானியங்கி கழிப்பு',
    ex2_sub: 'தினசரி QR வசூலில் இருந்து தானாகக் கழிக்கப்படும்—குறைந்த விற்பனை நாளில் சுமை இல்லை.',
    ex3_tag: 'தானியங்கி சேமிப்பு + பாதுகாப்பு',
    ex3_main: '₹122 / நாள் சில்லறை கையிருப்பு',
    ex3_sub: 'ஆண்டுக்கு ₹46,000+ அவசர நிதி; சிறிய முதலீட்டாளர்களை அதிக அபாயத்திலிருந்து AI பாதுகாக்கிறது.',
    arch_s3: '3. பாதுகாப்பு, தனியுரிமை & சரிபார்ப்பு',
    arch_s3_sub: 'ரெப்போ ஒருங்கிணைப்பு',
    sf1_t: 'அனுமதி அடிப்படையிலான AA தரவு',
    sf1_d: 'வாசிக்க மட்டும் அனுமதி பெற்ற பணப்புழக்கத் தரவுகளே கடன் மதிப்பீட்டிற்கு பயன்படுகிறது.',
    sf2_t: '25% தினசரி தவணை வரம்பு',
    sf2_d: 'தினசரி தவணை சராசரி UPI வருமானத்தில் 25%-ஐ தாண்டினால் AI கடனைத் தடுக்கும்.',
    sf3_t: 'இரட்டை-ஆரக்கிள் பாதுகாப்பு',
    sf3_d: 'ஹெட்ஜ் ரிசர்வ் <code>BTCDownVault.sol</code> பாதுகாப்புகளை (&gt;1% கார்டு &amp; ±15% பிரேக்கர்) கொண்டுள்ளது.',
    sf4_t: 'சரிபார்க்கப்பட்ட சிமுலேஷன்',
    sf4_d: '132 ஸ்ட்ரெஸ் சோதனைகள் மற்றும் 139 தேர்ச்சி பெற்ற ஸ்மார்ட்-கான்ட்ராக்ட் சோதனைகள் உள்ளன.',
    lend_photo_cap: 'உண்மையான வணிகர் · கிரானா UPI QR',
    lend_photo_tag: 'பிணை இல்லை',
    lend_eyebrow: 'அக்கவுண்ட் அக்ரிகேட்டர் + UPI மதிப்பீடு',
    lend_hero_title: 'உடனடி பணப்புழக்க கடன் முடிவு',
    lend_hero_desc: '30 நாள் UPI QR விற்பனை, சராசரி பில் மற்றும் GST பில்களை AI நேரடியாக மதிப்பிடுகிறது.',
    lend_inputs_title: 'பணப்புழக்க விவரங்கள் (AA / UPI)',
    lend_graph_title: 'கடன் தீர்வு vs மொத்த UPI வரவு வரைபடம்',
    lend_factor_title: 'AI மதிப்பெண் பிரிவு வரைபடம்',
    lend_decision_title: 'கடன் அனுமதி முடிவு',
    tap_section_title: 'நேரடி UPI ஓட்டத்தை அனுபவிக்க எந்தப் படத்தையும் தட்டவும்',
    card1_pill: 'QR ஸ்கேன் (+₹500)',
    card1_title: 'கட்டணமில்லா வணிகர் QR விற்பனை',
    card1_desc: 'வணிகர் பணப்பையில் உடனடி வரவு மற்றும் கடன் வரம்பு உயர்வு.',
    card2_pill: '₹187 செலவு → ₹13 சேமிப்பு',
    card2_title: 'தானியங்கி சில்லறை சேமிப்பு வால்ட்',
    card2_desc: 'தினசரி செலவை ₹200 ஆக உயர்த்தி ₹13-ஐ தானாக முதலீடு செய்யும்.',
    card3_pill: 'ONDC / கிக் வரவு (+₹1,280)',
    card3_title: 'கிக் & ONDC பணப்புழக்க கடன்',
    card3_desc: 'தினசரி ONDC வருமானத்தை பிணையில்லா கடன் வரம்பாக மாற்றுகிறது.',
    goal_lbl: '₹5,000 அவசர பாதுகாப்பு இலக்கு',
  },
};

let currentLang = 'en';
function applyLanguage(lang) {
  currentLang = lang;
  const t = I18N[lang] || I18N.en;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (t[key] !== undefined) {
      el.innerHTML = t[key];
    }
  });
  $('#i18n-eyebrow').textContent = t.eyebrow;
  $('#i18n-hero-title').innerHTML = t.title;
  $('#i18n-hero-desc').textContent = t.desc;
  $('#coach-heading').textContent = t.coachTitle;
  $('#coach-tips').innerHTML = t.tips
    .map((x) => `<div class="diag-item sev-${x.sev}"><strong>${x.t}</strong><p>${x.d}</p></div>`)
    .join('');
  updateAaStatusChip();
}

function updateAaStatusChip() {
  const t = I18N[currentLang] || I18N.en;
  const upiOk = $('#aa-fip-upi')?.checked ?? true;
  const bankOk = $('#aa-fip-bank')?.checked ?? true;
  const dot = $('#aa-dot');
  const txt = $('#aa-status-text');
  if (upiOk && bankOk) {
    txt.textContent = t.aa_ready;
    dot.classList.remove('paused');
  } else {
    txt.textContent = t.aa_partial;
    dot.classList.add('paused');
  }
}

$('#btn-aa-modal').addEventListener('click', () => {
  $('#aa-modal').hidden = false;
});
$('#btn-aa-close').addEventListener('click', () => {
  $('#aa-modal').hidden = true;
});
$('#aa-modal').addEventListener('click', (e) => {
  if (e.target === $('#aa-modal')) $('#aa-modal').hidden = true;
});
['#aa-fip-upi', '#aa-fip-bank', '#aa-fip-gst'].forEach((id) => {
  $(id).addEventListener('change', updateAaStatusChip);
});
$('#btn-aa-sync').addEventListener('click', () => {
  const gstChecked = $('#aa-fip-gst').checked;
  $('#l-gst').checked = gstChecked;
  $('#l-inflow').value = Math.max(25000, Math.min(500000, Math.round((upiState.balanceInr * 3.4) / 5000) * 5000));
  syncLendingLabels();
  runUnderwrite();
  updateAaStatusChip();
  $('#aa-modal').hidden = true;
});

$$('#lang-switch .lang-btn').forEach((b) => {
  b.addEventListener('click', () => {
    $$('#lang-switch .lang-btn').forEach((x) => x.classList.remove('active'));
    b.classList.add('active');
    applyLanguage(b.dataset.lang);
  });
});

// TAB 1: UPI Payments & Round-Up State
const upiState = {
  balanceInr: 24850,
  roundUpInr: 1460,
  scans: 84,
  dailyBars: [2600, 3150, 2890, 3420, 3100, 3850, 2485],
  ledger: [],
};

function resetUpi() {
  upiState.balanceInr = 24850;
  upiState.roundUpInr = 1460;
  upiState.scans = 84;
  upiState.dailyBars = [2600, 3150, 2890, 3420, 3100, 3850, 2485];
  upiState.ledger = [
    { cls: 'ok', msg: 'UPI QR Settlement +₹420 · 0% MDR · Cashflow Verified' },
    { cls: 'ok', msg: 'Auto Round-Up ₹187 → ₹200 · Saved +₹13 into Micro-Vault' },
    { cls: 'ok', msg: 'ONDC Order Credit +₹1,280 · AA Credit Line Synced' },
  ];
  renderUpi();
}

function renderUpiFlowChart() {
  const wrap = $('#upi-flow-chart');
  if (!wrap) return;
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Today'];
  const vals = upiState.dailyBars;
  const maxV = Math.max(...vals, 4000) * 1.15;
  const w = 520;
  const h = 124;
  const padL = 12;
  const padB = 22;
  const barW = 42;
  const gap = (w - padL * 2 - barW * vals.length) / (vals.length - 1);

  const bars = vals
    .map((v, i) => {
      const x = padL + i * (barW + gap);
      const bh = Math.max(8, ((v / maxV) * (h - padB - 18)));
      const y = h - padB - bh;
      const isToday = i === vals.length - 1;
      return `
        <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW}" height="${bh.toFixed(1)}" rx="6"
          fill="${isToday ? '#ef4444' : 'rgba(203,213,225,0.28)'}"
          stroke="${isToday ? '#fca5a5' : 'rgba(226,232,240,0.3)'}" stroke-width="1" />
        <text x="${(x + barW / 2).toFixed(1)}" y="${(y - 4).toFixed(1)}" text-anchor="middle"
          fill="${isToday ? '#ffffff' : '#94a3b8'}" font-size="9.5" font-family="monospace">₹${Math.round(v / 100) / 10}k</text>
        <text x="${(x + barW / 2).toFixed(1)}" y="${h - 5}" text-anchor="middle"
          fill="${isToday ? '#ef4444' : '#8b95a5'}" font-size="10" font-family="monospace">${days[i]}</text>
      `;
    })
    .join('');

  wrap.innerHTML = `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${bars}</svg>`;
}

function flashKpi(id) {
  const el = $(id);
  if (!el) return;
  el.classList.remove('kpi-flash');
  void el.offsetWidth;
  el.classList.add('kpi-flash');
}

function processUpiTxn(type, amount) {
  const amt = Math.max(1, Math.round(Number(amount) || 0));
  if (type === 'sale') {
    upiState.balanceInr += amt;
    upiState.dailyBars[6] += amt;
    upiState.scans += 1;
    upiState.ledger.unshift({
      cls: 'ok',
      msg: `QR Sale +${fmtInr(amt)} settled instantly (0% MDR) · Credit limit boosted`,
    });
    flashKpi('#p-kpi-balance');
    flashKpi('#p-kpi-credit');
  } else {
    const step = amt < 100 ? 10 : 50;
    const rounded = Math.ceil(amt / step) * step;
    const spare = rounded === amt ? 10 : rounded - amt;
    upiState.balanceInr = Math.max(0, upiState.balanceInr - rounded);
    upiState.roundUpInr += spare;
    upiState.scans += 1;
    upiState.ledger.unshift({
      cls: 'warn',
      msg: `UPI Spend ${fmtInr(amt)} → Rounded to ${fmtInr(rounded)} · Saved +${fmtInr(spare)} automatically`,
    });
    flashKpi('#p-kpi-roundup');
    flashKpi('#p-kpi-balance');
  }
  if (upiState.ledger.length > 20) upiState.ledger.pop();
  renderUpi();
}

function renderUpi() {
  $('#p-kpi-balance').textContent = fmtInr(upiState.balanceInr);
  $('#p-kpi-roundup').textContent = fmtInr(upiState.roundUpInr);
  $('#p-kpi-roundup-sub').textContent = `Saved from ${upiState.scans} daily UPI scans`;
  const estCredit = Math.round((upiState.balanceInr * 3.4) / 500) * 500;
  $('#p-kpi-credit').textContent = fmtInr(estCredit);

  const goalPct = Math.min(100, Math.round((upiState.roundUpInr / 5000) * 100));
  if ($('#goal-pct-lbl')) $('#goal-pct-lbl').textContent = `${goalPct}%`;
  if ($('#goal-bar-fill')) $('#goal-bar-fill').style.width = `${goalPct}%`;

  renderUpiFlowChart();
  $('#upi-ledger').innerHTML = upiState.ledger
    .map((l) => `<div class="log-entry ${l.cls}">${l.msg}</div>`)
    .join('');
}

$$('.photo-card[data-card-action]').forEach((card) => {
  const triggerCard = (e) => {
    const type = card.dataset.cardAction;
    const amt = Number(card.dataset.amt);
    processUpiTxn(type, amt);
    const flash = card.querySelector('.photo-flash');
    if (flash) {
      if (type === 'sale') {
        flash.textContent = `+${fmtInr(amt)} Credited!`;
      } else {
        const step = amt < 100 ? 10 : 50;
        const rounded = Math.ceil(amt / step) * step;
        const spare = rounded === amt ? 10 : rounded - amt;
        flash.textContent = `+${fmtInr(spare)} Saved!`;
      }
      flash.classList.add('show');
      setTimeout(() => flash.classList.remove('show'), 1400);
    }
    if (e && e.clientX && window.__trigger3DScatter) {
      window.__trigger3DScatter(e.clientX, e.clientY, 1.5);
    }
  };
  card.addEventListener('click', triggerCard);
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerCard(e);
    }
  });
});

$$('[data-upi-type]').forEach((btn) => {
  btn.addEventListener('click', () => {
    $$('[data-upi-type]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    processUpiTxn(btn.dataset.upiType, Number(btn.dataset.amt));
  });
});
$('#btn-upi-exec').addEventListener('click', () => {
  processUpiTxn($('#upi-mode').value, $('#upi-custom-amt').value);
});
$('#btn-upi-reset').addEventListener('click', resetUpi);

// TAB 2: AI Lending (UPI Cashflow Underwriter)
function syncLendingLabels() {
  $('#l-lbl-inflow').textContent = fmtInr($('#l-inflow').value);
  $('#l-lbl-days').textContent = `${$('#l-days').value}d`;
  $('#l-lbl-ticket').textContent = fmtInr($('#l-ticket').value);
  $('#l-lbl-bounce').textContent = `${Number($('#l-bounce').value).toFixed(1)}%`;
  $('#l-lbl-tenure').textContent = `${$('#l-tenure').value}d`;
  $('#l-lbl-req').textContent = fmtInr($('#l-req').value);
}

async function runUnderwrite() {
  const payload = {
    monthlyUpiInflowInr: Number($('#l-inflow').value),
    activeDaysPerMonth: Number($('#l-days').value),
    avgTicketInr: Number($('#l-ticket').value),
    bounceRatePct: Number($('#l-bounce').value),
    tenureDays: Number($('#l-tenure').value),
    requestedLoanInr: Number($('#l-req').value),
    gstRegistered: $('#l-gst').checked,
  };
  const res = await fetch('/api/india/underwrite', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
function renderScoreGauge(score, tier, approved) {
  const wrap = $('#lend-score-gauge');
  if (!wrap) return;
  const pct = Math.min(1, Math.max(0, (score - 300) / 600));
  const r = 56;
  const c = 2 * Math.PI * r;
  const dash = c * 0.75;
  const fill = dash * pct;
  const strokeCol = approved ? '#f8fafc' : '#ef4444';

  wrap.innerHTML = `
    <svg viewBox="0 0 148 148" style="width:100%;height:100%">
      <circle cx="74" cy="74" r="${r}" fill="none" stroke="rgba(148,163,184,0.16)" stroke-width="11"
        stroke-dasharray="${dash.toFixed(1)} ${c.toFixed(1)}" stroke-linecap="round"
        transform="rotate(135 74 74)" />
      <circle cx="74" cy="74" r="${r}" fill="none" stroke="${strokeCol}" stroke-width="11"
        stroke-dasharray="${fill.toFixed(1)} ${c.toFixed(1)}" stroke-linecap="round"
        transform="rotate(135 74 74)" />
      <text x="74" y="72" text-anchor="middle" fill="#ffffff" font-size="25" font-weight="700" font-family="monospace">${score}</text>
      <text x="74" y="90" text-anchor="middle" fill="#ef4444" font-size="9.5" font-weight="700" font-family="monospace">AI SCORE / 900</text>
      <text x="74" y="125" text-anchor="middle" fill="#cbd5e1" font-size="9.5" font-family="monospace">${tier}</text>
    </svg>
  `;
}

function renderLendChart(container, series) {
  if (!container || !series || series.length < 2) return;
  const width = 900;
  const height = 240;
  const pad = { top: 18, right: 24, bottom: 28, left: 76 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxVal = Math.max(...series.map((s) => Math.max(s.cumUpiSalesInr, s.remainingInr, s.paidInr)), 5000) * 1.08;
  const xOf = (i) => pad.left + (i / (series.length - 1)) * plotW;
  const yOf = (v) => pad.top + plotH - (v / maxVal) * plotH;
  const build = (fn) => series.map((s, i) => `${i === 0 ? 'M' : 'L'}${xOf(i).toFixed(1)},${yOf(fn(s)).toFixed(1)}`).join(' ');

  const salesPath = build((s) => s.cumUpiSalesInr);
  const remPath = build((s) => s.remainingInr);
  const paidPath = build((s) => s.paidInr);
  const salesArea = `${salesPath} L${xOf(series.length - 1).toFixed(1)},${(pad.top + plotH).toFixed(1)} L${xOf(0).toFixed(1)},${(pad.top + plotH).toFixed(1)} Z`;

  const grid = [0, 0.25, 0.5, 0.75, 1]
    .map((t) => {
      const y = pad.top + plotH * (1 - t);
      const val = Math.round(maxVal * t);
      return `<line x1="${pad.left}" y1="${y.toFixed(1)}" x2="${width - pad.right}" y2="${y.toFixed(1)}" stroke="rgba(148,163,184,0.12)"/>
              <text x="${pad.left - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="#94a3b8" font-size="10.5" font-family="monospace">${fmtInr(val)}</text>`;
    })
    .join('');

  const xTicks = [0, 0.25, 0.5, 0.75, 1]
    .map((t) => {
      const idx = Math.round(t * (series.length - 1));
      return `<text x="${xOf(idx).toFixed(1)}" y="${height - 6}" text-anchor="middle" fill="#94a3b8" font-size="10.5" font-family="monospace">D${series[idx].day}</text>`;
    })
    .join('');

  container.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">
      <defs>
        <linearGradient id="lendSalesGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f8fafc" stop-opacity="0.16"/>
          <stop offset="100%" stop-color="#f8fafc" stop-opacity="0"/>
        </linearGradient>
      </defs>
      ${grid}
      ${xTicks}
      <path d="${salesArea}" fill="url(#lendSalesGrad)" />
      <path d="${salesPath}" fill="none" stroke="#f8fafc" stroke-width="2.6" />
      <path d="${remPath}" fill="none" stroke="#ef4444" stroke-width="2.4" />
      <path d="${paidPath}" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 4" />
      <line id="lend-cx" x1="0" y1="${pad.top}" x2="0" y2="${pad.top + plotH}" stroke="rgba(248,250,252,0.35)" stroke-dasharray="3 3" visibility="hidden" />
      <rect id="lend-hit" x="${pad.left}" y="${pad.top}" width="${plotW}" height="${plotH}" fill="transparent" style="cursor:crosshair" />
    </svg>
  `;

  const hit = container.querySelector('#lend-hit');
  const cx = container.querySelector('#lend-cx');
  hit.addEventListener('mousemove', (e) => {
    const r = hit.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const idx = Math.round(ratio * (series.length - 1));
    const pt = series[idx];
    cx.setAttribute('x1', xOf(idx));
    cx.setAttribute('x2', xOf(idx));
    cx.setAttribute('visibility', 'visible');
    $('#lend-hover').textContent = `Day ${pt.day} · UPI Sales ${fmtInr(pt.cumUpiSalesInr)} · Balance Left ${fmtInr(pt.remainingInr)} · Repaid ${fmtInr(pt.paidInr)}`;
  });
  hit.addEventListener('mouseleave', () => cx.setAttribute('visibility', 'hidden'));
}

function renderScoreFactors(container, factors) {
  if (!container || !factors) return;
  container.innerHTML = factors
    .map((f) => {
      const pct = Math.min(100, Math.round((Math.abs(f.points) / f.max) * 100));
      const isNeg = f.points < 0;
      const sign = f.points > 0 ? '+' : '';
      return `
        <div class="fbar-row">
          <div class="fbar-meta">
            <span>${f.label}</span>
            <strong class="${isNeg ? 'neg' : ''}">${sign}${f.points} pts</strong>
          </div>
          <div class="fbar-track">
            <div class="fbar-fill ${isNeg ? 'red' : ''}" style="width:${pct}%"></div>
          </div>
        </div>
      `;
    })
    .join('');
}

  const d = await res.json();
  $('#lk-score').textContent = `${d.aiScore} / 900`;
  $('#lk-tier').textContent = d.tier;
  $('#lk-approved').textContent = fmtInr(d.approvedInr);
  $('#lk-max').textContent = `Max Eligible: ${fmtInr(d.maxEligibleInr)}`;
  $('#lk-daily').textContent = `${fmtInr(d.dailyDeductionInr)}/d`;
  $('#lk-pct').textContent = `${d.dailyDeductionPct}% of daily QR inflow`;
  $('#lk-apr').textContent = `${d.aprPct}%`;
  $('#lk-total').textContent = `Total Repay: ${fmtInr(d.totalRepayInr)}`;

  const v = $('#lk-verdict');
  v.textContent = d.approved ? 'INSTANT APPROVAL' : 'ADJUST TERMS';
  v.className = `verdict-pill ${d.approved ? 'tone-emerald' : 'tone-rose'}`;

  $('#lk-insights').innerHTML = d.insights
    .map((x) => `<div class="diag-item sev-${x.severity}"><strong>${x.title}</strong><p>${x.detail}</p></div>`)
    .join('');

  renderScoreGauge(d.aiScore, d.tier, d.approved);
  renderLendChart($('#lend-chart-wrap'), d.repaymentSeries);
  renderScoreFactors($('#lend-factor-bars'), d.scoreBreakdown);
}

['#l-inflow', '#l-days', '#l-ticket', '#l-bounce', '#l-tenure', '#l-req', '#l-gst'].forEach((id) => {
  $(id).addEventListener('input', () => {
    syncLendingLabels();
    runUnderwrite();
  });
});
$('#btn-underwrite').addEventListener('click', runUnderwrite);

// TAB 3: Investing & Hedging
function syncInvestLabels() {
  $('#i-lbl-txns').textContent = $('#i-txns').value;
  $('#i-lbl-ru').textContent = fmtInr($('#i-ru').value);
  $('#i-lbl-sip').textContent = fmtInr($('#i-sip').value);
  $('#i-lbl-mo').textContent = `${$('#i-mo').value}m`;
  const sh = Number($('#i-shock').value);
  $('#i-lbl-shock').textContent = `${sh > 0 ? '+' : ''}${sh}%`;
}

function renderInvestChart(container, series) {
  const width = 900;
  const height = 310;
  const pad = { top: 20, right: 24, bottom: 30, left: 76 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxVal = Math.max(...series.map((s) => Math.max(s.portfolioInr, s.contributedInr)), 1000) * 1.1;
  const xOf = (i) => pad.left + (i / (series.length - 1)) * plotW;
  const yOf = (v) => pad.top + plotH - (v / maxVal) * plotH;

  const build = (fn) => series.map((s, i) => `${i === 0 ? 'M' : 'L'}${xOf(i).toFixed(1)},${yOf(fn(s)).toFixed(1)}`).join(' ');
  const portPath = build((s) => s.portfolioInr);
  const contribPath = build((s) => s.contributedInr);
  const areaPath = `${portPath} L${xOf(series.length - 1).toFixed(1)},${(pad.top + plotH).toFixed(1)} L${xOf(0).toFixed(1)},${(pad.top + plotH).toFixed(1)} Z`;

  const grid = [0, 0.25, 0.5, 0.75, 1]
    .map((t) => {
      const y = pad.top + plotH * (1 - t);
      const val = Math.round(maxVal * t);
      return `<line x1="${pad.left}" y1="${y.toFixed(1)}" x2="${width - pad.right}" y2="${y.toFixed(1)}" stroke="rgba(148,163,184,0.12)"/>
              <text x="${pad.left - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="#94a3b8" font-size="10.5" font-family="monospace">${fmtInr(val)}</text>`;
    })
    .join('');

  const xTicks = [0, 0.25, 0.5, 0.75, 1]
    .map((t) => {
      const idx = Math.round(t * (series.length - 1));
      return `<text x="${xOf(idx).toFixed(1)}" y="${height - 6}" text-anchor="middle" fill="#94a3b8" font-size="10.5" font-family="monospace">M${series[idx].month}</text>`;
    })
    .join('');

  container.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">
      <defs>
        <linearGradient id="inrGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f8fafc" stop-opacity="0.18"/>
          <stop offset="100%" stop-color="#f8fafc" stop-opacity="0"/>
        </linearGradient>
      </defs>
      ${grid}
      ${xTicks}
      <path d="${areaPath}" fill="url(#inrGrad)"/>
      <path d="${contribPath}" fill="none" stroke="#ef4444" stroke-width="2.2" stroke-dasharray="5 4"/>
      <path d="${portPath}" fill="none" stroke="#f8fafc" stroke-width="2.8"/>
      <line id="inv-cx" x1="0" y1="${pad.top}" x2="0" y2="${pad.top + plotH}" stroke="rgba(248,250,252,0.35)" stroke-dasharray="3 3" visibility="hidden"/>
      <rect id="inv-hit" x="${pad.left}" y="${pad.top}" width="${plotW}" height="${plotH}" fill="transparent" style="cursor:crosshair"/>
    </svg>
  `;

  const hit = container.querySelector('#inv-hit');
  const cx = container.querySelector('#inv-cx');
  hit.addEventListener('mousemove', (e) => {
    const r = hit.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const idx = Math.round(ratio * (series.length - 1));
    const pt = series[idx];
    cx.setAttribute('x1', xOf(idx));
    cx.setAttribute('x2', xOf(idx));
    cx.setAttribute('visibility', 'visible');
    $('#inv-hover').textContent = `Month ${pt.month} · Principal ${fmtInr(pt.contributedInr)} · Value ${fmtInr(pt.portfolioInr)}`;
  });
  hit.addEventListener('mouseleave', () => cx.setAttribute('visibility', 'hidden'));
}

async function runInvestSim() {
  const payload = {
    strategy: $('#i-strategy').value,
    dailySpendTxns: Number($('#i-txns').value),
    avgRoundUpInr: Number($('#i-ru').value),
    extraDailySipInr: Number($('#i-sip').value),
    months: Number($('#i-mo').value),
    btcShockPct: Number($('#i-shock').value),
  };
  const res = await fetch('/api/india/invest', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const d = await res.json();
  $('#ik-daily').textContent = fmtInr(d.dailyContribution);
  $('#ik-monthly').textContent = `${fmtInr(d.monthlyContribution)} / month`;
  $('#ik-contrib').textContent = fmtInr(d.totalContributedInr);
  $('#ik-proj').textContent = fmtInr(d.projectedValueInr);
  $('#ik-yield').textContent = `Target Yield: ${d.annualYieldPct}% p.a.`;
  $('#ik-gain').textContent = `+${fmtInr(d.netGainInr)}`;
  $('#ik-hedge').textContent = d.hedgeAllocPct > 0 ? `${d.hedgeAllocPct}% Inverse Hedge Sleeve` : 'Zero Volatility Risk';
  renderInvestChart($('#inv-chart-wrap'), d.series);
}

['#i-strategy', '#i-txns', '#i-ru', '#i-sip', '#i-mo', '#i-shock'].forEach((id) => {
  $(id).addEventListener('input', () => {
    syncInvestLabels();
    runInvestSim();
  });
});
$('#btn-invest').addEventListener('click', runInvestSim);

async function loadArchiveDropdown() {
  try {
    const res = await fetch('/api/overview');
    const ov = await res.json();
    const sel = $('#i-core-select');
    sel.innerHTML = ov.scenarios
      .map((s, idx) => `<option value="${idx}">${s.name}</option>`)
      .join('');
    const updateBox = () => {
      const sc = ov.scenarios[Number(sel.value) || 0];
      if (!sc) return;
      $('#i-core-summary').innerHTML = `
        <div>Days: ${sc.days} · BTC: ${fmtPct(sc.btcReturnPct)}</div>
        <div>Gross NAV: ${fmtUsd(sc.finalNav)} (${fmtPct(sc.navReturnPct)})</div>
        <div>Net NAV: ${fmtUsd(sc.finalNetNav)} (${fmtPct(sc.netReturnPct)})</div>
      `;
    };
    sel.addEventListener('change', updateBox);
    updateBox();
  } catch (_) {}
}

// 3D Interactive Particle Constellation + Touch/Click Scatter Engine
function init3DScatterEngine() {
  const canvas = $('#fx-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w = 0;
  let h = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const resize = () => {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  const COUNT = 95;
  const focal = 520;
  const nodes = [];
  const shards = [];
  const ripples = [];

  for (let i = 0; i < COUNT; i++) {
    const bx = (Math.random() - 0.5) * 1400;
    const by = (Math.random() - 0.5) * 900;
    const bz = (Math.random() - 0.5) * 600;
    nodes.push({
      bx,
      by,
      bz,
      x: bx,
      y: by,
      z: bz,
      vx: 0,
      vy: 0,
      vz: 0,
      size: 1.6 + Math.random() * 2.4,
      isRed: i % 5 === 0,
      phase: Math.random() * Math.PI * 2,
    });
  }

  const pointer = { x: -9999, y: -9999, active: false };

  function triggerScatter(clientX, clientY, power = 1.0) {
    const cx = clientX - w / 2;
    const cy = clientY - h / 2;
    ripples.push({ x: clientX, y: clientY, r: 6, maxR: 220 * power, alpha: 0.75 });

    // Blast existing 3D nodes outward in 3D space
    for (const n of nodes) {
      const scale = focal / (focal + n.z + 240);
      const sx = w / 2 + n.x * scale;
      const sy = h / 2 + n.y * scale;
      const dx = sx - clientX;
      const dy = sy - clientY;
      const dist = Math.hypot(dx, dy);
      if (dist < 280 * power) {
        const f = ((280 * power - dist) / (280 * power)) * 28 * power;
        const ang = Math.atan2(dy, dx) || Math.random() * Math.PI * 2;
        n.vx += Math.cos(ang) * f;
        n.vy += Math.sin(ang) * f;
        n.vz += (Math.random() - 0.5) * f * 1.8;
      }
    }

    // Spawn temporary 3D metallic & crimson shards that scatter from touch point
    const shardCount = Math.round(22 * power);
    for (let i = 0; i < shardCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (3 + Math.random() * 9) * power;
      shards.push({
        x: cx,
        y: cy,
        z: -80 + (Math.random() - 0.5) * 120,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        vz: (Math.random() - 0.5) * 14 * power,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.28,
        size: 3 + Math.random() * 5,
        life: 1,
        decay: 0.016 + Math.random() * 0.015,
        isRed: Math.random() < 0.42,
      });
    }
  }

  window.addEventListener('pointermove', (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
  });
  window.addEventListener('pointerleave', () => {
    pointer.active = false;
  });
  window.addEventListener('pointerdown', (e) => {
    triggerScatter(e.clientX, e.clientY, 1.15);
  });
  window.addEventListener(
    'touchstart',
    (e) => {
      const t = e.touches[0];
      if (t) triggerScatter(t.clientX, t.clientY, 1.25);
    },
    { passive: true }
  );
  window.addEventListener(
    'touchmove',
    (e) => {
      const t = e.touches[0];
      if (t) {
        pointer.x = t.clientX;
        pointer.y = t.clientY;
        pointer.active = true;
      }
    },
    { passive: true }
  );

  window.__trigger3DScatter = triggerScatter;

  let t = 0;
  function frame() {
    t += 0.012;
    ctx.clearRect(0, 0, w, h);

    const projected = [];
    for (const n of nodes) {
      // Gentle 3D orbital drift
      const tx = n.bx + Math.sin(t + n.phase) * 28;
      const ty = n.by + Math.cos(t * 0.8 + n.phase) * 22;
      const tz = n.bz + Math.sin(t * 0.6 + n.phase) * 35;

      // Spring back toward 3D anchor
      n.vx += (tx - n.x) * 0.025;
      n.vy += (ty - n.y) * 0.025;
      n.vz += (tz - n.z) * 0.025;

      // Hover / touch repulsion field
      const scale0 = focal / Math.max(80, focal + n.z + 240);
      const sx0 = w / 2 + n.x * scale0;
      const sy0 = h / 2 + n.y * scale0;
      if (pointer.active) {
        const dx = sx0 - pointer.x;
        const dy = sy0 - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 140 && dist > 0.1) {
          const rep = ((140 - dist) / 140) * 2.8;
          n.vx += (dx / dist) * rep;
          n.vy += (dy / dist) * rep;
          n.vz -= rep * 1.1;
        }
      }

      n.vx *= 0.89;
      n.vy *= 0.89;
      n.vz *= 0.89;
      n.x += n.vx;
      n.y += n.vy;
      n.z += n.vz;

      const scale = focal / Math.max(80, focal + n.z + 240);
      const sx = w / 2 + n.x * scale;
      const sy = h / 2 + n.y * scale;
      projected.push({ sx, sy, scale, z: n.z, size: n.size, isRed: n.isRed });
    }

    // Draw 3D constellation links
    for (let i = 0; i < projected.length; i++) {
      const a = projected[i];
      if (a.sx < -60 || a.sx > w + 60 || a.sy < -60 || a.sy > h + 60) continue;
      for (let j = i + 1; j < projected.length; j++) {
        const b = projected[j];
        const dx = a.sx - b.sx;
        const dy = a.sy - b.sy;
        const d2 = dx * dx + dy * dy;
        if (d2 < 14400) {
          const alpha = (1 - Math.sqrt(d2) / 120) * 0.22;
          ctx.strokeStyle = a.isRed || b.isRed ? `rgba(239, 68, 68, ${alpha})` : `rgba(203, 213, 225, ${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
          ctx.stroke();
        }
      }
    }

    // Draw 3D nodes
    for (const p of projected) {
      const r = Math.max(0.9, p.size * p.scale);
      const alpha = Math.min(0.9, Math.max(0.18, p.scale * 0.65));
      ctx.fillStyle = p.isRed ? `rgba(239, 68, 68, ${alpha})` : `rgba(226, 232, 240, ${alpha})`;
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw 3D scattered shards
    for (let i = shards.length - 1; i >= 0; i--) {
      const s = shards[i];
      s.x += s.vx;
      s.y += s.vy;
      s.z += s.vz;
      s.vx *= 0.96;
      s.vy *= 0.96;
      s.vz *= 0.96;
      s.rot += s.vRot;
      s.life -= s.decay;
      if (s.life <= 0) {
        shards.splice(i, 1);
        continue;
      }
      const scale = focal / Math.max(60, focal + s.z + 240);
      const sx = w / 2 + s.x * scale;
      const sy = h / 2 + s.y * scale;
      const sz = s.size * scale * s.life;

      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(s.rot);
      ctx.fillStyle = s.isRed
        ? `rgba(239, 68, 68, ${s.life * 0.9})`
        : `rgba(226, 232, 240, ${s.life * 0.9})`;
      ctx.fillRect(-sz, -sz * 0.55, sz * 2, sz * 1.1);
      ctx.restore();
    }

    // Draw touch shockwave rings
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += (rp.maxR - rp.r) * 0.14;
      rp.alpha *= 0.91;
      if (rp.alpha < 0.02) {
        ripples.splice(i, 1);
        continue;
      }
      ctx.strokeStyle = `rgba(239, 68, 68, ${rp.alpha})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// Interactive 3D Perspective Tilt + Scatter on 3D Render Cards
function init3DCardTilt() {
  $$('.render-frame.tilt-3d').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      const rx = (0.5 - py) * 14;
      const ry = (px - 0.5) * 16;
      card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
      card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(1.02)`;
    });

    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });

    card.addEventListener('pointerdown', (e) => {
      card.classList.add('burst-active');
      if (window.__trigger3DScatter) {
        window.__trigger3DScatter(e.clientX, e.clientY, 1.6);
      }
      setTimeout(() => card.classList.remove('burst-active'), 360);
    });
  });
}

// Init
applyLanguage('en');
resetUpi();
syncLendingLabels();
runUnderwrite();
syncInvestLabels();
runInvestSim();
loadArchiveDropdown();
init3DScatterEngine();
init3DCardTilt();
