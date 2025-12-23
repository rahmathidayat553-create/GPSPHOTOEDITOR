import { GoogleGenAI } from "@google/genai";
import { ProcessingMode } from "../types";

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // Remove Data-URL declaration (e.g. data:image/png;base64,)
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = (error) => reject(error);
  });
};

interface ProcessConfig {
  dateString: string;
  mode: ProcessingMode;
  address?: string;
}

export const processImage = async (
  imageFile: File,
  config: ProcessConfig
): Promise<string> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing. Please checking your environment settings.");
  }

  const ai = new GoogleGenAI({ apiKey });
  const base64Data = await fileToBase64(imageFile);

  // We use gemini-2.5-flash-image for fast and accurate image editing capabilities
  const model = 'gemini-2.5-flash-image';

  let prompt = '';

  if (config.mode === 'edit') {
    prompt = `
      You are an expert image editor. 
      This is a photo taken with a "GPS Map Camera" app which overlays location and date information at the bottom.
      
      TASK:
      Identify the date and time line in the text overlay (usually at the very bottom). 
      Replace ONLY the date and time text with exactly this string: "${config.dateString}".
      
      REQUIREMENTS:
      1. Keep the font family, font size, font color (usually white), and text alignment exactly the same as the original.
      2. Keep the semi-transparent black background and the map inset exactly as they are.
      3. Do not modify the address or coordinates (Lat/Long) unless they overlap with the date, in which case preserve them.
      4. The output must be a high-quality realistic image.
    `;
  } else {
    // Create Mode
    prompt = `
      You are an expert image editor.
      This is a standard photo without a GPS overlay.
      
      TASK:
      Add a realistic "GPS Map Camera" style overlay to the bottom of the image.
      
      Overlay Specifications:
      1. Add a semi-transparent black bar across the entire bottom width of the image (occupying about 15-20% of the height).
      2. Inside this bar, display the following information in white text (aligned to the left or center):
         - Location: "${config.address || 'Unknown Location'}"
         - Date/Time: "${config.dateString}"
         - Coordinates: Generate realistic random Latitude/Longitude coordinates.
      3. On the right side of the bar, include a realistic-looking small square map thumbnail (satellite or street view).
      4. Ensure the font looks digital and crisp, typical of mobile apps like "GPS Map Camera" or "Timestamp Camera".
      
      The output must be the original photo with this new overlay seamlessly composited on top. Do not alter the original photo content above the overlay.
    `;
  }

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: imageFile.type || 'image/jpeg',
              data: base64Data,
            },
          },
          {
            text: prompt,
          },
        ],
      },
    });

    // Extract the image from the response
    // The model returns the generated/edited image in the response parts
    const parts = response.candidates?.[0]?.content?.parts;
    
    if (!parts) {
      throw new Error("No content generated.");
    }

    // Find the image part
    for (const part of parts) {
      if (part.inlineData && part.inlineData.data) {
         return `data:image/png;base64,${part.inlineData.data}`;
      }
    }

    throw new Error("The model did not return an image. It might have refused the request.");

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Failed to process image.");
  }
};
