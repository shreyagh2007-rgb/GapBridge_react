# GapBridge – Public Facility Gap Detector (React)

## Run the project
1. Extract the ZIP file.
2. Open the `GapBridge_React` folder in VS Code.
3. Install Node.js if it is not already installed.
4. Open the VS Code terminal in this folder.
5. Run `npm install`.
6. Run `npm run dev`.
7. Open the local URL shown in the terminal (usually `http://localhost:5173`).

Keep an internet connection available for OpenStreetMap tiles and Google Fonts.

## Features
- React + Vite application.
- Community overview dashboard and summary counts.
- Interactive Leaflet map using the same OpenStreetMap tile layer, Bengaluru view, sample facility coordinates, marker colours and popups as the original project.
- Community report submission.
- Report status management: Open, In review and Resolved.
- Priority-area ranking.
- Stakeholder/partnership directory.
- Browser localStorage persistence for submitted reports and status changes.

## Technology
- React
- Vite
- CSS
- Leaflet.js
- OpenStreetMap map tiles
- Browser localStorage

## Important limitations
- Facility locations and reports are demonstration/sample data, not verified live civic data.
- New reports are stored only in the browser where they are submitted. There is no shared server, login system or central database.
- The priority score is an illustrative rule, not an official assessment.
- Listed organisations are stakeholder examples, not confirmed partners.

## Map preservation
The original map's center, zoom, OpenStreetMap tile URL, attribution, facility coordinates, marker colours and popup details have been retained in the React `MapView` component.
