
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    console.warn("API_KEY environment variable not set. AI features will not work.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

export const generateSundaySchoolLessonIdeas = async (topic: string): Promise<string> => {
    if (!API_KEY) {
        return Promise.resolve("AI functionality is disabled. Please configure the API Key.");
    }

    try {
        const prompt = `
        You are an expert curriculum developer for a children's Sunday School program. 
        Your task is to create a lesson plan based on a given topic.
        The target audience is children aged 8-12.
        
        Topic: "${topic}"

        Please generate a structured lesson plan with the following sections, using Markdown for formatting:
        
        ### Lesson Title
        Create a catchy and relevant title for the lesson.
        
        ### Key Scripture Verses
        List 2-3 primary scripture passages related to the topic.
        
        ### Lesson Outline
        Provide a simple, step-by-step outline for teaching the lesson.
        
        ### Discussion Questions
        Write 5-7 engaging questions to spark discussion among the children.
        
        ### Activity Idea
        Describe a simple, fun, and memorable activity that reinforces the lesson's message.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        return response.text;
    } catch (error) {
        console.error("Error generating lesson ideas:", error);
        return "An error occurred while generating ideas. Please try again.";
    }
};
