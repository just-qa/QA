import { initializeApp, getApps } from 'firebase/app';
import { addDoc, collection, getFirestore, serverTimestamp } from 'firebase/firestore';

// Public web config (safe to ship; access is enforced by firestore.rules).
const firebaseConfig = {
  apiKey: 'AIzaSyCqqmNdRD5aCvOrbSf7kjgBeyoEmo_VdC8',
  authDomain: 'justin-cuenza-qa.firebaseapp.com',
  projectId: 'justin-cuenza-qa',
  storageBucket: 'justin-cuenza-qa.firebasestorage.app',
  messagingSenderId: '342796549150',
  appId: '1:342796549150:web:53077a2932df2bdfd5420f',
};

export type ContactMessage = { name: string; email: string; subject: string; message: string };

/** Lazy-loaded with a 6s timeout so the form never hangs if Firestore is offline or disabled. */
export async function sendContactMessage({ name, email, subject, message }: ContactMessage) {
  const app = getApps()[0] ?? initializeApp(firebaseConfig);
  const db = getFirestore(app);
  const write = addDoc(collection(db, 'messages'), {
    name: name.trim().slice(0, 80),
    email: email.trim().slice(0, 120),
    subject: subject.trim().slice(0, 80),
    message: message.trim().slice(0, 2000),
    createdAt: serverTimestamp(),
    source: 'portfolio',
  });
  const timeout = new Promise<never>((_, reject) =>
    window.setTimeout(() => reject(new Error('Request timed out')), 6000),
  );
  await Promise.race([write, timeout]);
}
