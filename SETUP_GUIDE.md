# Cyber Defense HQ — Beginner's Setup Guide

Welcome! This guide walks you step-by-step through setting up **Cyber Defense HQ** on a home computer (Windows or Mac) and opening it on an **iPad** over your home Wi-Fi.

No programming experience is needed — just follow the steps in order.

---

## What You Need Before Starting

- **A computer** (Windows PC or Mac) — this will run the app on your home network.
- **An iPad** connected to the **same Wi-Fi network** as the computer.
- **This project folder** saved on your computer.
  - *If you received this as a `.zip` file:* unzip it first!
    - **Windows:** Right-click the `.zip` file → click **Extract All...** → click **Extract**.
    - **Mac:** Double-click the `.zip` file and it will create a regular folder automatically.
  - Move the unzipped folder somewhere easy to find, like your **Desktop** or **Documents** folder.
- **An internet connection** for the first-time setup (to download Node.js and the app's required files).

---

## Step 1: Download and Install Node.js (One-Time Setup)

**Node.js** is a free, widely used tool that lets your computer run this web app locally. You only need to install it once.

1. On your computer, open your web browser and go to:
   **[https://nodejs.org/](https://nodejs.org/)**
2. Click the big green download button labeled **LTS** (Long-Term Support — for example, version 22 LTS or newer).
   > **Tip:** Always choose **LTS** (not "Current"). This app needs Node.js **20.19 or newer** (any recent LTS version works great).
3. Run the installer you just downloaded from your **Downloads** folder:
   - **On Windows:**
     1. Double-click the downloaded `.msi` file.
     2. Click **Next**, accept the license agreement, and keep clicking **Next** (leave all default checkboxes as they are).
     3. Click **Install**. If Windows asks *"Do you want to allow this app to make changes to your device?"*, click **Yes**.
     4. When it finishes, click **Finish**.
   - **On Mac:**
     1. Double-click the downloaded `.pkg` file.
     2. Click **Continue** through the steps and **Agree** to the license.
     3. Click **Install** (enter your Mac login password if prompted).
     4. Click **Close** when done.

---

## Step 2: Open a Terminal Inside the Project Folder

Next, you will open a small text window (called **Command Prompt** on Windows or **Terminal** on Mac) right inside the Cyber Defense HQ folder so you can type two short commands.

### On Windows (Easiest Way)
1. Open **File Explorer** and double-click into the unzipped project folder so you can see files like `package.json` and `README.md`.
2. Click once in the empty white space of the **address bar** at the top of the folder window (where it shows the folder path).
3. Type `cmd` and press **Enter**.
4. A black **Command Prompt** window will open, already pointed at the right folder!

> **Note for Windows users:** Using `cmd` (Command Prompt) is recommended over PowerShell because it avoids Windows script-permission popups.

### On Mac (Easiest Way)
1. Open **Finder** and locate the unzipped project folder (do not open it yet — just look at the folder icon).
2. Right-click (or two-finger tap on a trackpad) the folder icon.
3. Click **New Terminal at Folder** (on some Macs, look under **Services → New Terminal at Folder**).

*(Alternative Mac method: Press `Command + Space`, type `Terminal`, press **Enter**. In the Terminal window, type `cd ` with a space after it, drag the project folder from Finder and drop it onto the Terminal window, then press **Enter**.)*

### Quick Check: Make Sure Node.js Works
In the terminal window you just opened, type the following and press **Enter**:

```bash
node -v
```

You should see a version number like `v22.14.0` (the exact numbers may vary).
- If it says *"not recognized"* or *"command not found"*, close the terminal window, restart your computer, and repeat Step 2.

---

## Step 3: Install the App's Packages (One-Time Setup)

In that same terminal window, type:

```bash
npm install
```

and press **Enter**.

- Text will appear while your computer downloads the pieces the app needs. This usually takes **30 to 60 seconds**.
- Wait until it finishes and shows your blinking cursor again.
- *(Yellow "warn" messages are normal — you can safely ignore them.)*

You only have to do this step **once**!

---

## Step 4: Start Cyber Defense HQ

In the same terminal window, type:

```bash
npm run dev
```

and press **Enter**.

After a second or two, you will see something like this:

```text
  VITE v8.x.x  ready in 200 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: http://192.168.1.42:5173/
```

*(Your numbers in `192.168.1.42` will be different — that is your computer's home Wi-Fi address!)*

- **Windows Firewall popup?** The first time you run this on Windows, a **Windows Security Alert** may pop up asking whether to allow Node.js on your network. Make sure **Private networks** is checked and click **Allow access**. This is what lets your iPad connect.
- **Test it on your computer:** Open your web browser and go to `http://localhost:5173/` to see it running.
- **Keep the terminal window open!** As long as this window stays open and your computer stays awake, the web app is live.

### Stopping and Starting Later
- **To stop the server when you are done:** Click inside the terminal window and press `Ctrl + C` (same on Windows and Mac), or simply close the terminal window.
- **Next time you want to play:** You do **not** need to reinstall Node.js or run `npm install` again. Just open the terminal in the project folder (Step 2) and run `npm run dev`!

---

## Step 5: Access the Web Interface on Your iPad

1. **Check Wi-Fi:** Make sure your iPad is connected to the **exact same home Wi-Fi network** as your computer (not a "Guest" Wi-Fi network, and not cellular data).
2. **Look at the `Network:` address** printed in your computer's terminal window from Step 4. For example:
   ```text
   http://192.168.1.42:5173/
   ```
   - *Seeing more than one `Network:` line?* Pick the one that starts with `192.168.` (or `10.0.`). That is almost always your home Wi-Fi address.
3. **Open Safari on your iPad:**
   - Tap the address bar at the top of Safari.
   - Carefully type the **exact** `Network:` address from your computer, including `http://` at the start and `:5173` (or whatever port number your terminal showed) at the end.
   - **Important:** Make sure it starts with **`http://`** and **not** `https://` (no `s`).
   - Tap **Go**.
4. **If you see an "iPad Test View" toolbar at the top:**
   - The app includes a built-in iPad preview frame for desktop computers. On a real iPad, just tap the **✕** button in the top-right corner of that toolbar to switch to full screen — or add `?ipadPreview=1` to the end of the address (for example: `http://192.168.1.42:5173/?ipadPreview=1`) to skip the desktop frame automatically!

### Optional: Add an App Icon to Your iPad Home Screen
You can save Cyber Defense HQ right onto the iPad Home Screen so it launches full-screen like a real app:

1. With Cyber Defense HQ open in **Safari** on your iPad (at `http://<your-computer-ip>:5173/?ipadPreview=1`), tap the **Share** button (the square with an arrow pointing up, near the top-right).
2. Scroll down the menu and tap **Add to Home Screen**.
3. Tap **Add** in the top-right corner.

You will now see a **Cyber Defense HQ** icon on your iPad Home Screen!

> **Keep in mind:** Your computer still needs to be turned on with `npm run dev` running whenever you tap that icon. Also, if your home router ever assigns your computer a new IP address later, check the new `Network:` address in your terminal and update the bookmark.

### Bonus: Personalize It Right on the iPad
Once open, tap **Agent HQ** inside the app to customize the **Agent Name**, **HQ Title**, **Subtitle**, and **Logo** — all progress and settings are saved automatically on the iPad.

---

## Troubleshooting

### The iPad says "Safari cannot open the page" or keeps loading forever
Check these common causes one by one:
1. **Different Wi-Fi networks:** Make sure the computer and iPad are on the exact same Wi-Fi name (not a Guest network, and no VPN turned on).
2. **`https://` instead of `http://`:** Check Safari's address bar and make sure it says `http://` (no `s`) and includes the colon and port number at the end (like `:5173`).
3. **Computer firewall is blocking it:**
   - **Windows:** Open the Start menu → search **Allow an app through Windows Firewall** → click **Change settings** → find **Node.js JavaScript Runtime** → check the **Private** box → click **OK**.
   - **Mac:** Open **System Settings → Network → Firewall** (if turned on, click **Options...** and allow incoming connections for `node`).
4. **iPad Local Network permission:** If the iPad asks *"Allow Safari to find devices on local networks?"*, tap **Allow**.
5. **Computer fell asleep or terminal closed:** Wake up the computer and verify the terminal window is still running `npm run dev`.
6. **Multiple `Network:` addresses listed:** Try another `Network:` address shown in the terminal, or check your computer's Wi-Fi IP address directly:
   - **Windows:** **Settings → Network & internet → Wi-Fi → Hardware properties** → look for **IPv4 address**.
   - **Mac:** **System Settings → Wi-Fi → Details...** → look for **IP address**.
   - Then type `http://<that-IP-address>:5173` into Safari on the iPad.

### Windows shows red text saying "running scripts is disabled on this system"
You are in Windows PowerShell instead of Command Prompt. Close that window and use **Command Prompt** instead (in File Explorer, click the address bar, type `cmd`, and press **Enter**).

### Terminal says "Port 5173 is in use, trying another one..."
That's totally fine! Just look at the new number printed next to `Network:` (for example `:5174`) and use that number on your iPad.

### No sound or voice narration on the iPad
1. Make sure the iPad volume is turned up and **Silent Mode** (the bell icon in Control Center) is turned off.
2. Tap anywhere on the screen first — iPads require a tap before websites are allowed to play audio.
