//# sourceMappingURL=data.mjs.map
import * as $json from "../gleam_json/gleam/json.mjs";
import * as $decode from "../gleam_stdlib/gleam/dynamic/decode.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import {
  storageGet as storage_get,
  storageSet as storage_set,
  promptDrawingName as prompt_drawing_name,
} from "./data_ffi.mjs";
import * as $examples from "./examples.mjs";
import {
  Ok,
  Empty as $Empty,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
} from "./gleam.mjs";

export { prompt_drawing_name, storage_get, storage_set };

export class Drawing extends $CustomType {
  constructor(name, source) {
    super();
    this.name = name;
    this.source = source;
  }
}
export const Drawing$Drawing = (name, source) => new Drawing(name, source);
export const Drawing$isDrawing = (value) => value instanceof Drawing;
export const Drawing$Drawing$name = (value) => value.name;
export const Drawing$Drawing$0 = (value) => value.name;
export const Drawing$Drawing$source = (value) => value.source;
export const Drawing$Drawing$1 = (value) => value.source;

export class Library extends $CustomType {
  constructor(drawings, open) {
    super();
    this.drawings = drawings;
    this.open = open;
  }
}
export const Library$Library = (drawings, open) => new Library(drawings, open);
export const Library$isLibrary = (value) => value instanceof Library;
export const Library$Library$drawings = (value) => value.drawings;
export const Library$Library$0 = (value) => value.drawings;
export const Library$Library$open = (value) => value.open;
export const Library$Library$1 = (value) => value.open;

const storage_key = "animator.library";

function examples_library() {
  let drawings = $list.map(
    $examples.all,
    (pair) => {
      let name = pair[0];
      let source = pair[1];
      return new Drawing(name, source);
    },
  );
  if (drawings instanceof $Empty) {
    return new Library($List$Empty$const, "");
  } else {
    let first = drawings.head;
    return new Library(drawings, first.name);
  }
}

function unique_drawings(loop$drawings, loop$seen) {
  while (true) {
    let drawings = loop$drawings;
    let seen = loop$seen;
    if (drawings instanceof $Empty) {
      return drawings;
    } else {
      let drawing = drawings.head;
      let rest = drawings.tail;
      let $ = (drawing.name === "") || $list.contains(seen, drawing.name);
      if ($) {
        loop$drawings = rest;
        loop$seen = seen;
      } else {
        return listPrepend(
          drawing,
          unique_drawings(rest, listPrepend(drawing.name, seen)),
        );
      }
    }
  }
}

function add_missing_examples(drawings) {
  return $list.fold(
    $examples.all,
    drawings,
    (drawings, pair) => {
      let name = pair[0];
      let source = pair[1];
      let $ = $list.any(
        drawings,
        (drawing) => { return drawing.name === name; },
      );
      if ($) {
        return drawings;
      } else {
        return $list.append(
          drawings,
          listPrepend(new Drawing(name, source), $List$Empty$const),
        );
      }
    },
  );
}

function restore(library) {
  let drawings = add_missing_examples(
    unique_drawings(library.drawings, $List$Empty$const),
  );
  if (drawings instanceof $Empty) {
    return examples_library();
  } else {
    let first = drawings.head;
    let _block;
    let $ = $list.find(
      drawings,
      (drawing) => { return drawing.name === library.open; },
    );
    if ($ instanceof Ok) {
      _block = library.open;
    } else {
      _block = first.name;
    }
    let open = _block;
    return new Library(drawings, open);
  }
}

function drawing_decoder() {
  return $decode.field(
    "name",
    $decode.string,
    (name) => {
      return $decode.field(
        "source",
        $decode.string,
        (source) => { return $decode.success(new Drawing(name, source)); },
      );
    },
  );
}

function library_decoder() {
  return $decode.field(
    "drawings",
    $decode.list(drawing_decoder()),
    (drawings) => {
      return $decode.field(
        "open",
        $decode.string,
        (open) => { return $decode.success(new Library(drawings, open)); },
      );
    },
  );
}

/**
 * The saved library, or the built-in examples when nothing usable is stored.
 */
export function load() {
  let $ = storage_get(storage_key);
  if ($ instanceof Ok) {
    let raw = $[0];
    let $1 = $json.parse(raw, library_decoder());
    if ($1 instanceof Ok) {
      let library = $1[0];
      return restore(library);
    } else {
      return examples_library();
    }
  } else {
    return examples_library();
  }
}

function encode(library) {
  let _pipe = $json.object(
    listPrepend(
      ["open", $json.string(library.open)],
      listPrepend(
        [
          "drawings",
          $json.array(
            library.drawings,
            (drawing) => {
              return $json.object(
                listPrepend(
                  ["name", $json.string(drawing.name)],
                  listPrepend(
                    ["source", $json.string(drawing.source)],
                    $List$Empty$const,
                  ),
                ),
              );
            },
          ),
        ],
        $List$Empty$const,
      ),
    ),
  );
  return $json.to_string(_pipe);
}

/**
 * Replace the saved library. Call this on every edit so a reload loses nothing.
 */
export function save(library) {
  return storage_set(storage_key, encode(library));
}

/**
 * The drawing with this name, if the library has one.
 */
export function drawing_named(library, name) {
  return $list.find(
    library.drawings,
    (drawing) => { return drawing.name === name; },
  );
}

/**
 * The source of the open drawing, or "" when the library has none.
 */
export function open_source(library) {
  let $ = drawing_named(library, library.open);
  if ($ instanceof Ok) {
    let drawing = $[0];
    return drawing.source;
  } else {
    return "";
  }
}

/**
 * Make name the open drawing, leaving every drawing's source as it is.
 */
export function focus(library, name) {
  let $ = drawing_named(library, name);
  if ($ instanceof Ok) {
    return new Ok(new Library(library.drawings, name));
  } else {
    return $;
  }
}

/**
 * Replace the open drawing's source. Other drawings are left alone.
 */
export function write_open(library, source) {
  let drawings = $list.map(
    library.drawings,
    (drawing) => {
      let $ = drawing.name === library.open;
      if ($) {
        return new Drawing(drawing.name, source);
      } else {
        return drawing;
      }
    },
  );
  return new Library(drawings, library.open);
}

/**
 * Append a drawing and open it. The name must not already be in the library.
 */
export function add_drawing(library, name, source) {
  return new Library(
    $list.append(
      library.drawings,
      listPrepend(new Drawing(name, source), $List$Empty$const),
    ),
    name,
  );
}
