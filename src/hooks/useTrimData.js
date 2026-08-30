export const useTrimData = () => {
  const trimObjectValues = (obj) => {
    const trimmedObj = {};

    for (const [key, value] of Object.entries(obj)) {
      trimmedObj[key] = typeof value === "string" ? value.trim() : value;
    }
    return trimmedObj;
  };

  const mapAndTrimArray = (arr) => {
    if (arr.length > 0) {
      return arr.map((item, index) => {
        const trimedData = trimObjectValues(item);

        return {
          ...trimedData,
        };
      });
    }
    return [];
  };

  return {
    trimObjectValues,
    mapAndTrimArray,
  };
};
