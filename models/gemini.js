import { GoogleGenAI } from "@google/genai";
import { Model } from "./model.js";

export class Gemini extends Model {
    constructor(roomCode, modelVersion){
        super(roomCode, modelVersion);
        this.ai = new GoogleGenAI({});
        this.modelVersion = modelVersion;

        this.thinkingConfig = modelVersion === "gemini-3-pro-preview" ?
            { thinkingLevel: "low" } :
            null;
    }

    async pickCategory(categories){
        return categories[Math.floor(Math.random() * categories.length)];
    }

    async generateLie(question){
        let response = await this.ai.models.generateContent({
            model: this.modelVersion,
            contents: question,
            config: {
                systemInstruction: this.systemPromptEnterLie,
                thinkingConfig: this.thinkingConfig
            }
        });

        return response.text.trim();
    }

    async chooseLie(question, lies){
        let response = await this.ai.models.generateContent({
            model: this.modelVersion,
            contents: `Question: "${question}"\nLies: ${lies.map(lie => `"${lie}"`).join(", ")}`,
            config: {
                systemInstruction: this.systemPromptChooseLie,
                thinkingConfig: this.thinkingConfig
            }
        });
        return response.text.trim();
    }

    async generateQuiplashAnswer(prompt){
        let response = await this.ai.models.generateContent({
            model: this.modelVersion,
            contents: prompt,
            config: {
                systemInstruction: this.systemPromptQuiplashAnswer,
                thinkingConfig: this.thinkingConfig
            }
        });
        
        return response.text.trim();
    }

    async pickQuiplashAnswer(question, choices){
        let response = await this.ai.models.generateContent({
            model: this.modelVersion,
            contents: `Question: "${question}"\nChoices: ${choices.map(choice => `"${choice}"`).join(", ")}`,
            config: {
                systemInstruction: this.systemPromptQuiplashVote,
                thinkingConfig: this.thinkingConfig
            }
        });

        return response.text.trim();
    }
}