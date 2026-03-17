
import Echo from "laravel-echo";

let echoInstance: Echo | null = null;

export function getEcho() {
  if (typeof window === "undefined") {
    return null;
  }

  if (!echoInstance) {
    // Charger Pusher dynamiquement côté client
    if (!(window as any).Pusher) {
      try {
        const PusherModule = require("pusher-js");
        (window as any).Pusher = PusherModule.default || PusherModule;
      } catch (error) {
        console.error("Erreur lors du chargement de Pusher:", error);
        return null;
      }
    }

    echoInstance = new Echo({
      broadcaster: "reverb",
      key: process.env.NEXT_PUBLIC_REVERB_APP_KEY,
      wsHost: process.env.NEXT_PUBLIC_REVERB_HOST,
      wsPort: Number(process.env.NEXT_PUBLIC_REVERB_PORT),
      forceTLS: false,
      encrypted: false,
      enabledTransports: ["ws"],
      disableStats: true,
    });
  }

  return echoInstance;
}
// Mandeha ty code ty ambany ity raha toa ka tsy mandeha ilay ambony

// import Echo from "laravel-echo";
// import Pusher from "pusher-js";

// let echoInstance: Echo | null = null;

// export function getEcho() {
//   if (typeof window === "undefined") {
//     return null;
//   }

//   if (!echoInstance) {
//     (window as any).Pusher = Pusher;

//     echoInstance = new Echo({
//       broadcaster: "reverb",

//       key: process.env.NEXT_PUBLIC_REVERB_APP_KEY,

//       wsHost: process.env.NEXT_PUBLIC_REVERB_HOST,
//       wsPort: Number(process.env.NEXT_PUBLIC_REVERB_PORT),

//       forceTLS: false,
//       encrypted: false,

//       enabledTransports: ["ws"],
//       disableStats: true,
//     });
//   }

//   return echoInstance;
// }

