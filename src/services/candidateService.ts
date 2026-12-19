import { makeStore } from './storage';
import { candidates } from '../data/mockData';
import type { Candidate } from '../types';
export const candidateService = makeStore<Candidate>('hi_candidates', candidates);
