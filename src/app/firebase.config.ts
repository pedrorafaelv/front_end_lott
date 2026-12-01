import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

export const firebaseConfig = {
  apiKey: 'AIzaSyB1c2d3e4f5g6h7i8j9k0lmnopqrstuv',
  authDomain: 'loteria-app.firebaseapp.com',
  projectId: 'loteria-app',
  storageBucket: 'loteria-app.appspot.com',
  messagingSenderId: '987654321098',
  appId: '1:987654321098:web:1234567890abcdef123456'
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);