//# sourceMappingURL=geometry.mjs.map
import * as $float from "../gleam_stdlib/gleam/float.mjs";
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import { remainderInt, divideFloat } from "./gleam.mjs";

const tau = 6.283185307179586;

const pi = 3.141592653589793;

function reduce(angle) {
  let whole = $int.to_float($float.truncate(divideFloat(angle, tau)));
  let y = angle - (whole * tau);
  let $ = y > pi;
  if ($) {
    return y - tau;
  } else {
    let $1 = y < (0.0 - pi);
    if ($1) {
      return y + tau;
    } else {
      return y;
    }
  }
}

function cos_series(loop$x2, loop$k, loop$term, loop$sum) {
  while (true) {
    let x2 = loop$x2;
    let k = loop$k;
    let term = loop$term;
    let sum = loop$sum;
    let $ = k >= 10;
    if ($) {
      return sum;
    } else {
      let next_k = k + 1;
      let denom = $int.to_float((2 * next_k - 1) * 2 * next_k);
      let next = 0.0 - (divideFloat((term * x2), denom));
      loop$x2 = x2;
      loop$k = next_k;
      loop$term = next;
      loop$sum = sum + next;
    }
  }
}

/**
 * Cosine of an angle in radians.
 */
export function cos(angle) {
  return cos_series(reduce(angle) * reduce(angle), 0, 1.0, 1.0);
}

/**
 * Sine of an angle in radians.
 */
export function sin(angle) {
  return cos((pi / 2.0) - angle);
}

function mod_pos(n, m) {
  let remainder = remainderInt(n, m);
  let $ = remainder < 0;
  if ($) {
    return remainder + m;
  } else {
    return remainder;
  }
}

function degrees_to_radians(degrees) {
  return (($int.to_float(mod_pos(degrees, 360)) * pi)) / 180.0;
}

function milli(value) {
  return $float.round(value * 1000.0);
}

/**
 * cos(degrees) * 1000, rounded to an integer.
 */
export function cos_degrees_milli(degrees) {
  return milli(cos(degrees_to_radians(degrees)));
}

/**
 * sin(degrees) * 1000, rounded to an integer.
 */
export function sin_degrees_milli(degrees) {
  return milli(sin(degrees_to_radians(degrees)));
}
