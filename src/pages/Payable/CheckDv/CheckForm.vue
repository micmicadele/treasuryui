<script setup>
import BaseButton from "src/components/Base/BaseButton.vue";
import FormBody from "./components/FormBody.vue";
import FormHeader from "./components/FormHeader.vue";
import FormTable from "./components/FormTable.vue";
import { toRefs } from "vue";

const props = defineProps({ formdata: Object });
const { formdata } = toRefs(props);

const emits = defineEmits(["add", "delete", "save"]);

const handleAdd = (select) => {
  emits("add", select);
};

const handleDelete = (row) => {
  emits("delete", row);
};

const handleSave = async () => {
  await emits("save");
};
</script>

<template>
  <FormHeader :formdata="formdata" />
  <FormBody :formdata="formdata" @add="handleAdd" />
  <FormTable :formdata="formdata" @delete="handleDelete" />
  <div align="right">
    <BaseButton
      design="q-px-md q-py-xs q-my-sm"
      :flat="false"
      icon="save"
      label="Save"
      @click="handleSave"
    />
  </div>
</template>
