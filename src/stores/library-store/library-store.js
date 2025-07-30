import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { SessionStorage } from "quasar";

const storeName = "library-store";

export const useLibraryStore = defineStore(storeName, () => {
  return {};
});

export default useLibraryStore;
