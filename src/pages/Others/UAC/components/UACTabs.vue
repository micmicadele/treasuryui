<script setup>
import { computed } from "vue";

const props = defineProps({
  tab: {
    type: String,
    required: true,
  },
});

const emit = defineEmits(["update:tab"]);

const activeTab = computed({
  get: () => props.tab,
  set: (value) => emit("update:tab", value),
});
</script>

<template>
  <div class="q-pb-md">
    <q-tabs v-model="activeTab" dense align="justify" class="text-black">
      <q-tab icon="menu" name="Menu" label="Menu Access" />
      <q-tab icon="location_on" name="Branch" label="Branch Access" />
    </q-tabs>
  </div>
</template>
