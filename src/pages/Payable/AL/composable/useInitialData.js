import { onMounted, reactive, ref } from "vue";
import useAuthStore from "src/stores/auth-user/auth-store";

export const useInitialData = () => {
  const { getSessionStorage, fetchBranchAccess } = useAuthStore();
  const user = getSessionStorage();

  const filter = reactive({
    empid: user.EmpId,
    brcode: "1234",
    datefrom: "",
    dateto: "",
  });

  const formdata = reactive({
    empid: user.EmpId,
  });

  const branch = ref([]);
  const rows = ref([]);

  onMounted(async () => {
    const branches = await fetchBranchAccess(user.EmpId);
    branch.value.push({ value: "1234", label: "All Branches" });
    branch.value.push(...branches);
  });

  return { branch, filter, formdata, rows };
};
