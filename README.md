![Homelab Hutch from the front, on black marble, with the line “A home network that looks finished”](docs/pictures/head-on-at-night.jpg)

# Homelab Hutch

A small server rack for a home network. It holds a 4-bay NAS, a router, a switch, the modem and a battery backup (UPS), and it hides the power bricks.

<a href="https://sirsnipesalot.github.io/homelab-hutch/guide/#model"><img src="docs/pictures/see-it-in-3d.gif" width="49.4%" alt="Open the 3D preview: turn the cabinet, open the door and take it apart"></a>
<a href="https://sirsnipesalot.github.io/homelab-hutch/guide/#build"><img src="docs/pictures/build-it-in-3d.gif" width="49.4%" alt="Open the 3D guide: 48 steps, from the first cut to the closed door"></a>

**[3D preview](https://sirsnipesalot.github.io/homelab-hutch/guide/#model)** | **[3D guide](https://sirsnipesalot.github.io/homelab-hutch/guide/#build)** | **[Will your gear fit?](https://sirsnipesalot.github.io/homelab-hutch/#fit)** | [Building guide as a PDF, 46 pages](docs/Homelab-Hutch-building-guide.pdf) | [On Printables](https://www.printables.com/model/1974795)

> This picture and all the others are renders of the CAD files. If you build one, please show me.

## Why

I wanted my network gear to look like a proper server rack. But a full-size rack only looks good when it's full, and for that you need about $25,000 worth of equipment. I have five boxes. In a big rack they look lost, with empty space and loose cords all around them.

![The same five devices in a 24-unit rack and in this cabinet](docs/pictures/the-same-five-devices.jpg)

So this rack is made around the gear. The router, the switch and a patch panel sit on real 10-inch rack rails. The NAS stands right below them, and the modem and the battery backup share the other half. Under the floor is a closed bay for the power bricks and all the spare cord.

## What goes where

![The cabinet from the front with a name on every device](docs/pictures/what-goes-where.jpg)

<img src="docs/pictures/where-the-cords-go.gif" width="100%" alt="The door opens, and the three cover plates come off one after the other">

## At a glance

![Drawing of the cabinet from the front and the side: 55 cm wide, 43 cm deep, 43 cm tall, 46 cm with the handles](docs/pictures/size.jpg)

| | |
|---|---|
| **Weight** | About 12 kg empty, about 30 kg with everything in it |
| **Frame** | Black 20 × 20 mm aluminium bars and two plywood boards. The printed panels close it all round |
| **Printing** | 27 prints, 2.4 kg of PETG, about 71 hours on a Bambu Lab P1S. With the rack mounts in the pictures 32 prints, 2.6 kg and 79 hours |
| **Print bed** | 256 × 256 mm. For 250 × 210 mm there are extra files. 220 × 220 mm is too small for the door |
| **Cost** | About $340 in the USA before tax, about €340 in Europe with tax. Filament is in it, shipping and your gear aren't |
| **Doors** | One clear, one metal mesh. They hang on the same hinges and swap without tools |

![White patch cords and green port lights, close up](docs/pictures/the-cords-close-up.jpg)

## Will your gear fit?

![Drawing to scale of the free spaces: router and switch one rack unit each, NAS 215 × 158 mm, modem and battery backup side by side 215 × 270 mm, power bricks up to 38 mm tall](docs/pictures/the-free-spaces.jpg)

**Measure your NAS first.** Most boxes with four bays, such as the Synology DS925+, QNAP TS-464, Asustor AS5404T and UGREEN DXP4800, are 165 to 178 mm tall. They fit only without the patch panel, which gives them 185 mm. The guide says what changes then.

**The printed mounts** are made for a UniFi Cloud Gateway Fiber and a UniFi Flex 2.5G with 8 ports. For other gear use any mount for a 10-inch rack, one rack unit each, up to 240 mm deep.

**Does your router make your Wi-Fi?** Then leave it outside or use a separate access point. The metal around it weakens the signal.

The [fit tool](https://sirsnipesalot.github.io/homelab-hutch/#fit) knows more than 80 common devices, draws them to scale and makes a printable cover for a NAS of any size.

## Build it

<img src="docs/video/build.gif" width="100%" alt="The build from the first bar to the closed door, and one full turn of the finished cabinet">

1. Look through the [3D guide](https://sirsnipesalot.github.io/homelab-hutch/guide/#build). It has 48 steps, and you can turn, play and tick off each one. It also works offline: unpack [`guide/homelab-hutch-3d-guide-offline.zip`](guide) and open the file in a browser.
2. Order the parts from the [parts list](PARTS.md).
3. Build the bare frame. It needs no printed part.
4. Print files 22 and 01 and try them on the frame. The first one holds a cover plate that clicks into the frame, the second one is a side panel. If they fit, print the rest.

## Files

The same files are on [Printables](https://www.printables.com/model/1974795), sorted into numbered folders with print notes.

| Folder | What is in it |
|---|---|
| [`print`](print) | Three project files for Bambu Studio and OrcaSlicer, with everything laid out and set up. PETG, 0.2 mm layers, no supports |
| [`print/single-beds`](print/single-beds) | The same prints, one file each |
| [`print/for-250x210-beds`](print/for-250x210-beds) | For a bed of 250 × 210 mm, for example a Prusa MK4. These take the place of the files with the same number |
| [`stl`](stl) | Every part on its own, the way it lies on the bed, and covers for common NAS boxes |
| [`cad/parts`](cad/parts) | A STEP file of every printed part, both boards and the door sheets |
| [`cad/whole-cabinet`](cad/whole-cabinet) | The complete cabinet with every bar and screw as a STEP file: clear door, mesh door, on wheels, for a wall |
| [`cad/dxf`](cad/dxf) | The two boards and the door sheet for a laser cutter or a CNC router |
| [`guide`](guide) | The 3D guide for offline use |
| [`docs`](docs) | The website and the PDF |
| [`data`](data) | The devices of the fit tool and where their sizes come from |

## Desk, wheels or wall

![The cabinet on a desk, on wheels and on a wall](docs/pictures/desk-wheels-wall.jpg)

Four printed feet with rubber pads, four printed corner plates with swivel wheels, or four long screws through the back bars into wooden studs, at most 41 cm apart.

## Help with it

Photos of a finished cabinet, corrections and new parts are all welcome. These would help the most:

- Photos of a finished one, and what you would do differently.
- A version 22 mm taller, so a Synology, QNAP, Asustor or UGREEN NAS fits under the patch panel.
- Mounts for more routers and switches.
- A top panel that carries a fan.
- The router mount, switch mount, patch panel and NAS cover with slots for M6 screws, for rails sold in Europe.

[CONTRIBUTING.md](CONTRIBUTING.md) says how. Show your build in the [discussions](https://github.com/SirSnipesalot/homelab-hutch/discussions), or post it on [Printables](https://www.printables.com/model/1974795).

## Before you use it

The strength figures in the guide are computer estimates, not tests of a real cabinet. With the gear in it, it weighs about 30 kg. Have someone who knows this kind of work check the design and your build, above all for a wall. PETG and plywood burn, so have a smoke detector in the room. You build and use it at your own risk.

## Licence

Homelab Hutch by SirSnipesalot is licensed under [CC BY-NC-SA 4.0](LICENSE). In plain words:

- **You may** build it, change it and share it, as long as you name SirSnipesalot and link to this project.
- **What you share** has to carry the same licence.
- **You may not** make money with it. That covers selling the files, the prints, kits or finished cabinets, and using it in a business. For that you need a separate licence from me: [ask me here](https://github.com/SirSnipesalot/homelab-hutch/issues/new?template=4-licence.yml).

The website uses the font IBM Plex Sans, which has [its own licence](docs/fonts/OFL.txt). The router and the switch in the pictures are Ubiquiti's own 3D models, and the CAD files have plain stand-ins in their place. Product and company names belong to their owners. This project has nothing to do with them.
