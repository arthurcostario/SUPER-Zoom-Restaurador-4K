import { GoogleGenAI, Modality } from "@google/genai";

const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

export const enhanceImage = async (imageFile: File): Promise<string> => {
  if (!process.env.API_KEY) {
    throw new Error("A variável de ambiente API_KEY não está definida.");
  }
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const imagePart = await fileToGenerativePart(imageFile);
  const promptPart = {
    text: "Atue como um especialista em restauração de fotos. Analise esta imagem para identificar artefatos de compressão, ruído digital, falta de nitidez, baixa resolução e falhas de cor. Em seguida, execute um processo de aprimoramento completo: 1. Reduza ruídos e artefatos de compressão de forma inteligente, preservando os detalhes finos. 2. Reconstrua e gere detalhes perdidos (como texturas de pele, cabelo, padrões) de forma realista. 3. Aplique um aprimoramento de nitidez preciso nas bordas e detalhes importantes. 4. Faça o upscale da imagem para uma resolução 4K (proporção equivalente), preenchendo os novos pixels com informações contextuais para um resultado natural. 5. Corrija o balanço de cores, contraste e iluminação para tornar a imagem vibrante e realista. O objetivo final é uma imagem com qualidade 4K, fotorrealista e com detalhes incrivelmente nítidos."
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [imagePart, promptPart],
      },
      config: {
          responseModalities: [Modality.IMAGE],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        const base64ImageBytes: string = part.inlineData.data;
        const mimeType = part.inlineData.mimeType;
        return `data:${mimeType};base64,${base64ImageBytes}`;
      }
    }
    
    throw new Error("Nenhuma imagem foi gerada pelo modelo.");

  } catch (error) {
    console.error("Erro ao chamar a API Gemini:", error);
    throw new Error("Falha ao aprimorar a imagem. O modelo pode ter recusado o processamento.");
  }
};
