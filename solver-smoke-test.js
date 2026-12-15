'use strict';
// Lightweight Node.js regression checks against closed-form elastic beam/bar solutions.
// Run from this folder: node verification/solver-smoke-test.js
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const source = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
const start = source.indexOf('function vsub(');
const end = source.indexOf('function analyse(');
if (start < 0 || end < 0) throw new Error('Could not locate solver functions in app.js');
const fields = { E: '200', G: '76.9', A: '0.01', Iy: '0.0001', Iz: '0.0001', J: '0.0002' };
const context = {
  state: { nodes: [], members: [], loads: [], memberLoads: [], unit: 'SI' },
  $: id => ({ value: fields[id] }), Math, Map, Array, Number, Object, Error
};
vm.createContext(context);
vm.runInContext(`function material(){const factor=state.unit==='SI'?1e6:144;return {E:+$('E').value*factor,G:+$('G').value*factor,A:+$('A').value,Iy:+$('Iy').value,Iz:+$('Iz').value,J:+$('J').value}}\n` + source.slice(start, end), context);
let failed = false;
function check(name, expected, actual, tolerance = 1e-5) {
  const relativeError = Math.abs(actual - expected) / Math.max(Math.abs(expected), 1e-14);
  console.log(`${relativeError <= tolerance ? 'PASS' : 'FAIL'} ${name}: expected=${expected}, actual=${actual}, rel.err=${relativeError}`);
  if (!Number.isFinite(actual) || relativeError > tolerance) failed = true;
}
function run(nodes, loads, memberLoads = []) {
  context.state.nodes = nodes;
  context.state.members = [{ id: 1, i: 1, j: 2 }];
  context.state.loads = loads;
  context.state.memberLoads = memberLoads;
  return vm.runInContext('solveFrame()', context);
}
const base = [
  { id: 1, x: 0, y: 0, z: 0, restraint: 'fixed' },
  { id: 2, x: 2, y: 0, z: 0, restraint: 'free' }
];
// E=200 GPa, I=1e-4 m4, A=0.01 m2, L=2 m.
let r = run(base, [{ id: 1, node: 2, fx: 100, fy: 0, fz: 0, mx: 0, my: 0, mz: 0 }]);
check('Axial bar tip displacement', 100 * 2 / (200e6 * 0.01), r.u[6]);
r = run(base, [{ id: 1, node: 2, fx: 0, fy: 10, fz: 0, mx: 0, my: 0, mz: 0 }]);
check('Cantilever tip deflection under tip force', 10 * Math.pow(2, 3) / (3 * 200e6 * 1e-4), r.u[7]);
r = run(base, [], [{ id: 1, member: 1, qy: 0, qz: -5 }]);
check('Cantilever tip deflection under full-span UDL', 5 * Math.pow(2, 4) / (8 * 200e6 * 1e-4), Math.abs(r.u[8]));
if (failed) process.exit(1);
console.log('All solver smoke tests passed. These checks do not constitute full software validation or design certification.');
