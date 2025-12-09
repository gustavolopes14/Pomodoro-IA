import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateSubtasks = async (goal: string): Promise<string[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `O usuário quer estudar ou trabalhar em: "${goal}". Quebre isso em 3 a 5 sub-tarefas acionáveis e curtas (máximo 6 palavras cada) que possam ser completadas em uma sessão Pomodoro (25 min). Retorne apenas a lista de tarefas.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tasks: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Lista de sub-tarefas sugeridas",
            },
          },
          required: ["tasks"],
        },
      },
    });

    const json = JSON.parse(response.text || "{}");
    return json.tasks || [];
  } catch (error) {
    console.error("Erro ao gerar tarefas com Gemini:", error);
    return [];
  }
};

export const getMotivationalQuote = async (): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: "Gere uma frase curta e motivacional em português para alguém que está estudando muito. Máximo 15 palavras.",
        });
        return response.text?.trim() || "Continue focado, você consegue!";
    } catch (e) {
        return "O sucesso é a soma de pequenos esforços repetidos.";
    }
}
