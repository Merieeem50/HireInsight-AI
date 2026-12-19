import { makeStore } from './storage';
import { interviews } from '../data/mockData';
import type { Interview } from '../types';
export const interviewService = makeStore<Interview>('hi_interviews', interviews);
