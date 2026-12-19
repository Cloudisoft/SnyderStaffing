export default function ecosystem() {
  const eco = document.querySelector('[data-eco3d]');
  if (eco) import('../three/eco.js').then((m) => m.default(eco));
}
