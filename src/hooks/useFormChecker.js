import { useNotify } from "./useNotify";

export const useFormChecker = () => {
  const { showNotify } = useNotify();

  const checkIfNumber = (val) => {
    if (!isNaN(val) && val.trim() !== "") return 1;
    return 0;
  };

  // Note: Here are array requires format [{key: 'Key of input', label: 'Label of input', type: 'Datatype of input', message: 'not require,here are custom message for error message'}]
  // This function will return 0 if has error, else 1 for continuation of form
  const checkRequiredInputs = (formdata, requires) => {
    for(const require of requires){
      if (require.type === "text" && (formdata[require.key] == "" || formdata[require.key] == null)) {
        showNotify("warning", require.message != "" ? require.message : `${require.label} is required!`);
        return 0;
      }

      if (require.type === "number") {
        if (formdata[require.key] == 0 || formdata[require.key] == null)
          showNotify("warning", require.message != "" ? require.message : `${require.label} is required!`);
        if (checkIfNumber(formdata[require.key])){
          showNotify("warning", require.message != "" ? require.message : `Check format of ${require.label} before proceeding!`);
          return 0;
        }
      }

      if(require.type === "array"){
        if(formdata[require.key].length <= 0 || formdata[require.key] == null){
          showNotify("warning", require.message != "" ? require.message : `${require.label} no record found!`);
          return 0;
        }
      }
    }

    return 1;
  };

  return { checkRequiredInputs };
};
