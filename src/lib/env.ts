/**
 * Public configuration safe for exposure to the browser.
 * Only NEXT_PUBLIC_* non-secret variables belong here.
 */
export const publicEnv = {
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  storeName: process.env.NEXT_PUBLIC_STORE_NAME ?? "Eccom",
} as const;

export interface ServerEnv {
  mongodbUri: string;
  authSecret: string;
  googleClientId: string;
  googleClientSecret: string;
}

/**
 * Reads server-only environment secrets.
 * Guards against accidental execution in browser bundles.
 */
export function getServerEnv(): ServerEnv {
  if (typeof window !== "undefined") {
    throw new Error(
      "getServerEnv() must only be called on the server. Never expose secrets to the client.",
    );
  }

  return {
    mongodbUri: process.env.MONGODB_URI ?? "",
    authSecret: process.env.AUTH_SECRET ?? "",
    googleClientId:
      process.env.GOOGLE_CLIENT_ID ?? process.env.AUTH_GOOGLE_ID ?? "",
    googleClientSecret:
      process.env.GOOGLE_CLIENT_SECRET ?? process.env.AUTH_GOOGLE_SECRET ?? "",
  };
}
