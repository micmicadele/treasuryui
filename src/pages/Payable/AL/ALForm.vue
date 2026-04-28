<script setup>
import { toRefs } from "vue";
import CardContainer from "src/components/CardContainer.vue";
import FormHeader from "./components/FormHeader.vue";
import FormBody from "./components/FormBody.vue";
import FormSignatory from "./components/FormSignatory.vue";
import BaseButton from "src/components/Base/BaseButton.vue";
const props = defineProps({ formdata: Object, taxes: Object });
const { formdata, taxes } = toRefs(props);

const emits = defineEmits(["save"]);
const handleSave = async () => {
  emits("save");
};
</script>

<template>
  <FormHeader :formdata="formdata" />
  <FormBody :formdata="formdata" :taxes="taxes" />
  <CardContainer title="Signatory Details">
    <FormSignatory :formdata="formdata" />

    <div align="right">
      <BaseButton
        :flat="false"
        design="col-xs-12 col-md-12 q-px-md q-py-sm"
        icon="save"
        label="save"
        tooltip="Save Advances Liquidation"
        @click="handleSave"
      />
    </div>
  </CardContainer>
</template>
