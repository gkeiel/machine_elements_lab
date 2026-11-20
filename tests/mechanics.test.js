import test from "node:test";
import assert from "node:assert/strict";
import { calculateBeltDrive, calculateGearPair, calculateSupportedShaft } from "../js/mechanics.js";

const closeTo = (actual, expected, tolerance = 1e-9) => {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} differs from ${expected}`);
};

test("gear pair returns pitch radii, center distance, ratio, and contact ratio", () => {
  const result = calculateGearPair({
    module: 2,
    pinionTeeth: 20,
    gearTeeth: 40,
    pressureAngle: 20,
    inputSpeed: 1200,
    inputTorque: 10,
    efficiency: 0.97,
  });

  assert.equal(result.pinionRadius, 20);
  assert.equal(result.gearRadius, 40);
  assert.equal(result.centerDistance, 60);
  assert.equal(result.ratio, 2);
  assert.equal(result.outputSpeed, 600);
  assert.equal(result.outputTorque, 19.4);
  assert.ok(result.contactRatio > 1);
});

test("gear model rejects invalid dimensions and tooth counts", () => {
  assert.throws(
    () => calculateGearPair({ module: 0, pinionTeeth: 20, gearTeeth: 40 }),
    /Module/,
  );
  assert.throws(
    () => calculateGearPair({ module: 2, pinionTeeth: 20.5, gearTeeth: 40 }),
    /integers/,
  );
});

test("open belt model calculates length, speed ratio, and output power", () => {
  const result = calculateBeltDrive({
    driverDiameter: 80,
    drivenDiameter: 160,
    centerDistance: 350,
    inputSpeed: 1200,
    inputTorque: 10,
    efficiency: 0.97,
  });

  assert.equal(result.ratio, 2);
  closeTo(result.beltLength, 1081.5625470022037);
  closeTo(result.beltSpeed, (Math.PI * 0.08 * 1200) / 60);
  assert.equal(result.outputSpeed, 600);
  assert.equal(result.outputTorque, 19.4);
  closeTo(result.outputPower / result.inputPower, 0.97);
});

test("belt model rejects an impossible center distance and invalid efficiency", () => {
  const inputs = {
    driverDiameter: 80,
    drivenDiameter: 160,
    centerDistance: 20,
    inputSpeed: 1200,
    inputTorque: 10,
    efficiency: 0.97,
  };

  assert.throws(() => calculateBeltDrive(inputs), /Center distance/);
  assert.throws(
    () => calculateBeltDrive({ ...inputs, centerDistance: 350, efficiency: 1.1 }),
    /Efficiency/,
  );
});



test("simply supported shaft model returns reactions, bending, stress, deflection, and safety factor", () => {
  const result = calculateSupportedShaft({
    span: 600,
    loadPosition: 300,
    load: 1000,
    diameter: 30,
    elasticModulus: 200,
    yieldStrength: 250,
  });

  assert.equal(result.reactionLeft, 500);
  assert.equal(result.reactionRight, 500);
  assert.equal(result.maximumMoment, 150000);
  closeTo(result.bendingStress, (32 * 150000) / (Math.PI * 30 ** 3));
  assert.ok(result.deflection > 0);
  closeTo(result.safetyFactor, 250 / result.bendingStress);
});

test("simply supported shaft rejects a load outside the bearing span", () => {
  assert.throws(
    () => calculateSupportedShaft({
      span: 600,
      loadPosition: 600,
      load: 1000,
      diameter: 30,
      elasticModulus: 200,
      yieldStrength: 250,
    }),
    /between the two supports/,
  );
});


