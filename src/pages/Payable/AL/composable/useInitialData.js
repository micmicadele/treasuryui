import { onMounted, reactive, ref } from "vue";
import useAuthStore from "src/stores/auth-user/auth-store";
import { useALStore } from "src/stores/Payables/al-store";
import { useLibraryStore } from "src/stores/library-store/library-store";
import moment from "moment/moment";

export const useInitialData = () => {
  const { getSessionStorage, fetchBranchAccess } = useAuthStore();
  const { getParticulars } = useALStore();
  const { getTaxPayers, getEmployees } = useLibraryStore();
  const user = getSessionStorage();

  const employees = ref([]);
  const dialog = reactive({ show: false });
  const item = reactive({
    accounts: [],
    acctcode: "",
    acctname: "",
    paidto: "",
    particulars: "",
    gross: "",
    debit: "",
    credit: "",
  });
  const filter = reactive({
    empid: user.EmpId,
    brcode: "1234",
    datefrom: "",
    dateto: "",
  });

  const taxes = reactive({
    itax: "100 500-01",
    wtax1: "200 500-03",
    wtax2: "200 500-04",
  });

  const formdata = reactive({
    empid: user.EmpId,
    jvdate: moment().format("YYYY-MM-DD"),
    alform: [],
    preparedby: "",
    checkedby: "",
    approvedby: "",
  });
  const select = reactive({ rfvnum: "", brcode: "" });

  const optionTaxPayers = reactive({
    label: "Paid To",
    optionClone: [],
    optionLabel: "label",
    optionValue: "value",
    modal: item,
    key: "paidto",
  });

  const optionParticulars = reactive({
    label: "Particulars",
    optionClone: [],
    optionLabel: "description",
    optionValue: "atc_code",
    modal: item,
    key: "particular",
  });

  const branch = ref([]);
  const taxpayers = ref([]);
  const particular = ref([]);
  const rows = ref([]);

  onMounted(async () => {
    const branches = await fetchBranchAccess(user.EmpId);
    branch.value.push(...branches);
    particular.value = await getParticulars();
    const payers = await getTaxPayers();
    taxpayers.value = payers.map((payer) => {
      const vat = payer.vat == 0 ? "NON-VATABLE" : "VATABLE";
      return {
        value: payer.RegName + " | " + payer.TIN + " | " + vat,
        label: payer.RegName + " | " + payer.TIN + " | " + vat,
      };
    });
    employees.value = await getEmployees();
  });

  return {
    branch,
    dialog,
    employees,
    item,
    filter,
    formdata,
    particular,
    rows,
    taxes,
    select,
    taxpayers,
    optionTaxPayers,
    optionParticulars,
  };
};
