import
{
  calculateBeltDrive, calculateGearPair
}
from "./mechanics.js";
import { calculateSupportedShaft } from "./mechanics.js";

const $=id=>document.getElementById(id),state=
{
  tab:"gears",time:0,phase:0,last:performance.now()
}
,val=id=>Number($(id).value),format=(n,d=2)=>Number.isFinite(n)?n.toFixed(d):"—";

function model() {
  if (state.tab === "supports") {
    return {
      type: "supports",
      ...calculateSupportedShaft({
        span: val("shaft-span"),
        loadPosition: val("load-position"),
        load: val("shaft-load"),
        diameter: val("shaft-diameter"),
        elasticModulus: val("elastic-modulus"),
        yieldStrength: val("yield-strength"),
      }),
    };
  }

  const common = {
    rpm: val("rpm"),
    torque: val("torque"),
    eff: val("eff") / 100,
    duration: val("duration"),
    scale: val("scale"),
  };

  if (state.tab === "gears") {
    return {
      type: "gears",
      ...common,
      ...calculateGearPair({
        module: val("module"),
        pinionTeeth: val("z1"),
        gearTeeth: val("z2"),
        pressureAngle: val("alpha"),
        inputSpeed: common.rpm,
        inputTorque: common.torque,
        efficiency: common.eff,
      }),
    };
  }

  return {
    type: "belt",
    ...common,
    ...calculateBeltDrive({
      driverDiameter: val("d1"),
      drivenDiameter: val("d2"),
      centerDistance: val("belt-center"),
      inputSpeed: common.rpm,
      inputTorque: common.torque,
      efficiency: common.eff,
    }),
  };
}

function validate(simulation) {
  if (simulation.type === "supports") return;

  const limits =
    simulation.type === "gears"
      ? [["module", 0.25, 20], ["z1", 8, 120], ["z2", 8, 160]]
      : [["d1", 20, 1000], ["d2", 20, 1000], ["belt-center", 50, 3000]];

  for (const [id, minimum, maximum] of limits) {
    const value = val(id);
    if (!Number.isFinite(value) || value < minimum || value > maximum) {
      throw new Error(id + " must be between " + minimum + " and " + maximum + ".");
    }
  }

  if (
    !Number.isFinite(simulation.rpm) ||
    simulation.rpm < 0 ||
    simulation.rpm > 20000 ||
    !Number.isFinite(simulation.torque) ||
    simulation.torque < 0 ||
    simulation.eff <= 0 ||
    simulation.eff > 1 ||
    simulation.duration <= 0 ||
    simulation.scale <= 0
  ) {
    throw new Error("Check the allowed ranges for the drive inputs.");
  }
}

function output(simulation) {
  simulation.out = simulation.outputSpeed;
  simulation.outTorque = simulation.outputTorque;
  simulation.pin = simulation.inputPower;
  simulation.pout = simulation.outputPower;
}

function gearPath(c,r,z)
{
  c.beginPath();
  for(let i=0;
  i<z*4;
  i++)
  {
    const a=i*Math.PI*2/(z*4),q=i%4,rr=r*(q===0||q===3?1:.9),x=Math.cos(a)*rr,y=Math.sin(a)*rr;
    i?c.lineTo(x,y):c.moveTo(x,y)
  }
c.closePath()
}

function canvasStart(id)
{
  const cv=$(id),r=cv.getBoundingClientRect();
  if(!r.width||!r.height)return null;
  const p=devicePixelRatio||1;
  cv.width=r.width*p;
  cv.height=r.height*p;
  const c=cv.getContext("2d");
  c.setTransform(p,0,0,p,0,0);
  c.clearRect(0,0,r.width,r.height);
  return {
    c,w:r.width,h:r.height
  }

}

function drawGears(d)
{
  const o=canvasStart("gears");
  if(!o)return;
  const
  {
    c,w,h
  }
=o,k=Math.min(w*.58/(d.r1+d.r2+2*d.m),h*.68/(2*Math.max(d.r1,d.r2)+2*d.m)),cx=w/2-(d.r2-d.r1)*k*.24,cy=h/2;
[[d.r1,d.z1,state.phase,"#65e6bd",cx-d.r1*k],[d.r2,d.z2,-state.phase*d.z1/d.z2,"#67b9ff",cx+d.r2*k]].forEach(([r,z,a,color,x])=>
{
  c.save();
  c.translate(x,cy);
  c.rotate(a);
  gearPath(c,r*k,z);
  c.fillStyle=color+"22";
  c.fill();
  c.strokeStyle=color;
  c.lineWidth=1.5;
  c.stroke();
  c.beginPath();
  c.arc(0,0,Math.max(3,r*k*.1),0,Math.PI*2);
  c.fillStyle="#101820";
  c.fill();
  c.stroke();
  c.beginPath();
  c.moveTo(0,0);
  c.lineTo(r*k*.75,0);
  c.stroke();
  c.restore();
  c.fillStyle="#aebbc2";
  c.textAlign="center";
  c.font="10px monospace";
  c.fillText("z = "+z,x,cy+Math.min(r*k+17,h/2-5))
}
)
}

function drawBelt(d)
{
  const o=canvasStart("gears");
  if(!o)return;
  const
  {
    c,w,h
  }
=o,k=Math.min(w*.62/(d.center+(d.d1+d.d2)/2),h*.72/Math.max(d.d1,d.d2)),r1=d.d1*k/2,r2=d.d2*k/2,dist=d.center*k,x1=w/2-dist/2,x2=w/2+dist/2,y=h/2,dx=(r2-r1)/dist,dy=Math.sqrt(Math.max(0,1-dx*dx)),a1=Math.atan2(-dy,dx),a2=Math.atan2(dy,dx);
c.strokeStyle="#65e6bd";
c.lineWidth=5;
c.beginPath();
c.moveTo(x1+r1*dx,y-r1*dy);
c.lineTo(x2+r2*dx,y-r2*dy);
c.stroke();
c.strokeStyle="#67b9ff";
c.beginPath();
c.moveTo(x1+r1*dx,y+r1*dy);
c.lineTo(x2+r2*dx,y+r2*dy);
c.stroke();
[[x1,r1,d.d1,"#65e6bd",state.phase],[x2,r2,d.d2,"#67b9ff",state.phase*d.d1/d.d2]].forEach(([x,r,diam,color,angle])=>
{
  c.beginPath();
  c.arc(x,y,r,0,Math.PI*2);
  c.strokeStyle=color;
  c.lineWidth=2;
  c.stroke();
  c.save();
  c.translate(x,y);
  c.rotate(angle);
  c.beginPath();
  c.moveTo(0,0);
  c.lineTo(r*.72,0);
  c.strokeStyle=color;
  c.lineWidth=2;
  c.stroke();
  c.restore();
  c.fillStyle="#aebbc2";
  c.font="10px monospace";
  c.textAlign="center";
  c.fillText("Ø "+diam+" mm",x,y+r+17)
}
);
c.fillStyle="#84939a";
c.font="9px monospace";
c.textAlign="center";
c.fillText("C = "+format(d.center)+" mm",w/2,14)
}

function drawSupportedShaft(simulation) {
  const canvas = canvasStart("gears");
  if (!canvas) return;

  const { c, w, h } = canvas;
  const left = 42;
  const right = w - 42;
  const beamY = h * 0.52;
  const loadX = left + ((right - left) * simulation.loadPosition) / simulation.span;
  const spin = state.phase;
  const flex = Math.min(24, Math.max(4, simulation.deflection * 20)) * (0.88 + 0.12 * Math.sin(spin * 2));
  const shaftY = (x) => beamY + flex * Math.max(0, 1 - Math.abs((x - loadX) / Math.max(loadX - left, right - loadX)) ** 2);

  c.strokeStyle = "#dbe5e8";
  c.lineWidth = 10;
  c.beginPath();
  c.moveTo(left, shaftY(left));
  for (let step = 1; step <= 40; step += 1) {
    const x = left + ((right - left) * step) / 40;
    c.lineTo(x, shaftY(x));
  }
  c.stroke();

  const rotorY = shaftY(loadX);
  c.save();
  c.translate(loadX, rotorY);
  c.rotate(spin);
  c.strokeStyle = "#65e6bd";
  c.lineWidth = 2;
  for (let spoke = 0; spoke < 4; spoke += 1) {
    c.rotate(Math.PI / 2);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(0, -12);
    c.stroke();
  }
  c.beginPath();
  c.arc(0, 0, 3, 0, Math.PI * 2);
  c.fillStyle = "#65e6bd";
  c.fill();
  c.restore();

  c.fillStyle = "#67b9ff";
  for (const supportX of [left, right]) {
    c.beginPath();
    c.moveTo(supportX - 16, beamY + 28);
    c.lineTo(supportX + 16, beamY + 28);
    c.lineTo(supportX, beamY + 5);
    c.closePath();
    c.fill();
  }

  c.strokeStyle = "#f0a86e";
  c.fillStyle = "#f0a86e";
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(loadX, shaftY(loadX) - 62);
  c.lineTo(loadX, shaftY(loadX) - 10);
  c.stroke();
  c.beginPath();
  c.moveTo(loadX - 7, shaftY(loadX) - 20);
  c.lineTo(loadX, shaftY(loadX) - 9);
  c.lineTo(loadX + 7, shaftY(loadX) - 20);
  c.stroke();

  c.fillStyle = "#f0a86e";
  c.font = "11px monospace";
  c.textAlign = "center";
  c.fillText("F = " + simulation.load + " N", loadX, shaftY(loadX) - 70);

  c.fillStyle = "#65e6bd";
  c.font = "10px monospace";
  c.fillText("Rₐ = " + format(simulation.reactionLeft, 0) + " N", left + 22, beamY + 52);
  c.fillText("Rᵦ = " + format(simulation.reactionRight, 0) + " N", right - 22, beamY + 52);

  c.strokeStyle = "#65e6bd";
  c.lineWidth = 2;
  for (const [x, direction] of [[left, -1], [right, -1]]) {
    const startY = beamY + 64;
    const endY = beamY + 34;
    c.beginPath();
    c.moveTo(x, startY);
    c.lineTo(x, endY);
    c.stroke();
    c.beginPath();
    c.moveTo(x - 6, endY + 8);
    c.lineTo(x, endY);
    c.lineTo(x + 6, endY + 8);
    c.stroke();
  }

  c.fillStyle = "#84939a";
  c.font = "9px monospace";
  c.fillText("L = " + format(simulation.span, 0) + " mm", w / 2, 16);
}

function drawPlot(simulation) {
  const canvas = canvasStart("plot");
  if (!canvas) return;

  const { c, w, h } = canvas;
  const padding = { left: 42, right: 10, top: 12, bottom: 12 };
  const plotHeight = h - padding.top - padding.bottom;
  const plotWidth = w - padding.left - padding.right;

  if (simulation.type === "supports") {
    const maximumMoment = simulation.maximumMoment / 1000;
    c.strokeStyle = "#293842";
    c.beginPath();
    c.moveTo(padding.left, padding.top);
    c.lineTo(padding.left, h - padding.bottom);
    c.lineTo(w - padding.right, h - padding.bottom);
    c.stroke();

    c.fillStyle = "#788892";
    c.font = "8px monospace";
    c.textAlign = "left";
    c.fillText("0", 5, h - padding.bottom);
    c.fillText(format(maximumMoment) + " N·m", 4, padding.top + 4);

    const loadX = padding.left + (plotWidth * simulation.loadPosition) / simulation.span;
    const peakY = padding.top + 8;
    const baseY = h - padding.bottom;
    c.strokeStyle = "#65e6bd";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(padding.left, baseY);
    c.lineTo(loadX, peakY);
    c.lineTo(w - padding.right, baseY);
    c.stroke();
    return;
  }

  const maximum = Math.max(simulation.rpm, simulation.out, 1) * 1.2;
  c.font = "8px monospace";

  for (let tick = 0; tick <= 4; tick += 1) {
    const y = padding.top + (plotHeight * tick) / 4;
    c.strokeStyle = "#293842";
    c.beginPath();
    c.moveTo(padding.left, y);
    c.lineTo(w - padding.right, y);
    c.stroke();

    c.fillStyle = "#788892";
    c.textAlign = "right";
    c.fillText(format(maximum * (1 - tick / 4), 0), padding.left - 5, y + 3);
  }

  for (const [value, color] of [
    [simulation.rpm, "#f0a86e"],
    [simulation.out, "#65e6bd"],
  ]) {
    const y = padding.top + plotHeight * (1 - value / maximum);
    c.strokeStyle = color;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(padding.left, y);
    c.lineTo(w - padding.right, y);
    c.stroke();
  }
}

function render() {
  try {
    const simulation = model();
    validate(simulation);
    $("message").textContent = "";

    if (simulation.type === "supports") {
      $("transmission-results").hidden = true;
      $("support-results").hidden = false;
      $("results-title").textContent = "Shaft support analysis";
      document.querySelector(".perf > small").textContent = "STATIC BEAM MODEL";

      document.querySelector(".spec div:first-child small").textContent = "SUPPORT SPAN";
      $("center").textContent = format(simulation.span, 0) + " mm";
      $("ratio-label").textContent = "LOAD POSITION";
      $("ratio").textContent = format(simulation.loadPosition, 0) + " mm";
      $("spec-label").textContent = "MAX BENDING MOMENT";
      $("spec-value").textContent = format(simulation.maximumMoment / 1000) + " N·m";

      $("support-ra").textContent = format(simulation.reactionLeft, 1);
      $("support-rb").textContent = format(simulation.reactionRight, 1);
      $("support-stress").textContent = format(simulation.bendingStress);
      $("support-deflection").textContent = format(simulation.deflection, 3);
      $("support-safety").textContent = format(simulation.safetyFactor);
      $("support-inertia").textContent = format(simulation.secondMoment, 0);
      $("mstatus").textContent = "σmax = " + format(simulation.bendingStress) + " MPa · d = " + format(simulation.diameter, 0) + " mm";
      $("chart-title").textContent = "BENDING MOMENT DIAGRAM · N·m";
      document.querySelector(".legend").textContent =
        "Simply supported beam · point load · linear elastic deflection";

      drawSupportedShaft(simulation);
      drawPlot(simulation);
      return;
    }

    output(simulation);
    $("transmission-results").hidden = false;
    $("support-results").hidden = true;
    $("results-title").textContent = "Transmission results";
    document.querySelector(".perf > small").textContent = "OUTPUT SHAFT";
    document.querySelector(".spec div:first-child small").textContent = "CENTER DISTANCE";
    $("center").textContent = format(simulation.center, 2) + " mm";
    $("ratio-label").textContent = simulation.type === "gears" ? "GEAR RATIO" : "SPEED RATIO";
    $("ratio").textContent = format(simulation.ratio) + " : 1";
    $("spec-label").textContent = simulation.specLabel;
    $("spec-value").textContent =
      format(simulation.spec) + (simulation.specUnit ? " " + simulation.specUnit : "");
    $("orpm").textContent = format(simulation.out, 0);
    $("otq").textContent = format(simulation.outTorque);
    $("op").textContent = format(simulation.pout);
    $("loss").textContent = format(simulation.pin - simulation.pout);
    $("mstatus").textContent =
      simulation.type === "gears"
        ? "m = " + format(simulation.m) + " mm"
        : "belt speed = " + format(simulation.beltSpeed) + " m/s";
    $("chart-title").textContent = "SHAFT SPEED PROFILE · rpm";
    document.querySelector(".legend").textContent = "━ Input n₁　 ━ Output n₂";

    drawPlot(simulation);
    if (simulation.type === "gears") drawGears(simulation);
    else drawBelt(simulation);
  } catch (error) {
    $("message").textContent = error.message;
  }
}

function setTab(tab) {
  state.tab = tab;
  document.querySelectorAll("[data-simulation]").forEach((button) => {
    const active = button.dataset.simulation === tab;
    button.classList.toggle("active", active);
    if (button.classList.contains("workspace-tab")) {
      button.setAttribute("aria-selected", String(active));
    }
  });

  const gears = tab === "gears";
  const belt = tab === "belt";
  const supports = tab === "supports";
  $("active").textContent = gears ? "Gear transmission" : belt ? "Belt transmission" : "Shaft supports";
  $("config-title").textContent = gears ? "Gear pair setup" : belt ? "Belt drive setup" : "Supported shaft setup";
  $("gear-fields").hidden = !gears;
  $("belt-fields").hidden = !belt;
  $("support-fields").hidden = !supports;
  $("transmission-fields").hidden = supports;
  $("kind").textContent = gears ? "GEAR MESH" : belt ? "BELT DRIVE" : "SHAFT SUPPORTS";
  $("visual-title").textContent = gears
    ? "External spur gears"
    : belt
      ? "Open belt and pulleys"
      : "Simply supported shaft";
  $("mesh").textContent = gears
    ? "● GEAR MESH ACTIVE"
    : belt
      ? "● BELT IN MOTION"
      : "● STATIC LOAD CASE";
  $("equation-label").textContent = gears
    ? "CENTER DISTANCE"
    : belt
      ? "OPEN BELT LENGTH"
      : "SUPPORT REACTIONS";
  $("equation").textContent = gears
    ? "a = m(z₁ + z₂) / 2"
    : belt
      ? "L ≈ 2C + π(D₁ + D₂)/2 + (D₂ − D₁)²/4C"
      : "Rₐ = F(L−x)/L   ·   Rᵦ = Fx/L";
  $("drive-label").textContent = gears ? "GEAR CONDITIONS" : "BELT DRIVE CONDITIONS";
  $("clock").textContent = supports ? "STATIC · LOAD CASE" : "0.00 s";
  render();
}

document.querySelectorAll("[data-simulation]").forEach((button) => {
  button.addEventListener("click", () => setTab(button.dataset.simulation));
});

[
  "module", "z1", "z2", "alpha", "d1", "d2", "belt-center",
  "shaft-span", "load-position", "shaft-load", "shaft-diameter",
  "elastic-modulus", "yield-strength", "rpm", "torque", "eff", "duration", "scale",
].forEach((id) => $(id).addEventListener("input", render));

$("restart").addEventListener("click", () => {
  state.time = 0;
  state.phase = 0;
  state.last = performance.now();
  render();
});

window.addEventListener("resize", render);
render();

function tick(now) {
  try {
    const simulation = model();
    if (simulation.type === "supports") {
      const delta = Math.min((now - state.last) / 1000, 0.1);
      state.last = now;
      state.phase += 2 * Math.PI * delta;
      drawSupportedShaft(simulation);
      drawPlot(simulation);
    } else {
      const delta = Math.min((now - state.last) / 1000, 0.1);
      state.last = now;
      state.time = (state.time + delta) % simulation.duration;
      state.phase += (2 * Math.PI * simulation.rpm * delta * simulation.scale) / 60;
      $("clock").textContent = state.time.toFixed(2) + " s";
      if (simulation.type === "gears") drawGears(simulation);
      else drawBelt(simulation);
    }
  } catch (error) {
    $("message").textContent = error.message;
  }

  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);















