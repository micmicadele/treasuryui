<script setup>
defineProps({
  icon: { type: String, default: "" },
  color: { type: String, default: "primary" },
  size: { type: String, default: "md" },
  dense: { type: Boolean, default: true },
  round: { type: Boolean, default: false },
  flat: { type: Boolean, default: true },
  align: { type: String, default: "center" },
  onClick: { type: Function, default: () => {} },
  design: { type: String, default: "" },
  tooltip: { type: String, default: "" },
});
</script>

<template>
  <q-btn
    v-if="icon != ''"
    :class="design"
    :icon="icon"
    :color="color"
    :size="size"
    :dense="dense"
    :round="round"
    :flat="flat"
    :align="align"
    @click="() => onClick()"
  >
    <q-tooltip
      v-if="tooltip !== ''"
      content-class="bg-grey-9 text-white"
      :offset="[5, 5]"
    >
      {{ tooltip }}
    </q-tooltip>
  </q-btn>
  <q-btn
    v-else
    :class="design"
    :color="color"
    :size="size"
    :dense="dense"
    :round="round"
    :flat="flat"
    :align="align"
    @click="() => onClick()"
  />
</template>
