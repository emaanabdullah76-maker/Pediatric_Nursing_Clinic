export type Language = 'en' | 'ku';

export type SexOption = 'Male' | 'Female';
export type BloodGroupOption = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
export type InfoSourceOption = 'Mother' | 'Sister' | 'Grandmother' | 'Other';
export type ReliabilityOption = 'Reliable' | 'Unreliable';

export type OnsetOption = 'Sudden' | 'Gradual';
export type SeverityOption = 'Mild' | 'Moderate' | 'Severe';
export type CourseOption = 'Intermittent' | 'Continuous';
export type RouteOption = 'IV' | 'Oral' | 'Nebulizer' | 'IM' | 'SC' | 'Other';

export interface MedicationEntry {
  id: string;
  name: string;
  dose: string;
  frequency: string;
  route: RouteOption;
  customRoute: string;
}

export type YesNo = 'Yes' | 'No';
export type YesNoPartial = 'Yes' | 'No' | 'Partial';

export interface OperationEntry {
  id: string;
  procedure: string;
  indication: string;
  outcome: string;
}

export type FeedingTypeOption = 'Breast' | 'Bottle' | 'Mixed';
export type BreastScheduleOption = 'Regular (q3h)' | 'On demand';

export type DomainStatus = 'Normal' | 'Delayed' | 'Not Assessed';
export type MilestoneState = 'achieved' | 'delayed';

export type AgeGroupKey =
  | '0-2m'
  | '3m'
  | '4m'
  | '5m'
  | '6-8m'
  | '9-11m'
  | '1-2y'
  | '2-3y'
  | '4-5y'
  | '6-7y';

export interface AssessmentData {
  id: string;
  updatedAt: string;
  // Step 1: Group & Personal History
  clinicalDate: string;
  clinicalTime: string;
  students: string[];
  patientName: string;
  patientAge: string;
  patientAgeMonths: string;
  patientDob: string;
  sex: SexOption;
  bloodGroup: BloodGroupOption;
  residence: string;
  infoSource: InfoSourceOption;
  infoReliability: ReliabilityOption;
  admissionDate: string;
  admissionTime: string;
  fatherName: string;
  fatherAge: string;
  fatherEdu: string;
  motherName: string;
  motherAge: string;
  motherEdu: string;
  personalHistoryParagraph: string;
  personalExtraNotes: string[];

  // Step 2: CC, HOPI & Medications
  ccChips: string[];
  ccText: string;
  hopiOnsetType: OnsetOption;
  hopiOnsetWhen: string;
  hopiDuration: string;
  hopiSeverity: SeverityOption;
  hopiCourse: CourseOption;
  hopiAggravating: string;
  hopiRelieving: string;
  hopiInvestigations: string;
  hopiFindings: string[];
  customSystemSymptoms?: Record<string, string[]>;
  hopiNarrative: string;
  medications: MedicationEntry[];

  // Step 3: Prenatal, Natal & Post-natal
  gravida: string;
  para: string;
  maternalDiseases: string[];
  prenatalExposures: {
    drugs: YesNo;
    radiation: YesNo;
    smoking: YesNo;
    bleeding: YesNo;
    infertility: YesNo;
    abortion: YesNo;
    hospitalization: YesNo;
    vaccineTT: YesNo;
  };
  prenatalExposureDetails: Record<string, string>;
  prenatalNotes: string;
  deliveryPlace: 'Hospital' | 'Home';
  deliveryType: 'Vaginal' | 'C-Section';
  csMode: 'Elective' | 'Emergency';
  csIndication: string;
  laborDuration: 'Normal' | 'Prolonged';
  instrumentsUsed: 'None' | 'Forceps' | 'Vacuum';
  gestationalAgeCategory: 'Pre-term' | 'Term' | 'Post-term';
  gestationalWeeks: string;
  birthWeight: string;
  birthHeight: string;
  laborComplications: string;
  postnatal: {
    immediateCrying: YesNo;
    nicuAdmission: YesNo;
    urine24h: YesNo;
    meconium48h: YesNo;
    normalMovement: YesNo;
    neonatalJaundice: YesNo;
    bilirubinTsb: string;
    cyanosis: YesNo;
    bleeding: YesNo;
  };
  postnatalDetails: Record<string, string>;
  dischargeTime: '24h' | '48h' | 'More';
  dischargeMoreText: string;
  birthHistorySummary: string;

  // Step 4: PMH, PSH & Feeding
  pmhSimilarConditions: YesNo;
  pmhSimilarNote: string;
  pmhPrevAdmissions: YesNo;
  pmhPrevAdmissionsNote: string;
  chronicDiseases: string[];
  operations: OperationEntry[];
  circumcisionAge: string;
  circumcisionComplications: string;
  hospitalizationDueSurgery: YesNo;
  feedingType: FeedingTypeOption;
  breastSchedule: BreastScheduleOption;
  breastBothBreasts: YesNo;
  breastProblemsNote: string;
  bottleFormulaType: string;
  bottlePrep: string[];
  bottlesPerDay: string;
  feedingsPerDay: string;
  bottlePostProblems: string;
  solidAgeStarted: string;
  solidFoodType: string;
  solidProblems: string;
  weaningNote: string;
  feedingExtraNotes: string[];

  // Step 5: Immunization History
  iraqiScheduleAdherence: YesNoPartial;
  lastVaccineTime: string;
  postVaccineComplications: string[];
  postVaccineNote: string;
  checkedVaccines: string[];
  immunizationExtraNotes: string[];

  // Step 6: Developmental History
  devDomains: {
    social: { status: DomainStatus; note: string };
    speech: { status: DomainStatus; note: string };
    vision: { status: DomainStatus; note: string };
    hearing: { status: DomainStatus; note: string };
  };
  activeMilestoneAge: AgeGroupKey;
  milestoneStates: Record<string, MilestoneState>;
  developmentalNotes: string;

  // Step 7: Family & Social History
  familyHealth: string;
  familyHistoryIllness: YesNo;
  familyHistoryIllnessNote: string;
  babyOrder: string;
  siblingAgeDiff: string;
  consanguinity: YesNo;
  rhAboIncompatibility: YesNo;
  inheritedDiseases: string[];
  familyExtraNotes: string[];
  residenceType: 'Rural' | 'Urban';
  waterSource: string;
  familyIncome: 'Low' | 'Medium' | 'Good';
  ventilation: 'Good' | 'Poor';
  domesticAnimals: YesNo;
  domesticAnimalsNote: string;
  smokingInHome: YesNo;
  smokingInHomeNote: string;
  specialHabits: string[];
  socialExtraNotes: string[];
  patientHistoryParagraph?: string;
  aiPatientHistory?: string;
}
