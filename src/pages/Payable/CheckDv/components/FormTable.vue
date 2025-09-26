<script setup>
import BaseTable from "src/components/Base/BaseTable.vue";
import { ref, toRefs } from "vue";
import { form_column } from "../constants/columns";
import BaseButton from "src/components/Base/BaseButton.vue";

const props = defineProps({ formdata: Object });
const { formdata } = toRefs(props);
const emits = defineEmits(["delete"]);

const handleDelete = (row) => {
  emits("delete", row);
};
</script>

<template>
  <BaseTable
    :hasFilter="false"
    :hideBottom="true"
    :rows="formdata.dvchck"
    :columns="form_column"
  >
    <template #body="{ cell }">
      <q-td :props="cell">
        <span v-if="cell.col.name != 'delete'">
          {{ cell.row[cell.col.field] }}
        </span>
        <span v-else>
          <BaseButton
            tooltip="delete"
            icon="delete"
            color="red"
            :round="true"
            @click="handleDelete(cell.row)"
          />
        </span>
      </q-td>
    </template>
  </BaseTable>
</template>
