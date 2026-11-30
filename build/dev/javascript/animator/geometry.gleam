//// Angle helpers shared by the renderer and the draw language.
////
//// Degrees are the unit users write. On this canvas y grows downward, so a
//// positive angle travels clockwise from the right. sin_d and cos_d return
//// the result times 1000, because user code only has integers.

import gleam/float
import gleam/int

const pi = 3.141592653589793

const tau = 6.283185307179586

/// Cosine of an angle in radians.
pub fn cos(angle: Float) -> Float {
  cos_series(reduce(angle) *. reduce(angle), 0, 1.0, 1.0)
}

/// Sine of an angle in radians.
pub fn sin(angle: Float) -> Float {
  cos(pi /. 2.0 -. angle)
}

/// cos(degrees) * 1000, rounded to an integer.
pub fn cos_degrees_milli(degrees: Int) -> Int {
  milli(cos(degrees_to_radians(degrees)))
}

/// sin(degrees) * 1000, rounded to an integer.
pub fn sin_degrees_milli(degrees: Int) -> Int {
  milli(sin(degrees_to_radians(degrees)))
}

fn milli(value: Float) -> Int {
  float.round(value *. 1000.0)
}

fn degrees_to_radians(degrees: Int) -> Float {
  int.to_float(mod_pos(degrees, 360)) *. pi /. 180.0
}

fn mod_pos(n: Int, m: Int) -> Int {
  let remainder = n % m
  case remainder < 0 {
    True -> remainder + m
    False -> remainder
  }
}

// Fold the angle into [-pi, pi] so the series stays accurate.
fn reduce(angle: Float) -> Float {
  let whole = int.to_float(float.truncate(angle /. tau))
  let y = angle -. whole *. tau
  case y >. pi {
    True -> y -. tau
    False ->
      case y <. 0.0 -. pi {
        True -> y +. tau
        False -> y
      }
  }
}

// cos(x) = 1 - x^2/2! + x^4/4! - ... starting from term 1.
fn cos_series(x2: Float, k: Int, term: Float, sum: Float) -> Float {
  case k >= 10 {
    True -> sum
    False -> {
      let next_k = k + 1
      let denom = int.to_float({ 2 * next_k - 1 } * { 2 * next_k })
      let next = 0.0 -. term *. x2 /. denom
      cos_series(x2, next_k, next, sum +. next)
    }
  }
}
