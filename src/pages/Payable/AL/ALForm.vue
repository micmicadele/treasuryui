<script setup>
import { toRefs } from "vue";
import FormHeader from "./components/FormHeader.vue";
import FormBody from "./components/FormBody.vue";
const props = defineProps({ formdata: Object });
const { formdata } = toRefs(props);
</script>

<template>
  <FormHeader :formdata="formdata" />
  <FormBody :formdata="formdata" />
</template>
