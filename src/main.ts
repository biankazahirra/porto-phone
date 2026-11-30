import "./styles/global.css";

const root = document.querySelector<HTMLDivElement>("#root");
if (!root) throw new Error("Missing #root element");

root.innerHTML = `
  <main class="boot">
    <h1>Portfolio</h1>
    <p>Phase 0 skeleton.</p>
  </main>
`;
