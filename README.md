# pi-custom-ui

A compact, low-noise UI package for [pi](https://github.com/earendil-works/pi). It bundles a TUI extension and a standalone Tokyo Night Storm-derived theme.

## What it changes

- Replaces the startup help block with a centered π made from digits of pi
- Uses a borderless editor with a blue vertical rail
- Adds breathing room around the editor and footer
- Replaces the default multi-line footer with one compact row containing:
  - project path
  - Git branch
  - session name, when set
  - model and thinking level
  - context usage and context-window size
- Removes extension status clutter from the footer
- Renders submitted user messages as blue text without a background card
- Flattens tool output by removing status backgrounds and muting routine output
- Keeps syntax, Markdown, diff, warning, and error colors from Tokyo Night Storm

## Install

Install directly from GitHub:

```bash
pi install git:github.com/abdrakhmanovzh/pi-custom-ui
```

Then open `/settings` and select:

```text
tokyo-night-storm-clean
```

Restart pi once if the newly installed theme does not appear immediately.

## Local development

Clone the repository and install its local path:

```bash
git clone git@github.com:abdrakhmanovzh/pi-custom-ui.git
pi install /absolute/path/to/pi-custom-ui
```

Pi references local packages directly rather than copying them. Edit the source, then run `/reload` in pi to see extension changes. Theme changes usually hot-reload automatically.

## Structure

```text
pi-custom-ui/
├── src/index.ts
├── themes/tokyo-night-storm-clean.json
└── package.json
```

- `src/index.ts` implements the header, editor, and footer.
- `themes/tokyo-night-storm-clean.json` contains the standalone visual theme.
- `package.json` exposes both resources as a pi package.

## Requirements

- A recent version of pi with extension and package support
- A terminal with Unicode and true-color support

The header falls back to a compact `π` mark on terminals narrower than 48 columns.
