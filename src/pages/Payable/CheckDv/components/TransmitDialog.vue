<script setup>
import BaseButton from "src/components/Base/BaseButton.vue";
import BaseTable from "src/components/Base/BaseTable.vue";
import ModalView from "src/components/QForms/ModalView.vue";
import SelectFilter from "src/components/QForms/SelectFilter.vue";
import { reactive, ref, toRefs, watchEffect } from "vue";
import { signatories } from "../constants/initial-data";
import { useCheckDVStore } from "src/stores/check-store/check-dv-store";
import { useNotify } from "src/hooks/useNotify";
import { useInitialData } from "../composables/useInitilData";
import { transmit_column } from "../constants/columns";

const { user } = useInitialData();
const props = defineProps({ row: { type: Array, default: () => [] } });
const { row } = toRefs(props);
const dialog = reactive({ show: false });
const formdata = reactive({ empid: user.EmpId });
const Signatory = ref(signatories);

const optionSignatoryProps = reactive({
  label: "Signatory",
  options: Signatory.value,
  optionClone: Signatory,
  optionLabel: "Signatory",
  optionValue: "Signatory",
  key: "Signatory",
  model: formdata,
});

const optionCheckListProps = reactive({
  label: "DV Number",
  options: row.value,
  optionClone: row,
  optionLabel: "label",
  optionValue: "dvnumber",
  key: "checklist",
  model: formdata,
});

const { saveTransmit, printTransmit } = useCheckDVStore();
const { pageLoading, showNotify } = useNotify();

const emit = defineEmits(["close"]);

const handleSaveTransit = async () => {
  try {
    pageLoading(true);
    const { message, status } = await saveTransmit(formdata);
    pageLoading(false);
    if (status == 401) return showNotify("warning", message);
    await printTransmit();
    handleCloseModal();
    return showNotify("positive", message);
  } catch (e) {
    console.log(e);
    pageLoading(false);
  }
};

const handleCloseModal = () => {
  emit("close");
};

watchEffect(() => {
  if (row.value.length > 0) {
    dialog.show = true;
  } else {
    dialog.show = false;
  }
});
</script>

<template>
  <ModalView :modal-data="dialog" :fullWidth="false" :full-height="false">
    <template #head>
      <div class="row q-gutter-md">
        <span
          class="col"
          style="color: white; font-weight: bold; align-content: center"
        >
          CHECK TRANSMITTAL
        </span>
        <BaseButton
          :round="true"
          color="red"
          dense="col"
          icon="close"
          @click="handleCloseModal"
        />
      </div>
    </template>
    <template #body>
      <div class="row">
        <SelectFilter
          dense
          outlined
          fontSize="caption-1"
          icon=""
          design="col-xs-12 col-md-6 q-px-sm"
          :optionProps="optionSignatoryProps"
        />
        <SelectFilter
          dense
          outlined
          use-chips
          fontSize="caption-1"
          icon=""
          :multiple="true"
          design="col-xs-12 col-md-6 q-px-sm"
          :optionProps="optionCheckListProps"
        />
      </div>
      <BaseTable
        v-if="formdata.checklist"
        :rows="formdata.checklist"
        :columns="transmit_column"
        :hideBottom="true"
        :hasFilter="false"
      />
      <div align="right" class="q-mt-md">
        <BaseButton
          align="right"
          :flat="false"
          label="save"
          design="q-px-sm q-py-xs"
          icon="save"
          @click="handleSaveTransit"
        />
      </div>
    </template>
  </ModalView>
</template>
