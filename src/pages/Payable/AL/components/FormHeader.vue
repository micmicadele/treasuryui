<script setup>
import CardContainer from "src/components/CardContainer.vue";
import InputForm from "src/components/QForms/InputForm.vue";
import { toRefs } from "vue";
import { FormInputs } from "../constants/initial-data";

const props = defineProps({ formdata: Object });
const { formdata } = toRefs(props);
</script>

<template>
  <CardContainer title="Basic Information">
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
