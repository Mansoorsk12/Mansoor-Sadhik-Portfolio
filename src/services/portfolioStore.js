import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore/lite";
import { auth, db } from "../firebase";
import {
  getDefaultPortfolioData,
  mergePortfolioData,
} from "../data/portfolio";

const PORTFOLIO_DOC = doc(db, "portfolio", "content");
const FIRESTORE_TIMEOUT_MS = 12000;

async function ensureFreshAuthSession() {
  await auth.authStateReady();
  if (!auth.currentUser) {
    const err = new Error(
      "Your Firebase Auth session is not active. Sign out and sign back in.",
    );
    err.code = "auth/no-current-user";
    throw err;
  }
  await auth.currentUser.getIdToken(true);
}

function withTimeout(promise, label) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const err = new Error(
        `${label} timed out after ${FIRESTORE_TIMEOUT_MS / 1000}s. Check that Cloud Firestore is created in Firebase Console and not blocked by a network/ad-blocker.`,
      );
      err.code = "deadline-exceeded";
      reject(err);
    }, FIRESTORE_TIMEOUT_MS);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

export async function fetchPortfolioData() {
  try {
    const snap = await withTimeout(getDoc(PORTFOLIO_DOC), "Loading portfolio");
    if (!snap.exists()) {
      return {
        data: getDefaultPortfolioData(),
        exists: false,
        error: null,
      };
    }

    const raw = snap.data();
    return {
      data: mergePortfolioData(raw),
      exists: true,
      updatedAt: raw.updatedAt || null,
      updatedBy: raw.updatedBy || "",
      error: null,
    };
  } catch (error) {
    if (error && typeof error === "object") {
      error.operation = "read";
    }
    return {
      data: getDefaultPortfolioData(),
      exists: false,
      error,
    };
  }
}

export async function savePortfolioData(payload, userEmail = "") {
  await ensureFreshAuthSession();
  const merged = mergePortfolioData(payload);
  const cleanData = {
    ...merged,
    experiences: merged.experiences.map((exp) => ({
      ...exp,
      points: (exp.points || []).map((p) => p.trim()).filter(Boolean),
    })),
  };
  try {
    await withTimeout(
      setDoc(PORTFOLIO_DOC, {
        ...cleanData,
        updatedAt: serverTimestamp(),
        updatedBy: userEmail || auth.currentUser?.email || "",
      }),
      "Saving portfolio",
    );
  } catch (error) {
    if (error && typeof error === "object") {
      error.operation = "write";
    }
    throw error;
  }
  return cleanData;
}

export async function seedPortfolioData(userEmail = "") {
  await ensureFreshAuthSession();
  const defaults = getDefaultPortfolioData();
  try {
    await withTimeout(
      setDoc(PORTFOLIO_DOC, {
        ...defaults,
        updatedAt: serverTimestamp(),
        updatedBy: userEmail || auth.currentUser?.email || "",
      }),
      "Syncing portfolio",
    );
  } catch (error) {
    if (error && typeof error === "object") {
      error.operation = "write";
    }
    throw error;
  }
  return defaults;
}
