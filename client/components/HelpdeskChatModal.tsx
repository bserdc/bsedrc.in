import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Bot, MessageSquare, Send, User, X } from 'lucide-react';
import { apiFetch } from '../services/api';

interface ChatMessage {
  id: number;
  sender: 'bot' | 'user';
  text: string;
  suggestHelpdesk?: boolean;
}

interface Props {
  onClose: () => void;
  onOpenGrievance: () => void;
}

interface ScheduleBlock {
  id: string;
  name?: string;
  nameEn?: string;
  nameHi?: string;
}

interface ScheduleExam {
  id: string;
  name: string;
  block_id?: string | null;
  block_name?: string | null;
  exam_date?: string | null;
  registration_last_date?: string | null;
  applicable_classes?: unknown;
}

interface ScheduleData {
  exams: ScheduleExam[];
  blocks: ScheduleBlock[];
}

interface AutoReply {
  text: string;
  suggestHelpdesk?: boolean;
  expectsBlockName?: boolean;
}

const faqEntries = [
  {
    keywords: ['छात्रवृत्ति रसीद', 'scholarship receipt', 'scholarship fee receipt', 'रसीद डाउनलोड', 'receipt download'],
    answer: 'स्थिति एवं डाउनलोड केंद्र खोलें और “छात्रवृत्ति रसीद” चुनें। अपना पंजीकरण नंबर दर्ज करके भुगतान की गई रसीद खोजें; फिर उसे प्रिंट या PDF के रूप में सहेजें।',
  },
  {
    keywords: ['छात्रवृत्ति आवेदन', 'scholarship apply', 'scholarship form', 'छात्रवृत्ति फॉर्म', 'छात्रवृत्ति में आवेदन'],
    answer: 'विद्यार्थी कॉर्नर के “छात्रवृत्ति ऑनलाइन” विकल्प से आवेदन करें। आवेदन के लिए पंजीकरण और विद्यार्थी के आवश्यक दस्तावेज़ तैयार रखें।',
  },
  {
    keywords: ['शिकायत की स्थिति', 'complaint status', 'ticket status', 'शिकायत क्रमांक', 'complaint number', 'टिकट नंबर'],
    answer: 'स्थिति एवं डाउनलोड केंद्र में “शिकायत की स्थिति” चुनें और अपना टिकट/शिकायत क्रमांक डालें। दर्ज शिकायत की वर्तमान स्थिति और कार्यालय का जवाब वहीं दिखेगा।',
  },
  {
    keywords: ['शिकायत दर्ज', 'नई शिकायत', 'complaint submit', 'help desk', 'helpdesk', 'सहायता टिकट'],
    answer: 'विद्यार्थी कॉर्नर में Help Desk खोलकर नाम, मोबाइल, विषय और समस्या का विवरण भरें। शिकायत दर्ज होने पर मिला टिकट क्रमांक संभालकर रखें।',
  },
  {
    keywords: ['दस्तावेज़', 'document upload', 'फाइल अपलोड', 'attachment', 'अटैचमेंट'],
    answer: 'Help Desk शिकायत फॉर्म में विवरण के नीचे दस्तावेज़ जोड़ें। PDF, JPG या PNG फ़ाइल 5 MB तक संलग्न की जा सकती है।',
  },
  {
    keywords: ['पंजीकरण कार्ड', 'registration card', 'registration certificate', 'रजिस्ट्रेशन कार्ड'],
    answer: 'स्थिति एवं डाउनलोड केंद्र में “पंजीकरण कार्ड” चुनें। पंजीकरण नंबर, जिला और प्रखंड भरकर स्थिति देखें; कार्ड उपलब्ध होने पर वहीं से खोल या डाउनलोड कर सकते हैं।',
  },
  {
    keywords: ['प्रवेश पत्र', 'admit card', 'admit card download', 'प्रवेश पत्र डाउनलोड'],
    answer: 'स्थिति एवं डाउनलोड केंद्र में “प्रवेश पत्र” चुनें। पंजीकरण नंबर और परीक्षा वर्ष भरकर स्थिति देखें। प्रवेश पत्र जारी होने पर डाउनलोड विकल्प वहीं दिखाई देगा।',
  },
  {
    keywords: ['गलत प्रखंड', 'गलत block', 'block change', 'प्रखंड गलत', 'प्रखंड बदल'],
    answer: 'पंजीकरण में वही प्रखंड चुनें जिसमें परीक्षा निर्धारित है। गलत प्रखंड चुनने पर उसी फ़ील्ड के नीचे त्रुटि दिखाई देगी और उस चयन से फॉर्म जमा नहीं होगा।',
  },
  {
    keywords: ['गलत कक्षा', 'गलत class', 'class change', 'कक्षा गलत', 'कक्षा चुन'],
    answer: 'परीक्षा के लिए अनुमत कक्षा ही चुनें। गलत कक्षा चुनने पर कक्षा के नीचे त्रुटि दिखाई देगी और गलत चयन के साथ आवेदन जमा नहीं होगा।',
  },
  {
    keywords: ['परिणाम', 'रिजल्ट', 'result', 'marksheet', 'अंकपत्र'],
    answer: 'ऑनलाइन अंकपत्र व परिणाम विकल्प खोलें और मांगी गई पंजीकरण/रोल संख्या तथा जन्मतिथि दर्ज करें। परिणाम उपलब्ध नहीं हो तो Help Desk पर टिकट दर्ज करें।',
  },
  {
    keywords: ['परीक्षा तिथि', 'exam date', 'परीक्षा केंद्र', 'exam center', 'परीक्षा कब'],
    answer: 'परीक्षा की नवीन तिथि और केंद्र के लिए पोर्टल की सूचनाएँ तथा परीक्षा विवरण देखें। तारीख/केंद्र की पुष्टि न मिले तो Help Desk पर पूछताछ भेजें।',
  },
  {
    keywords: ['नया पंजीकरण', 'registration apply', 'registration form', 'छात्र पंजीकरण', 'नया आवेदन'],
    answer: 'विद्यार्थी कॉर्नर में पंजीकरण फॉर्म खोलें। परीक्षा, प्रखंड और अनुमत कक्षा चुनकर मांगी गई विद्यार्थी जानकारी भरें, फिर फॉर्म जमा करें। परीक्षा से जुड़ा प्रखंड और कक्षा ही चुनें।',
  },
  {
    keywords: ['registration number kab', 'पंजीकरण नंबर कब', 'registration id kab', 'पंजीकरण संख्या कब मिलेगी'],
    answer: 'ऑनलाइन आवेदन में पंजीकरण संख्या भुगतान सफल और सत्यापित होने के बाद जारी होती है। आवेदन के बाद स्थिति जाँचने के लिए पंजीकरण फॉर्म में दी गई स्थिति सुविधा इस्तेमाल करें।',
  },
  {
    keywords: ['पंजीकरण में सुधार', 'registration correction', 'registration edit', 'नाम में सुधार', 'जन्मतिथि सुधार'],
    answer: 'पंजीकरण विवरण में सुधार के लिए Help Desk पर संदेश भेजें। विषय और विवरण में सही जानकारी लिखें और अपना पंजीकरण नंबर दें; जरूरत हो तो प्रमाण वाला दस्तावेज़ भी जोड़ें।',
  },
  {
    keywords: ['registration fee', 'पंजीकरण शुल्क', 'fee kitna', 'शुल्क कितना', 'payment kaha kare', 'भुगतान कहाँ करें'],
    answer: 'पंजीकरण फॉर्म भरने के बाद आवेदन/भुगतान चरण में देय शुल्क दिखता है। उसी फॉर्म के सुरक्षित भुगतान विकल्प से भुगतान करें; शुल्क कक्षा या परीक्षा के अनुसार बदल सकता है।',
  },
  {
    keywords: ['photo upload', 'फोटो अपलोड', 'फोटो का आकार', 'passport photo', 'फोटो नहीं लग'],
    answer: 'पंजीकरण फॉर्म के फोटो अपलोड विकल्प से साफ़ विद्यार्थी फोटो चुनें। अपलोड में समस्या हो तो फ़ाइल का आकार/format जाँचें और फिर भी समस्या रहे तो Help Desk पर विवरण भेजें।',
  },
  {
    keywords: ['कौन सी कक्षा', 'कक्षा पात्रता', 'class eligibility', 'कक्षा उपलब्ध नहीं', 'class option'],
    answer: 'फॉर्म में वही कक्षाएँ दिखाई देती हैं जो चुनी गई परीक्षा के लिए अनुमत हैं। सूची में कक्षा न दिखे तो उस परीक्षा के लिए आवेदन खुला/अनुमत नहीं हो सकता; परीक्षा विवरण देखें।',
  },
  {
    keywords: ['scholarship eligibility', 'छात्रवृत्ति पात्रता', '80 अंक', 'अस्सी अंक', 'छात्रवृत्ति किसे'],
    answer: 'पोर्टल की छात्रवृत्ति सूचना के अनुसार प्रतिभा परीक्षा में 80 या अधिक अंक पाने वाले विद्यार्थियों के चयन पर छात्रवृत्ति/आर्थिक प्रोत्साहन दिया जाता है। आवेदन की शर्तें फॉर्म में जाँचें।',
  },
  {
    keywords: ['scholarship status', 'छात्रवृत्ति आवेदन स्थिति', 'छात्रवृत्ति pending', 'छात्रवृत्ति रिजेक्ट'],
    answer: 'छात्रवृत्ति आवेदन की स्थिति स्पष्ट न हो तो अपना पंजीकरण नंबर और आवेदन का विवरण देकर Help Desk पर पूछें। छात्रवृत्ति रसीद केवल भुगतान दर्ज होने के बाद उपलब्ध होती है।',
  },
  {
    keywords: ['admit card nahi', 'प्रवेश पत्र नहीं दिख', 'admit card pending', 'admit card kab aayega'],
    answer: 'स्थिति एवं डाउनलोड केंद्र में प्रवेश पत्र विकल्प से दोबारा जाँचें। कार्ड जारी न हुआ हो तो वह अभी डाउनलोड के लिए उपलब्ध नहीं है; कुछ समय बाद फिर जाँचें या टिकट दर्ज करें।',
  },
  {
    keywords: ['admit card correction', 'प्रवेश पत्र में सुधार', 'admit card name wrong', 'प्रवेश पत्र गलत'],
    answer: 'प्रवेश पत्र में नाम, विषय या अन्य विवरण गलत हो तो प्रवेश पत्र/परीक्षा का नाम, पंजीकरण संख्या और सही जानकारी लिखकर Help Desk पर शिकायत भेजें।',
  },
  {
    keywords: ['result correction', 'अंकपत्र में सुधार', 'रिजल्ट गलत', 'marksheet correction', 'अंक गलत'],
    answer: 'अंकपत्र में त्रुटि के लिए परीक्षा, रोल नंबर/पंजीकरण संख्या और गलती का विवरण देकर Help Desk पर संदेश भेजें। परिणाम की उपलब्धता ऑनलाइन परिणाम सेवा में जाँचें।',
  },
  {
    keywords: ['certificate verify', 'प्रमाणपत्र सत्यापन', 'certificate verification', 'प्रमाण-पत्र जांच'],
    answer: 'प्रमाण-पत्र सत्यापन सेवा खोलें और प्रमाण-पत्र पर दी गई संख्या दर्ज करें। रिकॉर्ड मिलने पर पोर्टल प्रमाण-पत्र की स्थिति दिखाएगा।',
  },
  {
    keywords: ['सूचना डाउनलोड', 'notice download', 'सूचना कहाँ', 'नोटिस', 'परिपत्र डाउनलोड'],
    answer: 'पोर्टल के सूचना/नोटिस भाग में नवीन सूचनाएँ देखें। PDF उपलब्ध हो तो सूचना खोलकर डाउनलोड करें। पुरानी या न दिख रही सूचना के लिए Help Desk पर पूछें।',
  },
  {
    keywords: ['school select', 'विद्यालय कैसे चुनें', 'स्कूल सूची', 'विद्यालय सूची में नहीं'],
    answer: 'फॉर्म में अपने जिला और प्रखंड के अनुसार सही विद्यालय चुनें। विद्यालय सूची में नाम न मिले तो जिला, प्रखंड और विद्यालय का नाम देकर Help Desk को सूचना दें।',
  },
  {
    keywords: ['पंजीकरण नंबर भूल', 'registration number bhul', 'forgot registration', 'registration id lost'],
    answer: 'यदि पंजीकरण नंबर खो गया है तो अपना नाम, मोबाइल नंबर, जिला, प्रखंड और परीक्षा विवरण देकर Help Desk से संपर्क करें। सुरक्षा के लिए चैट में पूरा बैंक या पहचान नंबर साझा न करें।',
  },
  {
    keywords: ['कार्यालय फोन', 'संपर्क नंबर', 'contact number', 'phone number', 'कार्यालय से संपर्क'],
    answer: 'पोर्टल पर दिया गया आधिकारिक संपर्क नंबर 7070530080 है। शिकायत का लिखित रिकॉर्ड रखने के लिए Help Desk फॉर्म भी इस्तेमाल कर सकते हैं।',
  },
  {
    keywords: ['शिक्षक उपस्थिति', 'staff attendance', 'gps attendance', 'कर्मचारी उपस्थिति'],
    answer: 'कर्मचारी उपस्थिति सुविधा अधिकृत कर्मचारियों के लिए है। लॉगिन/उपस्थिति में समस्या हो तो अपना कर्मचारी विवरण और समस्या Help Desk पर भेजें।',
  },
  {
    keywords: ['district select', 'जिला कैसे चुनें', 'गलत जिला', 'district correction'],
    answer: 'फॉर्म में विद्यार्थी के वास्तविक पंजीकृत पते/विद्यालय के अनुसार जिला चुनें। जिला गलत सेव हो गया हो तो पंजीकरण नंबर सहित Help Desk पर सुधार अनुरोध भेजें।',
  },
];

const additionalFaqEntries = [
  {
    keywords: ['registration form details', 'पंजीकरण फॉर्म में क्या भरें', 'form me kya details', 'आवेदन में कौन सी जानकारी'],
    answer: 'पंजीकरण फॉर्म में विद्यार्थी का नाम, माता-पिता का नाम, मोबाइल, जन्मतिथि, लिंग, परीक्षा, जिला/प्रखंड, विद्यालय और कक्षा की जानकारी भरें। सबमिट करने से पहले दर्ज जानकारी जाँच लें।',
  },
  {
    keywords: ['mobile number wrong registration', 'गलत मोबाइल नंबर पंजीकरण', 'mobile number change registration', 'मोबाइल नंबर सुधार'],
    answer: 'सबमिट करने से पहले मोबाइल नंबर सही भरें। आवेदन जमा हो चुका हो तो पंजीकरण संख्या और सही नंबर के साथ Help Desk पर सुधार अनुरोध भेजें।',
  },
  {
    keywords: ['exam selects block', 'परीक्षा चुनने पर प्रखंड', 'exam ke baad block', 'परीक्षा वाला प्रखंड'],
    answer: 'परीक्षा चुनने पर उससे जुड़ा प्रखंड अपने-आप दिख सकता है। फॉर्म में उसी परीक्षा के लिए निर्धारित प्रखंड और अनुमत कक्षा ही रखें।',
  },
  {
    keywords: ['school dropdown empty', 'school list empty', 'विद्यालय सूची खाली', 'स्कूल का नाम नहीं दिख रहा'],
    answer: 'पहले सही जिला और प्रखंड चुनें, फिर विद्यालय सूची दोबारा देखें। विद्यालय फिर भी न मिले तो विद्यालय का नाम, जिला और प्रखंड लिखकर Help Desk को सूचना दें।',
  },
  {
    keywords: ['block change school list', 'प्रखंड बदलने पर स्कूल', 'block badla school', 'दूसरे block का school'],
    answer: 'प्रखंड बदलने पर विद्यालय की सूची भी उसी प्रखंड के अनुसार बदलती है। विद्यार्थी के विद्यालय वाला सही प्रखंड चुनें और फिर सूची से विद्यालय चुनें।',
  },
  {
    keywords: ['class list empty registration', 'कक्षा की सूची खाली', 'class option nahi aa raha', 'कक्षा नहीं दिख रही'],
    answer: 'कक्षा की सूची चुनी गई परीक्षा के लिए उपलब्ध कक्षाओं पर निर्भर करती है। परीक्षा बदलकर देखें; सही परीक्षा के बाद भी कक्षा न दिखे तो Help Desk पर परीक्षा और कक्षा का नाम भेजें।',
  },
  {
    keywords: ['class not allowed exam', 'exam class allowed', 'परीक्षा में कौन सी कक्षा मान्य', 'कक्षा परीक्षा में मान्य'],
    answer: 'हर परीक्षा की अनुमत कक्षाएँ अलग हो सकती हैं। परीक्षा चुनने के बाद कक्षा के नीचे दिखाई गई अनुमत कक्षाएँ देखें और उनमें से ही चयन करें।',
  },
  {
    keywords: ['duplicate registration form', 'दो बार पंजीकरण', 'same student registration again', 'पहले से आवेदन किया'],
    answer: 'यदि आवेदन पहले ही जमा है तो नया फॉर्म बनाने से पहले उसका पंजीकरण नंबर और भुगतान स्थिति जाँचें। दोहरा आवेदन दिखे तो दोनों विवरणों के साथ Help Desk पर पूछें।',
  },
  {
    keywords: ['photo format registration', 'photo jpg png', 'फोटो कौन से format में', 'फोटो का format'],
    answer: 'पंजीकरण फोटो चुनते समय JPG/JPEG या PNG image फ़ाइल इस्तेमाल करें। अपलोड से पहले तस्वीर साफ़ हो और सही विद्यार्थी की हो, यह जाँचें।',
  },
  {
    keywords: ['photo upload error registration', 'फोटो अपलोड error', 'photo select nahi ho rahi', 'फोटो नहीं चढ़ रही'],
    answer: 'JPG/JPEG या PNG फ़ाइल चुनकर दोबारा कोशिश करें और पेज को ताज़ा करके भी देखें। समस्या बनी रहे तो फ़ाइल का नाम और स्क्रीन पर दिख रहा error Help Desk को भेजें।',
  },
  {
    keywords: ['registration fee amount', 'registration fee kitni', 'पंजीकरण का कुल शुल्क', 'फॉर्म फीस कितनी'],
    answer: 'सही शुल्क पंजीकरण फॉर्म में चुनी गई परीक्षा/कक्षा के अनुसार दिखाई देता है। भुगतान से पहले फॉर्म पर दिखाई गई राशि और विवरण जाँचें।',
  },
  {
    keywords: ['registration fee different', 'गलत शुल्क दिख रहा', 'fee amount mismatch', 'फीस राशि अलग'],
    answer: 'शुल्क चुनी गई परीक्षा और कक्षा के अनुसार बदल सकता है। चयन सही होने पर भी राशि संदिग्ध लगे तो भुगतान करने से पहले स्क्रीनशॉट और चयन विवरण Help Desk को भेजें।',
  },
  {
    keywords: ['application submitted payment pending', 'फॉर्म जमा भुगतान बाकी', 'registration submitted pending payment', 'आवेदन जमा हो गया payment'],
    answer: 'आवेदन जमा होने के बाद भुगतान लंबित हो तो उसी आवेदन में “Pay & Submit” विकल्प से भुगतान पूरा करें। नया आवेदन बनाने से पहले मौजूदा आवेदन की स्थिति जाँचें।',
  },
  {
    keywords: ['registration no before payment', 'payment se pehle registration number', 'भुगतान से पहले पंजीकरण नंबर', 'registration id nahi mila payment'],
    answer: 'पंजीकरण नंबर भुगतान सत्यापित होने के बाद जारी हो सकता है। आवेदन सहेजा गया हो पर नंबर न मिला हो तो उसी आवेदन से भुगतान पूरा करें; समस्या रहे तो Help Desk पर आवेदन की जानकारी दें।',
  },
  {
    keywords: ['registration payment double debit', 'दो बार पैसा कट गया registration', 'double payment registration', 'एक से ज्यादा बार payment'],
    answer: 'यदि एक ही आवेदन के लिए एक से अधिक बार राशि कट गई है, आगे भुगतान न करें। तारीख, राशि और payment reference के साथ Help Desk पर शिकायत भेजें; पूरा बैंक विवरण चैट में न लिखें।',
  },
  {
    keywords: ['payment successful but pending registration', 'पैसा कट गया status pending', 'registration payment pending after debit', 'भुगतान सफल status नहीं बदला'],
    answer: 'खाते से राशि कटने के बाद स्थिति तुरंत न बदली हो तो कुछ समय बाद पंजीकरण स्थिति फिर जाँचें। फिर भी लंबित हो तो payment reference के साथ Help Desk पर शिकायत भेजें और तुरंत दोबारा भुगतान न करें।',
  },
  {
    keywords: ['registration card download button', 'कार्ड डाउनलोड बटन नहीं', 'registration card download nahi ho raha', 'पंजीकरण कार्ड नहीं खुल रहा'],
    answer: 'स्थिति एवं डाउनलोड केंद्र में पंजीकरण कार्ड विकल्प खोलकर पंजीकरण संख्या, जिला और प्रखंड भरें। भुगतान सत्यापित और कार्ड उपलब्ध होने पर डाउनलोड विकल्प दिखेगा; समस्या रहे तो Help Desk को बताएँ।',
  },
  {
    keywords: ['registration card not issued', 'कार्ड जारी नहीं हुआ', 'payment ke baad card nahi', 'भुगतान के बाद कार्ड नहीं मिला'],
    answer: 'पहले स्थिति एवं डाउनलोड केंद्र में भुगतान और कार्ड की उपलब्धता जाँचें। भुगतान सफल दिखे लेकिन कार्ड न मिले तो पंजीकरण संख्या, जिला और प्रखंड के साथ Help Desk पर शिकायत करें।',
  },
  {
    keywords: ['registration number not found', 'पंजीकरण नंबर नहीं मिल रहा', 'registration id not found', 'number se record nahi mila'],
    answer: 'पंजीकरण संख्या बिना अतिरिक्त space के दर्ज करें और सही जिला तथा प्रखंड चुनें। फिर भी रिकॉर्ड न मिले तो आवेदन में इस्तेमाल मोबाइल और परीक्षा विवरण के साथ Help Desk पर संपर्क करें।',
  },
  {
    keywords: ['wrong district block status lookup', 'स्थिति में जिला प्रखंड गलत', 'registration status wrong block', 'गलत block से status'],
    answer: 'स्थिति खोजते समय वही जिला और प्रखंड चुनें जो आवेदन में दर्ज है। रिकॉर्ड न मिले तो आवेदन की सही जानकारी जाँचकर फिर खोजें।',
  },
  {
    keywords: ['scholarship bank details', 'छात्रवृत्ति बैंक विवरण', 'bank account scholarship form', 'छात्रवृत्ति में IFSC'],
    answer: 'छात्रवृत्ति फॉर्म में खाताधारक का नाम, बैंक खाता संख्या, IFSC और बैंक का नाम सावधानी से भरें। बैंक खाते की पूरी जानकारी चैट में साझा न करें।',
  },
  {
    keywords: ['scholarship receipt not found', 'छात्रवृत्ति रसीद नहीं मिली', 'receipt not available scholarship', 'scholarship receipt missing'],
    answer: 'रसीद केवल भुगतान दर्ज होने के बाद मिलती है। सही पंजीकरण संख्या डालकर स्थिति एवं डाउनलोड केंद्र में फिर खोजें; भुगतान दर्ज होने पर भी रसीद न मिले तो Help Desk पर पूछें।',
  },
  {
    keywords: ['scholarship form correction', 'छात्रवृत्ति फॉर्म में सुधार', 'scholarship details wrong', 'छात्रवृत्ति गलत जानकारी'],
    answer: 'छात्रवृत्ति आवेदन में जानकारी गलत हो तो पंजीकरण संख्या और सुधार का विवरण Help Desk पर भेजें। बैंक खाते की पूरी संख्या या संवेदनशील जानकारी सार्वजनिक चैट में न लिखें।',
  },
  {
    keywords: ['scholarship application registration number', 'छात्रवृत्ति के लिए registration number', 'scholarship form without registration', 'छात्रवृत्ति आवेदन पंजीकरण संख्या'],
    answer: 'छात्रवृत्ति ऑनलाइन आवेदन में विद्यार्थी की पंजीकरण संख्या से विवरण सत्यापित किया जाता है। आवेदन शुरू करने से पहले पंजीकरण संख्या तैयार रखें।',
  },
  {
    keywords: ['scholarship selection list', 'छात्रवृत्ति में चयन सूची', 'scholarship selected or not', 'छात्रवृत्ति चयन कैसे देखें'],
    answer: 'छात्रवृत्ति चयन की जानकारी के लिए पोर्टल की नवीन सूचनाएँ और छात्रवृत्ति आवेदन स्थिति देखें। स्पष्ट जानकारी न मिले तो पंजीकरण संख्या के साथ Help Desk से पूछें।',
  },
  {
    keywords: ['scholarship application pending status', 'छात्रवृत्ति आवेदन लंबित क्यों', 'scholarship status not updated', 'छात्रवृत्ति स्थिति नहीं बदली'],
    answer: 'आवेदन की स्थिति अपडेट न हो तो कुछ समय बाद फिर जाँचें। समस्या बनी रहे तो पंजीकरण संख्या और आवेदन का विवरण Help Desk पर भेजें; चैट में बैंक विवरण न दें।',
  },
  {
    keywords: ['scholarship fee payment issue', 'छात्रवृत्ति भुगतान समस्या', 'scholarship payment failed', 'छात्रवृत्ति फीस अटकी'],
    answer: 'पहले छात्रवृत्ति आवेदन की भुगतान स्थिति जाँचें। राशि कट गई हो तो दोबारा भुगतान से पहले Help Desk को payment reference भेजें; भुगतान लंबित हो तो आवेदन में उपलब्ध भुगतान निर्देश देखें।',
  },
  {
    keywords: ['exam center address', 'परीक्षा केंद्र का पता', 'exam location kaha', 'परीक्षा कहाँ होगी'],
    answer: 'परीक्षा केंद्र का अंतिम विवरण जारी प्रवेश पत्र या परीक्षा संबंधी आधिकारिक सूचना में देखें। सूचना उपलब्ध न हो तो परीक्षा का नाम और प्रखंड लिखकर Help Desk से पूछें।',
  },
  {
    keywords: ['exam schedule block wise', 'block wise exam list', 'प्रखंडवार परीक्षा सूची', 'block ke exams list'],
    answer: 'प्रखंडवार परीक्षा जानने के लिए परीक्षा का सवाल और प्रखंड का नाम लिखें, जैसे “Madhepura block में कौन-कौन सी परीक्षा है?” चैट सक्रिय परीक्षा सूची से जवाब देगी।',
  },
  {
    keywords: ['no exam in my block', 'मेरे block में परीक्षा नहीं', 'प्रखंड में कोई परीक्षा नहीं दिखी', 'block exam list empty'],
    answer: 'यदि चैट कहे कि इस प्रखंड में सक्रिय परीक्षा सूचीबद्ध नहीं है, तो इसका अर्थ है कि अभी उपलब्ध परीक्षा सूची में उस प्रखंड की परीक्षा नहीं मिली। नई सूचना के लिए पोर्टल के नोटिस देखें।',
  },
  {
    keywords: ['show all active exams', 'सभी active exams', 'सारी परीक्षाओं की सूची', 'all exam list'],
    answer: 'चैट से “सभी परीक्षाओं की सूची” पूछें। उपलब्ध सक्रिय परीक्षाओं के नाम और जारी विवरण दिखेंगे; सूची खाली हो तो फिलहाल कोई सक्रिय परीक्षा प्रकाशित नहीं है।',
  },
  {
    keywords: ['registration last date exam', 'आवेदन की अंतिम तारीख', 'last date registration exam', 'पंजीकरण कब तक'],
    answer: 'पंजीकरण की अंतिम तारीख परीक्षा विवरण या आधिकारिक नोटिस में देखें। चैट सूची में तारीख न दिखे तो उसे अनुमान न मानें—Help Desk से परीक्षा का नाम देकर पुष्टि करें।',
  },
  {
    keywords: ['exam date not announced', 'परीक्षा की तारीख घोषित नहीं', 'exam date missing', 'परीक्षा तिथि नहीं दिख रही'],
    answer: 'यदि परीक्षा सूची में तारीख “घोषित नहीं” या खाली दिखे, तो अभी पोर्टल पर तारीख उपलब्ध नहीं है। नवीन जानकारी के लिए आधिकारिक नोटिस देखते रहें।',
  },
  {
    keywords: ['exam center changed', 'परीक्षा केंद्र बदल गया', 'exam venue change', 'केंद्र बदलने की सूचना'],
    answer: 'परीक्षा केंद्र में बदलाव केवल नवीन आधिकारिक सूचना या संशोधित प्रवेश पत्र से मानें। पुराने संदेश/अनुमान के आधार पर केंद्र न बदलें; संदेह हो तो Help Desk से पुष्टि करें।',
  },
  {
    keywords: ['exam select registration', 'registration form exam option', 'पंजीकरण में परीक्षा कैसे चुनें', 'exam dropdown registration'],
    answer: 'पंजीकरण फॉर्म में उपलब्ध परीक्षा सूची से विद्यार्थी की परीक्षा चुनें। परीक्षा चुनने पर लागू प्रखंड और कक्षा की जाँच करें; उपलब्ध सूची से बाहर की परीक्षा दर्ज न करें।',
  },
  {
    keywords: ['exam optional registration', 'पंजीकरण में exam optional', 'exam select zaruri hai', 'परीक्षा चुनना जरूरी'],
    answer: 'फॉर्म में परीक्षा का चयन वैकल्पिक दिख सकता है, लेकिन परीक्षा चुनने पर उसी परीक्षा के प्रखंड और कक्षा के नियम लागू होते हैं। परीक्षा-विशेष आवेदन के लिए संबंधित परीक्षा चुनें।',
  },
  {
    keywords: ['exam multiple blocks', 'एक परीक्षा कई प्रखंड', 'exam applies all blocks', 'सभी block में परीक्षा'],
    answer: 'परीक्षा की सूची में प्रखंड का नाम दिया हो तो उसी प्रखंड के लिए आवेदन करें। “सभी प्रखंडों” के लिए दिखाई गई परीक्षा सभी प्रखंडों पर लागू होती है।',
  },
  {
    keywords: ['exam date updated', 'परीक्षा तारीख बदली', 'revised exam date', 'नई परीक्षा तिथि'],
    answer: 'परीक्षा की तारीख बदली हो तो नवीनतम आधिकारिक नोटिस को मानें। चैट की सूची में पुरानी या अस्पष्ट तारीख दिखे तो परीक्षा का नाम देकर Help Desk से पुष्टि करें।',
  },
  {
    keywords: ['admit card status meaning', 'प्रवेश पत्र की स्थिति का मतलब', 'coming soon admit card', 'admit card status pending'],
    answer: 'प्रवेश पत्र स्थिति में “Coming Soon” का अर्थ है कि डाउनलोड अभी उपलब्ध नहीं है। “Download Now” दिखे तभी कार्ड डाउनलोड करें; बदलाव के लिए नवीन सूचना देखें।',
  },
  {
    keywords: ['admit card fee pending', 'प्रवेश पत्र में fee pending', 'admit card payment pending', 'प्रवेश पत्र शुल्क लंबित'],
    answer: 'यदि प्रवेश पत्र खोज में शुल्क लंबित दिखे तो पहले आवेदन की भुगतान स्थिति जाँचें। भुगतान सफल होने पर भी स्थिति न बदले तो पंजीकरण संख्या और payment reference के साथ Help Desk पर संपर्क करें।',
  },
  {
    keywords: ['admit card year select', 'प्रवेश पत्र का साल', 'admit card exam year', 'admit card year wrong'],
    answer: 'प्रवेश पत्र खोजते समय उसी परीक्षा का वर्ष चुनें जिसके लिए आवेदन किया था। गलत वर्ष चुनने पर रिकॉर्ड नहीं मिल सकता।',
  },
  {
    keywords: ['admit card released but missing', 'जारी प्रवेश पत्र नहीं दिख रहा', 'admit card available not showing', 'प्रवेश पत्र खोज में नहीं मिला'],
    answer: 'सही पंजीकरण संख्या और परीक्षा वर्ष से फिर खोजें। प्रवेश पत्र जारी होने की आधिकारिक सूचना भी जाँचें; रिकॉर्ड फिर भी न मिले तो परीक्षा का नाम देकर Help Desk पर लिखें।',
  },
  {
    keywords: ['admit card wrong details', 'प्रवेश पत्र में नाम गलत', 'admit card details mismatch', 'प्रवेश पत्र में गलती'],
    answer: 'प्रवेश पत्र पर गलत विवरण हो तो उसे बदलने की कोशिश न करें। सही जानकारी, पंजीकरण संख्या और परीक्षा का नाम देकर Help Desk पर सुधार अनुरोध भेजें।',
  },
  {
    keywords: ['result record not found', 'रिजल्ट रिकॉर्ड नहीं मिला', 'result not found registration', 'अंकपत्र नहीं मिल रहा'],
    answer: 'पंजीकरण/रोल संख्या और जन्मतिथि सही दर्ज करके दोबारा खोजें। परिणाम प्रकाशित न हुआ हो या रिकॉर्ड फिर भी न मिले तो परीक्षा का नाम और विवरण Help Desk पर भेजें।',
  },
  {
    keywords: ['result search details', 'रिजल्ट देखने के लिए क्या चाहिए', 'marksheet ke liye details', 'परिणाम खोज जानकारी'],
    answer: 'ऑनलाइन परिणाम खोज में मांगी गई पंजीकरण या रोल संख्या और जन्मतिथि भरें। जानकारी ठीक उसी तरह दर्ज करें जैसी आवेदन/प्रवेश पत्र में है।',
  },
  {
    keywords: ['certificate number not found', 'प्रमाणपत्र नंबर नहीं मिला', 'certificate verification failed', 'प्रमाणपत्र सत्यापन नहीं हो रहा'],
    answer: 'प्रमाणपत्र पर छपी संख्या बिना अतिरिक्त space के दर्ज करें। रिकॉर्ड न मिले तो प्रमाणपत्र की जानकारी और स्क्रीन पर दिखा संदेश Help Desk को भेजें।',
  },
  {
    keywords: ['old notice download', 'पुराना नोटिस कहाँ मिलेगा', 'notice not visible', 'सूचना नहीं दिख रही'],
    answer: 'सूचना/नोटिस अनुभाग में उपलब्ध नवीन और पुरानी प्रकाशित सूचनाएँ देखें। कोई विशेष सूचना न मिले तो उसका विषय या तारीख बताकर Help Desk से पूछें।',
  },
  {
    keywords: ['complaint category choose', 'शिकायत में category कौन सी', 'complaint type selection', 'शिकायत का विषय कैसे चुनें'],
    answer: 'शिकायत का विषय अपनी समस्या के अनुसार चुनें: पंजीकरण कार्ड, छात्रवृत्ति फॉर्म, प्रवेश पत्र, परीक्षा या परिणाम। विवरण में समस्या और संबंधित पंजीकरण/टिकट संख्या लिखें।',
  },
  {
    keywords: ['follow up existing complaint', 'पुरानी शिकायत पर जवाब', 'complaint follow up', 'शिकायत पर फिर से संपर्क'],
    answer: 'पहले स्थिति एवं डाउनलोड केंद्र में शिकायत क्रमांक से मौजूदा स्थिति और कार्यालय का जवाब देखें। आगे जानकारी देनी हो तो उसी शिकायत क्रमांक का उल्लेख करके Help Desk पर follow-up भेजें।',
  },
  {
    keywords: ['complaint number lost', 'शिकायत नंबर भूल गए', 'ticket number lost', 'complaint id nahi mila'],
    answer: 'शिकायत क्रमांक न मिले तो पहले शिकायत जमा होने के बाद दिखा संदेश/रसीद देखें। फिर भी न मिले तो नाम, मोबाइल और शिकायत की तारीख के साथ Help Desk से संपर्क करें।',
  },
  {
    keywords: ['complaint attachment size', 'शिकायत document size', 'file limit complaint', 'शिकायत में कितनी बड़ी file'],
    answer: 'Help Desk शिकायत के साथ अधिकतम 5 MB की PDF, JPG या PNG फ़ाइल जोड़ सकते हैं। बड़ी फ़ाइल को छोटा करके फिर अपलोड करें।',
  },
  {
    keywords: ['complaint attachment format', 'शिकायत में कौन सी file', 'complaint upload pdf jpg png', 'दस्तावेज़ का format'],
    answer: 'शिकायत में PDF, JPG या PNG दस्तावेज़ स्वीकार किए जाते हैं और फ़ाइल 5 MB से बड़ी नहीं होनी चाहिए।',
  },
  {
    keywords: ['complaint unresolved', 'शिकायत का समाधान नहीं', 'ticket still pending', 'शिकायत लंबित है'],
    answer: 'स्थिति एवं डाउनलोड केंद्र में शिकायत क्रमांक डालकर नवीन स्थिति और कार्यालय का संदेश देखें। शिकायत लंबित रहे तो उसी टिकट क्रमांक के साथ Help Desk पर follow-up करें।',
  },
];

const allFaqEntries = [...faqEntries, ...additionalFaqEntries];

const normalizeQuestion = (question: string) => question.toLocaleLowerCase().replace(/[.,?!।:;]+/g, ' ').trim();

const hasAnyPhrase = (text: string, phrases: string[]) => phrases.some(phrase => text.includes(normalizeQuestion(phrase)));

const blockNames = (block: ScheduleBlock) => [block.nameEn, block.nameHi, block.name]
  .filter((name): name is string => Boolean(name?.trim()));

function registrationNumberFromQuestion(question: string) {
  const explicitMatch = question.match(
    /(?:registration\s*(?:id|no\.?|number)|पंजीकरण\s*(?:आईडी|संख्या|नंबर))\s*[:#-]?\s*([a-z0-9][a-z0-9-]{2,59})/i,
  );
  if (explicitMatch) return explicitMatch[1];

  const embeddedToken = question.match(/\b[a-z0-9]+(?:-[a-z0-9]+)+\b/i)?.[0];
  if (embeddedToken && /\d/.test(embeddedToken)) return embeddedToken;

  const token = question.trim().replace(/[.,?!।:;]+$/, '');
  if (/^[a-z0-9]+(?:-[a-z0-9]+)+$/i.test(token) && /\d/.test(token)) return token;
  if (/^\d{5,}$/.test(token)) return token;
  if (/^(?=.*[a-z])(?=.*\d)[a-z0-9]{8,}$/i.test(token)) return token;
  return null;
}

const formatExamDate = (value?: string | null) => {
  if (!value) return 'तिथि घोषित नहीं';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString('hi-IN', { day: 'numeric', month: 'long', year: 'numeric' });
};

function formatExamLine(exam: ScheduleExam, blocks: ScheduleBlock[]) {
  const schedule = `${exam.name} — ${formatExamDate(exam.exam_date)}`;
  const classes = Array.isArray(exam.applicable_classes)
    ? exam.applicable_classes.filter((item): item is string => typeof item === 'string')
    : [];
  const classInfo = classes.length ? `; कक्षाएँ ${classes.join(', ')}` : '';
  const lastDate = exam.registration_last_date
    ? `; आवेदन की अंतिम तिथि ${formatExamDate(exam.registration_last_date)}`
    : '';
  const block = blocks.find(item => String(item.id) === String(exam.block_id));
  const blockName = exam.block_name || (block ? blockNames(block)[0] : null) || 'सभी प्रखंड';
  return `• ${schedule}${classInfo}${lastDate}${exam.block_id ? `; प्रखंड ${blockName}` : '; सभी प्रखंडों के लिए'}`;
}

function findExamScheduleAnswer(question: string, scheduleData: ScheduleData | null, scheduleLoadFailed: boolean): AutoReply | null {
  const normalized = normalizeQuestion(question);
  const asksExam = hasAnyPhrase(normalized, ['exam', 'परीक्षा', 'इम्तिहान']);
  if (!asksExam) return null;

  const asksForAll = hasAnyPhrase(normalized, ['all exam', 'सभी परीक्षा', 'सारे exam', 'all exams', 'सभी exam']);
  const matchedBlock = scheduleData
    ? scheduleData.blocks
      .flatMap(block => blockNames(block).map(name => ({ block, name })))
      .filter(item => normalized.includes(normalizeQuestion(item.name)))
      .sort((left, right) => normalizeQuestion(right.name).length - normalizeQuestion(left.name).length)[0]
    : undefined;
  const hasBlockCue = hasAnyPhrase(normalized, ['block', 'ब्लॉक', 'प्रखंड', 'मेरे block', 'मेरे प्रखंड']);
  const asksDateOrList = hasAnyPhrase(normalized, ['kab', 'कब', 'date', 'तारीख', 'दिनांक', 'schedule', 'कौन-कौन', 'kaun kaun', 'कौन सी परीक्षा']);

  if (!matchedBlock && !asksForAll && !hasBlockCue && !asksDateOrList) return null;
  if (scheduleLoadFailed) {
    return {
      text: 'अभी परीक्षा सूची लोड नहीं हो सकी। कुछ समय बाद फिर पूछें या Help Desk पर संदेश भेजें।',
      suggestHelpdesk: true,
    };
  }
  if (!scheduleData) {
    return { text: 'परीक्षा सूची लोड हो रही है। कृपया कुछ क्षण बाद यही प्रश्न फिर पूछें।' };
  }

  const activeExams = scheduleData.exams;
  if (asksForAll && !matchedBlock) {
    if (!activeExams.length) return { text: 'अभी पोर्टल पर कोई सक्रिय परीक्षा सूचीबद्ध नहीं है।' };
    return {
      text: `पोर्टल पर अभी सूचीबद्ध परीक्षाएँ:\n${activeExams.map(exam => formatExamLine(exam, scheduleData.blocks)).join('\n')}`,
    };
  }

  if (!matchedBlock) {
    return {
      text: 'कृपया परीक्षा के साथ अपने प्रखंड का पूरा नाम भी लिखें, जैसे “बिहारिगंज प्रखंड में परीक्षा कब है?”',
      expectsBlockName: true,
    };
  }

  const examsForBlock = activeExams.filter(exam =>
    !exam.block_id || String(exam.block_id) === String(matchedBlock.block.id),
  );
  if (!examsForBlock.length) {
    return { text: `अभी ${matchedBlock.name} प्रखंड में कोई सक्रिय परीक्षा सूचीबद्ध नहीं है। नई परीक्षा की सूचना पोर्टल पर अपडेट होने पर यहाँ दिखाई देगी।` };
  }
  return {
    text: `${matchedBlock.name} प्रखंड के लिए परीक्षा सूची:\n${examsForBlock.map(exam => formatExamLine(exam, scheduleData.blocks)).join('\n')}`,
  };
}

function findAnswer(question: string, scheduleData: ScheduleData | null, scheduleLoadFailed: boolean): AutoReply {
  const scheduleAnswer = findExamScheduleAnswer(question, scheduleData, scheduleLoadFailed);
  if (scheduleAnswer) return scheduleAnswer;

  const normalized = normalizeQuestion(question);
  if (hasAnyPhrase(normalized, [
    'payment fail', 'payment failed', 'payment failure', 'payment nahi hua',
    'payment nahi ho raha', 'payment unsuccessful', 'payment declined',
    'payment atak gaya', 'payment pending', 'पैसा कट गया', 'पैसे कट गए',
    'राशि कट गई', 'भुगतान अटक', 'भुगतान असफल', 'भुगतान नहीं हुआ',
    'पेमेंट फेल', 'पेमेंट नहीं हुआ',
  ])) {
    return {
      text: 'पंजीकरण फॉर्म जमा हो चुका है लेकिन भुगतान विफल हुआ हो, तो नया फॉर्म न भरें। उसी आवेदन के “Pay & Submit” बटन से दोबारा भुगतान करें। अगर खाते से राशि कट गई है, अभी दोबारा भुगतान न करें; पंजीकरण नंबर मिला हो तो स्थिति एवं डाउनलोड केंद्र में भुगतान स्थिति जाँचें। स्थिति लंबित रहे या पंजीकरण नंबर न मिला हो, तो भुगतान संदर्भ के साथ Help Desk पर शिकायत भेजें।',
    };
  }

  let bestMatch: (typeof allFaqEntries)[number] | null = null;
  let bestScore = 0;

  for (const entry of allFaqEntries) {
    const score = entry.keywords.reduce((total, keyword) => {
      const normalizedKeyword = normalizeQuestion(keyword);
      return normalized.includes(normalizedKeyword) ? total + normalizedKeyword.length + 1 : total;
    }, 0);
    if (score > bestScore) {
      bestMatch = entry;
      bestScore = score;
    }
  }

  return bestMatch
    ? { text: bestMatch.answer }
    : {
      text: 'इस प्रश्न का स्वचालित जवाब अभी उपलब्ध नहीं है। Help Desk पर शिकायत दर्ज करें; वहाँ से आपको टिकट क्रमांक मिलेगा और टीम आपकी सहायता करेगी।',
      suggestHelpdesk: true,
    };
}

function asksPaymentStatus(question: string) {
  return hasAnyPhrase(normalizeQuestion(question), [
    'payment status', 'payment ho gaya', 'payment hua', 'payment pending',
    'payment successful', 'payment complete', 'paisa kat', 'paise kat',
    'भुगतान स्थिति', 'भुगतान हो गया', 'भुगतान हुआ', 'राशि कट गई', 'पैसा कट गया',
  ]);
}

const suggestions = [
  'प्रवेश पत्र कैसे डाउनलोड करें?',
  'शिकायत की स्थिति कहाँ देखें?',
  'छात्रवृत्ति रसीद कैसे मिलेगी?',
  'मेरे प्रखंड में कौन-कौन सी परीक्षा है?',
];

export function HelpdeskChatModal({ onClose, onOpenGrievance }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([{
    id: 0,
    sender: 'bot',
    text: 'नमस्ते! मैं BSEDRC स्वचालित सहायता चैट हूँ। परीक्षा, पंजीकरण, छात्रवृत्ति, प्रवेश पत्र और शिकायत से जुड़े प्रश्न पूछें। पंजीकरण संख्या भेजकर विद्यार्थी का नाम, विद्यालय और प्रखंड भी देख सकते हैं।',
  }]);
  const [question, setQuestion] = useState('');
  const [scheduleData, setScheduleData] = useState<ScheduleData | null>(null);
  const [scheduleLoadFailed, setScheduleLoadFailed] = useState(false);
  const [awaitingBlockName, setAwaitingBlockName] = useState(false);
  const [chatSessionId] = useState(() => crypto.randomUUID());
  const [submitting, setSubmitting] = useState(false);
  const [transcriptError, setTranscriptError] = useState('');
  const [pendingTranscript, setPendingTranscript] = useState<ChatMessage[] | null>(null);
  const submittingRef = useRef(false);
  const messageEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    const loadScheduleData = async () => {
      try {
        const [examResponse, blockResponse] = await Promise.all([
          apiFetch('/api/exams'),
          apiFetch('/api/blocks'),
        ]);
        if (!examResponse.ok || !blockResponse.ok) throw new Error('Unable to load public schedule data');
        const [examResult, blockResult] = await Promise.all([
          examResponse.json() as Promise<{ success?: boolean; data?: ScheduleExam[] }>,
          blockResponse.json() as Promise<{ success?: boolean; data?: ScheduleBlock[] }>,
        ]);
        if (!examResult.success || !blockResult.success || !Array.isArray(examResult.data) || !Array.isArray(blockResult.data)) {
          throw new Error('Public schedule data is unavailable');
        }
        if (active) setScheduleData({ exams: examResult.data, blocks: blockResult.data });
      } catch {
        if (active) setScheduleLoadFailed(true);
      }
    };
    void loadScheduleData();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  const saveTranscript = async (entries: ChatMessage[]) => {
    const response = await apiFetch('/api/helpdesk-chat/transcripts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        session_id: chatSessionId,
        messages: entries.map(({ sender, text }) => ({ sender, text })),
      }),
    });
    const result = await response.json() as { success?: boolean; message?: string };
    if (!response.ok || !result.success) throw new Error(result.message || 'चैट सहेजी नहीं जा सकी।');
    setPendingTranscript(null);
    setTranscriptError('');
  };

  const retryTranscript = async () => {
    if (!pendingTranscript || submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    try {
      await saveTranscript(pendingTranscript);
    } catch (error) {
      setTranscriptError(error instanceof Error ? error.message : 'चैट Help Desk में सहेजी नहीं जा सकी।');
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const submitQuestion = async (value: string) => {
    const trimmedQuestion = value.trim();
    if (!trimmedQuestion || submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    setTranscriptError('');
    const nextId = Date.now();
    let answer: AutoReply;
    const registrationNo = registrationNumberFromQuestion(trimmedQuestion);
    if (registrationNo) {
      setAwaitingBlockName(false);
      try {
        const response = await apiFetch('/api/student-registration/chat-lookup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ registration_no: registrationNo }),
        });
        const result = await response.json() as {
          success?: boolean;
          message?: string;
          data?: { name: string; school: string; block: string; payment_status?: string };
        };
        if (!response.ok || !result.success || !result.data) {
          throw new Error(result.message || 'पंजीकरण विवरण नहीं मिल सका।');
        }
        const paymentStatusLabels: Record<string, string> = {
          PAID: 'भुगतान सफल / जमा है',
          PENDING: 'भुगतान लंबित है',
          FAILED: 'भुगतान असफल है',
          NOT_APPLICABLE: 'भुगतान का रिकॉर्ड उपलब्ध नहीं है',
        };
        const paymentStatus = result.data.payment_status?.toUpperCase();
        const paymentLine = asksPaymentStatus(trimmedQuestion)
          ? `\nभुगतान स्थिति: ${paymentStatusLabels[paymentStatus || ''] || paymentStatus || 'जाँच उपलब्ध नहीं'}`
          : '';
        answer = {
          text: `आपके पंजीकरण का विवरण:\nनाम: ${result.data.name}\nविद्यालय: ${result.data.school}\nप्रखंड: ${result.data.block}${paymentLine}`,
        };
      } catch (error) {
        answer = {
          text: error instanceof Error
            ? error.message
            : 'पंजीकरण विवरण अभी नहीं मिल सका। कृपया Help Desk पर पूछें।',
          suggestHelpdesk: true,
        };
      }
    } else {
      const questionForAnswer = awaitingBlockName
        ? `exam schedule ${trimmedQuestion} block`
        : trimmedQuestion;
      answer = findAnswer(questionForAnswer, scheduleData, scheduleLoadFailed);
      setAwaitingBlockName(Boolean(answer.expectsBlockName));
    }

    const updatedMessages: ChatMessage[] = [
      ...messages,
      { id: nextId, sender: 'user', text: trimmedQuestion },
      {
        id: nextId + 1,
        sender: 'bot',
        text: answer.text,
        suggestHelpdesk: answer.suggestHelpdesk,
      },
    ];
    setMessages(updatedMessages);
    setQuestion('');
    setPendingTranscript(updatedMessages);

    try {
      await saveTranscript(updatedMessages);
    } catch (error) {
      setTranscriptError(error instanceof Error ? error.message : 'चैट Help Desk में सहेजी नहीं जा सकी।');
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submitQuestion(question);
  };

  const openGrievanceForm = () => {
    onClose();
    onOpenGrievance();
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/70 p-3 backdrop-blur-xs sm:p-5">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="helpdesk-chat-title"
        className="flex h-[min(82vh,700px)] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        <header className="flex items-center justify-between bg-slate-900 px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div>
              <h2 id="helpdesk-chat-title" className="text-base font-bold">स्वचालित सहायता चैट</h2>
              <p className="text-xs text-slate-300">पोर्टल सेवाओं से जुड़े सवाल पूछें</p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="चैट बंद करें" className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-slate-50 p-4 sm:p-5" aria-live="polite">
          {messages.map(message => (
            <div key={message.id} className={`flex items-end gap-2 ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              {message.sender === 'bot' && (
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <Bot className="h-4 w-4" />
                </span>
              )}
              <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 shadow-sm ${message.sender === 'user' ? 'rounded-br-sm bg-emerald-700 text-white' : 'rounded-bl-sm border border-slate-200 bg-white text-slate-800'}`}>
                <p className="whitespace-pre-wrap">{message.text}</p>
                {message.suggestHelpdesk && (
                  <button type="button" onClick={openGrievanceForm} className="mt-3 rounded-lg bg-amber-600 px-3 py-2 text-xs font-bold text-white hover:bg-amber-700">
                    Help Desk संदेश भेजें
                  </button>
                )}
              </div>
              {message.sender === 'user' && (
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-600">
                  <User className="h-4 w-4" />
                </span>
              )}
            </div>
          ))}
          <div ref={messageEndRef} />
        </div>

        <div className="border-t border-slate-200 bg-white p-3 sm:p-4">
          <p className="mb-2 rounded-lg bg-blue-50 px-3 py-2 text-center text-[10px] leading-4 text-blue-800">
            इस चैट का text Admin Help Desk में 7 दिन तक सुरक्षित रहेगा, फिर अपने-आप मिट जाएगा। कृपया संवेदनशील जानकारी न लिखें।
          </p>
          <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
            {suggestions.map(suggestion => (
              <button
                key={suggestion}
                type="button"
                onClick={() => void submitQuestion(suggestion)}
                disabled={submitting}
                className="shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-50"
              >
                {suggestion}
              </button>
            ))}
          </div>
          <form onSubmit={handleSubmit} className="flex items-end gap-2">
            <textarea
              rows={1}
              value={question}
              onChange={event => setQuestion(event.target.value)}
              disabled={submitting}
              onKeyDown={event => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  void submitQuestion(question);
                }
              }}
              aria-label="अपना प्रश्न लिखें"
              placeholder="अपना प्रश्न यहाँ लिखें…"
              className="max-h-28 min-h-11 flex-1 resize-y rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            />
            <button type="submit" disabled={!question.trim() || submitting} aria-label="प्रश्न भेजें" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50">
              {submitting ? <span className="text-xs">…</span> : <Send className="h-4 w-4" />}
            </button>
          </form>
          {transcriptError && (
            <p role="alert" className="mt-2 flex items-center justify-center gap-2 text-center text-xs text-red-600">
              {transcriptError}
              <button type="button" onClick={() => void retryTranscript()} disabled={submitting} className="font-bold underline disabled:opacity-50">पुनः सहेजें</button>
            </p>
          )}
          <p className="mt-2 text-center text-[10px] text-slate-400">उत्तर उपलब्ध न हो तो Help Desk संदेश भेजें।</p>
        </div>
      </section>
    </div>
  );
}
