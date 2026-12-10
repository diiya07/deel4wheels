import type { AllSiteSettings } from './types';

export const DEFAULT_SITE_SETTINGS: AllSiteSettings = {
  office: {
    officeName: {
      en: 'Deal4Wheels Facilitation Desk',
      hi: 'डील4व्हील्स सुविधा केंद्र',
      gu: 'ડીલ4વ્હીલ્સ સુવિધા કેન્દ્ર',
    },
    address: {
      en: '402, Commerce Courtyard, SG Highway, Bodakdev, Ahmedabad, Gujarat 380054 (Multi-City Coordination Across India)',
      hi: '402, कॉमर्स कोर्टयार्ड, एसजी हाईवे, बोडकदेव, अहमदाबाद, गुजरात 380054 (अखिल भारतीय बहु-शहर समन्वय)',
      gu: '402, કોમર્સ કોર્ટયાર્ડ, એસજી હાઇવે, બોડકદેવ, અમદાવાદ, ગુજરાત 380054 (વિવિધ શહેરોમાં સંકલન)',
    },
    city: 'Ahmedabad',
    state: 'Gujarat',
    phone: '+91 98765 43210',
    whatsapp: '+919876543210',
    email: 'office@deal4wheels.in',
    timings: {
      en: 'Monday to Saturday, 10:00 AM – 7:00 PM IST',
      hi: 'सोमवार से शनिवार, सुबह 10:00 बजे – शाम 7:00 बजे IST',
      gu: 'સોમવાર થી શનિવાર, સવારે 10:00 – સાંજે 7:00 IST',
    },
    mapEmbedUrl:
      'https://www.openstreetmap.org/export/embed.html?bbox=72.5020%2C23.0250%2C72.5180%2C23.0400&layer=mapnik',
    socialLinks: {
      instagram: 'https://instagram.com/deal4wheels.in',
      facebook: 'https://facebook.com/deal4wheels.in',
      youtube: 'https://youtube.com/@deal4wheels',
      linkedin: 'https://linkedin.com/company/deal4wheels',
    },
  },
  hero: {
    badgeText: {
      en: 'Independent Car-Buying Group Facilitator • Zero Buyer Fee',
      hi: 'स्वतंत्र कार-खरीद समूह समन्वयक • शून्य खरीदार शुल्क',
      gu: 'સ્વતંત્ર કાર-ખરીદી જૂથ સંકલનકાર • શૂન્ય ખરીદનાર ફી',
    },
    headline: {
      en: 'Drive home a better deal.',
      hi: 'बेहतर डील के साथ घर लाएं नई कार।',
      gu: 'વધુ સારી ડીલ સાથે ઘરે લાવો નવી કાર.',
    },
    subheading: {
      en: 'Join a car-buying group and get coordinated dealer offers.',
      hi: 'कार-खरीद समूह से जुड़ें और अधिकृत डीलरों से समन्वित ऑफर प्राप्त करें।',
      gu: 'કાર-ખરીદી જૂથમાં જોડાઓ અને અધિકૃત ડીલરો તરફથી સંકલિત ઓફર મેળવો.',
    },
    primaryCta: {
      en: 'Join a Group',
      hi: 'समूह से जुड़ें',
      gu: 'જૂથમાં જોડાઓ',
    },
    secondaryCta: {
      en: 'Contact Us',
      hi: 'संपर्क करें',
      gu: 'સંપર્ક કરો',
    },
    disclaimerLine: {
      en: 'Deal4Wheels coordinates serious buyers and connects them with authorised car dealers.',
      hi: 'डील4व्हील्स गंभीर खरीदारों का समन्वय करता है और उन्हें अधिकृत कार डीलरों से जोड़ता है।',
      gu: 'ડીલ4વ્હીલ્સ ગંભીર ખરીદદારોનું સંકલન કરે છે અને તેમને અધિકૃત કાર ડીલરો સાથે જોડે છે.',
    },
  },
  banners: {
    enabled: true,
    text: {
      en: 'Enquiries are open across hatchbacks, sedans, SUVs, MPVs, and EVs — zero facilitation fee for buyers.',
      hi: 'हैचबैक, सेडान, एसयूवी, एमपीवी और ईवी के लिए पूछताछ खुली है — खरीदारों के लिए शून्य सुविधा शुल्क।',
      gu: 'હેચબેક, સેડાન, એસયુવી, એમપીવી અને ઈવી માટે પૂછપરછ ખુલ્લી છે — ખરીદદારો માટે શૂન્ય ફી.',
    },
    linkHref: '/groups',
    linkLabel: {
      en: 'Explore Car Groups',
      hi: 'कार समूह देखें',
      gu: 'કાર જૂથો જુઓ',
    },
  },
  seo: {
    siteTitle: {
      en: 'Deal4Wheels | Drive home a better deal. Buy smarter. Together.',
      hi: 'डील4व्हील्स | बेहतर डील के साथ घर लाएं नई कार। समझदारी से खरीदें।',
      gu: 'ડીલ4વ્હીલ્સ | વધુ સારી ડીલ સાથે ઘરે લાવો નવી કાર. સમજદારીથી ખરીદો.',
    },
    siteDescription: {
      en: 'Join a coordinated car-buying group with Deal4Wheels. We connect serious four-wheeler buyers with authorised car dealers at zero buyer cost.',
      hi: 'डील4व्हील्स के साथ समन्वित कार-खरीद समूह से जुड़ें। हम गंभीर कार खरीदारों को बिना किसी शुल्क के अधिकृत डीलरों से जोड़ते हैं।',
      gu: 'ડીલ4વ્હીલ્સ સાથે સંકલિત કાર-ખરીદી જૂથમાં જોડાઓ. અમે ગંભીર કાર ખરીદદારોને કોઈપણ ફી વિના અધિકૃત ડીલરો સાથે જોડીએ છીએ.',
    },
    keywords: {
      en: 'Deal4Wheels, car buying group India, coordinated car dealer offers, group car purchase, hatchback sedan SUV MPV EV group buying',
      hi: 'डील4व्हील्स, कार खरीद समूह, अधिकृत डीलर ऑफर, सामूहिक कार खरीद',
      gu: 'ડીલ4વ્હીલ્સ, કાર ખરીદી જૂથ, અધિકૃત ડીલર ઓફર, જૂથ કાર ખરીદી',
    },
    ogImage: '/brand/og-share.png',
  },
  policies: {
    lastUpdated: '2026-12-07',
    privacyPolicy: {
      en: `1. Information We Collect
Deal4Wheels collects only the details you voluntarily submit through our Join a Group, Group Interest, and Contact forms, such as your full name, mobile number, email address, city, preferred car model/category, budget range, and purchase timeline.

2. Strict Privacy Between Buyers
We never create public buyer profiles, member directories, forums, or user-to-user messaging. Your identity, phone number, and email address are never shared with any other buyer or group member. If an aggregate interest count is displayed on a group card, it is strictly anonymous.

3. How We Use Your Data
Our office team reviews your expression of interest, coordinates group discussions with authorised four-wheeler dealers, and shares your contact details only with relevant authorised dealership representatives so they can present a coordinated dealer offer directly to you.

4. No Unauthorised Selling of Data
We do not sell or rent your personal contact details to unrelated third parties, finance brokers, or insurance aggregators.

5. Data Retention & Deletion Requests
You may contact us at any time via phone or email to update or withdraw your expression of interest and request deletion of your contact record from active coordination lists.`,
      hi: `1. हम कौन-सी जानकारी एकत्र करते हैं
डील4व्हील्स केवल वही विवरण एकत्र करता है जो आप हमारे "समूह से जुड़ें", "समूह रुचि" और "संपर्क" फ़ॉर्म के माध्यम से स्वेच्छा से सबमिट करते हैं — जैसे आपका पूरा नाम, मोबाइल नंबर, ईमेल पता, शहर, पसंदीदा कार मॉडल/श्रेणी, बजट सीमा और खरीद समय-सीमा।

2. खरीदारों के बीच सख्त गोपनीयता
हम कभी भी सार्वजनिक खरीदार प्रोफ़ाइल, सदस्य सूची, फ़ोरम या उपयोगकर्ता-से-उपयोगकर्ता संदेश सुविधा नहीं बनाते हैं। आपकी पहचान, फ़ोन नंबर और ईमेल पता किसी भी अन्य खरीदार या समूह सदस्य के साथ साझा नहीं किया जाता है।

3. हम आपके डेटा का उपयोग कैसे करते हैं
हमारी कार्यालय टीम आपकी रुचि की समीक्षा करती है, अधिकृत चार-पहिया वाहन डीलरों के साथ समूह चर्चा का समन्वय करती है, और केवल संबंधित अधिकृत डीलरशिप प्रतिनिधियों के साथ आपका संपर्क साझा करती है ताकि वे आपको सीधे समन्वित डीलर ऑफ़र प्रस्तुत कर सकें।

4. अनधिकृत डेटा बिक्री नहीं
हम आपका व्यक्तिगत संपर्क डेटा किसी अनधिकृत तीसरे पक्ष, फाइनेंस ब्रोकर या बीमा एग्रीगेटर को नहीं बेचते हैं।

5. डेटा हटाने का अनुरोध
आप किसी भी समय फ़ोन या ईमेल के माध्यम से अपनी रुचि वापस लेने और सक्रिय समन्वय सूची से अपना रिकॉर्ड हटाने का अनुरोध कर सकते हैं।`,
      gu: `1. અમે કઈ માહિતી એકત્રિત કરીએ છીએ
ડીલ4વ્હીલ્સ ફક્ત તે જ વિગતો એકત્રિત કરે છે જે તમે અમારા "જૂથમાં જોડાઓ", "જૂથ રુચિ" અને "સંપર્ક" ફોર્મ દ્વારા સ્વેચ્છાએ સબમિટ કરો છો, જેમ કે તમારું પૂરું નામ, મોબાઇલ નંબર, ઈમેલ સરનામું, શહેર, પસંદગીનું કાર મોડેલ/શ્રેણી, બજેટ અને ખરીદીની સમયમર્યાદા.

2. ખરીદદારો વચ્ચે કડક ગોપનીયતા
અમે ક્યારેય જાહેર ખરીદદાર પ્રોફાઇલ, સભ્ય યાદી, ફોરમ કે વપરાશકર્તા-થી-વપરાશકર્તા મેસેજિંગ બનાવતા નથી. તમારી ઓળખ, ફોન નંબર અને ઈમેલ સરનામું અન્ય કોઈપણ ખરીદદાર અથવા જૂથ સભ્ય સાથે ક્યારેય શેર કરવામાં આવતું નથી.

3. અમે તમારા ડેટાનો ઉપયોગ કેવી રીતે કરીએ છીએ
અમારી ઓફિસ ટીમ તમારી રુચિની સમીક્ષા કરે છે, અધિકૃત ફોર-વ્હીલર ડીલરો સાથે જૂથ ચર્ચાનું સંકલન કરે છે અને ફક્ત સંબંધિત અધિકૃત ડીલરશીપ પ્રતિનિધિઓ સાથે તમારી વિગતો શેર કરે છે જેથી તેઓ તમને સીધી સંકલિત ડીલર ઓફર આપી શકે.

4. અનધિકૃત ડેટા વેચાણ નહીં
અમે તમારો વ્યક્તિગત સંપર્ક ડેટા કોઈપણ અસંબંધિત તૃતીય પક્ષો, ફાઇનાન્સ બ્રોકર્સ અથવા વીમા એગ્રીગેટર્સને વેચતા કે ભાડે આપતા નથી.

5. ડેટા કાઢી નાખવાની વિનંતી
તમે કોઈપણ સમયે ફોન અથવા ઈમેલ દ્વારા તમારી રુચિ પાછી ખેંચવા અને સક્રિય સંકલન યાદીમાંથી તમારો રેકોર્ડ દૂર કરવાની વિનંતી કરી શકો છો.`,
    },
    termsOfUse: {
      en: `1. Role of Deal4Wheels (Facilitation Only)
Deal4Wheels is strictly an independent car-buying group facilitation service. Deal4Wheels is NOT a car dealer, manufacturer, sub-dealer, broker, finance provider, or insurance intermediary.

2. Expression of Interest, Not a Vehicle Booking
Submitting a "Join a Group" or "Group Interest" form is solely an expression of interest and does NOT constitute a vehicle booking, allotment, price lock, or purchase contract.

3. No Buyer Fee & No Guarantees
Buyers pay zero fee to Deal4Wheels to join a group. Deal4Wheels makes no guarantee of any discount, lowest price, specific vehicle availability, stock allocation, delivery timeline, or loan/finance approval. All coordinated dealer offers depend on participating authorised dealers, OEM schemes, variant availability, and city conditions at the time of coordination.

4. Services NOT Provided by Deal4Wheels
Deal4Wheels does NOT provide vehicle sales, test drives, pre-delivery inspections, auto finance/loans, motor insurance, RTO registration/documentation, vehicle delivery, or after-sales service/warranty support.

5. Direct Purchase Contract with Authorised Dealer
There is no obligation to purchase. If you choose to proceed with a coordinated dealer offer, the final invoice, payment, booking, documentation, delivery, and purchase contract are executed directly between you and the authorised car dealer.`,
      hi: `1. डील4व्हील्स की भूमिका (केवल समन्वय सेवा)
डील4व्हील्स पूरी तरह से एक स्वतंत्र कार-खरीद समूह सुविधा सेवा है। डील4व्हील्स कोई कार डीलर, निर्माता, सब-डीलर, ब्रोकर, फाइनेंस प्रदाता या बीमा मध्यस्थ नहीं है।

2. केवल रुचि की अभिव्यक्ति, वाहन बुकिंग नहीं
"समूह से जुड़ें" फ़ॉर्म भरना केवल खरीदारी की रुचि व्यक्त करना है और यह किसी भी तरह से वाहन बुकिंग, आवंटन, मूल्य लॉक या खरीद अनुबंध नहीं है।

3. शून्य खरीदार शुल्क और कोई गारंटी नहीं
समूह से जुड़ने के लिए खरीदारों को डील4व्हील्स को कोई शुल्क नहीं देना होता है। डील4व्हील्स किसी भी निश्चित छूट, न्यूनतम कीमत, स्टॉक उपलब्धता, डिलीवरी तारीख या लोन स्वीकृति की गारंटी नहीं देता है।

4. वे सेवाएँ जो डील4व्हील्स प्रदान नहीं करता
डील4व्हील्स वाहन बिक्री, टेस्ट ड्राइव, निरीक्षण, ऑटो फाइनेंस, बीमा, आरटीओ दस्तावेज़, वाहन डिलीवरी या बिक्री-पश्चात सेवा प्रदान नहीं करता है।

5. अधिकृत डीलर के साथ सीधा खरीद अनुबंध
खरीदने की कोई बाध्यता नहीं है। यदि आप समन्वित डीलर ऑफ़र के साथ आगे बढ़ते हैं, तो भुगतान, दस्तावेज़, डिलीवरी और खरीद अनुबंध सीधे आपके और अधिकृत कार डीलर के बीच होगा।`,
      gu: `1. ડીલ4વ્હીલ્સની ભૂમિકા (ફક્ત સંકલન સેવા)
ડીલ4વ્હીલ્સ એ સંપૂર્ણપણે સ્વતંત્ર કાર-ખરીદી જૂથ સુવિધા સેવા છે. ડીલ4વ્હીલ્સ કાર ડીલર, ઉત્પાદક, સબ-ડીલર, બ્રોકર, ફાઇનાન્સ પ્રદાતા કે વીમા મધ્યસ્થી નથી.

2. ફક્ત રુચિની અભિવ્યક્તિ, વાહન બુકિંગ નહીં
"જૂથમાં જોડાઓ" ફોર્મ સબમિટ કરવું એ ફક્ત રુચિની અભિવ્યક્તિ છે અને તે વાહન બુકિંગ, ફાળવણી, કિંમત લોક અથવા ખરીદી કરાર નથી.

3. શૂન્ય ખરીદનાર ફી અને કોઈ ગેરંટી નહીં
જૂથમાં જોડાવા માટે ખરીદદારોએ ડીલ4વ્હીલ્સને કોઈ ફી ચૂકવવાની નથી. ડીલ4વ્હીલ્સ કોઈપણ નિશ્ચિત ડિસ્કાઉન્ટ, સૌથી ઓછી કિંમત, સ્ટોક ઉપલબ્ધતા, ડિલિવરી તારીખ અથવા લોન મંજૂરીની ગેરંટી આપતું નથી.

4. ડીલ4વ્હીલ્સ દ્વારા પૂરી પાડવામાં ન આવતી સેવાઓ
ડીલ4વ્હીલ્સ વાહન વેચાણ, ટેસ્ટ ડ્રાઇવ, ઇન્સ્પેક્શન, ઓટો ફાઇનાન્સ, વીમો, આરટીઓ દસ્તાવેજો, વાહન ડિલિવરી કે આફ્ટર-સેલ્સ સર્વિસ પૂરી પાડતું નથી.

5. અધિકૃત ડીલર સાથે સીધો ખરીદી કરાર
ખરીદી કરવાની કોઈ ફરજ નથી. જો તમે સંકલિત ડીલર ઓફર સાથે આગળ વધવાનું પસંદ કરો છો, તો ચુકવણી, બુકિંગ, દસ્તાવેજો, ડિલિવરી અને ખરીદી કરાર સીધા તમારા અને અધિકૃત કાર ડીલર વચ્ચે થાય છે.`,
    },
  },
  home_sections: {
    whyTitle: {
      en: 'Why Deal4Wheels',
      hi: 'डील4व्हील्स ही क्यों',
      gu: 'ડીલ4વ્હીલ્સ શા માટે',
    },
    whySubtitle: {
      en: 'Buy smarter. Together. Transparent coordination without middleman pressure.',
      hi: 'समझदारी से खरीदें, एक साथ। बिना किसी मध्यस्थ दबाव के पारदर्शी समन्वय।',
      gu: 'સમજદારીથી ખરીદો, સાથે મળીને. કોઈપણ દબાણ વિના પારદર્શક સંકલન.',
    },
    trustTitle: {
      en: 'Built on Transparency & Buyer Privacy',
      hi: 'पारदर्शिता और खरीदार गोपनीयता पर आधारित',
      gu: 'પારદર્શિતા અને ખરીદદાર ગોપનીયતા પર આધારિત',
    },
    trustSubtitle: {
      en: 'Clear boundaries: we facilitate group dealer conversations while you keep full control of your purchase.',
      hi: 'स्पष्ट सीमाएँ: हम डीलर से समूह चर्चा का समन्वय करते हैं, और खरीद का पूरा नियंत्रण आपके पास रहता है।',
      gu: 'સ્પષ્ટ સીમાઓ: અમે ડીલર સાથે જૂથ ચર્ચાનું સંકલન કરીએ છીએ, અને ખરીદીનું સંપૂર્ણ નિયંત્રણ તમારી પાસે રહે છે.',
    },
    finalCtaTitle: {
      en: 'Planning to buy a new car soon?',
      hi: 'क्या आप जल्द ही नई कार खरीदने की योजना बना रहे हैं?',
      gu: 'શું તમે ટૂંક સમયમાં નવી કાર ખરીદવાનું વિચારી રહ્યા છો?',
    },
    finalCtaSubtitle: {
      en: 'Share your car preference with zero obligation and zero buyer fee.',
      hi: 'बिना किसी बाध्यता और शून्य शुल्क के अपनी कार की पसंद साझा करें।',
      gu: 'કોઈપણ જવાબદારી અને શૂન્ય ફી વિના તમારી કારની પસંદગી જણાવો.',
    },
    showTestimonials: true,
    showAnimatedCounters: true,
  },
};
