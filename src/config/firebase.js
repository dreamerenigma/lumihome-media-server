import { readFileSync } from 'node:fs';
import path from 'node:path';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { env } from './env.js';

const serviceAccountPath = path.resolve(process.cwd(), env.firebase.serviceAccountPath);

let firebaseApp;

if (getApps().length === 0) {
  const serviceAccount = JSON.parse(readFileSync(serviceAccountPath, 'utf8'));

  firebaseApp = initializeApp({ credential: cert(serviceAccount), projectId: serviceAccount.project_id });
} else {
  firebaseApp = getApps()[0];
}

export const firebaseAuth = getAuth(firebaseApp);
