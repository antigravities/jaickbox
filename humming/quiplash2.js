import { Ecast } from "./ecast.js";

export class Quiplash2 extends Ecast {
    constructor(roomCode, name){
        super(roomCode, name);

        this.on("entityUpdate", async (key, val, old) => {
            if( key == "bc:room" && val.state != old?.state ){ 
                this.emit("roundState", val.state);

                switch(val.state){
                    case "Lobby":
                        this.emit("waitingForMorePlayers");
                        break;
                    case "Countdown":
                        this.emit("countdown");
                        break;
                    case "Gameplay_Round":
                        this.emit("roundStart", val.round);
                        break;
                }
            } else if ( key == `bc:customer:${this.clientid}` ){
                switch(this.room.state){
                    case "Gameplay_AnswerQuestion":
                        if( val.question ){
                            this.emit("enterAnswer", val.question.id, val.question.prompt);
                        }
                        break;
                    case "Gameplay_Vote":
                        if( ! val.doneVoting ){
                            this.emit("voteForAnswer", this.room.question.prompt, [ this.room.choices.left, this.room.choices.right ])
                        }
                        break;
                }
            }
        });
    }

    get canStartGame(){
        return this.me?.playerIndex == 0 && this.room.lobbyState === "CanStart";
    }

    async answerQuestion(questionId, answer){
        await this.sendPayloadToHost({ questionId, answer });
    }

    async sendPayloadToHost(body){
        await this.sendPayloadTo(this.host.id, body);
    }

    async sendPayloadTo(to, body){
        await this.sendCommandWait("client/send", { from: this.myID, to, body });
    }

    async startGame(){
        await this.sendPayloadToHost({ start: true });
    }

    async voteForAnswer(answer){
        let side = answer == this.room.choices.left ? "left" : "right";
        await this.sendPayloadToHost({ vote: side });
    }
}