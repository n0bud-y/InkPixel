// Runs once when the server starts (Next.js). Event registrations that weren't in the Google Sheet
// when the server last stopped are sent now (src/lib/registrations/store.ts). Not waited for, so it
// can't delay or stop the site from starting.
export function register() {
  // This exact check keeps the import (it uses the file system) out of Edge builds.
  if (process.env.NEXT_RUNTIME === "nodejs") {
    void import("@/lib/registrations/store")
      .then(({ syncSheet }) => syncSheet())
      .catch((error) => console.error("Event registrations: could not check for unsent ones.", error));
  }
}
