// Données de démonstration (chargées au premier lancement, puis sauvegardées dans le navigateur).
import type { Job, Candidate, Interview } from '../types';
import { mockQuestions, mockEvaluate, mockReport } from '../services/mockAI';

export const jobs: Job[] = [
  { id: 'j1', title: 'Développeur Frontend', department: 'Ingénierie', location: 'Casablanca', type: 'CDI', level: 'Confirmé', status: 'active', createdAt: '2026-11-04', techSkills: 'React, TypeScript, Tailwind CSS, API REST', softSkills: 'Travail en équipe, Communication', description: "Développer l'interface web de notre plateforme RH au sein d'une petite équipe produit." },
  { id: 'j2', title: 'Analyste de données', department: 'Analytique', location: 'Télétravail', type: 'CDI', level: 'Junior', status: 'active', createdAt: '2026-11-12', techSkills: 'SQL, Python, Power BI, Statistiques', softSkills: 'Curiosité, Clarté', description: 'Transformer les données de recrutement en indicateurs pour la direction.' },
  { id: 'j3', title: 'Designer UX', department: 'Design', location: 'Rabat', type: 'CDD', level: 'Senior', status: 'active', createdAt: '2026-11-20', techSkills: 'Figma, Recherche utilisateur, Design system', softSkills: 'Empathie, Animation d\'ateliers', description: "Piloter la refonte de l'expérience candidat sur le web et par e-mail." },
  { id: 'j4', title: 'Chargé de relation client', department: 'Opérations', location: 'Agadir', type: 'Temps partiel', level: 'Confirmé', status: 'archived', createdAt: '2026-09-02', techSkills: 'CRM, Reporting', softSkills: 'Écoute, Négociation', description: "Accompagner l'intégration des nouveaux comptes clients." },
];

const c = (id: string, name: string, jobId: string, appliedAt: string, skills: string, education: string, experience: string, cvText: string): Candidate =>
  ({ id, name, email: `${name.toLowerCase().replace(/[^a-z]+/g, '.')}@mail.com`, phone: '+212 6 12 34 56 78', jobId, appliedAt, skills, education, experience, cvText });

export const candidates: Candidate[] = [
  c('c1', 'Salma Benali', 'j1', '2026-11-18', 'React, TypeScript, Jest, Git', 'Licence en informatique, 2025', 'Stage de 6 mois, tableau de bord e-commerce', "Stagiaire frontend dans une start-up e-commerce à Casablanca. Tableau de bord d'administration en React et TypeScript. Projet de fin d'études sur l'accessibilité des formulaires."),
  c('c2', 'Youssef El Idrissi', 'j1', '2026-11-19', 'React, JavaScript, CSS, Node.js', 'DUT Développement web, 2024', 'Développeur freelance, 2 ans', 'Freelance : sites WordPress et React pour des commerces locaux. À l\'aise en JavaScript, TypeScript limité.'),
  c('c3', 'Imane Tazi', 'j1', '2026-11-21', 'HTML, CSS, bases de React', 'Bootcamp, 2026', 'Deux projets personnels', 'Diplômée de bootcamp avec un portfolio de deux projets React.'),
  c('c4', 'Omar Lahlou', 'j2', '2026-11-22', 'SQL, Python, Power BI', 'Master Data Science, 2026', 'Stage data de 4 mois', 'Étudiant en master, stage de création de rapports Power BI sur des données de ventes.'),
  c('c5', 'Hajar Amrani', 'j2', '2026-11-23', 'Excel, SQL', 'Licence en statistiques, 2025', 'Analyste junior, 1 an', 'Analyste junior dans une entreprise de logistique (Excel et SQL).'),
  c('c6', 'Reda Chraibi', 'j1', '2026-11-26', 'Vue, JavaScript', 'Diplôme d\'ingénieur, 2023', 'Développeur, 3 ans', 'Développeur Vue en transition vers React.'),
  c('c7', 'Nora Skalli', 'j3', '2026-12-01', 'Figma, Recherche utilisateur', 'Diplôme de design, 2019', 'Designer produit, 6 ans', 'Designer produit senior, recherche et design system.'),
  c('c8', 'Lina Berrada', 'j1', '2026-12-03', 'React, Redux', 'Licence en informatique, 2024', 'Développeuse junior, 1 an', 'Développeuse React junior.'),
];

// Fabrique un entretien terminé à partir de réponses écrites : questions, notes et rapport sont calculés par mockAI.
function completed(id: string, cid: string, date: string, answers: string[]): Interview {
  const cand = candidates.find((x) => x.id === cid)!;
  const job = jobs.find((x) => x.id === cand.jobId)!;
  const questions = mockQuestions(cand, job).map((q, i) => {
    const w = { ...q, answer: answers[i] };
    return { ...w, ...mockEvaluate(w, job) };
  });
  return { id, candidateId: cid, jobId: job.id, date, status: 'termine', questions, report: mockReport(questions) };
}

export const interviews: Interview[] = [
  completed('i1', 'c1', '2026-11-24', [
    "Pendant mon stage de six mois, j'ai développé un tableau de bord React et TypeScript pour une boutique en ligne. J'y ai travaillé en équipe avec un designer et un développeur backend, ce qui m'a préparée à un poste de développeur frontend.",
    "J'ai utilisé React avec TypeScript pour un tableau de 2000 lignes. La difficulté était la lenteur d'affichage : j'ai mémorisé les composants, déplacé l'état au plus près et utilisé la virtualisation, ce qui a réduit le temps de rendu de 900 ms à moins de 200 ms.",
    "Je reproduis d'abord le problème, je lis la documentation et les messages d'erreur, puis j'isole la cause avec des tests. Par exemple, une erreur d'API REST venait d'un format de date ; j'ai ajouté une validation et un test.",
    "Avec le designer, nous n'étions pas d'accord sur un formulaire. J'ai préparé deux versions, nous les avons testées avec cinq collègues et gardé la plus claire. La communication a évité un conflit.",
  ]),
  completed('i2', 'c2', '2026-11-25', [
    "Je suis développeur freelance depuis deux ans et j'ai livré une dizaine de sites en React pour des clients. J'ai l'habitude de tenir les délais.",
    "J'ai utilisé React pour une boutique locale. Je type les props avec des interfaces, et parfois any quand la forme des données est floue.",
    "Je cherche l'erreur dans la console puis sur internet, et je teste des solutions jusqu'à ce que cela marche.",
    "Face à un délai serré, je liste ce dont le client a vraiment besoin, je le livre d'abord et je planifie le reste.",
  ]),
  completed('i3', 'c3', '2026-11-27', [
    "Je veux progresser dans une équipe où je peux apprendre de développeurs seniors et être utile aux utilisateurs.",
    "J'ai fait un projet React de gestion de tâches avec Tailwind CSS. Le plus difficile était la gestion de l'état.",
    "Quand une API REST échoue, j'affiche un message à l'utilisateur. Je n'ai pas encore travaillé les nouvelles tentatives.",
    "Pendant le bootcamp, mon groupe avait des retards ; j'ai proposé un point quotidien de dix minutes.",
  ]),
  completed('i4', 'c4', '2026-11-28', [
    "Mon stage de quatre mois consistait à créer des rapports Power BI sur des ventes, avec des requêtes SQL pour préparer les données, ce qui correspond au poste d'analyste.",
    "J'ai nettoyé une base de ventes en SQL et en Python, puis construit un tableau de bord Power BI. La difficulté était la présence de doublons clients, que j'ai détectés par adresse e-mail normalisée.",
    "Je vérifie d'abord les données, je reformule la question métier puis je teste une hypothèse avec des statistiques simples avant de présenter le résultat.",
    "J'ai présenté une baisse surprenante des ventes à la direction avec un seul graphique et une phrase claire sur l'action à mener ; la clarté a permis une décision rapide.",
  ]),
  { id: 'i5', candidateId: 'c5', jobId: 'j2', date: '2026-11-29', status: 'interrompu',
    questions: mockQuestions(candidates[4], jobs[1]).slice(0, 2).map((q, i) => (i === 0 ? { ...q, answer: "Je travaille avec Excel et SQL depuis un an en logistique." } : q)) },
  { id: 'i6', candidateId: 'c6', jobId: 'j1', date: '2026-12-02', status: 'invite', questions: [] },
];

export const activities = [
  { text: 'Rapport d\'évaluation généré pour Omar Lahlou', time: 'Il y a 2 h' },
  { text: "Invitation à l'entretien envoyée à Reda Chraibi", time: 'Hier' },
  { text: 'Nouveau candidat ajouté : Lina Berrada', time: 'Hier' },
  { text: 'Entretien terminé par Imane Tazi', time: 'Il y a 3 jours' },
  { text: 'Entretien interrompu : Hajar Amrani', time: 'Il y a 4 jours' },
];
