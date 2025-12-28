# Geoposition App

A Python Flask web application for mapping oil well and seismic data locations.

## Features
- **Interactive Map**: Built with Leaflet.js and OpenStreetMap.
- **Geocoding Support**: Input standard Latitude/Longitude coordinates.
- **Data Persistence**: Saves locations to a local SQLite database.
- **Data Categories**: Distinguish between Oil Wells, Seismic Data, and others.
- **Debug View**: Inspect the raw data in a tabular format.

## Prerequisites
- Python 3.8+
- pip (Python package manager)

## Installation

1. Clone or download this repository.
2. Navigate to the project directory:
   ```bash
   cd geoposition_app
   ```
3. Install the required dependencies:
   ```bash
   pip install -r requirements.txt
   ```

## Usage

1. Start the application:
   ```bash
   python app.py
   ```
2. Open your web browser and navigate to:
   [http://127.0.0.1:5000](http://127.0.0.1:5000)

## How to Debug
- Visit [http://127.0.0.1:5000/debug](http://127.0.0.1:5000/debug) to see all stored data points in a table.
