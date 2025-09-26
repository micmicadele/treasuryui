<script setup>
import BaseButton from "src/components/Base/BaseButton.vue";
import { action_buttons } from "../constants/initial-data";
import { toRefs } from "vue";
import { useAction } from "../composables/useAction";

const props = defineProps({
  row: Object,
  rows: Array,
  tablerow: Array,
  select: Object,
});

const { row, rows, tablerow, select } = toRefs(props);

const emits = defineEmits(["action"]);
const { handlePrint, handleRelease } = useAction(row.value);

const handleAction = async (index) => {
  if (index === 0) return await handlePrint();
  if (index === 1) {
    await handleRelease();
    rows.value = await getDashboard(select);
    tablerow.value = rows.value.filter(
      (row) => row.CheckStatus == select.value.status
    );
    return;
  }
};
</script>

<template>
  <BaseButton
    v-for="(item, index) in action_buttons"
    color="black"
    :key="index"
    :icon="item.icon"
    :tooltip="item.label"
    @click="handleAction(index)"
  />
</template>
