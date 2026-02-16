import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyASm36kzvJftntqZa9CvkICPf4x0lXrvp4",
  authDomain: "alpha-date-techperiod.firebaseapp.com",
  projectId: "alpha-date-techperiod",
  storageBucket: "alpha-date-techperiod.appspot.com",
  messagingSenderId: "715659568225",
  appId: "1:715659568225:web:14e9fdef4dc033639b3620"
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
