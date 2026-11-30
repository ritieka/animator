//# sourceMappingURL=app.mjs.map
import * as $decode from "../gleam_stdlib/gleam/dynamic/decode.mjs";
import * as $float from "../gleam_stdlib/gleam/float.mjs";
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import * as $string from "../gleam_stdlib/gleam/string.mjs";
import * as $lustre from "../lustre/lustre.mjs";
import * as $attr from "../lustre/lustre/attribute.mjs";
import * as $effect from "../lustre/lustre/effect.mjs";
import * as $element from "../lustre/lustre/element.mjs";
import * as $html from "../lustre/lustre/element/html.mjs";
import * as $event from "../lustre/lustre/event.mjs";
import * as $builtins from "./builtins.mjs";
import * as $data from "./data.mjs";
import * as $drawing from "./drawing.mjs";
import * as $editor from "./editor.mjs";
import * as $errors from "./errors.mjs";
import {
  Ok,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
  makeError,
} from "./gleam.mjs";
import * as $parser from "./parser.mjs";
import * as $render from "./render.mjs";
import * as $shape from "./shape.mjs";

const FILEPATH = "src/app.gleam";

export class Model extends $CustomType {
  constructor(library, source, shape_slider, speed, paused, code_open, error, paths) {
    super();
    this.library = library;
    this.source = source;
    this.shape_slider = shape_slider;
    this.speed = speed;
    this.paused = paused;
    this.code_open = code_open;
    this.error = error;
    this.paths = paths;
  }
}
export const Model$Model = (library, source, shape_slider, speed, paused, code_open, error, paths) =>
  new Model(library,
  source,
  shape_slider,
  speed,
  paused,
  code_open,
  error,
  paths);
export const Model$isModel = (value) => value instanceof Model;
export const Model$Model$library = (value) => value.library;
export const Model$Model$0 = (value) => value.library;
export const Model$Model$source = (value) => value.source;
export const Model$Model$1 = (value) => value.source;
export const Model$Model$shape_slider = (value) => value.shape_slider;
export const Model$Model$2 = (value) => value.shape_slider;
export const Model$Model$speed = (value) => value.speed;
export const Model$Model$3 = (value) => value.speed;
export const Model$Model$paused = (value) => value.paused;
export const Model$Model$4 = (value) => value.paused;
export const Model$Model$code_open = (value) => value.code_open;
export const Model$Model$5 = (value) => value.code_open;
export const Model$Model$error = (value) => value.error;
export const Model$Model$6 = (value) => value.error;
export const Model$Model$paths = (value) => value.paths;
export const Model$Model$7 = (value) => value.paths;

export class SetCode extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetCode = ($0) => new SetCode($0);
export const Msg$isSetCode = (value) => value instanceof SetCode;
export const Msg$SetCode$0 = (value) => value[0];

export class SelectDrawing extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SelectDrawing = ($0) => new SelectDrawing($0);
export const Msg$isSelectDrawing = (value) => value instanceof SelectDrawing;
export const Msg$SelectDrawing$0 = (value) => value[0];

export class CreateDrawing extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$CreateDrawing = ($0) => new CreateDrawing($0);
export const Msg$isCreateDrawing = (value) => value instanceof CreateDrawing;
export const Msg$CreateDrawing$0 = (value) => value[0];

export class SetShape extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetShape = ($0) => new SetShape($0);
export const Msg$isSetShape = (value) => value instanceof SetShape;
export const Msg$SetShape$0 = (value) => value[0];

export class SetSpeed extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetSpeed = ($0) => new SetSpeed($0);
export const Msg$isSetSpeed = (value) => value instanceof SetSpeed;
export const Msg$SetSpeed$0 = (value) => value[0];

export class TogglePause extends $CustomType {}
export const Msg$TogglePause$const = new TogglePause();
export const Msg$TogglePause = () => Msg$TogglePause$const;
export const Msg$isTogglePause = (value) => value instanceof TogglePause;

export class ToggleCode extends $CustomType {}
export const Msg$ToggleCode$const = new ToggleCode();
export const Msg$ToggleCode = () => Msg$ToggleCode$const;
export const Msg$isToggleCode = (value) => value instanceof ToggleCode;

export class Replay extends $CustomType {}
export const Msg$Replay$const = new Replay();
export const Msg$Replay = () => Msg$Replay$const;
export const Msg$isReplay = (value) => value instanceof Replay;

class Edit extends $CustomType {}
const Paint$Edit$const = new Edit();

class Open extends $CustomType {}
const Paint$Open$const = new Open();

const stroke_color = "#e8d4a8";

const default_speed = 1.0;

const default_shape = 50;

const new_drawing_source = "fn draw(shape_slider: Int) -> List(Path) {\n  [\n    Path(\n      Paint(Circle(Point(0, 0), 40 + shape_slider), hsv(shape_slider * 3, 70, 95)),\n      0,\n      20,\n      4,\n    ),\n  ]\n}\n";

const speed_max = "4";

const speed_min = "-4";

const shape_max = "100";

const shape_min = "0";

/**
 * Your app's public address, once you've deployed it in Problem 13, such as
 * "https://your-username.github.io/animator/".
 */
export const public_url = "https://ritieka.github.io/animator/";

/**
 * Set to True if you would like your app's URL included in the course gallery.
 */
export const include_app_in_gallery = false;

/**
 * A link to your video from Problem 14, which anyone with the link can watch.
 */
export const video_url = "";

/**
 * Set to True if you would like your video included in the course gallery.
 */
export const include_video_in_gallery = false;

function paint_paths(paths) {
  let _pipe = $list.map(
    paths,
    (path) => { return $render.render_path(path, stroke_color); },
  );
  return $render.set_drawing(_pipe);
}

function start_paint(paint, speed) {
  if (paint instanceof Edit) {
    return undefined;
  } else {
    $render.reset_clock();
    return $render.set_speed(speed);
  }
}

function run_source(shape_slider, source) {
  let $ = $parser.parse_program(source, $builtins.global_frame());
  if ($ instanceof Ok) {
    let program = $[0];
    let _pipe = $drawing.try_draw(shape_slider, program);
    return $result.map_error(_pipe, $errors.error_message);
  } else {
    return $;
  }
}

function commit_source(model, source, paint) {
  let library = $data.write_open(model.library, source);
  $data.save(library);
  let $ = run_source(model.shape_slider, source);
  if ($ instanceof Ok) {
    let paths = $[0];
    let _block;
    if (paint instanceof Edit) {
      _block = model;
    } else {
      _block = new Model(
        model.library,
        model.source,
        model.shape_slider,
        model.speed,
        false,
        model.code_open,
        model.error,
        model.paths,
      );
    }
    let model$1 = _block;
    return [
      new Model(
        library,
        source,
        model$1.shape_slider,
        model$1.speed,
        model$1.paused,
        model$1.code_open,
        "",
        paths,
      ),
      $effect.from(
        (_) => {
          start_paint(paint, model$1.speed);
          return paint_paths(paths);
        },
      ),
    ];
  } else {
    let message = $[0];
    let _block;
    if (paint instanceof Edit) {
      _block = model.paths;
    } else {
      _block = $List$Empty$const;
    }
    let paths = _block;
    let _block$1;
    if (paint instanceof Edit) {
      _block$1 = model;
    } else {
      _block$1 = new Model(
        model.library,
        model.source,
        model.shape_slider,
        model.speed,
        false,
        model.code_open,
        model.error,
        model.paths,
      );
    }
    let model$1 = _block$1;
    return [
      new Model(
        library,
        source,
        model$1.shape_slider,
        model$1.speed,
        model$1.paused,
        model$1.code_open,
        message,
        paths,
      ),
      $effect.from(
        (_) => {
          start_paint(paint, model$1.speed);
          return paint_paths(paths);
        },
      ),
    ];
  }
}

export function init(_) {
  let library = $data.load();
  let source = $data.open_source(library);
  let model = new Model(
    library,
    source,
    default_shape,
    default_speed,
    false,
    true,
    "",
    $List$Empty$const,
  );
  let $ = commit_source(model, source, Paint$Open$const);
  let model$1 = $[0];
  let draw = $[1];
  return [
    model$1,
    $effect.batch(
      listPrepend(
        $editor.mount(source, (var0) => { return new SetCode(var0); }),
        listPrepend(draw, $List$Empty$const),
      ),
    ),
  ];
}

function show_drawing(model, library) {
  let source = $data.open_source(library);
  let $ = commit_source(
    new Model(
      library,
      model.source,
      model.shape_slider,
      model.speed,
      model.paused,
      model.code_open,
      model.error,
      model.paths,
    ),
    source,
    Paint$Open$const,
  );
  let model$1 = $[0];
  let draw = $[1];
  return [
    model$1,
    $effect.batch(
      listPrepend(
        $editor.mount(source, (var0) => { return new SetCode(var0); }),
        listPrepend(draw, $List$Empty$const),
      ),
    ),
  ];
}

function open_drawing(model, name) {
  let $ = $data.focus(model.library, name);
  if ($ instanceof Ok) {
    let library = $[0];
    return show_drawing(model, library);
  } else {
    return [model, $effect.none()];
  }
}

function prompt_for_drawing(model) {
  return [
    model,
    $effect.from(
      (dispatch) => {
        return dispatch(new CreateDrawing($data.prompt_drawing_name()));
      },
    ),
  ];
}

function parse_rate(text) {
  let $ = $float.parse(text);
  if ($ instanceof Ok) {
    return $;
  } else {
    return $float.parse(text + ".0");
  }
}

function parse_shape(text) {
  let $ = $int.parse(text);
  if ($ instanceof Ok) {
    return $;
  } else {
    let $1 = parse_rate(text);
    if ($1 instanceof Ok) {
      let n = $1[0];
      return new Ok($float.truncate(n));
    } else {
      return $1;
    }
  }
}

export function update(model, msg) {
  if (msg instanceof SetCode) {
    let text = msg[0];
    return commit_source(model, text, Paint$Edit$const);
  } else if (msg instanceof SelectDrawing) {
    let name = msg[0];
    if (name === "") {
      return prompt_for_drawing(model);
    } else {
      let name$1 = name;
      let $ = name$1 === model.library.open;
      if ($) {
        return [model, $effect.none()];
      } else {
        return open_drawing(model, name$1);
      }
    }
  } else if (msg instanceof CreateDrawing) {
    let raw_name = msg[0];
    let $ = $string.trim(raw_name);
    if ($ === "") {
      return [model, $effect.none()];
    } else {
      let name = $;
      let $1 = $data.drawing_named(model.library, name);
      if ($1 instanceof Ok) {
        let $2 = name === model.library.open;
        if ($2) {
          return [model, $effect.none()];
        } else {
          return open_drawing(model, name);
        }
      } else {
        let library = $data.add_drawing(model.library, name, new_drawing_source);
        return show_drawing(model, library);
      }
    }
  } else if (msg instanceof SetShape) {
    let text = msg[0];
    let $ = parse_shape(text);
    if ($ instanceof Ok) {
      let shape_slider$1 = $[0];
      let $1 = shape_slider$1 === model.shape_slider;
      if ($1) {
        return [model, $effect.none()];
      } else {
        return commit_source(
          new Model(
            model.library,
            model.source,
            shape_slider$1,
            model.speed,
            model.paused,
            model.code_open,
            model.error,
            model.paths,
          ),
          model.source,
          Paint$Edit$const,
        );
      }
    } else {
      return [model, $effect.none()];
    }
  } else if (msg instanceof SetSpeed) {
    let text = msg[0];
    let $ = parse_rate(text);
    if ($ instanceof Ok) {
      let speed = $[0];
      let $1 = (speed === model.speed) && !model.paused;
      if ($1) {
        return [model, $effect.none()];
      } else {
        return [
          new Model(
            model.library,
            model.source,
            model.shape_slider,
            speed,
            false,
            model.code_open,
            model.error,
            model.paths,
          ),
          $effect.from((_) => { return $render.set_speed(speed); }),
        ];
      }
    } else {
      return [model, $effect.none()];
    }
  } else if (msg instanceof TogglePause) {
    let $ = model.paused;
    if ($) {
      return [
        new Model(
          model.library,
          model.source,
          model.shape_slider,
          model.speed,
          false,
          model.code_open,
          model.error,
          model.paths,
        ),
        $effect.from((_) => { return $render.set_speed(model.speed); }),
      ];
    } else {
      return [
        new Model(
          model.library,
          model.source,
          model.shape_slider,
          model.speed,
          true,
          model.code_open,
          model.error,
          model.paths,
        ),
        $effect.from((_) => { return $render.set_speed(0.0); }),
      ];
    }
  } else if (msg instanceof ToggleCode) {
    return [
      new Model(
        model.library,
        model.source,
        model.shape_slider,
        model.speed,
        model.paused,
        !model.code_open,
        model.error,
        model.paths,
      ),
      $effect.none(),
    ];
  } else {
    return [
      new Model(
        model.library,
        model.source,
        model.shape_slider,
        model.speed,
        false,
        model.code_open,
        model.error,
        model.paths,
      ),
      $effect.from(
        (_) => {
          $render.reset_clock();
          return $render.set_speed(model.speed);
        },
      ),
    ];
  }
}

function view_transport(model) {
  let _block;
  let $1 = model.paused;
  if ($1) {
    _block = ["▶", "Play"];
  } else {
    _block = ["❚❚", "Pause"];
  }
  let $ = _block;
  let label = $[0];
  let title = $[1];
  return $html.div(
    listPrepend($attr.class$("transport"), $List$Empty$const),
    listPrepend(
      $html.button(
        listPrepend(
          $attr.class$("icon-btn"),
          listPrepend(
            $attr.attribute("type", "button"),
            listPrepend(
              $attr.attribute("title", title),
              listPrepend(
                $event.on_click(Msg$TogglePause$const),
                $List$Empty$const,
              ),
            ),
          ),
        ),
        listPrepend($html.text(label), $List$Empty$const),
      ),
      listPrepend(
        $html.button(
          listPrepend(
            $attr.class$("icon-btn"),
            listPrepend(
              $attr.attribute("type", "button"),
              listPrepend(
                $attr.attribute("title", "Replay from the start"),
                listPrepend(
                  $event.on_click(Msg$Replay$const),
                  $List$Empty$const,
                ),
              ),
            ),
          ),
          listPrepend($html.text("↺"), $List$Empty$const),
        ),
        $List$Empty$const,
      ),
    ),
  );
}

function speed_slider(model) {
  let _block;
  let $ = model.paused;
  if ($) {
    _block = "paused";
  } else {
    _block = $float.to_string(model.speed);
  }
  let readout = _block;
  return $html.label(
    listPrepend($attr.class$("control"), $List$Empty$const),
    listPrepend(
      $html.span(
        listPrepend($attr.class$("control-name"), $List$Empty$const),
        listPrepend($html.text("speed"), $List$Empty$const),
      ),
      listPrepend(
        $html.input(
          listPrepend(
            $attr.type_("range"),
            listPrepend(
              $attr.min(speed_min),
              listPrepend(
                $attr.max(speed_max),
                listPrepend(
                  $attr.step("0.1"),
                  listPrepend(
                    $attr.value($float.to_string(model.speed)),
                    listPrepend(
                      $attr.attribute("data-test-id", "speed-slider"),
                      listPrepend(
                        $attr.attribute(
                          "title",
                          "1 is normal speed, 0 pauses, and negative plays backward",
                        ),
                        listPrepend(
                          $event.on_input(
                            (var0) => { return new SetSpeed(var0); },
                          ),
                          listPrepend(
                            $event.on_change(
                              (var0) => { return new SetSpeed(var0); },
                            ),
                            $List$Empty$const,
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
        listPrepend(
          $html.span(
            listPrepend($attr.class$("control-value"), $List$Empty$const),
            listPrepend($html.text(readout), $List$Empty$const),
          ),
          $List$Empty$const,
        ),
      ),
    ),
  );
}

function shape_slider(model) {
  return $html.label(
    listPrepend($attr.class$("control"), $List$Empty$const),
    listPrepend(
      $html.span(
        listPrepend($attr.class$("control-name"), $List$Empty$const),
        listPrepend($html.text("shape"), $List$Empty$const),
      ),
      listPrepend(
        $html.input(
          listPrepend(
            $attr.type_("range"),
            listPrepend(
              $attr.min(shape_min),
              listPrepend(
                $attr.max(shape_max),
                listPrepend(
                  $attr.step("1"),
                  listPrepend(
                    $attr.value($int.to_string(model.shape_slider)),
                    listPrepend(
                      $attr.attribute("data-test-id", "shape-slider"),
                      listPrepend(
                        $attr.attribute("title", "shape_slider, from 0 to 100"),
                        listPrepend(
                          $event.on_input(
                            (var0) => { return new SetShape(var0); },
                          ),
                          listPrepend(
                            $event.on_change(
                              (var0) => { return new SetShape(var0); },
                            ),
                            $List$Empty$const,
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
        listPrepend(
          $html.span(
            listPrepend($attr.class$("control-value"), $List$Empty$const),
            listPrepend(
              $html.text($int.to_string(model.shape_slider)),
              $List$Empty$const,
            ),
          ),
          $List$Empty$const,
        ),
      ),
    ),
  );
}

function drawing_options(library) {
  return $list.append(
    $list.map(
      library.drawings,
      (drawing) => {
        return $html.option(
          listPrepend(
            $attr.value(drawing.name),
            listPrepend(
              $attr.selected(drawing.name === library.open),
              $List$Empty$const,
            ),
          ),
          drawing.name,
        );
      },
    ),
    listPrepend(
      $html.option(
        listPrepend($attr.value(""), $List$Empty$const),
        "New drawing…",
      ),
      $List$Empty$const,
    ),
  );
}

function drawing_input() {
  return $event.on(
    "input",
    $decode.subfield(
      listPrepend("target", listPrepend("value", $List$Empty$const)),
      $decode.string,
      (name) => {
        if (name === "") {
          return $decode.failure(new SelectDrawing(""), "named drawing");
        } else {
          let name$1 = name;
          return $decode.success(new SelectDrawing(name$1));
        }
      },
    ),
  );
}

function drawing_select(library) {
  return $html.label(
    listPrepend($attr.class$("control drawing-control"), $List$Empty$const),
    listPrepend(
      $html.span(
        listPrepend($attr.class$("control-name"), $List$Empty$const),
        listPrepend($html.text("drawing"), $List$Empty$const),
      ),
      listPrepend(
        $html.select(
          listPrepend(
            $attr.class$("drawing-select"),
            listPrepend(
              $attr.attribute("data-test-id", "drawing-select"),
              listPrepend(
                $attr.value(library.open),
                listPrepend(
                  $event.on_change(
                    (var0) => { return new SelectDrawing(var0); },
                  ),
                  listPrepend(drawing_input(), $List$Empty$const),
                ),
              ),
            ),
          ),
          drawing_options(library),
        ),
        $List$Empty$const,
      ),
    ),
  );
}

function view_controls(model) {
  return $html.div(
    listPrepend($attr.class$("controls"), $List$Empty$const),
    listPrepend(
      drawing_select(model.library),
      listPrepend(
        shape_slider(model),
        listPrepend(
          speed_slider(model),
          listPrepend(view_transport(model), $List$Empty$const),
        ),
      ),
    ),
  );
}

function view_error(model) {
  let $ = model.error;
  if ($ === "") {
    return $element.none();
  } else {
    let message = $;
    return $html.div(
      listPrepend(
        $attr.class$("draw-error"),
        listPrepend($attr.attribute("role", "alert"), $List$Empty$const),
      ),
      listPrepend($html.text(message), $List$Empty$const),
    );
  }
}

function view_reveal_code(model) {
  let $ = model.code_open;
  if ($) {
    return $element.none();
  } else {
    return $html.button(
      listPrepend(
        $attr.class$("icon-btn reveal-code"),
        listPrepend(
          $attr.attribute("title", "Show code"),
          listPrepend($event.on_click(Msg$ToggleCode$const), $List$Empty$const),
        ),
      ),
      listPrepend($html.text("⟩"), $List$Empty$const),
    );
  }
}

function view_anim(model) {
  return $html.div(
    listPrepend($attr.class$("canvas-area"), $List$Empty$const),
    listPrepend(
      view_reveal_code(model),
      listPrepend(
        $html.canvas(
          listPrepend(
            $attr.id("animation-canvas"),
            listPrepend($attr.class$("canvas"), $List$Empty$const),
          ),
        ),
        listPrepend(view_error(model), $List$Empty$const),
      ),
    ),
  );
}

export function view(model) {
  let _block;
  let $ = model.code_open;
  if ($) {
    _block = "app";
  } else {
    _block = "app code-hidden";
  }
  let app_class = _block;
  return $html.div(
    listPrepend($attr.class$(app_class), $List$Empty$const),
    listPrepend(
      $html.div(
        listPrepend($attr.class$("code-col"), $List$Empty$const),
        listPrepend($editor.view_panel(Msg$ToggleCode$const), $List$Empty$const),
      ),
      listPrepend(
        $html.div(
          listPrepend($attr.class$("stage"), $List$Empty$const),
          listPrepend(
            view_anim(model),
            listPrepend(view_controls(model), $List$Empty$const),
          ),
        ),
        $List$Empty$const,
      ),
    ),
  );
}

export function main() {
  let app = $lustre.application(init, update, view);
  let $ = $lustre.start(app, "#app", undefined);
  if (!($ instanceof Ok)) {
    throw makeError(
      "let_assert",
      FILEPATH,
      "app",
      537,
      "main",
      "Pattern match failed, no pattern matched the value.",
      {
        value: $,
        start: 15644,
        end: 15693,
        pattern_start: 15655,
        pattern_end: 15660
      }
    )
  }
  return undefined;
}
