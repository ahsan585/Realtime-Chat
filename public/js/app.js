// ========================================================
// PulseChat - Frontend Application Controller
// Clean White & Light Blue UI with SVG Icons
// ========================================================

document.addEventListener('DOMContentLoaded', () => {
  // SVG Icon Library
  const ICONS = {
    user: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`,
    smile: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M8 14s1.5 2 4 2 4-2 4-2"></path><line x1="9" y1="9" x2="9.01" y2="9"></line><line x1="15" y1="9" x2="15.01" y2="9"></line></svg>`,
    zap: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>`,
    star: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`,
    heart: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`,
    music: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"></path><circle cx="6" cy="18" r="3"></circle><circle cx="18" cy="16" r="3"></circle></svg>`,
    globe: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>`,
    shield: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>`,
    chat: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>`,
    code: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>`,
    coffee: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1"></path><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path><line x1="6" y1="1" x2="6" y2="4"></line><line x1="10" y1="1" x2="10" y2="4"></line><line x1="14" y1="1" x2="14" y2="4"></line></svg>`,
    palette: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5"></circle><circle cx="17.5" cy="10.5" r=".5"></circle><circle cx="8.5" cy="7.5" r=".5"></circle><circle cx="6.5" cy="12.5" r=".5"></circle><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"></path></svg>`,
    bell: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>`,
    bellOff: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13.73 21a2 2 0 0 1-3.46 0"></path><path d="M18.63 13A17.89 17.89 0 0 1 18 8"></path><path d="M6.26 6.26A5.86 5.86 0 0 0 6 8c0 7-3 9-3 9h14"></path><path d="M18 8a6 6 0 0 0-9.33-5"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`,
    video: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect></svg>`,
    videoOff: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><path d="M16 16v1a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2m5.66 0H14a2 2 0 0 1 2 2v3.34l1 1L23 7v10"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`,
    mic: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>`,
    micOff: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><line x1="1" y1="1" x2="23" y2="23"></line><path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6"></path><path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>`,
    reply: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 14 4 9 9 4"></polyline><path d="M20 20v-7a4 4 0 0 0-4-4H4"></path></svg>`,
    thumbsUp: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path></svg>`,
    heartSm: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`,
    laughSm: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M8 14s1.5 2 4 2 4-2 4-2"></path><line x1="9" y1="9" x2="9.01" y2="9"></line><line x1="15" y1="9" x2="15.01" y2="9"></line></svg>`,
    male: `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="10" cy="14" r="5"></circle><line x1="19" y1="5" x2="13.6" y2="10.4"></line><polyline points="15 5 19 5 19 9"></polyline></svg>`,
    female: `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="12" cy="9" r="5"></circle><line x1="12" y1="14" x2="12" y2="21"></line><line x1="9" y1="18" x2="15" y2="18"></line></svg>`,
    info: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`,
    lock: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>`,
    trash: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>`
  };

  function renderAvatarHtml(avatar, className = '') {
    if (avatar && avatar.startsWith('data:image')) {
      return `<img src="${avatar}" class="${className}" alt="Avatar">`;
    }
    if (avatar && avatar.startsWith('icon:')) {
      const key = avatar.slice(5);
      return ICONS[key] || ICONS.user;
    }
    return ICONS.user;
  }

  // Toast Container
  const toastContainer = document.getElementById('toast-container');

  function showToast(message, type = 'info') {
    if (!toastContainer) return;
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(-6px)';
      toast.style.transition = 'all 0.2s ease';
      setTimeout(() => toast.remove(), 220);
    }, 3200);
  }

  // DOM Elements - Profile Modal
  const profileModal = document.getElementById('profile-modal');
  const btnCloseProfileModal = document.getElementById('btn-close-profile-modal');
  const profileModalHeading = document.getElementById('profile-modal-heading');
  const btnSaveProfile = document.getElementById('btn-save-profile');
  const assignedIdDisplay = document.getElementById('assigned-id-display');
  const modalAvatarPreview = document.getElementById('modal-avatar-preview');
  const chooseAvatarFileBtn = document.getElementById('choose-avatar-file-btn');
  const avatarFileInput = document.getElementById('avatar-file-input');
  const presetAvatars = document.getElementById('preset-avatars');
  const genderMaleBtn = document.getElementById('gender-male-btn');
  const genderFemaleBtn = document.getElementById('gender-female-btn');

  // Populate preset avatar buttons with crisp SVG icons
  presetAvatars.querySelectorAll('.preset-avatar').forEach(btn => {
    const key = (btn.dataset.avatar || 'icon:user').replace('icon:', '');
    btn.innerHTML = ICONS[key] || ICONS.user;
  });

  // DOM Elements - Sidebar & Tabs
  const sidebar = document.getElementById('sidebar');
  const sidebarBackdrop = document.getElementById('sidebar-backdrop');
  const sidebarCloseBtn = document.getElementById('sidebar-close-btn');
  const mobileToggle = document.getElementById('mobile-toggle');
  const tabRoomsBtn = document.getElementById('tab-rooms-btn');
  const tabPeopleBtn = document.getElementById('tab-people-btn');
  const paneRooms = document.getElementById('pane-rooms');
  const panePeople = document.getElementById('pane-people');
  const peopleCountBadge = document.getElementById('people-count-badge');
  const roomsList = document.getElementById('rooms-list');
  const peopleList = document.getElementById('people-list');
  const sidebarOnlineList = document.getElementById('sidebar-online-list');
  const sidebarOnlineCount = document.getElementById('sidebar-online-count');
  const filterInput = document.getElementById('filter-input');
  const searchClearBtn = document.getElementById('search-clear-btn');
  const genderFilterPills = document.querySelectorAll('.filter-pill');

  // DOM Elements - Current User Footer
  const myProfileTrigger = document.getElementById('my-profile-trigger');
  const myAvatarDisplay = document.getElementById('my-avatar-display');
  const myUsernameDisplay = document.getElementById('my-username-display');
  const myGenderDisplay = document.getElementById('my-gender-display');
  const settingsBtn = document.getElementById('settings-btn');
  const soundBtn = document.getElementById('sound-btn');

  // DOM Elements - Chat Area
  const activeChatAvatar = document.getElementById('active-chat-avatar');
  const activeChatTitle = document.getElementById('active-chat-title');
  const activeChatSub = document.getElementById('active-chat-sub');
  const btnScrollBottom = document.getElementById('btn-scroll-bottom');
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
  const recordingBar = document.getElementById('recording-bar');
  const recordingTimerEl = document.getElementById('recording-timer');
  const stopRecordingBtn = document.getElementById('stop-recording-btn');
  const emojiBtn = document.getElementById('emoji-btn');
  const emojiPicker = document.getElementById('emoji-picker');
  const replyBar = document.getElementById('reply-bar');
  const replyAuthorEl = document.getElementById('reply-author');
  const replyText = document.getElementById('reply-text');
  const cancelReply = document.getElementById('cancel-reply');
  const attachmentBar = document.getElementById('attachment-bar');
  const attachmentImgPreview = document.getElementById('attachment-img-preview');
  const attachmentFilename = document.getElementById('attachment-filename');
  const removeAttachment = document.getElementById('remove-attachment');

  // DOM Elements - Lightbox
  const lightboxModal = document.getElementById('lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxClose = document.getElementById('lightbox-close');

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
  // Persistent ID
  // ==========================================
  function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = Math.random() * 16 | 0;
      return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
    });
  }

  let persistentId = localStorage.getItem('pc_persistent_id');
  if (!persistentId) {
    persistentId = generateUUID();
    localStorage.setItem('pc_persistent_id', persistentId);
  }

  // Normalize legacy emoji avatars to clean icon avatars
  function normalizeAvatar(av) {
    if (!av) return 'icon:user';
    if (av.startsWith('data:image') || av.startsWith('icon:')) return av;
    return 'icon:user';
  }

  // State
  let socket = null;
  let currentUser = {
    username: localStorage.getItem('pc_username') || '',
    avatar: normalizeAvatar(localStorage.getItem('pc_avatar')),
    gender: localStorage.getItem('pc_gender') || 'male',
    room: 'general'
  };

  let activeChat = {
    type: 'room',
    id: 'general',
    name: 'General Hub',
    avatar: 'icon:chat',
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

  // Emojis for Message Composer Tray
  const QUICK_EMOJIS = ['😊', '😂', '🔥', '❤️', '👍', '🎉', '🚀', '😍', '😎', '✨', '👏', '💯', '🌸', '☕', '💡', '🌟', '🥳', '🙏'];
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
  // Sidebar Drawer Helpers (Mobile)
  // ==========================================
  function openSidebar() {
    sidebar.classList.add('open');
    sidebarBackdrop.classList.add('open');
  }

  function closeSidebar() {
    sidebar.classList.remove('open');
    sidebarBackdrop.classList.remove('open');
  }

  mobileToggle.addEventListener('click', openSidebar);
  sidebarCloseBtn.addEventListener('click', closeSidebar);
  sidebarBackdrop.addEventListener('click', closeSidebar);

  // ==========================================
  // Lightbox Modal
  // ==========================================
  function openLightbox(src) {
    lightboxImg.src = src;
    lightboxModal.style.display = 'flex';
  }

  function closeLightbox() {
    lightboxModal.style.display = 'none';
    lightboxImg.src = '';
  }

  lightboxClose.addEventListener('click', closeLightbox);
  lightboxModal.addEventListener('click', (e) => {
    if (e.target === lightboxModal) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (lightboxModal.style.display === 'flex') closeLightbox();
      if (emojiPicker.classList.contains('active')) emojiPicker.classList.remove('active');
    }
  });

  // ==========================================
  // Profile Setup & Custom Avatar Upload
  // ==========================================
  function updateAvatarPreview(avatar) {
    modalAvatarPreview.innerHTML = renderAvatarHtml(avatar);
  }

  if (assignedIdDisplay) {
    assignedIdDisplay.textContent = currentUser.username || 'Auto-assigned on first join (permanent & unique)';
  }
  updateAvatarPreview(currentUser.avatar);

  if (currentUser.gender === 'female') {
    genderFemaleBtn.classList.add('active');
    genderMaleBtn.classList.remove('active');
  } else {
    genderMaleBtn.classList.add('active');
    genderFemaleBtn.classList.remove('active');
  }

  genderMaleBtn.addEventListener('click', () => {
    genderMaleBtn.classList.add('active');
    genderFemaleBtn.classList.remove('active');
    currentUser.gender = 'male';
  });

  genderFemaleBtn.addEventListener('click', () => {
    genderFemaleBtn.classList.add('active');
    genderMaleBtn.classList.remove('active');
    currentUser.gender = 'female';
  });

  chooseAvatarFileBtn.addEventListener('click', () => avatarFileInput.click());

  avatarFileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please select an image file (JPG, PNG, WebP).', 'error');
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

  presetAvatars.querySelectorAll('.preset-avatar').forEach(p => {
    p.addEventListener('click', () => {
      presetAvatars.querySelectorAll('.preset-avatar').forEach(x => x.classList.remove('active'));
      p.classList.add('active');
      currentUser.avatar = p.dataset.avatar;
      updateAvatarPreview(currentUser.avatar);
    });
  });

  btnSaveProfile.addEventListener('click', async () => {
    localStorage.setItem('pc_avatar', currentUser.avatar);
    localStorage.setItem('pc_gender', currentUser.gender);

    profileModal.style.display = 'none';

    if (window.soundEngine) window.soundEngine.init();

    if (useHttpFallback) {
      try {
        const res = await apiJson('/api/user/join', 'POST', {
          persistentId,
          avatar: currentUser.avatar,
          gender: currentUser.gender,
          room: activeChat.type === 'room' ? activeChat.id : 'general'
        });
        if (res.currentUser) {
          currentUser.id = res.currentUser.id;
          currentUser.username = res.currentUser.username;
          localStorage.setItem('pc_username', res.currentUser.username);
          if (assignedIdDisplay) assignedIdDisplay.textContent = res.currentUser.username;
          renderMyFooterProfile();
        }
        if (activeChat.type === 'room') {
          renderHttpHistory(res.info, res.history);
        }
        startHttpPolling();
        showToast('Connected to Neon!', 'success');
      } catch (err) {
        showToast('Could not connect to server.', 'error');
      }
      return;
    }

    if (!socket) {
      connectSocket();
    } else {
      socket.emit('user:join', {
        persistentId,
        avatar: currentUser.avatar,
        gender: currentUser.gender,
        room: activeChat.type === 'room' ? activeChat.id : 'general'
      });
      if (currentUser.username) {
        showToast('Profile updated!', 'success');
      }
    }
  });

  function openProfileSettings() {
    const deleteSection = document.getElementById('delete-account-section');
    const hasSaved = Boolean(localStorage.getItem('pc_username'));
    if (assignedIdDisplay) {
      assignedIdDisplay.textContent = currentUser.username || 'Auto-assigned on first join (permanent & unique)';
    }
    if (deleteSection) {
      deleteSection.style.display = hasSaved ? 'flex' : 'none';
    }
    if (btnCloseProfileModal) {
      btnCloseProfileModal.style.display = hasSaved ? 'flex' : 'none';
    }
    if (profileModalHeading) {
      profileModalHeading.textContent = hasSaved ? 'Profile & Settings' : 'Welcome to PulseChat';
    }
    profileModal.style.display = 'flex';
  }

  settingsBtn.addEventListener('click', openProfileSettings);
  myProfileTrigger.addEventListener('click', openProfileSettings);
  btnCloseProfileModal.addEventListener('click', () => {
    profileModal.style.display = 'none';
  });

  // Delete Account
  const btnDeleteAccount = document.getElementById('btn-delete-account');
  if (btnDeleteAccount) {
    btnDeleteAccount.addEventListener('click', async () => {
      const confirmDelete = confirm(
        'Are you sure you want to delete your account?\n\nThis is permanent and will log you out.'
      );
      if (!confirmDelete) return;

      if (useHttpFallback) {
        await apiJson('/api/user/delete', 'POST', { persistentId });
        handleAccountDeleted();
      } else if (socket) {
        socket.emit('user:delete_account', { persistentId });
      } else {
        clearAccountLocally();
        location.reload();
      }
    });
  }

  function handleAccountDeleted() {
    clearAccountLocally();
    showToast('Account deleted. Refreshing...', 'info');
    setTimeout(() => location.reload(), 900);
  }

  function clearAccountLocally() {
    localStorage.removeItem('pc_persistent_id');
    localStorage.removeItem('pc_username');
    localStorage.removeItem('pc_avatar');
    localStorage.removeItem('pc_gender');
    persistentId = generateUUID();
    localStorage.setItem('pc_persistent_id', persistentId);
  }

  function renderMyFooterProfile() {
    myUsernameDisplay.textContent = currentUser.username || 'Guest';
    myGenderDisplay.textContent = currentUser.gender === 'female' ? 'Ladki (Girl)' : 'Ladka (Boy)';
    myAvatarDisplay.innerHTML = renderAvatarHtml(currentUser.avatar);
  }

  connectSocket();

  // ==========================================
  // Sidebar Navigation Tabs & Filters
  // ==========================================
  function switchToRoomsTab() {
    tabRoomsBtn.classList.add('active');
    tabPeopleBtn.classList.remove('active');
    paneRooms.classList.add('active');
    panePeople.classList.remove('active');
  }

  function switchToPeopleTab() {
    tabPeopleBtn.classList.add('active');
    tabPeopleBtn.classList.remove('has-unread');
    tabRoomsBtn.classList.remove('active');
    panePeople.classList.add('active');
    paneRooms.classList.remove('active');
  }

  tabRoomsBtn.addEventListener('click', switchToRoomsTab);
  tabPeopleBtn.addEventListener('click', switchToPeopleTab);

  genderFilterPills.forEach(pill => {
    pill.addEventListener('click', () => {
      genderFilterPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      currentGenderFilter = pill.dataset.filter;
      renderPeopleList(filterInput.value.trim().toLowerCase());
    });
  });

  function applySearchFilter() {
    const q = filterInput.value.trim().toLowerCase();
    searchClearBtn.style.display = q ? 'block' : 'none';
    roomsList.querySelectorAll('.list-item').forEach(item => {
      const title = item.querySelector('.item-title')?.textContent?.toLowerCase() || '';
      const sub = item.querySelector('.item-subtitle')?.textContent?.toLowerCase() || '';
      item.style.display = (!q || title.includes(q) || sub.includes(q)) ? '' : 'none';
    });
    renderPeopleList(q);
  }

  filterInput.addEventListener('input', applySearchFilter);
  searchClearBtn.addEventListener('click', () => {
    filterInput.value = '';
    applySearchFilter();
    filterInput.focus();
  });

  roomsList.querySelectorAll('.list-item').forEach(item => {
    item.addEventListener('click', () => openRoomChat(item.dataset.room));
  });

  const ROOM_NAMES = {
    general: 'General Hub',
    techtalk: 'Tech & Dev',
    random: 'Random Lounge',
    creative: 'Creative Hub'
  };

  const ROOM_ICONS = {
    general: 'icon:chat',
    techtalk: 'icon:code',
    random: 'icon:coffee',
    creative: 'icon:palette'
  };

  function openRoomChat(roomKey) {
    activeChat = {
      type: 'room',
      id: roomKey,
      name: ROOM_NAMES[roomKey] || roomKey,
      avatar: ROOM_ICONS[roomKey] || 'icon:chat',
      targetSocketId: null
    };

    roomsList.querySelectorAll('.list-item').forEach(i => {
      i.classList.toggle('active', i.dataset.room === roomKey);
    });

    typingIndicator.style.display = 'none';
    clearReply();
    updateChatHeader();
    renderPeopleList(filterInput.value.trim().toLowerCase());
    if (useHttpFallback) {
      loadHttpMessages();
    } else if (socket) {
      socket.emit('room:switch', roomKey);
    }
    if (window.innerWidth <= 800) closeSidebar();
  }

  function openDirectChat(user) {
    activeChat = {
      type: 'dm',
      id: user.username,
      name: user.username,
      avatar: normalizeAvatar(user.avatar),
      gender: user.gender,
      targetSocketId: user.id
    };

    roomsList.querySelectorAll('.list-item').forEach(i => i.classList.remove('active'));
    typingIndicator.style.display = 'none';
    clearReply();
    updateChatHeader();
    renderPeopleList(filterInput.value.trim().toLowerCase());

    messagesContainer.innerHTML = '';
    const intro = document.createElement('div');
    intro.className = 'system-msg';
    intro.innerHTML = `${ICONS.lock} <span>Private 1-on-1 chat with <strong>${escapeHtml(user.username)}</strong> (${user.gender === 'female' ? 'Girl' : 'Boy'})</span>`;
    messagesContainer.appendChild(intro);

    if (useHttpFallback) {
      loadHttpMessages();
    } else if (socket) {
      socket.emit('dm:history', user.username);
    }
    if (window.innerWidth <= 800) closeSidebar();
  }

  function updateChatHeader() {
    activeChatTitle.textContent = activeChat.name;
    activeChatAvatar.innerHTML = renderAvatarHtml(activeChat.avatar);

    if (activeChat.type === 'room') {
      activeChatSub.textContent = 'Public Group Room';
      headerCallBtn.title = 'Pick an online user to video call';
    } else {
      activeChatSub.textContent = `1-on-1 Private Chat • ${activeChat.gender === 'female' ? 'Girl' : 'Boy'} • Online`;
      headerCallBtn.title = `Video call ${activeChat.name}`;
    }
  }

  headerCallBtn.addEventListener('click', () => {
    if (activeChat.type === 'dm' && activeChat.targetSocketId) {
      initiateCall(activeChat.targetSocketId, activeChat.name, activeChat.avatar);
    } else {
      switchToPeopleTab();
      if (window.innerWidth <= 800) openSidebar();
      showToast('Select any online user from People to start a free video call.', 'info');
    }
  });

  btnScrollBottom.addEventListener('click', scrollToBottom);

  // Render Online People Directory (both in People tab and Sidebar Online Now)
  function createPersonCard(u) {
    const card = document.createElement('div');
    const isCurrentDM = activeChat.type === 'dm' && activeChat.name === u.username;
    card.className = `person-card ${isCurrentDM ? 'active-dm' : ''}`;

    const avatarHtml = renderAvatarHtml(u.avatar, 'person-avatar-img');
    const genderLabel = u.gender === 'female' ? 'Ladki' : 'Ladka';
    const genderIcon = u.gender === 'female' ? ICONS.female : ICONS.male;
    const genderClass = u.gender === 'female' ? 'gender-female' : 'gender-male';

    card.innerHTML = `
      <div class="person-left">
        <div class="person-avatar-wrap">${avatarHtml}</div>
        <div class="person-details">
          <span class="person-name">${escapeHtml(u.username)}</span>
          <span class="gender-badge ${genderClass}">${genderIcon} ${genderLabel}</span>
        </div>
      </div>
      <div class="person-actions">
        <button type="button" class="btn-action-sm btn-dm" title="Chat 1-on-1">${ICONS.chat}<span>Chat</span></button>
        <button type="button" class="btn-action-sm btn-action-call btn-call-user" title="Free Video Call">${ICONS.video}</button>
      </div>
    `;

    card.querySelector('.btn-dm').addEventListener('click', () => openDirectChat(u));
    card.querySelector('.btn-call-user').addEventListener('click', () => initiateCall(u.id, u.username, u.avatar));
    return card;
  }

  function renderPeopleList(searchQuery = '') {
    peopleList.innerHTML = '';
    if (sidebarOnlineList) sidebarOnlineList.innerHTML = '';

    const q = (searchQuery || '').toLowerCase();
    const otherUsers = onlineUsers.filter(u => u.username !== currentUser.username);
    peopleCountBadge.textContent = otherUsers.length;
    if (sidebarOnlineCount) sidebarOnlineCount.textContent = otherUsers.length;

    // Populate Sidebar Online Now (under Channels)
    if (sidebarOnlineList) {
      const sidebarFiltered = otherUsers.filter(u => !q || u.username.toLowerCase().includes(q));
      if (sidebarFiltered.length === 0) {
        sidebarOnlineList.innerHTML = `<div style="text-align:center; padding:14px 10px; color:var(--text-muted); font-size:12px;">No other users online yet.</div>`;
      } else {
        sidebarFiltered.forEach(u => sidebarOnlineList.appendChild(createPersonCard(u)));
      }
    }

    const filtered = otherUsers.filter(u => {
      if (currentGenderFilter === 'male' && u.gender !== 'male') return false;
      if (currentGenderFilter === 'female' && u.gender !== 'female') return false;
      if (q && !u.username.toLowerCase().includes(q)) return false;
      return true;
    });

    if (filtered.length === 0) {
      peopleList.innerHTML = `<div style="text-align:center; padding:24px 16px; color:var(--text-muted); font-size:12.5px; line-height:1.5;">No users online in this category yet.<br>Open another tab to test chatting & calling.</div>`;
      return;
    }

    filtered.forEach(u => {
      peopleList.appendChild(createPersonCard(u));
    });
  }

  // ==========================================
  // Socket.IO + Automatic HTTP/Neon Fallback (for Vercel)
  // ==========================================
  let useHttpFallback = false;
  let httpPollInterval = null;
  let lastRenderedSignature = '';

  async function apiJson(url, method = 'GET', body = null) {
    const opts = {
      method,
      headers: { 'Content-Type': 'application/json' }
    };
    if (body) opts.body = JSON.stringify(body);
    const res = await fetch(url, opts);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }

  function renderHttpHistory(info, history) {
    const sig = JSON.stringify((history || []).map(m => [m.id, m.reactions]));
    if (sig === lastRenderedSignature) return;
    lastRenderedSignature = sig;

    const prevBottom = messagesContainer.scrollHeight - messagesContainer.scrollTop - messagesContainer.clientHeight < 60;
    messagesContainer.innerHTML = '';
    if (activeChat.type === 'room' && info) {
      renderRoomBanner(info);
    } else if (activeChat.type === 'dm') {
      const intro = document.createElement('div');
      intro.className = 'system-msg';
      intro.innerHTML = `${ICONS.lock} <span>Private 1-on-1 chat with <strong>${escapeHtml(activeChat.name)}</strong></span>`;
      messagesContainer.appendChild(intro);
    }
    if (history) history.forEach(m => appendMessage(m));
    if (prevBottom || history?.length <= 20) scrollToBottom();
  }

  async function loadHttpMessages() {
    try {
      const q = activeChat.type === 'dm'
        ? `type=dm&target=${encodeURIComponent(activeChat.name)}&me=${encodeURIComponent(currentUser.username)}`
        : `type=room&target=${encodeURIComponent(activeChat.id)}`;
      const data = await apiJson(`/api/messages?${q}`);
      lastRenderedSignature = '';
      renderHttpHistory(data.info, data.history);
    } catch (e) {
      console.error('HTTP messages load error:', e);
    }
  }

  function startHttpPolling() {
    if (httpPollInterval) clearInterval(httpPollInterval);
    const pollTick = async () => {
      try {
        if (currentUser.username) {
          const p = await apiJson('/api/presence', 'POST', { persistentId });
          if (p.users) {
            onlineUsers = p.users;
            renderPeopleList(filterInput.value.trim().toLowerCase());
          }
          if (p.counts) updateRoomCounts(p.counts);

          const q = activeChat.type === 'dm'
            ? `type=dm&target=${encodeURIComponent(activeChat.name)}&me=${encodeURIComponent(currentUser.username)}`
            : `type=room&target=${encodeURIComponent(activeChat.id)}`;
          const data = await apiJson(`/api/messages?${q}`);
          renderHttpHistory(data.info, data.history);
        }
      } catch (e) {
        // Ignore transient polling errors
      }
    };
    pollTick();
    httpPollInterval = setInterval(pollTick, 2500);
  }

  async function enableHttpMode() {
    if (useHttpFallback) return;
    useHttpFallback = true;
    if (socket) {
      socket.disconnect();
      socket = null;
    }
    try {
      const res = await apiJson('/api/user/restore', 'POST', {
        persistentId,
        room: activeChat.type === 'room' ? activeChat.id : 'general'
      });
      if (res.found && res.profile) {
        currentUser.id = res.profile.id;
        currentUser.username = res.profile.username;
        currentUser.avatar = normalizeAvatar(res.profile.avatar);
        currentUser.gender = res.profile.gender;
        currentUser.room = res.room;

        localStorage.setItem('pc_username', res.profile.username);
        localStorage.setItem('pc_avatar', currentUser.avatar);
        localStorage.setItem('pc_gender', res.profile.gender);

        renderMyFooterProfile();
        profileModal.style.display = 'none';

        activeChat.id = res.room;
        activeChat.name = res.info.name;
        activeChat.avatar = ROOM_ICONS[res.room] || 'icon:chat';
        updateChatHeader();

        lastRenderedSignature = '';
        renderHttpHistory(res.info, res.history);
        startHttpPolling();
      } else {
        openProfileSettings();
      }
    } catch (err) {
      openProfileSettings();
    }
  }

  function connectSocket() {
    if (typeof io === 'undefined') {
      enableHttpMode();
      return;
    }
    socket = io({ reconnectionAttempts: 1, timeout: 3000 });
    let isFirstConnect = true;
    let socketConnectedOnce = false;

    socket.on('connect_error', () => {
      if (!socketConnectedOnce) {
        enableHttpMode();
      }
    });

    socket.on('connect', () => {
      socketConnectedOnce = true;
      if (isFirstConnect) {
        isFirstConnect = false;
        socket.emit('user:restore', {
          persistentId,
          room: activeChat.type === 'room' ? activeChat.id : 'general'
        });
      } else {
        if (currentUser.username) {
          socket.emit('user:rejoin_silent', {
            persistentId,
            username: currentUser.username,
            avatar: currentUser.avatar,
            gender: currentUser.gender,
            room: activeChat.type === 'room' ? activeChat.id : 'general'
          });
        } else {
          profileModal.style.display = 'flex';
        }
      }
    });

    socket.on('user:restore_result', ({ found, profile, room, info, history }) => {
      if (found && profile) {
        currentUser.id = profile.id;
        currentUser.username = profile.username;
        currentUser.avatar = normalizeAvatar(profile.avatar);
        currentUser.gender = profile.gender;
        currentUser.room = room;

        localStorage.setItem('pc_username', profile.username);
        localStorage.setItem('pc_avatar', currentUser.avatar);
        localStorage.setItem('pc_gender', profile.gender);

        renderMyFooterProfile();
        profileModal.style.display = 'none';

        activeChat.id = room;
        activeChat.name = info.name;
        activeChat.avatar = ROOM_ICONS[room] || 'icon:chat';
        updateChatHeader();

        messagesContainer.innerHTML = '';
        renderRoomBanner(info);
        if (history) history.forEach(m => appendMessage(m));
        scrollToBottom();

        if (window.soundEngine) window.soundEngine.init();
      } else {
        openProfileSettings();
      }
    });

    socket.on('user:account_deleted', handleAccountDeleted);
    socket.on('rooms:info', ({ counts }) => updateRoomCounts(counts));
    socket.on('rooms:counts', (counts) => updateRoomCounts(counts));

    socket.on('users:all', (users) => {
      onlineUsers = users;
      renderPeopleList(filterInput.value.trim().toLowerCase());

      if (activeChat.type === 'dm') {
        const found = users.find(u => u.username === activeChat.name);
        if (found) activeChat.targetSocketId = found.id;
      }
    });

    socket.on('room:joined', ({ room, info, history, currentUser: u }) => {
      currentUser.id = u.id;
      if (u.username) {
        currentUser.username = u.username;
        localStorage.setItem('pc_username', u.username);
        if (assignedIdDisplay) assignedIdDisplay.textContent = u.username;
        renderMyFooterProfile();
      }
      if (activeChat.type === 'room') {
        activeChat.avatar = ROOM_ICONS[room] || 'icon:chat';
        updateChatHeader();
        messagesContainer.innerHTML = '';
        renderRoomBanner(info);
        if (history) history.forEach(m => appendMessage(m));
        scrollToBottom();
      }
    });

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
      } else if (msg.senderName !== currentUser.username) {
        if (window.soundEngine) window.soundEngine.playReceived();
        tabPeopleBtn.classList.add('has-unread');
        showToast(`New message from ${msg.senderName}`, 'info');
      }
    });

    socket.on('dm:history_loaded', ({ withUser, history }) => {
      if (activeChat.type === 'dm' && activeChat.name === withUser) {
        if (history) history.forEach(m => appendMessage(m));
        scrollToBottom();
      }
    });

    socket.on('chat:reaction_updated', ({ messageId, reactions }) => {
      const msgRow = document.getElementById(messageId);
      if (msgRow) {
        const reactionsWrap = msgRow.querySelector('.msg-reactions');
        if (reactionsWrap) renderReactions(reactionsWrap, messageId, reactions);
      }
    });

    socket.on('chat:deleted', ({ messageId }) => {
      const msgRow = document.getElementById(messageId);
      if (msgRow) {
        msgRow.style.opacity = '0';
        msgRow.style.transform = 'scale(0.96)';
        msgRow.style.transition = 'all 0.16s ease';
        setTimeout(() => msgRow.remove(), 160);
      }
    });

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

    // WebRTC Signaling Handlers
    socket.on('call:incoming', (callData) => {
      pendingIncomingCall = callData;
      incomingCallerName.textContent = callData.callerName;
      incomingCallerAvatar.innerHTML = renderAvatarHtml(callData.callerAvatar);
      incomingCallDialog.style.display = 'flex';
      if (window.soundEngine) window.soundEngine.playReceived();
    });

    socket.on('call:accepted', async ({ answererSocketId, answererName }) => {
      callPartnerTitle.textContent = `In Call with ${answererName}`;
      startCallTimer();
      await createAndSendOffer(answererSocketId);
    });

    socket.on('call:rejected', () => {
      showToast('Call was declined or user is busy.', 'info');
      closeVideoCall();
    });

    socket.on('call:ended', () => {
      showToast('Call ended.', 'info');
      closeVideoCall();
    });

    socket.on('call:unavailable', ({ message }) => {
      showToast(message || 'User is not available for call.', 'error');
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
        socket.emit('webrtc:signal', { toSocketId: fromSocketId, signal: answer });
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
    banner.innerHTML = `${ICONS.info} <span>Welcome to <strong>${escapeHtml(info.name)}</strong> — say hi to everyone!</span>`;
    messagesContainer.appendChild(banner);
  }

  // ==========================================
  // Reply & Reactions Helpers
  // ==========================================
  function setReplyTarget(msg) {
    activeReplyTarget = {
      id: msg.id,
      senderName: msg.senderName,
      text: msg.text || (msg.type === 'image' ? 'Photo' : msg.type === 'audio' ? 'Voice Note' : 'Message')
    };
    replyAuthorEl.textContent = `Replying to ${activeReplyTarget.senderName}`;
    replyText.textContent = activeReplyTarget.text;
    replyBar.style.display = 'flex';
    msgInput.focus();
  }

  function clearReply() {
    activeReplyTarget = null;
    if (replyBar) replyBar.style.display = 'none';
  }

  cancelReply.addEventListener('click', clearReply);

  async function sendReaction(messageId, emoji) {
    if (useHttpFallback) {
      try {
        const res = await apiJson('/api/messages/react', 'POST', {
          persistentId,
          messageId,
          emoji,
          type: activeChat.type,
          target: activeChat.type === 'dm' ? activeChat.name : activeChat.id
        });
        const msgRow = document.getElementById(messageId);
        if (msgRow && res.reactions) {
          const reactionsWrap = msgRow.querySelector('.msg-reactions');
          if (reactionsWrap) renderReactions(reactionsWrap, messageId, res.reactions);
        }
      } catch (e) {}
      return;
    }
    if (!socket) return;
    socket.emit('chat:react', {
      messageId,
      emoji,
      dmPartner: activeChat.type === 'dm' ? activeChat.name : null
    });
  }

  function renderReactions(container, messageId, reactions) {
    container.innerHTML = '';
    if (!reactions) return;
    Object.entries(reactions).forEach(([emoji, users]) => {
      if (!users || users.length === 0) return;
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = `reaction-pill ${users.includes(currentUser.username) ? 'reacted' : ''}`;
      pill.title = users.join(', ');
      pill.innerHTML = `<span>${emoji}</span><span>${users.length}</span>`;
      pill.addEventListener('click', () => sendReaction(messageId, emoji));
      container.appendChild(pill);
    });
  }

  // ==========================================
  // Message Rendering
  // ==========================================
  function appendMessage(msg) {
    if (msg.type === 'system') {
      return;
    }

    const isSelf = msg.senderId === socket?.id || msg.senderName === currentUser.username;
    const row = document.createElement('div');
    row.className = `msg-row ${isSelf ? 'self' : ''}`;
    row.id = msg.id;

    const avatarContent = renderAvatarHtml(msg.avatar);

    let replyQuoteHtml = '';
    if (msg.replyTo && msg.replyTo.senderName) {
      replyQuoteHtml = `
        <div class="msg-reply-quote">
          <strong>${escapeHtml(msg.replyTo.senderName)}</strong>
          <span>${escapeHtml(msg.replyTo.text || '')}</span>
        </div>
      `;
    }

    let mediaContent = '';
    if (msg.type === 'image' && msg.mediaData) {
      mediaContent = `<img src="${msg.mediaData}" class="msg-media-img" alt="Uploaded media" />`;
    } else if (msg.type === 'audio' && msg.mediaData) {
      mediaContent = `<audio src="${msg.mediaData}" controls style="margin-top:6px; max-width:240px;"></audio>`;
    }

    const genderIcon = msg.gender === 'female' ? ICONS.female : ICONS.male;
    const textFormatted = escapeHtml(msg.text);

    row.innerHTML = `
      <div class="msg-avatar">${avatarContent}</div>
      <div class="msg-content">
        <div class="msg-meta">
          <span class="msg-author">${genderIcon} ${escapeHtml(msg.senderName)}</span>
          <span>${msg.time}</span>
        </div>
        <div class="msg-bubble-wrap">
          <div class="msg-bubble">
            ${replyQuoteHtml}
            ${textFormatted ? `<div>${textFormatted}</div>` : ''}
            ${mediaContent}
          </div>
          <div class="msg-hover-actions">
            <button type="button" class="msg-act-btn btn-reply-msg" title="Reply">${ICONS.reply}</button>
            <button type="button" class="msg-act-btn btn-react-msg" data-emoji="👍" title="Like">${ICONS.thumbsUp}</button>
            <button type="button" class="msg-act-btn btn-react-msg" data-emoji="❤️" title="Love">${ICONS.heartSm}</button>
            <button type="button" class="msg-act-btn btn-react-msg" data-emoji="😂" title="Smile">${ICONS.laughSm}</button>
            ${isSelf ? `<button type="button" class="msg-act-btn btn-delete-msg" title="Delete message">${ICONS.trash}</button>` : ''}
          </div>
        </div>
        <div class="msg-reactions"></div>
      </div>
    `;

    row.querySelector('.btn-reply-msg').addEventListener('click', () => setReplyTarget(msg));
    row.querySelectorAll('.btn-react-msg').forEach(btn => {
      btn.addEventListener('click', () => sendReaction(msg.id, btn.dataset.emoji));
    });

    const delBtn = row.querySelector('.btn-delete-msg');
    if (delBtn) {
      delBtn.addEventListener('click', async () => {
        if (useHttpFallback) {
          try {
            await apiJson('/api/messages/delete', 'POST', {
              persistentId,
              messageId: msg.id,
              type: activeChat.type,
              target: activeChat.type === 'dm' ? activeChat.name : activeChat.id
            });
            row.remove();
          } catch (e) {}
          return;
        }
        if (!socket) return;
        socket.emit('chat:delete', {
          messageId: msg.id,
          dmPartner: activeChat.type === 'dm' ? activeChat.name : null
        });
      });
    }

    const imgEl = row.querySelector('.msg-media-img');
    if (imgEl) {
      imgEl.addEventListener('click', () => openLightbox(msg.mediaData));
    }

    const reactionsWrap = row.querySelector('.msg-reactions');
    if (msg.reactions) {
      renderReactions(reactionsWrap, msg.id, msg.reactions);
    }

    messagesContainer.appendChild(row);
  }

  function scrollToBottom() {
    messagesContainer.scrollTo({
      top: messagesContainer.scrollHeight,
      behavior: 'smooth'
    });
  }

  // ==========================================
  // Typing Indicator Emitter
  // ==========================================
  msgInput.addEventListener('input', () => {
    if (!socket || activeChat.type !== 'room') return;
    if (!isTyping) {
      isTyping = true;
      socket.emit('chat:typing', true);
    }
    clearTimeout(typingTimeout);
    typingTimeout = setTimeout(() => {
      isTyping = false;
      socket.emit('chat:typing', false);
    }, 1500);
  });

  // ==========================================
  // Message Sending & Media Composer
  // ==========================================
  chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!socket && !useHttpFallback) {
      showToast('Connecting to server, please wait...', 'info');
      return;
    }
    const text = msgInput.value.trim();
    if (!text && !currentAttachment) return;

    if (isTyping && socket) {
      isTyping = false;
      clearTimeout(typingTimeout);
      socket.emit('chat:typing', false);
    }

    const payload = {
      text: text,
      type: currentAttachment ? currentAttachment.type : 'text',
      mediaData: currentAttachment ? currentAttachment.data : null,
      replyTo: activeReplyTarget || null
    };

    if (useHttpFallback) {
      try {
        const res = await apiJson('/api/messages', 'POST', {
          persistentId,
          type: activeChat.type,
          target: activeChat.type === 'dm' ? activeChat.name : activeChat.id,
          text: payload.text,
          msgType: payload.type,
          mediaData: payload.mediaData,
          replyTo: payload.replyTo
        });
        if (res.message) {
          appendMessage(res.message);
          scrollToBottom();
          if (window.soundEngine) window.soundEngine.playSent();
        }
      } catch (err) {
        showToast('Failed to send message.', 'error');
      }
    } else if (activeChat.type === 'room') {
      socket.emit('chat:send', payload);
    } else {
      socket.emit('dm:send', {
        toUsername: activeChat.name,
        ...payload
      });
    }

    msgInput.value = '';
    clearAttachment();
    clearReply();
    msgInput.focus();
  });

  attachFileBtn.addEventListener('click', () => mediaFileInput.click());

  mediaFileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Only image files are supported here.', 'error');
      return;
    }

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
  let recTimerInterval = null;
  let recSeconds = 0;

  function stopVoiceRecording() {
    if (voiceMediaRecorder && voiceMediaRecorder.state !== 'inactive') {
      voiceMediaRecorder.stop();
    }
    clearInterval(recTimerInterval);
    recSeconds = 0;
    recordingTimerEl.textContent = '00:00';
    recordingBar.style.display = 'none';
  }

  stopRecordingBtn.addEventListener('click', stopVoiceRecording);

  voiceRecordBtn.addEventListener('click', async () => {
    if (isVoiceRecording) {
      stopVoiceRecording();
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
        reader.onloadend = async () => {
          const payload = {
            text: 'Voice Note',
            type: 'audio',
            mediaData: reader.result
          };
          if (useHttpFallback) {
            try {
              const res = await apiJson('/api/messages', 'POST', {
                persistentId,
                type: activeChat.type,
                target: activeChat.type === 'dm' ? activeChat.name : activeChat.id,
                text: payload.text,
                msgType: payload.type,
                mediaData: payload.mediaData
              });
              if (res.message) {
                appendMessage(res.message);
                scrollToBottom();
              }
            } catch (e) {}
          } else if (activeChat.type === 'room') {
            socket.emit('chat:send', payload);
          } else {
            socket.emit('dm:send', { toUsername: activeChat.name, ...payload });
          }
        };
        reader.readAsDataURL(blob);

        isVoiceRecording = false;
        voiceRecordBtn.classList.remove('recording');
        voiceRecordBtn.title = 'Record Voice Note';
        clearInterval(recTimerInterval);
        recordingBar.style.display = 'none';
      };

      voiceMediaRecorder.start();
      isVoiceRecording = true;
      voiceRecordBtn.classList.add('recording');
      voiceRecordBtn.title = 'Click to stop & send';
      recordingBar.style.display = 'flex';
      recSeconds = 0;
      recordingTimerEl.textContent = '00:00';
      recTimerInterval = setInterval(() => {
        recSeconds++;
        const m = String(Math.floor(recSeconds / 60)).padStart(2, '0');
        const s = String(recSeconds % 60).padStart(2, '0');
        recordingTimerEl.textContent = `${m}:${s}`;
      }, 1000);
    } catch (err) {
      showToast('Microphone not accessible on this device.', 'error');
    }
  });

  emojiBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    emojiPicker.classList.toggle('active');
  });

  document.addEventListener('click', (e) => {
    if (!emojiPicker.contains(e.target) && e.target !== emojiBtn && !emojiBtn.contains(e.target)) {
      emojiPicker.classList.remove('active');
    }
  });

  // Sound Mute Toggle
  soundBtn.addEventListener('click', () => {
    if (window.soundEngine) {
      const active = window.soundEngine.toggleSound();
      soundBtn.innerHTML = active ? ICONS.bell : ICONS.bellOff;
      soundBtn.style.opacity = active ? '1' : '0.6';
      showToast(active ? 'Sound notifications enabled' : 'Sound notifications muted', 'info');
    }
  });

  // ==========================================
  // WebRTC Video Call Implementation
  // ==========================================
  async function initiateCall(targetSocketId, targetName, targetAvatar) {
    activeCallPartnerSocketId = targetSocketId;
    callPartnerTitle.textContent = `Calling ${targetName}...`;
    remoteCallName.textContent = targetName;
    remoteCallAvatar.innerHTML = renderAvatarHtml(targetAvatar);
    remotePlaceholder.style.display = 'flex';
    remoteVideo.style.display = 'none';

    try {
      localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      localVideo.srcObject = localStream;
    } catch (e) {
      localStream = createFallbackStream();
      localVideo.srcObject = localStream;
    }

    videoCallModal.style.display = 'flex';
    socket.emit('call:start', { targetSocketId, callType: 'video' });
  }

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

  btnDeclineCall.addEventListener('click', () => {
    if (pendingIncomingCall) {
      socket.emit('call:reject', { toSocketId: pendingIncomingCall.fromSocketId });
      pendingIncomingCall = null;
    }
    incomingCallDialog.style.display = 'none';
  });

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
    isMicMuted = false;
    isCamOff = false;
    btnToggleMic.classList.remove('off');
    btnToggleMic.innerHTML = ICONS.mic;
    btnToggleCam.classList.remove('off');
    btnToggleCam.innerHTML = ICONS.video;
    clearInterval(callTimerInterval);
    callDurationSeconds = 0;
    callTimerEl.textContent = '00:00';
  }

  async function setupPeerConnection(targetSocketId) {
    peerConnection = new RTCPeerConnection(RTC_CONFIG);

    if (localStream) {
      localStream.getTracks().forEach(track => {
        peerConnection.addTrack(track, localStream);
      });
    }

    peerConnection.ontrack = (event) => {
      remoteVideo.srcObject = event.streams[0];
      remotePlaceholder.style.display = 'none';
      remoteVideo.style.display = 'block';
    };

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

  btnToggleMic.addEventListener('click', () => {
    if (!localStream) return;
    isMicMuted = !isMicMuted;
    localStream.getAudioTracks().forEach(t => t.enabled = !isMicMuted);
    btnToggleMic.classList.toggle('off', isMicMuted);
    btnToggleMic.innerHTML = isMicMuted ? ICONS.micOff : ICONS.mic;
  });

  btnToggleCam.addEventListener('click', () => {
    if (!localStream) return;
    isCamOff = !isCamOff;
    localStream.getVideoTracks().forEach(t => t.enabled = !isCamOff);
    btnToggleCam.classList.toggle('off', isCamOff);
    btnToggleCam.innerHTML = isCamOff ? ICONS.videoOff : ICONS.video;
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

  function createFallbackStream() {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 480;
    const ctx = canvas.getContext('2d');
    setInterval(() => {
      ctx.fillStyle = '#eff6ff';
      ctx.fillRect(0, 0, 640, 480);
      ctx.fillStyle = '#2563eb';
      ctx.font = '28px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${currentUser.username || 'User'} (Camera Active)`, 320, 240);
    }, 100);
    return canvas.captureStream(30);
  }

  function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, t => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
    }[t] || t));
  }
});
