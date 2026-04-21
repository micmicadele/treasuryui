<script setup>
import BaseButton from "src/components/Base/BaseButton.vue";
import InputForm from "src/components/QForms/InputForm.vue";
import ModalView from "src/components/QForms/ModalView.vue";
import { useALStore } from "src/stores/Payables/al-store";
import { useInitialData } from "../composable/useInitialData";
import { redirect } from "../constants/route-names";
import { useNotify } from "src/hooks/useNotify";
import { ref } from "vue";

defineProps({ dialog: Object });

const { branch, select } = useInitialData();

const { add_page } = redirect();
const { pageLoading, showNotify } = useNotify();
const { checkIfValid } = useALStore();
const emits = defineEmits(["close"]);
const dump = ref(branch.value);

const handleRedirect = async () => {
  try {
    for (let key in select) {
      if (key == "brcode" && select[key] == "")
        return showNotify("negative", "Branch is required!");
      if (key == "rfvnum" && select[key] == "")
        return showNotify("negative", "RFV number is required!");
    }

    pageLoading(true);
    const response = await checkIfValid(select);
    const { message, status } = response;
    pageLoading(false);

    if (status === 401) return showNotify("negative", message);
    return add_page(select);
  } catch (e) {
    console.log(e);
    pageLoading(false);
  }
};

const filterFn = (val, update) => {
  update(() => {
    const needle = val.toLocaleLowerCase();
    branch.value = dump.value.filter(
      (v) => v["label"].toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};
</script>

<template>
  <ModalView :modal-data="dialog" :fullWidth="false" :full-height="false">
    <template #head>
      <div class="row items-center">
        <span style="color: white; font-weight: bold; align-content: center">
          Advances Liquiditaion
        </span>

        <BaseButton
          :class="'absolute-top-right q-ma-sm'"
          :round="true"
          color="red"
          dense="col"
          icon="close"
          @click="() => emits('close')"
        />
      </div>
    </template>
    <template #body>
      <div class="row">
        <q-select
          outlined
          clearable
          use-input
          hide-selected
          fill-input
          @filter="filterFn"
          class="col-xs-12 col-md-6 q-pa-xs"
          v-model="select.brcode"
          :options="branch"
          option-label="label"
          option-value="value"
          emit-value
          map-options
          label="Branch"
          :null-value="null"
        />
        <InputForm
          icon=""
          :model="select"
          id="rfvnum"
          label="RFV Number:"
          design="col-xs-12 col-md-6 q-pa-xs"
        />
      </div>
      <div align="right" class="q-mt-md">
        <BaseButton
          align="right"
          :flat="false"
          label="select"
          design="q-px-sm q-py-xs"
          icon="search"
          @click="handleRedirect"
        />
      </div>
    </template>
  </ModalView>
</template>
