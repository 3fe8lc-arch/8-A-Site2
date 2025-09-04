const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);
const path = require('path');
const multer = require('multer');
const fs = require('fs');

// uploads klasörü varsa yoksa oluştur
const uploadDir = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

// Multer ayarları
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        // Güvenli dosya ismi
        const safeName = file.originalname.replace(/[/\\?%*:|"<> ]/g, '-');
        cb(null, Date.now() + '-' + safeName);
    }
});
const upload = multer({ storage });

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Chat ve sosyal olaylar
io.on('connection', (socket) => {
    console.log('Bir kullanıcı bağlandı');

    socket.on('chat message', (msg) => io.emit('chat message', msg));
    socket.on('like post', (postId) => io.emit('like post', postId));
    socket.on('new comment', (data) => io.emit('new comment', data));

    socket.on('disconnect', () => console.log('Kullanıcı ayrıldı'));
});

// Dosya yükleme
app.post('/upload', upload.single('file'), (req, res) => {
    const file = req.file;
    const post = {
        id: Date.now(),
        user: req.body.user,
        type: file.mimetype,
        data: '/uploads/' + file.filename,
        likes: 0,
        comments: []
    };
    io.emit('new post', post);
    res.sendStatus(200);
});

http.listen(3000, () => console.log('Sunucu http://localhost:3000 adresinde çalışıyor'));
