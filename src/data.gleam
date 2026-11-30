//// The library of saved drawings. A drawing is a name and the source of its draw
//// function.
////
//// The whole library lives in one localStorage entry as JSON, so quotes,
//// backslashes, line breaks, and non-English letters round-trip exactly. An
//// empty or unreadable entry means the browser has no library yet.

import examples
import gleam/dynamic/decode
import gleam/json
import gleam/list

// ── localStorage (data_ffi.mjs) ───────────────────────────────────────────────

/// The string stored in localStorage under key, or an Error if there isn't one.
@external(javascript, "./data_ffi.mjs", "storageGet")
pub fn storage_get(key: String) -> Result(String, Nil)

/// Store value in localStorage under key, replacing anything already there. If that
/// isn't possible, this logs the reason to the browser console.
@external(javascript, "./data_ffi.mjs", "storageSet")
pub fn storage_set(key: String, value: String) -> Nil

// ── The new-drawing prompt (data_ffi.mjs) ─────────────────────────────────────

/// Prompt the user to name a new drawing; "" (empty string) means they
/// cancelled or left it blank.
@external(javascript, "./data_ffi.mjs", "promptDrawingName")
pub fn prompt_drawing_name() -> String

// ── Library ───────────────────────────────────────────────────────────────────

const storage_key = "animator.library"

pub type Drawing {
  Drawing(name: String, source: String)
}

pub type Library {
  Library(drawings: List(Drawing), open: String)
}

/// The saved library, or the built-in examples when nothing usable is stored.
pub fn load() -> Library {
  case storage_get(storage_key) {
    Error(Nil) -> examples_library()
    Ok(raw) ->
      case json.parse(raw, library_decoder()) {
        Ok(library) -> restore(library)
        Error(_) -> examples_library()
      }
  }
}

/// Replace the saved library. Call this on every edit so a reload loses nothing.
pub fn save(library: Library) -> Nil {
  storage_set(storage_key, encode(library))
}

/// The source of the open drawing, or "" when the library has none.
pub fn open_source(library: Library) -> String {
  case drawing_named(library, library.open) {
    Ok(drawing) -> drawing.source
    Error(Nil) -> ""
  }
}

/// The drawing with this name, if the library has one.
pub fn drawing_named(library: Library, name: String) -> Result(Drawing, Nil) {
  list.find(library.drawings, fn(drawing) { drawing.name == name })
}

/// Make name the open drawing, leaving every drawing's source as it is.
pub fn focus(library: Library, name: String) -> Result(Library, Nil) {
  case drawing_named(library, name) {
    Ok(_) -> Ok(Library(..library, open: name))
    Error(Nil) -> Error(Nil)
  }
}

/// Replace the open drawing's source. Other drawings are left alone.
pub fn write_open(library: Library, source: String) -> Library {
  let drawings =
    list.map(library.drawings, fn(drawing) {
      case drawing.name == library.open {
        True -> Drawing(..drawing, source: source)
        False -> drawing
      }
    })
  Library(..library, drawings: drawings)
}

/// Append a drawing and open it. The name must not already be in the library.
pub fn add_drawing(library: Library, name: String, source: String) -> Library {
  Library(
    drawings: list.append(library.drawings, [
      Drawing(name: name, source: source),
    ]),
    open: name,
  )
}

fn examples_library() -> Library {
  let drawings =
    list.map(examples.all, fn(pair) {
      let #(name, source) = pair
      Drawing(name: name, source: source)
    })
  case drawings {
    [first, ..] -> Library(drawings: drawings, open: first.name)
    [] -> Library(drawings: [], open: "")
  }
}

// Drop blank names (they would collide with the "new drawing" option) and
// later duplicates, then point `open` at a drawing that is actually there.
fn restore(library: Library) -> Library {
  let drawings = add_missing_examples(unique_drawings(library.drawings, []))
  case drawings {
    [] -> examples_library()
    [first, ..] -> {
      let open = case
        list.find(drawings, fn(drawing) { drawing.name == library.open })
      {
        Ok(_) -> library.open
        Error(Nil) -> first.name
      }
      Library(drawings: drawings, open: open)
    }
  }
}

// A library saved before a new example existed should still gain that example,
// without replacing any drawing the user has already edited.
fn add_missing_examples(drawings: List(Drawing)) -> List(Drawing) {
  list.fold(examples.all, drawings, fn(drawings, pair) {
    let #(name, source) = pair
    case list.any(drawings, fn(drawing) { drawing.name == name }) {
      True -> drawings
      False -> list.append(drawings, [Drawing(name: name, source: source)])
    }
  })
}

fn unique_drawings(
  drawings: List(Drawing),
  seen: List(String),
) -> List(Drawing) {
  case drawings {
    [] -> []
    [drawing, ..rest] ->
      case drawing.name == "" || list.contains(seen, drawing.name) {
        True -> unique_drawings(rest, seen)
        False -> [drawing, ..unique_drawings(rest, [drawing.name, ..seen])]
      }
  }
}

fn encode(library: Library) -> String {
  json.object([
    #("open", json.string(library.open)),
    #(
      "drawings",
      json.array(library.drawings, fn(drawing) {
        json.object([
          #("name", json.string(drawing.name)),
          #("source", json.string(drawing.source)),
        ])
      }),
    ),
  ])
  |> json.to_string
}

fn library_decoder() -> decode.Decoder(Library) {
  use drawings <- decode.field("drawings", decode.list(drawing_decoder()))
  use open <- decode.field("open", decode.string)
  decode.success(Library(drawings: drawings, open: open))
}

fn drawing_decoder() -> decode.Decoder(Drawing) {
  use name <- decode.field("name", decode.string)
  use source <- decode.field("source", decode.string)
  decode.success(Drawing(name: name, source: source))
}
