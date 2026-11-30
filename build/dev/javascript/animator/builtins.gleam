//// The built-in functions of the draw mini-language: random, the type
//// constructors, universal equality, the integer operators/comparisons, the
//// boolean operators, and a curated subset of gleam/list.
////
//// global_frame() produces a global frame that binds the built-ins, to which
//// parser.parse_program adds a program's functions. The split runs one direction —
//// this module builds on the evaluator's Values and calls its apply, while
//// the evaluator knows nothing about which built-ins exist — so the interpreter
//// itself can be read in evaluator.gleam alone.

import errors.{type EvalError, TypeError}
import evaluator.{
  type Bindings, type GlobalFrame, type Value, Builtin, VBool, VData, VFunc,
  VInt, VList, apply,
}
import geometry
import gleam/dict
import gleam/float
import gleam/int
import gleam/list
import gleam/result
import limits
import mutable_dict

/// A new global frame that binds the built-ins, ready for
/// parser.parse_program to add a program's functions.
pub fn global_frame() -> GlobalFrame {
  let frame = mutable_dict.new()
  let bind = fn(name, value) { mutable_dict.insert(frame, name, value) }
  dict.each(builtins(), bind)
  frame
}

// The built-in bindings of the global frame, shared by every draw function.
fn builtins() -> Bindings {
  dict.from_list([
    builtin("random", 2, builtin_random),
    builtin("abs", 1, builtin_abs),
    builtin("hsv", 3, builtin_hsv),
    builtin("mix", 3, builtin_mix),
    builtin("spin", 2, builtin_spin),
    builtin("sin_d", 1, builtin_sin_d),
    builtin("cos_d", 1, builtin_cos_d),
    builtin("==", 2, builtin_eq),
    builtin("!=", 2, builtin_not_eq),
    // The parser only calls these once it has evaluated the left side to decide
    // that the right side is needed (see parser.convert_short_circuit).
    bool_op("&&", fn(x, y) { x && y }),
    bool_op("||", fn(x, y) { x || y }),
    int_op("+", fn(x, y) { x + y }),
    int_op("-", fn(x, y) { x - y }),
    int_op("*", fn(x, y) { x * y }),
    // Gleam's integer division truncates toward zero and yields 0 when
    // dividing by zero, so arithmetic can never crash the interpreter.
    int_op("/", fn(x, y) { x / y }),
    // Likewise, % is the remainder of that division, taking the sign of x,
    // and yields 0 when dividing by zero.
    int_op("%", fn(x, y) { x % y }),
    int_cmp("<", fn(x, y) { x < y }),
    int_cmp(">", fn(x, y) { x > y }),
    int_cmp("<=", fn(x, y) { x <= y }),
    int_cmp(">=", fn(x, y) { x >= y }),
    ..list.append(constructors(), list_builtins())
  ])
}

// Every record type's constructor, taking one argument per field. The field
// names come from the evaluator's constructors table, which also tells
// field access how to read them back. A constructor accepts any values, so it
// never errors.
fn constructors() -> List(#(String, Value)) {
  list.map(evaluator.constructors, fn(entry: evaluator.Constructor) {
    let #(tag, fields) = entry
    builtin(tag, list.length(fields), fn(args) { Ok(VData(tag, args)) })
  })
}

// An entry in the global environment: a named built-in function value.
fn builtin(
  name: String,
  num_args: Int,
  run: fn(List(Value)) -> Result(Value, EvalError),
) -> #(String, Value) {
  #(name, VFunc(Builtin(name, num_args, run)))
}

// ── gleam/list built-ins ────────────────────────────────────────────────────
//
// A curated subset of gleam/list, under its real names (list.map) and with
// gleam/list's own argument order and semantics, so what a user learns here
// is just Gleam. Much of the rest of gleam/list names types this language
// does not have (tuples, Result, Order, Dict).
//
// Every entry has the same shape — builtin(name, num_args, run) — and every run
// function pattern-matches its arguments, answering expects(name, "…") to anything
// of the wrong type. An argument that should be a function is simply handed to
// apply, which reports a non-function itself.

fn list_builtins() -> List(#(String, Value)) {
  [
    builtin("list.map", 2, fn(args) {
      case args {
        [VList(xs), f] ->
          result.map(list.try_map(xs, fn(x) { apply(f, [x]) }), VList)
        _ -> expects("list.map", "a list and a function")
      }
    }),
    builtin("list.filter", 2, fn(args) {
      case args {
        [VList(xs), keep] -> {
          use kept <- result.map(
            list.try_fold(xs, [], fn(acc, x) {
              case apply(keep, [x]) {
                Ok(VBool(True)) -> Ok([x, ..acc])
                Ok(VBool(False)) -> Ok(acc)
                Ok(_) ->
                  Error(TypeError(
                    "list.filter's function must return True or False",
                  ))
                Error(e) -> Error(e)
              }
            }),
          )
          VList(list.reverse(kept))
        }
        _ -> expects("list.filter", "a list and a function")
      }
    }),
    builtin("list.append", 2, fn(args) {
      case args {
        // Appending copies xs, one new cell per element (ys is shared), so
        // charge that many steps. Counting the copy is what keeps repeated
        // appends honest: doubling a list over and over soon asks a single
        // append for more cells than the whole allowance, so it trips
        // StepLimit instead of hanging or exhausting memory.
        [VList(xs), VList(ys)] -> {
          limits.charge(list.length(xs))
          Ok(VList(list.append(xs, ys)))
        }
        _ -> expects("list.append", "two lists")
      }
    }),
    builtin("list.length", 1, fn(args) {
      case args {
        // Counting walks the whole list, so charge that many steps.
        [VList(xs)] -> {
          let length = list.length(xs)
          limits.charge(length)
          Ok(VInt(length))
        }
        _ -> expects("list.length", "a list")
      }
    }),
    builtin("list.flatten", 1, fn(args) {
      case args {
        [VList(xss)] -> {
          use lists <- result.try(
            list.try_map(xss, fn(xs) {
              case xs {
                VList(elements) -> Ok(elements)
                _ -> expects("list.flatten", "a list")
              }
            }),
          )
          // The concatenation can dwarf every input (many sublists, possibly
          // shared), so charge for walking every sublist and copying every
          // element before building it — a huge result trips StepLimit
          // without ever being materialized.
          let total = list.fold(lists, 0, fn(n, l) { n + list.length(l) })
          limits.charge(list.length(lists) + total)
          Ok(VList(list.flatten(lists)))
        }
        _ -> expects("list.flatten", "a list of lists")
      }
    }),
  ]
}

// The type error a built-in reports for arguments of the wrong shape.
fn expects(name: String, what: String) -> Result(a, EvalError) {
  Error(TypeError(name <> " expects " <> what))
}

// ── The rest of the built-ins ─────────────────────────────────────────────────

fn int_op(name: String, op: fn(Int, Int) -> Int) -> #(String, Value) {
  builtin(name, 2, fn(args) {
    case args {
      [VInt(x), VInt(y)] -> Ok(VInt(op(x, y)))
      _ -> expects(name, "two ints")
    }
  })
}

fn int_cmp(name: String, op: fn(Int, Int) -> Bool) -> #(String, Value) {
  builtin(name, 2, fn(args) {
    case args {
      [VInt(x), VInt(y)] -> Ok(VBool(op(x, y)))
      _ -> expects(name, "two ints")
    }
  })
}

fn bool_op(name: String, op: fn(Bool, Bool) -> Bool) -> #(String, Value) {
  builtin(name, 2, fn(args) {
    case args {
      [VBool(x), VBool(y)] -> Ok(VBool(op(x, y)))
      _ -> expects(name, "two Bools")
    }
  })
}

// A random integer in [min, max). If max <= min the range is empty, so we
// just return min rather than crash.
fn builtin_random(args: List(Value)) -> Result(Value, EvalError) {
  case args {
    [VInt(min), VInt(max)] ->
      case max <= min {
        True -> Ok(VInt(min))
        False ->
          Ok(VInt(
            min + float.truncate(float.random() *. int.to_float(max - min)),
          ))
      }
    _ -> expects("random", "two ints")
  }
}

// Hue in degrees, saturation and value in 0..100. The result is a Color.
fn builtin_hsv(args: List(Value)) -> Result(Value, EvalError) {
  case args {
    [VInt(h), VInt(s), VInt(v)] -> Ok(color_value(hsv_rgb(h, s, v)))
    _ -> expects("hsv", "three ints")
  }
}

// mix(a, b, t) is a at t = 0 and b at t = 100.
fn builtin_mix(args: List(Value)) -> Result(Value, EvalError) {
  case args {
    [a, b, VInt(t)] -> {
      use a <- result.try(as_color("mix", a))
      use b <- result.try(as_color("mix", b))
      let amount = int.clamp(t, 0, 100)
      let #(ar, ag, ab) = a
      let #(br, bg, bb) = b
      Ok(
        color_value(#(
          blend(ar, br, amount),
          blend(ag, bg, amount),
          blend(ab, bb, amount),
        )),
      )
    }
    _ -> expects("mix", "two colors and an int")
  }
}

// Rotate a color's hue by degrees, keeping its saturation and value.
fn builtin_spin(args: List(Value)) -> Result(Value, EvalError) {
  case args {
    [color, VInt(degrees)] -> {
      use rgb <- result.try(as_color("spin", color))
      let #(h, s, v) = rgb_hsv(rgb)
      Ok(color_value(hsv_rgb(h + degrees, s, v)))
    }
    _ -> expects("spin", "a color and an int")
  }
}

fn builtin_sin_d(args: List(Value)) -> Result(Value, EvalError) {
  case args {
    [VInt(degrees)] -> Ok(VInt(geometry.sin_degrees_milli(degrees)))
    _ -> expects("sin_d", "one int")
  }
}

fn builtin_cos_d(args: List(Value)) -> Result(Value, EvalError) {
  case args {
    [VInt(degrees)] -> Ok(VInt(geometry.cos_degrees_milli(degrees)))
    _ -> expects("cos_d", "one int")
  }
}

fn color_value(rgb: #(Int, Int, Int)) -> Value {
  let #(r, g, b) = rgb
  VData("Color", [VInt(r), VInt(g), VInt(b)])
}

fn as_color(name: String, value: Value) -> Result(#(Int, Int, Int), EvalError) {
  case value {
    VData("Color", [VInt(r), VInt(g), VInt(b)]) ->
      Ok(#(int.clamp(r, 0, 255), int.clamp(g, 0, 255), int.clamp(b, 0, 255)))
    _ -> expects(name, "a Color")
  }
}

fn blend(from: Int, to: Int, amount: Int) -> Int {
  from + { to - from } * amount / 100
}

fn channel(value: Float) -> Int {
  int.clamp(float.round(value *. 255.0), 0, 255)
}

fn hsv_rgb(hue: Int, sat: Int, val: Int) -> #(Int, Int, Int) {
  let s = int.to_float(int.clamp(sat, 0, 100)) /. 100.0
  let v = int.to_float(int.clamp(val, 0, 100)) /. 100.0
  let h = int.to_float(mod_pos(hue, 360))
  let sector = float.truncate(h /. 60.0)
  let fraction = h /. 60.0 -. int.to_float(sector)
  let c = v *. s
  let x = c *. { 1.0 -. float.absolute_value(fraction *. 2.0 -. 1.0) }
  let m = v -. c
  let #(r, g, b) = case sector % 6 {
    0 -> #(c, x, 0.0)
    1 -> #(x, c, 0.0)
    2 -> #(0.0, c, x)
    3 -> #(0.0, x, c)
    4 -> #(x, 0.0, c)
    _ -> #(c, 0.0, x)
  }
  #(channel(r +. m), channel(g +. m), channel(b +. m))
}

fn rgb_hsv(rgb: #(Int, Int, Int)) -> #(Int, Int, Int) {
  let #(r, g, b) = rgb
  let rf = int.to_float(r) /. 255.0
  let gf = int.to_float(g) /. 255.0
  let bf = int.to_float(b) /. 255.0
  let maxc = float_max(rf, float_max(gf, bf))
  let minc = float_min(rf, float_min(gf, bf))
  let d = maxc -. minc
  let val = float.round(maxc *. 100.0)
  let sat = case maxc == 0.0 {
    True -> 0
    False -> float.round(d /. maxc *. 100.0)
  }
  let hue = case d == 0.0 {
    True -> 0
    False -> {
      let raw = case maxc == rf {
        True -> { gf -. bf } /. d
        False ->
          case maxc == gf {
            True -> { bf -. rf } /. d +. 2.0
            False -> { rf -. gf } /. d +. 4.0
          }
      }
      mod_pos(float.round(raw *. 60.0), 360)
    }
  }
  #(hue, sat, val)
}

fn float_max(a: Float, b: Float) -> Float {
  case a >. b {
    True -> a
    False -> b
  }
}

fn float_min(a: Float, b: Float) -> Float {
  case a <. b {
    True -> a
    False -> b
  }
}

fn mod_pos(n: Int, m: Int) -> Int {
  let remainder = n % m
  case remainder < 0 {
    True -> remainder + m
    False -> remainder
  }
}

// Absolute value of an integer.
fn builtin_abs(args: List(Value)) -> Result(Value, EvalError) {
  case args {
    [VInt(n)] -> Ok(VInt(int.absolute_value(n)))
    _ -> expects("abs", "one int")
  }
}

// Universal equality: any two values of the same shape. Integers compare
// exactly (no round-off to absorb), so equality is always reliable.
fn builtin_eq(args: List(Value)) -> Result(Value, EvalError) {
  case args {
    [a, b] -> result.map(value_equal(a, b), VBool)
    _ -> expects("==", "two values")
  }
}

// The opposite of ==, for any two values.
fn builtin_not_eq(args: List(Value)) -> Result(Value, EvalError) {
  case args {
    [a, b] -> result.map(value_equal(a, b), fn(equal) { VBool(!equal) })
    _ -> expects("!=", "two values")
  }
}

// Comparison walks both structures, so each pair of nodes visited costs a step.
// Shared substructure makes a value's walk far larger than any list's length:
// nesting a pair of references k times deep yields 2^k leaves from k cheap builds,
// so without this charge one == could hang the page.
fn value_equal(a: Value, b: Value) -> Result(Bool, EvalError) {
  limits.charge(1)
  case a, b {
    VInt(x), VInt(y) -> Ok(x == y)
    VBool(x), VBool(y) -> Ok(x == y)
    VList(xs), VList(ys) -> value_equal_lists(xs, ys)
    VData(t1, xs), VData(t2, ys) ->
      case t1 == t2 {
        True -> value_equal_lists(xs, ys)
        False -> Ok(False)
      }
    _, _ -> Ok(False)
  }
}

fn value_equal_lists(
  xs: List(Value),
  ys: List(Value),
) -> Result(Bool, EvalError) {
  case xs, ys {
    [], [] -> Ok(True)
    [x, ..rx], [y, ..ry] ->
      case value_equal(x, y) {
        Ok(True) -> value_equal_lists(rx, ry)
        other -> other
      }
    _, _ -> Ok(False)
  }
}
