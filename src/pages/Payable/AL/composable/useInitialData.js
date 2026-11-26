import { onMounted, reactive, ref } from "vue";
import useAuthStore from "src/stores/auth-user/auth-store";
import { useALStore } from "src/stores/Payables/al-store";
import { useLibraryStore } from "src/stores/library-store/library-store";
import moment from "moment/moment";

export const useInitialData = () => {
  const { getSessionStorage, fetchBranchAccess } = useAuthStore();
  const { getParticulars } = useALStore();
  const { getTaxPayers } = useLibraryStore();
  const user = getSessionStorage();

  const employees = ref([]);
  const dialog = reactive({ show: false });
  const item = reactive({
    accounts: [],
    acctcode: "",
    acctname: "",
    paidto: "",
    particulars: "",
    gross: 0,
    debit: 0,
    credit: 0,
  });
  const filter = reactive({
    empid: user.EmpId,
    brcode: null,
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
    rfvamount: 0,
    particular: "",
    alform: [],
    preparedby: "",
    checkedby: "",
    approvedby: "",
  });
  const select = reactive({ brcode: "", rfvnum: "" });

  const branch = ref([]);
  const taxpayers = ref([]);
  const particular = ref([]);
  const rows = ref([]);

  const optionTaxPayers = reactive({
    label: "Paid To",
    options: [],
    optionClone: taxpayers,
    optionLabel: "label",
    optionValue: "value",
    model: item,
    key: "paidto",
  });

  const optionParticulars = reactive({
    label: "Particulars",
    optionClone: [],
    optionLabel: "description",
    optionValue: "atc_code",
    model: item,
    key: "particular",
  });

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

    optionTaxPayers.options = taxpayers.value;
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
