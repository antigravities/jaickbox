import { Fibbage } from "./fibbage.js";
import { Quiplash2 } from "./quiplash2.js";

const AppClasses = {
    "3Mcei9GjIFpBUGwhQRtHRyGQpQUYoJfy": Fibbage,
    "c01f66be-745d-4173-8dac-c60395b2437a": Quiplash2
}

export default async function connect(roomCode, name){
    let roomMetadata = await (await fetch(`https://ecast.jackboxgames.com/api/v2/rooms/${roomCode}`)).json();

    if( ! roomMetadata.ok ){
        throw new Error("Error fetching room metadata: " + roomMetadata.error);
    }
    
    let game = new AppClasses[roomMetadata.body.appId](roomCode, name);
    await game.connect();

    return game;
}