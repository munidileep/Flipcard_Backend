const express = require('express')
const cors = require('cors')
const http = require('http')
const { Server } = require('socket.io')


const app = express()
app.use(express.json())
app.use(cors({ origin: "*" }))

const server = http.createServer(app)

const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
})

let frntimgs = [
    "https://res.cloudinary.com/dq3tkkxgd/image/upload/v1754924094/question_2_cw8d7c.jpg",
    "https://res.cloudinary.com/dq3tkkxgd/image/upload/v1754924109/question_1_j4regj.jpg",
    "https://res.cloudinary.com/dq3tkkxgd/image/upload/v1754991977/question_8_fxg5mc.jpg",
    "https://res.cloudinary.com/dq3tkkxgd/image/upload/v1754991990/question_7_zonepv.jpg",
    "https://res.cloudinary.com/dq3tkkxgd/image/upload/v1754992014/question_6_wkfoqt.jpg",
    "https://res.cloudinary.com/dq3tkkxgd/image/upload/v1754992025/question_5_omgg3a.jpg",
    "https://res.cloudinary.com/dq3tkkxgd/image/upload/v1754992033/question_4_w9h1dv.jpg",
    "https://res.cloudinary.com/dq3tkkxgd/image/upload/v1754992055/question_3_geqijq.jpg"
];

let backimages = [
    "https://res.cloudinary.com/dq3tkkxgd/image/upload/v1755407846/cake_17_aukfzw.jpg",
    "https://res.cloudinary.com/dq3tkkxgd/image/upload/v1755407848/cake_4_wizmry.jpg",
    "https://res.cloudinary.com/dq3tkkxgd/image/upload/v1755407848/cake_7_nkqcfo.jpg",
    "https://res.cloudinary.com/dq3tkkxgd/image/upload/v1755407847/cake_16_bxipvm.jpg",
    "https://res.cloudinary.com/dq3tkkxgd/image/upload/v1755407848/cake_14_uhhj4i.jpg",
    "https://res.cloudinary.com/dq3tkkxgd/image/upload/v1755407848/cake_15_myinzo.jpg",
    "https://res.cloudinary.com/dq3tkkxgd/image/upload/v1755407849/cake_18_ii9ced.jpg",
    "https://res.cloudinary.com/dq3tkkxgd/image/upload/v1755407849/cake_3_yokdqe.jpg",
    "https://res.cloudinary.com/dq3tkkxgd/image/upload/v1755407849/cake_13_lut10d.jpg",
    "https://res.cloudinary.com/dq3tkkxgd/image/upload/v1755407849/cake_12_klaaky.jpg",
    "https://res.cloudinary.com/dq3tkkxgd/image/upload/v1755407849/cake_6_yichyk.jpg",
    "https://res.cloudinary.com/dq3tkkxgd/image/upload/v1755407850/cake_1_wzqxc5.jpg",
    "https://res.cloudinary.com/dq3tkkxgd/image/upload/v1755407850/cake_11_vvwo2s.jpg",
    "https://res.cloudinary.com/dq3tkkxgd/image/upload/v1755407850/cake_10_rfecbz.jpg",
    "https://res.cloudinary.com/dq3tkkxgd/image/upload/v1755407850/cake_9_che7sx.jpg",
    "https://res.cloudinary.com/dq3tkkxgd/image/upload/v1755407850/cake_2_xwjyky.jpg",
    "https://res.cloudinary.com/dq3tkkxgd/image/upload/v1755407850/cake_8_bb0rv6.jpg",
    "https://res.cloudinary.com/dq3tkkxgd/image/upload/v1755407853/cake_5_bor2xy.jpg",
    "https://res.cloudinary.com/dq3tkkxgd/image/upload/v1755407910/cake_24_plpzu9.jpg",
    "https://res.cloudinary.com/dq3tkkxgd/image/upload/v1755407911/cake_19_l5rajs.jpg",
    "https://res.cloudinary.com/dq3tkkxgd/image/upload/v1755407911/cake_22_yhwhrf.jpg",
    "https://res.cloudinary.com/dq3tkkxgd/image/upload/v1755407911/cake_21_yxpmro.jpg",
    "https://res.cloudinary.com/dq3tkkxgd/image/upload/v1755407913/cake_25_bwfo4b.jpg",
    "https://res.cloudinary.com/dq3tkkxgd/image/upload/v1755407913/cake_20_jbnss3.jpg",
    "https://res.cloudinary.com/dq3tkkxgd/image/upload/v1755407914/cake_23_lf5mxa.jpg"
];


backimages = backimages.sort(() => Math.random() - 0.5);


function buildeck(size) {
    let alp = [];
    let totalsize = Math.floor((size * size) / 2);

    // Create pairs
    for (let i = 0; i < totalsize; i++) {
        alp.push({
            id: i,
            image: backimages[i],
            flipped: false,
            matched: false,
        });
        alp.push({
            id: i + totalsize,
            image: backimages[i],
            flipped: false,
            matched: false,
        });
    }

    alp = alp.sort(() => Math.random() - 0.5);

    // If size is odd, insert the empty card in the middle after shuffle
    if (size % 2 !== 0) {
        const middleIndex = Math.floor((size * size) / 2);
        alp.splice(middleIndex, 0, { id: "empty", empty: true, matched: true });
    }

    return alp;
}

let roomdata = {};

function generate_roomCode(len = 6) {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let roomid = "";
    for (let i = 0; i < len; i++) {
        roomid = roomid + chars[Math.floor(Math.random() * chars.length)]
    }
    return roomid
}


function broadcastState(room) {
    const state = {
        size: room.size,
        frontImage: room.frontImage,
        currentTurn: room.currentTurn,
        cards: room.cards,
        scores: room.scores,
        players: room.players,
    };
    io.to(room.roomid).emit("game:state", state);
}


io.on("connection", (socket) => {

    socket.on('create_room', ({ size }, ack) => {
        let roomid = generate_roomCode();
        const num = Math.floor(Math.random() * frntimgs.length);
        const frontImage = frntimgs[num];

        const room = {
            "roomid": roomid,
            "size": size,
            "frontImage": frontImage,
            "players": [socket.id],
            "currentTurn": null,
            "cards": [],
            "flips": [],
            "scores": {},
        };

        room.scores[socket.id] = 0;
        roomdata[roomid] = room;
        socket.join(roomid);
        ack?.({ status: true, roomid: roomid });
        io.to(roomid).emit("room:info", { roomid: roomid, players: room.players });
    })

    socket.on('join_room', ({ roomid }, ack) => {
        const room = roomdata[roomid];
        if (!room) return ack?.({ status: false, error: "ROOM_NOT_FOUND" });
        if (room.players.length >= 2) return ack?.({ status: false, error: "ROOM_FULL" });

        if (!room.players.includes(socket.id)) {
            room.players.push(socket.id);
        }

        socket.join(roomid);
        room.scores[socket.id] = 0;

        if (room.players.length >= 1) {
            room.cards = buildeck(room.size)
            room.currentTurn = room.players[Math.floor(Math.random() * 2)];

            io.to(roomid).emit("game:start", {
                roomid: room.roomid,
                size: room.size,
                frontImage: room.frontImage,
            });

            broadcastState(room)
        } else {
            io.to(roomid).emit("room:info", { roomid: roomid, players: room.players });
        }
        ack?.({ status: true, roomid: roomid, you: socket.id, room: room });
        io.to(roomid).emit("room:info", { roomid: roomid, players: room.players });
    })


    socket.on("requestState", (roomId) => {
        const room = roomdata[roomId];
        if (room) {
            broadcastState(room);
        }
    });



    socket.on("game:flip", ({ roomid, cardId }) => {
        const room = roomdata[roomid];
        if (!room) return;
        if (room.players.length < 2) return;

        const card = room.cards.find((c) => c.id === cardId);
        if (!card || card.flipped || card.matched) return;
        card.flipped = true;
        room.flips.push(card);
        broadcastState(room);

        if (room.flips.length === 2) {
            const [card1, card2] = room.flips;

            // const previousTurn = room.currentTurn;
            // room.currentTurn = null;

            setTimeout(() => {
                if (card1.image !== card2.image) {
                    card1.flipped = false;
                    card2.flipped = false;

                    const [p1, p2] = room.players;
                    room.currentTurn = socket.id === p1 ? p2 : p1;
                }
                else {
                    card1.matched = true;
                    card2.matched = true;
                    room.scores[socket.id] += 1;
                }
                room.flips = []
                broadcastState(room);
                const allMatched = room.cards.every((card) => card.matched === true);
                if (allMatched) {
                    let win = getWinner(room.scores)
                    io.to(roomid).emit("game:over", {
                        scores: room.scores,
                        winner: win,
                    });
                }
            }, 1000)
        }
    })

    socket.on("room:message", ({ roomId, message }) => {
        const room = roomdata[roomId];
        if (!room) {
            return;
        }
        io.to(roomId).emit("room:message", {
                from: socket.id,
                text: message
            });
    });


    socket.on("disconnect", () => {
        for (const roomid in roomdata) {
            const room = roomdata[roomid];
            if (room.players.includes(socket.id)) {
                room.players = room.players.filter((p) => p !== socket.id);
                delete room.scores[socket.id];
                io.to(roomid).emit("player:left");
                if (room.players.length === 0) {
                    delete roomdata[roomid];
                } else {
                    broadcastState(room);
                }
            }
        }
    });


})

function getWinner(scores) {
    const entries = Object.entries(scores);
    const [player1, score1] = entries[0];
    const [player2, score2] = entries[1];

    if (score1 > score2) return player1;
    if (score2 > score1) return player2;
    return null;
}

app.get("/", (req, res) => {
    res.send("conn ok ")
})

server.listen(5000, () => {
    console.log("server started")
})