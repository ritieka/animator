//// Convert each shape into a list of points called a RenderPath.

import geometry
import gleam/float
import gleam/int
import gleam/list
import gleam/string
import shape.{
  type Path, type Point, type Shape, Arc, Circle, Curve, Line, Paint, Point,
  Polygon,
}

/// One path as canvas.mjs setDrawing consumes it (field by field): the
/// polyline, stroke colour/width, and the start and end times (in tenths of a second)
/// between which the reveal runs — so the renderer's clock needs no shape
/// knowledge.
pub type RenderPath {
  RenderPath(
    points: List(Point),
    thickness: Float,
    color: String,
    start: Float,
    end: Float,
  )
}

// ── The canvas (canvas.mjs) ───────────────────────────────────────────────────

/// Replace the drawing being animated in the page's
/// `<canvas id="animation-canvas">` element. If that element doesn't appear within
/// about 10 seconds, this logs an error to the browser console. This keeps the
/// current time, so a drawing that replaces a finished one appears complete. To
/// animate it from the start, also call reset_clock.
@external(javascript, "./canvas.mjs", "setDrawing")
pub fn set_drawing(paths: List(RenderPath)) -> Nil

/// Set the animation's speed, as a multiple of its normal speed: 1.0 is normal and
/// is where it starts, 0.0 pauses, and a negative rate plays it backward.
/// Time stops at the start of the drawing and when its last path finishes, so
/// playing a finished drawing again takes a call to reset_clock.
@external(javascript, "./canvas.mjs", "setSpeed")
pub fn set_speed(rate: Float) -> Nil

/// Jump the animation back to its start, where the canvas is empty.
@external(javascript, "./canvas.mjs", "resetClock")
pub fn reset_clock() -> Nil

pub fn render_path(path: Path, color: String) -> RenderPath {
  let #(points, paint) = outline(path.shape, color)
  RenderPath(points, path.thickness, paint, path.start, path.end)
}

// Sample a shape into the polyline the canvas strokes. Paint replaces the
// fallback ink; a shape with no Paint keeps it, which is how uncolored lines
// stay the color the app chose.
fn outline(shape: Shape, fallback: String) -> #(List(Point), String) {
  case shape {
    Line(a, b) -> #([a, b], fallback)
    Circle(center, radius) -> #(
      arc_points(center, radius, 0.0, 360.0),
      fallback,
    )
    Arc(center, radius, start, sweep) -> #(
      arc_points(center, radius, start, sweep),
      fallback,
    )
    Polygon(center, radius, sides, turn) -> #(
      polygon_points(center, radius, sides, turn),
      fallback,
    )
    Curve(start, control, end) -> #(curve_points(start, control, end), fallback)
    Paint(inner, red, green, blue) -> {
      let #(points, _) = outline(inner, fallback)
      #(points, rgb(red, green, blue))
    }
  }
}

fn arc_points(
  center: Point,
  radius: Float,
  start: Float,
  sweep: Float,
) -> List(Point) {
  let steps = int.max(1, float.round(float.absolute_value(sweep) /. 5.0))
  count_up(0, steps)
  |> list.map(fn(i) {
    let t = int.to_float(i) /. int.to_float(steps)
    point_at(center, radius, start +. sweep *. t)
  })
}

fn polygon_points(
  center: Point,
  radius: Float,
  sides: Int,
  turn: Float,
) -> List(Point) {
  let sides = int.clamp(sides, 3, 60)
  let step = 360.0 /. int.to_float(sides)
  count_up(0, sides)
  |> list.map(fn(i) {
    point_at(center, radius, turn +. step *. int.to_float(i))
  })
}

fn curve_points(start: Point, control: Point, end: Point) -> List(Point) {
  let steps = 32
  count_up(0, steps)
  |> list.map(fn(i) {
    let t = int.to_float(i) /. int.to_float(steps)
    let u = 1.0 -. t
    Point(
      u *. u *. start.x +. 2.0 *. u *. t *. control.x +. t *. t *. end.x,
      u *. u *. start.y +. 2.0 *. u *. t *. control.y +. t *. t *. end.y,
    )
  })
}

fn count_up(from: Int, to: Int) -> List(Int) {
  case from > to {
    True -> []
    False -> [from, ..count_up(from + 1, to)]
  }
}

fn point_at(center: Point, radius: Float, degrees: Float) -> Point {
  let radius = float.absolute_value(radius)
  let radians = degrees *. 3.141592653589793 /. 180.0
  Point(
    center.x +. radius *. geometry.cos(radians),
    center.y +. radius *. geometry.sin(radians),
  )
}

fn rgb(red: Int, green: Int, blue: Int) -> String {
  "#" <> byte(red) <> byte(green) <> byte(blue)
}

fn byte(n: Int) -> String {
  let hex = int.to_base16(int.clamp(n, 0, 255))
  case string.length(hex) < 2 {
    True -> "0" <> hex
    False -> hex
  }
}
