/** Browser text-to-speech; callers hide the speak button when it is unavailable. */
export function canSpeak(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

export function speak(text: string, audioUrl?: string | null) {
  if (audioUrl) {
    void new Audio(audioUrl).play().catch(() => speak(text));
    return;
  }
  if (!canSpeak()) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  utterance.rate = 0.9;
  window.speechSynthesis.speak(utterance);
}
