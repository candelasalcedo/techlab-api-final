import 'dotenv/config';
import { initializeApp, getApps, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

// Firebase Admin usa credenciales de servicio y opera en el servidor.
// No exponer GOOGLE_APPLICATION_CREDENTIALS ni la clave privada al frontend.
if (!getApps().length) {
  initializeApp({
    credential: applicationDefault(),
    ...(process.env.FIREBASE_PROJECT_ID
      ? { projectId: process.env.FIREBASE_PROJECT_ID }
      : {}),
  });
}

export const db = getFirestore();
