require('dotenv').config();
const express = require('express');
const { engine } = require('express-handlebars');
const session = require('express-session');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/database');

const app = express();
const PORT = process.env.PORT || 3000;

//Conectar a MongoDB
connectDB();

//Configurar CORS para permitir peticiones desde Vue
app.use(cors({
    origin: 'http://localhost:5173', //Puerto por defecto de Vite
    credentials: true
}));

//Configurar Handlebars
app.engine('hbs', engine({
    extname: '.hbs',
    defaultLayout: 'main',
    layoutsDir: path.join(__dirname, 'views/layouts'),
    partialsDir: path.join(__dirname, 'views/partials'),
    helpers: {
        ifEquals: function(arg1, arg2, options) {
            return (arg1 == arg2) ? options.fn(this) : options.inverse(this);
        }
    },
    runtimeOptions: {
        allowProtoPropertiesByDefault: true,
        allowProtoMethodsByDefault: true
    }
}));
app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, 'views'));

//Middlewares
app.use(express.urlencoded({extended : true}));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

//Configurar sesiones
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false, 
        maxAge: 1000 * 60 * 60 * 24 //24 horas
    }
}));

app.use((req, res, next) => {
    res.locals.user = req.session.user || null;
    next();
});

//Rutas
const productRoutes = require('./routes/products');
const authRoutes =  require('./routes/auth');
const chatRoutes = require('./routes/chat');

app.use('/products', productRoutes);
app.use('/auth', authRoutes);
app.use('/chat', chatRoutes);

//Rutas API REST 
const apiRoutes = require('./routes/api');
app.use('/api', apiRoutes);

//Ruta principal
app.get('/', (req, res) =>{
    res.redirect('/products');
});

//Iniciar servidor con Socket.io
const http = require('http');
const socketIo = require('socket.io');

const server = http.createServer(app);
const io = socketIo(server);

//Configurar Socket.io
io.on('connection', (socket) => {
    console.log('Usuario conectado:', socket.id);

    //Escuchar mensajes del chat
    socket.on('chat-message', (data) => {
        console.log('Mensaje recibido:', data);
        //Enviar mensaje a todos los usuarios conectados
        io.emit('chat-message', {
            username: data.username,
            message: data.message,
            timestamp: new Date().toLocaleDateString('es-ES', {
                hour: '2-digit',
                minute: '2-digit'
            })
        });
    });

    //Usuario desconectado
    socket.on('disconnect', () => {
        console.log('Usuario desconectado:', socket.id);
    });
});

server.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
    console.log(`API REST disponible en http://localhost:${PORT}/api`);
});
