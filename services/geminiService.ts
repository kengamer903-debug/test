
import { GoogleGenAI } from "@google/genai";
import { Dataset, Insight } from '../types';
import { AI_PROMPT_TEMPLATE } from '../constants';

const getAiClient = () => {
    if (!process.env.API_KEY) return null;
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const generateInsights = async (dataset: Dataset): Promise<Insight[]> => {
    try {
        const ai = getAiClient();
        if (!ai) {
            return [{ title: "API Key Missing", content: "Please configure your Gemini API Key.", type: "neutral" }];
        }
        
        // Summarize data for prompt
        const numericCols = dataset.analysis.filter(c => c.type === 'number').map(c => c.name);
        
        const summary = {
            columns: dataset.analysis,
            rowCount: dataset.data.length,
            sampleData: dataset.data.slice(0, 5),
            numericSummaries: numericCols.map(col => {
                const values = dataset.data.map(d => Number(d[col]));
                const sum = values.reduce((a, b) => a + b, 0);
                const avg = sum / values.length;
                return { column: col, sum, avg };
            })
        };

        const prompt = `${AI_PROMPT_TEMPLATE}\n${JSON.stringify(summary, null, 2)}`;

        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: { responseMimeType: 'application/json' }
        });

        const text = response.text;
        if (!text) throw new Error("No response from AI");

        return JSON.parse(text) as Insight[];

    } catch (error) {
        console.error("Error generating insights:", error);
        return [{ title: "Analysis Failed", content: "Could not generate insights.", type: "neutral" }];
    }
};

export const generateComparisonAnalysis = async (itemName: string, comparisonData: any[], lang: 'th' | 'en'): Promise<string> => {
    try {
        const ai = getAiClient();
        if (!ai) return "API Key missing.";
        
        const prompt = `
        Analyze prices for: "${itemName}".
        Data: ${JSON.stringify(comparisonData)}
        Output in ${lang === 'th' ? 'Thai' : 'English'}.
        1. Cheapest & Most Expensive.
        2. Average price.
        3. Pros/Cons or notable price gaps.
        Keep it short (3-4 sentences).
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
        });

        return response.text || "Could not generate analysis.";

    } catch (error) {
        console.error("Error generating comparison:", error);
        return "Failed to analyze comparison data.";
    }
};

// New: Expand search query into related keywords for semantic-like search
export const expandSearchQuery = async (query: string): Promise<string[]> => {
    try {
        const ai = getAiClient();
        if (!ai) return [query];

        const prompt = `
        User query: "${query}"
        Context: Construction material testing, engineering lab, university services.
        Task: Return a JSON list of 5-10 related keywords, synonyms, or technical terms in Thai and English that might appear in a database of testing services.
        Example: "ถนน" -> ["road", "pavement", "CBR", "compaction", "ทาง", "ผิวทาง"]
        Response format: JSON Array of strings only.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: { responseMimeType: 'application/json' }
        });

        return JSON.parse(response.text || "[]");
    } catch (e) {
        console.error("Search expansion failed", e);
        return [query];
    }
};

// New: Chat with Data
export const chatWithData = async (question: string, datasetSummary: any, lang: 'th' | 'en'): Promise<string> => {
    try {
        const ai = getAiClient();
        if (!ai) return "API Key missing.";

        const prompt = `
        You are a data assistant for a University Testing Service Dashboard.
        Language: ${lang === 'th' ? 'Thai' : 'English'}
        
        Dataset Summary:
        - Columns: ${JSON.stringify(datasetSummary.columns.map((c:any) => c.name))}
        - Row Count: ${datasetSummary.rowCount}
        - Sample Data: ${JSON.stringify(datasetSummary.sampleData)}
        
        User Question: "${question}"
        
        Instructions:
        1. Answer based on the summary logic.
        2. Use **bold** for key numbers, university names, or important terms.
        3. Use bullet points or numbered lists for readability.
        4. Keep paragraphs short and distinct.
        5. If specific calculations are needed but not in summary, guide the user to the dashboard filters.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
        });

        return response.text || "I couldn't generate an answer.";
    } catch (e) {
        return "Sorry, I encountered an error processing your request.";
    }
}
