# NOVA AI — Liquid Glass AI Workspace

A self-hostable AI assistant starter with an iPhone-inspired Liquid Glass interface, chat, image generation integration, and local persistent memory. It does **not** use Cloudflare.

## What is included
- Responsive React interface designed for mobile and desktop.
- Express backend; API keys remain on the backend, not in the browser.
- Chat integration through an OpenAI-compatible `/chat/completions` endpoint.
- Image generation integration through `/images/generations`.
- Local JSON memory store (`server/data/memory.json`).
- Health check at `/api/health`.
- GitHub-ready source and `.env.example`.

## Important truth about "complete AI"
This ZIP is a working application and integration layer, not a trained foundation model. To answer questions and generate images, connect a compatible AI provider and supply its API key. GitHub stores and versions the code; it does not continuously run the backend. Run the server on your Android phone with Termux or on a separate machine/server. No Cloudflare account is required.

## Run on Android with Termux
1. Install Termux from a trusted source and open it.
2. Install Node.js and Git:
   ```bash
   pkg update -y && pkg upgrade -y
   pkg install nodejs-lts git unzip -y
   ```
3. Extract the ZIP, then enter the project folder:
   ```bash
   unzip NOVA-AI.zip
   cd NOVA-AI
   ```
   If the extracted folder is elsewhere, use `cd` with that folder's actual path.
4. Install packages:
   ```bash
   npm install
   ```
5. Create your private environment file:
   ```bash
   cp .env.example .env
   nano .env
   ```
6. Add your provider details in `.env`:
   ```env
   AI_API_KEY=your_real_api_key
   AI_BASE_URL=https://api.openai.com/v1
   AI_CHAT_MODEL=gpt-4.1-mini
   AI_IMAGE_MODEL=gpt-image-1
   PORT=8787
   ```
   Save in nano with `CTRL+O`, Enter, then `CTRL+X`. Use models enabled for your provider/account; model access and image generation may require separate billing or permissions.
7. Start the app:
   ```bash
   npm run dev
   ```
8. Open Chrome on the same phone and visit:
   `http://127.0.0.1:5173`

Keep Termux running while using the app. Android may stop background processes to save battery.

## Production build
```bash
npm run build
npm start
```
Then open `http://127.0.0.1:8787`.

## Upload to GitHub
Create a new empty GitHub repository, then from this folder:
```bash
git init
git add .
git commit -m "Initial NOVA AI platform"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_NEW_REPO.git
git push -u origin main
```
Never commit `.env`; it is excluded by `.gitignore`. Do not put API keys in GitHub source files.

## API endpoints
- `GET /api/health`
- `POST /api/chat` with `{ "message": "...", "history": [] }`
- `POST /api/image` with `{ "prompt": "..." }`
- `GET /api/memory`
- `POST /api/memory` with `{ "text": "..." }`
- `DELETE /api/memory`

## Security and current limitations
- This initial version does not execute generated code, control your phone, browse arbitrary websites, or spawn unlimited autonomous agents. Those require separate, permissioned tools and sandboxed runners.
- The memory file is local to the machine running the backend. Back it up; do not commit private memory to a public repository.
- Do not expose port 8787 to the public internet without authentication, HTTPS, rate limits, and request-size controls.
- Treat generated code and instructions as untrusted until reviewed and tested.
