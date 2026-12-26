# ETA/Valjoux 7750: chronograph state machine

**English** | [Italiano](../../it/calibres/eta-7750/chronograph-state-machine.md)

Not an official ETA or Swatch Group document. The sequence follows the description and fig. 1-6 of US patent 3,890,779 (S6). Numbers in brackets are those of the patent. ETA's current functions (S1 p.34, p.41) agree with it. Pusher times are ESTIMATED: no source gives them. The lever strokes are computed on the outlines of the patent (RECONSTRUCTED).

## The memory is the cam

The 7750 has no column wheel. The state is the position of a three-level cam (36, 37, 38) that turns on the core of the crown wheel. A jumper (43) holds it in one of three notches, about 13.5° apart.

Order of the notches: **reset - stopped - running**. Seen from the bridges, START turns the cam clockwise; STOP and RESET turn it anticlockwise.

| Cam level | Works on |
| --- | --- |
| Lower (38) | jumper notches, reverser, reset lever, brake (50), detent (47) |
| Middle (37) | clutch lever (5), which carries the upper pivot of the oscillating pinion |
| Upper (36) | hammer (10): holds it lifted in every position except reset |

## Position of the parts in each state

| Part | Reset | Running | Stopped |
| --- | --- | --- | --- |
| Oscillating pinion (2) | out | meshed with the chronograph wheel | out |
| Brake (50) | lifted | lifted | on the chronograph wheel |
| Hammer (10, 8) | resting on both hearts | lifted | lifted |
| Hour-counter lock (63) | on the disc | off the disc | on the disc |
| Hour hammer (60) | away from the heart | away | away |

The brake is off in reset, otherwise the hammer could not turn the wheel to zero.

## Diagram

```mermaid
stateDiagram-v2
    [*] --> RESET_IDLE
    RESET_IDLE --> START_TRANSITION: upper pusher
    START_TRANSITION --> RUNNING: cam in the running notch
    RUNNING --> STOP_TRANSITION: upper pusher
    STOP_TRANSITION --> STOPPED: cam in the middle notch
    STOPPED --> START_TRANSITION: upper pusher
    STOPPED --> RESET_TRANSITION: lower pusher
    RESET_TRANSITION --> RESET_IDLE: hammer on both hearts
    RUNNING --> RUNNING: lower pusher, cam not reached
    RESET_IDLE --> RESET_IDLE: lower pusher, no change
```

The names are those used by the code. The three TRANSITION states are intervals of movement, not stable positions.

## State and action

| State | Upper pusher | Lower pusher |
| --- | --- | --- |
| Reset | starts from zero | nothing changes; the hour hammer strikes a heart that is already at zero |
| Running | stops | **nothing**: the lever moves but does not reach the cam |
| Stopped | starts again from the time shown | returns the three counters to zero |

## Transitions

### Start, from reset or from stopped

1. The upper pusher turns the operating lever (26) about its pivot (27).
2. The lever carries the reverser (29). Its beak 29a meets the surface 56 of the lower cam.
3. The cam turns to the running notch. From reset it passes the middle notch without stopping.
4. The upper cam lifts the hammer from the hearts. From stopped the hammer is already lifted.
5. The lower cam lifts the brake or keeps it lifted. It also turns the detent.
6. The middle cam frees the clutch lever. Its spring (5a) brings the oscillating pinion into mesh.
7. The chronograph wheel turns. On the dial side the detent shifts the hour hammer, and this frees the lock from the hour disc.

The patent describes the push from reset in detail. For a restart from stopped, the same beak and direction are the direct consequence of the drawings (RECONSTRUCTED).

### Stop, from running

1. The upper pusher moves the same lever. With the cam in the running position, the other beak, 29b, faces the surface 59.
2. The cam turns back. Its nose 38a meets beak 29a, and this stops it in the middle notch.
3. The middle cam pushes the clutch lever: the pinion leaves the wheel.
4. The nose of the brake falls into its slot (52): the brake holds the chronograph wheel.
5. The detent puts the lock back on the hour disc.
6. The hammer stays lifted, and the hands show the measured time.

### Reset, from stopped

1. The lower pusher turns the reset lever (31). Its arm 31a pushes the lower cam to the reset notch.
2. The brake lifts, and the upper cam releases the hammer.
3. The hammer spring (55) drops the hammer. The double hammer (8) pivots on its joint (9), so its two faces rest on both hearts (7, 17).
4. The hearts turn to their lowest point: the seconds and minute hands return to zero.
5. On the dial side the same lever moves the hour reset lever (65). The hour hammer (60) strikes the heart (24), and the lock leaves the disc during the stroke.
6. When the button is released, the hammer stays on the seconds and minute hearts. The hour hammer is withdrawn by its spring (67), and the lock returns to the hour disc.

### Inhibited reset, while running

The cam is turned away from the arm 31a. The arm passes in front of it without contact. On the dial side, the detent has moved the pivot of the hour hammer, and the nose of the reset lever passes in front of it. Time measurement continues. This is a mechanical inhibition: there is no blocked button, and the 7750 is not a flyback chronograph.

## Contacts in the model

The parts of the solved pairs move because one surface pushes another. The model computes this on the drawn outlines, without forces, friction or inertia.

| Contact | How it is solved | Result |
| --- | --- | --- |
| Upper pusher, START | lever, reverser, cam and frame form a four-bar linkage, with the tip of the beak in a pocket of the cam | the lever turns 6.4°. Beak a moves the cam to +13.5°. It meets the cam at 9 % of the travel from reset and at 45 % from stopped |
| Upper pusher, STOP | same linkage, beak b | the cam is back at 0° after 62 % of the full lever stroke, about 4.0°. There its nose meets beak a, as the patent says |
| Lower pusher, from stopped | arm of the reset lever against the cam | the lever turns 20.9°; the arm meets the cam at 14.2° |
| Lower pusher, while running | same arm | it passes the cam with 0.24 mm of clearance |
| Hammers on the hearts | line of the turning hammer face against the heart; the double hammer can roll by 0.12 rad | each heart turns until both lobes touch the face |
| Finger of the minute counter | outlines of finger and driving wheel | contact at 58.08 s; the jumper takes over at 59.90 s and finishes at 59.97 s |
| Detent | angles read from the patent figures, slot of the cam shaped on them | +38° in reset, -32° in running |

The brake is lifted by the cam and falls by its spring in 0.04 s (ESTIMATED). When START passes through the middle position, the brake therefore does not reach the wheel.

On the drawn meshes, the penetration of these solved pairs is below 0.01 mm. This was measured again for this document in all five kinds of push.

Declared simplifications:

- **Hour hammer.** It starts when its lever reaches it, at 44 % of the travel. After that its stroke follows a table, and a gap of up to about 0.13 mm remains between the two at the end.
- **Hour spring.** It does not bend, so the hammer passes through its arm during the reset stroke.
- **Other followers of the cam.** The clutch lever follows a table of contact with the middle level, and the edge of the upper level that carries the hammer is shaped on the hammer itself. Cam jumper and brake follow the angle of the cam by simple functions. A test keeps the penetration of all four under 0.03 mm during every push. Two pairs remain unsolved. The reset lever enters the hour reset lever by about 0.4 mm, and the clutch lever its spring by about 0.2 mm.

## Counters

**Seconds.** The oscillating pinion takes the motion from the seconds wheel. At the start the teeth can meet tip to tip and the hand can jump slightly. The model does not simulate this effect.

**Minutes.** The counter is semi-instantaneous. For most of the turn it stands still, held by its jumper. Near the end of the minute, the finger of the chronograph arbor pushes the driving wheel. When the tooth passes the peak of the jumper, the jumper completes the step. S1 p.41 requires a clear jump. The start of the push, 58.08 s in the model, is solved from the drawn finger. The shape of that finger is ESTIMATED. The counter returns to its starting point after 30 minutes and does not stop there.

**Hours.** The counter is driven by the barrel, not by the chronograph wheel. A friction spring connects the toothed wheel with the arbor. When the lock holds the arbor, the wheel keeps turning and slips. It moves continuously: one turn in 12 h.

## Stop-seconds and empty mainspring

The chronograph has no source of energy of its own. The seconds and minute counters take their motion from the seconds wheel, and the hour counter takes it from the barrel.

| Event | Chronograph hands | State of the cam |
| --- | --- | --- |
| Crown pulled to position 3 (balance stopped) while running | stop with the small seconds | stays RUNNING, pinion in mesh |
| Crown pushed back | continue from the same point | unchanged |
| Mainspring empty while running | stop | stays RUNNING |
| Watch wound again | continue | unchanged |
| Pushers used while the train is stopped | the levers work; after START the hand waits for the train; reset works | changes normally |

In the last case the energy comes from the hand of the user and from the springs of the levers. This behaviour follows from the mechanism described in S6. No ETA text states it (RECONSTRUCTED).
