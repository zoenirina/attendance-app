"use client";

import { useEffect } from "react";
import { getEcho } from "@/lib/echo";

export default function SceanceListener() {
  useEffect(() => {
    const echo = getEcho();
    if (!echo) return;

    const channel = echo.channel("sceances");

    channel.listen(".sceance.started", (e: any) => {
      console.log("Séance démarrée", e);
    });

    channel.listen(".sceance.ended", (e: any) => {
      console.log("Séance terminée", e);
    });

    return () => {
      echo.leave("sceances");
    };
  }, []);

  return <div> Écoute des séances…</div>;
}


// "use client";

// import { useEffect } from "react";
// import  echo  from "@/lib/echo";

// export default function SceanceListener() {
//   useEffect(() => {
//     const channel = echo.channel("sceances");

//     channel.listen(".sceance.started", (e) => {
//       console.log("Séance démarrée", e);
//     });

//     channel.listen(".sceance.ended", (e) => {
//       console.log("Séance terminée", e);
//     });

//     return () => {
//       echo.leave("sceances");
//     };
//   }, []);

//   return (<div> Écoute des séances… </div>);
// }
// "use client";

// import { useEffect } from "react";
// import { getEcho } from "@/lib/echo";

// export default function SceanceListener() {
//   useEffect(() => {
//     const echo = getEcho();
//     if (!echo) return;

//     const channel = echo.channel("sceances");

//     channel.listen(".sceance.started", (e: any) => {
//       console.log("START", e.sceance_id, e.classe_id);
//     });

//     channel.listen(".sceance.ended", (e: any) => {
//       console.log("END", e.sceance_id, e.classe_id);
//     });

//     return () => {
//       echo.leave("sceances");
//     };
//   }, []);

//   return null;
// }
