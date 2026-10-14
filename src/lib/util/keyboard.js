// Keydown handler for role="button" elements: runs the action on Enter or Space only,
// like a native button, so Tab and other keys don't trigger it and Space doesn't scroll
export const onActivate = (action) => (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    action(e);
  }
};
