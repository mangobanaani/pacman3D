# PakMan 3D

![PakMan 3D Screenshot](screenshot.png)

A 3D Pac-Man style game built with React, Three.js, and TypeScript.

## Features

- Classic maze gameplay in 3D
- Four ghosts with Roomba-style AI movement
- Power pellets for speed boost
- Camera rotation and zoom controls
- Retro demoscene-style animated title
- Multiple levels with increasing difficulty

## Controls

- **WASD** - Move Pac-Man (camera-relative)
- **Arrow Left/Right** - Rotate camera
- **Arrow Up/Down** - Zoom in/out

## Development

### Prerequisites

- Node.js 22+
- npm

### Setup

```bash
npm install
npm run dev
```

### Build

```bash
npm run build
```

### Test

```bash
npm test
```

### Docker

```bash
docker build -t pakman3d .
docker run -p 8080:80 pakman3d
```

## Tech Stack

- React 19
- Three.js
- TypeScript
- Vite
- bitecs (Entity Component System)

## License

Copyright (c) Mangobanaani 2026

This program is free software: you can redistribute it and/or modify it under the terms of the GNU General Public License as published by the Free Software Foundation, either version 3 of the License, or (at your option) any later version.

See [LICENSE](LICENSE) for details.
