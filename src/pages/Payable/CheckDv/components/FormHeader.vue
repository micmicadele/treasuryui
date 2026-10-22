<script setup>
import CardContainer from "src/components/CardContainer.vue";
import InputForm from "src/components/QForms/InputForm.vue";
import SelectFilter from "src/components/QForms/SelectFilter.vue";
import useAuthStore from "src/stores/auth-user/auth-store";
import { useCheckDVStore } from "src/stores/check-store/check-dv-store";
import { useNotify } from "src/hooks/useNotify";
import { onMounted, reactive, ref, toRefs, watchEffect } from "vue";

const props = defineProps({ formdata: Object, select: Object });
const { formdata, select } = toRefs(props);
const banks = ref([]);
const branches = ref([]);
const { getBank, checkForm, getDv } = useCheckDVStore();
const { fetchBranchAccess } = useAuthStore();
const { showNotify } = useNotify();

const optionBranchesProps = reactive({
  label: "Branch",
  options: branches.value,
  optionClone: branches,
  optionLabel: "label",
  optionValue: "value",
  key: "brcode",
  model: formdata.value,
});

const optionBankProps = reactive({
  label: "Bank",
  options: banks.value,
  optionClone: banks,
  optionLabel: "bank",
  optionValue: "bank",
  key: "bank",
  model: formdata.value,
});

const optionProps = ref([optionBranchesProps, optionBankProps]);

const handleOptions = async (index) => {
  if (index === 0) await handleChangeBranch();
  if (index === 1) await handleChangeBank();
};

const handleChangeBranch = async () => {
  formdata.value.acctnum = "";
  formdata.value.checknumber = "";
  formdata.value.bank = "";

  banks.value = await getBank(formdata.value.brcode);
};

const handleChangeBank = async () => {
  if (!formdata.value.bank) {
    formdata.value.acctnum = "";
    formdata.value.checknumber = "";
    formdata.value.dvnumber = "";

    return;
  }

  const find = banks.value.find((obj) => obj.bank == formdata.value.bank);

  const newcheck = parseInt(find?.lastchk) + 1;

  if (newcheck >= parseInt(find.chkfrom) && newcheck <= parseInt(find.chkto)) {
    select.value.checknumber = newcheck;
    formdata.value.checknumber = newcheck;
    formdata.value.acctnum = find?.acctnum;
    return await handleChangeCheck();
  }

  return showNotify("info", "Please enter a new check series!");
};

const handleChangeCheck = async () => {
  const response = await checkForm({
    checknumber: formdata.value.checknumber,
    bank: formdata.value.bank,
    acctnum: formdata.value.acctnum,
  });

  const { message, status } = response;
  if (status === 401) return showNotify("negative", message);
};

const handleCheckForm = async () => {
  if (formdata.value.bank) {
    if (formdata.value.various) {
      const response = await getDv(
        formdata.value.brcode,
        formdata.value.dvnumber
      );

      return Object.assign(select.value, response);
    }
    await handleChangeCheck();
  }
};

onMounted(async () => {
  branches.value = await fetchBranchAccess();
});
</script>

<template>
  <CardContainer>
    <div class="row items-center q-gutter-md q-pa-sm">
      <!-- Title -->
      <p class="text-subtitle1 text-bold q-mb-none">Check Preparation Form</p>

      <!-- Toggle -->
      <q-checkbox
        label="Various"
        v-model="formdata.various"
        :disable="formdata.dvchck.length > 0"
      />
    </div>
    <div class="row">
      <SelectFilter
        v-for="(option, index) in optionProps"
        :key="index"
        icon=""
        design="col-xs-12 col-md-3 q-px-sm"
        :option-props="option"
        :action="() => handleOptions(index)"
        :readonly="formdata.dvchck.length > 0"
      />
      <InputForm
        design="col-xs-12 col-md-3 q-px-sm"
        icon=""
        :label="formdata.various ? 'DV Number' : 'Check Number'"
        :id="formdata.various ? 'dvnumber' : 'checknumber'"
        :model="formdata"
        @blur="handleCheckForm"
        @enter="handleCheckForm"
        :readonly="formdata.dvchck.length > 0"
      />
      <InputForm
        design="col-xs-12 col-md-3 q-px-sm"
        icon=""
        type="date"
        label="Check Date"
        id="checkdate"
        :model="formdata"
        :readonly="formdata.dvchck.length > 0"
      />
    </div>
  </CardContainer>
</template>
