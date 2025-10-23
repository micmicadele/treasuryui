import Echo from "laravel-echo";
import Pusher from "pusher-js";
window.Pusher = Pusher;

window.Echo = new Echo({
  broadcaster: "pusher",
  key: "0698a74c993207429566",
  cluster: "ap1", // Ensure this matches the cluster in your .env and config
  forceTLS: true, // Ensures a secure connection
  logToConsole: true, // This enables debugging
});

export const subscribeToChannel = (channelName, eventName, callback) => {
  return new Promise((resolve, reject) => {
    try {
      const channel = window.Echo.channel(channelName);
      channel.listen(eventName, (event) => {
        callback(event); // Call the callback with the event data
        resolve(event); // Return the event data to the caller
      });
    } catch (error) {
      reject(error); // Handle any errors during subscription
    }
  });
};
