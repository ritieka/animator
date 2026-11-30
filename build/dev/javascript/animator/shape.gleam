//// The drawing Path types produced by the evaluator and rendered by the
//// animator.
////
//// The canvas maps a 1000-wide box centred on the origin onto its full size, and
//// x, y, and thickness are all in those units.

/// A point in world coordinates.
pub type Point {
  Point(x: Float, y: Float)
}

pub type Shape {
  Line(start: Point, end: Point)
  // A full ring. radius is in world units.
  Circle(center: Point, radius: Float)
  // Part of a ring. start and sweep are degrees; sweep may be negative.
  Arc(center: Point, radius: Float, start: Float, sweep: Float)
  // A regular polygon. turn rotates it, in degrees.
  Polygon(center: Point, radius: Float, sides: Int, turn: Float)
  // A quadratic curve: it leaves start toward control and arrives at end.
  Curve(start: Point, control: Point, end: Point)
  // The same geometry as shape, drawn in one RGB color instead of the default ink.
  Paint(shape: Shape, red: Int, green: Int, blue: Int)
}

pub type Path {
  // start and end are the times (in tenths of a second) between which the path is
  // drawn: the reveal runs linearly from nothing at start to the complete shape at
  // end. A path with end <= start appears complete the moment it starts.
  Path(shape: Shape, start: Float, end: Float, thickness: Float)
}
