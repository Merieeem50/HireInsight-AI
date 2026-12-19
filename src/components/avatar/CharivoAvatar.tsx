import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import type { Charivo as CharivoInstance, RenderManager } from '@charivo/core';
import type { Live2DRenderer } from '@charivo/render-live2d';
import { AvatarAction, HARU_ACTIONS } from './avatarMotions';

export type CharivoAvatarHandle = {
  speak(text: string): Promise<void>;
  stopSpeaking(): Promise<void>;
};

type Props = {
  action: AvatarAction;
  className?: string;
  onSpeechReady?: (error: Error | null) => void;
};

const HARU_CHARACTER = {
  id: 'Haru',
  name: 'Haru',
  description: 'A warm, professional interviewer.',
  personality: 'Speak clearly in English and read the interview prompt exactly as provided.',
  voice: { rate: 0.95, pitch: 1, volume: 1 },
};

const CharivoAvatar = forwardRef<CharivoAvatarHandle, Props>(function CharivoAvatar(
  { action, className = '', onSpeechReady },
  ref,
) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<Live2DRenderer | null>(null);
  const charivoRef = useRef<CharivoInstance | null>(null);
  const speechAvailableRef = useRef(false);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useImperativeHandle(ref, () => ({
    async speak(text) {
      const charivo = charivoRef.current;
      if (!charivo || !speechAvailableRef.current) {
        throw new Error('The Charivo voice is not ready yet. Please try again in a moment.');
      }
      const performance = charivo.perform({ text, origin: 'hireinsight-interview' });
      const result = await performance.done;
      if (result.status === 'failed') {
        throw result.error ?? new Error('Charivo speech playback failed.');
      }
    },
    async stopSpeaking() {
      await charivoRef.current?.interrupt();
    },
  }), []);

  useEffect(() => {
    let disposed = false;
    let manager: RenderManager | null = null;
    let renderer: Live2DRenderer | null = null;
    let charivo: CharivoInstance | null = null;

    async function initialize() {
      const canvas = canvasRef.current;
      if (!canvas) return;
      try {
        const [{ createLive2DRenderer }, { createRenderManager }, { createCharivo }] = await Promise.all([
          import('@charivo/render-live2d'),
          import('@charivo/render'),
          import('@charivo/core'),
        ]);
        if (disposed) return;

        renderer = createLive2DRenderer({ canvas });
        manager = createRenderManager(renderer, { canvas, mouseTracking: 'document' });
        rendererRef.current = renderer;

        await manager.initialize();
        if (disposed) return;
        await manager.loadModel('/live2d/Haru/Haru.model3.json');
        if (disposed) return;

        renderer.setGazeOrigin({ x: 0.499, y: 0.143 });
        charivo = createCharivo({ renderer: manager, character: HARU_CHARACTER });
        charivoRef.current = charivo;

        try {
          const [{ createTTSManager }, { createWebTTSPlayer }] = await Promise.all([
            import('@charivo/tts'),
            import('@charivo/tts/web'),
          ]);
          if (disposed) return;
          const player = createWebTTSPlayer();
          const findEnglishVoice = () => window.speechSynthesis.getVoices()
            .find((voice) => voice.lang.toLowerCase().startsWith('en'));
          let englishVoice = findEnglishVoice();
          if (!englishVoice) {
            await new Promise<void>((resolve) => {
              let timeout: number;
              const finish = () => {
                window.clearTimeout(timeout);
                window.speechSynthesis.removeEventListener('voiceschanged', finish);
                resolve();
              };
              timeout = window.setTimeout(finish, 1200);
              window.speechSynthesis.addEventListener('voiceschanged', finish, { once: true });
            });
            if (disposed) return;
            englishVoice = findEnglishVoice();
          }
          if (englishVoice) player.setVoice(englishVoice.name);
          charivo.attachTTS(createTTSManager(player));
          speechAvailableRef.current = true;
          onSpeechReady?.(null);
        } catch (error) {
          console.error('Failed to initialize Charivo speech playback.', error);
          if (!disposed) onSpeechReady?.(error instanceof Error ? error : new Error('Could not initialize Charivo speech playback.'));
        }

        if (!disposed) {
          setStatus('ready');
        }
      } catch (error) {
        if (disposed) return;
        console.error('Failed to initialize the Charivo interviewer.', error);
        setStatus('error');
        onSpeechReady?.(error instanceof Error ? error : new Error('Could not initialize the Charivo interviewer.'));
        if (manager && !charivo) {
          void manager.destroy().catch((disposeError: unknown) => {
            console.error('Failed to dispose the Charivo renderer after initialization failed.', disposeError);
          });
        }
      }
    }

    void initialize();
    return () => {
      disposed = true;
      rendererRef.current = null;
      charivoRef.current = null;
      speechAvailableRef.current = false;
      if (charivo) {
        void charivo.dispose().catch((error: unknown) => {
          console.error('Failed to dispose the Charivo interviewer.', error);
        });
      } else if (manager) {
        void manager.destroy().catch((error: unknown) => {
          console.error('Failed to dispose the Charivo renderer.', error);
        });
      }
    };
  }, [onSpeechReady]);

  useEffect(() => {
    const renderer = rendererRef.current;
    if (!renderer || status !== 'ready') return;
    const mapped = HARU_ACTIONS[action];
    if (mapped.expression) renderer.playExpression(mapped.expression);
    if (mapped.motion) renderer.playMotionByGroup(mapped.motion.group, mapped.motion.index, {
      muteSound: true,
      priority: action === 'thinking' ? 'force' : 'normal',
    });
  }, [action, status]);

  return (
    <div className={`charivo-avatar ${className}`}>
      <canvas ref={canvasRef} aria-label="Animated interviewer avatar" />
      {status === 'loading' && <div className="avatar-state">Loading interviewer…</div>}
      {status === 'error' && <div className="avatar-state error">Avatar unavailable</div>}
    </div>
  );
});

export default CharivoAvatar;
