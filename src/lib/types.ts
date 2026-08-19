export type ExtractedDocument = {
  id: string;
  name: string;
  kind: "text" | "unsupported" | "error";
  text: string;
  truncated: boolean;
  message?: string;
};

export type AgencyContext = {
  agencyName: string;
  serviceArea: string;
  backgroundNotes: string;
  pastApplications: ExtractedDocument[];
  aggregateData: ExtractedDocument[];
};

export type ApplicationInfo = {
  funderName: string;
  programName: string;
  deadline: string;
  notes: string;
};

export type QuestionAnswer = {
  id: string;
  question: string;
  answer: string;
  needsInput: boolean;
  reviewed: boolean;
};

export type GenerateRequestBody = {
  agencyContext: AgencyContext;
  application: ApplicationInfo;
  questions: string[];
};

export type GenerateResponseBody = {
  results: { question: string; answer: string; needsInput: boolean }[];
  warnings?: string[];
};
