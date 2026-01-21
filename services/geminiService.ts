
import { GoogleGenAI, Type } from "@google/genai";
import { Term, HealthArea, PhraseExplanation, BodyPart, BodySystem, Symptom } from "../types";

export type ImageSize = "1K" | "2K" | "4K";

// Use gemini-3-pro-image-preview for high quality anatomy images as per guidelines
export async function generateAnatomyImage(partName: string, size: ImageSize = "1K"): Promise<string | null> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: {
        parts: [
          {
            text: `High-definition medical anatomical diagram of the ${partName}. Clinical style, highly detailed, professional medical illustration, white background, clear labels, hyper-realistic, sharp focus on internal structures.`,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
          imageSize: size
        }
      }
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Error generating anatomy image:", error);
    // Bubble up error to handle "Requested entity was not found" in the UI
    throw error;
  }
}

// Veo video generation with proper polling and API key usage
export async function generateVeoVideo(imageBase64: string, prompt: string, aspectRatio: "16:9" | "9:16" = "16:9"): Promise<string | null> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt,
      image: {
        imageBytes: imageBase64.split(',')[1] || imageBase64,
        mimeType: 'image/png',
      },
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: aspectRatio
      }
    });
    
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 10000));
      operation = await ai.operations.getVideosOperation({operation: operation});
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) return null;
    
    const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    const blob = await response.blob();
    return URL.createObjectURL(blob);
  } catch (error) {
    console.error("Error generating Veo video:", error);
    // Bubble up error to handle "Requested entity was not found" in the UI
    throw error;
  }
}

// Text explanations using gemini-3-flash-preview for efficiency
export async function explainHealthTerm(termName: string): Promise<Term | null> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Explique o termo técnico de saúde "${termName}" seguindo rigorosamente a estrutura de dicionário humanizado.`,
      config: {
        systemInstruction: `Você é um professor de saúde especializado em cuidados humanizados. Seu objetivo é explicar termos técnicos de forma clara para estudantes e profissionais. 
        Use uma linguagem profissional, porém acessível e empática. 
        Sempre inclua uma referência bibliográfica fictícia mas realista ou baseada em órgãos como OMS, Ministério da Saúde ou manuais de enfermagem. 
        Assine como "Assistente Educativo de Saúde" e use a data atual.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            technicalDefinition: { type: Type.STRING },
            simpleMeaning: { type: Type.STRING },
            whereApplies: { type: Type.ARRAY, items: { type: Type.STRING } },
            whoUses: { type: Type.ARRAY, items: { type: Type.STRING } },
            practicalExample: { type: Type.STRING },
            attention: { type: Type.STRING },
            area: { 
              type: Type.STRING,
              description: "Área da saúde: Enfermagem, Medicina Familiar, Emergência ou Geral"
            },
            reference: { type: Type.STRING },
            author: { type: Type.STRING },
            creationDate: { type: Type.STRING }
          },
          required: ["name", "technicalDefinition", "simpleMeaning", "whereApplies", "whoUses", "practicalExample", "area", "reference", "author", "creationDate"]
        }
      }
    });

    const text = response.text;
    if (!text) return null;
    const data = JSON.parse(text);
    return { ...data, id: data.name.toLowerCase().replace(/\s+/g, '-') };
  } catch (error) {
    console.error("Error fetching term from Gemini:", error);
    throw error;
  }
}

export async function explainBodyPart(partName: string, size: ImageSize = "1K"): Promise<BodyPart | null> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const textResponse = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Explique a parte do corpo ou órgão: "${partName}"`,
      config: {
        systemInstruction: "Você é um especialista em anatomia humana que explica órgãos para leigos e estudantes. Use linguagem clara, curiosidades interessantes e sempre conecte a saúde do órgão com o bem-estar emocional ou prático da pessoa (link humanizado). Escolha um emoji apropriado.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            system: { 
              type: Type.STRING,
              description: "O sistema do corpo ao qual o órgão pertence (ex: Sistema Nervoso, Cardiovascular, etc)"
            },
            technicalFunction: { type: Type.STRING },
            simpleFunction: { type: Type.STRING },
            curiosity: { type: Type.STRING },
            humanizedLink: { type: Type.STRING },
            icon: { type: Type.STRING }
          },
          required: ["name", "system", "technicalFunction", "simpleFunction", "curiosity", "humanizedLink", "icon"]
        }
      }
    });
    
    const text = textResponse.text;
    if (!text) return null;
    const data = JSON.parse(text);
    // generateAnatomyImage is called with the proper key selection check in App.tsx
    const imageUrl = await generateAnatomyImage(data.name, size);
    
    return { 
      ...data, 
      id: data.name.toLowerCase().replace(/\s+/g, '-'),
      imageUrl: imageUrl || undefined 
    };
  } catch (error) {
    console.error("Error explaining body part:", error);
    throw error;
  }
}

export async function explainHealthPhrase(phrase: string): Promise<PhraseExplanation | null> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Explique a frase técnica de saúde: "${phrase}"`,
      config: {
        systemInstruction: "Você é um tradutor de termos médicos para linguagem humanizada. Transforme frases complexas de prontuários ou relatórios em explicações simples e empáticas.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            originalPhrase: { type: Type.STRING },
            simpleMeaning: { type: Type.STRING },
            evenSimpler: { type: Type.STRING },
            whereUsed: { type: Type.ARRAY, items: { type: Type.STRING } },
            humanizedApplication: { type: Type.STRING }
          },
          required: ["originalPhrase", "simpleMeaning", "evenSimpler", "whereUsed", "humanizedApplication"]
        }
      }
    });

    const text = response.text;
    if (!text) return null;
    const data = JSON.parse(text);
    return { ...data, id: Date.now().toString(), timestamp: Date.now() };
  } catch (error) {
    console.error("Error explaining phrase from Gemini:", error);
    throw error;
  }
}

export async function explainSymptom(symptomName: string): Promise<Symptom | null> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Explique o sintoma: "${symptomName}"`,
      config: {
        systemInstruction: "Você é um consultor de saúde empático. Explique sintomas comuns de forma clara, listando causas potenciais (sempre com cautela), termos médicos relacionados e conselhos humanizados. Não substitua uma consulta médica.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            description: { type: Type.STRING },
            potentialCauses: { type: Type.ARRAY, items: { type: Type.STRING } },
            relatedTerms: { type: Type.ARRAY, items: { type: Type.STRING } },
            humanizedAdvice: { type: Type.STRING },
            severityLevel: { 
              type: Type.STRING,
              description: "Nível de gravidade (Baixo, Moderado, Alto)"
            },
            icon: { type: Type.STRING }
          },
          required: ["name", "description", "potentialCauses", "relatedTerms", "humanizedAdvice", "severityLevel", "icon"]
        }
      }
    });

    const text = response.text;
    if (!text) return null;
    const data = JSON.parse(text);
    return { ...data, id: data.name.toLowerCase().replace(/\s+/g, '-') };
  } catch (error) {
    console.error("Error explaining symptom from Gemini:", error);
    throw error;
  }
}
