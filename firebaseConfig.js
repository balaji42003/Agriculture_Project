import { getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';

// Primary Firebase configuration (Water Management)
const waterConfig = {
  apiKey: "AIzaSyDqhBhLHYthEYyXIdhkPgBi-jvvq4PRqa8",
  authDomain: "water-c492d.firebaseapp.com",
  databaseURL: "https://water-c492d-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "water-c492d",
  storageBucket: "water-c492d.firebasestorage.app",
  messagingSenderId: "920828005428",
  appId: "1:920828005428:web:605086ba4f7dc845714e61"
};

// Motor Control Firebase configuration
const motorConfig = {
  apiKey: "AIzaSyBRioAP3LV19aSk3CoWYgLsgJ1QJMwEkqs",
  authDomain: "motorcontrol-a2f73.firebaseapp.com",
  databaseURL: "https://motorcontrol-a2f73-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "motorcontrol-a2f73",
  storageBucket: "motorcontrol-a2f73.appspot.com",
  messagingSenderId: "679494988516",
  appId: "1:679494988516:web:25d3d502a432d9e9d2f2f1"
};

// Initialize Firebase apps
let waterApp, motorApp;

if (!getApps().length) {
  waterApp = initializeApp(waterConfig, 'water');
  motorApp = initializeApp(motorConfig, 'motor');
} else {
  const apps = getApps();
  waterApp = apps.find(app => app.name === 'water') || initializeApp(waterConfig, 'water');
  motorApp = apps.find(app => app.name === 'motor') || initializeApp(motorConfig, 'motor');
}

// Initialize Realtime Databases
export const database = getDatabase(waterApp); // Primary database for water management
export const motorDatabase = getDatabase(motorApp); // Motor control database

// Initialize Firebase Authentication
export const auth = getAuth(waterApp);
