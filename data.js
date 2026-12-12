// Editorial Art Generator (zero external image dependencies, crisp SVG illustrations)
window.createEditorialArt = function createEditorialArt(palette, motif, title) {
  const [c1, c2, c3] = palette;
  const safeTitle = (title || "").replace(/[<>&"]/g, "");
  const motifs = {
    grid: `
      <g opacity="0.24" stroke="${c3}" stroke-width="1.2">
        <line x1="0" y1="60" x2="640" y2="60"/><line x1="0" y1="120" x2="640" y2="120"/>
        <line x1="0" y1="180" x2="640" y2="180"/><line x1="0" y1="240" x2="640" y2="240"/>
        <line x1="0" y1="300" x2="640" y2="300"/>
        <line x1="120" y1="0" x2="120" y2="360"/><line x1="240" y1="0" x2="240" y2="360"/>
        <line x1="360" y1="0" x2="360" y2="360"/><line x1="480" y1="0" x2="480" y2="360"/>
      </g>
      <path d="M40 280 L160 220 L260 245 L390 135 L500 165 L600 80" fill="none" stroke="${c3}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="390" cy="135" r="8" fill="#ffffff"/>
      <circle cx="600" cy="80" r="10" fill="${c3}"/>
    `,
    globe: `
      <circle cx="320" cy="180" r="120" fill="none" stroke="${c3}" stroke-width="2.5" opacity="0.7"/>
      <ellipse cx="320" cy="180" rx="58" ry="120" fill="none" stroke="${c3}" stroke-width="2" opacity="0.55"/>
      <line x1="200" y1="180" x2="440" y2="180" stroke="${c3}" stroke-width="2" opacity="0.55"/>
      <path d="M218 125 Q320 155 422 125" fill="none" stroke="${c3}" stroke-width="2" opacity="0.5"/>
      <path d="M218 235 Q320 205 422 235" fill="none" stroke="${c3}" stroke-width="2" opacity="0.5"/>
      <circle cx="378" cy="140" r="7" fill="#ffffff"/>
      <circle cx="268" cy="212" r="6" fill="${c3}"/>
    `,
    city: `
      <g fill="${c3}" opacity="0.32">
        <rect x="60" y="160" width="54" height="200"/><rect x="128" y="110" width="66" height="250"/>
        <rect x="208" y="185" width="48" height="175"/><rect x="272" y="75" width="84" height="285"/>
        <rect x="372" y="135" width="64" height="225"/><rect x="452" y="95" width="76" height="265"/>
        <rect x="542" y="170" width="52" height="190"/>
      </g>
      <circle cx="515" cy="70" r="32" fill="${c3}" opacity="0.75"/>
    `,
    orbit: `
      <circle cx="320" cy="180" r="42" fill="${c3}" opacity="0.9"/>
      <ellipse cx="320" cy="180" rx="185" ry="62" transform="rotate(-18 320 180)" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.65"/>
      <ellipse cx="320" cy="180" rx="150" ry="48" transform="rotate(24 320 180)" fill="none" stroke="${c3}" stroke-width="2" opacity="0.75"/>
      <circle cx="482" cy="134" r="9" fill="#ffffff"/>
    `,
    wave: `
      <path d="M0 240 Q160 150 320 220 T640 190 L640 360 L0 360 Z" fill="${c3}" opacity="0.35"/>
      <path d="M0 270 Q180 200 340 265 T640 230 L640 360 L0 360 Z" fill="${c3}" opacity="0.55"/>
      <circle cx="150" cy="110" r="38" fill="#ffffff" opacity="0.2"/>
    `,
    stadium: `
      <ellipse cx="320" cy="215" rx="220" ry="95" fill="none" stroke="${c3}" stroke-width="4" opacity="0.7"/>
      <ellipse cx="320" cy="215" rx="155" ry="62" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.55"/>
      <line x1="320" y1="120" x2="320" y2="310" stroke="#ffffff" stroke-width="2" opacity="0.4"/>
      <circle cx="320" cy="215" r="24" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.55"/>
    `
  };

  const uid = "g" + Math.random().toString(36).slice(2, 8);
  return `
    <svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${safeTitle}">
      <defs>
        <linearGradient id="${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${c1}" />
          <stop offset="100%" stop-color="${c2}" />
        </linearGradient>
      </defs>
      <rect width="640" height="360" fill="url(#${uid})" />
      ${motifs[motif] || motifs.grid}
    </svg>
  `;
};

window.INITIAL_ARTICLES = [
  {
    id: "art-1",
    category: "India",
    title: "Solar-Powered Dedicated Freight & Port Rail Corridor Clears Final Cabinet Nod Across Six States",
    deck: "High-capacity electrified tracks connecting western industrial hubs in Gujarat and Maharashtra to eastern ports will cut logistics transit times by 38%.",
    author: "Aarav Deshmukh",
    role: "National Infrastructure Editor",
    publishedAt: "16 mins ago",
    readTime: "6 min read",
    isBreaking: true,
    isHero: true,
    views: 64200,
    palette: ["#0f172a", "#1e3a5f", "#f97316"],
    motif: "grid",
    paragraphs: [
      "NEW DELHI — The Union Cabinet cleared final funding and land-integration milestones on Friday for a 1,640-kilometre solar-backed Dedicated Freight and Coastal Port Corridor spanning Gujarat, Maharashtra, Madhya Pradesh, Chhattisgarh, Odisha, and West Bengal.",
      "Under the blueprint prepared by the Ministry of Railways and the National Highway & Logistics Council, traction substations along the route will draw 70% of daytime power from captive utility solar parks in Kutch and central India.",
      "Logistics economists say double-stack container trains running at 100 km/h will sharply bring down India's freight cost as a share of GDP—helping electronics, auto-component, and textile exporters meet tighter European and Southeast Asian delivery windows.",
      "Independent supply-chain analysts noted that seamless port-gate customs digitisation at JNPT, Mundra, and Paradip will be equally critical to unlocking the full ₹1.12 lakh crore infrastructure outlay.",
      "Tender packages for signalling automation and regenerative-braking locomotives are scheduled to open next month, with first commercial runs targeted for late 2028."
    ],
    comments: [
      { author: "Vikram Nair", time: "9m ago", text: "Double-stack electric corridors linking western factories directly to eastern ports is huge for MSME exporters." },
      { author: "Sneha Kulkarni", time: "3m ago", text: "Good to see captive solar traction baked into the rail corridor from day one." }
    ]
  },
  {
    id: "art-2",
    category: "Technology",
    title: "Bengaluru Silicon Consortium Unveils Edge AI Chip Cutting Inference Power by 70%",
    deck: "Designed under the India Semiconductor Mission, the processor enables multilingual voice and medical diagnostics offline on low-wattage devices.",
    author: "Rhea Menon",
    role: "Bengaluru Tech Bureau",
    publishedAt: "38 mins ago",
    readTime: "5 min read",
    isBreaking: true,
    isSecondaryHero: true,
    views: 49800,
    palette: ["#1e1b4b", "#312e81", "#a78bfa"],
    motif: "grid",
    paragraphs: [
      "BENGALURU — A joint engineering team of Indian fabless startups and IIT researchers demonstrated a hybrid compute-in-memory AI accelerator on Thursday that slashes inference energy draw by 70%.",
      "Crucially for India's public digital infrastructure, the chip is tuned to run Indic-language speech recognition and primary healthcare triage models locally on tablets and rural kiosk terminals without constant 4G/5G connectivity.",
      "Pilot deployments with district hospitals in Karnataka and Tamil Nadu showed sub-second response times while consuming under 8 watts—allowing uninterrupted operation on compact solar-battery setups."
    ],
    comments: [
      { author: "Karthik R.", time: "18m ago", text: "Offline Indic voice models on low-power hardware will unlock real rural adoption." }
    ]
  },
  {
    id: "art-3",
    category: "Business",
    title: "UPI Cross-Border Merchant Settlement Expands to Seven New Asian & Gulf Markets",
    deck: "Indian travellers and MSME digital exporters can now settle instant rupee-denominated invoices across more than 240,000 overseas merchant terminals.",
    author: "Siddharth Iyer",
    role: "Mumbai Markets & Fintech",
    publishedAt: "1 hr ago",
    readTime: "4 min read",
    isBreaking: false,
    isSecondaryHero: true,
    views: 43500,
    palette: ["#14532d", "#166534", "#4ade80"],
    motif: "city",
    paragraphs: [
      "MUMBAI — NPCI International and partner central banks announced an expansion of real-time QR merchant acceptance across seven additional corridors in Southeast Asia and the Gulf Cooperation Council on Thursday.",
      "For Indian small businesses and freelancers, the updated settlement rail reduces FX reconciliation delays from three business days to near-instant confirmation with transparent mid-market spreads.",
      "Banking analysts on Dalal Street noted that rising cross-border UPI volumes are also accelerating fintech API adoption at GIFT City's international financial hub."
    ],
    comments: []
  },
  {
    id: "art-4",
    category: "Politics",
    title: "Parliamentary Panel Proposes Real-Time Transparency Norms for Digital Political Ads",
    deck: "Draft framework recommends verified advertiser KYC and public spending archives across news portals, video apps, and social platforms.",
    author: "Nandini Bhardwaj",
    role: "Parliament & Policy",
    publishedAt: "2 hrs ago",
    readTime: "5 min read",
    isBreaking: true,
    isSecondaryHero: true,
    views: 33200,
    palette: ["#450a0a", "#7f1d1d", "#f87171"],
    motif: "city",
    paragraphs: [
      "NEW DELHI — A bipartisan Parliamentary Standing Committee tabled recommendations on Thursday urging standardized, real-time public disclosures for sponsored political and civic advocacy campaigns online.",
      "Under the proposed norms, ad networks and major Indian digital publishers would display verified sponsor names, state-level targeting criteria, and expenditure bands within 24 hours of ad activation.",
      "Industry bodies including the Advertising Standards Council and digital publisher alliances welcomed uniform labelling rules that distinguish legitimate brand advertising from campaign messaging."
    ],
    comments: []
  },
  {
    id: "art-5",
    category: "World",
    title: "India–Mediterranean Maritime & Clean-Hydrogen Trade Corridor Advances at Ministerial Meet",
    deck: "Port operators from Mumbai, Mundra, Haifa, and Piraeus align on green-shipping bunkering standards and unified customs e-bills.",
    author: "Kabir Sengupta",
    role: "Diplomatic Affairs",
    publishedAt: "3 hrs ago",
    readTime: "5 min read",
    isBreaking: false,
    views: 29400,
    palette: ["#0f172a", "#1d4ed8", "#38bdf8"],
    motif: "globe",
    paragraphs: [
      "NEW DELHI — Senior maritime and trade officials from India, the Gulf, and Mediterranean partner states agreed Thursday on a unified digital bill-of-lading protocol aimed at trimming container turnaround times along the IMEC sea-land corridor.",
      "Green ammonia and hydrogen bunkering trials between Kandla and Mediterranean ports are slated to begin next year, giving Indian clean-fuel exporters early priority berths."
    ],
    comments: []
  },
  {
    id: "art-6",
    category: "Science",
    title: "NIOT & ISRO Autonomous Deep-Ocean Gliders Map Bay of Bengal Thermal Ecosystems",
    deck: "Acoustic telemetry from 4,000 metres below surface improves cyclone intensity forecasts and reveals heat-resilient marine enzymes.",
    author: "Dr. Kavita Krishnan",
    role: "Science & Space Desk",
    publishedAt: "4 hrs ago",
    readTime: "6 min read",
    isBreaking: false,
    views: 26700,
    palette: ["#042f2e", "#115e59", "#2dd4bf"],
    motif: "wave",
    paragraphs: [
      "CHENNAI — Scientists at the National Institute of Ocean Technology (NIOT), working alongside ISRO satellite telemetry teams, completed a 120-day deep-sea survey of the Bay of Bengal abyssal ridge.",
      "Beyond discovering heat-tolerant marine microbes useful in industrial bioprocessing, the fleet's continuous subsurface temperature profiles have already improved 72-hour cyclone intensification models along India's eastern coast."
    ],
    comments: []
  },
  {
    id: "art-7",
    category: "Sports",
    title: "How Real-Time Ball-Tracking Telemetry Is Reshaping IPL & Ranji Death-Bowling Tactics",
    deck: "Analysts at Mumbai and Bengaluru academies now measure seam release angles and yorker dispersion margins to the millimetre.",
    author: "Rohan Malhotra",
    role: "Cricket & Analytics",
    publishedAt: "5 hrs ago",
    readTime: "4 min read",
    isBreaking: false,
    views: 54100,
    palette: ["#0c4a6e", "#0369a1", "#38bdf8"],
    motif: "stadium",
    paragraphs: [
      "MUMBAI — Walk into a domestic cricket performance lab in Mumbai or Bengaluru today and speed-gun readouts are only half the story. Bowling coaches now track seam-axis stability and release-point consistency across 24-ball death-overs simulations.",
      "With batting strike rates climbing across both the IPL and domestic white-ball tournaments, captains are relying on live matchup heatmaps to adjust fine-leg and deep-point angles ball by ball."
    ],
    comments: []
  },
  {
    id: "art-8",
    category: "Culture",
    title: "Why Independent Print Editions & Regional Newsletters Are Booming in India's Tier-2 Cities",
    deck: "Readers in Jaipur, Kochi, Pune, and Lucknow are choosing calm, curated journalism paired with respectful local brand sponsorships.",
    author: "Ananya Chatterjee",
    role: "Media & Culture Critic",
    publishedAt: "6 hrs ago",
    readTime: "5 min read",
    isBreaking: false,
    views: 22900,
    palette: ["#3b0764", "#581c87", "#e879f9"],
    motif: "wave",
    paragraphs: [
      "PUNE — Across college towns and fast-growing Tier-2 commercial centres, a new wave of bilingual weekend print broadsheets and morning email briefings is building loyal paid and ad-supported readerships.",
      "Publishers say readers tired of clickbait alerts value crisp reporting on civic infrastructure, regional startups, and culture—while local and national brands see far stronger recall in clutter-free ad slots."
    ],
    comments: []
  },
  {
    id: "art-9",
    category: "Opinion",
    title: "Why Human-Edited Front Pages Still Matter Amid India's Hyper-Active Social Feeds",
    deck: "Editorial judgment and verification cannot be replaced by engagement-hungry recommendation loops.",
    author: "Meera Subramanian",
    role: "Editorial Board",
    publishedAt: "3 hrs ago",
    readTime: "4 min read",
    isBreaking: false,
    views: 19400,
    palette: ["#18181b", "#27272a", "#f87171"],
    motif: "grid",
    paragraphs: [
      "In a country adding tens of millions of mobile-first readers every year, unchecked algorithmic amplification routinely rewards sensationalism over verified reporting. A human-edited front page makes a clear commitment: context and accuracy come first.",
      "Sustainable digital newsrooms in India thrive when credible journalism is paired with transparent, cleanly designed commercial ad spaces rather than intrusive popups."
    ],
    comments: []
  },
  {
    id: "art-10",
    category: "Opinion",
    title: "Indian Brands Are Moving Beyond Cookie Tracking Toward High-Trust Editorial Context",
    deck: "Contextual placements beside business, tech, and policy reporting consistently beat noisy retargeting banners.",
    author: "Vikramaditya Rao",
    role: "Media Strategy Columnist",
    publishedAt: "5 hrs ago",
    readTime: "4 min read",
    isBreaking: false,
    views: 17100,
    palette: ["#172554", "#1e3a8a", "#60a5fa"],
    motif: "city",
    paragraphs: [
      "Under India's Digital Personal Data Protection framework, marketers are rethinking how they reach decision-makers without invasive third-party trackers.",
      "Contextual sponsorships inside trusted newsrooms—whether a fintech brand beside Dalal Street coverage or an EV fleet maker on an infrastructure report—deliver measurable brand lift while keeping reader trust intact."
    ],
    comments: []
  },
  {
    id: "art-11",
    category: "Opinion",
    title: "Indian Cities Must Build Shade Corridors Alongside Every New Metro Line",
    deck: "Tree canopies, permeable footpaths, and cool roofs can lower street-level heat stress by up to 5.5°C.",
    author: "Dr. Farhan Siddiqui",
    role: "Urban Climate Fellow",
    publishedAt: "7 hrs ago",
    readTime: "3 min read",
    isBreaking: false,
    views: 15800,
    palette: ["#064e3b", "#047857", "#34d399"],
    motif: "wave",
    paragraphs: [
      "As peak summer temperatures test power grids from Delhi-NCR to Nagpur and Ahmedabad, last-mile walking routes to metro stations remain dangerously exposed. Integrating shaded walkways into municipal capital budgets is no longer optional."
    ],
    comments: []
  },
  {
    id: "art-hi-1",
    category: "Hindi",
    title: "सौर ऊर्जा आधारित राष्ट्रीय फ्रेट कॉरिडोर को मिली मंजूरी, छह राज्यों में माल ढुलाई होगी 38% तेज",
    deck: "गुजरात और महाराष्ट्र के औद्योगिक केंद्रों को पूर्वी बंदरगाहों से जोड़ने वाला 1,640 किमी लंबा हाई-स्पीड रेल मार्ग हरित ऊर्जा से चलेगा।",
    author: "विवेक त्रिपाठी",
    role: "हिंदी राष्ट्रीय ब्यूरो",
    publishedAt: "20 mins ago",
    readTime: "4 min read",
    isBreaking: true,
    views: 44100,
    palette: ["#7c2d12", "#c2410c", "#fb923c"],
    motif: "grid",
    paragraphs: [
      "नई दिल्ली — देश के छह प्रमुख राज्यों से होकर गुजरने वाले 1,640 किलोमीटर लंबे सौर-ऊर्जा आधारित डेडिकेटेड फ्रेट कॉरिडोर को अंतिम प्रशासनिक और वित्तीय मंजूरी मिल गई है। इस परियोजना का मुख्य उद्देश्य पश्चिमी औद्योगिक केंद्रों को सीधे पूर्वी बंदरगाहों से जोड़कर लॉजिस्टिक्स लागत को कम करना है।",
      "रेलवे और लॉजिस्टिक्स विशेषज्ञों के अनुसार, दिन के समय इस कॉरिडोर की लगभग 70 प्रतिशत बिजली आवश्यकता कच्छ और मध्य भारत के सोलर पार्कों से पूरी होगी। डबल-स्टैक कंटेनर ट्रेनें 100 किमी प्रति घंटे की रफ्तार से चल सकेंगी।",
      "आर्थिक विश्लेषकों का मानना है कि समय पर माल पहुंचने से भारत के एमएसएमई, ऑटो पार्ट्स और टेक्सटाइल निर्यातकों को वैश्विक बाजारों में बड़ी बढ़त मिलेगी। बंदरगाहों पर डिजिटल कस्टम्स क्लीयरेंस को भी इस कॉरिडोर के साथ एकीकृत किया जा रहा है।"
    ],
    comments: []
  },
  {
    id: "art-hi-2",
    category: "Hindi",
    title: "यूपीआई क्रॉस-बॉर्डर पेमेंट का सात नए एशियाई और खाड़ी देशों में विस्तार, भारतीय व्यापारियों को सीधा लाभ",
    deck: "विदेश यात्रा करने वाले भारतीयों और छोटे निर्यातकों के लिए 2.4 लाख से अधिक मर्चेंट टर्मिनल पर रीयल-टाइम रुपये भुगतान की सुविधा शुरू।",
    author: "प्रिया शर्मा",
    role: "फिनटेक और बाजार डेस्क",
    publishedAt: "1 hr ago",
    readTime: "4 min read",
    isBreaking: false,
    views: 36800,
    palette: ["#14532d", "#15803d", "#4ade80"],
    motif: "city",
    paragraphs: [
      "मुंबई — भारतीय डिजिटल भुगतान प्रणाली यूपीआई ने दक्षिण-पूर्व एशिया और खाड़ी देशों के सात नए बाजारों में अपनी मर्चेंट सेटलमेंट सेवा का विस्तार कर दिया है। इससे भारतीय पर्यटकों के साथ-साथ फ्रीलांसरों और छोटे डिजिटल निर्यातकों को भी तुरंत भुगतान प्राप्ति की सुविधा मिलेगी।",
      "बैंकिंग विशेषज्ञों के अनुसार, पहले अंतरराष्ट्रीय इनवॉइस के निपटान में दो से तीन कार्यदिवस लगते थे, जबकि नई रीयल-टाइम क्यूआर प्रणाली से पारदर्शी विनिमय दर पर तुरंत सेटलमेंट संभव होगा।"
    ],
    comments: []
  },
  {
    id: "art-hi-3",
    category: "Hindi",
    title: "बेंगलुरु की चिप डिज़ाइन टीम ने तैयार किया कम ऊर्जा वाला एज AI प्रोसेसर, बिना इंटरनेट चलेगी हिंदी वॉइस तकनीक",
    deck: "इंडिया सेमीकंडक्टर मिशन के तहत विकसित नया प्रोसेसर ग्रामीण स्वास्थ्य केंद्रों और टैबलेट में 70% कम बिजली खर्च करेगा।",
    author: "अनुराग वर्मा",
    role: "टेक्नोलॉजी संवाददाता",
    publishedAt: "2 hrs ago",
    readTime: "4 min read",
    isBreaking: false,
    views: 31500,
    palette: ["#1e1b4b", "#3730a3", "#a78bfa"],
    motif: "orbit",
    paragraphs: [
      "बेंगलुरु — भारतीय फैबलेस स्टार्टअप्स और शोधकर्ताओं की एक संयुक्त टीम ने ऐसा हाइब्रिड एज AI चिप तैयार किया है जो बिना क्लाउड इंटरनेट के स्थानीय भाषाओं में आवाज़ पहचानने और प्राथमिक स्वास्थ्य जांच में मदद कर सकता है।",
      "कर्नाटक और उत्तर भारत के पायलट केंद्रों में इस प्रोसेसर ने मात्र 8 वॉट बिजली की खपत में तेज प्रतिक्रिया दी, जिससे इसे छोटे सोलर बैटरी कियोस्क में आसानी से उपयोग किया जा सकता है।"
    ],
    comments: []
  },
  {
    id: "art-hi-4",
    category: "Hindi",
    title: "बंगाल की खाड़ी में इसरो और एनआईओटी के स्वायत्त ग्लाइडर ने चक्रवात पूर्वानुमान मॉडल को बनाया और सटीक",
    deck: "समुद्र में 4,000 मीटर की गहराई से प्राप्त तापमान डेटा से पूर्वी तट के लिए 72 घंटे पहले सटीक चेतावनी जारी करने में मदद।",
    author: "डॉ. नेहा जोशी",
    role: "विज्ञान एवं अंतरिक्ष डेस्क",
    publishedAt: "3 hrs ago",
    readTime: "3 min read",
    isBreaking: false,
    views: 27400,
    palette: ["#042f2e", "#0f766e", "#2dd4bf"],
    motif: "wave",
    paragraphs: [
      "चेन्नई — राष्ट्रीय महासागर प्रौद्योगिकी संस्थान (NIOT) और इसरो के वैज्ञानिकों ने बंगाल की खाड़ी में 120 दिनों का गहन समुद्री सर्वेक्षण पूरा किया है। स्वायत्त ग्लाइडरों से मिले गहरे समुद्र के तापमान आंकड़ों ने चक्रवाती तूफानों की तीव्रता का अनुमान लगाने वाले मॉडलों को काफी मजबूत किया है।",
      "वैज्ञानिकों ने बताया कि सटीक पूर्वानुमान से ओडिशा, आंध्र प्रदेश और तमिलनाडु के तटीय जिलों में आपदा प्रबंधन की तैयारी और भी प्रभावी हो सकेगी।"
    ],
    comments: []
  },
  {
    id: "art-bn-1",
    category: "India",
    language: "Bengali",
    region: "East & NE",
    title: "কলকাতা ও পূর্ব ভারতের বন্দরগুলিতে ডিজিটাল পণ্য পরিবহন ব্যবস্থা চালু",
    deck: "পূর্ব ভারত ও উত্তর-পূর্বের বাণিজ্যিক করিডোর আরও দ্রুত করতে নতুন লজিস্টিকস পরিকাঠামো।",
    author: "দ বার্তামণ্ডলা বাংলা ডেস্ক",
    role: "বাংলা সংবাদ ব्यूরো",
    publishedAt: "45 mins ago",
    readTime: "3 min read",
    isBreaking: true,
    views: 26200,
    palette: ["#0f172a", "#1e3a5f", "#38bdf8"],
    motif: "wave",
    paragraphs: [
      "কলকাতা — পূর্ব ভারত ও উত্তর-পূর্ব রাজ্যগুলির মধ্যে পণ্য পরিবহন দ্রুত করতে আধুনিক ডিজিটাল কাস্টমস ও বন্দর সংযোগ ব্যবস্থা চালু করা হয়েছে।",
      "বাণিজ্য বিশেষজ্ঞদের মতে, এই উদ্যোগে ক্ষুদ্র ও মাঝারি শিল্পগুলির রপ্তানি সময় উল্লেখযোগ্যভাবে কমবে।"
    ],
    comments: []
  },
  {
    id: "art-mr-1",
    category: "India",
    language: "Marathi",
    region: "West",
    title: "पुणे व मुंबई औद्योगिक पट्ट्यात हरित ऊर्जा प्रकल्पांना गती; रोजगाराच्या नव्या संधी",
    deck: "महाराष्ट्रातील उत्पादन क्षेत्रात सौर ऊर्जा आणि ईव्ही तंत्रज्ञानाची नवी गुंतवणूक.",
    author: "द वार्तामंडला मराठी डेस्क",
    role: "मराठी बातम्या विभाग",
    publishedAt: "55 mins ago",
    readTime: "3 min read",
    isBreaking: false,
    views: 24800,
    palette: ["#14532d", "#166534", "#4ade80"],
    motif: "city",
    paragraphs: [
      "मुंबई / पुणे — महाराष्ट्रातील प्रमुख औद्योगिक केंद्रांमध्ये हरित ऊर्जा आणि इलेक्ट्रिक वाहन सुटे भाग निर्मितीसाठी नव्या गुंतवणुकीला वेग आला आहे.",
      "उद्योग तज्ज्ञांच्या मते, स्थानिक अभियांत्रिकी व तांत्रिक कौशल्यामुळे हजारो नव्या रोजगार संधी निर्माण होणार आहेत."
    ],
    comments: []
  },
  {
    id: "art-ta-1",
    category: "India",
    language: "Tamil",
    region: "South",
    title: "சென்னை மற்றும் கோவை தொழில்நுட்ப மையங்களில் புதிய மின்னணு உற்பத்தி விரிவாக்கம்",
    deck: "தமிழ்நாட்டில் குறைந்த ஆற்றல் சிப் வடிவமைப்பு மற்றும் பசுமை உற்பத்தி வளர்ச்சி.",
    author: "தி வார்த்தாமண்டலா தமிழ் பிரிவு",
    role: "தமிழ் செய்திப் பிரிவு",
    publishedAt: "1 hr ago",
    readTime: "3 min read",
    isBreaking: false,
    views: 23900,
    palette: ["#1e1b4b", "#312e81", "#a78bfa"],
    motif: "grid",
    paragraphs: [
      "சென்னை — தமிழ்நாட்டின் முக்கிய தொழில்நுட்ப மற்றும் மின்னணு உற்பத்தி மையங்களில் புதிய ஆராய்ச்சி மற்றும் வடிவமைப்பு அலகுகள் தொடங்கப்பட்டுள்ளன.",
      "தொழில்துறை வல்லுநர்கள் கூறுகையில், இந்திய அளவிலான மின்னணு ஏற்றுமதியில் தென்னிந்தியாவின் பங்கு மேலும் அதிகரிக்கும் என எதிர்பார்க்கப்படுகிறது."
    ],
    comments: []
  },
  {
    id: "art-te-1",
    category: "India",
    language: "Telugu",
    region: "South",
    title: "హైదరాబాద్ మరియు విశాఖపట్నం టెక్ కారిడార్లలో కొత్త ఏఐ, లైఫ్ సైన్సెస్ కేంద్రాలు",
    deck: "దక్షిణ భారతదేశంలో డిజిటల్ ఆవిష్కరణలు మరియు పరిశోధనలకు కొత్త ఊపు.",
    author: "ది వార్తామండల తెలుగు డెస్క్",
    role: "తెలుగు వార్తా విభాగం",
    publishedAt: "1 hr ago",
    readTime: "3 min read",
    isBreaking: false,
    views: 22400,
    palette: ["#0c4a6e", "#0369a1", "#38bdf8"],
    motif: "orbit",
    paragraphs: [
      "హైదరాబాద్ — తెలుగు రాష్ట్రాల్లోని ప్రధాన ఐటీ, బయోటెక్ మరియు పోర్ట్ కారిడార్లలో ఆధునిక పరిశోధనా కేంద్రాలు విస్తరిస్తున్నాయి.",
      "స్టార్టప్‌లు మరియు పరిశోధనా సంస్థల సహకారంతో ప్రాంతీయ ఉపాధి అవకాశాలు మరింత మెరుగుపడనున్నాయి."
    ],
    comments: []
  },
  {
    id: "art-gu-1",
    category: "Business",
    language: "Gujarati",
    region: "West",
    title: "ગિફ્ટ સિટી અને સૌરાષ્ટ્ર બંદરો પર નવી ફિનટેક અને સોલાર નિકાસ પહેલ",
    deck: "ગુજરાતના આર્થિક કેન્દ્રોમાં આંતરરાષ્ટ્રીય વેપાર અને સ્વચ્છ ઊર્જામાં તેજી.",
    author: "ધ વાર્તામંડલા ગુજરાતી ડેસ્ક",
    role: "ગુજરાતી સમાચાર વિભાગ",
    publishedAt: "2 hrs ago",
    readTime: "3 min read",
    isBreaking: false,
    views: 21100,
    palette: ["#7c2d12", "#c2410c", "#fb923c"],
    motif: "city",
    paragraphs: [
      "અમદાવાદ — ગિફ્ટ સિટી ખાતે વૈશ્વિક નાણાકીય સેવાઓ અને કચ્છ-સૌરાષ્ટ્રમાં સૌર ઊર્જા ક્ષમતામાં નોંધપાત્ર વધારો નોંધાયો છે.",
      "વેપાર નિષ્ણાતો અનુસાર, આ વિકાસથી ગુજરાતના લઘુ અને મધ્યમ ઉદ્યોગોને આંતરરાષ્ટ્રીય બજારોમાં સીધો લાભ મળશે."
    ],
    comments: []
  },
  {
    id: "art-kn-1",
    category: "Technology",
    language: "Kannada",
    region: "South",
    title: "ಬೆಂಗಳೂರು ಮತ್ತು ಮೈಸೂರು ನಡುವೆ ಹೊಸ ಸೆಮಿಕಂಡಕ್ಟರ್ ಹಾಗೂ ಡೀಪ್-ಟೆಕ್ ಸಂಶೋಧನಾ ವಲಯ",
    deck: "ಕರ್ನಾಟಕದ ತಂತ್ರಜ್ಞಾನ ಕ್ಷೇತ್ರದಲ್ಲಿ ಸ್ಥಳೀಯ ಭಾಷಾ AI ಮತ್ತು ಚಿಪ್ ವಿನ್ಯಾಸಕ್ಕೆ ಒತ್ತು.",
    author: "ದಿ ವಾರ್ತಾಮಂಡಲ ಕನ್ನಡ ಡೆಸ್ಕ್",
    role: "ಕನ್ನಡ ಸುದ್ದಿ ವಿಭಾಗ",
    publishedAt: "2 hrs ago",
    readTime: "3 min read",
    isBreaking: false,
    views: 20500,
    palette: ["#1e1b4b", "#3730a3", "#a78bfa"],
    motif: "grid",
    paragraphs: [
      "ಬೆಂಗಳೂರು — ರಾಜ್ಯದ ಪ್ರಮುಖ ಎಂಜಿನಿಯರಿಂಗ್ ಮತ್ತು ಸ್ಟಾರ್ಟಪ್ ಕೇಂದ್ರಗಳಲ್ಲಿ ಕಡಿಮೆ ವಿದ್ಯುತ್ ಬಳಕೆಯ AI ಚಿಪ್‌ಗಳ ಅಭಿವೃದ್ಧಿ ವೇಗ ಪಡೆದುಕೊಂಡಿದೆ.",
      "ತಜ್ಞರ ಪ್ರಕಾರ, ಈ ತಂತ್ರಜ್ಞಾನದಿಂದ ಗ್ರಾಮೀಣ ಆರೋಗ್ಯ ಮತ್ತು ಶಿಕ್ಷಣ ಸೇವೆಗಳು ಇನ್ನಷ್ಟು ಸುಲಭವಾಗಲಿವೆ."
    ],
    comments: []
  },
  {
    id: "art-ml-1",
    category: "Science",
    language: "Malayalam",
    region: "South",
    title: "കൊച്ചി സമുദ്ര ഗവേഷണ കേന്ദ്രത്തിൽ പുതിയ തീരദേശ കാലാവസ്ഥാ നിരീക്ഷണ സംവിധാനം",
    deck: "കേരളത്തിലെ മത്സ്യത്തൊഴിലാളികൾക്കും തുറമുഖങ്ങൾക്കും തത്സമയ കാലാവസ്ഥാ മുന്നറിയിപ്പ്.",
    author: "ദി വാർത്താമണ്ഡല മലയാളം ഡെസ്ക്",
    role: "മലയാളം വാർത്താ വിഭാഗം",
    publishedAt: "3 hrs ago",
    readTime: "3 min read",
    isBreaking: false,
    views: 19200,
    palette: ["#042f2e", "#115e59", "#2dd4bf"],
    motif: "wave",
    paragraphs: [
      "കൊച്ചി — അറബിക്കടലിലെ കാലാവസ്ഥാ വ്യതിയാനങ്ങൾ കൃത്യമായി നിരീക്ഷിക്കാൻ ആധുനിക സമുദ്ര ഡാറ്റാ സംവിധാനം പ്രവർത്തനം ആരംഭിച്ചു.",
      "ഇത് തീരദേശ സുരക്ഷയും തുറമുഖ പ്രവർത്തനങ്ങളുടെ കാര്യക്ഷമതയും വർധിപ്പിക്കുമെന്ന് ശാസ്ത്രജ്ഞർ അറിയിച്ചു."
    ],
    comments: []
  },
  {
    id: "art-pa-1",
    category: "India",
    language: "Punjabi",
    region: "North",
    title: "ਚੰਡੀਗੜ੍ਹ ਅਤੇ ਪੰਜਾਬ ਵਿੱਚ ਖੇਤੀ-ਤਕਨਾਲੋਜੀ ਤੇ ਸੌਰ ਊਰਜਾ ਪ੍ਰੋਜੈਕਟਾਂ ਦਾ ਵਿਸਥਾਰ",
    deck: "ਉੱਤਰੀ ਭਾਰਤ ਵਿੱਚ ਨੌਜਵਾਨ ਉੱਦਮੀਆਂ ਅਤੇ ਕਿਸਾਨਾਂ ਲਈ ਡਿਜੀਟਲ ਸੇਵਾਵਾਂ ਦੀ ਸ਼ੁਰੂਆਤ।",
    author: "ਦ ਵਾਰਤਾਮੰਡਲਾ ਪੰਜਾਬੀ ਡੈਸਕ",
    role: "ਪੰਜਾਬੀ ਖ਼ਬਰਾਂ ਵਿਭਾਗ",
    publishedAt: "3 hrs ago",
    readTime: "3 min read",
    isBreaking: false,
    views: 18600,
    palette: ["#14532d", "#15803d", "#4ade80"],
    motif: "grid",
    paragraphs: [
      "ਚੰਡੀਗੜ੍ਹ — ਖੇਤੀਬਾੜੀ ਵਿੱਚ ਪਾਣੀ ਦੀ ਬਚਤ ਅਤੇ ਸੌਰ ਪੰਪ ਪ੍ਰਣਾਲੀਆਂ ਨੂੰ ਉਤਸ਼ਾਹਿਤ ਕਰਨ ਲਈ ਨਵੇਂ ਤਕਨੀਕੀ ਕੇਂਦਰ ਖੋਲ੍ਹੇ ਜਾ ਰਹੇ ਹਨ।",
      "ਮਾਹਰਾਂ ਅਨੁਸਾਰ, ਆਧੁਨਿਕ ਫ਼ਸਲ-ਨਿਗਰਾਨੀ ਸਾਧਨਾਂ ਨਾਲ ਕਿਸਾਨਾਂ ਦੀ ਆਮਦਨ ਵਿੱਚ ਵਾਧਾ ਹੋਵੇਗਾ।"
    ],
    comments: []
  },
  {
    id: "art-ur-1",
    category: "India",
    language: "Urdu",
    region: "All India",
    title: "ملک بھر میں ڈیجیٹل تعلیم اور ہنر مندی کے نئے مراکز کا آغاز",
    deck: "نوجوانوں کے لیے علاقائی زبانوں میں تکنیکی تربیت اور روزگار کے مواقع میں اضافہ۔",
    author: "دی وارتا منڈلا اردو ڈیسک",
    role: "اردو نیوز بیورو",
    publishedAt: "4 hrs ago",
    readTime: "3 min read",
    isBreaking: false,
    views: 17400,
    palette: ["#18181b", "#27272a", "#38bdf8"],
    motif: "city",
    paragraphs: [
      "نئی دہلی — ملک کی مختلف ریاستوں میں نوجوانوں کو ڈیجیٹل ہنر اور جدید ٹیکنالوجی کی تربیت فراہم کرنے کے لیے نئے مراکز قائم کیے جا رہے ہیں۔",
      "ماہرین کا کہنا ہے کہ علاقائی زبانوں میں تعلیمی مواد کی دستیابی سے طلبہ کو براہ راست فائدہ پہنچے گا۔"
    ],
    comments: []
  }
];

// Indian Newspapers & Official Reference Directory (National + Regional Languages)
window.INDIAN_NEWSPAPERS = [
  { name: "The Hindu", tag: "National · English", region: "South / All India", url: "https://www.thehindu.com/" },
  { name: "The Indian Express", tag: "National · English", region: "West / All India", url: "https://indianexpress.com/" },
  { name: "Times of India", tag: "National · English", region: "All India", url: "https://timesofindia.indiatimes.com/" },
  { name: "Hindustan Times", tag: "National · English", region: "North / All India", url: "https://www.hindustantimes.com/" },
  { name: "Mint", tag: "Business & Markets · English", region: "All India", url: "https://www.livemint.com/" },
  { name: "The Economic Times", tag: "Finance & Industry · English", region: "West / All India", url: "https://economictimes.indiatimes.com/" },
  { name: "Dainik Bhaskar", tag: "हिंदी दैनिक · Hindi", region: "North & Central", url: "https://www.bhaskar.com/" },
  { name: "Amar Ujala", tag: "हिंदी दैनिक · Hindi", region: "North India", url: "https://www.amarujala.com/" },
  { name: "Navbharat Times", tag: "हिंदी समाचार · Hindi", region: "Delhi-NCR / Mumbai", url: "https://navbharattimes.indiatimes.com/" },
  { name: "BBC News हिंदी", tag: "Hindi World & India", region: "All India", url: "https://www.bbc.com/hindi" },
  { name: "Anandabazar Patrika", tag: "বাংলা · Bengali", region: "West Bengal / East", url: "https://www.anandabazar.com/" },
  { name: "Lokmat", tag: "मराठी · Marathi", region: "Maharashtra / Goa", url: "https://www.lokmat.com/" },
  { name: "Daily Thanthi", tag: "தமிழ் · Tamil", region: "Tamil Nadu", url: "https://www.dailythanthi.com/" },
  { name: "Eenadu", tag: "తెలుగు · Telugu", region: "AP & Telangana", url: "https://www.eenadu.net/" },
  { name: "Gujarat Samachar", tag: "ગુજરાતી · Gujarati", region: "Gujarat", url: "https://www.gujaratsamachar.com/" },
  { name: "Prajavani", tag: "ಕನ್ನಡ · Kannada", region: "Karnataka", url: "https://www.prajavani.net/" },
  { name: "Malayala Manorama", tag: "മലയാളം · Malayalam", region: "Kerala", url: "https://www.manoramaonline.com/" },
  { name: "Ajit Jalandhar", tag: "ਪੰਜਾਬੀ · Punjabi", region: "Punjab", url: "https://www.ajitjalandhar.com/" },
  { name: "Sambad", tag: "ଓଡ଼ିଆ · Odia", region: "Odisha", url: "https://sambad.in/" },
  { name: "Asomiya Pratidin", tag: "অসমীয়া · Assamese", region: "Assam & Northeast", url: "https://www.asomiyapratidin.in/" },
  { name: "Press Information Bureau (PIB)", tag: "Official Govt. Releases", region: "New Delhi", url: "https://pib.gov.in/" },
  { name: "PTI News", tag: "National Wire Agency", region: "All India", url: "https://www.ptinews.com/" }
];


// Standard IAB + Editorial Ad Space Inventory (All-India INR Rate Card)
window.AD_SLOTS = [
  {
    id: "leaderboard-top",
    name: "Top Leaderboard Banner",
    iabType: "IAB 970×90 / 728×90",
    layout: "horizontal",
    cpm: "₹240 CPM",
    monthlyImpressions: "2.2M",
    description: "High-visibility prime placement directly above the masthead across desktop and mobile web."
  },
  {
    id: "mid-billboard",
    name: "Front-Page Mid Billboard",
    iabType: "IAB 970×120 Fluid",
    layout: "horizontal",
    cpm: "₹210 CPM",
    monthlyImpressions: "1.6M",
    description: "Full-column editorial break separating the Hero package from Latest Dispatches."
  },
  {
    id: "sidebar-mpu",
    name: "Sidebar Medium Rectangle",
    iabType: "IAB 300×250 MPU",
    layout: "vertical",
    cpm: "₹180 CPM",
    monthlyImpressions: "1.9M",
    description: "Above-the-fold right-rail unit anchored next to Most Read."
  },
  {
    id: "sidebar-halfpage",
    name: "Sticky Half-Page Skyscraper",
    iabType: "IAB 300×600",
    layout: "vertical",
    cpm: "₹310 CPM",
    monthlyImpressions: "1.1M",
    description: "Sticky vertical showcase that stays visible as readers scroll through dispatches."
  },
  {
    id: "native-infeed",
    name: "In-Feed Native Sponsored Card",
    iabType: "Native Grid Card",
    layout: "vertical",
    cpm: "₹250 CPM",
    monthlyImpressions: "1.4M",
    description: "ASCI-compliant Partner Story card integrated inside the main news grid."
  },
  {
    id: "in-article",
    name: "In-Article Mid-Read Banner",
    iabType: "IAB 680×120",
    layout: "horizontal",
    cpm: "₹340 CPM",
    monthlyImpressions: "980K",
    description: "High-attention unit embedded mid-story inside the Article Reader modal."
  },
  {
    id: "sticky-footer",
    name: "Sticky Anchor Footer Bar",
    iabType: "IAB 728×90 Anchor",
    layout: "horizontal",
    cpm: "₹150 CPM",
    monthlyImpressions: "2.6M",
    description: "Persistent, reader-dismissible bottom viewport banner for pan-India reach."
  }
];

// Default All-India Sponsor & House Campaigns
window.DEFAULT_AD_CAMPAIGNS = {
  "leaderboard-top": {
    sponsor: "BharatCloud Infra",
    badge: "ADVERTISEMENT",
    headline: "Host DPDP-Compliant Cloud & AI Workloads Across Mumbai, Delhi & Hyderabad",
    copy: "100% data residency in India with 99.995% SLA. Claim ₹25,000 in startup launch credits.",
    cta: "Start Free Trial",
    url: "#advertise",
    color: "#1d4ed8",
    theme: "dark",
    imageUrl: "",
    impressions: 24800,
    clicks: 540
  },
  "mid-billboard": {
    sponsor: "Artha Treasury Desk",
    badge: "SPONSORED",
    headline: "Smarter Corporate Treasury & G-Sec Liquidity for Indian CFOs",
    copy: "Automate idle working capital sweeps into RBI T-Bills and AAA debt with instant T+0 liquidity.",
    cta: "Explore Yields",
    url: "#advertise",
    color: "#0f766e",
    theme: "accent",
    imageUrl: "",
    impressions: 18420,
    clicks: 392
  },
  "sidebar-mpu": {
    sponsor: "IndiMetrics Analytics",
    badge: "ADVERTISEMENT",
    headline: "Privacy-First Attribution Built for Indian D2C & Fintech Teams",
    copy: "Track UPI, web, and app conversions accurately without third-party cookies.",
    cta: "Book Demo",
    url: "#advertise",
    color: "#7c3aed",
    theme: "editorial",
    imageUrl: "",
    impressions: 19650,
    clicks: 348
  },
  "sidebar-halfpage": {
    sponsor: "Vayu EV Commercial",
    badge: "SPONSORED",
    headline: "Electrify Your Last-Mile & Intercity Fleet Across 22 Indian Cities",
    copy: "Turnkey fast-charging hubs, telematics dashboard, and 5-year battery warranty tailored for Indian fleet operators.",
    cta: "Calculate Fleet ROI",
    url: "#advertise",
    color: "#ea580c",
    theme: "dark",
    imageUrl: "",
    impressions: 14120,
    clicks: 318
  },
  "native-infeed": {
    sponsor: "SuryaGrid Industrial",
    badge: "PARTNER STORY",
    headline: "How Pune & Chennai Factories Are Slashing Power Bills 38% With Open-Access Solar",
    copy: "Inside the captive renewable storage playbook helping mid-cap Indian manufacturers stay globally competitive.",
    cta: "Read Case Study",
    url: "#advertise",
    color: "#b45309",
    theme: "editorial",
    imageUrl: "",
    impressions: 15890,
    clicks: 425
  },
  "in-article": {
    sponsor: "The VartaMandala Studio",
    badge: "SPONSORED",
    headline: "Place Your Brand Inside All-India Multilingual Journalism",
    copy: "Reach readers across 11 Indian languages inside deep reads. Customize this slot live in Ad Studio.",
    cta: "Customize Ad Slot",
    url: "#advertise",
    color: "#b91c1c",
    theme: "accent",
    imageUrl: "",
    impressions: 11240,
    clicks: 294
  },
  "sticky-footer": {
    sponsor: "VartaMandala Ad Network",
    badge: "ADVERTISEMENT",
    headline: "Advertise across All-India English, Hindi & Regional Editions — starting ₹150 CPM.",
    copy: "Self-serve IAB ad spaces with live preview, INR rate card, and AdSense support.",
    cta: "Open Ad Studio",
    url: "#advertise",
    color: "#111827",
    theme: "dark",
    imageUrl: "",
    impressions: 28900,
    clicks: 512
  }
};
