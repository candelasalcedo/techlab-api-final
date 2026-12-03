
import 'dotenv/config';

import {
  initializeApp,
  getApps,
  applicationDefault,
  cert
} from 'firebase-admin/app';

import { getFirestore } from 'firebase-admin/firestore';

// En Vercel usamos las credenciales de una variable privada.
// Localmente seguimos usando serviceAccountKey.json.

if (!getApps().length) {
  const encodedCredentials =
    process.env.FIREBASE_SERVICE_ACCOUNT_BASE64;

  const credential = encodedCredentials
    ? cert(
        JSON.parse(
          Buffer.from(encodedCredentials, 'base64')
            .toString('utf8')
        )
      )
    : applicationDefault();

  initializeApp({
    credential,
    projectId: process.env.FIREBASE_PROJECT_ID
  });
}

export const db = getFirestore();
