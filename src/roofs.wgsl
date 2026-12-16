// Project along the ridge and fall line. Coordinates stay fixed to the world
// as the camera moves, without storing UVs on every procedural roof vertex.
fn roofColor(p: vec3f, n: vec3f, base: vec3f, pixelSize: f32, snow: f32) -> vec3f {
  let h = length(n.xz);
  let across = select(vec3f(1., 0., 0.), vec3f(-n.z, 0., n.x) / max(.001, h), h > .001);
  let down = cross(n, across);
  let detail = 1. - smoothstep(.039, .19, pixelSize);
  var tone = 1.;
  var speckle = 0.;
  if (detail > 0.) {
    let v = dot(p, down) * 2.82;
    let u = dot(p, across) * 3.72 + floor(v) * .5;
    let grid = vec2f(u, v);
    let cell = fract(grid);
    var q = fract(floor(grid).xyx * vec3f(.1031, .103, .0973));
    q += dot(q, q.yzx + 33.33);
    speckle = fract((q.x + q.y) * q.z) - .5;
    let edge = abs(cell.x - .5);
    let width = clamp(pixelSize * 1.53, .026, .29);
    let joint = smoothstep(.465 - width, .48 + width, edge);
    let lip = smoothstep(.91 - width, .94 + width, cell.y);
    let shade = 1. - smoothstep(0., .29 + width, cell.y);
    tone += detail * (speckle * .126 + edge * .16 - .04 - joint * .20 + lip * .10 - shade * .175);
  }
  let cover = clamp(snow * (n.y * 1.31 + speckle * .16 - .12), 0., .97);
  return mix(base * tone, vec3f(.92, .945, .987) * (.81 + .19 * tone), cover);
}
