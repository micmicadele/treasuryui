import { reactive, ref } from "vue";

export const useInitialData = () => {
  const formdata = reactive({});
  const select = reactive({ brcode: "1234" });
  const branch = ref([]);
  const rows = ref([]);
  const year = ref([]);

  return { branch, formdata, rows, select, year };
};
