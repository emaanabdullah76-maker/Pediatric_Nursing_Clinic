import { AgeGroupKey, AssessmentData } from '../types/assessment';

export const CC_QUICK_CHIPS = [
  'Difficulty of breathing',
  'Cough',
  'Fever',
  'Vomiting',
  'Diarrhea',
  'Convulsion',
  'Swelling',
  'Jaundice',
  'Loss of appetite',
  'Abdominal pain',
];

export const SYSTEM_SYMPTOM_GROUPS = [
  {
    id: 'general',
    title: 'General',
    titleKu: 'گشتی',
    defaultOpen: true,
    symptoms: ['Low-grade fever', 'Poor feeding', 'Fatigue', 'Weight loss'],
  },
  {
    id: 'git',
    title: 'GIT',
    titleKu: 'کۆئەندامی هەرس',
    defaultOpen: false,
    symptoms: ['Vomiting', 'Diarrhea', 'Abdominal pain', 'GIT normal'],
  },
  {
    id: 'cardio',
    title: 'Cardio-Pulmonary',
    titleKu: 'دڵ و سییەکان',
    defaultOpen: true,
    symptoms: ['Oral cyanosis', 'Wheezing', 'Chest retractions', 'Tachypnea'],
  },
  {
    id: 'cns',
    title: 'CNS',
    titleKu: 'کۆئەندامی دەمار',
    defaultOpen: false,
    symptoms: ['Irritability', 'Lethargy', 'Convulsion', 'CNS normal'],
  },
  {
    id: 'gu',
    title: 'Genito-Urinary',
    titleKu: 'میزەڕۆ و زاوزێ',
    defaultOpen: false,
    symptoms: ['GU system normal', 'Dysuria', 'Decreased urine output'],
  },
  {
    id: 'msk',
    title: 'Musculo-Skeletal',
    titleKu: 'ماسولکە و ئێسک',
    defaultOpen: false,
    symptoms: ['Joint swelling', 'Limb pain', 'MSK system normal'],
  },
  {
    id: 'skin',
    title: 'Skin',
    titleKu: 'پێست',
    defaultOpen: false,
    symptoms: ['Pallor', 'Rash', 'Jaundice'],
  },
];

export const MATERNAL_DISEASES = [
  'Diabetes',
  'Hypertension',
  'Anemia',
  'TORCH infection',
  'Joint swelling',
  'None',
];

export const CHRONIC_DISEASES = [
  'Asthma',
  'Type 1 Diabetes',
  'CHD',
  'ADHD',
  'Autism',
  'CP/Epilepsy',
  'None',
];

export const FORMULA_TYPES = ['LF', 'Soy', 'AR', 'Prima milk', 'Other'];
export const PREP_METHODS = ['Boiling', 'Washing', 'Brushing'];

export const POST_VACCINE_COMPLICATIONS = [
  'Fever',
  'Pain',
  'Convulsion',
  'Rash',
  'Excessive crying',
  'None',
];

export interface VaccineGroup {
  ageLabel: string;
  ageLabelKu: string;
  muted?: boolean;
  vaccines: { id: string; label: string }[];
}

export const VACCINE_SCHEDULE_GROUPS: VaccineGroup[] = [
  {
    ageLabel: 'Birth (First 24h)',
    ageLabelKu: 'کاتی لەدایکبوون (٢٤ کاتژمێری یەکەم)',
    vaccines: [
      { id: 'bcg', label: 'BCG' },
      { id: 'hbv-1', label: 'HBV (Dose 1)' },
      { id: 'opv-0', label: 'OPV (Zero dose)' },
    ],
  },
  {
    ageLabel: '2 Months',
    ageLabelKu: '٢ مانگ',
    vaccines: [
      { id: 'opv-1', label: 'OPV (Dose 1)' },
      { id: 'rota-1', label: 'ROTA (Dose 1)' },
      { id: 'penta-1', label: 'Pentavalent (DPT, Hib, HBV - Dose 1)' },
    ],
  },
  {
    ageLabel: '4 Months',
    ageLabelKu: '٤ مانگ',
    vaccines: [
      { id: 'opv-2', label: 'OPV (Dose 2)' },
      { id: 'rota-2', label: 'ROTA (Dose 2)' },
      { id: 'tetra-1', label: 'Tetravalent (DPT, Hib - Dose 1)' },
    ],
  },
  {
    ageLabel: '6 Months',
    ageLabelKu: '٦ مانگ',
    vaccines: [
      { id: 'opv-3', label: 'OPV (Dose 3)' },
      { id: 'rota-3', label: 'ROTA (Dose 3)' },
      { id: 'penta-2', label: 'Pentavalent (DPT, Hib, HBV - Dose 2)' },
    ],
  },
  {
    ageLabel: 'End of 9 Months',
    ageLabelKu: 'کۆتایی ٩ مانگ',
    vaccines: [
      { id: 'measles', label: 'Measles (Single) + Vit. A (100,000 IU)' },
    ],
  },
  {
    ageLabel: '15 Months',
    ageLabelKu: '١٥ مانگ',
    vaccines: [{ id: 'mmr-1', label: 'MMR (Dose 1)' }],
  },
  {
    ageLabel: '18 Months',
    ageLabelKu: '١٨ مانگ',
    vaccines: [
      { id: 'opv-b1', label: 'OPV (Booster 1)' },
      { id: 'tetra-2', label: 'Tetravalent (Dose 2 / Booster 1) + Vit. A (200,000 IU)' },
    ],
  },
  {
    ageLabel: '4–6 Years (Upcoming)',
    ageLabelKu: '٤–٦ ساڵ (داهاتوو)',
    muted: true,
    vaccines: [
      { id: 'opv-b2', label: 'OPV (Booster 2)' },
      { id: 'dpt-b2', label: 'DPT (Booster 2)' },
      { id: 'mmr-2', label: 'MMR (Dose 2)' },
    ],
  },
];

export const VACCINE_REFERENCE_ROWS = [
  { vaccine: 'BCG', type: 'Live attenuated', route: 'ID (Left deltoid)' },
  { vaccine: 'HBV', type: 'Recombinant', route: 'IM (Anterolateral thigh)' },
  { vaccine: 'OPV', type: 'Live attenuated', route: 'Oral (2 drops)' },
  { vaccine: 'RV', type: 'Live attenuated', route: 'Oral' },
  { vaccine: 'Measles', type: 'Live attenuated', route: 'SC' },
  { vaccine: 'MMR', type: 'Live attenuated', route: 'SC' },
  { vaccine: 'DTP', type: 'Toxoid / Inactivated', route: 'IM' },
  { vaccine: 'DTP-Hib', type: 'Tetravalent', route: 'IM' },
  { vaccine: 'DTP-HepB-Hib', type: 'Pentavalent', route: 'IM' },
];

export const AGE_FILTER_TABS: { key: AgeGroupKey; label: string }[] = [
  { key: '0-2m', label: '0–2m' },
  { key: '3m', label: '3m' },
  { key: '4m', label: '4m' },
  { key: '5m', label: '5m' },
  { key: '6-8m', label: '6–8m' },
  { key: '9-11m', label: '9–11m' },
  { key: '1-2y', label: '1–2y' },
  { key: '2-3y', label: '2–3y' },
  { key: '4-5y', label: '4–5y' },
  { key: '6-7y', label: '6–7y' },
];

export const MILESTONE_DATA: Record<
  AgeGroupKey,
  { gross: string[]; fine: string[] }
> = {
  '0-2m': {
    gross: ['Lifts head briefly prone', 'Moves arms & legs symmetrically'],
    fine: ['Hands mostly fisted', 'Follows object to midline'],
  },
  '3m': {
    gross: ['Holds head steady at 45°', 'Props on forearms prone'],
    fine: ['Opens hands', 'Grasps rattle briefly'],
  },
  '4m': {
    gross: ['Good head control', 'Rolls front to back'],
    fine: ['Brings hands to mouth', 'Reaches for dangling toy'],
  },
  '5m': {
    gross: ['Sits with support', 'Rolls both ways'],
    fine: ['Transfers object hand-to-hand', 'Palmar grasp'],
  },
  '6-8m': {
    gross: ['Sits without support', 'Begins crawling'],
    fine: ['Raking grasp', 'Bangs toys together'],
  },
  '9-11m': {
    gross: ['Pulls to stand', 'Cruises along furniture'],
    fine: ['Pincer grasp', 'Points with index finger'],
  },
  '1-2y': {
    gross: ['Walks independently', 'Climbs stairs with hand held'],
    fine: ['Builds 3-block tower', 'Scribbles spontaneously'],
  },
  '2-3y': {
    gross: ['Runs steadily', 'Jumps with both feet'],
    fine: ['Copies vertical line', 'Turns book pages one by one'],
  },
  '4-5y': {
    gross: [
      'Hops on one foot',
      'Catches bounced ball',
      'Walks stairs alternating feet',
    ],
    fine: [
      'Copies circle & cross',
      'Uses scissors safely',
      'Dresses with minimal help',
    ],
  },
  '6-7y': {
    gross: ['Rides bicycle', 'Skips smoothly'],
    fine: ['Ties shoelaces', 'Writes letters & numbers clearly'],
  },
};

export const INHERITED_DISEASES = [
  'Sickle cell',
  'Thalassemia',
  'Hemophilia',
  'G6PD',
  'CHD',
  'Cystic fibrosis',
  'Mental retardation',
  'Blindness',
  'Visual impairment',
  'Cleft lip/palate',
  'None',
];

export const SPECIAL_HABITS = [
  'Alcohol abuse',
  'Smoking',
  'Drug abuse',
  'None',
];

export function createSampleAssessment(): AssessmentData {
  return {
    id: 'case-lanya-2026',
    updatedAt: new Date().toISOString(),
    clinicalDate: '2026-12-08',
    clinicalTime: '09:30',
    students: [
      'Sara Karwan Mohammed',
      'Zanyar Omer Rasul',
      'Avin Dlshad Ahmed',
      '',
    ],
    patientName: 'Lanya Rebwar Aziz',
    patientAge: '4',
    patientAgeMonths: '0',
    patientDob: '2022-05-14',
    sex: 'Female',
    bloodGroup: 'O+',
    residence: 'Ranya, Raparin District',
    infoSource: 'Mother',
    infoReliability: 'Reliable',
    admissionDate: '2026-12-07',
    admissionTime: '14:15',
    fatherName: 'Rebwar Aziz',
    fatherAge: '34',
    fatherEdu: "Bachelor's",
    motherName: 'Chnar Hama',
    motherAge: '30',
    motherEdu: 'Diploma',
    personalHistoryParagraph: '',
    personalExtraNotes: [],

    ccChips: ['Difficulty of breathing', 'Cough'],
    ccText: 'Severe coughing and difficulty of breathing for 2 weeks before admission',
    hopiOnsetType: 'Gradual',
    hopiOnsetWhen: '2 weeks ago',
    hopiDuration: '14 days',
    hopiSeverity: 'Severe',
    hopiCourse: 'Continuous',
    hopiAggravating: 'Cold air, lying flat',
    hopiRelieving: 'Upright position, O2',
    hopiInvestigations: '',
    hopiFindings: ['Oral cyanosis', 'GU system normal'],
    hopiNarrative: '',
    medications: [
      {
        id: 'med-1',
        name: 'Ceftriaxone',
        dose: '500 mg',
        frequency: 'BID (q12h)',
        route: 'IV',
        customRoute: '',
      },
      {
        id: 'med-2',
        name: 'Salbutamol',
        dose: '2.5 mg',
        frequency: 'q6h PRN',
        route: 'Nebulizer',
        customRoute: '',
      },
    ],

    gravida: '3',
    para: '3',
    maternalDiseases: ['Anemia'],
    prenatalExposures: {
      drugs: 'Yes',
      radiation: 'No',
      smoking: 'No',
      bleeding: 'No',
      infertility: 'No',
      abortion: 'No',
      hospitalization: 'No',
      vaccineTT: 'Yes',
    },
    prenatalExposureDetails: { drugs: 'Prescribed oral iron & folic acid' },
    prenatalNotes:
      '• Mother took oral iron and folic acid for mild anemia; completed 2 TT vaccine doses.',
    deliveryPlace: 'Hospital',
    deliveryType: 'C-Section',
    csMode: 'Elective',
    csIndication: 'Previous C-Section',
    laborDuration: 'Normal',
    instrumentsUsed: 'None',
    gestationalAgeCategory: 'Term',
    gestationalWeeks: '39',
    birthWeight: '3.2',
    birthHeight: '50',
    laborComplications:
      'None reported; smooth delivery without maternal hemorrhage or fetal distress.',
    postnatal: {
      immediateCrying: 'Yes',
      nicuAdmission: 'No',
      urine24h: 'Yes',
      meconium48h: 'Yes',
      normalMovement: 'Yes',
      neonatalJaundice: 'Yes',
      bilirubinTsb: '8.4 mg/dL (physiological)',
      cyanosis: 'No',
      bleeding: 'No',
    },
    postnatalDetails: {},
    dischargeTime: '48h',
    dischargeMoreText: '',
    birthHistorySummary: '',

    pmhSimilarConditions: 'Yes',
    pmhSimilarNote: 'Mild wheezing episode 6 months ago treated as outpatient',
    pmhPrevAdmissions: 'No',
    pmhPrevAdmissionsNote: '',
    chronicDiseases: ['None'],
    operations: [{ id: 'op-1', procedure: '', indication: '', outcome: '' }],
    circumcisionAge: '6 months (ear piercing)',
    circumcisionComplications: 'No complications',
    hospitalizationDueSurgery: 'No',
    feedingType: 'Mixed',
    breastSchedule: 'On demand',
    breastBothBreasts: 'Yes',
    breastProblemsNote: 'No nipple or latching problems',
    bottleFormulaType: 'Prima milk',
    bottlePrep: ['Boiling', 'Washing'],
    bottlesPerDay: '3',
    feedingsPerDay: '6',
    bottlePostProblems: 'No diarrhea; cooled in clean water bath',
    solidAgeStarted: '6 months',
    solidFoodType: 'Rice cereal, mashed fruit',
    solidProblems: 'Tolerated well without allergy',
    weaningNote: '18 months (gradual transition to family diet)',
    feedingExtraNotes: [],

    iraqiScheduleAdherence: 'Yes',
    lastVaccineTime: '18 months (OPV & Tetravalent booster)',
    postVaccineComplications: ['Fever'],
    postVaccineNote:
      'Mild low-grade fever for 24h after 6-month Pentavalent dose',
    checkedVaccines: [
      'bcg',
      'hbv-1',
      'opv-0',
      'opv-1',
      'rota-1',
      'penta-1',
      'opv-2',
      'rota-2',
      'tetra-1',
      'opv-3',
      'rota-3',
      'penta-2',
      'measles',
      'mmr-1',
      'opv-b1',
      'tetra-2',
    ],
    immunizationExtraNotes: [],

    devDomains: {
      social: {
        status: 'Normal',
        note: 'Interactive, makes good eye contact, plays cooperatively',
      },
      speech: {
        status: 'Normal',
        note: 'Speaks in full sentences clearly in Kurdish',
      },
      vision: {
        status: 'Normal',
        note: 'Tracks objects well, no strabismus observed',
      },
      hearing: {
        status: 'Normal',
        note: 'Responds promptly to whispered voice and name',
      },
    },
    activeMilestoneAge: '4-5y',
    milestoneStates: {},
    developmentalNotes:
      '• Age-appropriate gross and fine motor milestones achieved for 4–5 years.',

    familyHealth:
      'Both parents and 2 older siblings (ages 10 and 7) are alive and healthy.',
    familyHistoryIllness: 'No',
    familyHistoryIllnessNote: '',
    babyOrder: '3rd of 3',
    siblingAgeDiff: '7 yrs (before)',
    consanguinity: 'No',
    rhAboIncompatibility: 'No',
    inheritedDiseases: ['None'],
    familyExtraNotes: [],
    residenceType: 'Urban',
    waterSource: 'Municipal tap',
    familyIncome: 'Medium',
    ventilation: 'Good',
    domesticAnimals: 'No',
    domesticAnimalsNote: '',
    smokingInHome: 'Yes',
    smokingInHomeNote: 'Father (smokes outdoors)',
    specialHabits: ['None'],
    socialExtraNotes: [],
    patientHistoryParagraph: '',
    aiPatientHistory: '',
  };
}

export function createBlankAssessment(): AssessmentData {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10);
  const timeStr = now.toTimeString().slice(0, 5);
  return {
    id: `case-${Date.now()}`,
    updatedAt: now.toISOString(),
    clinicalDate: dateStr,
    clinicalTime: timeStr,
    students: [''],
    patientName: '',
    patientAge: '',
    patientAgeMonths: '',
    patientDob: '',
    sex: 'Female',
    bloodGroup: 'O+',
    residence: '',
    infoSource: 'Mother',
    infoReliability: 'Reliable',
    admissionDate: dateStr,
    admissionTime: timeStr,
    fatherName: '',
    fatherAge: '',
    fatherEdu: '',
    motherName: '',
    motherAge: '',
    motherEdu: '',
    personalHistoryParagraph: '',
    personalExtraNotes: [],

    ccChips: [],
    ccText: '',
    hopiOnsetType: 'Gradual',
    hopiOnsetWhen: '',
    hopiDuration: '',
    hopiSeverity: 'Moderate',
    hopiCourse: 'Continuous',
    hopiAggravating: '',
    hopiRelieving: '',
    hopiInvestigations: '',
    hopiFindings: [],
    customSystemSymptoms: {},
    hopiNarrative: '',
    medications: [
      {
        id: `med-${Date.now()}`,
        name: '',
        dose: '',
        frequency: '',
        route: 'IV',
        customRoute: '',
      },
    ],

    gravida: '',
    para: '',
    maternalDiseases: ['None'],
    prenatalExposures: {
      drugs: 'No',
      radiation: 'No',
      smoking: 'No',
      bleeding: 'No',
      infertility: 'No',
      abortion: 'No',
      hospitalization: 'No',
      vaccineTT: 'Yes',
    },
    prenatalExposureDetails: {},
    prenatalNotes: '',
    deliveryPlace: 'Hospital',
    deliveryType: 'Vaginal',
    csMode: 'Elective',
    csIndication: '',
    laborDuration: 'Normal',
    instrumentsUsed: 'None',
    gestationalAgeCategory: 'Term',
    gestationalWeeks: '',
    birthWeight: '',
    birthHeight: '',
    laborComplications: '',
    postnatal: {
      immediateCrying: 'Yes',
      nicuAdmission: 'No',
      urine24h: 'Yes',
      meconium48h: 'Yes',
      normalMovement: 'Yes',
      neonatalJaundice: 'No',
      bilirubinTsb: '',
      cyanosis: 'No',
      bleeding: 'No',
    },
    postnatalDetails: {},
    dischargeTime: '24h',
    dischargeMoreText: '',
    birthHistorySummary: '',

    pmhSimilarConditions: 'No',
    pmhSimilarNote: '',
    pmhPrevAdmissions: 'No',
    pmhPrevAdmissionsNote: '',
    chronicDiseases: ['None'],
    operations: [{ id: `op-${Date.now()}`, procedure: '', indication: '', outcome: '' }],
    circumcisionAge: '',
    circumcisionComplications: '',
    hospitalizationDueSurgery: 'No',
    feedingType: 'Breast',
    breastSchedule: 'On demand',
    breastBothBreasts: 'Yes',
    breastProblemsNote: '',
    bottleFormulaType: 'Prima milk',
    bottlePrep: [],
    bottlesPerDay: '',
    feedingsPerDay: '',
    bottlePostProblems: '',
    solidAgeStarted: '',
    solidFoodType: '',
    solidProblems: '',
    weaningNote: '',
    feedingExtraNotes: [],

    iraqiScheduleAdherence: 'Yes',
    lastVaccineTime: '',
    postVaccineComplications: ['None'],
    postVaccineNote: '',
    checkedVaccines: [],
    immunizationExtraNotes: [],

    devDomains: {
      social: { status: 'Normal', note: '' },
      speech: { status: 'Normal', note: '' },
      vision: { status: 'Normal', note: '' },
      hearing: { status: 'Normal', note: '' },
    },
    activeMilestoneAge: '4-5y',
    milestoneStates: {},
    developmentalNotes: '',

    familyHealth: '',
    familyHistoryIllness: 'No',
    familyHistoryIllnessNote: '',
    babyOrder: '',
    siblingAgeDiff: '',
    consanguinity: 'No',
    rhAboIncompatibility: 'No',
    inheritedDiseases: ['None'],
    familyExtraNotes: [],
    residenceType: 'Urban',
    waterSource: '',
    familyIncome: 'Medium',
    ventilation: 'Good',
    domesticAnimals: 'No',
    domesticAnimalsNote: '',
    smokingInHome: 'No',
    smokingInHomeNote: '',
    specialHabits: ['None'],
    socialExtraNotes: [],
    patientHistoryParagraph: '',
    aiPatientHistory: '',
  };
}
