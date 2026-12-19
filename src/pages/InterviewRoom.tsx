// INTERFACE CANDIDAT : /entretien/:id (lien personnel). Une question à la fois, une relance maximum par question.
import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useData } from '../hooks/useData';
import { AI_MODE, evaluateCandidateAnswer, generateFinalReport, generateFollowUpQuestion, generateInterviewQuestions } from '../services/aiService';
import type { QuestionItem } from '../types';
import Button from '../components/common/Button';
import CharivoAvatar, { type CharivoAvatarHandle } from '../components/avatar/CharivoAvatar';
import type { AvatarAction } from '../components/avatar/avatarMotions';
import { useInterviewVoice } from '../hooks/useInterviewVoice';

export default function InterviewRoom() {
  const { id } = useParams();
  const { interviews, candidates, jobs, saveInterview } = useData();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [voiceError, setVoiceError] = useState('');
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [avatarVoiceReady, setAvatarVoiceReady] = useState(false);
  const [avatarAction, setAvatarAction] = useState<AvatarAction>('greeting');
  const avatarRef = useRef<CharivoAvatarHandle>(null);
  const voice = useInterviewVoice();
  const handleSpeechReady = useCallback((speechError: Error | null) => {
    if (speechError) {
      setAvatarVoiceReady(false);
      setVoiceError(speechError.message);
    } else {
      setAvatarVoiceReady(true);
    }
  }, []);
  const iv = interviews.find((i) => i.id === id);
  const cand = candidates.find((c) => c.id === iv?.candidateId);
  const job = jobs.find((j) => j.id === iv?.jobId);
  const isDone = (q: QuestionItem) => !!q.answer && (!q.followUp || !!q.followUp.answer);
  const current = iv?.questions.find((q) => !isDone(q));
  const number = iv?.questions.findIndex((q) => q === current) ?? -1;
  const activePrompt = current
    ? current.answer ? current.followUp?.text ?? '' : current.text
    : '';
  const isLegacyUnansweredMockInterview = AI_MODE === 'mock'
    && iv?.status === 'en_cours'
    && iv.questions.length === 4
    && iv.questions.every((question) => !question.answer && !question.followUp)
    && iv.questions[0]?.text.startsWith('Vous postulez au poste de ');

  useEffect(() => {
    const previousLanguage = document.documentElement.lang;
    document.documentElement.lang = 'en';
    return () => { document.documentElement.lang = previousLanguage; };
  }, []);

  useEffect(() => {
    if (!iv) return;
    if (iv.status === 'invite') setAvatarAction('greeting');
    if (iv.status === 'termine') setAvatarAction('goodbye');
  }, [iv?.status]);

  useEffect(() => {
    if (!isLegacyUnansweredMockInterview || !iv || !cand || !job) return;
    let active = true;
    void generateInterviewQuestions(cand, job).then((questions) => {
      if (active) saveInterview({ ...iv, questions });
    }).catch((e: unknown) => {
      if (active) setError(e instanceof Error ? e.message : 'Could not update this interview to English.');
    });
    return () => { active = false; };
  }, [isLegacyUnansweredMockInterview, iv?.id, cand?.id, job?.id, saveInterview]);

  useEffect(() => {
    if (!voiceEnabled || !avatarVoiceReady || iv?.status !== 'en_cours' || !activePrompt) return;
    setAvatarAction('asking');
    void avatarRef.current?.speak(activePrompt).catch((e: unknown) => {
      setVoiceError(e instanceof Error ? e.message : 'Text-to-speech failed.');
    });
  }, [activePrompt, avatarVoiceReady, iv?.status, voiceEnabled]);

  if (!iv || !cand || !job) return <div className="room"><div className="card">This interview link is invalid or has expired.</div></div>;

  async function start() {
    setBusy(true); setError('');
    setAvatarAction('thinking');
    try {
      const questions = await generateInterviewQuestions(cand!, job!);
      saveInterview({ ...iv!, status: 'en_cours', questions });
      setAvatarAction('asking');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not prepare the interview.');
      setAvatarAction('neutral');
    }
    setBusy(false);
  }

  async function disableVoice() {
    setVoiceError('');
    if (voice.isRecording) {
      try {
        const transcript = await voice.stopListening();
        if (transcript) setText((existing) => `${existing}${existing ? ' ' : ''}${transcript}`);
      } catch (e) {
        setVoiceError(e instanceof Error ? e.message : 'Could not stop microphone recording.');
      }
    }
    setVoiceEnabled(false);
    try {
      await avatarRef.current?.stopSpeaking();
    } catch (e) {
      setVoiceError(e instanceof Error ? e.message : 'Could not stop interviewer speech.');
    }
  }

  async function quitInterview() {
    await disableVoice();
    saveInterview({ ...iv!, status: 'interrompu' });
  }

  async function enableVoice() {
    setVoiceError('');
    try {
      await voice.initialize();
      setVoiceEnabled(true);
    } catch (e) {
      setVoiceError(e instanceof Error ? e.message : 'Could not enable voice mode.');
    }
  }

  async function recordAnswer() {
    setVoiceError('');
    try {
      if (!voice.isRecording) {
        await avatarRef.current?.stopSpeaking();
        setAvatarAction('listening');
        await voice.startListening();
      } else {
        const transcript = await voice.stopListening();
        if (!transcript) {
          setVoiceError('No speech was recognized. Try again or type your answer.');
          return;
        }
        setText((existing) => `${existing}${existing ? ' ' : ''}${transcript}`);
        setAvatarAction('thinking');
      }
    } catch (e) {
      setVoiceError(e instanceof Error ? e.message : 'Speech recognition failed.');
      setAvatarAction('neutral');
    }
  }

  async function replayQuestion() {
    setVoiceError('');
    setAvatarAction('asking');
    try {
      await avatarRef.current?.speak(activePrompt);
    } catch (e) {
      setVoiceError(e instanceof Error ? e.message : 'Text-to-speech failed.');
    }
  }

  async function submit() {
    if (!current || !text.trim()) return;
    setBusy(true); setError('');
    setAvatarAction('thinking');
    try {
      let upd: QuestionItem;
      if (!current.answer) { // réponse à la question principale -> relance éventuelle (une seule)
        upd = { ...current, answer: text.trim() };
        const fu = await generateFollowUpQuestion(current.text, text.trim());
        if (fu) upd.followUp = { text: fu };
      } else { // réponse à la relance
        upd = { ...current, followUp: { ...current.followUp!, answer: text.trim() } };
      }

      if (isDone(upd)) upd = { ...upd, ...(await evaluateCandidateAnswer(upd, job!)) };
      const questions = iv!.questions.map((q) => (q.id === upd.id ? upd : q));
      if (questions.every(isDone)) {
        saveInterview({ ...iv!, questions, status: 'termine', report: await generateFinalReport(questions) });
        setAvatarAction('goodbye');
      } else {
        saveInterview({ ...iv!, questions });
        setAvatarAction(current.answer ? 'asking' : 'positive');
      }
      setText('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not process your answer.');
      setAvatarAction('neutral');
    }
    setBusy(false);
  }

  return (
    <div className="room">
      <div className="logo"><img src="/logo.svg" alt="" />HireInsight AI</div>
      <div className="interview-stage">
        <CharivoAvatar ref={avatarRef} action={avatarAction} className="interview-avatar" onSpeechReady={handleSpeechReady} />
        <div className="card interview-content">
        {iv.status === 'invite' && (<>
          <h1>Interview for: {job.title}</h1>
          <p>Hello {cand.name.split(' ')[0]}, this interview takes about 15 minutes. You’ll receive questions one at a time, tailored to your CV and the role. A follow-up question may be asked when clarification is needed. You can type your answers or use voice mode.</p>
          <p className="mut">Voice answers are transcribed by your browser and added to the text field for review. Only the submitted text is saved with the interview.</p>
          <p className="mut">Your answers are analyzed by AI to produce an indicative score. The recruiter makes the final decision.</p>
          <Button variant="primary" disabled={busy} onClick={start}>{busy ? 'Preparing…' : 'Start interview'}</Button>
        </>)}
        {iv.status === 'en_cours' && current && (<>
          <div className="row sp"><span className="mut">Question {number + 1} of {iv.questions.length}</span><Button small variant="danger" onClick={quitInterview}>Leave interview</Button></div>
          <div className="bar" style={{ margin: '6px 0 12px' }}><i style={{ width: `${(number / iv.questions.length) * 100}%` }} /></div>
          {current.answer && <p className="mut">Your answer: “{current.answer}”</p>}
          <h2 style={{ fontSize: 15 }}>{current.answer ? `Follow-up question: ${current.followUp?.text}` : current.text}</h2>
          <div className="row voice-controls">
            {!voiceEnabled
              ? <Button small onClick={enableVoice}>Enable voice mode</Button>
              : <Button small onClick={disableVoice}>Turn off voice mode</Button>}
            {voiceEnabled && <Button small onClick={replayQuestion}>Repeat question</Button>}
            {voiceEnabled && voice.canListen && <Button small disabled={busy} onClick={recordAnswer}>{voice.isRecording ? 'Stop recording' : 'Answer by voice'}</Button>}
          </div>
          {voiceEnabled && <p className="mut voice-hint">{avatarVoiceReady ? 'The interviewer reads each question aloud.' : 'Preparing the interviewer voice…'} {voice.canListen ? 'Your spoken answer is transcribed here. Review it before submitting.' : 'Speech recognition is not available in this browser.'} You can also type your answer.</p>}
          {voiceError && <div className="err" role="alert">{voiceError}</div>}
          <textarea rows={6} style={{ margin: '10px 0' }} value={text} onChange={(e) => { setText(e.target.value); if (e.target.value.trim()) setAvatarAction('listening'); }} placeholder="Type your answer here…" />
          {error && <div className="err">{error}</div>}
          <Button variant="primary" disabled={busy || !text.trim()} onClick={submit}>{busy ? 'Analyzing…' : 'Submit answer'}</Button>
        </>)}
        {iv.status === 'termine' && <><h1>Thank you, {cand.name.split(' ')[0]}!</h1><p>Your interview is complete. The recruiter will follow up with you. You may close this page.</p></>}
        {iv.status === 'interrompu' && <><h1>Interview ended</h1><p>This interview was ended early. Contact the recruiter if you need a new link.</p></>}
        </div>
      </div>
    </div>
  );
}
