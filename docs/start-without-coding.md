# Start without coding

Build your portfolio on your own computer. You do not type commands.

## 1. Get the files

1. Open the PortfolioForge page on GitHub.
2. Click the green **Code** button, then **Download ZIP**.
3. Unzip it. On Windows: right-click the zip, **Extract All**. Move the unzipped folder somewhere you will find it, such as Documents.

## 2. Install Node.js once

PortfolioForge needs Node.js 22.12 or newer. If you do not have it, the start file opens https://nodejs.org/ for you. Install the **LTS** version, then start again.

## 3. Double-click the start file in the folder

| Computer | File                                                                                              |
| -------- | ------------------------------------------------------------------------------------------------- |
| Windows  | `start-windows.bat`                                                                               |
| Mac      | `start-mac.command`                                                                               |
| Linux    | `start-linux.sh` (from a file manager that runs scripts, or in a terminal: `bash start-linux.sh`) |

The first run installs what the builder needs and takes a few minutes. Later runs are fast. The first time the page opens in the browser it can take up to a minute while the builder compiles; the tab stays blank until then.

If pnpm 12.5.1 is missing, the start file installs it for the whole computer (with corepack or `npm install -g`) and says so first.

## What you see

A black window with text scrolling, then your browser opens the builder at http://127.0.0.1:3200. Keep the black window open while you work. Close it to stop.

## If it fails

- **Windows: "Windows protected your PC" (SmartScreen).** Click **More info**, then **Run anyway**.
- **Mac: "cannot be opened because it is from an unidentified developer".** Right-click the file, choose **Open**, then **Open** again.
- **Mac: "permission denied".** Open Terminal, type `chmod +x ` (with a space), drag the file into the window, press Return.
- **"Node.js is missing or too old".** Install the LTS version from https://nodejs.org/ and start again.
- **"Port 3200 is already in use".** PortfolioForge may already be running: open http://127.0.0.1:3200. Otherwise close the program that uses the port.
- **The install stops with an error.** Check your internet connection and start again. If it repeats, copy the text from the window into a new issue on the GitHub page.
