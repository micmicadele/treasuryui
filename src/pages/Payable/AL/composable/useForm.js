export const useForm = () => {
  const getTIN = (tin) => {
    const default_obj = { accounts: "", tin: "", vatable: "" };

    if (!tin.includes("|")) return default_obj;
    const tinarr = tin.split("|");
    if (tinarr.length <= 0) return default_obj;

    return {
      accounts: tinarr[0].trim(),
      tin: tinarr[1].trim(),
      vatable: tinarr[2].trim() == "VATABLE" ? 1 : 0,
    };
  };

  return { getTIN };
};
