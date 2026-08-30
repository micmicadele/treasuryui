<script setup>
import BaseButton from "src/components/Base/BaseButton.vue";
import InputForm from "src/components/QForms/InputForm.vue";
import ModalView from "src/components/QForms/ModalView.vue";
import { onMounted, reactive, ref } from "vue";
import { useLibraryStore } from "src/stores/library-store/library-store";
import { check_printing } from "../constants/initial-data";
import { useCheckDVStore } from "src/stores/check-store/check-dv-store";
import { useNotify } from "src/hooks/useNotify";

defineProps({ dialog: Object });
const initialdata = {
  PayTo: "",
  Amount: 0,
  CheckDate: "",
  Reference: "",
};
const formdata = reactive(initialdata);
const payto = ref([]);

const emits = defineEmits(["close"]);

const { getPayTo } = useLibraryStore();
const { printCheckNew } = useCheckDVStore();
const { showNotify } = useNotify();

const handleCloseModal = () => emits("close", "checkprint");
const handleCheckPrint = async () => {
  for (let key in formdata) {
    if (key == "Amount" && formdata[key] == 0)
      return showNotify("negative", "Amount is Required!");
    if (formdata[key] == "") {
      return showNotify("negative", `${key} is Required!`);
    }
  }
  await printCheckNew(formdata);
  Object.assign(formdata, initialdata);
  emits("close", "checkprint");
};

onMounted(async () => (payto.value = await getPayTo()));
</script>

<template>
  <ModalView :modal-data="dialog" :fullWidth="false" :full-height="false">
    <template #head>
      <div class="row q-gutter-md">
        <span
          class="col"
          style="color: white; font-weight: bold; align-content: center"
        >
          Check Printing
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
        <q-input
          v-model="formdata.PayTo"
          label="Pay To"
          list="items"
          map-options
          class="col-xs-12 col-md-6 q-px-sm"
          outlined
          lazy-rules
          :rules="[
            (val) =>
              (val !== null && val !== undefined && val !== '') ||
              `Pay To is Required`,
          ]"
        >
          <template v-slot:prepend>
            <q-icon name="person" />
          </template>
        </q-input>
        <datalist id="items">
          <option v-for="item in payto" :key="item">
            {{ item.PayTo }}
          </option>
        </datalist>
        <InputForm
          v-for="form in check_printing"
          :key="form.key"
          :model="formdata"
          :id="form.key"
          :icon="form.icon"
          :label="form.label"
          :type="form.type"
          design="col-xs-12 col-md-6 q-px-sm"
          required
        />
      </div>
      <div align="right">
        <BaseButton
          push
          :flat="false"
          :dense="false"
          color="primary"
          text-color="white"
          label="Print"
          icon="print"
          @click="handleCheckPrint"
        />
      </div>
    </template>
  </ModalView>
</template>
