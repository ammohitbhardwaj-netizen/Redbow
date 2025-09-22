
import admin from 'firebase-admin';

// These variables are set in the Vercel environment
const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

const hasAdminInitialized = admin.apps.length > 0;

if (!hasAdminInitialized) {
  if (privateKey && clientEmail && projectId) {
    try {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId,
          clientEmail,
          privateKey,
        }),
        databaseURL: `https://${projectId}.firebaseio.com`,
        storageBucket: `${projectId}.appspot.com`,
      });
      console.log('Firebase Admin SDK initialized successfully.');
    } catch (error) {
      console.error('Error initializing Firebase Admin SDK:', error);
    }
  } else {
    console.warn('Firebase Admin environment variables not set. Skipping initialization.');
  }
}

const adminDb = hasAdminInitialized ? admin.firestore() : null;
const adminAuth = hasAdminInitialized ? admin.auth() : null;
const adminStorage = hasAdminInitialized ? admin.storage() : null;

export { adminDb, adminAuth, adminStorage };
