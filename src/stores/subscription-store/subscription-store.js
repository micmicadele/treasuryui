import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { subscribeToChannel } from "src/boot/bootstrap";
import { ref } from "vue";

const storeName = "subscription";
export const useSubscriptionStore = defineStore(storeName, {
  state: () => ({
    activeSubscriptions: [],
    // Optional: Create a ref here if you want the store to manage the event data directly
    eventData: ref([]),
  }),

  actions: {
    async subscribe(channelName, eventName, callback) {
      const unsubscribe = await subscribeToChannel(
        channelName,
        eventName,
        (event) => {
          // Pass the event data to the callback and update the store state
          callback(event);

          // Optionally store event data in the store state
          this.eventData.push(event);
        }
      );
      this.activeSubscriptions.push({ channelName, eventName, unsubscribe });
    },
    unsubscribe(channelName) {
      const index = this.activeSubscriptions.findIndex(
        (sub) => sub.channelName === channelName
      );
      if (index !== -1) {
        // Call the unsubscribe function for this channel and remove it from the list
        // this.activeSubscriptions[index].unsubscribe();
        // this.activeSubscriptions.splice(index, 1);
      }
    },
    unsubscribeAll() {
      this.activeSubscriptions.forEach(({ unsubscribe }) => unsubscribe());
      this.activeSubscriptions = [];
      this.eventData = []; // Clear event data if needed
    },
  },
});
