// ═══════════════════════════════════════════════════════════════
//  src/services/firebase.js
//  All Firebase operations in one place.
//  To switch backends, only replace this file.
// ═══════════════════════════════════════════════════════════════
import { initializeApp }                          from 'firebase/app'
import {
  getAuth,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  updateProfile,
}                                                  from 'firebase/auth'
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  deleteDoc,
  updateDoc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
  increment,
  writeBatch,
}                                                  from 'firebase/firestore'

// ── Config ────────────────────────────────────────────────────
// 🔧 Replace these values with your own Firebase project config
const firebaseConfig = {
  apiKey:            "AIzaSyDz6VgFAp3zTjGIW8qqgQC32geIy3eWF8M",
  authDomain:        "snapnest-d7dd8.firebaseapp.com",
  projectId:         "snapnest-d7dd8",
  storageBucket:     "snapnest-d7dd8.firebasestorage.app",
  messagingSenderId: "17156131210",
  appId:             "1:17156131210:web:bf2e06d24ecdbbf300a073",
}

const app            = initializeApp(firebaseConfig)
const auth           = getAuth(app)
const db             = getFirestore(app)
const googleProvider = new GoogleAuthProvider()

// ── Helper ────────────────────────────────────────────────────
const sortByDate = (arr, dir = 'asc') =>
  [...arr].sort((a, b) => {
    const ta = a.createdAt?.toDate?.()?.getTime?.() ?? 0
    const tb = b.createdAt?.toDate?.()?.getTime?.() ?? 0
    return dir === 'asc' ? ta - tb : tb - ta
  })

// ═══════════════════════════════════════════════════════════════
//  AUTH
// ═══════════════════════════════════════════════════════════════

export const listenAuth = (cb) => onAuthStateChanged(auth, cb)

export const signUpWithEmail = async ({ name, email, password }) => {
  const cred = await createUserWithEmailAndPassword(auth, email, password)
  await updateProfile(cred.user, { displayName: name })
  await addDoc(collection(db, 'users'), {
    uid: cred.user.uid, name, email,
    role: 'user',
    createdAt: serverTimestamp(),
  })
  return cred.user
}

export const signInWithEmail = async ({ email, password }) => {
  const cred = await signInWithEmailAndPassword(auth, email, password)
  return cred.user
}

export const signInWithGoogle = async () => {
  const cred = await signInWithPopup(auth, googleProvider)
  return cred.user
}

export const logout = () => signOut(auth)

// ═══════════════════════════════════════════════════════════════
//  EVENTS
// ═══════════════════════════════════════════════════════════════

export const listenEvents = (userId, onData, onErr) => {
  const q = query(collection(db, 'events'), where('ownerId', '==', userId))
  return onSnapshot(q,
    snap => onData(sortByDate(snap.docs.map(d => ({ id: d.id, ...d.data() })), 'desc')),
    onErr
  )
}

export const createEvent = async ({ name, type, date, description, ownerId, ownerName }) => {
  const data = { name, type, date, description, ownerId, ownerName, photoCount: 0, createdAt: serverTimestamp() }
  const ref  = await addDoc(collection(db, 'events'), data)
  // Return local copy immediately (serverTimestamp not yet resolved)
  return { ...data, id: ref.id, createdAt: { toDate: () => new Date() } }
}

export const fetchEvent = async (eventId) => {
  const snap = await getDoc(doc(db, 'events', eventId))
  return snap.exists() ? { id: snap.id, ...snap.data() } : null
}

export const deleteEvent = async (eventId) => {
  const batch   = writeBatch(db)
  const photosQ = query(collection(db, 'photos'), where('eventId', '==', eventId))
  const photos  = await getDocs(photosQ)
  photos.docs.forEach(d => batch.delete(d.ref))
  batch.delete(doc(db, 'events', eventId))
  await batch.commit()
}

// ═══════════════════════════════════════════════════════════════
//  PHOTOS
// ═══════════════════════════════════════════════════════════════

export const listenPhotos = (eventId, onData, onErr) => {
  const q = query(collection(db, 'photos'), where('eventId', '==', eventId))
  return onSnapshot(q,
    snap => onData(sortByDate(snap.docs.map(d => ({ id: d.id, ...d.data() })), 'asc')),
    onErr
  )
}

export const addPhoto = async ({ eventId, ownerId, dataUrl }) => {
  const ref = await addDoc(collection(db, 'photos'), {
    eventId, ownerId, dataUrl,
    createdAt: serverTimestamp(),
  })
  await updateDoc(doc(db, 'events', eventId), { photoCount: increment(1) })
  return ref.id
}

export const deletePhoto = async (photoId, eventId) => {
  await deleteDoc(doc(db, 'photos', photoId))
  await updateDoc(doc(db, 'events', eventId), { photoCount: increment(-1) })
}

export const fetchAllUsers = async () => {
  const snap = await getDocs(collection(db, 'users'))
  return snap.docs.map(d => ({ id: d.id, ...d.data() }))
}
