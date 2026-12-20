export function createContainerWithTarget() {
  const container = document.createElement("div");
  const target = document.createElement("div");
  target.id = "content-container";
  container.appendChild(target);
  return { container, target };
}
