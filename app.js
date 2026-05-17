const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");
const session = require("express-session");

const {entrarNaSala, pedirPalavra, verificarPalavra, sairDaSala} = require("./controllers/salas");

const app = express();
const server = http.createServer(app);
const io = new Server(server);
require('dotenv').config();
const connectDB = require('./config/db');
connectDB();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const sessionMiddleware = session({
    secret: "segredo-temporario-123",
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 24 }
});

app.use(sessionMiddleware);

// Partilhar a sessão com os sockets para sabermos que utilizador está
// por trás de cada socket (necessário para gravar estatísticas).
io.engine.use(sessionMiddleware);

const indexRoutes = require("./routes/index");
const authRoutes = require("./routes/authRoutes");

app.use("/", indexRoutes);
app.use("/", authRoutes);

io.on("connection", (socket) => {

    socket.on("entrar_na_sala", async (codigoSala) => {
        await entrarNaSala(io, socket, codigoSala);
    });

    socket.on("pedir_palavra", async () => {
        await pedirPalavra(io, socket);
    });

    socket.on("verificar_palavra", async (texto) => {
        await verificarPalavra(io, socket, texto);
    });

    socket.on("disconnect", () => {
        sairDaSala(io, socket);
    });
});


server.listen(3000, () => {
    console.log("Server started on port 3000");
});