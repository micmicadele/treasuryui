<script setup>
import CardContainer from "src/components/CardContainer.vue";
import { reactive, toRefs, ref, onMounted } from "vue";
import { usePCVStore } from "src/stores/Payables/pcv-store";
import MultiSelect from "./components/MultiSelect.vue";
import { redirect } from "./constants/route-names";

const props = defineProps({
  data: Object,
  extract: Function,
  finalize: Function,
  print: Function,
  isLoading: Boolean,
  accounting_record: String,
});
const { data, extract, finalize, print, isLoading } = toRefs(props);

const { get_params } = redirect();
const brcode = get_params().brcode;
const id = get_params().id;
const pcvStore = usePCVStore();
const pcvOptions = ref([]);

const optionAcctCode = reactive({
  label: "Selected",
  options: pcvOptions,
  optionClone: pcvOptions,
  optionLabel: "custom_value",
  optionValue: "pcvnum",
  key: "pcvnum",
  model: data,
});

onMounted(async () => {
  pcvOptions.value = await pcvStore.getPCV(brcode);
});
</script>
<template>
  <CardContainer>
    <p class="text-subtitle2 col-md">TO BE REPLENISHED</p>
    <div class="row">
      <MultiSelect :optionProps="optionAcctCode" />

      <q-btn
        class="col q-mx-sm q-my-md col"
        color="accent"
        text-color="black"
        label="Extract"
        icon="drive_folder_upload"
        :loading="isLoading"
        @click="extract()"
      />

      <q-btn
        class="col-sm-12 col-md-3 q-px-sm q-my-md"
        color="accent"
        text-color="black"
        :label="data.Posted == 1 ? `Posted` : `Post`"
        :icon="data.Posted == 1 ? `done_all` : `send`"
        @click="finalize"
        :loading="isLoading"
      />
    </div>
  </CardContainer>
</template>
