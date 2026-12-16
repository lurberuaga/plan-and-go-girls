/** Idioma de la guía → código de voz del navegador (Web Speech API). */
const SPEECH_LANGS: Record<string, string> = {
  Inglés: "en-GB",
  Italiano: "it-IT",
  Francés: "fr-FR",
  Portugués: "pt-PT",
  Alemán: "de-DE",
  Checo: "cs-CZ",
  Croata: "hr-HR",
  Griego: "el-GR",
  Árabe: "ar-MA",
  Japonés: "ja-JP",
  Neerlandés: "nl-NL",
  Español: "es-ES",
};

/** Código de voz del idioma de la guía; `null` si no lo conocemos. */
export function speechLang(language: string): string | null {
  return SPEECH_LANGS[language] ?? null;
}

const norm = (value: string) => value.replace("_", "-").toLowerCase();

type VoiceLike = { lang: string };

/** La voz que mejor encaja: primero el mismo país, después el mismo idioma de otro país. */
export function pickVoice<V extends VoiceLike>(voices: readonly V[], lang: string): V | undefined {
  const wanted = norm(lang);
  const base = wanted.split("-")[0] ?? wanted;
  return voices.find((v) => norm(v.lang) === wanted) ?? voices.find((v) => norm(v.lang).split("-")[0] === base);
}

/** Lee la frase en voz alta en su idioma. Devuelve `false` si el dispositivo no puede hablar. */
export function speak(text: string, language: string): boolean {
  const lang = speechLang(language);
  if (!lang || typeof window === "undefined" || !("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") return false;
  const synth = window.speechSynthesis;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = 0.9;
  const voice = pickVoice(synth.getVoices(), lang);
  if (voice) utterance.voice = voice;
  // Si ya estaba sonando otra frase, se corta para que no se acumulen.
  synth.cancel();
  synth.speak(utterance);
  return true;
}

/** Corta la frase que esté sonando (al cambiar de idioma o salir de la pantalla). */
export function stopSpeaking(): void {
  if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
}
