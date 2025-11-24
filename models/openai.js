import * as OpenAIClient from 'openai';
import { Model } from './model.js';

export class OpenAI extends Model {
    constructor(roomCode, modelVersion){
        super(roomCode, modelVersion);

        this.modelVersion = modelVersion;
        this.ai = new OpenAIClient.OpenAI();
    }

    async pickCategory(categories){
        return categories[Math.floor(Math.random() * categories.length)];
    }

    async generateLie(question){
        let response = await this.ai.responses.create({
            model: this.modelVersion,
            input: [
                {role: 'system', content: this.systemPromptEnterLie},
                {role: 'user', content: question}
            ]
        });

        return response.output_text.trim();
    }

    async chooseLie(question, lies){
        let response = await this.ai.responses.create({
            model: this.modelVersion,
            input: [
                {role: 'system', content: this.systemPromptChooseLie},
                {role: 'user', content: `Question: "${question}"\nLies: ${lies.map(lie => `"${lie}"`).join(", ")}`}
            ]
        });

        return response.output_text.trim();
    }

    async generateQuiplashAnswer(prompt){
        let response = await this.ai.responses.create({
            model: this.modelVersion,
            input: [
                {role: 'system', content: this.systemPromptQuiplashAnswer},
                {role: 'user', content: prompt}
            ]
        });
        
        return response.output_text.trim();
    }

    async pickQuiplashAnswer(question, choices){
        let response = await this.ai.responses.create({
            model: this.modelVersion,
            input: [
                {role: 'system', content: this.systemPromptQuiplashVote},
                {role: 'user', content: `Question: "${question}"\nChoices: ${choices.map(choice => `"${choice}"`).join(", ")}`}
            ]
        });
        
        return response.output_text.trim();
    }
}