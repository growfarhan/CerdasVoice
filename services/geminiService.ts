import { GoogleGenAI, Modality } from "@google/genai";
import { decodeBase64, createWavBlob } from "./audioUtils";
import { SAMPLE_RATE, AVAILABLE_VOICES } from "../constants";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    // API Key is injected via environment variable as per instructions
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      console.error("API Key not found in environment variables.");
    }
    this.ai = new GoogleGenAI({ apiKey: apiKey });
  }

  /**
   * Generates speech using one of the pre-defined voices.
   * Uses prompt engineering to achieve style variations.
   */
  async generateSpeech(text: string, voiceId: string): Promise<Blob> {
    try {
      const voiceOption = AVAILABLE_VOICES.find(v => v.id === voiceId);
      if (!voiceOption) throw new Error("Voice not found");

      // Construct the text payload. If a style prompt exists, we prepend/append it 
      // as a direction to the model, although the standard TTS model is strict,
      // we are using the TTS preview which respects basic tone modulation, 
      // or we rely on the base voice characteristics.
      
      const finalInput = voiceOption.stylePrompt 
        ? `${voiceOption.stylePrompt} Say the following: "${text}"` 
        : text;

      const response = await this.ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [
          {
            parts: [
              {
                text: finalInput,
              },
            ],
          },
        ],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName: voiceOption.baseVoice,
              },
            },
          },
        },
      });

      return this.processResponse(response);

    } catch (error) {
      console.error("Gemini TTS Error:", error);
      throw error;
    }
  }

  /**
   * Simulates Voice Cloning by using the Multimodal Flash model.
   * It takes a reference audio (base64) and the target text.
   * Note: We use gemini-2.0-flash-exp as it supports Audio In -> Audio Out via generateContent.
   * The native-audio-preview model is primarily for Live API.
   */
  async generateClonedSpeech(text: string, referenceAudioBase64: string, mimeType: string): Promise<Blob> {
    try {
      const response = await this.ai.models.generateContent({
        model: "gemini-2.0-flash-exp",
        contents: [
          {
            role: "user",
            parts: [
              {
                inlineData: {
                  mimeType: mimeType,
                  data: referenceAudioBase64
                }
              },
              {
                text: `Listen to the voice in the audio file. Repeat the following text using the EXACT same voice, tone, pitch, and speed as the speaker in the audio file: "${text}"`
              }
            ]
          }
        ],
        config: {
          responseModalities: [Modality.AUDIO],
        },
      });

      return this.processResponse(response);

    } catch (error) {
      console.error("Gemini Clone Error:", error);
      throw error;
    }
  }

  private processResponse(response: any): Blob {
    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

    if (!base64Audio) {
      throw new Error("No audio data received from Gemini API.");
    }

    // Convert Base64 to Raw PCM Bytes
    const pcmBytes = decodeBase64(base64Audio);

    // Convert Raw PCM to WAV Blob (playable and downloadable)
    const wavBlob = createWavBlob(pcmBytes, SAMPLE_RATE);

    return wavBlob;
  }
}

export const geminiService = new GeminiService();
