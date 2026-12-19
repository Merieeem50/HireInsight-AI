// Table des routes. Pour ajouter une page : créez-la dans pages/ puis ajoutez une ligne ici.
import { Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import Dashboard from './pages/Dashboard';
import Jobs from './pages/Jobs';
import Candidates from './pages/Candidates';
import CandidateProfile from './pages/CandidateProfile';
import Interviews from './pages/Interviews';
import InterviewRoom from './pages/InterviewRoom';
import InterviewResult from './pages/InterviewResult';
import Reports from './pages/Reports';
import Comparison from './pages/Comparison';
import Settings from './pages/Settings';

export default function App() {
  return (
    <Routes>
      {/* Interface candidat : sans menu recruteur */}
      <Route path="/entretien/:id" element={<InterviewRoom />} />
      {/* Interface recruteur */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/offres" element={<Jobs />} />
        <Route path="/candidats" element={<Candidates />} />
        <Route path="/candidats/:id" element={<CandidateProfile />} />
        <Route path="/entretiens" element={<Interviews />} />
        <Route path="/entretiens/:id/resultat" element={<InterviewResult />} />
        <Route path="/rapports" element={<Reports />} />
        <Route path="/comparaison" element={<Comparison />} />
        <Route path="/parametres" element={<Settings />} />
      </Route>
    </Routes>
  );
}
