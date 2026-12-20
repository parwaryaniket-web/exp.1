import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyDq1Ad_88AOjDx6OWmluwIOrZgEQLN3fgA",
  authDomain: "exop1-79cc7.firebaseapp.com",
  projectId: "exop1-79cc7",
  storageBucket: "exop1-79cc7.firebasestorage.app",
  messagingSenderId: "752826213041",
  appId: "1:752826213041:web:e9632989f4bf8b7c7b3890",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();
const signInButton = document.getElementById("google-signin");
const uploadAction = document.getElementById("upload-action");
const photoPicker = document.getElementById("photo-picker");
const videoPicker = document.getElementById("video-picker");
const authStatus = document.getElementById("auth-status");
const accountControls = document.getElementById("account-controls");
const signedInAs = document.getElementById("signed-in-as");
const signOutButton = document.getElementById("sign-out");
const welcome = document.getElementById("welcome");
const toast = document.getElementById("toast");
const flowerDownloadsButton = document.getElementById("flower-downloads-toggle");
const flowerDownloads = document.getElementById("flower-downloads");
const closeFlowerDownloadsButton = document.getElementById("flower-downloads-close");

window.PORTRAIT_AUTH_USER = null;

function showAuthError(error) {
  const messages = {
    "auth/configuration-not-found": "Finish Firebase Authentication setup, then enable Google as a sign-in provider.",
    "auth/unauthorized-domain": "Add this site to Firebase Authentication's authorized domains.",
    "auth/operation-not-allowed": "Enable Google sign-in in Firebase Authentication first.",
    "auth/popup-blocked": "The sign-in popup was blocked. Allow popups and try again.",
    "auth/popup-closed-by-user": "Google sign-in was cancelled.",
  };
  const message = messages[error.code] || `Google sign-in failed: ${error.message || "Please try again."}`;
  authStatus.textContent = message;
  signInButton.disabled = false;
  if (welcome.hidden) {
    toast.textContent = message;
    toast.hidden = false;
  }
  console.error("Firebase Authentication error", error);
}

function updateAuthState(user) {
  window.PORTRAIT_AUTH_USER = user;
  signInButton.hidden = Boolean(user);
  signInButton.disabled = Boolean(user);
  uploadAction.hidden = !user;
  if (photoPicker) photoPicker.disabled = !user;
  if (videoPicker) videoPicker.disabled = !user;
  accountControls.hidden = !user;
  flowerDownloadsButton.hidden = !user;
  if (!user && flowerDownloads.open) flowerDownloads.close();
  signedInAs.textContent = user ? `Signed in as ${user.displayName || user.email || "Google account"}` : "";
  authStatus.textContent = user
    ? `Welcome, ${user.displayName || user.email || "Google user"}. Open a photo or video when you're ready.`
    : "Sign in with Google to unlock photo and video upload.";
}

onAuthStateChanged(auth, updateAuthState, showAuthError);

signInButton.addEventListener("click", async () => {
  signInButton.disabled = true;
  authStatus.textContent = "Connecting to Google...";
  try {
    await signInWithPopup(auth, provider);
  } catch (error) {
    showAuthError(error);
  }
});

signOutButton.addEventListener("click", async () => {
  signOutButton.disabled = true;
  try {
    await signOut(auth);
    window.location.reload();
  } catch (error) {
    showAuthError(error);
    signOutButton.disabled = false;
  }
});

flowerDownloadsButton.addEventListener("click", () => flowerDownloads.showModal());
closeFlowerDownloadsButton.addEventListener("click", () => flowerDownloads.close());
