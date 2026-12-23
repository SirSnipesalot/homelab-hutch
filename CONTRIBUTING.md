# Helping with Homelab Hutch

You don't have to be good at CAD to help. A photo with one sentence about what went wrong is worth a lot.

## Show your build

Open a [discussion](https://github.com/SirSnipesalot/homelab-hutch/discussions) or an [issue](https://github.com/SirSnipesalot/homelab-hutch/issues/new/choose) and tell me:

- which gear is in it
- which printer, filament and settings you used
- what didn't fit, and by how much
- what you would do differently

## Report a mistake

Say which file or which step it is about, what you expected and what you got. A photo with a ruler in it saves everybody a round of questions.

## Add a part

1. Start from the STEP file in [`cad/parts`](cad/parts). All parts share the axes of the cabinet: x is 0 in the middle, y is 0 at the front of the frame, z is 0 at its bottom, in millimetres.
2. Keep the walls at 4 mm or more where a screw goes through, and let the part print without supports.
3. Send a pull request with
   - the STEP file, in `cad/community/<name of the part>`
   - an STL, lying the way it should be printed
   - a photo of the printed part in or on the cabinet
   - two or three sentences: what it is for, which gear it fits, walls and infill
4. By sending it you put your part under the same licence as the rest, CC BY-NC-SA 4.0. Your name goes next to it.

Parts for one device are welcome. Put the maker and the model in the name, for example `Router mount, MikroTik hEX S`.

## Add a device to the fit tool

Add a line to [`data/gear.json`](data/gear.json) with its width, depth and height in millimetres, feet included, and a link to the page where the sizes come from.

## Measures you will need

| What | mm |
|---|---|
| Between the rack rails | 222 |
| Middle of the rail's front holes, left to right | 236.5 |
| Holes in each rack space, from its lower edge | 6.35, 22.225 and 38.1 |
| Height of a rack space | 44.45 |
| Floor board to the lower edge of the first rack space | 11.8 |
| Front of the rails behind the front of the frame | 85 |
| Slot of a bar, width | 6 |
| Screw slots in the printed rack parts | 5.3 |
