import { GoogleGenAI, Modality } from "@google/genai";

const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result.split(',')[1]);
      } else {
        resolve(''); // Should not happen with readAsDataURL
      }
    };
    reader.readAsDataURL(file);
  });
  const base64Data = await base64EncodedDataPromise;
  return {
    inlineData: {
      data: base64Data,
      mimeType: file.type,
    },
  };
};

export const generateIdPhoto = async (
  imageFile: File,
  outfit: string,
  background: 'white' | 'royal blue'
): Promise<string | null> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY is not set in environment variables.");
  }
  
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const imagePart = await fileToGenerativePart(imageFile);

  const backgroundColor = background === 'white' ? 'solid white (#FFFFFF)' : 'solid royal blue (#4169E1)';
  
  const prompt = `Please edit the attached portrait image to create a professional ID photo with a 4x6 aspect ratio. The subject should be centered, focusing on their head and shoulders. Replace the subject's clothing with ${outfit}. The new background must be ${backgroundColor}. Ensure the final image is high quality and looks realistic.`;
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [imagePart, { text: prompt }],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return part.inlineData.data;
      }
    }
    return null;

  } catch (error) {
    console.error("Error generating ID photo:", error);
    return null;
  }
};
