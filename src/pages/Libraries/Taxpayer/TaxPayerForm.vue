<script setup>
import { toRefs } from "vue";

const props = defineProps({
  data: Object,
  action: Function,
});

const { data, action } = toRefs(props);
</script>
<template>
  <CardContainer title="Taxpayer Information">
    <div class="row"></div>
  </CardContainer>
</template>
