/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp, getApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import appletConfig from '../firebase-applet-config.json';

// Detect if we have a valid workspace configuration from AI Studio setup
const isWorkspaceConfigValid = !!(appletConfig && appletConfig.projectId && appletConfig.projectId !== "");

const firebaseConfig = isWorkspaceConfigValid ? {
  apiKey: appletConfig.apiKey,
  authDomain: appletConfig.authDomain,
  projectId: appletConfig.projectId,
  storageBucket: appletConfig.storageBucket,
  messagingSenderId: appletConfig.messagingSenderId,
  appId: appletConfig.appId
} : {
  apiKey: "AIzaSyBqJiVOF0z0WPhj58lJRIapY52GntGaPiU",
  authDomain: "aniverse-002.firebaseapp.com",
  projectId: "aniverse-002",
  storageBucket: "aniverse-002.firebasestorage.app",
  messagingSenderId: "761608151342",
  appId: "1:761608151342:web:769826d2fafc612c29dabf"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = isWorkspaceConfigValid && appletConfig.firestoreDatabaseId 
  ? getFirestore(app, appletConfig.firestoreDatabaseId)
  : getFirestore(app);
export const storage = getStorage(app);
export default app;
