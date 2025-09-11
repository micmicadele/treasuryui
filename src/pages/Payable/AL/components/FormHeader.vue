<script setup>
import CardContainer from "src/components/CardContainer.vue";
import InputForm from "src/components/QForms/InputForm.vue";
import { toRefs, watchEffect } from "vue";
import { useInitialData } from "../composable/useInitialData";
import { FormInputs } from "../constants/initial-data";

const props = defineProps({ formdata: Object });
const { formdata } = toRefs(props);
const { branch } = useInitialData();

watchEffect(() => {
  if (branch.value.length > 0 && formdata.value.brcode) {
    const find = branch.value.find((br) => br.value == formdata.value.brcode);
    formdata.value.branch = find.label;
  }
});
</script>

<template>
  <CardContainer>
    <div class="row">
      <InputForm
        v-for="input in FormInputs"
        :key="input.id"
        icon=""
        :model="formdata"
        :id="input.id"
        :label="input.label"
        :type="input.type"
        :design="input.design"
        :readonly="input.readonly"
      />
    </div>
  </CardContainer>
</template>
