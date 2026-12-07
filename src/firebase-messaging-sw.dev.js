import { initializeApp } from 'https://www.gstatic.com/firebasejs/9.0.1/firebase-app.js';
import {
  getMessaging,
  onBackgroundMessage,
  isSupported,
} from 'https://www.gstatic.com/firebasejs/9.0.1/firebase-messaging-sw.js';

const app = initializeApp({
  apiKey: 'AIzaSyB6llbvm2ksH74FNI2TIMcNUF7fMCwUM3M',
  authDomain: 'jobpro-prod.firebaseapp.com',
  projectId: 'jobpro-prod',
  storageBucket: 'jobpro-prod.firebasestorage.app',
  messagingSenderId: '406952015659',
  appId: '1:406952015659:web:2912090f1be665d78c776e',
  measurementId: 'G-7F9WPH3X17',
});

isSupported().then((isSupported) => {
  if (isSupported) {
    const messaging = getMessaging(app);

    onBackgroundMessage(
      messaging,
      ({ notification: { title, body, image } }) => {
        self.registration.showNotification(title, {
          body,
          icon: image || '/assets/icons/icon-72x72.png',
        });
      }
    );
  }
});
