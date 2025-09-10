<script setup>
import BaseButton from "src/components/Base/BaseButton.vue";
import CardContainer from "src/components/CardContainer.vue";
import InputForm from "src/components/QForms/InputForm.vue";
import { reactive, ref, toRefs } from "vue";
import { useCheckDVStore } from "src/stores/check-store/check-dv-store";
import { useNotify } from "src/hooks/useNotify";

const props = defineProps({ formdata: Object, select: Object });
const { formdata, select } = toRefs(props);
const emits = defineEmits(["add"]);
const { showNotify } = useNotify();

const inputs = ref([
  {
    id: "payee",
    label: "Payee",
    icon: "person",
    readonly: true
  },
  {
    id: "checkamount",
    label: "Check Amount",
    icon: "payments",
    readonly: true
  },
  {
    id: "paidamount",
    label: "Paid Amount",
    icon: "payments",
    readonly: false
  },
]);

const { checkForm, getDv } = useCheckDVStore();

const handleAdd = async () => {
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
    const response = await getDv(select.value.dvnumber, formdata.value.brcode);

    Object.assign(select.value, response);
  }

  if (
    dvchck.some(
      (dv) =>
        dv.dvnumber === select.value.dvnumber && dv.checknumber === select.value.checknumber
    )
  ) {
    return showNotify(
      "negative",
      "Check with the dv number selected are already added to the table."
    );
  }

  emits("add");
};
</script>

<template>
  <CardContainer title="Details of Disbursement Voucher">
    <div class="row">
      <InputForm
        :model="select"
        :id="formdata.various ? 'checknumber' : 'dvnumber'"
        :label="formdata.various ? 'Check Number' : 'DV Number'"
        icon="tag"
        design="col-xs-12 col-md-6 q-px-sm q-my-xs"
      />
      <InputForm
        v-for="(input, index) in inputs"
        :key="index"
        :model="select"
        :id="input.id"
        :label="input.label"
        :icon="input.icon"
        :readonly="input.readonly"
        design="col-xs-12 col-md-6 q-px-sm q-my-xs"
      />
    </div>
    <div align="right">
      <BaseButton
        design="q-px-sm q-py-xs q-mx-sm"
        :flat="false"
        icon="add"
        label="Add"
        @click="handleAdd"
      />
    </div>
  </CardContainer>
</template>
