# BJJ Techniques Tree

Interactive tree visualization of Brazilian Jiu-Jitsu techniques, organized by category and color-coded by belt level.

## Prerequisites

- [Nix](https://nixos.org/) with flakes enabled
- [direnv](https://direnv.net/) (optional, for automatic shell activation)

## Setup

```sh
direnv allow   # activates the nix dev shell automatically
pnpm install
```

Or without direnv:

```sh
nix develop
pnpm install
```

## Development

```sh
pnpm dev       # start dev server at http://localhost:5173
pnpm build     # production build to dist/
pnpm preview   # preview production build
```

## Features

- Filterable by belt level (White through Black)
- Search across all techniques
- Hover tooltips with full technique names and belt info
