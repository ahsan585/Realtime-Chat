// ========================================================
// PulseChat - Frontend Application Controller
// Real-Time Chat, Custom Avatar Upload, Gender Directory & WebRTC Video Call
// ========================================================

document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements - Profile Modal
  const profileModal = document.getElementById('profile-modal');
  const btnSaveProfile = document.getElementById('btn-save-profile');
  const nameInput = document.getElementById('name-input');
  const btnRandomName = document.getElementById('btn-random-name');
  const modalAvatarPreview = document.getElementById('modal-avatar-preview');
  const chooseAvatarFileBtn = document.getElementById('choose-avatar-file-btn');
  const avatarFileInput = document.getElementById('avatar-file-input');
  const presetAvatars = document.getElementById('preset-avatars');
  const genderMaleBtn = document.getElementById('gender-male-btn');
  const genderFemaleBtn = document.getElementById('gender-female-btn');

  // DOM Elements - Sidebar & Tabs
  const sidebar = document.getElementById('sidebar');
  const mobileToggle = document.getElementById('mobile-toggle');
  const tabRoomsBtn = document.getElementById('tab-rooms-btn');
  const tabPeopleBtn = document.getElementById('tab-people-btn');
  const paneRooms = document.getElementById('pane-rooms');
  const panePeople = document.getElementById('pane-people');
  const peopleCountBadge = document.getElementById('people-count-badge');
  const roomsList = document.getElementById('rooms-list');
  const peopleList = document.getElementById('people-list');
  const filterInput = document.getElementById('filter-input');
  const genderFilterPills = document.querySelectorAll('.filter-pill');

  // DOM Elements - Current User Footer
  const myAvatarDisplay = document.getElementById('my-avatar-display');
  const myUsernameDisplay = document.getElementById('my-username-display');
  const myGenderDisplay = document.getElementById('my-gender-display');
  const settingsBtn = document.getElementById('settings-btn');
  const soundBtn = document.getElementById('sound-btn');

  // DOM Elements - Chat Area
  const activeChatAvatar = document.getElementById('active-chat-avatar');
  const activeChatTitle = document.getElementById('active-chat-title');
  const activeChatSub = document.getElementById('active-chat-sub');
  const headerCallBtn = document.getElementById('header-call-btn');
  const messagesContainer = document.getElementById('messages-container');
  const typingIndicator = document.getElementById('typing-indicator');
  const typingText = document.getElementById('typing-text');

  // DOM Elements - Composer
  const chatForm = document.getElementById('chat-form');
  const msgInput = document.getElementById('msg-input');
  const attachFileBtn = document.getElementById('attach-file-btn');
  const mediaFileInput = document.getElementById('media-file-input');
  const voiceRecordBtn = document.getElementById('voice-record-btn');
  const emojiBtn = document.getElementById('emoji-btn');
  const emojiPicker = document.getElementById('emoji-picker');
  const replyBar = document.getElementById('reply-bar');
  const replyText = document.getElementById('reply-text');
  const cancelReply = document.getElementById('cancel-reply');
  const attachmentBar = document.getElementById('attachment-bar');
  const attachmentImgPreview = document.getElementById('attachment-img-preview');
  const attachmentFilename = document.getElementById('attachment-filename');
  const removeAttachment = document.getElementById('remove-attachment');

  // DOM Elements - Video Call Modal
  const videoCallModal = document.getElementById('video-call-modal');
  const localVideo = document.getElementById('local-video');
  const remoteVideo = document.getElementById('remote-video');
  const remotePlaceholder = document.getElementById('remote-placeholder');
  const remoteCallAvatar = document.getElementById('remote-call-avatar');
  const remoteCallName = document.getElementById('remote-call-name');
  const callPartnerTitle = document.getElementById('call-partner-title');
  const callTimerEl = document.getElementById('call-timer');
  const btnToggleMic = document.getElementById('btn-toggle-mic');
  const btnToggleCam = document.getElementById('btn-toggle-cam');
  const btnEndCall = document.getElementById('btn-end-call');

  // DOM Elements - Incoming Call Dialog
  const incomingCallDialog = document.getElementById('incoming-call-dialog');
  const incomingCallerAvatar = document.getElementById('incoming-caller-avatar');
  const incomingCallerName = document.getElementById('incoming-caller-name');
  const btnAcceptCall = document.getElementById('btn-accept-call');
  const btnDeclineCall = document.getElementById('btn-decline-call');

  // ==========================================
  // Persistent ID — generated once, kept forever
  // ==========================================
  function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = Math.random() * 16 | 0;
      return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
    });
  }

  // Get or create a permanent user ID stored in localStorage
  let persistentId = localStorage.getItem('pc_persistent_id');
  if (!persistentId) {
    persistentId = generateUUID();
    localStorage.setItem('pc_persistent_id', persistentId);
  }

  // State
  let socket = null;
  let currentUser = {
    username: localStorage.getItem('pc_username') || '',
    avatar: localStorage.getItem('pc_avatar') || '👦',
    gender: localStorage.getItem('pc_gender') || 'male',
    room: 'general'
  };

  let activeChat = {
    type: 'room', // 'room' or 'dm'
    id: 'general',
    name: 'General Hub',
    avatar: '💬',
    targetSocketId: null
  };

  let onlineUsers = [];
  let currentGenderFilter = 'all';
  let activeReplyTarget = null;
  let currentAttachment = null;
  let typingTimeout = null;
  let isTyping = false;

  // WebRTC Call State
  let peerConnection = null;
  let localStream = null;
  let activeCallPartnerSocketId = null;
  let callTimerInterval = null;
  let callDurationSeconds = 0;
  let isMicMuted = false;
  let isCamOff = false;
  let pendingIncomingCall = null;

  const RTC_CONFIG = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' }
    ]
  };

  // Emojis for Tray
  const QUICK_EMOJIS = ['😊', '😂', '🔥', '❤️', '👍', '🎉', '🚀', '😍', '😎', '✨', '👏', '💯', '🌸', '🍕', '☕', '💡', '🌟', '🥳'];
  QUICK_EMOJIS.forEach(em => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = em;
    btn.addEventListener('click', () => {
      msgInput.value += em;
      msgInput.focus();
    });
    emojiPicker.appendChild(btn);
  });

  // ==========================================
  // Profile Setup & Custom Avatar Upload
  // ==========================================
  function updateAvatarPreview(avatar) {
    if (avatar.startsWith('data:image')) {
      modalAvatarPreview.innerHTML = `<img src="${avatar}" alt="Avatar">`;
    } else {
      modalAvatarPreview.innerHTML = avatar;
    }
  }

  // Preload saved profile
  if (currentUser.username) {
    nameInput.value = currentUser.username;
  }
  updateAvatarPreview(currentUser.avatar);

  if (currentUser.gender === 'female') {
    genderFemaleBtn.classList.add('active');
    genderMaleBtn.classList.remove('active');
  } else {
    genderMaleBtn.classList.add('active');
    genderFemaleBtn.classList.remove('active');
  }

  // Gender Selection
  genderMaleBtn.addEventListener('click', () => {
    genderMaleBtn.classList.add('active');
    genderFemaleBtn.classList.remove('active');
    currentUser.gender = 'male';
    if (!currentUser.avatar || currentUser.avatar === '👧') {
      currentUser.avatar = '👦';
      updateAvatarPreview('👦');
    }
  });

  genderFemaleBtn.addEventListener('click', () => {
    genderFemaleBtn.classList.add('active');
    genderMaleBtn.classList.remove('active');
    currentUser.gender = 'female';
    if (!currentUser.avatar || currentUser.avatar === '👦') {
      currentUser.avatar = '👧';
      updateAvatarPreview('👧');
    }
  });

  // Upload Custom Photo as Avatar
  chooseAvatarFileBtn.addEventListener('click', () => {
    avatarFileInput.click();
  });

  avatarFileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file (JPG, PNG, WebP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      currentUser.avatar = event.target.result;
      updateAvatarPreview(currentUser.avatar);
      presetAvatars.querySelectorAll('.preset-avatar').forEach(p => p.classList.remove('active'));
    };
    reader.readAsDataURL(file);
  });

  // Preset Avatars
  presetAvatars.querySelectorAll('.preset-avatar').forEach(p => {
    p.addEventListener('click', () => {
      presetAvatars.querySelectorAll('.preset-avatar').forEach(x => x.classList.remove('active'));
      p.classList.add('active');
      currentUser.avatar = p.dataset.avatar;
      updateAvatarPreview(currentUser.avatar);
    });
  });

  // Random Name generator
  const NAMES = ['Ahsan', 'Sarah', 'Zayn', 'Ayesha', 'Hamza', 'Fatima', 'Ali', 'Zoya', 'Bilal', 'Anaya'];
  btnRandomName.addEventListener('click', () => {
    const pick = NAMES[Math.floor(Math.random() * NAMES.length)] + '_' + Math.floor(10 + Math.random() * 90);
    nameInput.value = pick;
  });

  // Save Profile & Join Chat
  btnSaveProfile.addEventListener('click', () => {
    let name = nameInput.value.trim();
    if (!name) {
      name = (currentUser.gender === 'female' ? 'Girl_' : 'Boy_') + Math.floor(100 + Math.random() * 900);
    }
    currentUser.username = name;

    localStorage.setItem('pc_username', currentUser.username);
    localStorage.setItem('pc_avatar', currentUser.avatar);
    localStorage.setItem('pc_gender', currentUser.gender);

    renderMyFooterProfile();
    profileModal.style.display = 'none';

    // Init sound engine
    if (window.soundEngine) window.soundEngine.init();

    if (!socket) {
      connectSocket();
    } else {
      // Re-join with updated profile (e.g. after settings change)
      socket.emit('user:join', {
        persistentId,
        username: currentUser.username,
        avatar: currentUser.avatar,
        gender: currentUser.gender,
        room: activeChat.type === 'room' ? activeChat.id : 'general'
      });
    }
  });

  settingsBtn.addEventListener('click', () => {
    // Show delete section only to users who already have a saved account
    const deleteSection = document.getElementById('delete-account-section');
    if (deleteSection && localStorage.getItem('pc_username')) {
      deleteSection.style.display = 'block';
    }
    profileModal.style.display = 'flex';
  });

  // Delete Account
  const btnDeleteAccount = document.getElementById('btn-delete-account');
  if (btnDeleteAccount) {
    btnDeleteAccount.addEventListener('click', () => {
      const confirmDelete = confirm(
        'Kya aap sure hain? \n\nYe action permanent hai:\n• Tumhara account delete ho jayega\n• Har jagah logout ho jaoge\n• Phir se naya account banana parega'
      );
      if (!confirmDelete) return;

      if (socket) {
        socket.emit('user:delete_account', { persistentId });
      } else {
        // If socket not connected yet, just clear local data
        clearAccountLocally();
      }
    });
  }

  // Listen for server confirmation of account deletion
  function handleAccountDeleted() {
    clearAccountLocally();
    alert('Account delete ho gaya. Ab ek naya account banao!');
    location.reload();
  }

  function clearAccountLocally() {
    localStorage.removeItem('pc_persistent_id');
    localStorage.removeItem('pc_username');
    localStorage.removeItem('pc_avatar');
    localStorage.removeItem('pc_gender');
    // Generate fresh ID for next registration
    persistentId = generateUUID();
    localStorage.setItem('pc_persistent_id', persistentId);
  }

  function renderMyFooterProfile() {
    myUsernameDisplay.textContent = currentUser.username;
    myGenderDisplay.textContent = currentUser.gender === 'female' ? '👧 Ladki (Girl)' : '👦 Ladka (Boy)';
    if (currentUser.avatar.startsWith('data:image')) {
      myAvatarDisplay.innerHTML = `<img src="${currentUser.avatar}" alt="Me">`;
    } else {
      myAvatarDisplay.innerHTML = currentUser.avatar;
    }
  }

  // ==========================================
  // Auto-connect on page load
  // This allows persistent users to bypass the profile modal on refresh
  // ==========================================
  connectSocket();

  // ==========================================
  // Sidebar Navigation Tabs & Filters
  // ==========================================
  tabRoomsBtn.addEventListener('click', () => {
    tabRoomsBtn.classList.add('active');
    tabPeopleBtn.classList.remove('active');
    paneRooms.classList.add('active');
    panePeople.classList.remove('active');
  });

  tabPeopleBtn.addEventListener('click', () => {
    tabPeopleBtn.classList.add('active');
    tabRoomsBtn.classList.remove('active');
    panePeople.classList.add('active');
    paneRooms.classList.remove('active');
  });

  genderFilterPills.forEach(pill => {
    pill.addEventListener('click', () => {
      genderFilterPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      currentGenderFilter = pill.dataset.filter;
      renderPeopleList();
    });
  });

  // Search filter for rooms and people
  filterInput.addEventListener('input', () => {
    const q = filterInput.value.trim().toLowerCase();
    // Filter rooms
    roomsList.querySelectorAll('.list-item').forEach(item => {
      const title = item.querySelector('.item-title')?.textContent?.toLowerCase() || '';
      const sub = item.querySelector('.item-subtitle')?.textContent?.toLowerCase() || '';
      item.style.display = (!q || title.includes(q) || sub.includes(q)) ? '' : 'none';
    });
    // Filter people (re-render with query)
    renderPeopleList(q);
  });

  // Switch Room from Sidebar
  roomsList.querySelectorAll('.list-item').forEach(item => {
    item.addEventListener('click', () => {
      const roomKey = item.dataset.room;
      openRoomChat(roomKey);
    });
  });

  function openRoomChat(roomKey) {
    activeChat = {
      type: 'room',
      id: roomKey,
      name: ROOM_NAMES[roomKey] || roomKey,
      avatar: ROOM_ICONS[roomKey] || '💬',
      targetSocketId: null
    };

    roomsList.querySelectorAll('.list-item').forEach(i => {
      i.classList.toggle('active', i.dataset.room === roomKey);
    });

    updateChatHeader();
    if (socket) socket.emit('room:switch', roomKey);
    if (window.innerWidth <= 800) sidebar.classList.remove('open');
  }

  const ROOM_NAMES = {
    general: 'General Hub',
    techtalk: 'Tech & Dev',
    random: 'Random Lounge',
    creative: 'Creative Hub'
  };

  const ROOM_ICONS = {
    general: '💬',
    techtalk: '⚡',
    random: '🎉',
    creative: '🎨'
  };

  // Open Direct Chat with an Online User
  function openDirectChat(user) {
    activeChat = {
      type: 'dm',
      id: user.username,
      name: user.username,
      avatar: user.avatar,
      gender: user.gender,
      targetSocketId: user.id
    };

    updateChatHeader();
    messagesContainer.innerHTML = '';

    const intro = document.createElement('div');
    intro.className = 'system-msg';
    intro.innerHTML = `Direct 1-on-1 private chat with <strong>${escapeHtml(user.username)}</strong> (${user.gender === 'female' ? '👧 Ladki' : '👦 Ladka'}). All messages saved to DB!`;
    messagesContainer.appendChild(intro);

    if (socket) socket.emit('dm:history', user.username);
    if (window.innerWidth <= 800) sidebar.classList.remove('open');
  }

  function updateChatHeader() {
    activeChatTitle.textContent = activeChat.name;
    if (activeChat.avatar.startsWith('data:image')) {
      activeChatAvatar.innerHTML = `<img src="${activeChat.avatar}" alt="Avatar">`;
    } else {
      activeChatAvatar.innerHTML = activeChat.avatar;
    }

    if (activeChat.type === 'room') {
      activeChatSub.textContent = 'Public Group Room (Saved to db.json)';
      headerCallBtn.style.display = 'flex'; // Always show — click shows guidance if no DM open
      headerCallBtn.title = 'Select a user from People tab to video call';
    } else {
      activeChatSub.textContent = `1-on-1 Private Chat • ${activeChat.gender === 'female' ? '👧 Girl' : '👦 Boy'} (Online)`;
      headerCallBtn.style.display = 'flex';
      headerCallBtn.title = `Call ${activeChat.name}`;
    }
  }

  // Header Call Button (for active DM)
  headerCallBtn.addEventListener('click', () => {
    if (activeChat.type === 'dm' && activeChat.targetSocketId) {
      initiateCall(activeChat.targetSocketId, activeChat.name, activeChat.avatar);
    } else {
      alert('Please select an online user from the "People Online" tab to start a video call.');
    }
  });

  // Render Online People Directory
  function renderPeopleList(searchQuery = '') {
    peopleList.innerHTML = '';
    const q = searchQuery.toLowerCase();
    const otherUsers = onlineUsers.filter(u => u.username !== currentUser.username);
    peopleCountBadge.textContent = otherUsers.length;

    const filtered = otherUsers.filter(u => {
      if (currentGenderFilter === 'male' && u.gender !== 'male') return false;
      if (currentGenderFilter === 'female' && u.gender !== 'female') return false;
      if (q && !u.username.toLowerCase().includes(q)) return false;
      return true;
    });

    if (filtered.length === 0) {
      peopleList.innerHTML = `<div style="text-align:center; padding:20px; color:var(--text-dim); font-size:12px;">No users online in this category right now. Open another browser tab to chat together!</div>`;
      return;
    }

    filtered.forEach(u => {
      const card = document.createElement('div');
      card.className = 'person-card';

      let avatarHtml = '';
      if (u.avatar && u.avatar.startsWith('data:image')) {
        avatarHtml = `<img src="${u.avatar}" class="person-avatar-img" alt="${escapeHtml(u.username)}">`;
      } else {
        avatarHtml = u.avatar || '👦';
      }

      const genderLabel = u.gender === 'female' ? '👧 Ladki' : '👦 Ladka';
      const genderClass = u.gender === 'female' ? 'gender-female' : 'gender-male';

      card.innerHTML = `
        <div class="person-left">
          <div class="person-avatar-wrap">${avatarHtml}</div>
          <div class="person-details">
            <span class="person-name">${escapeHtml(u.username)}</span>
            <span class="gender-badge ${genderClass}">${genderLabel}</span>
          </div>
        </div>
        <div class="person-actions">
          <button class="btn-action-sm btn-dm" title="Chat 1-on-1">💬 Chat</button>
          <button class="btn-action-sm btn-action-call btn-call-user" title="Free Video Call">📹 Call</button>
        </div>
      `;

      card.querySelector('.btn-dm').addEventListener('click', () => {
        openDirectChat(u);
      });

      card.querySelector('.btn-call-user').addEventListener('click', () => {
        initiateCall(u.id, u.username, u.avatar);
      });

      peopleList.appendChild(card);
    });
  }

  // ==========================================
  // Socket.IO Connection & Events
  // ==========================================
  function connectSocket() {
    socket = io();

    // Track if this is first connect or a reconnect
    let isFirstConnect = true;

    socket.on('connect', () => {
      if (isFirstConnect) {
        isFirstConnect = false;
        // First time: try to restore existing account by persistentId
        socket.emit('user:restore', {
          persistentId,
          room: activeChat.type === 'room' ? activeChat.id : 'general'
        });
      } else {
        // Reconnect after a brief disconnect — silently rejoin without system message
        if (currentUser.username) {
          socket.emit('user:rejoin_silent', {
            persistentId,
            username: currentUser.username,
            avatar: currentUser.avatar,
            gender: currentUser.gender,
            room: activeChat.type === 'room' ? activeChat.id : 'general'
          });
        } else {
          // No user yet, just show modal
          profileModal.style.display = 'flex';
        }
      }
    });

    // Server response: restore existing user (skip modal) or show modal
    socket.on('user:restore_result', ({ found, profile, room, info, history }) => {
      if (found && profile) {
        // User found — restore session without showing modal
        currentUser.id = profile.id;
        currentUser.username = profile.username;
        currentUser.avatar = profile.avatar;
        currentUser.gender = profile.gender;
        currentUser.room = room;

        // Update localStorage to stay in sync
        localStorage.setItem('pc_username', profile.username);
        localStorage.setItem('pc_avatar', profile.avatar);
        localStorage.setItem('pc_gender', profile.gender);

        renderMyFooterProfile();
        profileModal.style.display = 'none';

        activeChat.id = room;
        activeChat.name = info.name;
        activeChat.avatar = info.icon;
        updateChatHeader();

        messagesContainer.innerHTML = '';
        renderRoomBanner(info);
        if (history) history.forEach(m => appendMessage(m));
        scrollToBottom();

        if (window.soundEngine) window.soundEngine.init();
        console.log('[Restored] Welcome back, ' + profile.username);
      } else {
        // Not found — show profile setup modal for fresh registration
        profileModal.style.display = 'flex';
        console.log('[New User] Showing profile modal');
      }
    });

    // Account successfully deleted on server
    socket.on('user:account_deleted', handleAccountDeleted);

    // Room info
    socket.on('rooms:info', ({ rooms, counts }) => {
      updateRoomCounts(counts);
    });

    socket.on('rooms:counts', (counts) => {
      updateRoomCounts(counts);
    });

    // All active users
    socket.on('users:all', (users) => {
      onlineUsers = users;
      renderPeopleList();

      // If in DM, update targetSocketId in case user reconnected
      if (activeChat.type === 'dm') {
        const found = users.find(u => u.username === activeChat.name);
        if (found) {
          activeChat.targetSocketId = found.id;
        }
      }
    });

    // Room joined confirmation
    socket.on('room:joined', ({ room, info, history, currentUser: u }) => {
      currentUser.id = u.id;
      if (activeChat.type === 'room') {
        messagesContainer.innerHTML = '';
        renderRoomBanner(info);
        if (history) {
          history.forEach(m => appendMessage(m));
        }
        scrollToBottom();
      }
    });

    // Room message received
    socket.on('chat:message', (msg) => {
      if (activeChat.type === 'room') {
        appendMessage(msg);
        scrollToBottom();
        if (msg.type !== 'system') {
          if (msg.senderId === socket.id) {
            if (window.soundEngine) window.soundEngine.playSent();
          } else {
            if (window.soundEngine) window.soundEngine.playReceived();
          }
        }
      }
    });

    // Direct message received
    socket.on('dm:message', (msg) => {
      const isFromActivePeer = (activeChat.type === 'dm' && (msg.senderName === activeChat.name || msg.toUsername === activeChat.name));
      if (isFromActivePeer) {
        appendMessage(msg);
        scrollToBottom();
        if (msg.senderId === socket.id) {
          if (window.soundEngine) window.soundEngine.playSent();
        } else {
          if (window.soundEngine) window.soundEngine.playReceived();
        }
      } else {
        // Notification for incoming DM from another person
        if (msg.senderName !== currentUser.username) {
          if (window.soundEngine) window.soundEngine.playReceived();
          // Switch tab indicator or alert
          tabPeopleBtn.classList.add('has-unread');
        }
      }
    });

    // DM history loaded
    socket.on('dm:history_loaded', ({ withUser, history }) => {
      if (activeChat.type === 'dm' && activeChat.name === withUser) {
        if (history) {
          history.forEach(m => appendMessage(m));
        }
        scrollToBottom();
      }
    });

    // Reaction update
    socket.on('chat:reaction_updated', ({ messageId, reactions }) => {
      const msgRow = document.getElementById(messageId);
      if (msgRow) {
        const reactionsWrap = msgRow.querySelector('.msg-reactions');
        if (reactionsWrap) renderReactions(reactionsWrap, messageId, reactions);
      }
    });

    // Typing
    socket.on('chat:user_typing', ({ username, isTyping: typingState }) => {
      if (activeChat.type === 'room') {
        if (typingState) {
          typingText.textContent = `${username} is typing...`;
          typingIndicator.style.display = 'flex';
        } else {
          typingIndicator.style.display = 'none';
        }
      }
    });

    // ==========================================
    // WebRTC Signaling Handlers
    // ==========================================
    socket.on('call:incoming', (callData) => {
      pendingIncomingCall = callData;
      incomingCallerName.textContent = callData.callerName;
      if (callData.callerAvatar && callData.callerAvatar.startsWith('data:image')) {
        incomingCallerAvatar.innerHTML = `<img src="${callData.callerAvatar}" style="width:100%; height:100%; border-radius:50%; object-fit:cover;">`;
      } else {
        incomingCallerAvatar.innerHTML = callData.callerAvatar || '👧';
      }
      incomingCallDialog.style.display = 'flex';
      if (window.soundEngine) window.soundEngine.playReceived();
    });

    socket.on('call:accepted', async ({ answererSocketId, answererName, answererAvatar }) => {
      callPartnerTitle.textContent = `In Call with ${answererName}`;
      startCallTimer();
      // Caller initiates WebRTC offer
      await createAndSendOffer(answererSocketId);
    });

    socket.on('call:rejected', () => {
      alert('Call was declined or user is busy.');
      closeVideoCall();
    });

    socket.on('call:ended', () => {
      alert('Call has ended.');
      closeVideoCall();
    });

    socket.on('call:unavailable', ({ message }) => {
      alert(message || 'User is not available for call.');
      closeVideoCall();
    });

    socket.on('webrtc:signal', async ({ fromSocketId, signal }) => {
      if (!peerConnection) {
        await setupPeerConnection(fromSocketId);
      }

      if (signal.type === 'offer') {
        await peerConnection.setRemoteDescription(new RTCSessionDescription(signal));
        const answer = await peerConnection.createAnswer();
        await peerConnection.setLocalDescription(answer);
        socket.emit('webrtc:signal', {
          toSocketId: fromSocketId,
          signal: answer
        });
      } else if (signal.type === 'answer') {
        await peerConnection.setRemoteDescription(new RTCSessionDescription(signal));
      } else if (signal.candidate) {
        try {
          await peerConnection.addIceCandidate(new RTCIceCandidate(signal.candidate));
        } catch (e) {
          console.error('Error adding ICE candidate:', e);
        }
      }
    });
  }

  function updateRoomCounts(counts) {
    if (!counts) return;
    Object.keys(counts).forEach(k => {
      const el = document.getElementById(`count-${k}`);
      if (el) el.textContent = counts[k];
    });
  }

  function renderRoomBanner(info) {
    const banner = document.createElement('div');
    banner.className = 'system-msg';
    banner.style.margin = '10px auto';
    banner.innerHTML = `Welcome to <strong>${escapeHtml(info.name)}</strong>! Messages are safely saved to backend <code>db.json</code>.`;
    messagesContainer.appendChild(banner);
  }

  // ==========================================
  // Message Rendering
  // ==========================================
  function appendMessage(msg) {
    if (msg.type === 'system') {
      const sysDiv = document.createElement('div');
      sysDiv.className = 'system-msg';
      sysDiv.innerHTML = `
        <span>⚡</span>
        <span>${escapeHtml(msg.text)}</span>
        <small style="opacity:0.7">${msg.time}</small>
        <button class="sys-dismiss-btn" title="Dismiss" onclick="this.parentElement.remove()">✕</button>
      `;
      messagesContainer.appendChild(sysDiv);
      return;
    }

    const isSelf = msg.senderId === socket?.id || msg.senderName === currentUser.username;
    const row = document.createElement('div');
    row.className = `msg-row ${isSelf ? 'self' : ''}`;
    row.id = msg.id;

    let avatarContent = '';
    if (msg.avatar && msg.avatar.startsWith('data:image')) {
      avatarContent = `<img src="${msg.avatar}" alt="avatar">`;
    } else {
      avatarContent = msg.avatar || '👦';
    }

    let mediaContent = '';
    if (msg.type === 'image' && msg.mediaData) {
      mediaContent = `<img src="${msg.mediaData}" class="msg-media-img" alt="Uploaded media" />`;
    } else if (msg.type === 'audio' && msg.mediaData) {
      mediaContent = `<audio src="${msg.mediaData}" controls style="margin-top:6px; max-width:240px;"></audio>`;
    }

    const genderIcon = msg.gender === 'female' ? '👧' : '👦';
    const textFormatted = escapeHtml(msg.text);

    row.innerHTML = `
      <div class="msg-avatar">${avatarContent}</div>
      <div class="msg-content">
        <div class="msg-meta">
          <span class="msg-author">${genderIcon} ${escapeHtml(msg.senderName)}</span>
          <span>${msg.time}</span>
        </div>
        <div class="msg-bubble">
          ${textFormatted ? `<div>${textFormatted}</div>` : ''}
          ${mediaContent}
        </div>
      </div>
    `;

    messagesContainer.appendChild(row);
  }

  function scrollToBottom() {
    messagesContainer.scrollTo({
      top: messagesContainer.scrollHeight,
      behavior: 'smooth'
    });
  }

  // ==========================================
  // Message Sending & Media Composer
  // ==========================================
  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!socket) { alert('Not connected yet. Please wait...'); return; }
    const text = msgInput.value.trim();
    if (!text && !currentAttachment) return;

    const payload = {
      text: text,
      type: currentAttachment ? currentAttachment.type : 'text',
      mediaData: currentAttachment ? currentAttachment.data : null,
      replyTo: activeReplyTarget || null
    };

    if (activeChat.type === 'room') {
      socket.emit('chat:send', payload);
    } else {
      socket.emit('dm:send', {
        toUsername: activeChat.name,
        ...payload
      });
    }

    msgInput.value = '';
    clearAttachment();
    activeReplyTarget = null;
    if (replyBar) replyBar.style.display = 'none';
    msgInput.focus();
  });

  // Image File Attachment
  attachFileBtn.addEventListener('click', () => {
    mediaFileInput.click();
  });

  mediaFileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      currentAttachment = {
        type: 'image',
        name: file.name,
        data: event.target.result
      };
      attachmentImgPreview.src = event.target.result;
      attachmentFilename.textContent = file.name;
      attachmentBar.style.display = 'flex';
      msgInput.focus();
    };
    reader.readAsDataURL(file);
    mediaFileInput.value = '';
  });

  removeAttachment.addEventListener('click', clearAttachment);

  function clearAttachment() {
    currentAttachment = null;
    attachmentBar.style.display = 'none';
  }

  // Voice Note Recording
  let voiceMediaRecorder = null;
  let voiceChunks = [];
  let isVoiceRecording = false;

  voiceRecordBtn.addEventListener('click', async () => {
    if (isVoiceRecording) {
      if (voiceMediaRecorder && voiceMediaRecorder.state !== 'inactive') {
        voiceMediaRecorder.stop();
      }
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      voiceChunks = [];
      voiceMediaRecorder = new MediaRecorder(stream);

      voiceMediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) voiceChunks.push(e.data);
      };

      voiceMediaRecorder.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        const blob = new Blob(voiceChunks, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          const payload = {
            text: '🎤 Voice Note',
            type: 'audio',
            mediaData: reader.result
          };
          if (activeChat.type === 'room') {
            socket.emit('chat:send', payload);
          } else {
            socket.emit('dm:send', { toUsername: activeChat.name, ...payload });
          }
        };
        reader.readAsDataURL(blob);

        isVoiceRecording = false;
        voiceRecordBtn.classList.remove('recording');
        voiceRecordBtn.title = 'Voice Note';
      };

      voiceMediaRecorder.start();
      isVoiceRecording = true;
      voiceRecordBtn.classList.add('recording');
      voiceRecordBtn.title = 'Click to finish recording';
    } catch (err) {
      alert('Microphone not accessible on this device.');
    }
  });

  // Emoji Toggle
  emojiBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    emojiPicker.classList.toggle('active');
  });

  document.addEventListener('click', (e) => {
    if (!emojiPicker.contains(e.target) && e.target !== emojiBtn) {
      emojiPicker.classList.remove('active');
    }
  });

  // Sound Mute Toggle
  soundBtn.addEventListener('click', () => {
    if (window.soundEngine) {
      const active = window.soundEngine.toggleSound();
      soundBtn.style.opacity = active ? '1' : '0.4';
    }
  });

  // Mobile Drawer Toggle
  mobileToggle.addEventListener('click', () => {
    sidebar.classList.toggle('open');
  });

  // ==========================================
  // WebRTC Video Call Implementation (100% Free)
  // ==========================================
  async function initiateCall(targetSocketId, targetName, targetAvatar) {
    activeCallPartnerSocketId = targetSocketId;
    callPartnerTitle.textContent = `Calling ${targetName}...`;
    remoteCallName.textContent = targetName;
    if (targetAvatar && targetAvatar.startsWith('data:image')) {
      remoteCallAvatar.innerHTML = `<img src="${targetAvatar}" style="width:100%; height:100%; border-radius:50%; object-fit:cover;">`;
    } else {
      remoteCallAvatar.innerHTML = targetAvatar || '👧';
    }

    try {
      localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      localVideo.srcObject = localStream;
    } catch (e) {
      console.warn('Camera/mic permission unavailable or blocked, falling back to dummy stream');
      // Create canvas stream fallback for test environments without physical webcam
      localStream = createFallbackStream();
      localVideo.srcObject = localStream;
    }

    videoCallModal.style.display = 'flex';
    socket.emit('call:start', { targetSocketId, callType: 'video' });
  }

  // Answer Incoming Call
  btnAcceptCall.addEventListener('click', async () => {
    if (!pendingIncomingCall) return;
    incomingCallDialog.style.display = 'none';

    activeCallPartnerSocketId = pendingIncomingCall.fromSocketId;
    callPartnerTitle.textContent = `In Call with ${pendingIncomingCall.callerName}`;
    remoteCallName.textContent = pendingIncomingCall.callerName;

    try {
      localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      localVideo.srcObject = localStream;
    } catch (e) {
      localStream = createFallbackStream();
      localVideo.srcObject = localStream;
    }

    videoCallModal.style.display = 'flex';
    startCallTimer();

    socket.emit('call:accept', { toSocketId: pendingIncomingCall.fromSocketId });
    await setupPeerConnection(pendingIncomingCall.fromSocketId);
    pendingIncomingCall = null;
  });

  // Decline Incoming Call
  btnDeclineCall.addEventListener('click', () => {
    if (pendingIncomingCall) {
      socket.emit('call:reject', { toSocketId: pendingIncomingCall.fromSocketId });
      pendingIncomingCall = null;
    }
    incomingCallDialog.style.display = 'none';
  });

  // End Active Call
  btnEndCall.addEventListener('click', () => {
    if (activeCallPartnerSocketId && socket) {
      socket.emit('call:end', { toSocketId: activeCallPartnerSocketId });
    }
    closeVideoCall();
  });

  function closeVideoCall() {
    if (localStream) {
      localStream.getTracks().forEach(t => t.stop());
      localStream = null;
    }
    if (peerConnection) {
      peerConnection.close();
      peerConnection = null;
    }
    localVideo.srcObject = null;
    remoteVideo.srcObject = null;
    videoCallModal.style.display = 'none';
    activeCallPartnerSocketId = null;
    clearInterval(callTimerInterval);
    callDurationSeconds = 0;
    callTimerEl.textContent = '00:00';
  }

  async function setupPeerConnection(targetSocketId) {
    peerConnection = new RTCPeerConnection(RTC_CONFIG);

    // Add local tracks to peer connection
    if (localStream) {
      localStream.getTracks().forEach(track => {
        peerConnection.addTrack(track, localStream);
      });
    }

    // Remote track arrived
    peerConnection.ontrack = (event) => {
      remoteVideo.srcObject = event.streams[0];
      remotePlaceholder.style.display = 'none';
      remoteVideo.style.display = 'block';
    };

    // ICE Candidate
    peerConnection.onicecandidate = (event) => {
      if (event.candidate && targetSocketId && socket) {
        socket.emit('webrtc:signal', {
          toSocketId: targetSocketId,
          signal: { candidate: event.candidate }
        });
      }
    };
  }

  async function createAndSendOffer(targetSocketId) {
    await setupPeerConnection(targetSocketId);
    const offer = await peerConnection.createOffer();
    await peerConnection.setLocalDescription(offer);

    socket.emit('webrtc:signal', {
      toSocketId: targetSocketId,
      signal: offer
    });
  }

  // Toggle Mic
  btnToggleMic.addEventListener('click', () => {
    if (!localStream) return;
    isMicMuted = !isMicMuted;
    localStream.getAudioTracks().forEach(t => t.enabled = !isMicMuted);
    btnToggleMic.classList.toggle('off', isMicMuted);
    btnToggleMic.textContent = isMicMuted ? '🔇' : '🎤';
  });

  // Toggle Camera
  btnToggleCam.addEventListener('click', () => {
    if (!localStream) return;
    isCamOff = !isCamOff;
    localStream.getVideoTracks().forEach(t => t.enabled = !isCamOff);
    btnToggleCam.classList.toggle('off', isCamOff);
    btnToggleCam.textContent = isCamOff ? '🚫' : '📹';
  });

  function startCallTimer() {
    clearInterval(callTimerInterval);
    callDurationSeconds = 0;
    callTimerInterval = setInterval(() => {
      callDurationSeconds++;
      const mins = String(Math.floor(callDurationSeconds / 60)).padStart(2, '0');
      const secs = String(callDurationSeconds % 60).padStart(2, '0');
      callTimerEl.textContent = `${mins}:${secs}`;
    }, 1000);
  }

  // Fallback test video stream if physical camera not present
  function createFallbackStream() {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 480;
    const ctx = canvas.getContext('2d');
    setInterval(() => {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, 640, 480);
      ctx.fillStyle = '#6366f1';
      ctx.font = '28px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${currentUser.username} (Camera Active)`, 320, 240);
    }, 100);
    return canvas.captureStream(30);
  }

  // Utility: Escape HTML
  function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, t => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
    }[t] || t));
  }
});
