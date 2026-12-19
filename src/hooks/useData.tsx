// Stockage central de l'application (offres, candidats, entretiens). Toute page lit/écrit via useData().
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Job, Candidate, Interview } from '../types';
import { jobService } from '../services/jobService';
import { candidateService } from '../services/candidateService';
import { interviewService } from '../services/interviewService';

interface Data {
  jobs: Job[]; candidates: Candidate[]; interviews: Interview[];
  saveJob: (j: Job) => void; deleteJob: (id: string) => void;
  saveCandidate: (c: Candidate) => void; saveInterview: (i: Interview) => void;
}
const Ctx = createContext<Data>(null!);
export const useData = () => useContext(Ctx);

// Ajoute l'élément, ou le remplace s'il existe déjà (même id)
const upsert = <T extends { id: string }>(l: T[], x: T) => (l.some((y) => y.id === x.id) ? l.map((y) => (y.id === x.id ? x : y)) : [x, ...l]);

export function DataProvider({ children }: { children: ReactNode }) {
  const [jobs, setJobs] = useState(jobService.load);
  const [candidates, setCandidates] = useState(candidateService.load);
  const [interviews, setInterviews] = useState(interviewService.load);
  useEffect(() => jobService.save(jobs), [jobs]);
  useEffect(() => candidateService.save(candidates), [candidates]);
  useEffect(() => interviewService.save(interviews), [interviews]);
  return (
    <Ctx.Provider value={{
      jobs, candidates, interviews,
      saveJob: (j) => setJobs((l) => upsert(l, j)),
      deleteJob: (id) => setJobs((l) => l.filter((j) => j.id !== id)),
      saveCandidate: (c) => setCandidates((l) => upsert(l, c)),
      saveInterview: (i) => setInterviews((l) => upsert(l, i)),
    }}>{children}</Ctx.Provider>
  );
}
