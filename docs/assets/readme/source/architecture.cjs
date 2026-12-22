// Self-contained desktop and narrow layouts follow the same incident path.
const fs = require("node:fs");
const { join } = require("node:path");
const teal = "#65e7d1", amber = "#ffc270", white = "#f4f8fc", gray = "#bccdda";
const sections = [
  {
    label: "Camera worker", tag: "01   /   LOCAL DEVICE", icon: "M2 5H17V19H2ZM17 10L23 6V18L17 14",
    rows: [["Camera or recording", "OpenCV frame sampling"],
      ["MediaPipe pose", "Temporal fall rules"],
      ["Clip + event UUID", "SHA-256 · SQLite outbox"]],
    extra: ["Optional learned classifier", "Offline ONNX PPE research"]
  },
  {
    label: "FastAPI", tag: "02   /   SERVER", icon: "M2 3H22V10H2ZM2 14H22V21H2ZM6 6H8M6 17H8",
    rows: [["Verify delivery", "Device scope · hash · UUID"],
      ["Store incident + clip", "SQLAlchemy · private files"],
      ["Search procedures", "Lexical ranking · cited plan"]],
    extra: ["Optional multimodal review", "Upload or reanalysis only"]
  },
  {
    label: "Next.js console", tag: "03   /   HUMAN REVIEW", icon: "M12 2L21 6V12Q21 18 12 22Q3 18 3 12V6ZM8 12L11 15L17 9",
    rows: [["Open alert", "Replay the evidence"],
      ["Confirm or reject", "Rejection blocks approval"],
      ["Review cited steps", "Select actions for approval"]],
    extra: ["Manager or administrator", "Approve, then confirm run"]
  },
];
const text = (x,y,value,size,color=gray,weight=400,more="") =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}" ${more}>${value}</text>`;
const rect = (x,y,w,h,fill,stroke,attrs="") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="13" fill="${fill}" stroke="${stroke}" ${attrs}/>`;
function card(i,x,y) {
  const {label,tag,icon,rows,extra} = sections[i], accent = i===2 ? amber : teal;
  return `<g transform="translate(${x} ${y})">
    ${rect(0,0,314,398,"#112337",i===2?"#896840":"#344c60")}
    <path transform="translate(260 23) scale(1.35)" fill="none" d="${icon}" stroke="${accent}" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/>
    ${text(21,32,tag,15,accent,700,'letter-spacing="1.1"')}
    ${text(21,66,label,26,white,700)}
    <path d="M21 85H293" stroke="#3d5267"/>
    <path d="M24 112V260" stroke="#46657a" stroke-width="2"/>
${rows.map(([name,detail],r)=>`
    <circle cx="24" cy="${112+74*r}" r="5" fill="${accent}"/>
    ${text(41,119+74*r,name,20,white,700)}
    ${text(41,145+74*r,detail,18)}`).join("")}
    ${rect(14,315,286,69,i===2?"#302823":"#0b1a2a",i===2?"#bc8741":"#56788e",i===2?"":'stroke-dasharray="5 4"')}
    ${text(27,342,extra[0],18,accent,700)}
    ${text(27,367,extra[1],18)}
  </g>`;
}
const heading = (w,h) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial, Helvetica, sans-serif">
  <title>SafetyLens incident flow</title>
  <desc>Local pose analysis and a durable clip outbox feed authenticated ingestion. Operators review evidence and cited actions. Only approved actions reach the server simulation. Optional inference has no approval authority.</desc>
  ${rect(1,1,w-2,h-2,"#091624","#304456")}`;
const arrow = (d, color=teal) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="3"/>`;
const desktop = `${heading(1062,608)}
  ${sections.map((_,i)=>card(i,20+i*354,20)).join("")}
  ${arrow("M340 219H367M360 212L367 219L360 226M694 219H721M714 212L721 219L714 226")}
  ${arrow("M885 421V450M878 443L885 450L892 443",amber)}
  <g transform="translate(20 454)">
    ${rect(0,0,1022,94,"#123037","#336865")}
    ${text(20,30,"04   /   SERVER",15,teal,700,'letter-spacing="1.2"')}
    ${text(20,65,"Simulation only",24,white,700)}
    ${text(354,41,"Record approved actions",20,white,700)}
    ${text(354,69,"No external dispatch",18)}
    ${text(712,41,"Audit history",20,white,700)}
    ${text(712,69,"PDF report · incident CSV",18)}
  </g>
  ${text(24,584,"Incident metadata in SQLite or PostgreSQL     /     Evidence files in protected storage",18)}
</svg>\n`;
const lines = [
  ["OpenCV · camera or recording", "MediaPipe pose → temporal rules", "SHA-256 clip + UUID → SQLite outbox", "Optional classifier · offline PPE study"],
  ["Verify device, UUID and checksum", "SQLAlchemy · SQLite or PostgreSQL", "Lexical search → cited procedure", "Optional multimodal interpretation"],
  ["Review the clip and confirm or reject", "Check citations and select actions", "Manager or administrator approval", "Separate execution confirmation"]
];
const mobile = `${heading(364,772)}
  ${sections.map(({label},i)=>`<g transform="translate(14 ${14+i*207})">
    ${rect(0,0,336,176,"#112337",i===2?"#896840":"#344c60")}
    ${text(16,34,'0'+(i+1)+'   '+label,22,i===2?amber:teal,700)}
    ${lines[i].map((line,j)=>text(16,66+j*29,line,16,j===3?(i===2?amber:teal):white)).join("")}
    ${arrow("M168 180V203M162 197L168 203L174 197",i===2?amber:teal)}
  </g>`).join("")}
  ${rect(14,635,336,123,"#123037","#336865")}
  ${text(30,670,"04   Server simulation",22,teal,700)}
  ${text(30,703,"Record results without dispatch",16,white)}
  ${text(30,732,"Audit history · PDF report · incident CSV",16,white)}
</svg>\n`;
fs.writeFileSync(join(__dirname, "../architecture.svg"),desktop);
fs.writeFileSync(join(__dirname, "../architecture-mobile.svg"),mobile);
