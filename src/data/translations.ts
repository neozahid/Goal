import type { Language } from '../types/portal';

export const TRANSLATIONS: Record<
  Language,
  {
    heroEyebrow: string;
    heroHeadline: string;
    heroSub: string;
    heroCtaPrimary: string;
    heroCtaSecondary: string;
    stats: Array<{ value: string; label: string }>;
    scholarshipTitle: string;
    scholarshipSub: string;
    scholarshipCta: string;
    resultsHeading: string;
    resultsSub: string;
    coursesHeading: string;
    coursesSub: string;
    toppersHeading: string;
    toppersSub: string;
    facultyHeading: string;
    facultySub: string;
    contactHeading: string;
    contactSub: string;
  }
> = {
  en: {
    heroEyebrow: 'Academic Tuition Centre · Panki, Palamu, Jharkhand',
    heroHeadline: 'Focused Academic Tuition for Classes 6th–12th in Panki, Palamu.',
    heroSub:
      'Daily offline tuition classes, chapter-wise homework guidance, weekly class tests, bilingual NCERT notes, and monthly parent progress reports for JAC & CBSE Board students.',
    heroCtaPrimary: 'Book Free Demo Class',
    heroCtaSecondary: 'Check Test Result',
    stats: [
      { value: '98.4%', label: 'JAC Board Highest Score' },
      { value: '450+', label: 'Tuition Batch Students' },
      { value: '52', label: 'Weekly Class Tests / Year' },
      { value: '12+ Yrs', label: 'Academic Tuition Mentoring' },
    ],
    scholarshipTitle: 'GCC Pratibha Khoj Test — Scholarship on Monthly Tuition Fee',
    scholarshipSub:
      'Open for Classes 6th to 12th (JAC & CBSE) · Offline Test at Goal Coaching Centre, Panki',
    scholarshipCta: 'Register Free',
    resultsHeading: 'Live Tuition Test Result & Batch Merit List',
    resultsSub:
      'Enter any Roll Number (e.g. GCC-2026-101 to GCC-2026-112) to view subject-wise tuition test marks, batch rank, and print progress reports.',
    coursesHeading: 'Academic Tuition Batches',
    coursesSub:
      'Morning and evening offline tuition batches for Classes 6th–12th (JAC & CBSE Board).',
    toppersHeading: 'GCC Toppers & Board Achievers',
    toppersSub: 'Consistent school & board exam toppers trained at Goal Coaching Centre, Panki.',
    facultyHeading: 'Our Tuition Teachers',
    facultySub:
      'Dedicated local teachers giving personal attention, doubt clearing, and regular homework checks.',
    contactHeading: 'Tuition Admission & Batch Enquiry',
    contactSub:
      'Visit Goal Coaching Centre near Satyari Chowk, Panki, Palamu, or submit an admission form online.',
  },
  hi: {
    heroEyebrow: 'शैक्षणिक ट्यूशन केंद्र · पांकी, पलामू, झारखंड',
    heroHeadline: 'पांकी, पलामू में कक्षा 6वीं से 12वीं तक की बेहतरीन एकेडमिक ट्यूशन।',
    heroSub:
      'JAC और CBSE बोर्ड के विद्यार्थियों के लिए नियमित ऑफलाइन ट्यूशन, रोज़ाना होमवर्क मार्गदर्शन, साप्ताहिक क्लास टेस्ट, द्विभाषी NCERT नोट्स और मासिक अभिभावक प्रगति रिपोर्ट।',
    heroCtaPrimary: 'निःशुल्क डेमो क्लास बुक करें',
    heroCtaSecondary: 'टेस्ट परिणाम देखें',
    stats: [
      { value: '98.4%', label: 'JAC बोर्ड सर्वोच्च अंक' },
      { value: '450+', label: 'ट्यूशन विद्यार्थी' },
      { value: '52', label: 'साप्ताहिक क्लास टेस्ट' },
      { value: '12+ वर्ष', label: 'शिक्षण अनुभव' },
    ],
    scholarshipTitle: 'GCC प्रतिभा खोज परीक्षा — मासिक ट्यूशन फीस में छात्रवृत्ति',
    scholarshipSub: 'कक्षा 6वीं से 12वीं (JAC & CBSE) के लिए पांकी केंद्र पर ऑफलाइन परीक्षा',
    scholarshipCta: 'निःशुल्क पंजीकरण करें',
    resultsHeading: 'लाइव ट्यूशन टेस्ट परिणाम एवं बैच मेरिट लिस्ट',
    resultsSub:
      'विषयवार टेस्ट अंक, बैच रैंक देखने और प्रगति रिपोर्ट प्रिंट करने के लिए रोल नंबर (जैसे GCC-2026-101) दर्ज करें।',
    coursesHeading: 'एकेडमिक ट्यूशन बैच',
    coursesSub: 'कक्षा 6वीं से 12वीं (JAC/CBSE बोर्ड) के लिए सुबह व शाम के ऑफलाइन ट्यूशन बैच।',
    toppersHeading: 'GCC गौरव स्तंभ (बोर्ड टॉपर्स)',
    toppersSub: 'गोल कोचिंग सेंटर, पांकी से स्कूल व बोर्ड परीक्षा में उत्कृष्ट प्रदर्शन करने वाले छात्र।',
    facultyHeading: 'हमारे ट्यूशन शिक्षक',
    facultySub: 'व्यक्तिगत ध्यान, डाउट क्लियरिंग और नियमित होमवर्क जांच करने वाले अनुभवी शिक्षक।',
    contactHeading: 'ट्यूशन प्रवेश एवं बैच पूछताछ',
    contactSub: 'सत्यारी चौक, पांकी, पलामू स्थित केंद्र पर मिलें या ऑनलाइन प्रवेश फॉर्म भरें।',
  },
};
