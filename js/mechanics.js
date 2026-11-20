function requirePositive(name, value, allowZero = false) {
  const invalid = !Number.isFinite(value) || (allowZero ? value < 0 : value <= 0);
  if (invalid) {
    throw new Error(`${name} must be a ${allowZero ? "non-negative" : "positive"} finite number.`);
  }
}

function powerKilowatts(torque, speed) {
  return (torque * speed * 2 * Math.PI) / 60_000;
}

function transmission(inputSpeed, inputTorque, ratio, efficiency) {
  requirePositive("Input speed", inputSpeed, true);
  requirePositive("Input torque", inputTorque, true);
  requirePositive("Transmission ratio", ratio);
  if (!Number.isFinite(efficiency) || efficiency <= 0 || efficiency > 1) {
    throw new Error("Efficiency must be greater than zero and no more than one.");
  }

  const outputSpeed = inputSpeed / ratio;
  const outputTorque = inputTorque * ratio * efficiency;
  const inputPower = powerKilowatts(inputTorque, inputSpeed);
  const outputPower = powerKilowatts(outputTorque, outputSpeed);

  return { outputSpeed, outputTorque, inputPower, outputPower };
}

export function calculateGearPair({
  module,
  pinionTeeth,
  gearTeeth,
  pressureAngle = 20,
  inputSpeed = 0,
  inputTorque = 0,
  efficiency = 1,
}) {
  requirePositive("Module", module);
  requirePositive("Pinion tooth count", pinionTeeth);
  requirePositive("Gear tooth count", gearTeeth);
  requirePositive("Pressure angle", pressureAngle);

  if (!Number.isInteger(pinionTeeth) || !Number.isInteger(gearTeeth)) {
    throw new Error("Gear tooth counts must be integers.");
  }
  if (pressureAngle >= 90) {
    throw new Error("Pressure angle must be less than 90 degrees.");
  }

  const angle = (pressureAngle * Math.PI) / 180;
  const pinionRadius = (module * pinionTeeth) / 2;
  const gearRadius = (module * gearTeeth) / 2;
  const pinionBaseRadius = pinionRadius * Math.cos(angle);
  const gearBaseRadius = gearRadius * Math.cos(angle);
  const pinionAddendumRadius = pinionRadius + module;
  const gearAddendumRadius = gearRadius + module;
  const pathOfContact =
    Math.sqrt(pinionAddendumRadius ** 2 - pinionBaseRadius ** 2) +
    Math.sqrt(gearAddendumRadius ** 2 - gearBaseRadius ** 2) -
    (pinionRadius + gearRadius) * Math.sin(angle);
  const contactRatio = pathOfContact / (Math.PI * module * Math.cos(angle));
  const ratio = gearTeeth / pinionTeeth;

  return {
    module,
    pinionTeeth,
    gearTeeth,
    m: module,
    z1: pinionTeeth,
    z2: gearTeeth,
    r1: pinionRadius,
    r2: gearRadius,
    pinionRadius,
    gearRadius,
    centerDistance: pinionRadius + gearRadius,
    center: pinionRadius + gearRadius,
    ratio,
    contactRatio,
    spec: contactRatio,
    specLabel: 'CONTACT RATIO',
    specUnit: '',
    ...transmission(inputSpeed, inputTorque, ratio, efficiency),
  };
}

export function calculateBeltDrive({
  driverDiameter,
  drivenDiameter,
  centerDistance,
  inputSpeed = 0,
  inputTorque = 0,
  efficiency = 1,
}) {
  requirePositive("Driver diameter", driverDiameter);
  requirePositive("Driven diameter", drivenDiameter);
  requirePositive("Center distance", centerDistance);

  if (centerDistance <= Math.abs(drivenDiameter - driverDiameter) / 2) {
    throw new Error("Center distance is too short for an open belt drive.");
  }

  const ratio = drivenDiameter / driverDiameter;
  const beltLength =
    2 * centerDistance +
    (Math.PI * (driverDiameter + drivenDiameter)) / 2 +
    (drivenDiameter - driverDiameter) ** 2 / (4 * centerDistance);

  return {
    driverDiameter,
    d1: driverDiameter,
    d2: drivenDiameter,
    drivenDiameter,
    centerDistance,
    center: centerDistance,
    ratio,
    beltLength,
    spec: beltLength,
    specLabel: 'BELT LENGTH',
    specUnit: 'mm',
    beltSpeed: (Math.PI * (driverDiameter / 1000) * inputSpeed) / 60,
    ...transmission(inputSpeed, inputTorque, ratio, efficiency),
  };
}




export function calculateSupportedShaft({
  span,
  loadPosition,
  load,
  diameter,
  elasticModulus,
  yieldStrength,
}) {
  const positive = [
    ["Span", span],
    ["Load", load],
    ["Shaft diameter", diameter],
    ["Elastic modulus", elasticModulus],
    ["Yield strength", yieldStrength],
  ];

  for (const [name, value] of positive) {
    if (!Number.isFinite(value) || value <= 0) {
      throw new Error(name + " must be a positive finite number.");
    }
  }

  if (!Number.isFinite(loadPosition) || loadPosition <= 0 || loadPosition >= span) {
    throw new Error("Load position must be between the two supports.");
  }

  const rightSpan = span - loadPosition;
  const reactionLeft = (load * rightSpan) / span;
  const reactionRight = (load * loadPosition) / span;
  const maximumMoment = reactionLeft * loadPosition;
  const secondMoment = (Math.PI * diameter ** 4) / 64;
  const bendingStress = (32 * maximumMoment) / (Math.PI * diameter ** 3);
  const modulusMPa = elasticModulus * 1000;
  const deflection =
    (load * loadPosition ** 2 * rightSpan ** 2) /
    (3 * modulusMPa * secondMoment * span);
  const safetyFactor = yieldStrength / bendingStress;

  return {
    span,
    loadPosition,
    load,
    diameter,
    reactionLeft,
    reactionRight,
    maximumMoment,
    bendingStress,
    deflection,
    safetyFactor,
    secondMoment,
  };
}

