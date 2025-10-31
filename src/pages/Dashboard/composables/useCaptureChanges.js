export const useCaptureChanges = () => {
  // Helper to capture only changed values

  // const initialValue =
  const captureChanges = (accountNumber, brcode, changes) => {
    const changeData = {
      accountNumber,
      brcode,
      timestamp: new Date().toISOString(),
      changes, // Only the fields that changed
    };

    if (broadcastCallback) {
      broadcastCallback(changeData);
    }

    return changeData;
  };

  return { captureChanges };
};
