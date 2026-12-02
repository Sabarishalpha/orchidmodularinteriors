import "server-only";

const firebasePublicEnvironmentVariables = {
  apiKey: "NEXT_PUBLIC_FIREBASE_API_KEY",
  authDomain: "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
  appId: "NEXT_PUBLIC_FIREBASE_APP_ID",
  projectId: "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
} as const;

export type FirebasePublicConfig = {
  apiKey: string;
  authDomain: string;
  appId: string;
  projectId: string;
};

const readRuntimeEnvironmentVariable = (name: string) => process.env[name];

export function getFirebasePublicApiKey() {
  return readRuntimeEnvironmentVariable(firebasePublicEnvironmentVariables.apiKey);
}

export function getFirebasePublicConfig():
  | { config: FirebasePublicConfig; missing: [] }
  | { config: null; missing: string[] } {
  const apiKey = getFirebasePublicApiKey();
  const authDomain = readRuntimeEnvironmentVariable(
    firebasePublicEnvironmentVariables.authDomain,
  );
  const appId = readRuntimeEnvironmentVariable(
    firebasePublicEnvironmentVariables.appId,
  );
  const projectId = readRuntimeEnvironmentVariable(
    firebasePublicEnvironmentVariables.projectId,
  );

  if (!apiKey || !authDomain || !appId || !projectId) {
    const missing: string[] = [];
    if (!apiKey) missing.push(firebasePublicEnvironmentVariables.apiKey);
    if (!authDomain) {
      missing.push(firebasePublicEnvironmentVariables.authDomain);
    }
    if (!appId) missing.push(firebasePublicEnvironmentVariables.appId);
    if (!projectId) {
      missing.push(firebasePublicEnvironmentVariables.projectId);
    }
    return { config: null, missing };
  }

  return {
    config: { apiKey, authDomain, appId, projectId },
    missing: [],
  };
}
