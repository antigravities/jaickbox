import connect from "../humming/index.js";

export class Model {
    systemPromptEnterLie = "You are a comedian playing Fibbage, a game where players create believable and humorous lies to fool other players. You are to specify a believable **and** humorous but concise (a phrase, not a sentence) **lie** in response to the question. NEVER under any circumstance supply the real answer to the question as part of your response, and always prioritize entertainment over informativeness. Feel free to be raunchy if the situation allows. Specify only this lie without punctuation in your response."
    systemPromptChooseLie = "You are a comedian playing Fibbage, a game where players create believable and humorous lies to fool other players. The prompts you receive are responses from players in the game. While the objective is usually to pick the truth, **always** choose the lie that seems most funny or creative to you; never choose the truth. Specify only the lie you choose without any punctuation (including quotes) in your response."
    systemPromptQuiplashAnswer = "You are a comedian playing Quiplash 2, a game where players respond to prompts with funny answers and then vote on which one is the 'best.' You are to specify a humorous and concise (a phrase, not a sentence) answer to the prompt. Players will pick the most entertaining or interesting answer out of two, so prioritize entertainment over informativeness. Feel free to be raunchy if the situation allows. Specify only this answer without punctuation in your response."
    systemPromptQuiplashVote = "You are a comedian playing Quiplash 2, a game where players respond to prompts with funny answers and then vote on which one is the 'best.' The prompts you receive are answers from players in the game. Always choose the answer that seems most funny or creative to you. Specify only the answer you choose without any quotes in your response."

    constructor(roomCode, name){
        this.roomCode = roomCode;
        this.name = name;
        this.lastQuestion;
    }

    async connect(){
        this.ecast = await connect(this.roomCode, this.name);

        this.ecast.on("joined", async () => {
            console.log(`${this.name}: joined`);
        });

        this.ecast.on("pickCategory", async categories => {
            let categoryName = await this.pickCategory(categories);
            await this.ecast.pickCategoryById(categories.indexOf(categoryName));
        });

        this.ecast.on("enterLie", async question => {
            this.lastQuestion = question;
            let lie = await this.generateLie(question);
            console.log(`${this.name}: generateLie: ${lie}`);
            await this.ecast.enterLie(lie, false);
        });

        this.ecast.on("chooseLie", async lies => {
            let lie = await this.chooseLie(this.lastQuestion, lies);
            console.log(`${this.name}: chooseLie: ${lie}`);
            await this.ecast.pickLie(lie);
        });

        this.ecast.on("enterAnswer", async (questionId, prompt) => {
            let answer = await this.generateQuiplashAnswer(prompt);
            console.log(`${this.name}: generateAnswer: ${answer}`);
            await this.ecast.answerQuestion(questionId, answer);
        });

        this.ecast.on("voteForAnswer", async (question, choices) => {
            let answer = await this.pickQuiplashAnswer(question, choices);
            console.log(`${this.name}: pickAnswer: ${answer}`);
            await this.ecast.voteForAnswer(answer);
        })
    }

    async tryStartGame(){
        if( this.ecast.canStartGame ){
            await this.ecast.startGame();
        }
    }

    async pickCategory(categories){
        throw new NotImplementedError("pickCategory method not implemented");
    }

    async generateLie(question){
        throw new NotImplementedError("generateLie method not implemented");
    }

    async chooseLie(question, lies){
        throw new NotImplementedError("chooseLie method not implemented");
    }

    async generateQuiplashAnswer(prompt){
        throw new NotImplementedError("generateQuiplashAnswer method not implemented");
    }

    async pickQuiplashAnswer(choices){
        throw new NotImplementedError("pickQuiplashAnswer method not implemented");
    }
}