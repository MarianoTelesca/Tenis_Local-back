const express = require('express');
const bodyParser = require('body-parser');
const connection = require('./db');
const router = express.Router();

const app = express();
const port = 8888;

app.use(bodyParser.urlencoded( { extended: true }));
app.use(bodyParser.json())

// Código para evitar el error de CORS de seguridad cuando conectamos back con front
const cors = require('cors');
app.use(cors({
    origin: 'http://localhost:5173'
}));

app.get("/", (req, res) => {
    res.send("mensaje");
} );

// Se incluyen las rutas que se van creando para todas las tablas
app.use('/api', require("./src/routes/canchaRoute"));
app.use('/api', require('./src/routes/usuarioRoute'));
app.use('/api', require('./src/routes/perfilJugadorRoute'));
app.use('/api', require('./src/routes/perfilClubRoute'));
app.use('/api', require('./src/routes/partidoRoute'));
app.use('/api', require("./src/routes/reservaRoute"));
//app.use('/api', require('./src/routes/postulacionRoute'));

// Personalización error 404
app.use((req, res, next) => {
    res.status(404).send('estructura 404')
} );

app.listen(port, () => {
    console.log('servidor iniciado en: http://localhost:' + port);
} );