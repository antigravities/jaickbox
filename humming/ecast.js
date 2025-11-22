import WebSocket from 'ws';
import { v4 as uuidv4 } from 'uuid';
import { EventEmitter } from 'events';

export class Ecast extends EventEmitter {
    #entities;

    constructor(roomCode, name){
        super();
        this.roomCode = roomCode;
        this.name = name;
        this.clientid = uuidv4();
        this.#entities = {};
        this.fullyConnected = false;
        this.seq = 0;
        this.myID = -1;
        this.here = {};
        this.secret = null;
    }

    async getRoomMetadata(){
        return (await fetch(`https://ecast.jackboxgames.com/api/v2/rooms/${this.roomCode}`)).json();
    }

    async connect(){
        this.metadata = await this.getRoomMetadata();
        if( ! this.metadata.ok ){
            throw new Error("Error fetching room metadata: " + this.metadata.error);
        }

        this.ws = new WebSocket(
            `wss://${this.metadata.body.host}/api/v2/rooms/${this.roomCode}/play?role=player&name=${encodeURIComponent(this.name)}&format=json&user-id=${this.clientid}`,
            [ "ecast-v0" ]
        );

        this.ws.on('open', () => {
            this.ws.on('message', data => {
                let message = JSON.parse(data.toString());

                if( this[message.opcode] ){
                    this[message.opcode](message.result, message);
                } else {
                    console.warn("Unhandled opcode:", message.opcode);
                }
            });
        });
    }

    "client/welcome"(result){
        this.myID = result.id;
        this.here = result.here;
        this.secret = result.secret;

        for( let [key, entity] of Object.entries(result.entities) ){
            this.#entities[key] = entity[1].val;
        }

        this.emit("connected");
    }

    "object"(result){
        let old = this.#entities[result.key];
        this.#entities[result.key] = result.val;
        this.emit("entityUpdate", result.key, result.val, old);

        if( ! this.fullyConnected && result.key === `bc:customer:${this.clientid}` ){
            this.fullyConnected = true;
            this.emit("joined");
        }
    }

    "room/exit"(result){
        this.emit("roomExit", result);
        this.disconnect();
    }

    ok(result, message){
        this.emit("ok#" + message.re, result);
    }

    error(result){
        this.emit("error", result.msg);
    }

    get entities(){
        return this.#entities;
    }

    get room(){
        return this.#entities["bc:room"];
    }

    get me(){
        return this.#entities[`bc:customer:${this.clientid}`];
    }

    get host(){
        for( let obj of Object.values(this.here) ){
            if( obj.roles.host ){
                return obj;
            }
        }
    }

    disconnect(){
        this.ws.close();
    }

    async sendCommand(command, params){
        this.seq++;

        this.ws.send(JSON.stringify({
            seq: this.seq,
            opcode: command,
            params
        }));
    }

    async sendCommandWait(command, params){
        return new Promise((resolve, reject) => {
            this.sendCommand(command, params);

            this.once("ok#" + this.seq, result => {
                resolve(result);
            });
        });
    }
}