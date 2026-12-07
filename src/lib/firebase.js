/**
 * Firebase (Firestore) connection. Loaded on demand (dynamic import) so the
 * page itself stays fast. Web API keys are not secrets: access is controlled
 * by the security rules in firestore.rules, which must be published in the
 * Firebase console (Firestore → Rules).
 */
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyBwW_D34izTE92IsusiIYHc8myFPEZbX4I',
  authDomain: 'praveenkudilcottagedb.firebaseapp.com',
  projectId: 'praveenkudilcottagedb',
  storageBucket: 'praveenkudilcottagedb.firebasestorage.app',
  messagingSenderId: '519338208948',
  appId: '1:519338208948:web:c2eaeac91eb5740777b1e1',
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
