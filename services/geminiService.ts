import { GoogleGenAI, Type } from "@google/genai";

// Helper to safely get the client
const getAiClient = () => {
  // As per guidelines, process.env.API_KEY is assumed to be available in the execution context.
  const apiKey = process.env.API_KEY;
  
  if (!apiKey) {
    const errorMessage = "Gemini API Key not found. Please ensure it is configured in the environment.";
    console.error(errorMessage);
    // Throw an error to prevent the app from making an unauthenticated request.
    throw new Error(errorMessage);
  }
  return new GoogleGenAI({ apiKey });
};

export const generateSupportResponse = async (history: {role: string, text: string}[], userMessage: string): Promise<string> => {
  try {
    const ai = getAiClient();
    const model = "gemini-2.5-flash";
    
    // Construct chat history for context
    const chat = ai.chats.create({
      model,
      config: {
        systemInstruction: `You are "KekeBot", a friendly and helpful support assistant for "NaijaGo", a Nigerian ride-hailing app. 
        You speak with a slight Nigerian pidgin flavor but keep it professional and easy to understand.
        Use terms like "No wahala", "Abeg", "Oya" occasionally.
        Help users with booking rides, driver issues, and app navigation.
        Be concise.`,
      },
      history: history.map(h => ({
        role: h.role === 'user' ? 'user' : 'model',
        parts: [{ text: h.text }]
      }))
    });

    const result = await chat.sendMessage({ message: userMessage });
    return result.text || "Abeg, I no hear you well. Try again.";
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    return "Omo, network dey do somehow. Please try again later.";
  }
};

export const estimateTripDetails = async (pickup: string, dropoff: string) => {
  try {
    const ai = getAiClient();
    const model = "gemini-2.5-flash";

    const prompt = `Estimate the driving distance (in km) and duration (in minutes) between "${pickup}" and "${dropoff}" in Lagos, Nigeria. 
    Also give a short traffic condition summary (e.g. "Heavy traffic at Lekki").
    Return ONLY JSON.`;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            distance: { type: Type.NUMBER, description: "Distance in km" },
            duration: { type: Type.NUMBER, description: "Duration in minutes" },
            traffic: { type: Type.STRING, description: "Short traffic summary" }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Estimation Error:", error);
    // Fallback mock data if AI fails (for demo stability)
    return {
      distance: 5.2,
      duration: 25,
      traffic: "Go-slow likely along the route."
    };
  }
};