const DanmakuApp = (function() {
    let socket = null;
    let currentUser = null;
    let currentRoomId = null;
    let blockedUsers = [];
    let showDanmaku = true;
    let selectedColor = null;
    let danmakuTracks = [];
    const MAX_TRACKS = 10;
    const userNicknameMap = {};

    const levelColors = [
        '#999999',
        '#333333',
        '#0066cc',
        '#009933',
        '#ff9900',
        '#ff3333',
        '#9933ff',
        '#ff3399'
    ];

    function init() {
        bindEvents();
        initDanmakuTracks();
    }

    function bindEvents() {
        document.getElementById('login-form').addEventListener('submit', handleLogin);
        document.getElementById('send-danmaku-btn').addEventListener('click', sendDanmaku);
        document.getElementById('danmaku-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                sendDanmaku();
            }
        });
        document.getElementById('leave-btn').addEventListener('click', leaveRoom);
        document.getElementById('show-danmaku').addEventListener('change', (e) => {
            showDanmaku = e.target.checked;
            const danmakuLayer = document.getElementById('danmaku-layer');
            danmakuLayer.style.display = showDanmaku ? 'block' : 'none';
        });
        document.getElementById('block-toggle-btn').addEventListener('click', toggleBlockPanel);
        document.getElementById('close-block-panel').addEventListener('click', hideBlockPanel);
        document.getElementById('block-user-btn').addEventListener('click', handleBlockUser);
        
        document.querySelectorAll('.color-option').forEach(option => {
            option.addEventListener('click', function() {
                document.querySelectorAll('.color-option').forEach(opt => opt.classList.remove('selected'));
                this.classList.add('selected');
                selectedColor = this.getAttribute('data-color');
            });
        });
    }

    function initDanmakuTracks() {
        danmakuTracks = [];
        for (let i = 0; i < MAX_TRACKS; i++) {
            danmakuTracks.push({
                index: i,
                lastUsed: 0,
                available: true
            });
        }
    }

    function connectSocket() {
        if (socket) {
            socket.disconnect();
        }
        
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const url = `${protocol}//${window.location.host}`;
        socket = io(url, {
            transports: ['websocket', 'polling']
        });
        
        socket.on('connect', () => {
            console.log('已连接到服务器');
        });
        
        socket.on('disconnect', () => {
            console.log('与服务器断开连接');
            showToast('与服务器断开连接', 'error');
        });
        
        socket.on('joined', (data) => {
            console.log('加入房间成功', data);
            currentUser = data.user;
            updateUserInfo();
        });
        
        socket.on('onlineCount', (count) => {
            updateOnlineCount(count);
        });
        
        socket.on('recentDanmaku', (danmakuList) => {
            console.log('收到历史弹幕', danmakuList.length);
            danmakuList.forEach(danmaku => {
                addChatMessage(danmaku, false);
            });
        });
        
        socket.on('danmaku', (danmaku) => {
            console.log('收到弹幕', danmaku);
            handleNewDanmaku(danmaku);
        });
        
        socket.on('danmakuResult', (result) => {
            if (!result.success) {
                showToast(result.message, 'error');
            }
        });
        
        socket.on('systemMessage', (message) => {
            addSystemMessage(message.message);
        });
        
        socket.on('blockResult', (result) => {
            showToast(result.message, result.success ? 'success' : 'error');
            if (result.success) {
                refreshBlockedUsersList();
            }
        });
        
        socket.on('unblockResult', (result) => {
            showToast(result.message, result.success ? 'success' : 'error');
            if (result.success) {
                refreshBlockedUsersList();
            }
        });
    }

    function handleLogin(e) {
        e.preventDefault();
        
        const roomId = document.getElementById('room-id').value.trim();
        const nickname = document.getElementById('nickname').value.trim();
        const level = parseInt(document.getElementById('level').value) || 1;
        
        if (!roomId || !nickname) {
            showToast('请填写直播间ID和昵称', 'error');
            return;
        }
        
        currentRoomId = roomId;
        const userId = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        
        connectSocket();
        
        socket.once('connect', () => {
            socket.emit('join', {
                roomId: roomId,
                userId: userId,
                nickname: nickname,
                level: level
            });
            
            document.getElementById('room-id-display').textContent = roomId;
            document.getElementById('login-page').classList.remove('active');
            document.getElementById('room-page').classList.add('active');
            
            showToast(`已进入直播间 ${roomId}`, 'success');
        });
    }

    function sendDanmaku() {
        const input = document.getElementById('danmaku-input');
        const content = input.value.trim();
        
        if (!content) {
            showToast('请输入弹幕内容', 'error');
            return;
        }
        
        if (!socket || !currentUser) {
            showToast('未连接到服务器', 'error');
            return;
        }
        
        const color = selectedColor || getLevelColor(currentUser.level);
        
        socket.emit('danmaku', {
            roomId: currentRoomId,
            userId: currentUser.id,
            content: content,
            color: color
        });
        
        input.value = '';
    }

    function handleNewDanmaku(danmaku) {
        if (blockedUsers.includes(danmaku.userId)) {
            console.log('屏蔽了用户的弹幕:', danmaku.nickname);
            return;
        }
        
        addDanmakuToLayer(danmaku);
        addChatMessage(danmaku, true);
    }

    function addDanmakuToLayer(danmaku) {
        if (!showDanmaku) return;
        
        const danmakuLayer = document.getElementById('danmaku-layer');
        const danmakuElement = document.createElement('div');
        danmakuElement.className = 'danmaku-item';
        
        const levelBadge = `<span class="level-badge" style="color: ${getLevelColor(danmaku.level)}">Lv.${danmaku.level}</span>`;
        const nicknameSpan = `<span class="nickname" style="color: ${danmaku.color}">${escapeHtml(danmaku.nickname)}</span>`;
        const contentSpan = `<span style="color: ${danmaku.color}">${escapeHtml(danmaku.content)}</span>`;
        
        danmakuElement.innerHTML = levelBadge + nicknameSpan + ': ' + contentSpan;
        
        const track = getAvailableTrack();
        const trackHeight = danmakuLayer.offsetHeight / MAX_TRACKS;
        danmakuElement.style.top = `${track.index * trackHeight + 10}px`;
        danmakuElement.style.right = '0';
        
        const textLength = danmakuElement.innerHTML.length;
        const speed = Math.max(6, 12 - Math.floor(textLength / 10));
        danmakuElement.style.animationDuration = `${speed}s`;
        
        danmakuLayer.appendChild(danmakuElement);
        
        track.lastUsed = Date.now();
        track.available = false;
        
        setTimeout(() => {
            track.available = true;
        }, speed * 1000 * 0.7);
        
        danmakuElement.addEventListener('animationend', () => {
            danmakuElement.remove();
        });
    }

    function getAvailableTrack() {
        const availableTracks = danmakuTracks.filter(t => t.available);
        
        if (availableTracks.length > 0) {
            const randomIndex = Math.floor(Math.random() * availableTracks.length);
            return availableTracks[randomIndex];
        }
        
        let oldestTrack = danmakuTracks[0];
        for (const track of danmakuTracks) {
            if (track.lastUsed < oldestTrack.lastUsed) {
                oldestTrack = track;
            }
        }
        return oldestTrack;
    }

    function addChatMessage(danmaku, scrollToBottom = true) {
        if (!userNicknameMap[danmaku.userId]) {
            userNicknameMap[danmaku.userId] = danmaku.nickname;
        }
        
        const chatMessages = document.getElementById('chat-messages');
        const messageElement = document.createElement('div');
        messageElement.className = 'chat-message';
        
        const time = new Date(danmaku.timestamp).toLocaleTimeString();
        const levelBadge = `<span class="level-badge" style="color: ${getLevelColor(danmaku.level)}">Lv.${danmaku.level}</span>`;
        const nicknameSpan = `<span class="nickname" style="color: ${danmaku.color}" title="用户ID: ${danmaku.userId}">${escapeHtml(danmaku.nickname)}</span>`;
        const contentSpan = `<span style="color: ${danmaku.color}">${escapeHtml(danmaku.content)}</span>`;
        const isBlocked = blockedUsers.includes(danmaku.userId);
        const blockButtonClass = isBlocked ? 'unblock-btn' : 'block-btn';
        const blockButtonText = isBlocked ? '取消屏蔽' : '屏蔽';
        const blockButtonTitle = isBlocked ? `取消屏蔽用户 ${danmaku.nickname}` : `屏蔽用户 ${danmaku.nickname}`;
        
        messageElement.innerHTML = `
            <div class="message-content">
                <span class="time">${time}</span>
                ${levelBadge}
                ${nicknameSpan}: ${contentSpan}
            </div>
            <div class="message-actions">
                <span class="user-id-tooltip" title="点击复制用户ID">ID: ${danmaku.userId.substring(0, 12)}...</span>
                <button class="btn btn-tiny ${blockButtonClass}" data-user-id="${danmaku.userId}" data-nickname="${escapeHtml(danmaku.nickname)}" title="${blockButtonTitle}">${blockButtonText}</button>
            </div>
        `;
        
        messageElement.dataset.userId = danmaku.userId;
        messageElement.dataset.nickname = danmaku.nickname;
        
        const blockButton = messageElement.querySelector('.btn-tiny');
        blockButton.addEventListener('click', (e) => {
            const userId = e.target.getAttribute('data-user-id');
            const nickname = e.target.getAttribute('data-nickname');
            
            if (e.target.classList.contains('block-btn')) {
                if (confirm(`确定要屏蔽用户 "${nickname}" 吗？屏蔽后将不再显示该用户的弹幕。`)) {
                    blockUser(userId);
                    e.target.classList.remove('block-btn');
                    e.target.classList.add('unblock-btn');
                    e.target.textContent = '取消屏蔽';
                    e.target.title = `取消屏蔽用户 ${nickname}`;
                }
            } else {
                if (confirm(`确定要取消屏蔽用户 "${nickname}" 吗？`)) {
                    unblockUser(userId);
                    e.target.classList.remove('unblock-btn');
                    e.target.classList.add('block-btn');
                    e.target.textContent = '屏蔽';
                    e.target.title = `屏蔽用户 ${nickname}`;
                }
            }
        });
        
        const userIdTooltip = messageElement.querySelector('.user-id-tooltip');
        userIdTooltip.addEventListener('click', () => {
            navigator.clipboard.writeText(danmaku.userId).then(() => {
                showToast(`已复制用户ID到剪贴板`, 'success');
            }).catch(() => {
                prompt('用户ID（点击复制）:', danmaku.userId);
            });
        });
        
        messageElement.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            if (confirm(`是否屏蔽用户 ${danmaku.nickname}？\n用户ID: ${danmaku.userId}`)) {
                blockUser(danmaku.userId);
                const btn = messageElement.querySelector('.btn-tiny');
                if (btn && btn.classList.contains('block-btn')) {
                    btn.classList.remove('block-btn');
                    btn.classList.add('unblock-btn');
                    btn.textContent = '取消屏蔽';
                }
            }
        });
        
        chatMessages.appendChild(messageElement);
        
        if (scrollToBottom) {
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }
        
        while (chatMessages.children.length > 200) {
            chatMessages.removeChild(chatMessages.firstChild);
        }
    }

    function addSystemMessage(message) {
        const chatMessages = document.getElementById('chat-messages');
        const messageElement = document.createElement('div');
        messageElement.className = 'chat-message system';
        messageElement.textContent = message;
        
        chatMessages.appendChild(messageElement);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function updateOnlineCount(count) {
        document.getElementById('online-count').textContent = `在线人数: ${count}`;
    }

    function updateUserInfo() {
        if (!currentUser) return;
        
        document.getElementById('user-nickname').textContent = currentUser.nickname;
        document.getElementById('user-nickname').style.color = currentUser.color;
        document.getElementById('user-level').textContent = `Lv.${currentUser.level}`;
        document.getElementById('user-level').style.backgroundColor = currentUser.color;
    }

    function getLevelColor(level) {
        const index = Math.min(level, levelColors.length - 1);
        return levelColors[index];
    }

    function leaveRoom() {
        if (socket && currentUser) {
            socket.emit('leave', {
                roomId: currentRoomId,
                userId: currentUser.id
            });
            socket.disconnect();
        }
        
        currentUser = null;
        currentRoomId = null;
        blockedUsers = [];
        
        document.getElementById('danmaku-layer').innerHTML = '';
        document.getElementById('chat-messages').innerHTML = '';
        
        document.getElementById('room-page').classList.remove('active');
        document.getElementById('login-page').classList.add('active');
        
        showToast('已离开直播间', 'success');
    }

    function toggleBlockPanel() {
        const blockPanel = document.getElementById('block-panel');
        if (blockPanel.classList.contains('hidden')) {
            showBlockPanel();
        } else {
            hideBlockPanel();
        }
    }

    function showBlockPanel() {
        const blockPanel = document.getElementById('block-panel');
        blockPanel.classList.remove('hidden');
        
        if (!document.querySelector('.overlay')) {
            const overlay = document.createElement('div');
            overlay.className = 'overlay';
            overlay.addEventListener('click', hideBlockPanel);
            document.body.appendChild(overlay);
        }
        
        refreshBlockedUsersList();
    }

    function hideBlockPanel() {
        const blockPanel = document.getElementById('block-panel');
        blockPanel.classList.add('hidden');
        
        const overlay = document.querySelector('.overlay');
        if (overlay) {
            overlay.remove();
        }
    }

    function refreshBlockedUsersList() {
        const listElement = document.getElementById('blocked-users-list');
        const noBlockedMsg = document.getElementById('no-blocked-users');
        
        listElement.innerHTML = '';
        
        if (blockedUsers.length === 0) {
            noBlockedMsg.style.display = 'block';
            return;
        }
        
        noBlockedMsg.style.display = 'none';
        
        blockedUsers.forEach(userId => {
            const nickname = userNicknameMap[userId] || '未知用户';
            const li = document.createElement('li');
            li.className = 'blocked-user-item';
            li.innerHTML = `
                <div class="blocked-user-info">
                    <span class="blocked-user-nickname">${escapeHtml(nickname)}</span>
                    <span class="blocked-user-id" title="用户ID">${userId.substring(0, 15)}...</span>
                </div>
                <button class="btn btn-small btn-danger unblock-list-btn" data-user-id="${userId}" title="取消屏蔽该用户">取消屏蔽</button>
            `;
            
            li.querySelector('.unblock-list-btn').addEventListener('click', () => {
                unblockUser(userId);
            });
            
            listElement.appendChild(li);
        });
    }

    function handleBlockUser() {
        const input = document.getElementById('block-user-id');
        const userId = input.value.trim();
        
        if (!userId) {
            showToast('请输入用户ID', 'error');
            return;
        }
        
        blockUser(userId);
        input.value = '';
    }

    function blockUser(userId) {
        if (blockedUsers.includes(userId)) {
            showToast('该用户已被屏蔽', 'error');
            return;
        }
        
        blockedUsers.push(userId);
        
        if (socket && currentUser) {
            socket.emit('block', {
                currentUserId: currentUser.id,
                targetUserId: userId
            });
        }
        
        refreshBlockedUsersList();
    }

    function unblockUser(userId) {
        const index = blockedUsers.indexOf(userId);
        if (index === -1) {
            showToast('该用户不在屏蔽列表中', 'error');
            return;
        }
        
        blockedUsers.splice(index, 1);
        
        if (socket && currentUser) {
            socket.emit('unblock', {
                currentUserId: currentUser.id,
                targetUserId: userId
            });
        }
        
        refreshBlockedUsersList();
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.className = `toast ${type}`;
        
        setTimeout(() => {
            toast.classList.add('hidden');
        }, 3000);
    }

    return {
        init: init
    };
})();

document.addEventListener('DOMContentLoaded', () => {
    DanmakuApp.init();
});
