//# sourceMappingURL=builtins.mjs.map
import * as $dict from "../gleam_stdlib/gleam/dict.mjs";
import * as $float from "../gleam_stdlib/gleam/float.mjs";
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import * as $errors from "./errors.mjs";
import { TypeError } from "./errors.mjs";
import * as $evaluator from "./evaluator.mjs";
import { Builtin, VBool, VData, VFunc, VInt, VList, apply } from "./evaluator.mjs";
import * as $geometry from "./geometry.mjs";
import {
  Ok,
  Error,
  Empty as $Empty,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  remainderInt,
  divideFloat,
  divideInt,
} from "./gleam.mjs";
import * as $limits from "./limits.mjs";
import * as $mutable_dict from "./mutable_dict.mjs";

function expects(name, what) {
  return new Error(new TypeError((name + " expects ") + what));
}

function builtin(name, num_args, run) {
  return [name, new VFunc(new Builtin(name, num_args, run))];
}

function list_builtins() {
  return listPrepend(
    builtin(
      "list.map",
      2,
      (args) => {
        if (args instanceof $Empty) {
          return expects("list.map", "a list and a function");
        } else {
          let $ = args.tail;
          if ($ instanceof $Empty) {
            return expects("list.map", "a list and a function");
          } else if ($.tail instanceof $Empty) {
            let $1 = args.head;
            if ($1 instanceof VList) {
              let f = $.head;
              let xs = $1[0];
              return $result.map(
                $list.try_map(
                  xs,
                  (x) => { return apply(f, listPrepend(x, $List$Empty$const)); },
                ),
                (var0) => { return new VList(var0); },
              );
            } else {
              return expects("list.map", "a list and a function");
            }
          } else {
            return expects("list.map", "a list and a function");
          }
        }
      },
    ),
    listPrepend(
      builtin(
        "list.filter",
        2,
        (args) => {
          if (args instanceof $Empty) {
            return expects("list.filter", "a list and a function");
          } else {
            let $ = args.tail;
            if ($ instanceof $Empty) {
              return expects("list.filter", "a list and a function");
            } else if ($.tail instanceof $Empty) {
              let $1 = args.head;
              if ($1 instanceof VList) {
                let keep = $.head;
                let xs = $1[0];
                return $result.map(
                  $list.try_fold(
                    xs,
                    $List$Empty$const,
                    (acc, x) => {
                      let $2 = apply(keep, listPrepend(x, $List$Empty$const));
                      if ($2 instanceof Ok) {
                        let $3 = $2[0];
                        if ($3 instanceof VBool) {
                          if ($3[0]) {
                            return new Ok(listPrepend(x, acc));
                          } else {
                            return new Ok(acc);
                          }
                        } else {
                          return new Error(
                            new TypeError(
                              "list.filter's function must return True or False",
                            ),
                          );
                        }
                      } else {
                        return $2;
                      }
                    },
                  ),
                  (kept) => { return new VList($list.reverse(kept)); },
                );
              } else {
                return expects("list.filter", "a list and a function");
              }
            } else {
              return expects("list.filter", "a list and a function");
            }
          }
        },
      ),
      listPrepend(
        builtin(
          "list.append",
          2,
          (args) => {
            if (args instanceof $Empty) {
              return expects("list.append", "two lists");
            } else {
              let $ = args.tail;
              if ($ instanceof $Empty) {
                return expects("list.append", "two lists");
              } else if ($.tail instanceof $Empty) {
                let $1 = args.head;
                if ($1 instanceof VList) {
                  let $2 = $.head;
                  if ($2 instanceof VList) {
                    let xs = $1[0];
                    let ys = $2[0];
                    $limits.charge($list.length(xs));
                    return new Ok(new VList($list.append(xs, ys)));
                  } else {
                    return expects("list.append", "two lists");
                  }
                } else {
                  return expects("list.append", "two lists");
                }
              } else {
                return expects("list.append", "two lists");
              }
            }
          },
        ),
        listPrepend(
          builtin(
            "list.length",
            1,
            (args) => {
              if (args instanceof $Empty) {
                return expects("list.length", "a list");
              } else if (args.tail instanceof $Empty) {
                let $ = args.head;
                if ($ instanceof VList) {
                  let xs = $[0];
                  let length = $list.length(xs);
                  $limits.charge(length);
                  return new Ok(new VInt(length));
                } else {
                  return expects("list.length", "a list");
                }
              } else {
                return expects("list.length", "a list");
              }
            },
          ),
          listPrepend(
            builtin(
              "list.flatten",
              1,
              (args) => {
                if (args instanceof $Empty) {
                  return expects("list.flatten", "a list of lists");
                } else if (args.tail instanceof $Empty) {
                  let $ = args.head;
                  if ($ instanceof VList) {
                    let xss = $[0];
                    return $result.try$(
                      $list.try_map(
                        xss,
                        (xs) => {
                          if (xs instanceof VList) {
                            let elements = xs[0];
                            return new Ok(elements);
                          } else {
                            return expects("list.flatten", "a list");
                          }
                        },
                      ),
                      (lists) => {
                        let total = $list.fold(
                          lists,
                          0,
                          (n, l) => { return n + $list.length(l); },
                        );
                        $limits.charge($list.length(lists) + total);
                        return new Ok(new VList($list.flatten(lists)));
                      },
                    );
                  } else {
                    return expects("list.flatten", "a list of lists");
                  }
                } else {
                  return expects("list.flatten", "a list of lists");
                }
              },
            ),
            $List$Empty$const,
          ),
        ),
      ),
    ),
  );
}

function constructors() {
  return $list.map(
    $evaluator.constructors,
    (entry) => {
      let tag = entry[0];
      let fields = entry[1];
      return builtin(
        tag,
        $list.length(fields),
        (args) => { return new Ok(new VData(tag, args)); },
      );
    },
  );
}

function int_cmp(name, op) {
  return builtin(
    name,
    2,
    (args) => {
      if (args instanceof $Empty) {
        return expects(name, "two ints");
      } else {
        let $ = args.tail;
        if ($ instanceof $Empty) {
          return expects(name, "two ints");
        } else if ($.tail instanceof $Empty) {
          let $1 = args.head;
          if ($1 instanceof VInt) {
            let $2 = $.head;
            if ($2 instanceof VInt) {
              let x = $1[0];
              let y = $2[0];
              return new Ok(new VBool(op(x, y)));
            } else {
              return expects(name, "two ints");
            }
          } else {
            return expects(name, "two ints");
          }
        } else {
          return expects(name, "two ints");
        }
      }
    },
  );
}

function int_op(name, op) {
  return builtin(
    name,
    2,
    (args) => {
      if (args instanceof $Empty) {
        return expects(name, "two ints");
      } else {
        let $ = args.tail;
        if ($ instanceof $Empty) {
          return expects(name, "two ints");
        } else if ($.tail instanceof $Empty) {
          let $1 = args.head;
          if ($1 instanceof VInt) {
            let $2 = $.head;
            if ($2 instanceof VInt) {
              let x = $1[0];
              let y = $2[0];
              return new Ok(new VInt(op(x, y)));
            } else {
              return expects(name, "two ints");
            }
          } else {
            return expects(name, "two ints");
          }
        } else {
          return expects(name, "two ints");
        }
      }
    },
  );
}

function bool_op(name, op) {
  return builtin(
    name,
    2,
    (args) => {
      if (args instanceof $Empty) {
        return expects(name, "two Bools");
      } else {
        let $ = args.tail;
        if ($ instanceof $Empty) {
          return expects(name, "two Bools");
        } else if ($.tail instanceof $Empty) {
          let $1 = args.head;
          if ($1 instanceof VBool) {
            let $2 = $.head;
            if ($2 instanceof VBool) {
              let x = $1[0];
              let y = $2[0];
              return new Ok(new VBool(op(x, y)));
            } else {
              return expects(name, "two Bools");
            }
          } else {
            return expects(name, "two Bools");
          }
        } else {
          return expects(name, "two Bools");
        }
      }
    },
  );
}

function value_equal_lists(loop$xs, loop$ys) {
  while (true) {
    let xs = loop$xs;
    let ys = loop$ys;
    if (xs instanceof $Empty) {
      if (ys instanceof $Empty) {
        return new Ok(true);
      } else {
        return new Ok(false);
      }
    } else if (ys instanceof $Empty) {
      return new Ok(false);
    } else {
      let x = xs.head;
      let rx = xs.tail;
      let y = ys.head;
      let ry = ys.tail;
      let $ = value_equal(x, y);
      if ($ instanceof Ok && $[0]) {
        loop$xs = rx;
        loop$ys = ry;
      } else {
        return $;
      }
    }
  }
}

function value_equal(a, b) {
  $limits.charge(1);
  if (a instanceof VBool && b instanceof VBool) {
    let x = a[0];
    let y = b[0];
    return new Ok(x === y);
  } else if (a instanceof VInt && b instanceof VInt) {
    let x = a[0];
    let y = b[0];
    return new Ok(x === y);
  } else if (a instanceof VList && b instanceof VList) {
    let xs = a[0];
    let ys = b[0];
    return value_equal_lists(xs, ys);
  } else if (a instanceof VData && b instanceof VData) {
    let t1 = a.tag;
    let xs = a.fields;
    let t2 = b.tag;
    let ys = b.fields;
    let $ = t1 === t2;
    if ($) {
      return value_equal_lists(xs, ys);
    } else {
      return new Ok(false);
    }
  } else {
    return new Ok(false);
  }
}

function builtin_not_eq(args) {
  if (args instanceof $Empty) {
    return expects("!=", "two values");
  } else {
    let $ = args.tail;
    if ($ instanceof $Empty) {
      return expects("!=", "two values");
    } else if ($.tail instanceof $Empty) {
      let a = args.head;
      let b = $.head;
      return $result.map(
        value_equal(a, b),
        (equal) => { return new VBool(!equal); },
      );
    } else {
      return expects("!=", "two values");
    }
  }
}

function builtin_eq(args) {
  if (args instanceof $Empty) {
    return expects("==", "two values");
  } else {
    let $ = args.tail;
    if ($ instanceof $Empty) {
      return expects("==", "two values");
    } else if ($.tail instanceof $Empty) {
      let a = args.head;
      let b = $.head;
      return $result.map(
        value_equal(a, b),
        (var0) => { return new VBool(var0); },
      );
    } else {
      return expects("==", "two values");
    }
  }
}

function builtin_cos_d(args) {
  if (args instanceof $Empty) {
    return expects("cos_d", "one int");
  } else if (args.tail instanceof $Empty) {
    let $ = args.head;
    if ($ instanceof VInt) {
      let degrees = $[0];
      return new Ok(new VInt($geometry.cos_degrees_milli(degrees)));
    } else {
      return expects("cos_d", "one int");
    }
  } else {
    return expects("cos_d", "one int");
  }
}

function builtin_sin_d(args) {
  if (args instanceof $Empty) {
    return expects("sin_d", "one int");
  } else if (args.tail instanceof $Empty) {
    let $ = args.head;
    if ($ instanceof VInt) {
      let degrees = $[0];
      return new Ok(new VInt($geometry.sin_degrees_milli(degrees)));
    } else {
      return expects("sin_d", "one int");
    }
  } else {
    return expects("sin_d", "one int");
  }
}

function channel(value) {
  return $int.clamp($float.round(value * 255.0), 0, 255);
}

function mod_pos(n, m) {
  let remainder = remainderInt(n, m);
  let $ = remainder < 0;
  if ($) {
    return remainder + m;
  } else {
    return remainder;
  }
}

function hsv_rgb(hue, sat, val) {
  let s = $int.to_float($int.clamp(sat, 0, 100)) / 100.0;
  let v = $int.to_float($int.clamp(val, 0, 100)) / 100.0;
  let h = $int.to_float(mod_pos(hue, 360));
  let sector = $float.truncate(h / 60.0);
  let fraction = (h / 60.0) - $int.to_float(sector);
  let c = v * s;
  let x = c * (1.0 - $float.absolute_value((fraction * 2.0) - 1.0));
  let m = v - c;
  let _block;
  let $1 = sector % 6;
  if ($1 === 0) {
    _block = [c, x, 0.0];
  } else if ($1 === 1) {
    _block = [x, c, 0.0];
  } else if ($1 === 2) {
    _block = [0.0, c, x];
  } else if ($1 === 3) {
    _block = [0.0, x, c];
  } else if ($1 === 4) {
    _block = [x, 0.0, c];
  } else {
    _block = [c, 0.0, x];
  }
  let $ = _block;
  let r = $[0];
  let g = $[1];
  let b = $[2];
  return [channel(r + m), channel(g + m), channel(b + m)];
}

function color_value(rgb) {
  let r = rgb[0];
  let g = rgb[1];
  let b = rgb[2];
  return new VData(
    "Color",
    listPrepend(
      new VInt(r),
      listPrepend(new VInt(g), listPrepend(new VInt(b), $List$Empty$const)),
    ),
  );
}

function float_min(a, b) {
  let $ = a < b;
  if ($) {
    return a;
  } else {
    return b;
  }
}

function float_max(a, b) {
  let $ = a > b;
  if ($) {
    return a;
  } else {
    return b;
  }
}

function rgb_hsv(rgb) {
  let r = rgb[0];
  let g = rgb[1];
  let b = rgb[2];
  let rf = $int.to_float(r) / 255.0;
  let gf = $int.to_float(g) / 255.0;
  let bf = $int.to_float(b) / 255.0;
  let maxc = float_max(rf, float_max(gf, bf));
  let minc = float_min(rf, float_min(gf, bf));
  let d = maxc - minc;
  let val = $float.round(maxc * 100.0);
  let _block;
  let $ = maxc === 0.0;
  if ($) {
    _block = 0;
  } else {
    _block = $float.round((divideFloat(d, maxc)) * 100.0);
  }
  let sat = _block;
  let _block$1;
  let $1 = d === 0.0;
  if ($1) {
    _block$1 = 0;
  } else {
    let _block$2;
    let $2 = maxc === rf;
    if ($2) {
      _block$2 = divideFloat((gf - bf), d);
    } else {
      let $3 = maxc === gf;
      if ($3) {
        _block$2 = (divideFloat((bf - rf), d)) + 2.0;
      } else {
        _block$2 = (divideFloat((rf - gf), d)) + 4.0;
      }
    }
    let raw = _block$2;
    _block$1 = mod_pos($float.round(raw * 60.0), 360);
  }
  let hue = _block$1;
  return [hue, sat, val];
}

function as_color(name, value) {
  if (value instanceof VData) {
    let $ = value.fields;
    if ($ instanceof $Empty) {
      return expects(name, "a Color");
    } else {
      let $1 = $.tail;
      if ($1 instanceof $Empty) {
        return expects(name, "a Color");
      } else {
        let $2 = $1.tail;
        if ($2 instanceof $Empty) {
          return expects(name, "a Color");
        } else if ($2.tail instanceof $Empty) {
          let $3 = $.head;
          if ($3 instanceof VInt) {
            let $4 = $1.head;
            if ($4 instanceof VInt) {
              let $5 = $2.head;
              if ($5 instanceof VInt && value.tag === "Color") {
                let r = $3[0];
                let g = $4[0];
                let b = $5[0];
                return new Ok(
                  [
                    $int.clamp(r, 0, 255),
                    $int.clamp(g, 0, 255),
                    $int.clamp(b, 0, 255),
                  ],
                );
              } else {
                return expects(name, "a Color");
              }
            } else {
              return expects(name, "a Color");
            }
          } else {
            return expects(name, "a Color");
          }
        } else {
          return expects(name, "a Color");
        }
      }
    }
  } else {
    return expects(name, "a Color");
  }
}

function builtin_spin(args) {
  if (args instanceof $Empty) {
    return expects("spin", "a color and an int");
  } else {
    let $ = args.tail;
    if ($ instanceof $Empty) {
      return expects("spin", "a color and an int");
    } else if ($.tail instanceof $Empty) {
      let $1 = $.head;
      if ($1 instanceof VInt) {
        let color = args.head;
        let degrees = $1[0];
        return $result.try$(
          as_color("spin", color),
          (rgb) => {
            let $2 = rgb_hsv(rgb);
            let h = $2[0];
            let s = $2[1];
            let v = $2[2];
            return new Ok(color_value(hsv_rgb(h + degrees, s, v)));
          },
        );
      } else {
        return expects("spin", "a color and an int");
      }
    } else {
      return expects("spin", "a color and an int");
    }
  }
}

function blend(from, to, amount) {
  return from + (globalThis.Math.trunc(((to - from) * amount) / 100));
}

function builtin_mix(args) {
  if (args instanceof $Empty) {
    return expects("mix", "two colors and an int");
  } else {
    let $ = args.tail;
    if ($ instanceof $Empty) {
      return expects("mix", "two colors and an int");
    } else {
      let $1 = $.tail;
      if ($1 instanceof $Empty) {
        return expects("mix", "two colors and an int");
      } else if ($1.tail instanceof $Empty) {
        let $2 = $1.head;
        if ($2 instanceof VInt) {
          let a = args.head;
          let b = $.head;
          let t = $2[0];
          return $result.try$(
            as_color("mix", a),
            (a) => {
              return $result.try$(
                as_color("mix", b),
                (b) => {
                  let amount = $int.clamp(t, 0, 100);
                  let ar = a[0];
                  let ag = a[1];
                  let ab = a[2];
                  let br = b[0];
                  let bg = b[1];
                  let bb = b[2];
                  return new Ok(
                    color_value(
                      [
                        blend(ar, br, amount),
                        blend(ag, bg, amount),
                        blend(ab, bb, amount),
                      ],
                    ),
                  );
                },
              );
            },
          );
        } else {
          return expects("mix", "two colors and an int");
        }
      } else {
        return expects("mix", "two colors and an int");
      }
    }
  }
}

function builtin_hsv(args) {
  if (args instanceof $Empty) {
    return expects("hsv", "three ints");
  } else {
    let $ = args.tail;
    if ($ instanceof $Empty) {
      return expects("hsv", "three ints");
    } else {
      let $1 = $.tail;
      if ($1 instanceof $Empty) {
        return expects("hsv", "three ints");
      } else if ($1.tail instanceof $Empty) {
        let $2 = args.head;
        if ($2 instanceof VInt) {
          let $3 = $.head;
          if ($3 instanceof VInt) {
            let $4 = $1.head;
            if ($4 instanceof VInt) {
              let h = $2[0];
              let s = $3[0];
              let v = $4[0];
              return new Ok(color_value(hsv_rgb(h, s, v)));
            } else {
              return expects("hsv", "three ints");
            }
          } else {
            return expects("hsv", "three ints");
          }
        } else {
          return expects("hsv", "three ints");
        }
      } else {
        return expects("hsv", "three ints");
      }
    }
  }
}

function builtin_abs(args) {
  if (args instanceof $Empty) {
    return expects("abs", "one int");
  } else if (args.tail instanceof $Empty) {
    let $ = args.head;
    if ($ instanceof VInt) {
      let n = $[0];
      return new Ok(new VInt($int.absolute_value(n)));
    } else {
      return expects("abs", "one int");
    }
  } else {
    return expects("abs", "one int");
  }
}

function builtin_random(args) {
  if (args instanceof $Empty) {
    return expects("random", "two ints");
  } else {
    let $ = args.tail;
    if ($ instanceof $Empty) {
      return expects("random", "two ints");
    } else if ($.tail instanceof $Empty) {
      let $1 = args.head;
      if ($1 instanceof VInt) {
        let $2 = $.head;
        if ($2 instanceof VInt) {
          let min = $1[0];
          let max = $2[0];
          let $3 = max <= min;
          if ($3) {
            return new Ok(new VInt(min));
          } else {
            return new Ok(
              new VInt(
                min + $float.truncate(
                  $float.random() * $int.to_float(max - min),
                ),
              ),
            );
          }
        } else {
          return expects("random", "two ints");
        }
      } else {
        return expects("random", "two ints");
      }
    } else {
      return expects("random", "two ints");
    }
  }
}

function builtins() {
  return $dict.from_list(
    listPrepend(
      builtin("random", 2, builtin_random),
      listPrepend(
        builtin("abs", 1, builtin_abs),
        listPrepend(
          builtin("hsv", 3, builtin_hsv),
          listPrepend(
            builtin("mix", 3, builtin_mix),
            listPrepend(
              builtin("spin", 2, builtin_spin),
              listPrepend(
                builtin("sin_d", 1, builtin_sin_d),
                listPrepend(
                  builtin("cos_d", 1, builtin_cos_d),
                  listPrepend(
                    builtin("==", 2, builtin_eq),
                    listPrepend(
                      builtin("!=", 2, builtin_not_eq),
                      listPrepend(
                        bool_op("&&", (x, y) => { return x && y; }),
                        listPrepend(
                          bool_op("||", (x, y) => { return x || y; }),
                          listPrepend(
                            int_op("+", (x, y) => { return x + y; }),
                            listPrepend(
                              int_op("-", (x, y) => { return x - y; }),
                              listPrepend(
                                int_op("*", (x, y) => { return x * y; }),
                                listPrepend(
                                  int_op(
                                    "/",
                                    (x, y) => { return divideInt(x, y); },
                                  ),
                                  listPrepend(
                                    int_op(
                                      "%",
                                      (x, y) => { return remainderInt(x, y); },
                                    ),
                                    listPrepend(
                                      int_cmp("<", (x, y) => { return x < y; }),
                                      listPrepend(
                                        int_cmp(
                                          ">",
                                          (x, y) => { return x > y; },
                                        ),
                                        listPrepend(
                                          int_cmp(
                                            "<=",
                                            (x, y) => { return x <= y; },
                                          ),
                                          listPrepend(
                                            int_cmp(
                                              ">=",
                                              (x, y) => { return x >= y; },
                                            ),
                                            $list.append(
                                              constructors(),
                                              list_builtins(),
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
    ),
  );
}

/**
 * A new global frame that binds the built-ins, ready for
 * parser.parse_program to add a program's functions.
 */
export function global_frame() {
  let frame = $mutable_dict.new$();
  let bind = (name, value) => {
    return $mutable_dict.insert(frame, name, value);
  };
  $dict.each(builtins(), bind);
  return frame;
}
