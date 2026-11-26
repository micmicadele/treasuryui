import { reactive, ref } from "vue";
import { status } from "../constants/initial-data";
import useAuthStore from "src/stores/auth-user/auth-store";
import moment from "moment/moment";

export const useInitialData = () => {
  const { getSessionStorage } = useAuthStore();

  const user = getSessionStorage();
  const formdata = reactive({
    acctnum: "",
    empid: user.EmpId,
    bank: "",
    various: false,
    dvchck: [],
    checkdate: moment().format("YYYY-MM-DD"),
  });

  const select = reactive({
    brcode: "1234",
    status: 0,
    datefrom: "",
    dateto: "",
    empid: user?.EmpId,
  });

  const dialog = reactive({ show: false });

  const branch = ref([]);
  const rows = ref([]);
  const tablerow = ref([]);
  const year = ref([]);
  const checklist = ref([]);
  const stats = ref(status);
  const payees = ref([]);

  return {
    branch,
    dialog,
    formdata,
    rows,
    tablerow,
    select,
    year,
    checklist,
    stats,
    payees,
    user,
  };
};
