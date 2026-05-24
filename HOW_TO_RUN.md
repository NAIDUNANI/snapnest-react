# 🚀 SnapNest React — How to Run

## Prerequisites
- Node.js v18+ (download from https://nodejs.org)
- npm (comes with Node)

## Run Locally (3 steps)

```bash
# 1. Go into the project folder
cd snapnest-react

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
```

Open http://localhost:3000 in your browser ✅

---

## Build for Production

```bash
npm run build
# Output goes to the dist/ folder
```

Upload the `dist/` folder to Netlify, Vercel, or any static host.

---

## Project Structure

```
src/
├── App.jsx                    ← Root component + routing
├── main.jsx                   ← React entry point
├── styles/index.css           ← All CSS styles
├── services/
│   └── firebase.js            ← 🔧 All Firebase operations (swap to change backend)
├── hooks/
│   ├── useAuth.js             ← Firebase auth state hook
│   └── useToast.js            ← Toast notification hook
├── utils/
│   └── helpers.js             ← Shared utilities
└── components/
    ├── Navbar.jsx             ← Top navigation bar
    ├── Landing.jsx            ← Home/landing page
    ├── AuthModal.jsx          ← Login & signup modal
    ├── Dashboard.jsx          ← Events dashboard + create modal
    ├── Gallery.jsx            ← Event photo gallery
    ├── Camera.jsx             ← Live camera capture
    ├── Lightbox.jsx           ← Full-screen photo viewer
    ├── QRModal.jsx            ← QR code share modal
    ├── PublicGallery.jsx      ← Guest view (no login needed)
    └── Toast.jsx              ← Toast notifications
```

---

## 🔧 Change Firebase Config

Edit `src/services/firebase.js` — replace firebaseConfig:

```js
const firebaseConfig = {
  apiKey:            "YOUR_API_KEY",
  authDomain:        "YOUR_PROJECT.firebaseapp.com",
  projectId:         "YOUR_PROJECT_ID",
  storageBucket:     "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId:             "YOUR_APP_ID",
}
```

---

## 🌐 Deploy to Netlify

```bash
npm run build
# Go to netlify.com/drop
# Drag the dist/ folder
# Get a live URL!
```

After deploying:
- Firebase Console → Authentication → Settings → Authorized domains
- Add your Netlify URL

---

## Firestore Security Rules

Paste in Firebase Console → Firestore → Rules:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /events/{eventId} {
      allow read: if true;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null && request.auth.uid == resource.data.ownerId;
    }
    match /photos/{photoId} {
      allow read: if true;
      allow create: if request.auth != null;
      allow delete: if request.auth != null && request.auth.uid == resource.data.ownerId;
    }
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```
