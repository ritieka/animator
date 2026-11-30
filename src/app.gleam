//// Animator -- an application for program-generated drawings.

import builtins
import data
import drawing
import editor
import errors
import gleam/dynamic/decode
import gleam/float
import gleam/int
import gleam/list
import gleam/result
import gleam/string
import lustre
import lustre/attribute as attr
import lustre/effect.{type Effect}
import lustre/element.{type Element}
import lustre/element/html
import lustre/event
import parser
import render
import shape.{type Path}

/// Your app's public address, once you've deployed it in Problem 13, such as
/// "https://your-username.github.io/animator/".
pub const public_url = "https://ritieka.github.io/animator/"

/// Set to True if you would like your app's URL included in the course gallery.
pub const include_app_in_gallery = False

/// A link to your video from Problem 14, which anyone with the link can watch.
pub const video_url = ""

/// Set to True if you would like your video included in the course gallery.
pub const include_video_in_gallery = False

// The shape slider's ends. draw receives an Int in this range.
const shape_min = "0"

const shape_max = "100"

const default_shape = 50

// Speed is a multiple of normal. The left end is negative (play backward) and
// the right end is above 1 (faster than normal). The page starts at 1.
const speed_min = "-4"

const speed_max = "4"

const default_speed = 1.0

// Paths have no colour of their own. One stroke reads clearly on the dark canvas.
const stroke_color = "#e8d4a8"

const new_drawing_source =
  "fn draw(shape_slider: Int) -> List(Path) {
  [
    Path(
      Paint(Circle(Point(0, 0), 40 + shape_slider), hsv(shape_slider * 3, 70, 95)),
      0,
      20,
      4,
    ),
  ]
}
"

// ── Model ──────────────────────────────────────────────────────────────────────

pub type Model {
  Model(
    library: data.Library,
    // The code in the editor, which is also the open drawing's saved source.
    source: String,
    shape_slider: Int,
    // The rate the speed slider is set to. Pause holds the canvas at 0 without
    // moving this, so play can resume at the same rate.
    speed: Float,
    paused: Bool,
    code_open: Bool,
    // Empty when the current code drew successfully.
    error: String,
    // The last paths actually drawn. A failed edit keeps these on screen.
    paths: List(Path),
  )
}

pub type Msg {
  SetCode(String)
  SelectDrawing(String)
  CreateDrawing(String)
  SetShape(String)
  SetSpeed(String)
  TogglePause
  ToggleCode
  Replay
}

// Opening a drawing starts its animation over. Editing the code, or moving the
// shape slider, leaves the clock where it is so the picture updates in place.
type Paint {
  Edit
  Open
}

// ── Init ───────────────────────────────────────────────────────────────────────

pub fn init(_flags: Nil) -> #(Model, Effect(Msg)) {
  let library = data.load()
  let source = data.open_source(library)
  let model =
    Model(
      library: library,
      source: source,
      shape_slider: default_shape,
      speed: default_speed,
      paused: False,
      code_open: True,
      error: "",
      paths: [],
    )
  // Mounting the editor does not animate. commit_source does, and writes the
  // library so the open drawing is the one a reload will restore.
  let #(model, draw) = commit_source(model, source, Open)
  #(model, effect.batch([editor.mount(source, SetCode), draw]))
}

// Parse and evaluate a draw function at the given shape-slider value, returning
// the rendered paths on success, or a human-readable message on failure.
fn run_source(shape_slider: Int, source: String) -> Result(List(Path), String) {
  case parser.parse_program(source, builtins.global_frame()) {
    Error(msg) -> Error(msg)
    Ok(program) ->
      drawing.try_draw(shape_slider, program)
      |> result.map_error(errors.error_message)
  }
}

// ── Update ─────────────────────────────────────────────────────────────────────

pub fn update(model: Model, msg: Msg) -> #(Model, Effect(Msg)) {
  case msg {
    ToggleCode -> #(Model(..model, code_open: !model.code_open), effect.none())

    // Play the current drawing again from an empty canvas, at the slider's rate.
    Replay -> #(
      Model(..model, paused: False),
      effect.from(fn(_) {
        render.reset_clock()
        render.set_speed(model.speed)
      }),
    )

    TogglePause ->
      case model.paused {
        True -> #(
          Model(..model, paused: False),
          effect.from(fn(_) { render.set_speed(model.speed) }),
        )
        False -> #(
          Model(..model, paused: True),
          effect.from(fn(_) { render.set_speed(0.0) }),
        )
      }

    // Every edit is saved and sent to the canvas, even when the drawing is
    // empty or identical to the one already showing.
    SetCode(text) -> commit_source(model, text, Edit)

    SetShape(text) ->
      case parse_shape(text) {
        Error(Nil) -> #(model, effect.none())
        Ok(shape_slider) ->
          case shape_slider == model.shape_slider {
            True -> #(model, effect.none())
            False ->
              commit_source(
                Model(..model, shape_slider: shape_slider),
                model.source,
                Edit,
              )
          }
      }

    // The speed slider never re-evaluates the drawing.
    SetSpeed(text) ->
      case parse_rate(text) {
        Error(Nil) -> #(model, effect.none())
        Ok(speed) ->
          case speed == model.speed && !model.paused {
            True -> #(model, effect.none())
            False -> #(
              Model(..model, speed: speed, paused: False),
              effect.from(fn(_) { render.set_speed(speed) }),
            )
          }
      }

    SelectDrawing(name) ->
      case name {
        "" -> prompt_for_drawing(model)
        name ->
          case name == model.library.open {
            True -> #(model, effect.none())
            False -> open_drawing(model, name)
          }
      }

    CreateDrawing(raw_name) ->
      case string.trim(raw_name) {
        "" -> #(model, effect.none())
        name ->
          case data.drawing_named(model.library, name) {
            Ok(_) ->
              case name == model.library.open {
                True -> #(model, effect.none())
                False -> open_drawing(model, name)
              }
            Error(Nil) -> {
              let library =
                data.add_drawing(model.library, name, new_drawing_source)
              show_drawing(model, library)
            }
          }
      }
  }
}

// Save source onto the open drawing and animate it.
//
// A failed edit keeps the previous paths (and still calls set_drawing, so the
// canvas hears about the edit) and shows the message. Opening a drawing that
// does not parse or evaluate shows the message and draws nothing.
fn commit_source(
  model: Model,
  source: String,
  paint: Paint,
) -> #(Model, Effect(Msg)) {
  let library = data.write_open(model.library, source)
  data.save(library)
  case run_source(model.shape_slider, source) {
    Ok(paths) -> {
      let model = case paint {
        Open -> Model(..model, paused: False)
        Edit -> model
      }
      #(
        Model(
          ..model,
          library: library,
          source: source,
          error: "",
          paths: paths,
        ),
        effect.from(fn(_) {
          start_paint(paint, model.speed)
          paint_paths(paths)
        }),
      )
    }
    Error(message) -> {
      let paths = case paint {
        Edit -> model.paths
        Open -> []
      }
      let model = case paint {
        Open -> Model(..model, paused: False)
        Edit -> model
      }
      #(
        Model(
          ..model,
          library: library,
          source: source,
          error: message,
          paths: paths,
        ),
        effect.from(fn(_) {
          start_paint(paint, model.speed)
          paint_paths(paths)
        }),
      )
    }
  }
}

fn start_paint(paint: Paint, speed: Float) -> Nil {
  case paint {
    Open -> {
      render.reset_clock()
      render.set_speed(speed)
    }
    Edit -> Nil
  }
}

fn paint_paths(paths: List(Path)) -> Nil {
  list.map(paths, fn(path) { render.render_path(path, stroke_color) })
  |> render.set_drawing
}

fn open_drawing(model: Model, name: String) -> #(Model, Effect(Msg)) {
  case data.focus(model.library, name) {
    Error(Nil) -> #(model, effect.none())
    Ok(library) -> show_drawing(model, library)
  }
}

fn show_drawing(model: Model, library: data.Library) -> #(Model, Effect(Msg)) {
  let source = data.open_source(library)
  let #(model, draw) =
    commit_source(Model(..model, library: library), source, Open)
  #(model, effect.batch([editor.mount(source, SetCode), draw]))
}

fn prompt_for_drawing(model: Model) -> #(Model, Effect(Msg)) {
  #(
    model,
    effect.from(fn(dispatch) {
      dispatch(CreateDrawing(data.prompt_drawing_name()))
    }),
  )
}

// gleam's float parser requires a decimal point, but a range input reports
// whole numbers as "4" or "-4".
fn parse_rate(text: String) -> Result(Float, Nil) {
  case float.parse(text) {
    Ok(rate) -> Ok(rate)
    Error(Nil) -> float.parse(text <> ".0")
  }
}

fn parse_shape(text: String) -> Result(Int, Nil) {
  case int.parse(text) {
    Ok(n) -> Ok(n)
    Error(Nil) ->
      case parse_rate(text) {
        Ok(n) -> Ok(float.truncate(n))
        Error(Nil) -> Error(Nil)
      }
  }
}

// ── View ──────────────────────────────────────────────────────────────────
//
// Two side-by-side panes: the code editor on the left and its rendered output on
// the right. The code column can be hidden to expand the right pane. The drawing
// menu and the shape and speed sliders sit under the canvas, and they are in the
// view as soon as the app opens.

pub fn view(model: Model) -> Element(Msg) {
  let app_class = case model.code_open {
    True -> "app"
    False -> "app code-hidden"
  }
  // The code column still exists even when hidden (CSS collapses it) so the
  // mounted CodeMirror editor keeps its state across show/hide.
  html.div([attr.class(app_class)], [
    html.div([attr.class("code-col")], [
      editor.view_panel(ToggleCode),
    ]),
    html.div([attr.class("stage")], [
      view_anim(model),
      view_controls(model),
    ]),
  ])
}

fn view_anim(model: Model) -> Element(Msg) {
  html.div([attr.class("canvas-area")], [
    view_reveal_code(model),
    html.canvas([
      attr.id("animation-canvas"),
      attr.class("canvas"),
    ]),
    view_error(model),
  ])
}

fn view_controls(model: Model) -> Element(Msg) {
  html.div([attr.class("controls")], [
    drawing_select(model.library),
    shape_slider(model),
    speed_slider(model),
    view_transport(model),
  ])
}

fn drawing_select(library: data.Library) -> Element(Msg) {
  html.label([attr.class("control drawing-control")], [
    html.span([attr.class("control-name")], [html.text("drawing")]),
    html.select(
      [
        attr.class("drawing-select"),
        attr.attribute("data-test-id", "drawing-select"),
        attr.value(library.open),
        event.on_change(SelectDrawing),
        // `input` also fires when a drawing is picked. The blank option is
        // handled on `change` only, so choosing "New drawing…" asks once.
        drawing_input(),
      ],
      drawing_options(library),
    ),
  ])
}

fn drawing_input() -> attr.Attribute(Msg) {
  event.on("input", {
    use name <- decode.subfield(["target", "value"], decode.string)
    case name {
      "" -> decode.failure(SelectDrawing(""), "named drawing")
      name -> decode.success(SelectDrawing(name))
    }
  })
}

fn drawing_options(library: data.Library) -> List(Element(Msg)) {
  list.append(
    list.map(library.drawings, fn(drawing) {
      html.option(
        [
          attr.value(drawing.name),
          attr.selected(drawing.name == library.open),
        ],
        drawing.name,
      )
    }),
    [html.option([attr.value("")], "New drawing…")],
  )
}

fn shape_slider(model: Model) -> Element(Msg) {
  html.label([attr.class("control")], [
    html.span([attr.class("control-name")], [html.text("shape")]),
    html.input([
      attr.type_("range"),
      attr.min(shape_min),
      attr.max(shape_max),
      attr.step("1"),
      attr.value(int.to_string(model.shape_slider)),
      attr.attribute("data-test-id", "shape-slider"),
      attr.attribute("title", "shape_slider, from 0 to 100"),
      event.on_input(SetShape),
      event.on_change(SetShape),
    ]),
    html.span([attr.class("control-value")], [
      html.text(int.to_string(model.shape_slider)),
    ]),
  ])
}

fn speed_slider(model: Model) -> Element(Msg) {
  let readout = case model.paused {
    True -> "paused"
    False -> float.to_string(model.speed)
  }
  html.label([attr.class("control")], [
    html.span([attr.class("control-name")], [html.text("speed")]),
    html.input([
      attr.type_("range"),
      attr.min(speed_min),
      attr.max(speed_max),
      attr.step("0.1"),
      attr.value(float.to_string(model.speed)),
      attr.attribute("data-test-id", "speed-slider"),
      attr.attribute(
        "title",
        "1 is normal speed, 0 pauses, and negative plays backward",
      ),
      event.on_input(SetSpeed),
      event.on_change(SetSpeed),
    ]),
    html.span([attr.class("control-value")], [html.text(readout)]),
  ])
}

fn view_transport(model: Model) -> Element(Msg) {
  let #(label, title) = case model.paused {
    True -> #("▶", "Play")
    False -> #("❚❚", "Pause")
  }
  html.div([attr.class("transport")], [
    html.button(
      [
        attr.class("icon-btn"),
        attr.attribute("type", "button"),
        attr.attribute("title", title),
        event.on_click(TogglePause),
      ],
      [html.text(label)],
    ),
    html.button(
      [
        attr.class("icon-btn"),
        attr.attribute("type", "button"),
        attr.attribute("title", "Replay from the start"),
        event.on_click(Replay),
      ],
      [html.text("↺")],
    ),
  ])
}

fn view_error(model: Model) -> Element(Msg) {
  case model.error {
    "" -> element.none()
    message ->
      html.div([attr.class("draw-error"), attr.attribute("role", "alert")], [
        html.text(message),
      ])
  }
}

// The button that brings the code column back, overlaid on the top-left of the
// right pane. Nothing is rendered while the column is already showing (its own
// header holds the button that hides it).
fn view_reveal_code(model: Model) -> Element(Msg) {
  case model.code_open {
    True -> element.none()
    False ->
      html.button(
        [
          attr.class("icon-btn reveal-code"),
          attr.attribute("title", "Show code"),
          event.on_click(ToggleCode),
        ],
        [html.text("⟩")],
      )
  }
}

// ── Main ───────────────────────────────────────────────────────────────────────

pub fn main() -> Nil {
  let app = lustre.application(init, update, view)
  let assert Ok(_) = lustre.start(app, "#app", Nil)
  Nil
}
