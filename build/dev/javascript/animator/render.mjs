//# sourceMappingURL=render.mjs.map
import * as $float from "../gleam_stdlib/gleam/float.mjs";
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $string from "../gleam_stdlib/gleam/string.mjs";
import {
  setDrawing as set_drawing,
  setSpeed as set_speed,
  resetClock as reset_clock,
} from "./canvas.mjs";
import * as $geometry from "./geometry.mjs";
import {
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
  divideFloat,
} from "./gleam.mjs";
import * as $shape from "./shape.mjs";
import { Arc, Circle, Curve, Line, Paint, Point, Polygon } from "./shape.mjs";

export { reset_clock, set_drawing, set_speed };

export class RenderPath extends $CustomType {
  constructor(points, thickness, color, start, end) {
    super();
    this.points = points;
    this.thickness = thickness;
    this.color = color;
    this.start = start;
    this.end = end;
  }
}
export const RenderPath$RenderPath = (points, thickness, color, start, end) =>
  new RenderPath(points, thickness, color, start, end);
export const RenderPath$isRenderPath = (value) => value instanceof RenderPath;
export const RenderPath$RenderPath$points = (value) => value.points;
export const RenderPath$RenderPath$0 = (value) => value.points;
export const RenderPath$RenderPath$thickness = (value) => value.thickness;
export const RenderPath$RenderPath$1 = (value) => value.thickness;
export const RenderPath$RenderPath$color = (value) => value.color;
export const RenderPath$RenderPath$2 = (value) => value.color;
export const RenderPath$RenderPath$start = (value) => value.start;
export const RenderPath$RenderPath$3 = (value) => value.start;
export const RenderPath$RenderPath$end = (value) => value.end;
export const RenderPath$RenderPath$4 = (value) => value.end;

function byte(n) {
  let hex = $int.to_base16($int.clamp(n, 0, 255));
  let $ = $string.length(hex) < 2;
  if ($) {
    return "0" + hex;
  } else {
    return hex;
  }
}

function rgb(red, green, blue) {
  return (("#" + byte(red)) + byte(green)) + byte(blue);
}

function count_up(from, to) {
  let $ = from > to;
  if ($) {
    return $List$Empty$const;
  } else {
    return listPrepend(from, count_up(from + 1, to));
  }
}

function curve_points(start, control, end) {
  let steps = 32;
  let _pipe = count_up(0, steps);
  return $list.map(
    _pipe,
    (i) => {
      let t = divideFloat($int.to_float(i), $int.to_float(steps));
      let u = 1.0 - t;
      return new Point(
        (((u * u) * start.x) + (((2.0 * u) * t) * control.x)) + ((t * t) * end.x),
        (((u * u) * start.y) + (((2.0 * u) * t) * control.y)) + ((t * t) * end.y),
      );
    },
  );
}

function point_at(center, radius, degrees) {
  let radius$1 = $float.absolute_value(radius);
  let radians = ((degrees * 3.141592653589793)) / 180.0;
  return new Point(
    center.x + (radius$1 * $geometry.cos(radians)),
    center.y + (radius$1 * $geometry.sin(radians)),
  );
}

function polygon_points(center, radius, sides, turn) {
  let sides$1 = $int.clamp(sides, 3, 60);
  let step = divideFloat(360.0, $int.to_float(sides$1));
  let _pipe = count_up(0, sides$1);
  return $list.map(
    _pipe,
    (i) => { return point_at(center, radius, turn + (step * $int.to_float(i))); },
  );
}

function arc_points(center, radius, start, sweep) {
  let steps = $int.max(1, $float.round($float.absolute_value(sweep) / 5.0));
  let _pipe = count_up(0, steps);
  return $list.map(
    _pipe,
    (i) => {
      let t = divideFloat($int.to_float(i), $int.to_float(steps));
      return point_at(center, radius, start + (sweep * t));
    },
  );
}

function outline(shape, fallback) {
  if (shape instanceof Line) {
    let a = shape.start;
    let b = shape.end;
    return [listPrepend(a, listPrepend(b, $List$Empty$const)), fallback];
  } else if (shape instanceof Circle) {
    let center = shape.center;
    let radius = shape.radius;
    return [arc_points(center, radius, 0.0, 360.0), fallback];
  } else if (shape instanceof Arc) {
    let center = shape.center;
    let radius = shape.radius;
    let start = shape.start;
    let sweep = shape.sweep;
    return [arc_points(center, radius, start, sweep), fallback];
  } else if (shape instanceof Polygon) {
    let center = shape.center;
    let radius = shape.radius;
    let sides = shape.sides;
    let turn = shape.turn;
    return [polygon_points(center, radius, sides, turn), fallback];
  } else if (shape instanceof Curve) {
    let start = shape.start;
    let control = shape.control;
    let end = shape.end;
    return [curve_points(start, control, end), fallback];
  } else {
    let inner = shape.shape;
    let red = shape.red;
    let green = shape.green;
    let blue = shape.blue;
    let $ = outline(inner, fallback);
    let points = $[0];
    return [points, rgb(red, green, blue)];
  }
}

export function render_path(path, color) {
  let $ = outline(path.shape, color);
  let points = $[0];
  let paint = $[1];
  return new RenderPath(points, path.thickness, paint, path.start, path.end);
}
