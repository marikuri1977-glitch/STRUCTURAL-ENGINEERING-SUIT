# Structural Engineering Suite — Milestone 04

A browser-based prototype for 3D linear-elastic frame analysis. It runs locally in a modern browser and does not require a server or external libraries.

## Run

1. Extract the ZIP file.
2. Open `index.html` in Chrome, Edge, Firefox or Safari.
3. Click **Load 3D example** (already loaded on startup), then **Run analysis**.
4. Edit the model using the toolbar and the Inspector. Select a node/member/load in the lists or click a node/member in the model view.
5. Export/import models as JSON.

## Implemented in this milestone

- 3D frame model with six degrees of freedom at each node (three translations and three rotations).
- 12 × 12 local elastic stiffness matrix for prismatic 3D Euler–Bernoulli frame members, including axial, biaxial bending and torsion.
- Local member axes and global-to-local stiffness transformation.
- Assembly of global stiffness matrix and static solution by Gaussian elimination with pivoting.
- Fixed and pinned support restraints.
- Global nodal forces and moments.
- Uniform member loads in the two local transverse directions, converted to consistent equivalent nodal loads.
- Support reactions, nodal translations, member end actions and a deformed-shape overlay.
- Basic 3D view rotation/zoom, model editing, JSON import/export.
- SI and US customary input labels. Material modulus inputs are GPa (SI) or ksi (US); the solver converts these to a consistent force/length system internally.

## Important unit convention

The model is solved in a consistent system:

- **SI:** coordinates in m; forces in kN; moments in kN·m; distributed loads in kN/m; E and G entered in GPa; A in m²; Iy, Iz and J in m⁴.
- **US:** coordinates in ft; forces in kip; moments in kip·ft; distributed loads in kip/ft; E and G entered in ksi; A in ft²; Iy, Iz and J in ft⁴.

Changing the unit selector changes labels and the modulus conversion only. It does **not** convert an existing model. Convert all geometry, loads and section properties yourself before changing unit systems.

## Current limitations — do not use for a real project

- Educational/development prototype only; not validated or certified for engineering practice.
- No Eurocode/Greek National Annex or AISC/ASCE design checks are implemented yet.
- No load combinations, self-weight automation, member releases, support settlements, shear deformation, warping, geometric nonlinearity, P–Δ, buckling, dynamic/seismic analysis, fire design, or reinforcement design.
- No mesh refinement or advanced numerical conditioning checks.
- No graphical load diagram or shear/moment diagram output yet; member end actions are listed.
- Supports are limited to fully fixed or translation-restrained pinned supports; no user-defined partial restraints.
- The current model uses a single shared material/section property set for all members.
- The deformed shape is visually amplified and is not shown to true scale.

## Next milestone

Recommended next work: member-specific materials/sections, releases and settlements, distributed-load direction options, load cases/combinations, shear-force/bending-moment diagrams, verification examples, then code-specific design modules and deployment.


## Milestone 04 additions
- Member force diagrams for axial force, local shears and bending moments about local y/z axes.
- Select a member to inspect its diagrams.
- Benchmark verification notes are in `verification/benchmarks.md`.

### Diagram interpretation
The diagram ordinates are reconstructed from recovered member end actions and uniform member loads. Local-axis sign conventions are shown in the chart labels. For nonzero UDLs, shear diagrams vary linearly and bending diagrams quadratically. The current diagram implementation does not yet include point loads applied within a member, tapered sections, releases, or nonlinear effects.

### Validation status
The supplied benchmarks describe independent closed-form comparison cases and acceptance targets. They are a verification plan, not a claim of third-party certification. Run the tests and compare the application output against the stated analytical values before relying on any result.

### Run the included smoke tests
Install Node.js, open a terminal in the extracted project folder, and run:

```bash
node verification/solver-smoke-test.js
```

The included checks exercise the actual solver functions against three closed-form cases: an axially loaded bar, a cantilever with a tip force, and a cantilever with a full-span uniform load. Passing these checks is a useful baseline only; it does not validate every 3D orientation, load case, sign convention, numerical conditioning, or code-design result.
