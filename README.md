# AuraStream
### An Experimental Spatial-Audio Interface for Web Accessibility

AuraStream is an experimental Chrome extension prototype exploring how spatial audio can help users understand and navigate webpage structures through sound.

The project investigates an alternative interaction layer in which webpage elements are represented through audio cues, with the goal of making visual webpage structure more accessible through non-visual interaction.

## Project Overview

Traditional web interfaces communicate much of their structure visually. AuraStream explores whether audio feedback can provide additional information about the type and position of webpage elements.

The prototype combines browser-based webpage element detection, keyboard-focus monitoring, and experimental audio generation.

## Core Features

- **Webpage Structure Detection:** Identifies headings, buttons, links, images, input fields, and navigation landmarks.
- **Keyboard Focus Detection:** Monitors keyboard-based focus changes across supported webpage elements.
- **Category-Based Audio:** Assigns different sound frequencies to detected element categories.
- **Stereo Audio Positioning:** Uses horizontal stereo panning to experiment with communicating an element's position.
- **Configurable Audio:** Provides controls for audio volume and spatial intensity.
- **Speech Output:** Includes an experimental option for spoken element labels using browser speech synthesis.
- **Extension Dashboard:** Provides a React-based interface for controlling available settings.

## Technology Stack

| Technology | Purpose |
|---|---|
| React | User interface |
| TypeScript | Application development |
| JavaScript | Browser interaction |
| Vite | Development and production builds |
| Chrome Extension Manifest V3 | Browser extension structure |
| Web Audio API | Audio generation and processing |
| StereoPannerNode | Horizontal stereo positioning |
| SpeechSynthesis API | Experimental spoken feedback |
| Chrome Storage API | Settings persistence |

## Architecture

AuraStream consists of two main components:

1. **Extension Popup:** A React and TypeScript dashboard for configuring audio settings.
2. **Content Script:** Detects supported webpage elements, monitors keyboard focus, and generates experimental audio feedback.

## Installation and Local Development

### Requirements
- Google Chrome
- Node.js and npm

### Setup

Clone the repository:

```bash
git clone https://github.com/Mridu3009/AuraStream.git
cd AuraStream
```

Install dependencies:

```bash
npm install
```

Build the project:

```bash
npm run build
```

### Load the Chrome Extension

1. Open `chrome://extensions` in Chrome.
2. Enable Developer mode.
3. Select **Load unpacked**.
4. Choose the project's `dist` folder.
5. Open the AuraStream extension from the Chrome toolbar.

## Research Motivation

AuraStream explores the intersection of human-computer interaction, accessibility, and auditory interface design.

The central design question is:

**Can webpage structure and spatial relationships be communicated through audio cues to support non-visual navigation?**

The project provides an early technical prototype for investigating this question.

## Current Limitations

AuraStream is an experimental prototype, not a production-ready accessibility tool.

- Audio feedback has not yet been reliably validated across different websites.
- Stereo positioning communicates horizontal direction rather than true three-dimensional spatial location.
- Webpage detection is based on selected HTML elements and does not capture every possible interface component.
- Keyboard exploration and screen-reader compatibility require further testing.
- No formal evaluation with blind or low-vision participants has been conducted.

AuraStream is intended to complement existing accessibility technologies, not replace established screen readers.

## Future Directions

- Improve focus-triggered audio reliability.
- Expand semantic webpage structure detection.
- Improve keyboard exploration of non-interactive elements.
- Evaluate compatibility with established screen readers.
- Conduct usability studies with blind and low-vision participants.
- Investigate more expressive spatial-audio representations.

## Author

**Mridu**

GitHub: https://github.com/Mridu3009

---

*AuraStream is an independent experimental project exploring accessible interaction design through auditory interfaces.*