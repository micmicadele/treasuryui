<script setup>
import BaseButton from "src/components/Base/BaseButton.vue";
import { action_buttons } from "../constants/initial-data";
import { toRefs } from "vue";
import { useAction } from "../composables/useAction";

const props = defineProps({
  row: Object,
});

const { row } = toRefs(props);

const emits = defineEmits(["action"]);
const { handlePrint, handleRelease, handleForRelease } = useAction();

const handleAction = async (index) => {
  if (index === 0) return await handlePrint(row.value);
  if (index === 1) return await handleRelease(row.value);
  if (index === 2) return await handleForRelease(row.value);
};
</script>

<template>
  <div class="row">
    <BaseButton
      v-for="(item, index) in action_buttons"
      color="black"
      :key="index"
      :icon="item.icon"
      :tooltip="item.label"
      @click="handleAction(index)"
    />
  </div>
</template>
