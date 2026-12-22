// Compose annotated cuts of one capture. The captions and chapter marks sit outside the UI.
const { createRequire } = require("node:module");
const { resolve, join } = require("node:path");
const fs = require("node:fs");
const { execFileSync } = require("node:child_process");
const sharp = createRequire(resolve("frontend/package.json"))("sharp");
const dir = resolve(process.argv[2]);
const file = name => join(dir, name);
const receipt = JSON.parse(fs.readFileSync(file("receipt.json")));
const frames = JSON.parse(fs.readFileSync(file("observations.json")));
const hit = frames.find(x => x.event?.event_id === receipt.event);
if (!hit || receipt.selected !== 1 || receipt.proposed !== 6) throw Error("Review the recording before editing");
const mark = fs.readFileSync(join(__dirname, "../mark.svg"));
const ink = "#f8fafc", muted = "#b4c8da", teal = "#63e8d1", amber = "#ffbf63";
const chapters = ["Observe", "Detect", "Review", "Investigate", "Authorize", "Audit"];
const cuts = [];
const python = "backend/.venv/bin/python";
const ff = execFileSync(python, ["-c", "import imageio_ffmpeg as f; print(f.get_ffmpeg_exe())"]).toString().trim();
function text(x,y,size,value,color=ink,bold=false,attrs="") {
  return `<text x="${x}" y="${y}" font-family="Arial, sans-serif" font-size="${size}" font-weight="${bold?700:400}" fill="${color}" ${attrs}>${value}</text>`;
}
async function cut(step, title, body, image, duration, width=754) {
  let src = sharp(file(image + ".png"));
  if (image === "audit") src = src.extract({ left:0, top:0, width:960, height:282 });
  const {data, info} = await src.resize({width, height:476, fit:"inside"}).png().toBuffer({resolveWithObject:true});
  const accent = step === 4 ? amber : teal;
  const x = Math.round(864 - info.width / 2), y = Math.round(311 - info.height / 2);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="640">
    <rect width="1280" height="640" fill="#0a1624"/>
    ${text(105,58,29,"SafetyLens",ink,true)}
    ${text(1238,55,21,"Synthetic input   /   Simulated response",muted,false,'text-anchor="end"')}
    ${text(46,192,22,"0"+(step+1)+"   /   "+chapters[step].toUpperCase(),accent,true,'letter-spacing="2"')}
    ${title.map((s,i)=>text(44,268+58*i,54,s,ink,true,'letter-spacing="-1.5"')).join("")}
    ${body.map((s,i)=>text(46,397+34*i,26,s,muted)).join("")}
    <rect x="${x-2}" y="${y-2}" width="${info.width+4}" height="${info.height+4}" rx="5" fill="#365166"/>
    ${chapters.map((name,i)=>`<rect x="${46+i*200}" y="571" width="186" height="5" rx="2" fill="${i===step?accent:i<step?"#2c827e":"#2a4056"}"/>` +
      text(46+i*200,611,22,name,i===step?accent:muted,i===step)).join("")}
  </svg>`;
  const name = "cut-" + cuts.length + ".png";
  await sharp(Buffer.from(svg)).composite([
    { input: await sharp(mark).resize(46).png().toBuffer(), left:44, top:24 },
    { input:data, left:x, top:y }
  ]).png().toFile(file(name));
  const mobile = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="700">
    <rect width="800" height="700" fill="#0a1624"/>
    ${text(26,49,27,"0"+(step+1)+"   /   "+chapters[step].toUpperCase(),accent,true)}
    ${text(774,49,23,"Synthetic input   /   Simulation",muted,false,'text-anchor="end"')}
    ${text(23,120,49,title.join(" "),ink,true,'letter-spacing="-1"')}
    <rect x="${x-466}" y="${y+81}" width="${info.width+4}" height="${info.height+4}" rx="5" fill="#365166"/>
    ${chapters.map((_,i)=>`<rect x="${25+i*126}" y="663" width="117" height="7" rx="2" fill="${i===step?accent:i<step?"#2c827e":"#2a4056"}"/>`).join("")}
  </svg>`;
  await sharp(Buffer.from(mobile)).composite([{input:data,left:x-464,top:y+83}])
    .png().toFile(file("mobile-"+name));
  cuts.push({name,duration});
}
async function compose() {
  execFileSync(python, ["-c", `import pymupdf as pdf,sys
doc=pdf.open(sys.argv[1])
assert sys.argv[2] in doc[0].get_text()
doc[0].get_pixmap(matrix=pdf.Matrix(2,2),clip=pdf.Rect(70,70,542,236)).save(sys.argv[3])`,
    file("incident.pdf"),receipt.incident,file("report.png")]);
  const motion = frames.filter(s => s.index < hit.index && (s.index === 0 || s.index >= 15));
  for (const [i,s] of motion.entries()) {
    await cut(0, ["Track the", "pose."], ["MediaPipe follows the", "body frame by frame."],
      "pose-" + s.index, i === 0 ? 1500 : 120);
  }
  await cut(1, ["Flag a", "possible fall."], ["A rapid drop is followed", "by a sustained low pose."], "pose-" + hit.index, 2100);
  await cut(1, ["Preserve", "the clip."], ["The worker delivers the", "video and its checksum.", "An operator gets the alert."], "alert", 2000, 670);
  await cut(2, ["Replay the", "evidence."], ["The recording includes", "the moments before", "and after the alert."], "standing", 900);
  await cut(2, ["Replay the", "evidence."], ["The recording includes", "the moments before", "and after the alert."], "down", 1250);
  await cut(2, ["Confirm or", "reject."], ["The operator can also", "ask for more information."], "confirm", 2300);
  await cut(3, ["Check the", "procedure."], ["The console shows the", "matched passage from", "the stored procedure."], "procedures", 2350);
  await cut(3, ["Trace the", "action."], ["Open its citation to see", "what supports this step."], "citation", 2250);
  await cut(4, ["Approve", "one action."], ["A test administrator", "selects one of six steps."], "approve", 2150);
  await cut(4, ["Run the", "simulation."], ["Execution needs a", "separate confirmation."], "execute", 2000);
  await cut(5, ["Check the", "outcome."], ["One result is recorded.", "No dispatch takes place."], "results", 1900);
  await cut(5, ["Inspect the", "timeline."], ["Review, approval and", "execution leave separate", "audit entries."], "audit", 2050);
  await cut(5, ["Open the", "report."], ["The PDF ties the result", "to the same incident.", receipt.incident], "report", 2550);
  const input = cuts.map(c => "file '"+c.name+"'\nduration "+c.duration/1000+"\n").join("")+"file '"+cuts.at(-1).name+"'\n";
  fs.writeFileSync(file("timeline.txt"),input);
  const common = ["-loglevel","error","-y","-f","concat","-i","timeline.txt"];
  const lastFrame = Math.round(cuts.reduce((n,c) => n+c.duration,0) / 40);
  execFileSync(ff, [...common,"-vf","fps=25","-frames:v",String(lastFrame+1),"-pix_fmt","yuv420p","-c:v","libx264","-crf","15","-movflags","+faststart","walkthrough.mp4"], {cwd:dir});
  execFileSync(ff, [...common,"-filter_complex","scale=1120:560:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=none",
    "-fps_mode","vfr","-loop","0","-final_delay","4","walkthrough.gif"], {cwd:dir});
  fs.writeFileSync(file("mobile.txt"),input.replaceAll("file 'cut-", "file 'mobile-cut-"));
  execFileSync(ff, ["-loglevel","error","-y","-f","concat","-i","mobile.txt","-filter_complex",
    "split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=none","-fps_mode","vfr","-loop","0",
    "-final_delay","4","walkthrough-mobile.gif"], {cwd:dir});
  await sharp(file("review.png")).resize(1632).png().toFile(file("operator.png"));
  console.log(cuts.length, "cuts,", cuts.reduce((n,c) => n+c.duration,0)/1000,"seconds");
}
compose();
