<script setup>
import { dialogInitialValue } from "src/constants/dialogDefaults";
import { computed, toRefs } from "vue";
import StyledCard from "../Containers/StyledCard.vue";

const props = defineProps({
  dialogData: Object,
});

const { dialogData } = toRefs(props);

const dialog = computed(() => ({
  ...dialogInitialValue,
  ...dialogData.value,
}));
</script>

<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" full-width>
    <StyledCard>
      <template #header>
        <div class="text-h6">{{ dialog.title }}</div>
        <div class="text-h6">{{ dialog.title }}</div>
      </template>
      <template #body><slot /></template>
      <template #action>
        <q-btn
          dense
          flat
          :label="dialog.closeLabel || 'Close'"
          color="red"
          v-close-popup
          @click="dialog.cancel"
        />
        <q-btn
          v-if="dialog.showConfirm"
          dense
          flat
          :label="dialog.confirmLabel || 'Yes'"
          color="primary"
          @click="dialog.action"
          v-close-popup
        />
      </template>
    </StyledCard>
  </q-dialog>
</template>
