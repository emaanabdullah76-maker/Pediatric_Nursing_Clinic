import { GoogleGenAI } from '@google/genai';
import type { AssessmentData, Language } from '../src/types/assessment';

interface ApiRequest {
  method?: string;
  body?: unknown;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (payload: unknown) => void;
  setHeader?: (name: string, value: string) => void;
}

const TOTAL_VACCINES = 19;

const VARIATION_DIRECTIVES_EN = [
  'Open directly with the child’s name, age, sex, residence, and chief complaint, then walk chronologically through the present illness, birth/early life, medical/feeding/vaccine background, and family/home situation.',
  'Start with the admission context and chief complaint alongside the patient’s basic profile, then connect associated symptoms and current treatments before weaving in birth, developmental, and family context.',
  'Lead with who provided the history and the child’s main reason for hospital care, keeping transitions brief and conversational between current symptoms, past health, nutrition/vaccines, and household factors.',
  'Begin naturally with a brief patient introduction and presenting problem, group the symptom timeline and medications clearly in paragraph two, and bring together perinatal, medical, developmental, and home background in the closing paragraphs.',
  'Write in three to four smooth clinical paragraphs using understated hospital-chart transitions (such as "At home...", "Regarding early life...", "Prior to this admission...") while avoiding repetitive sentence starters.',
  'Adopt a concise ward-round case note style in natural student prose—start straight with the patient summary and primary complaint, then cover pertinent positives, birth/feeding/immunization details, and family context.',
];

const VARIATION_DIRECTIVES_KU = [
  'ڕاستەوخۆ بە ناوی منداڵەکە، تەمەن، ڕەگەز، شوێنی نیشتەجێبوون و سکاڵای سەرەکی دەست پێ بکە، پاشان بە شێوەیەکی سروشتی بچۆ سەر مێژووی نەخۆشی ئێستا، لەدایکبوون، خۆراک و کوتان، و باری خێزانی.',
  'بە سەرچاوەی زانیاری و هۆکاری سەردانی نەخۆشخانە دەست پێ بکە و پەیوەندی نێوان نیشانەکان و چارەسەرەکان ڕوون بکەرەوە، دواتر بە کورتی باسی مێژووی پێشوو و گەشەکردن و ماڵەوە بکە.',
  'بە سێ بۆ چوار پەرەگرافی ڕوون و سادەی کلینیکی بنووسە کە خوێندکارێکی پۆلی سێی پەرستاری لە نەخۆشخانەدا تۆماری دەکات، بە گۆڕینی دەستپێکی ڕستەکان و بەکارهێنانی وشەی سادەی کوردی.',
  'سەرەتا ناساندنی کورتی نەخۆش و کێشەی سەرەکی بنووسە، پاشان ماوەی نەخۆشییەکە و نیشانە هاوپێچەکان و دەرمانەکان پێکەوە ببەستەرەوە، و لە کۆتاییدا مێژووی لەدایکبوون و کوتان و خێزان تۆمار بکە.',
];

function cleanStr(val: unknown): string {
  return typeof val === 'string' ? val.trim() : '';
}

function cleanArr(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val.map((item) => cleanStr(item)).filter(Boolean);
}

function formatFactPayload(data: Partial<AssessmentData>): string {
  const sections: string[] = [];

  // 1. Personal History
  const personal: string[] = [];
  const students = cleanArr(data.students);
  if (cleanStr(data.clinicalDate)) personal.push(`Assessment date: ${cleanStr(data.clinicalDate)} ${cleanStr(data.clinicalTime)}`.trim());
  if (students.length) personal.push(`Nursing students: ${students.join(', ')}`);
  if (cleanStr(data.patientName)) personal.push(`Patient name: ${cleanStr(data.patientName)}`);
  if (cleanStr(data.patientAge)) personal.push(`Age: ${cleanStr(data.patientAge)} years`);
  if (cleanStr(data.patientDob)) personal.push(`Date of birth: ${cleanStr(data.patientDob)}`);
  if (cleanStr(data.sex)) personal.push(`Sex: ${cleanStr(data.sex)}`);
  if (cleanStr(data.bloodGroup)) personal.push(`Blood group: ${cleanStr(data.bloodGroup)}`);
  if (cleanStr(data.residence)) personal.push(`Residence: ${cleanStr(data.residence)}`);
  if (cleanStr(data.infoSource)) {
    personal.push(`Information source: ${cleanStr(data.infoSource)}${cleanStr(data.infoReliability) ? ` (${cleanStr(data.infoReliability)})` : ''}`);
  }
  if (cleanStr(data.admissionDate)) {
    personal.push(`Admission: ${cleanStr(data.admissionDate)} ${cleanStr(data.admissionTime)}`.trim());
  }
  if (cleanStr(data.fatherName) || cleanStr(data.fatherAge) || cleanStr(data.fatherEdu)) {
    personal.push(`Father: ${[cleanStr(data.fatherName), cleanStr(data.fatherAge) ? `${cleanStr(data.fatherAge)} yrs` : '', cleanStr(data.fatherEdu)].filter(Boolean).join(', ')}`);
  }
  if (cleanStr(data.motherName) || cleanStr(data.motherAge) || cleanStr(data.motherEdu)) {
    personal.push(`Mother: ${[cleanStr(data.motherName), cleanStr(data.motherAge) ? `${cleanStr(data.motherAge)} yrs` : '', cleanStr(data.motherEdu)].filter(Boolean).join(', ')}`);
  }
  if (cleanStr(data.personalHistoryParagraph)) personal.push(`Personal note: ${cleanStr(data.personalHistoryParagraph)}`);
  const pExtra = cleanArr(data.personalExtraNotes);
  if (pExtra.length) personal.push(`Extra personal notes: ${pExtra.join('; ')}`);
  if (personal.length) sections.push(`PERSONAL HISTORY:\n- ${personal.join('\n- ')}`);

  // 2. CC, HOPI & Medications
  const hopi: string[] = [];
  const ccChips = cleanArr(data.ccChips);
  if (ccChips.length) hopi.push(`Chief complaint tags: ${ccChips.join(', ')}`);
  if (cleanStr(data.ccText)) hopi.push(`Chief complaint description: ${cleanStr(data.ccText)}`);
  if (cleanStr(data.hopiOnsetType) || cleanStr(data.hopiOnsetWhen)) {
    hopi.push(`Onset: ${[cleanStr(data.hopiOnsetType), cleanStr(data.hopiOnsetWhen)].filter(Boolean).join(', ')}`);
  }
  if (cleanStr(data.hopiDuration)) hopi.push(`Duration: ${cleanStr(data.hopiDuration)}`);
  if (cleanStr(data.hopiSeverity) || cleanStr(data.hopiCourse)) {
    hopi.push(`Severity & course: ${[cleanStr(data.hopiSeverity), cleanStr(data.hopiCourse)].filter(Boolean).join(', ')}`);
  }
  if (cleanStr(data.hopiAggravating)) hopi.push(`Aggravating factors: ${cleanStr(data.hopiAggravating)}`);
  if (cleanStr(data.hopiRelieving)) hopi.push(`Relieving factors: ${cleanStr(data.hopiRelieving)}`);
  if (cleanStr(data.hopiInvestigations)) hopi.push(`Investigations: ${cleanStr(data.hopiInvestigations)}`);

  const allSymptoms = new Set<string>(cleanArr(data.hopiFindings));
  if (data.customSystemSymptoms && typeof data.customSystemSymptoms === 'object') {
    Object.values(data.customSystemSymptoms).forEach((list) => {
      cleanArr(list).forEach((item) => allSymptoms.add(item));
    });
  }
  if (allSymptoms.size) hopi.push(`Associated system findings: ${Array.from(allSymptoms).join(', ')}`);
  if (cleanStr(data.hopiNarrative)) hopi.push(`HOPI narrative: ${cleanStr(data.hopiNarrative)}`);

  if (Array.isArray(data.medications)) {
    const meds = data.medications
      .filter((m) => cleanStr(m?.name))
      .map((m) => {
        const route = m.route === 'Other' ? cleanStr(m.customRoute) || 'Other' : cleanStr(m.route);
        return [cleanStr(m.name), cleanStr(m.dose), cleanStr(m.frequency), route].filter(Boolean).join(' ');
      });
    if (meds.length) hopi.push(`Current medications: ${meds.join('; ')}`);
  }
  if (hopi.length) sections.push(`CHIEF COMPLAINT, HOPI & MEDICATIONS:\n- ${hopi.join('\n- ')}`);

  // 3. Birth History
  const birth: string[] = [];
  if (cleanStr(data.gravida) || cleanStr(data.para)) {
    birth.push(`Obstetric history: G${cleanStr(data.gravida) || '?'} P${cleanStr(data.para) || '?'}`);
  }
  const matDis = cleanArr(data.maternalDiseases).filter((d) => d !== 'None');
  if (matDis.length) birth.push(`Maternal conditions during pregnancy: ${matDis.join(', ')}`);

  if (data.prenatalExposures && typeof data.prenatalExposures === 'object') {
    const yesExposures: string[] = [];
    for (const [k, v] of Object.entries(data.prenatalExposures)) {
      if (v === 'Yes') {
        const detail = data.prenatalExposureDetails?.[k] ? ` (${cleanStr(data.prenatalExposureDetails[k])})` : '';
        yesExposures.push(`${k}${detail}`);
      }
    }
    if (yesExposures.length) birth.push(`Prenatal exposures/events marked Yes: ${yesExposures.join(', ')}`);
  }
  if (cleanStr(data.prenatalNotes)) birth.push(`Prenatal notes: ${cleanStr(data.prenatalNotes)}`);
  if (cleanStr(data.deliveryPlace) || cleanStr(data.deliveryType)) {
    const csPart =
      data.deliveryType === 'C-Section'
        ? ` (${[cleanStr(data.csMode), cleanStr(data.csIndication)].filter(Boolean).join(': ')})`
        : '';
    birth.push(`Delivery: ${cleanStr(data.deliveryPlace)}, ${cleanStr(data.deliveryType)}${csPart}`);
  }
  if (cleanStr(data.laborDuration)) birth.push(`Labor duration: ${cleanStr(data.laborDuration)}`);
  if (cleanStr(data.instrumentsUsed) && data.instrumentsUsed !== 'None') {
    birth.push(`Instruments used: ${cleanStr(data.instrumentsUsed)}`);
  }
  if (cleanStr(data.gestationalAgeCategory) || cleanStr(data.gestationalWeeks)) {
    birth.push(`Gestational age: ${cleanStr(data.gestationalAgeCategory)}${cleanStr(data.gestationalWeeks) ? ` (${cleanStr(data.gestationalWeeks)} weeks)` : ''}`);
  }
  if (cleanStr(data.birthWeight) || cleanStr(data.birthHeight)) {
    birth.push(`Birth measurements: ${[cleanStr(data.birthWeight) ? `weight ${cleanStr(data.birthWeight)} kg` : '', cleanStr(data.birthHeight) ? `length ${cleanStr(data.birthHeight)} cm` : ''].filter(Boolean).join(', ')}`);
  }
  if (cleanStr(data.laborComplications)) birth.push(`Labor complications: ${cleanStr(data.laborComplications)}`);
  if (data.postnatal && typeof data.postnatal === 'object') {
    const pn: string[] = [];
    if (data.postnatal.immediateCrying) pn.push(`Immediate cry: ${data.postnatal.immediateCrying}`);
    if (data.postnatal.nicuAdmission === 'Yes') {
      const det = cleanStr(data.postnatalDetails?.nicuAdmission);
      pn.push(`NICU admission: Yes${det ? ` (${det})` : ''}`);
    } else if (data.postnatal.nicuAdmission === 'No') {
      pn.push('NICU admission: No');
    }
    if (data.postnatal.neonatalJaundice === 'Yes') {
      pn.push(`Neonatal jaundice: Yes${cleanStr(data.postnatal.bilirubinTsb) ? ` (TSB: ${cleanStr(data.postnatal.bilirubinTsb)})` : ''}`);
    }
    if (data.postnatal.cyanosis === 'Yes') {
      const det = cleanStr(data.postnatalDetails?.cyanosis);
      pn.push(`Postnatal cyanosis: Yes${det ? ` (${det})` : ''}`);
    }
    if (data.postnatal.bleeding === 'Yes') {
      const det = cleanStr(data.postnatalDetails?.bleeding);
      pn.push(`Postnatal bleeding: Yes${det ? ` (${det})` : ''}`);
    }
    if (pn.length) birth.push(`Postnatal adaptation: ${pn.join('; ')}`);
  }
  if (cleanStr(data.dischargeTime)) {
    birth.push(`Hospital discharge after birth: ${data.dischargeTime === 'More' ? cleanStr(data.dischargeMoreText) || 'More than 48h' : cleanStr(data.dischargeTime)}`);
  }
  if (cleanStr(data.birthHistorySummary)) birth.push(`Birth history note: ${cleanStr(data.birthHistorySummary)}`);
  if (birth.length) sections.push(`PRENATAL, NATAL & POST-NATAL HISTORY:\n- ${birth.join('\n- ')}`);

  // 4. PMH, PSH & Feeding
  const pmhFeed: string[] = [];
  if (data.pmhSimilarConditions === 'Yes') {
    pmhFeed.push(`Previous similar condition: Yes${cleanStr(data.pmhSimilarNote) ? ` (${cleanStr(data.pmhSimilarNote)})` : ''}`);
  } else if (data.pmhSimilarConditions === 'No') {
    pmhFeed.push('Previous similar condition: No');
  }
  if (data.pmhPrevAdmissions === 'Yes') {
    pmhFeed.push(`Previous hospital admissions: Yes${cleanStr(data.pmhPrevAdmissionsNote) ? ` (${cleanStr(data.pmhPrevAdmissionsNote)})` : ''}`);
  } else if (data.pmhPrevAdmissions === 'No') {
    pmhFeed.push('Previous hospital admissions: No');
  }
  const chronic = cleanArr(data.chronicDiseases).filter((d) => d !== 'None');
  if (chronic.length) pmhFeed.push(`Chronic diseases: ${chronic.join(', ')}`);
  if (Array.isArray(data.operations)) {
    const ops = data.operations
      .filter((o) => cleanStr(o?.procedure))
      .map((o) => [cleanStr(o.procedure), cleanStr(o.indication), cleanStr(o.outcome)].filter(Boolean).join(' — '));
    if (ops.length) pmhFeed.push(`Past surgeries/procedures: ${ops.join('; ')}`);
  }
  if (cleanStr(data.circumcisionAge)) {
    pmhFeed.push(`Circumcision/procedure: ${cleanStr(data.circumcisionAge)}${cleanStr(data.circumcisionComplications) ? ` (${cleanStr(data.circumcisionComplications)})` : ''}`);
  }
  if (cleanStr(data.feedingType)) {
    const fDetails: string[] = [`${cleanStr(data.feedingType)} feeding`];
    if (data.feedingType !== 'Bottle' && cleanStr(data.breastSchedule)) fDetails.push(`breastfeeding ${cleanStr(data.breastSchedule)}`);
    if (data.feedingType !== 'Breast' && cleanStr(data.bottleFormulaType)) fDetails.push(`formula: ${cleanStr(data.bottleFormulaType)}`);
    if (cleanStr(data.bottlesPerDay)) fDetails.push(`${cleanStr(data.bottlesPerDay)} bottles/day`);
    if (cleanStr(data.solidAgeStarted)) fDetails.push(`solids started at ${cleanStr(data.solidAgeStarted)}${cleanStr(data.solidFoodType) ? ` (${cleanStr(data.solidFoodType)})` : ''}`);
    if (cleanStr(data.weaningNote)) fDetails.push(`weaning: ${cleanStr(data.weaningNote)}`);
    pmhFeed.push(`Feeding history: ${fDetails.join(', ')}`);
  }
  const fExtra = cleanArr(data.feedingExtraNotes);
  if (fExtra.length) pmhFeed.push(`Feeding notes: ${fExtra.join('; ')}`);
  if (pmhFeed.length) sections.push(`PAST MEDICAL, SURGICAL & FEEDING HISTORY:\n- ${pmhFeed.join('\n- ')}`);

  // 5. Immunization
  const vax: string[] = [];
  if (cleanStr(data.iraqiScheduleAdherence)) {
    const count = Array.isArray(data.checkedVaccines) ? data.checkedVaccines.length : 0;
    vax.push(`Iraqi immunization schedule adherence: ${cleanStr(data.iraqiScheduleAdherence)} (${count}/${TOTAL_VACCINES} doses checked)`);
  }
  if (cleanStr(data.lastVaccineTime)) vax.push(`Last vaccine: ${cleanStr(data.lastVaccineTime)}`);
  const vaxComp = cleanArr(data.postVaccineComplications).filter((c) => c !== 'None');
  if (vaxComp.length || cleanStr(data.postVaccineNote)) {
    vax.push(`Post-vaccine reactions: ${[vaxComp.join(', '), cleanStr(data.postVaccineNote)].filter(Boolean).join(' — ')}`);
  }
  const iExtra = cleanArr(data.immunizationExtraNotes);
  if (iExtra.length) vax.push(`Immunization notes: ${iExtra.join('; ')}`);
  if (vax.length) sections.push(`IMMUNIZATION HISTORY:\n- ${vax.join('\n- ')}`);

  // 6. Developmental
  const dev: string[] = [];
  if (data.devDomains && typeof data.devDomains === 'object') {
    (['social', 'speech', 'vision', 'hearing'] as const).forEach((dom) => {
      const entry = data.devDomains?.[dom];
      if (entry && (cleanStr(entry.note) || entry.status !== 'Not Assessed')) {
        dev.push(`${dom}: ${entry.status}${cleanStr(entry.note) ? ` (${cleanStr(entry.note)})` : ''}`);
      }
    });
  }
  if (cleanStr(data.developmentalNotes)) dev.push(`Developmental notes: ${cleanStr(data.developmentalNotes)}`);
  if (dev.length) sections.push(`DEVELOPMENTAL HISTORY:\n- ${dev.join('\n- ')}`);

  // 7. Family & Social
  const fam: string[] = [];
  if (cleanStr(data.familyHealth)) fam.push(`Family health: ${cleanStr(data.familyHealth)}`);
  if (data.familyHistoryIllness === 'Yes') {
    fam.push(`Similar illness in family: Yes${cleanStr(data.familyHistoryIllnessNote) ? ` (${cleanStr(data.familyHistoryIllnessNote)})` : ''}`);
  }
  if (cleanStr(data.babyOrder)) fam.push(`Child order in family: ${cleanStr(data.babyOrder)}${cleanStr(data.siblingAgeDiff) ? ` (age gap: ${cleanStr(data.siblingAgeDiff)})` : ''}`);
  if (cleanStr(data.consanguinity)) fam.push(`Parental consanguinity: ${cleanStr(data.consanguinity)}`);
  if (data.rhAboIncompatibility === 'Yes') fam.push('Rh/ABO incompatibility: Yes');
  const inh = cleanArr(data.inheritedDiseases).filter((d) => d !== 'None');
  if (inh.length) fam.push(`Inherited diseases in family: ${inh.join(', ')}`);
  if (cleanStr(data.residenceType) || cleanStr(data.waterSource) || cleanStr(data.familyIncome) || cleanStr(data.ventilation)) {
    fam.push(`Home environment: ${[cleanStr(data.residenceType), cleanStr(data.waterSource) ? `water: ${cleanStr(data.waterSource)}` : '', cleanStr(data.familyIncome) ? `income: ${cleanStr(data.familyIncome)}` : '', cleanStr(data.ventilation) ? `ventilation: ${cleanStr(data.ventilation)}` : ''].filter(Boolean).join(', ')}`);
  }
  if (data.domesticAnimals === 'Yes') {
    fam.push(`Domestic animals at home: Yes${cleanStr(data.domesticAnimalsNote) ? ` (${cleanStr(data.domesticAnimalsNote)})` : ''}`);
  }
  if (data.smokingInHome === 'Yes') {
    fam.push(`Smoking in household: Yes${cleanStr(data.smokingInHomeNote) ? ` (${cleanStr(data.smokingInHomeNote)})` : ''}`);
  } else if (data.smokingInHome === 'No') {
    fam.push('Smoking in household: No');
  }
  const habits = cleanArr(data.specialHabits).filter((h) => h !== 'None');
  if (habits.length) fam.push(`Special habits in household: ${habits.join(', ')}`);
  const famExtra = [...cleanArr(data.familyExtraNotes), ...cleanArr(data.socialExtraNotes)];
  if (famExtra.length) fam.push(`Additional family/social notes: ${famExtra.join('; ')}`);
  if (cleanStr(data.patientHistoryParagraph)) fam.push(`Student written history draft: ${cleanStr(data.patientHistoryParagraph)}`);
  if (fam.length) sections.push(`FAMILY & SOCIAL HISTORY:\n- ${fam.join('\n- ')}`);

  return sections.join('\n\n');
}

function postProcessNarrative(rawText: string): string {
  let text = rawText.trim();
  // Strip accidental markdown formatting (bold/headers/code fences)
  text = text.replace(/^```[\w-]*\n?/i, '').replace(/\n?```$/i, '');
  text = text.replace(/\*\*(.*?)\*\*/g, '$1').replace(/__(.*?)__/g, '$1');
  text = text.replace(/^#{1,6}\s+/gm, '');

  // Remove any accidental AI introductory sentence on the first line
  const introPattern = /^(here is|here's|below is|based on the (provided|given|entered) (data|information|details)|certainly|sure[,!]|ئەمەی خوارەوە|بەپێی زانیارییەکان)/i;
  const lines = text.split('\n');
  if (lines.length > 1 && introPattern.test(lines[0].trim())) {
    lines.shift();
    text = lines.join('\n').trim();
  }

  return text.replace(/\n{3,}/g, '\n\n').trim();
}

function localizeKuEnum(val: string): string {
  const map: Record<string, string> = {
    Mother: 'دایک',
    Sister: 'خوشک',
    Grandmother: 'داپیرە',
    Other: 'کەسێکی تر',
    Reliable: 'متمانەپێکراو',
    Unreliable: 'نامتمانەپێکراو',
    Hospital: 'نەخۆشخانە',
    Home: 'ماڵەوە',
    Vaginal: 'سروشتی',
    'C-Section': 'نەشتەرگەری',
    Breast: 'شیری دایک',
    Bottle: 'شیرپێدانی بوتڵ',
    Mixed: 'تێکەڵاو',
    Urban: 'شار',
    Rural: 'لادێ',
    Good: 'باش',
    Poor: 'لاواز',
  };
  return map[val] || val;
}

function buildLocalFallback(data: Partial<AssessmentData>, lang: Language): string {
  const isFemale = data.sex !== 'Male';
  const sub = isFemale ? 'she' : 'he';
  const Sub = isFemale ? 'She' : 'He';
  const poss = isFemale ? 'her' : 'his';
  const Poss = isFemale ? 'Her' : 'His';

  const name = cleanStr(data.patientName) || (lang === 'ku' ? 'نەخۆش' : 'the patient');
  const age = cleanStr(data.patientAge);
  const residence = cleanStr(data.residence);
  const infoSource = cleanStr(data.infoSource);
  const reliability = cleanStr(data.infoReliability);
  const cc = cleanStr(data.ccText) || cleanArr(data.ccChips).join(', ');
  const onset = [cleanStr(data.hopiOnsetType)?.toLowerCase(), cleanStr(data.hopiOnsetWhen)].filter(Boolean).join(' starting ');
  const duration = cleanStr(data.hopiDuration);
  const severity = cleanStr(data.hopiSeverity)?.toLowerCase();
  const course = cleanStr(data.hopiCourse)?.toLowerCase();

  const allSymptoms = new Set<string>(cleanArr(data.hopiFindings));
  if (data.customSystemSymptoms && typeof data.customSystemSymptoms === 'object') {
    Object.values(data.customSystemSymptoms).forEach((list) => {
      cleanArr(list).forEach((item) => allSymptoms.add(item));
    });
  }
  const symptoms = Array.from(allSymptoms);
  const meds = Array.isArray(data.medications)
    ? data.medications
        .filter((m) => cleanStr(m?.name))
        .map((m) => [cleanStr(m.name), cleanStr(m.dose), cleanStr(m.frequency)].filter(Boolean).join(' '))
    : [];

  if (lang === 'ku') {
    const infoSourceKu = localizeKuEnum(infoSource);
    const reliabilityKu = localizeKuEnum(reliability);
    const deliveryPlaceKu = localizeKuEnum(cleanStr(data.deliveryPlace) || 'Hospital');
    const deliveryTypeKu = localizeKuEnum(cleanStr(data.deliveryType) || 'Vaginal');
    const feedingKu = localizeKuEnum(cleanStr(data.feedingType));

    const paragraphs: string[] = [];
    const openings = [
      `${name}${age ? `، منداڵێکی تەمەن ${age} ساڵە` : ''}${residence ? ` و دانیشتووی ${residence}ە` : ''}، بە هۆی ${cc || 'پشکنینی کلینیکی'} هێنرایە کلینیکی پەرستاری منداڵان.`,
      `نەخۆش ${name}${age ? ` (${age} ساڵ)` : ''}${residence ? ` لە ${residence}` : ''} لەگەڵ ${infoSourceKu || 'خێزانەکەی'}${cc ? ` بە سکاڵای سەرەکی ${cc}` : ''} سەردانی نەخۆشخانەی کرد.`,
    ];
    let p1 = openings[Math.floor(Math.random() * openings.length)];
    if (infoSourceKu) {
      p1 += ` زانیارییەکان لەلایەن ${infoSourceKu}ەوە وەرگیراون${reliabilityKu ? ` و بە ${reliabilityKu} دادەنرێن` : ''}.`;
    }
    paragraphs.push(p1);

    const hopiParts: string[] = [];
    if (duration || onset) {
      hopiParts.push(`نیشانەکان${duration ? ` بۆ ماوەی ${duration}` : ''}${cleanStr(data.hopiOnsetWhen) ? ` لە ${cleanStr(data.hopiOnsetWhen)}ەوە` : ''} بەردەوام بوون`);
    }
    if (symptoms.length) {
      hopiParts.push(`نیشانە هاوپێچەکان بریتین لە ${symptoms.join('، ')}`);
    }
    if (cleanStr(data.hopiAggravating)) {
      hopiParts.push(`بارودۆخەکە بە ${cleanStr(data.hopiAggravating)} خراپتر دەبێت`);
    }
    if (cleanStr(data.hopiRelieving)) {
      hopiParts.push(`بە ${cleanStr(data.hopiRelieving)} باشتر دەبێت`);
    }
    if (cleanStr(data.hopiNarrative)) {
      hopiParts.push(cleanStr(data.hopiNarrative));
    }
    if (meds.length) {
      hopiParts.push(`لە ئێستادا ئەم دەرمانانە وەردەگرێت: ${meds.join('، ')}`);
    }
    if (hopiParts.length) {
      paragraphs.push(`${hopiParts.join('. ')}.`);
    }

    const earlyParts: string[] = [];
    if (cleanStr(data.deliveryPlace) || cleanStr(data.deliveryType)) {
      earlyParts.push(`لەدایکبوون لە ${deliveryPlaceKu} بە شێوەی ${deliveryTypeKu} بووە${cleanStr(data.gestationalWeeks) ? ` لە هەفتەی ${cleanStr(data.gestationalWeeks)}دا` : ''}${cleanStr(data.birthWeight) ? ` بە کێشی ${cleanStr(data.birthWeight)} کیلۆگرام` : ''}`);
    }
    if (data.postnatal?.neonatalJaundice === 'Yes') {
      earlyParts.push(`دوای لەدایکبوون زەردوویی هەبووە${cleanStr(data.postnatal.bilirubinTsb) ? ` (${cleanStr(data.postnatal.bilirubinTsb)})` : ''}`);
    }
    if (feedingKu) {
      earlyParts.push(`خۆراکپێدانی منداڵەکە بە ${feedingKu} بووە`);
    }
    if (Array.isArray(data.checkedVaccines) && data.checkedVaccines.length > 0) {
      earlyParts.push(`لە کۆی ${TOTAL_VACCINES} ژەمی کوتان ${data.checkedVaccines.length} ژەمی وەرگرتووە`);
    }
    if (earlyParts.length) {
      paragraphs.push(`${earlyParts.join('، و ')}.`);
    }

    const famParts: string[] = [];
    if (cleanStr(data.familyHealth)) famParts.push(cleanStr(data.familyHealth));
    if (cleanStr(data.babyOrder)) famParts.push(`منداڵی ${cleanStr(data.babyOrder)}ی خێزانە`);
    if (data.smokingInHome === 'Yes') {
      famParts.push(`جگەرەکێشان لە ماڵدا هەیە${cleanStr(data.smokingInHomeNote) ? ` (${cleanStr(data.smokingInHomeNote)})` : ''}`);
    }
    if (cleanStr(data.patientHistoryParagraph)) famParts.push(cleanStr(data.patientHistoryParagraph));
    if (famParts.length) {
      paragraphs.push(`${famParts.join('. ').replace(/\.\./g, '.')}.`);
    }

    return paragraphs.join('\n\n');
  }

  // English humanized multi-variant fallback using only entered facts
  const paragraphs: string[] = [];
  const sexWord = data.sex === 'Male' ? 'boy' : 'girl';
  const introTemplates = [
    `${name}${age ? `, a ${age}-year-old ${sexWord}` : ''}${residence ? ` from ${residence}` : ''}, was assessed at the Pediatric Nursing Clinic${cleanStr(data.admissionDate) ? ` following admission on ${cleanStr(data.admissionDate)}` : ''}${cc ? ` with a primary complaint of ${cc}` : ''}.`,
    `${infoSource ? `History was obtained from the child's ${infoSource.toLowerCase()}${reliability ? ` (${reliability.toLowerCase()} source)` : ''} for ` : 'This case involves '}${name}${age ? `, aged ${age} years` : ''}${residence ? ` residing in ${residence}` : ''}${cc ? `, who presented with ${cc}` : ''}.`,
    `At the Pediatric Nursing Clinic${cleanStr(data.clinicalDate) ? ` on ${cleanStr(data.clinicalDate)}` : ''}, ${name}${age ? ` (${age} years old, ${sexWord})` : ''}${residence ? ` living in ${residence}` : ''} was evaluated${cc ? ` for ${cc}` : ''}.`,
  ];
  let intro = introTemplates[Math.floor(Math.random() * introTemplates.length)];
  if (infoSource && !intro.includes(infoSource.toLowerCase())) {
    intro += ` The history was provided by ${poss} ${infoSource.toLowerCase()}${reliability ? ` and considered ${reliability.toLowerCase()}` : ''}.`;
  }
  paragraphs.push(intro);

  // HOPI paragraph
  const hopiSentences: string[] = [];
  if (onset || duration || severity || course) {
    const descParts: string[] = [];
    if (onset) {
      descParts.push(`The illness began ${onset}`);
      if (duration) descParts.push(`and has lasted for ${duration}`);
    } else if (duration) {
      descParts.push(`The current symptoms have lasted for ${duration}`);
    } else {
      descParts.push('The current symptoms presented');
    }
    if (severity || course) {
      descParts.push(`with a ${[severity, course].filter(Boolean).join(', ')} course`);
    }
    hopiSentences.push(`${descParts.join(' ')}.`);
  }
  if (cleanStr(data.hopiAggravating) || cleanStr(data.hopiRelieving)) {
    const mod = [
      cleanStr(data.hopiAggravating) ? `aggravated by ${cleanStr(data.hopiAggravating)}` : '',
      cleanStr(data.hopiRelieving) ? `relieved by ${cleanStr(data.hopiRelieving)}` : '',
    ].filter(Boolean).join(' and ');
    hopiSentences.push(`Symptoms are ${mod}.`);
  }
  if (symptoms.length) {
    hopiSentences.push(`Associated findings noted on review include ${symptoms.join(', ').toLowerCase()}.`);
  }
  if (cleanStr(data.hopiNarrative)) {
    hopiSentences.push(cleanStr(data.hopiNarrative));
  }
  if (meds.length) {
    hopiSentences.push(`Current medications include ${meds.join(', ')}.`);
  }
  if (hopiSentences.length) {
    paragraphs.push(hopiSentences.join(' '));
  }

  // Birth, PMH, Feeding, Immunization, Development
  const bgSentences: string[] = [];
  if (cleanStr(data.deliveryPlace) || cleanStr(data.deliveryType) || cleanStr(data.gestationalWeeks) || cleanStr(data.birthWeight)) {
    const birthBit = [
      cleanStr(data.gestationalAgeCategory) ? `${cleanStr(data.gestationalAgeCategory).toLowerCase()}` : '',
      cleanStr(data.gestationalWeeks) ? `at ${cleanStr(data.gestationalWeeks)} weeks gestation` : '',
      cleanStr(data.deliveryType) ? `via ${cleanStr(data.deliveryType)}${data.deliveryType === 'C-Section' && cleanStr(data.csIndication) ? ` (${cleanStr(data.csIndication)})` : ''}` : '',
      cleanStr(data.deliveryPlace) ? `in a ${cleanStr(data.deliveryPlace).toLowerCase()}` : '',
      cleanStr(data.birthWeight) ? `with a birth weight of ${cleanStr(data.birthWeight)} kg` : '',
    ].filter(Boolean).join(' ');
    bgSentences.push(`${Sub} was born ${birthBit}.`);
  }
  if (data.postnatal?.neonatalJaundice === 'Yes') {
    bgSentences.push(`Postnatally, neonatal jaundice was noted${cleanStr(data.postnatal.bilirubinTsb) ? ` (${cleanStr(data.postnatal.bilirubinTsb)})` : ''}.`);
  }
  if (data.pmhSimilarConditions === 'Yes' && cleanStr(data.pmhSimilarNote)) {
    bgSentences.push(`Past medical history is notable for ${cleanStr(data.pmhSimilarNote)}.`);
  }
  const chronic = cleanArr(data.chronicDiseases).filter((d) => d !== 'None');
  if (chronic.length) {
    bgSentences.push(`Known chronic conditions include ${chronic.join(', ')}.`);
  }
  if (cleanStr(data.feedingType)) {
    bgSentences.push(`${Poss} feeding history includes ${cleanStr(data.feedingType).toLowerCase()} feeding${cleanStr(data.solidAgeStarted) ? `, with solid foods introduced at ${cleanStr(data.solidAgeStarted)}` : ''}.`);
  }
  if (Array.isArray(data.checkedVaccines) && data.checkedVaccines.length > 0) {
    bgSentences.push(`${Sub} has received ${data.checkedVaccines.length} of ${TOTAL_VACCINES} doses on the Iraqi immunization schedule${cleanStr(data.lastVaccineTime) ? ` (most recent at ${cleanStr(data.lastVaccineTime)})` : ''}.`);
  }
  if (cleanStr(data.developmentalNotes)) {
    bgSentences.push(cleanStr(data.developmentalNotes).replace(/^[•-]\s*/, ''));
  }
  if (bgSentences.length) {
    paragraphs.push(bgSentences.join(' '));
  }

  // Family & Social
  const famSentences: string[] = [];
  if (cleanStr(data.familyHealth)) famSentences.push(cleanStr(data.familyHealth));
  if (cleanStr(data.babyOrder) || cleanStr(data.consanguinity)) {
    const bits = [
      cleanStr(data.babyOrder) ? `${sub} is ${cleanStr(data.babyOrder)} in birth order` : '',
      data.consanguinity ? `parental consanguinity is ${data.consanguinity.toLowerCase()}` : '',
    ].filter(Boolean);
    if (bits.length) famSentences.push(`${bits[0].charAt(0).toUpperCase() + bits[0].slice(1)}${bits[1] ? ` and ${bits[1]}` : ''}.`);
  }
  if (cleanStr(data.residenceType)) {
    const resArticle = cleanStr(data.residenceType) === 'Urban' ? 'an urban' : 'a rural';
    const ventPart = cleanStr(data.ventilation) ? ` with ${cleanStr(data.ventilation).toLowerCase()} ventilation` : '';
    famSentences.push(`The family lives in ${resArticle} home${ventPart}.`);
  }
  if (data.smokingInHome === 'Yes') {
    famSentences.push(`Household smoking exposure is reported${cleanStr(data.smokingInHomeNote) ? ` (${cleanStr(data.smokingInHomeNote)})` : ''}.`);
  }
  if (cleanStr(data.patientHistoryParagraph)) {
    famSentences.push(cleanStr(data.patientHistoryParagraph));
  }
  if (famSentences.length) {
    paragraphs.push(famSentences.join(' '));
  }

  return paragraphs.join('\n\n').trim();
}

export async function generatePatientHistory(
  data: Partial<AssessmentData>,
  lang: Language = 'en'
): Promise<{ history: string; source: 'gemini' | 'fallback' }> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const isMissingKey = !apiKey || apiKey === 'MY_GEMINI_API_KEY';

  if (isMissingKey) {
    return {
      history: buildLocalFallback(data, lang),
      source: 'fallback',
    };
  }

  const facts = formatFactPayload(data);
  if (!facts.trim()) {
    return {
      history: buildLocalFallback(data, lang),
      source: 'fallback',
    };
  }

  const variationDirective =
    lang === 'ku'
      ? VARIATION_DIRECTIVES_KU[Math.floor(Math.random() * VARIATION_DIRECTIVES_KU.length)]
      : VARIATION_DIRECTIVES_EN[Math.floor(Math.random() * VARIATION_DIRECTIVES_EN.length)];

  const systemInstruction =
    lang === 'ku'
      ? `تۆ خوێندکارێکی پۆلی سێی کۆلێژی پەرستاریت و لە کلینیکی منداڵان مێژووی نەخۆش دەنوسیتەوە بە کوردی سۆرانی ڕێک و پێک و سروشتی.
یاسا توندەکان:
1. ڕاستەوخۆ بە گێڕانەوەی مێژووی نەخۆش دەست پێ بکە. هیچ پێشەکییەک مەنووسە وەک "ئەمەی خوارەوە..." یان "بەپێی زانیارییەکان...".
2. هیچ هێمایەکی markdown (وەک **، #، یان خاڵبەندی لیست) بەکارمەهێنە؛ تەنها پەرەگرافی سادە و جوانی کلینیکی بنووسە.
3. تەنها ئەو زانیارییانە بەکاربهێنە کە لە داتاکەدا هەن؛ هیچ نیشانە، بەروار، یان پشکنینێک لە خۆتەوە زیاد مەکە.
4. ڕێزمان و ڕاناوی نەخۆش (نێر/مێ) بپارێزە و شێوازی ڕستەکان هەمەجۆر بنووسە.`
      : `You are a 3rd-year nursing student documenting a pediatric clinical case history on a hospital ward sheet.
Strict rules:
1. Start immediately with the clinical narrative. Zero intros ("Here is...", "Based on the data...", "Certainly..."), zero closing AI remarks.
2. Zero markdown formatting (no **bold**, no # headings, no bullet lists) — write clean, flowing prose paragraphs only.
3. Use clear, everyday, natural student clinical English that reads like an authentic human chart entry, never robotic or overly ornate.
4. Only include facts explicitly present in the provided fields. Never invent missing symptoms, vital signs, dates, labs, or outcomes; omit empty fields naturally without saying "not provided".
5. Ensure flawless grammar and consistent pronouns matching the child's recorded sex.`;

  const nonce = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  const prompt =
    lang === 'ku'
      ? `شێوازی ئەم جارە (${nonce}): ${variationDirective}

زانیارییە تۆمارکراوەکانی نەخۆش:
${facts}

تەنها دەقی مێژووی نەخۆشەکە بە کوردی سۆرانی بنووسە (٣ بۆ ٤ پەرەگراف).`
      : `Stylistic direction for this write-up (${nonce}): ${variationDirective}

Entered clinical intake facts:
${facts}

Write the cohesive 3 to 4 paragraph patient history now using only the facts above.`;

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.85,
      },
    });

    const text = postProcessNarrative(response.text || '');
    if (!text) {
      return {
        history: buildLocalFallback(data, lang),
        source: 'fallback',
      };
    }

    return { history: text, source: 'gemini' };
  } catch (err) {
    console.warn('Gemini history generation fallback triggered:', err);
    return {
      history: buildLocalFallback(data, lang),
      source: 'fallback',
    };
  }
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (res.setHeader) {
    res.setHeader('Content-Type', 'application/json');
  }

  if (req.method === 'OPTIONS') {
    return res.status(200).json({ ok: true });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    let parsedBody: { data?: Partial<AssessmentData>; lang?: Language } = {};
    if (typeof req.body === 'string') {
      parsedBody = JSON.parse(req.body);
    } else if (req.body && typeof req.body === 'object') {
      parsedBody = req.body as { data?: Partial<AssessmentData>; lang?: Language };
    }

    const lang: Language = parsedBody.lang === 'ku' ? 'ku' : 'en';
    const data = parsedBody.data || {};
    const result = await generatePatientHistory(data, lang);
    return res.status(200).json(result);
  } catch (err) {
    console.error('generate-history handler error:', err);
    return res.status(500).json({ error: 'Failed to generate patient history' });
  }
}
