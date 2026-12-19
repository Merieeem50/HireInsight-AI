import { makeStore } from './storage';
import { jobs } from '../data/mockData';
import type { Job } from '../types';
export const jobService = makeStore<Job>('hi_jobs', jobs);
