import { Link } from 'react-router-dom';
import { useData } from '../hooks/useData';
import DataTable from '../components/common/DataTable';
import StatusBadge from '../components/common/StatusBadge';
import InvitationPanel from '../components/interviews/InvitationPanel';
import Button from '../components/common/Button';
import { fmtDate, statusLabel } from '../utils/format';

// Liste de tous les entretiens + création des invitations.
export default function Interviews() {
  const { interviews, candidates, jobs } = useData();
  const copy = (id: string) => navigator.clipboard?.writeText(`${window.location.origin}/entretien/${id}`).then(() => alert('Lien copié.'));
  return (
    <div>
      <InvitationPanel />
      <div className="card"><DataTable rows={interviews} rowKey={(i) => i.id} empty="Aucun entretien. Invitez un candidat ci-dessus." columns={[
        { header: 'Candidat', render: (i) => <b>{candidates.find((c) => c.id === i.candidateId)?.name}</b> },
        { header: 'Poste', render: (i) => jobs.find((j) => j.id === i.jobId)?.title },
        { header: 'Date', render: (i) => fmtDate(i.date) },
        { header: 'Questions', render: (i) => i.questions.length || '—' },
        { header: 'Statut', render: (i) => <StatusBadge label={statusLabel(i)} /> },
        { header: 'Score IA', render: (i) => i.report?.overall ?? '—' },
        { header: 'Actions', render: (i) => (
          <div className="row" style={{ gap: 4 }}>
            <Link className="btn sm" to={`/entretiens/${i.id}/resultat`}>Détails</Link>
            {(i.status === 'invite' || i.status === 'en_cours') && <><Link className="btn sm" to={`/entretien/${i.id}`} target="_blank">Ouvrir l'entretien</Link><Button small onClick={() => copy(i.id)}>Copier le lien</Button></>}
          </div>) },
      ]} /></div>
    </div>
  );
}
