import { reactive, ref } from "vue";
import { status } from "../constants/initial-data";

export const useInitialData = () => {
  const formdata = reactive({
    various: false,
    dvchck: [],
  });
  const select = reactive({ brcode: "1234", status: 0 });
  const branch = ref([]);
  const rows = ref([]);
  const tablerow = ref([]);
  const year = ref([]);
  const checklist = ref([]);
  const stats = ref(status);

  return { branch, formdata, rows, tablerow, select, year, checklist, stats };
};
