
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { VideoScript, VideoObjective, CharacterBible, Environment, Project } from "../types";

export class GeminiService {
  private static getAI() {
    return new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  static async generateScript(prompt: string, language: string = 'pt-BR'): Promise<VideoScript> {
    const ai = this.getAI();
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: `Transforme o seguinte briefing em um roteiro técnico de vídeo vertical (9:16) de 60 segundos com exatamente 8 cenas. O tom deve ser profissional e cinematográfico. Briefing: "${prompt}". Idioma: ${language}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            logline: { type: Type.STRING },
            objetivo: { type: Type.STRING, enum: Object.values(VideoObjective) },
            tom: { type: Type.STRING },
            cta_opcional: { type: Type.STRING, nullable: true },
            idioma: { type: Type.STRING },
            scenes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  scene: { type: Type.NUMBER },
                  duration_sec: { type: Type.NUMBER },
                  camera: { type: Type.STRING },
                  action: { type: Type.STRING },
                  dialogue: { type: Type.STRING },
                  expression: { type: Type.STRING },
                  on_screen_text: { type: Type.STRING, nullable: true },
                },
                required: ["scene", "duration_sec", "camera", "action", "dialogue", "expression"]
              }
            }
          },
          required: ["logline", "objetivo", "tom", "idioma", "scenes"]
        }
      }
    });

    return JSON.parse(response.text);
  }

  static async refineCharacterDescription(description: string): Promise<string> {
    const ai = this.getAI();
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: `Atue como um especialista em engenharia de prompts para geração de imagens ultra-realistas. Melhore a seguinte descrição de DNA Facial para um personagem, tornando-a técnica, detalhada e focada em realismo absoluto (textura de pele, detalhes dos olhos, iluminação facial natural). Mantenha a essência original mas aperfeiçoe para máxima qualidade. Descrição: "${description}"`,
    });
    return response.text || description;
  }

  static async generatePreviewImage(description: string, referenceImage?: { data: string, mimeType: string }): Promise<string> {
    const ai = this.getAI();
    
    // Improved prompt to discourage conversational filler and focus on generation
    const fullPrompt = `IMAGE_GENERATION_TASK: Create an ultra-realistic 8k professional portrait based on this DNA: ${description}. DO NOT RESPOND WITH TEXT. ONLY GENERATE THE IMAGE.`;
    
    const parts: any[] = [{ text: fullPrompt }];
    if (referenceImage) {
      parts.unshift({
        inlineData: {
          data: referenceImage.data,
          mimeType: referenceImage.mimeType
        }
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts },
      config: { imageConfig: { aspectRatio: "9:16" } }
    });

    if (!response.candidates || response.candidates.length === 0) {
      throw new Error("A geração foi bloqueada. Tente ajustar a descrição do DNA.");
    }

    // Prioritize finding the image part across all candidates and parts
    for (const candidate of response.candidates) {
      if (candidate.content && candidate.content.parts) {
        for (const part of candidate.content.parts) {
          if (part.inlineData) {
            return `data:image/png;base64,${part.inlineData.data}`;
          }
        }
      }
    }

    // If we reach here, we found text but no image. 
    // Usually this is the "Sure, here is an image" filler without the actual binary.
    throw new Error("O modelo não incluiu os dados da imagem na resposta. Tente simplificar a descrição ou clicar em 'Gerar' novamente.");
  }

  static async refineCharacterImage(currentImageBase64: string, feedback: string): Promise<string> {
    const ai = this.getAI();
    
    const cleanBase64 = currentImageBase64.includes('base64,') 
      ? currentImageBase64.split('base64,')[1] 
      : currentImageBase64;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: cleanBase64,
              mimeType: 'image/png'
            }
          },
          { text: `TASK: Modify this specific image based on: "${feedback}". CRITICAL: Maintain 100% identity and clothing consistency. Return ONLY the new generated image part. NO TEXT EXPLANATION.` }
        ]
      },
      config: { imageConfig: { aspectRatio: "9:16" } }
    });

    for (const candidate of response.candidates || []) {
      for (const part of candidate.content.parts || []) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }

    throw new Error("Não foi possível processar o ajuste visual. Tente um comando mais direto.");
  }

  static async generateSceneVideo(prompt: string, characterRef?: string, envRef?: string): Promise<string> {
    if (window.aistudio && !(await window.aistudio.hasSelectedApiKey())) {
      await window.aistudio.openSelectKey();
    }

    const ai = this.getAI();
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt,
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: '9:16'
      }
    });

    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    const blob = await response.blob();
    return URL.createObjectURL(blob);
  }

  static async generateSpeech(text: string, voiceName: string, personalityDescription?: string): Promise<string> {
    const ai = this.getAI();
    
    // Include personality description in the TTS prompt to influence the model's output tone
    const ttsPrompt = personalityDescription 
      ? `Voice Personality: ${personalityDescription}. Text to say: ${text}`
      : text;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: ttsPrompt }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voiceName },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) throw new Error("A geração de áudio falhou.");
    return `data:audio/wav;base64,${base64Audio}`; 
  }
}
