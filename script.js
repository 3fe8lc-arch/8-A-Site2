const socket = io();

let userName = "";
const loginBtn = document.getElementById('loginBtn');
const userInput = document.getElementById('userName');

loginBtn.addEventListener('click', () => {
    const name = userInput.value.trim();
    if(!name) return alert("İsim gerekli");
    userName = name;
    document.getElementById('loginScreen').style.display = "none";
    document.getElementById('mainSite').style.display = "block";
});

// Chat
const sendBtn = document.getElementById('sendBtn');
const msgInput = document.getElementById('msgInput');
const messagesDiv = document.getElementById('messages');

sendBtn.addEventListener('click', () => {
    const msg = msgInput.value.trim();
    if(!msg) return;
    socket.emit('chat message', userName + ": " + msg);
    msgInput.value = "";
});

msgInput.addEventListener('keypress', (e) => { if(e.key === "Enter") sendBtn.click(); });

socket.on('chat message', (msg) => {
    const p = document.createElement('p');
    p.textContent = msg;
    messagesDiv.appendChild(p);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
});

// Dosya yükleme
const uploadBtn = document.getElementById('uploadBtn');
const fileInput = document.getElementById('fileInput');
const postsDiv = document.getElementById('posts');

uploadBtn.addEventListener('click', async () => {
    const file = fileInput.files[0];
    if(!file) return alert("Dosya seçilmedi!");
    const formData = new FormData();
    formData.append('file', file);
    formData.append('user', userName);

    try {
        const res = await fetch('/upload', { method: 'POST', body: formData });
        if(res.ok) {
            alert("Dosya yüklendi!");
            fileInput.value = "";
        } else {
            alert("Yükleme sırasında hata oluştu!");
        }
    } catch(err) {
        console.error(err);
        alert("Sunucuya bağlanılamadı!");
    }
});

// Postları göster
socket.on('new post', (post) => {
    const postDiv = document.createElement('div');
    postDiv.classList.add('post');
    postDiv.setAttribute('data-id', post.id);

    const nameP = document.createElement('p');
    nameP.textContent = post.user;
    postDiv.appendChild(nameP);

    if(post.type.startsWith('image/')) {
        const img = document.createElement('img');
        img.src = post.data;
        postDiv.appendChild(img);
    } else if(post.type.startsWith('video/')) {
        const video = document.createElement('video');
        video.src = post.data;
        video.controls = true;
        postDiv.appendChild(video);
    }

    // Beğeni
    const likeBtn = document.createElement('span');
    likeBtn.classList.add('likeBtn');
    likeBtn.textContent = `❤️ ${post.likes}`;
    likeBtn.addEventListener('click', () => socket.emit('like post', post.id));
    postDiv.appendChild(likeBtn);

    // Yorum
    const commentInput = document.createElement('input');
    commentInput.classList.add('commentInput');
    commentInput.placeholder = "Yorum yaz...";
    const commentSubmit = document.createElement('button');
    commentSubmit.classList.add('commentSubmit');
    commentSubmit.textContent = "Yolla";
    const commentsDiv = document.createElement('div');
    commentsDiv.classList.add('comments');

    commentSubmit.addEventListener('click', () => {
        const text = commentInput.value.trim();
        if(!text) return;
        const comment = { postId: post.id, user: userName, text };
        socket.emit('new comment', comment);
        commentInput.value = "";
    });

    postDiv.appendChild(commentInput);
    postDiv.appendChild(commentSubmit);
    postDiv.appendChild(commentsDiv);

    postsDiv.prepend(postDiv);
});

// Beğeni güncelleme
socket.on('like post', (postId) => {
    const postDiv = document.querySelector(`.post[data-id='${postId}']`);
    if(postDiv) {
        const likeBtn = postDiv.querySelector('.likeBtn');
        let likes = parseInt(likeBtn.textContent.split(' ')[1]);
        likes++;
        likeBtn.textContent = `❤️ ${likes}`;
    }
});

// Yorum güncelleme
socket.on('new comment', (data) => {
    const postDiv = document.querySelector(`.post[data-id='${data.postId}']`);
    if(postDiv) {
        const commentsDiv = postDiv.querySelector('.comments');
        const p = document.createElement('p');
        p.textContent = `${data.user}: ${data.text}`;
        commentsDiv.appendChild(p);
    }
});
