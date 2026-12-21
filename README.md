# 🛡️ Cyber Defense HQ

**Cyber Defense HQ** is an interactive Junior Cyber Defense Lab designed for desktop browsers and iPads, featuring:

- **SOC Defense Lab:** Hands-on stations including Incident Radar, Packet Firewall, Password Armor, Cipher Wheel, Morse Telegraph, Binary Bit Lab, Encoding Vault, and Symbol Codebreaker.
- **Cyber Academy:** Interactive cybersecurity lessons with guided audio.
- **Terminal Quest:** Kid-friendly virtual terminal missions.
- **Agent HQ:** Ranks, unlockable badges, and live customization for Agent Name, HQ Title, Subtitle, and Logo.

---

## Need Step-by-Step Setup Instructions (Including iPad Access)?

👉 **Read the [Beginner's Setup Guide](SETUP_GUIDE.md)** for a plain-English walkthrough covering:
- Downloading and installing **Node.js** on Windows or Mac
- Starting the app on your home computer
- Opening the web interface on an **iPad** (and adding it to the iPad Home Screen)
- Troubleshooting Wi-Fi and firewall issues

---

## Quick Start (For Developers)

Requires **Node.js 20.19+** (or **22+ LTS**).

```bash
npm install
npm run dev
```

The Vite dev server binds to `0.0.0.0` (configured in `vite.config.js`), so it prints both a `Local` URL (`http://localhost:5173/`) and a `Network` URL (`http://<your-lan-ip>:5173/`) that can be opened directly from an iPad on the same Wi-Fi network.

### Other Commands

- `npm run build` — Build a production bundle into `dist/`
- `npm run preview` — Preview the production build locally
- `npm run lint` — Run Oxlint checks

---

## Disclaimer

This project is provided strictly as an **educational tool** for learning and experimentation. It is provided **"as is"** without any guarantees or warranties of any kind, express or implied. **Use and run it at your own risk** — the author is not responsible or liable for any issues, data loss, or damages resulting from running, modifying, or relying on this software.

## License

Licensed under the [PolyForm Noncommercial License 1.0.0](LICENSE) (non-commercial use only).
