# HireInsight AI — Tableau de bord recruteur (PFE)

Application React + TypeScript (Vite) en français, avec un petit backend Express prêt pour OpenAI.
Par défaut l'IA est **simulée** (mode mock) : aucune clé ni paiement nécessaire.

## Installation et lancement
Node.js 22 ou supérieur est requis par les adaptateurs vocaux Charivo.

```bash
npm install
npm run dev        # interface sur http://localhost:5173
```
Les données de démonstration sont enregistrées dans le navigateur (localStorage). Pour les réinitialiser : vider le stockage du site.

## Tester le parcours candidat
1. Page **Entretiens** → « Inviter un candidat » : choisissez l'offre, puis un candidat sans entretien (ex. Lina Berrada), « Créer l'invitation ».
2. Ouvrez le lien (ou « Ouvrir l'entretien »), cliquez « Commencer », répondez aux 4 questions. Une réponse courte déclenche UNE relance.
3. À la fin, le rapport apparaît dans **Entretiens → Détails** et **Rapports**.

## Passer à l'IA réelle (OpenAI)
1. `cp .env.example .env` et mettez `VITE_AI_MODE=real` (aucune clé ici : ce fichier est visible par le navigateur).
2. `cp backend/.env.example backend/.env` et renseignez `OPENAI_API_KEY=` **dans ce fichier uniquement**.
3. `npm run server` (port 3001) dans un second terminal, puis relancez `npm run dev`.

## Structure et responsabilités
| Je veux modifier… | Fichier |
|---|---|
| Le menu latéral | `src/layouts/Sidebar.tsx` |
| La barre du haut (recherche, titre) | `src/layouts/Header.tsx` |
| Les routes / URLs | `src/App.tsx` |
| Les statistiques et graphiques du tableau de bord | `src/pages/Dashboard.tsx` (bloc `stats`) |
| Les offres (liste, actions) / leur formulaire | `src/pages/Jobs.tsx` / `src/components/jobs/JobForm.tsx` |
| Les candidats / leur formulaire / leur fiche | `src/pages/Candidates.tsx`, `components/candidates/CandidateForm.tsx`, `pages/CandidateProfile.tsx` |
| Les invitations | `src/components/interviews/InvitationPanel.tsx` |
| Candidate interview (written answers and optional voice mode; English) | `src/pages/InterviewRoom.tsx` |
| Les questions simulées et la notation simulée | `src/services/mockAI.ts` |
| Le choix mock / réel et les 4 fonctions IA | `src/services/aiService.ts` |
| Les consignes (prompts) envoyées à OpenAI | `backend/controllers/aiController.ts` |
| La clé OpenAI | `backend/.env` |
| La page de résultat d'un entretien | `src/pages/InterviewResult.tsx` + `src/components/reports/ReportView.tsx` |
| Comparaison des candidats (une seule offre) | `src/pages/Comparison.tsx` |
| Les données de démonstration | `src/data/mockData.ts` |
| Les types (Job, Candidate, Interview…) | `src/types/index.ts` |
| Les couleurs et styles | `src/index.css` (variables en haut) |
| Le stockage (à remplacer par une vraie base) | `src/services/storage.ts` et `*Service.ts` |

## Limites de cette version
CV collé en texte (pas de PDF), pas de connexion recruteur, pas d'envoi d'e-mail, pas de conversation vocale en continu, stockage local au navigateur. Le mode vocal utilise les fonctions Web Speech du navigateur lorsque disponibles.
Le recruteur reste seul décideur : l'IA ne fait que donner un score indicatif.

## Intégration Charivo

### Modèle et avatar
Le projet utilise le modèle Live2D **Haru** fourni par la démonstration Charivo. Les fichiers sont copiés dans `public/live2d/Haru/`. Le renderer utilisé est `@charivo/render-live2d` avec `@charivo/render`.

The candidate interview is in English; recruiter pages remain in French. Optional voice mode speaks questions through Charivo's TTS manager and the browser's speech synthesis, selecting an installed English voice when available. Charivo's Web Speech lip-sync simulator drives Haru's mouth through its event bus while speech plays. Spoken answers use browser speech recognition and are transcribed into the existing text field for review before submission. Written answers remain available. No API key is needed for browser voice or mock AI mode. Speech recognition requires a supported browser (usually Chrome or Edge), microphone permission, and may need an internet connection depending on the browser. Recognition is provided by the browser; the app does not send audio to its backend.

Le composant React principal est `src/components/avatar/CharivoAvatar.tsx`. Les mappings vérifiés des expressions et animations sont centralisés dans `src/components/avatar/avatarMotions.ts`.

| Événement d'entretien | Expression Haru | Mouvement Haru |
|---|---|---|
| Ouverture | F01 (sourire doux) | TapBody 0 |
| Question | F05 (sourire éclatant) | TapBody 2 |
| Candidat écrit | F01 | Idle 1 |
| Analyse | F08 (impassible) | TapBody 3 |
| Réponse positive | F02 (joyeux) | TapBody 1 |
| Fin | F01 | TapBody 0 |

### Intégration effective

**Réutilisé sans modification :**
- `@charivo/render-live2d` : renderer WebGL Live2D/Cubism.
- `@charivo/render` : gestionnaire de rendu, cycle de vie, tracking souris et transitions.
- `@charivo/core` et `@charivo/tts` : orchestration des performances vocales et connexion entre le TTS et les événements de lip-sync du renderer.
- `@charivo/stt/web` et `@charivo/tts/web` : reconnaissance et synthèse vocale du navigateur, sans clé API.
- `public/live2d/Haru/` : modèle `.moc3`, textures, expressions F01-F08, motions Idle/TapBody et fichiers associés.
- Licence et notices Live2D/Cubism copiées dans `public/`.

**Réutilisé avec modifications :**
- `src/components/avatar/CharivoAvatar.tsx` : adaptation React avec canvas ref, chargement dynamique, cycle de vie, responsive et gestion d'erreurs.
- `src/components/avatar/avatarMotions.ts` : nouveau catalogue d'événements HireInsight associé aux IDs réels du modèle Haru.
- `src/pages/InterviewRoom.tsx` : avatar intégré à l'interface existante, réactions aux étapes et progression.
- `src/index.css` : mise en page responsive légère autour de l'avatar.

**Non intégré dans cette version :**
- `@charivo/llm` et `@charivo/realtime` : pas de conversation vocale en continu; les entretiens gardent leurs étapes contrôlées par HireInsight.
- Les fournisseurs OpenAI/Gemini de `@charivo/tts` et `@charivo/stt` : ils nécessitent des clés/services payants; seuls leurs adaptateurs Web Speech sans clé sont utilisés.
- `@charivo/render-iki` : aucun modèle Iki n'est nécessaire puisque Haru Live2D est disponible.
- Avatar tool-calling / directeur IA autonome : remplacé par des réactions déterministes déclenchées par les événements d'entretien.

Note : the browser voice uses Charivo's simulated, text-timed lip-sync rather than audio-derived phoneme tracking. The OpenAI/Gemini TTS and STT providers and `@charivo/realtime` are not integrated.

### Fichiers de contrôle
- Avatar : `src/components/avatar/CharivoAvatar.tsx`
- Animations : `src/components/avatar/avatarMotions.ts`
- Réactions d'entretien : `src/pages/InterviewRoom.tsx`
- Questions IA : `src/services/aiService.ts` et `backend/controllers/aiController.ts`
- Évaluation : `src/services/aiService.ts` et `backend/controllers/aiController.ts`
- Backend/OpenAI sécurisé : `backend/`

### Licence
Le code Charivo (`@charivo/render`) est MIT. Le renderer Live2D contient aussi Cubism Core et le framework Cubism sous des licences Live2D distinctes. Les modèles d'exemple Haru sont © Live2D Inc. sous la Live2D Free Material License et nécessitent l'acceptation des conditions propres au modèle. Les attributions/notices sont conservées dans `public/`. Vérifier les licences et l'accord de publication Cubism applicable avant de distribuer l'application.
