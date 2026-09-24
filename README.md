# ⚡ PulseChat — Real-Time Chat & Free Video Call App

A clean, modern real-time chat and video calling application built with **HTML5, CSS3, JavaScript (ES6+), and Node.js with Socket.IO & WebRTC**.

---

## ✨ Features Added

1. 💾 **Database Persistence (`db.json`)**:
   - Backend automatically saves all user profiles, public channel messages, and 1-on-1 private direct messages to [`db.json`](file:///c:/Users/ahsan/Desktop/Real-Time%20Chat%20App/db.json).
   - Data persists across server restarts.

2. 🎨 **Clean & Simple UI**:
   - Clean, intuitive WhatsApp/Discord-style layout.
   - Reduced clutter with high-contrast text and smooth responsive controls.

3. 📁 **Custom Avatar / Photo Upload**:
   - Users can choose preset avatars or click **"📁 Upload Your Photo"** to upload any image (JPG, PNG, WebP) directly from their computer.

4. 👦 👧 **Connect Boys & Girls (Online Directory)**:
   - Profile gender selection: **👦 Ladka (Boy)** or **👧 Ladki (Girl)**.
   - Dedicated **"👥 People Online"** tab with quick filter pills: `All`, `👦 Boys`, `👧 Girls`.
   - Each card provides instant **"💬 Chat"** (1-on-1 private messaging) and **"📹 Call"** (direct free video call) buttons.

5. 📹 **100% Free Live Video Calls (WebRTC)**:
   - Peer-to-peer browser video & audio calling using WebRTC and Google STUN servers.
   - Incoming call ringing dialog with Accept and Decline actions.
   - Picture-in-picture local camera preview, remote peer video, microphone mute, camera toggle, call timer, and hang up button.

---

## 🚀 How to Run

1. **Install dependencies** (if not already done):
   ```bash
   npm install
   ```

2. **Start the server**:
   ```bash
   npm start
   ```

3. **Open in browser**:
   Visit **[http://localhost:3000](http://localhost:3000)**.
   - Open two tabs (e.g. Tab 1 as a Boy, Tab 2 as a Girl in incognito or separate window).
   - Test chatting, uploading custom photos, and clicking **Free Video Call**!
