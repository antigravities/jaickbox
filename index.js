import { Gemini } from "./models/gemini.js";
import { OpenAI } from "./models/openai.js";
import { xAI } from "./models/xai.js";
import { readFile } from "fs/promises";

let models = [];
let modelsJson = JSON.parse(await readFile('models.json', 'utf-8'));

if( modelsJson.gemini && process.env.GEMINI_API_KEY ){
    for( let model of modelsJson.gemini ){
        models.push(new Gemini(process.argv[2], model));
    }
}

if( modelsJson.openai && process.env.OPENAI_API_KEY ){
    for( let model of modelsJson.openai ){
        models.push(new OpenAI(process.argv[2], model));
    }
}

if( modelsJson.xai && process.env.XAI_API_KEY ){
    for( let model of modelsJson.xai ){
        models.push(new xAI(process.argv[2], model));
    }
}
for( let model of models ){
    await model.connect();
}

await new Promise(resolve => setTimeout(resolve, 2000));

for( let model of models ){
    await model.tryStartGame();
}
