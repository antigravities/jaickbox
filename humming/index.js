import { Fibbage } from "./fibbage.js";

const AppClasses = {
    "3Mcei9GjIFpBUGwhQRtHRyGQpQUYoJfy": Fibbage,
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