import { Language } from '../types/assessment';

export interface StepMeta {
  step: number;
  percent: number;
  enTitle: string;
  kuTitle: string;
  enShort: string;
  kuShort: string;
  icon: string;
}

export const STEP_META: StepMeta[] = [
  {
    step: 1,
    percent: 14,
    enTitle: 'Step 1 of 7 • Group & Personal History',
    kuTitle: 'هەنگاوی ١ لە ٧ • زانیاری گروپ و مێژووی کەسی',
    enShort: 'Group & Personal History',
    kuShort: 'گروپ و مێژووی کەسی',
    icon: 'pediatrics',
  },
  {
    step: 2,
    percent: 28,
    enTitle: 'Step 2 of 7 • CC, HOPI & Medications',
    kuTitle: 'هەنگاوی ٢ لە ٧ • سکاڵا، مێژووی نەخۆشی و دەرمان',
    enShort: 'CC, HOPI & Medications',
    kuShort: 'سکاڵا و نەخۆشی ئێستا',
    icon: 'clinical_notes',
  },
  {
    step: 3,
    percent: 42,
    enTitle: 'Step 3 of 7 • Prenatal, Natal & Post-natal',
    kuTitle: 'هەنگاوی ٣ لە ٧ • پێش، کاتی و دوای لەدایکبوون',
    enShort: 'Prenatal, Natal & Post-natal',
    kuShort: 'مێژووی لەدایکبوون',
    icon: 'pregnant_woman',
  },
  {
    step: 4,
    percent: 57,
    enTitle: 'Step 4 of 7 • PMH, PSH & Feeding',
    kuTitle: 'هەنگاوی ٤ لە ٧ • مێژووی پزیشکی، نەشتەرگەری و خۆراک',
    enShort: 'PMH, PSH & Feeding',
    kuShort: 'مێژووی نەخۆشی و خۆراک',
    icon: 'medical_information',
  },
  {
    step: 5,
    percent: 71,
    enTitle: 'Step 5 of 7 • Immunization History',
    kuTitle: 'هەنگاوی ٥ لە ٧ • مێژووی کوتان',
    enShort: 'Immunization History',
    kuShort: 'مێژووی کوتان',
    icon: 'vaccines',
  },
  {
    step: 6,
    percent: 85,
    enTitle: 'Step 6 of 7 • Developmental History',
    kuTitle: 'هەنگاوی ٦ لە ٧ • مێژووی گەشەکردن',
    enShort: 'Developmental History',
    kuShort: 'مێژووی گەشەکردن',
    icon: 'directions_run',
  },
  {
    step: 7,
    percent: 100,
    enTitle: 'Step 7 of 7 • Family & Social History',
    kuTitle: 'هەنگاوی ٧ لە ٧ • مێژووی خێزان و کۆمەڵایەتی',
    enShort: 'Family & Social History',
    kuShort: 'خێزان و کۆمەڵایەتی',
    icon: 'family_restroom',
  },
];

export const UI_TEXT: Record<
  Language,
  {
    clinicTitle: string;
    universitySubtitle: string;
    newPatient: string;
    back: string;
    saveNext: string;
    saveComplete: string;
    required: string;
    addExtraNote: string;
    addBullet: string;
    viewSummary: string;
    savedCases: string;
    studentNameError: string;
    // Step 1
    cardGroupTitle: string;
    dateLabel: string;
    timeLabel: string;
    studentGroupLabel: string;
    addStudent: string;
    cardPersonalTitle: string;
    cardPersonalSub: string;
    item1Label: string;
    item2Label: string;
    item3Label: string;
    item4Label: string;
    item5Label: string;
    item6Label: string;
    reliabilityLabel: string;
    item7DateLabel: string;
    item7TimeLabel: string;
    item8Label: string;
    fatherLabel: string;
    motherLabel: string;
    personalParagraphTitle: string;
    personalParagraphSub: string;
    // Step 2
    cardCcTitle: string;
    cardCcSub: string;
    quickTapLabel: string;
    ccTextareaLabel: string;
    cardHopiTitle: string;
    cardHopiSub: string;
    cardMedsTitle: string;
    cardMedsSub: string;
    addMed: string;
    // Step 3
    cardPrenatalTitle: string;
    cardPrenatalSub: string;
    cardNatalTitle: string;
    cardNatalSub: string;
    cardPostnatalTitle: string;
    cardPostnatalSub: string;
    // Step 4
    cardPmhTitle: string;
    cardPmhSub: string;
    cardFeedingTitle: string;
    cardFeedingSub: string;
    // Step 5
    cardImmStatusTitle: string;
    cardImmStatusSub: string;
    cardScheduleTitle: string;
    cardScheduleSub: string;
    // Step 6
    cardDomainsTitle: string;
    cardDomainsSub: string;
    cardMotorTitle: string;
    cardMotorSub: string;
    // Step 7
    cardFamilyTitle: string;
    cardFamilySub: string;
    cardSocialTitle: string;
    cardSocialSub: string;
    cardPatientHistoryTitle: string;
    cardPatientHistorySub: string;
  }
> = {
  en: {
    clinicTitle: 'Pediatric Nursing Clinic',
    universitySubtitle: 'University of Raparin • College of Nursing',
    newPatient: 'New Patient',
    back: '← Back',
    saveNext: 'Save & Next →',
    saveComplete: 'Save & Complete Assessment ✓',
    required: 'Required',
    addExtraNote: 'Add Extra Note / Bullet',
    addBullet: 'Add Bullet / Note',
    viewSummary: 'Clinical Summary & PDF',
    savedCases: 'Saved Cases',
    studentNameError: 'Invalid student name. Please enter your full registered name.',
    cardGroupTitle: 'Clinical Group Info',
    dateLabel: 'Date',
    timeLabel: 'Time',
    studentGroupLabel: 'Student Group Names',
    addStudent: 'Add Student',
    cardPersonalTitle: 'Personal History',
    cardPersonalSub: '8 core pediatric intake items',
    item1Label: '1. Patient Name',
    item2Label: '2. Age / DOB',
    item3Label: '3. Sex',
    item4Label: '4. Blood Group',
    item5Label: '5. Home & Residence',
    item6Label: '6. Source of Information',
    reliabilityLabel: 'Information Reliability',
    item7DateLabel: '7. Admission Date',
    item7TimeLabel: 'Admission Time',
    item8Label: "8. Parents' Information",
    fatherLabel: 'Father',
    motherLabel: 'Mother',
    personalParagraphTitle: 'Personal History Paragraph',
    personalParagraphSub: 'Write the personal history summary in one paragraph',
    cardCcTitle: 'Chief Complaint (CC) & Duration',
    cardCcSub: "Use patient's own words (avoid medical terms)",
    quickTapLabel: 'Quick Tap Glossary (Optional)',
    ccTextareaLabel: 'Chief Complaint & Duration',
    cardHopiTitle: 'History of Presenting Illness (HOPI)',
    cardHopiSub: 'Guided symptom timeline & system review',
    cardMedsTitle: 'Medications',
    cardMedsSub: 'From hospital medication sheet',
    addMed: 'Add Medication',
    cardPrenatalTitle: 'Pre-natal (Ante-natal)',
    cardPrenatalSub: 'Maternal pregnancy & obstetric history',
    cardNatalTitle: 'Natal',
    cardNatalSub: 'Delivery details & birth measurements',
    cardPostnatalTitle: 'Post-natal (First 28 Days)',
    cardPostnatalSub: 'Immediate neonatal adaptation & discharge',
    cardPmhTitle: 'Past Medical & Surgical History',
    cardPmhSub: 'PMH & PSH clinical background',
    cardFeedingTitle: 'Feeding History',
    cardFeedingSub: 'Infant feeding, formula, solids & weaning',
    cardImmStatusTitle: 'General Immunization Status',
    cardImmStatusSub: 'Schedule adherence & post-vaccine reactions',
    cardScheduleTitle: 'Vaccine Schedule Checklist',
    cardScheduleSub: 'Iraqi / Kurdistan National Schedule',
    cardDomainsTitle: 'Social, Speech, Vision & Hearing',
    cardDomainsSub: 'Core sensory & communication domains',
    cardMotorTitle: 'Age-Based Motor Milestones',
    cardMotorSub: "Select child's age group to assess Gross & Fine Motor",
    cardFamilyTitle: 'Family History',
    cardFamilySub: 'Hereditary, chronic & sibling health context',
    cardSocialTitle: 'Social History',
    cardSocialSub: 'Home environment, income & exposures',
    cardPatientHistoryTitle: 'PATIENT HISTORY',
    cardPatientHistorySub: 'Optional: type below or leave blank to write by pen after printing (1 A4 page)',
  },
  ku: {
    clinicTitle: 'کلینیکی پەرستاری منداڵان',
    universitySubtitle: 'زانکۆی ڕاپەڕین • کۆلێژی پەرستاری',
    newPatient: 'نەخۆشی نوێ',
    back: '← گەڕانەوە',
    saveNext: 'پاشەکەوتکردن و دواتر →',
    saveComplete: 'پاشەکەوتکردن و تەواوکردنی هەڵسەنگاندن ✓',
    required: 'پێویستە',
    addExtraNote: 'زیادکردنی تێبینی / خاڵ',
    addBullet: 'زیادکردنی خاڵ / تێبینی',
    viewSummary: 'پوختەی کلینیکی و PDF',
    savedCases: 'کەیسە پاشەکەوتکراوەکان',
    studentNameError: 'ناوی خوێندکار ناتەواوە. تکایە ناوت بە تەواوی تۆمار بکە.',
    cardGroupTitle: 'زانیاری گروپی کلینیکی',
    dateLabel: 'بەروار',
    timeLabel: 'کات',
    studentGroupLabel: 'ناوی خوێندکارانی گروپ',
    addStudent: 'زیادکردنی خوێندکار',
    cardPersonalTitle: 'مێژووی کەسی',
    cardPersonalSub: '٨ بڕگەی سەرەکی وەرگرتنی منداڵان',
    item1Label: '١. ناوی نەخۆش',
    item2Label: '٢. تەمەن / لەدایکبوون',
    item3Label: '٣. ڕەگەز',
    item4Label: '٤. گروپی خوێن',
    item5Label: '٥. شوێنی نیشتەجێبوون',
    item6Label: '٦. سەرچاوەی زانیاری',
    reliabilityLabel: 'متمانەپێکراوی زانیاری',
    item7DateLabel: '٧. بەرواری داخڵبوون',
    item7TimeLabel: 'کاتی داخڵبوون',
    item8Label: '٨. زانیاری دایک و باوک',
    fatherLabel: 'باوک',
    motherLabel: 'دایک',
    personalParagraphTitle: 'پوختەی مێژووی کەسی',
    personalParagraphSub: 'پوختەی مێژووی کەسی لە یەک پەرەگرافدا بنووسە',
    cardCcTitle: 'سکاڵای سەرەکی (CC) و ماوەکەی',
    cardCcSub: 'بە وشەی نەخۆش خۆی بینووسە (دوور لە زاراوەی پزیشکی)',
    quickTapLabel: 'هەڵبژاردنی خێرا (ئارەزوومەندانە)',
    ccTextareaLabel: 'سکاڵای سەرەکی و ماوەکەی',
    cardHopiTitle: 'مێژووی نەخۆشی ئێستا (HOPI)',
    cardHopiSub: 'ڕێچکەی نیشانەکان و پێداچوونەوەی کۆئەندامەکان',
    cardMedsTitle: 'دەرمانەکان',
    cardMedsSub: 'لە پەڕاوی دەرمانی نەخۆشخانەوە',
    addMed: 'زیادکردنی دەرمان',
    cardPrenatalTitle: 'پێش لەدایکبوون (دووگیانی)',
    cardPrenatalSub: 'مێژووی دووگیانی دایک و ئۆبسەتری',
    cardNatalTitle: 'کاتی لەدایکبوون',
    cardNatalSub: 'وردەکاری منداڵبوون و پێوانەکانی لەدایکبوون',
    cardPostnatalTitle: 'دوای لەدایکبوون (٢٨ ڕۆژی یەکەم)',
    cardPostnatalSub: 'بارودۆخی سەرەتایی منداڵ و دەرچوون لە نەخۆشخانە',
    cardPmhTitle: 'مێژووی پزیشکی و نەشتەرگەری ڕابردوو',
    cardPmhSub: 'باکگراوندی کلینیکی PMH و PSH',
    cardFeedingTitle: 'مێژووی خۆراکپێدان',
    cardFeedingSub: 'شیری دایک، شیرە قوتوو، خواردنی ڕەق و لەشیربڕینەوە',
    cardImmStatusTitle: 'باری گشتی کوتان',
    cardImmStatusSub: 'پابەندبوون بە خشتەی کوتان و کاردانەوەکان',
    cardScheduleTitle: 'خشتەی پشکنینی کوتان',
    cardScheduleSub: 'خشتەی نیشتیمانی عێراق / کوردستان',
    cardDomainsTitle: 'کۆمەڵایەتی، قسەکردن، بینین و بیستن',
    cardDomainsSub: 'بوارە سەرەکییەکانی هەست و پەیوەندی',
    cardMotorTitle: 'قۆناغەکانی جووڵە بەپێی تەمەن',
    cardMotorSub: 'تەمەنی منداڵەکە هەڵبژێرە بۆ هەڵسەنگاندنی جووڵەی گەورە و ورد',
    cardFamilyTitle: 'مێژووی خێزان',
    cardFamilySub: 'نەخۆشییە بۆماوەیی و درێژخایەنەکان و تەندروستی خوشک و برا',
    cardSocialTitle: 'مێژووی کۆمەڵایەتی',
    cardSocialSub: 'ژینگەی ماڵ، داهات و بەرکەوتنەکان',
    cardPatientHistoryTitle: 'مێژووی نەخۆش',
    cardPatientHistorySub: 'ئارەزوومەندانە: لێرەدا بینووسە یان بە بەتاڵی جێی بهێڵە بۆ نووسین بە قەڵەم دوای چاپکردن (١ لاپەڕەی A4)',
  },
};
