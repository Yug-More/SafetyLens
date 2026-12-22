// Original articulated synthetic input. Only pixels enter the camera worker.
const { createRequire } = require("node:module");
const { resolve, join } = require("node:path");
const sharp = createRequire(resolve("frontend/package.json"))("sharp");

function scene(t) {
  const f = Math.max(0, Math.min(1, (t - 1.25) / 0.92));
  const a = f*f, bend = Math.sin(f*Math.PI);
  const x = 266 + 135*f, y = 234 + 123*a + 12*bend;
  const leg = (side) => `
    <g transform="translate(${side*19} 0) rotate(${(8*side*-1)+76*a+22*bend})">
      <path fill="#233952" d="M-20 -11H18L15 94H-16Z"/>
      <g transform="translate(0 86) rotate(${-26*bend+side*6})">
        <path fill="#192e44" d="M-16 -6L16 -6L12 82H-11Z"/>
        <path fill="#101d31" d="M-12 78H12L${side*31} 89V97H${-side*13}Z"/>
      </g>
    </g>`;
  const arm = (side) => `
    <g transform="translate(${side*38} -108) rotate(${-side*(16+25*bend-12*a)})">
      <path stroke="#20384e" stroke-width="25" stroke-linecap="round" d="M0 3V64"/>
      <g transform="translate(0 64) rotate(${side*(9-25*bend+45*a)})">
        <ellipse fill="#945c42" cy="69" rx="9" ry="15"/>
        <path fill="#233e58" d="M-12 -3H12L9 59H-9Z"/>
      </g>
    </g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="768" height="480">
  <path fill="#dde8ef" d="M0 0H768V480H0Z"/>
  <path fill="#b5c9d5" d="M0 256H768V480H0Z"/>
  <path fill="none" stroke="#9eb6c5" stroke-width="2" d="M0 302H768M0 381H768M125 256L-122 480M276 256L180 480M492 256L588 480M643 256L890 480"/>
  <path fill="#859fae" d="M0 242H768V257H0Z"/>
  <path fill="#aec3cf" d="M0 46H124V242H0ZM644 46H768V242H644Z"/>
  <path fill="none" stroke="#94adbe" stroke-width="4" d="M0 88H124M0 128H124M0 168H124M0 208H124M644 88H768M644 128H768M644 168H768M644 208H768"/>
  <path stroke="#68869b" stroke-width="12" d="M128 40V258M640 40V258"/>
  <path stroke="#fefefe" opacity=".75" stroke-width="5" fill="none" d="M0 434H768M0 444H768"/>
  <ellipse cx="${x}" cy="${416-12*a}" rx="${92+98*a}" ry="13" fill="#567287" opacity=".4"/>
  <g transform="translate(${x} ${y})">${leg(-1)}${leg(1)}
    <g transform="rotate(${89*a+9*bend})">
      <path fill="#21364e" d="M-39 -37H39V11Q0 24 -39 11Z"/>
      ${arm(-1)}${arm(1)}
      <path fill="#945c42" d="M-12 -145H12V-99H-12Z"/>
      <ellipse fill="#b67852" cy="-157" rx="23" ry="28"/>
      <path fill="#14273c" d="M-23 -148Q-33 -191 0 -188Q28 -189 23 -154L17 -171L-16 -168Z"/>
      <path fill="#ffad24" d="M-25 -174Q-25 -195 0 -196Q25 -195 25 -174L32 -169H-32Z"/>
      <path fill="#f79521" d="M-48 -111L-17 -123L0 -106L17 -123L48 -111L37 -59L40 -9H-40L-37 -59Z"/>
      <path stroke="#fff1a7" stroke-width="10" d="M-27 -117L-20 -58M27 -117L20 -58M-38 -55H38M-38 -32H38"/>
      <path stroke="#8f4f12" stroke-width="3" d="M0 -106V-10"/>
    </g>
  </g></svg>`;
}

(async () => {
  for (let i = 0; i < 60; i++) {
    await sharp(Buffer.from(scene(i/12))).png().toFile(join(process.argv[2], i + ".png"));
  }
})();
