import { Model } from "./model.js";
import { xai } from "@ai-sdk/xai";
import { generateText } from "ai";

export class xAI extends Model {
    constructor(roomCode, modelVersion){
        super(roomCode, modelVersion);
        this.modelVersion = modelVersion;
    }

    async pickCategory(categories){
        return categories[Math.floor(Math.random() * categories.length)];
    }

    async generateLie(question){
        return (await generateText({
            model: xai(this.modelVersion),
            system: this.systemPromptEnterLie,
            prompt: question
        })).text.trim();
    }

    async chooseLie(question, lies){
        return (await generateText({
            model: xai(this.modelVersion),
            system: this.systemPromptChooseLie,
            prompt: `Question: "${question}"\nLies: ${lies.map(lie => `"${lie}"`).join(", ")}`
        })).text.trim();
    }

    async generateQuiplashAnswer(prompt){
        return (await generateText({
            model: xai(this.modelVersion),
            system: this.systemPromptQuiplashAnswer,
            prompt: prompt
        })).text.trim();
    }

    async pickQuiplashAnswer(question, choices){
        return (await generateText({
            model: xai(this.modelVersion),
            system: this.systemPromptQuiplashVote,
            prompt: `Question: "${question}"\nChoices: ${choices.map(choice => `"${choice}"`).join(", ")}`
        })).text.trim();
    }
}