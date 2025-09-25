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
    requires.forEach((obj) => {
      if (obj.type === "text" && (formdata[obj.key] == "" || formdata[obj.key] == null)) {
        showNotify("warning", obj.message != "" ? obj.message : `${obj.label} is required!`);
        return 0;
      }

      if (obj.type === "number") {
        if (formdata[obj.key] == 0 || formdata[obj.key] == null)
          showNotify("warning", obj.message != "" ? obj.message : `${obj.label} is required!`);
        if (checkIfNumber(formdata[obj.key]))
          showNotify("warning", obj.message != "" ? obj.message : `Check format of ${obj.label} before proceeding!`); 
          return 0;
      }

      if(obj.type === "array"){
        if(formdata[obj.key].length <= 0 || formdata[obj.key] == null){
          showNotify("warning", obj.message != "" ? obj.message : `${obj.label} no record found!`);
        return 0;
        }
      }
    });

    return 1;
  };

  return { checkRequiredInputs };
};
