<script setup>
import BaseButton from "src/components/Base/BaseButton.vue";
import InputForm from "src/components/QForms/InputForm.vue";
import SelectFilter from "src/components/QForms/SelectFilter.vue";
import { reactive, ref, toRefs, watch } from "vue";
import { useCheckDVStore } from "src/stores/check-store/check-dv-store";
import { useNotify } from "src/hooks/useNotify";
import { useInitialData } from "../composables/useInitilData";

const props = defineProps({ formdata: Object, select: Object });
const { formdata, select } = toRefs(props);
const emits = defineEmits(["add"]);
const { showNotify } = useNotify();
const { payees } = useInitialData();

const inputs = ref([
  {
    id: "dvamount",
    label: "DV Amount",
    design: "col-xs-12 col-md",
    readonly: true,
  },
  {
    id: "checkamount",
    label: "Check Amount",
    design: "col-xs-12 col-md",
    readonly: false,
  },
  {
    id: "paidamount",
    label: "Paid Amount",
    design: "col-xs-12 col-md",
    readonly: true,
  },
]);

const optionPayeeProps = reactive({
  label: "Payee",
  options: payees.value,
  optionClone: payees,
  optionLabel: "label",
  optionValue: "value",
  key: "payee",
  model: select.value,
});

const { checkForm, getDv, getDvPayees } = useCheckDVStore();

const getTotals = () => {
  const { dvchck } = formdata.value;
  let totaldvamount = 0;
  let totalcheckamount = 0;

  if (dvchck.length > 0) {
    dvchck.forEach((check) => {
      totaldvamount += parseFloat(check.dvamount);
      totalcheckamount += parseFloat(check.checkamount);
    });

    totalcheckamount += select.value.checkamount;
  } else {
    totalcheckamount = select.value.checkamount;
    totaldvamount = select.value.dvamount;
  }

  return { dv: totaldvamount, check: totalcheckamount };
};

const handleCheckForm = async () => {
  if (formdata.value.bank) {
    if (!formdata.value.various) {
      const response = await getDv(
        formdata.value.brcode,
        select.value.dvnumber
      );

      Object.assign(select.value, response);
    } else {
      const response = await checkForm({
        checknumber: select.value.checknumber,
        bank: formdata.value.bank,
        acctnum: formdata.value.acctnum,
      });

      const { message, status } = response;
      if (status === 401) return showNotify("negative", message);
    }
  }
};

const handleCheckDvAmount = () => {
  let { dv, check } = getTotals();

  if (dv < check) {
    select.value.checkamount = dv - check;
    return showNotify(
      "info",
      "Given check amount surpass the total DV amount."
    );
  }
  return 1;
};

const handleAdd = async () => {
  if (handleCheckDvAmount() != 1) return;
  const { dvchck } = formdata.value;

  if (formdata.value.various) {
    const { message, status } = await checkForm({
      checknumber: select.value.checknumber,
      bank: formdata.value.bank,
      acctnum: formdata.value.acctnum,
    });
    if (status === 401) return showNotify("negative", message);
    select.value.dvnumber = formdata.value.dvnumber;
  } else {
    select.value.checknumber = formdata.value.checknumber;
    const response = await getDv(formdata.value.brcode, select.value.dvnumber);

    Object.assign(select.value, response);
  }

  if (
    dvchck.some(
      (dv) =>
        dv.dvnumber === select.value.dvnumber &&
        dv.checknumber === select.value.checknumber
    )
  ) {
    return showNotify(
      "negative",
      "Check with the dv number selected are already added to the table."
    );
  }

  emits("add");
};

watch(
  () => formdata.value.dvnumber,
  async (newVal) => {
    const payeelist = await getDvPayees(
      formdata.value.brcode,
      formdata.value.dvnumber
    );

    payees.value = payeelist;
    console.log(payeelist);
  }
);
</script>

<template>
  <div class="row q-gutter-md justify-center">
    <InputForm
      :model="select"
      :id="formdata.various ? 'checknumber' : 'dvnumber'"
      :label="formdata.various ? 'Check Number' : 'DV Number'"
      icon=""
      design="col-xs-12 col-md"
      @blur="handleCheckForm()"
    />
    <SelectFilter
      icon=""
      :clearable="false"
      design="col-xs-12 col-md-4"
      :optionProps="optionPayeeProps"
      :readonly="!formdata.various || payees.length == 0"
    />
    <InputForm
      v-for="(input, index) in inputs"
      :key="index"
      :model="select"
      :id="input.id"
      :label="input.label"
      icon=""
      :readonly="input.readonly"
      design="col-xs-12 col-md"
    />

    <BaseButton
      design="col-xs-12 col-md-1 q-my-md"
      :flat="false"
      icon="add"
      label="Add"
      @click="handleAdd"
    />
  </div>
  <div align="right"></div>
</template>
