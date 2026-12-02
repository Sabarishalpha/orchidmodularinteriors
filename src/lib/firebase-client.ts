"use client";

import { getApps, initializeApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";

type FirebaseClientConfig = {
  apiKey: string;
  authDomain: string;
  appId: string;
  projectId: string;
};

let firebaseAuthPromise: Promise<Auth> | null = null;

function isFirebaseClientConfig(value: unknown): value is FirebaseClientConfig {
  return (
    typeof value === "object" &&
    value !== null &&
    "apiKey" in value &&
    typeof value.apiKey === "string" &&
    value.apiKey.length > 0 &&
    "authDomain" in value &&
    typeof value.authDomain === "string" &&
    value.authDomain.length > 0 &&
    "appId" in value &&
    typeof value.appId === "string" &&
    value.appId.length > 0 &&
    "projectId" in value &&
    typeof value.projectId === "string" &&
    value.projectId.length > 0
  );
}

async function initializeFirebaseClientAuth() {
  const response = await fetch("/api/firebase-config", { cache: "no-store" });
  let responseBody: unknown;

  try {
    responseBody = await response.json();
  } catch {
    throw new Error("Firebase client configuration could not be read.");
  }

  if (!response.ok) {
    const missing =
      typeof responseBody === "object" &&
      responseBody !== null &&
      "missing" in responseBody &&
      Array.isArray(responseBody.missing)
        ? responseBody.missing.filter(
            (field): field is string => typeof field === "string",
          )
        : [];
    throw new Error(
      missing.length > 0
        ? `Firebase client configuration is missing: ${missing.join(", ")}.`
        : `Firebase client configuration request failed (${response.status}).`,
    );
  }

  if (!isFirebaseClientConfig(responseBody)) {
    throw new Error("Firebase client configuration response is invalid.");
  }

  const app =
    getApps().find((existingApp) => existingApp.name === "orchid-client") ??
    initializeApp(responseBody, "orchid-client");
  return getAuth(app);
}

export async function getFirebaseClientAuth(): Promise<Auth> {
  firebaseAuthPromise ??= initializeFirebaseClientAuth();

  try {
    return await firebaseAuthPromise;
  } catch (error) {
    firebaseAuthPromise = null;
    throw error;
  }
}
