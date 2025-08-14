<script setup>
import CardContainer from "src/components/CardContainer.vue";
import { toRefs } from "vue";

const props = defineProps({ formdata: Object });
const { formdata } = toRefs(props);
</script>
