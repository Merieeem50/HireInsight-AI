import { useCallback, useEffect, useRef, useState } from 'react';
import type { createWebSTTTranscriber } from '@charivo/stt/web';

type WebTranscriber = ReturnType<typeof createWebSTTTranscriber>;

export function useInterviewVoice() {
  const transcriberRef = useRef<WebTranscriber | null>(null);
  const initializedRef = useRef(false);
  const canListenRef = useRef(false);
  const [isRecording, setIsRecording] = useState(false);
  const [canListen, setCanListen] = useState(false);

  const initialize = useCallback(async () => {
    if (initializedRef.current) return canListenRef.current;
    const { createWebSTTTranscriber, isWebSTTSupported } = await import('@charivo/stt/web');
    const supported = isWebSTTSupported();
    transcriberRef.current = supported ? createWebSTTTranscriber() : null;
    initializedRef.current = true;
    canListenRef.current = supported;
    setCanListen(supported);
    return supported;
  }, []);

  const startListening = useCallback(async () => {
    await initialize();
    const transcriber = transcriberRef.current;
    if (!transcriber) {
      throw new Error('Speech recognition is not supported by this browser. You can type your answer instead.');
    }
    await transcriber.startRecording({ language: 'en-US' });
    setIsRecording(true);
  }, [initialize]);

  const stopListening = useCallback(async () => {
    const transcriber = transcriberRef.current;
    if (!transcriber?.isRecording()) {
      setIsRecording(false);
      throw new Error('Voice recording stopped unexpectedly. Restart it or type your answer.');
    }
    try {
      return await transcriber.stopRecording();
    } finally {
      setIsRecording(false);
    }
  }, []);

  useEffect(() => () => {
    if (transcriberRef.current?.isRecording()) {
      void transcriberRef.current.stopRecording().catch((error: unknown) => {
        console.error('Failed to stop speech recognition.', error);
      });
    }
  }, []);

  return { initialize, startListening, stopListening, isRecording, canListen };
}
