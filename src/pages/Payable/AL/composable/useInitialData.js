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

  const formdata = reactive({
    empid: user.EmpId,
    jvdate: moment().format("YYYY-MM-DD"),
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
        value: payer.TIN,
        label: payer.RegName + " | " + payer.TIN + " | " + vat,
      };
    });
  });

  return {
    branch,
    dialog,
    item,
    filter,
    formdata,
    particular,
    rows,
    select,
    taxpayers,
    optionTaxPayers,
    optionParticulars,
  };
};
