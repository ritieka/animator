//# sourceMappingURL=shape.mjs.map
import { CustomType as $CustomType } from "./gleam.mjs";

export class Point extends $CustomType {
  constructor(x, y) {
    super();
    this.x = x;
    this.y = y;
  }
}
export const Point$Point = (x, y) => new Point(x, y);
export const Point$isPoint = (value) => value instanceof Point;
export const Point$Point$x = (value) => value.x;
export const Point$Point$0 = (value) => value.x;
export const Point$Point$y = (value) => value.y;
export const Point$Point$1 = (value) => value.y;

export class Line extends $CustomType {
  constructor(start, end) {
    super();
    this.start = start;
    this.end = end;
  }
}
export const Shape$Line = (start, end) => new Line(start, end);
export const Shape$isLine = (value) => value instanceof Line;
export const Shape$Line$start = (value) => value.start;
export const Shape$Line$0 = (value) => value.start;
export const Shape$Line$end = (value) => value.end;
export const Shape$Line$1 = (value) => value.end;

export class Circle extends $CustomType {
  constructor(center, radius) {
    super();
    this.center = center;
    this.radius = radius;
  }
}
export const Shape$Circle = (center, radius) => new Circle(center, radius);
export const Shape$isCircle = (value) => value instanceof Circle;
export const Shape$Circle$center = (value) => value.center;
export const Shape$Circle$0 = (value) => value.center;
export const Shape$Circle$radius = (value) => value.radius;
export const Shape$Circle$1 = (value) => value.radius;

export class Arc extends $CustomType {
  constructor(center, radius, start, sweep) {
    super();
    this.center = center;
    this.radius = radius;
    this.start = start;
    this.sweep = sweep;
  }
}
export const Shape$Arc = (center, radius, start, sweep) =>
  new Arc(center, radius, start, sweep);
export const Shape$isArc = (value) => value instanceof Arc;
export const Shape$Arc$center = (value) => value.center;
export const Shape$Arc$0 = (value) => value.center;
export const Shape$Arc$radius = (value) => value.radius;
export const Shape$Arc$1 = (value) => value.radius;
export const Shape$Arc$start = (value) => value.start;
export const Shape$Arc$2 = (value) => value.start;
export const Shape$Arc$sweep = (value) => value.sweep;
export const Shape$Arc$3 = (value) => value.sweep;

export class Polygon extends $CustomType {
  constructor(center, radius, sides, turn) {
    super();
    this.center = center;
    this.radius = radius;
    this.sides = sides;
    this.turn = turn;
  }
}
export const Shape$Polygon = (center, radius, sides, turn) =>
  new Polygon(center, radius, sides, turn);
export const Shape$isPolygon = (value) => value instanceof Polygon;
export const Shape$Polygon$center = (value) => value.center;
export const Shape$Polygon$0 = (value) => value.center;
export const Shape$Polygon$radius = (value) => value.radius;
export const Shape$Polygon$1 = (value) => value.radius;
export const Shape$Polygon$sides = (value) => value.sides;
export const Shape$Polygon$2 = (value) => value.sides;
export const Shape$Polygon$turn = (value) => value.turn;
export const Shape$Polygon$3 = (value) => value.turn;

export class Curve extends $CustomType {
  constructor(start, control, end) {
    super();
    this.start = start;
    this.control = control;
    this.end = end;
  }
}
export const Shape$Curve = (start, control, end) =>
  new Curve(start, control, end);
export const Shape$isCurve = (value) => value instanceof Curve;
export const Shape$Curve$start = (value) => value.start;
export const Shape$Curve$0 = (value) => value.start;
export const Shape$Curve$control = (value) => value.control;
export const Shape$Curve$1 = (value) => value.control;
export const Shape$Curve$end = (value) => value.end;
export const Shape$Curve$2 = (value) => value.end;

export class Paint extends $CustomType {
  constructor(shape, red, green, blue) {
    super();
    this.shape = shape;
    this.red = red;
    this.green = green;
    this.blue = blue;
  }
}
export const Shape$Paint = (shape, red, green, blue) =>
  new Paint(shape, red, green, blue);
export const Shape$isPaint = (value) => value instanceof Paint;
export const Shape$Paint$shape = (value) => value.shape;
export const Shape$Paint$0 = (value) => value.shape;
export const Shape$Paint$red = (value) => value.red;
export const Shape$Paint$1 = (value) => value.red;
export const Shape$Paint$green = (value) => value.green;
export const Shape$Paint$2 = (value) => value.green;
export const Shape$Paint$blue = (value) => value.blue;
export const Shape$Paint$3 = (value) => value.blue;

export class Path extends $CustomType {
  constructor(shape, start, end, thickness) {
    super();
    this.shape = shape;
    this.start = start;
    this.end = end;
    this.thickness = thickness;
  }
}
export const Path$Path = (shape, start, end, thickness) =>
  new Path(shape, start, end, thickness);
export const Path$isPath = (value) => value instanceof Path;
export const Path$Path$shape = (value) => value.shape;
export const Path$Path$0 = (value) => value.shape;
export const Path$Path$start = (value) => value.start;
export const Path$Path$1 = (value) => value.start;
export const Path$Path$end = (value) => value.end;
export const Path$Path$2 = (value) => value.end;
export const Path$Path$thickness = (value) => value.thickness;
export const Path$Path$3 = (value) => value.thickness;
