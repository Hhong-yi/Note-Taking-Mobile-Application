# Tired Note-Taking App

A React Native note-taking application built with Expo. The project includes an Express REST API and a SQLite database.

## Requirements

Install the following before starting:

- [Node.js](https://nodejs.org/)
- npm
- [Expo Go](https://expo.dev/go) on your Android or iOS phone

## Installation

Open a terminal in the project folder and install the frontend dependencies:

```bash
npm install
```

Install the REST API dependencies:

```bash
cd RESTAPI
npm install
cd ..
```

## Start the project

The backend and frontend must run in separate terminals.

### 1. Start the REST API

In the first terminal, run:

```bash
npm run server
```

The REST API will start at:

```text
http://localhost:5000
```

### 2. Start the Expo app

In a second terminal, run:

```bash
npm start
```

Scan the displayed QR code with Expo Go to open the app on a phone.

To open the app using an Android emulator instead, run:

```bash
npm run android
```
