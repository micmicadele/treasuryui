<script setup>
import { onMounted, ref, reactive, toRefs } from "vue";

import InputForm from "src/components/QForms/InputForm.vue";
import DialogForm from "src/components/QForms/DialogForm.vue";
import CardContainer from "src/components/CardContainer.vue";

const props = defineProps({
  bank: Object,
  action: Function,
});

const { bank, action } = toRefs(props);

const showConfirmation = () => (confirmationData.show = true);

const confirmationData = reactive({
  show: false,
  action: action,
  icon: "account_balance",
  title: "Save new bank?",
});
</script>
<template>
  <CardContainer title="Bank Information">
    <div class="row">
      <InputForm
        design="col-xs-12 col-md-6 q-px-sm"
        label="Bank Name"
        :model="bank"
        id="bankname"
        :required="true"
        icon="account_balance"
      />

      <InputForm
        design="col-xs-12 col-md-4 q-px-sm"
        label="Bank Initial"
        :model="bank"
        id="bankinitial"
        :required="true"
        icon="newspaper"
      />
      <div class="col-xs-12 col-md-2 q-px-sm q-pt-md">
        <q-btn
          align="rigth"
          color="accent"
          icon="save"
          label="save"
          @click="showConfirmation"
        />
      </div>
    </div>
  </CardContainer>

  <DialogForm :dialogData="confirmationData" />
</template>
