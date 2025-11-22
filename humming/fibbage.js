import { Ecast } from "./ecast.js";

export class Fibbage extends Ecast {
    constructor(roomCode, name){
        super(roomCode, name);

        this.on("entityUpdate", async (key, val, old) => {
            if( key == "bc:room" && val.state != old?.state ){
                this.emit("roundState", val.state);

                switch(val.state){
                    case "Lobby_WaitingForMore":
                        this.emit("waitingForMorePlayers");
                        break;
                    case "Lobby_CanStart":
                        this.emit("playersCanStartGame");
                        break;
                    case "Gameplay_Round":
                        this.emit("roundStart", val.round);
                        break;
                    case "Lobby_Countdown":
                        this.emit("countdown");
                        break;
                    case "Gameplay_CategorySelection":
                        this.emit("playerPickingCategory", val.choosingPlayerName, val.choices);
                        break;
                }
            } else if( key == `bc:customer:${this.clientid}` ){
                switch(this.room.state){
                    case "Gameplay_EnterLie":
                        if( this.me.state == "Gameplay_EnterLie" ){
                            this.emit("enterLie", this.room.question, this.me.suggestions);
                        }
                        break;
                    case "Gameplay_CategorySelection":
                        if( this.me.isChoosing ){
                            // delay for 1s, for some reason this is flaky
                            await new Promise((r) => setTimeout(r, 1000));
                            this.emit("pickCategory", this.room.choices);
                        }
                        break;
                    case "Gameplay_ChooseLie":
                        if( ! this.me.chosen ){
                            this.emit("chooseLie", this.me.choices);
                        }
                        break;
                }
            }
        })
    }

    get canStartGame(){
        return this.me?.playerIndex == 0 && this.room.state === "Lobby_CanStart";
    }

    async startGame(){
        await this.sendPayloadToHost({ startGame: true });
    }

    async sendPayloadToHost(body){
        await this.sendPayloadTo(this.host.id, body);
    }

    async sendPayloadTo(to, body){
        await this.sendCommandWait("client/send", { from: this.myID, to, body });
    }

    async enterLie(lieEntered, usedSuggestion){
        await this.sendPayloadToHost({
            lieEntered,
            usedSuggestion
        });
    }

    async pickCategoryById(chosenCategory){
        await this.sendPayloadToHost({
            chosenCategory
        });
    }

    async pickLie(choice){
        await this.sendPayloadToHost({
            choice
        });
    }
}