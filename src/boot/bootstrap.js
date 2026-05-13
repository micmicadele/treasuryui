// import Echo from "laravel-echo";
// import Pusher from "pusher-js";

// // Make Pusher available globally for Laravel Echo (required even for Reverb)
// window.Pusher = Pusher;

// window.Echo = new Echo({
//   broadcaster: "reverb",
//   key: import.meta.env.VITE_REVERB_APP_KEY ?? "12345",
//   wsHost: import.meta.env.VITE_REVERB_HOST ?? "127.0.0.1",
//   wsPort: import.meta.env.VITE_REVERB_PORT ?? 8080,
//   wssPort: import.meta.env.VITE_REVERB_PORT ?? 8080,
//   forceTLS: (import.meta.env.VITE_REVERB_SCHEME ?? "http") === "https",
//   enabledTransports: ["ws", "wss"],
// });

// // Add connection event listeners for debugging
// window.Echo.connector.pusher.connection.bind("connected", () => {
//   console.log("✅ Laravel Reverb: Connected successfully");
// });

// window.Echo.connector.pusher.connection.bind("disconnected", () => {
//   console.log("❌ Laravel Reverb: Disconnected");
// });

// window.Echo.connector.pusher.connection.bind("error", (error) => {
//   console.error("🔥 Laravel Reverb: Connection error", error);
// });

// window.Echo.connector.pusher.connection.bind("connecting", () => {
//   console.log("🔄 Laravel Reverb: Connecting...");
// });

// // ✅ Helper to subscribe to a channel and listen for an event
// export const subscribeToChannel = (channelName, eventName, callback) => {
//   return new Promise((resolve, reject) => {
//     try {
//       const channel = window.Echo.channel(channelName);
//       channel.listen(eventName, (event) => {
//         callback(event);
//         resolve(event);
//       });
//     } catch (error) {
//       reject(error);
//     }
//   });
// };
