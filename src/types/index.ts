// Tous les types de l'application. Pour ajouter un champ (ex: "salaire" sur une offre), commencez ici.
export type JobStatus = 'active' | 'inactive' | 'archived';
export interface Job {
  id: string; title: string; department: string; location: string; type: string; level: string;
  description: string; techSkills: string; softSkills: string; status: JobStatus; createdAt: string;
}
export interface Candidate {
  id: string; name: string; email: string; phone: string; jobId: string; // une candidature = UNE offre
  cvText: string; skills: string; education: string; experience: string; appliedAt: string;
}
export type InterviewStatus = 'invite' | 'en_cours' | 'termine' | 'interrompu';
export type Category = 'technique' | 'resolution' | 'adequation' | 'comportement';
export interface FollowUp { text: string; answer?: string } // max. UNE relance par question
export interface QuestionItem {
  id: string; text: string; category: Category; answer?: string; followUp?: FollowUp;
  score?: number; justification?: string;
}
export interface Report {
  overall: number; criteria: Record<Category, number>;
  strengths: string[]; improvements: string[]; summary: string;
}
export interface Interview {
  id: string; candidateId: string; jobId: string; date: string; status: InterviewStatus;
  questions: QuestionItem[]; report?: Report;
}
