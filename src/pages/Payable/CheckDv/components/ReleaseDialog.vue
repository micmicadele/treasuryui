<script setup>
import CardContainer from "src/components/CardContainer.vue";
import BaseButton from "src/components/Base/BaseButton.vue";
import ModalView from "src/components/QForms/ModalView.vue";
import BaseTable from "src/components/Base/BaseTable.vue";
import { release_column } from "../constants/columns";
import { useCheckDVStore } from "src/stores/check-store/check-dv-store";
import { useAction } from "../composables/useAction";
import useAuthStore from "src/stores/auth-user/auth-store";
import { reactive, ref, toRefs } from "vue";
import { useNotify } from "src/hooks/useNotify";

const props = defineProps({
  row: { type: Array, default: () => [] },
  dialog: Object,
});
const { getSessionStorage } = useAuthStore();
const { handleForRelease } = useAction();
const { multipleRelease } = useCheckDVStore();
const { showNotify, pageLoading } = useNotify();
const user = getSessionStorage();
const { row, dialog } = toRefs(props);

const formdata = reactive({
  empid: user.EmpId,
  selected: [],
});

const handleMultipleRelease = async () => {
  try {
    pageLoading(true);
    const { message, status } = await multipleRelease(formdata);
    pageLoading(false);
    if (status === 201) {
      dialog.value.show = false;
      return showNotify("positive", message);
    }
    return showNotify("negative", message);
  } catch (e) {
    pageLoading(false);
  }
};

const handlePrint = () => {
  dialog.value.show = false;
  handleForRelease();
};

const emits = defineEmits(["close"]);
const handleCloseModal = () => emits("close", "release");
</script>

<template>
  <ModalView :modal-data="dialog" :fullWidth="true" :full-height="true">
    <template #head>
      <div class="row q-gutter-md">
        <span
          class="col"
          style="color: white; font-weight: bold; align-content: center"
        >
          FOR RELEASE
        </span>
        <BaseButton
          :round="true"
          color="red"
          dense="col"
          icon="close"
          @click="handleCloseModal"
        />
      </div>
    </template>
    <template #body>
      <CardContainer title="For Release">
        <BaseTable
          v-model:selected="formdata.selected"
          row-key="dvnumber"
          :rows="row"
          :columns="release_column"
          selection="multiple"
        />
      </CardContainer>
      <div align="right">
        <q-btn-group push class="q-mx-sm">
          <BaseButton
            push
            color="white"
            design="q-px-md q-py-sm"
            icon="print"
            text-color="black"
            label="Print"
            :flat="false"
            @click="handlePrint"
          />
          <BaseButton
            push
            color="white"
            design="q-px-md q-py-sm"
            icon="send"
            text-color="black"
            label="Release"
            :flat="false"
            @click="handleMultipleRelease"
          />
        </q-btn-group>
      </div>
    </template>
  </ModalView>
</template>
