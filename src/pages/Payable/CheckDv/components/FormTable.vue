<script setup>
import BaseTable from "src/components/Base/BaseTable.vue";
import { ref, toRefs } from "vue";
import { form_column } from "../constants/columns";
import BaseButton from "src/components/Base/BaseButton.vue";
import InputForm from "src/components/QForms/InputForm.vue";

const props = defineProps({ formdata: Object });
const { formdata } = toRefs(props);
const static_data = ref(["No", "Payee"]);
const emits = defineEmits(["delete"]);

const handleDelete = (row) => {
  emits("delete", row);
};
</script>

<template>
  <BaseTable :rows="formdata.dvchck" :columns="form_column">
    <template #body="{ cell }">
      <q-td :props="cell">
        <span v-if="static_data.some((stat) => stat == cell.col.name)">
          {{ cell.row[cell.col.field] }}
        </span>
        <span v-else-if="cell.col.name == 'delete'">
          <BaseButton
            tooltip="delete"
            color="red"
            :round="true"
            @click="handleDelete(cell.row[cell.col.field])"
          />
        </span>
        <span v-else>
          <InputForm
            dense
            :model="cell.row"
            :id="cell.col.field"
            :label="cell.col.label"
          />
        </span>
      </q-td>
    </template>
  </BaseTable>
</template>
