import exportFromJSON from "export-from-json";

export const exportDataToCSV = async (data, newFileName) => {
  if (!data) return;

  try {
    const fileName = newFileName || "reports-data";
    const exportType = exportFromJSON.types["csv"];
    await exportFromJSON({ data, fileName, exportType });
  } catch (e) {
    throw new Error("Parsing failed!");
  }
};
