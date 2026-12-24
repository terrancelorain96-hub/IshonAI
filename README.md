# ISHON AI — Personal Assistant

A private, installable web app starter for plantation work, office documents, calculations, career support, research and personal planning.

## What is included
- Responsive interface for iPhone, Android, tablet and laptop
- Chat interface connected to the OpenAI Responses API through a server
- Workspaces and starter prompts for common tasks
- Creative Studio for movie concepts, scripts, storyboards and AI video prompt preparation
- Prompt controls for video type, duration, style and aspect ratio
- Export conversation to a text file
- Progressive Web App manifest and service worker
- API key kept on the server (not exposed in browser code)

## What you need
- A computer with Node.js 18 or newer
- An OpenAI API key and API billing/credits
- Internet access for AI responses

The API key is separate from a ChatGPT subscription. API usage may incur charges.

## Run locally
1. Extract this ZIP.
2. Open a terminal in the extracted `ishon-ai` folder.
3. Copy `.env.example` to `.env`.
4. Open `.env` and replace `your_api_key_here` with your API key. Keep this file private; never share it or upload it.
5. Set `OPENAI_MODEL` to a model available to your API account if the default is not enabled for your account.
6. Run `npm start`.
7. Open `http://localhost:3000`.

## Install on your phone
To install it as an app, first deploy the project to a hosting provider that supports a Node.js server and HTTPS. Add `OPENAI_API_KEY`, `OPENAI_MODEL` and `PORT` as server environment variables in the hosting dashboard. Do not put the API key in frontend files.

- **iPhone:** Open the secure website in Safari → Share → Add to Home Screen.
- **Android:** Open the secure website in Chrome → menu → Install app / Add to Home screen.
- **Laptop:** Use the browser's Install option when available.

## Privacy and limitations
- Conversation history currently exists only in the open browser tab; it is not synced across devices or stored in a database.
- Do not enter confidential employee, financial, medical or company information unless you have permission and have reviewed the provider and hosting privacy terms.
- The service worker caches the app shell, not AI conversations. AI requires an internet connection.
- This starter does not yet include user accounts, multi-device sync, document uploads, Excel editing, voice, or team administration.
- The Creative Studio does not render video itself. Actual video generation requires integration with a compatible video provider and that provider's API credentials, terms and usage budget. Image, audio and music generation likewise require their own supported integrations; prompt preparation is included, but those external generation services are not automatically connected.
- Add authentication, rate limiting, HTTPS, backups and a privacy review before exposing the app publicly or using it for company data.

## Troubleshooting
- “AI setup required”: create `.env` from `.env.example`, add the API key and restart.
- Model error: set `OPENAI_MODEL` to a model available to your API account.
- Port in use: change `PORT` in `.env`.


## Final deployment checklist
- [ ] Set `OPENAI_API_KEY` as a private server environment variable.
- [ ] Set `OPENAI_MODEL` to a model enabled for your API account.
- [ ] Use a hosting provider that runs Node.js and supports HTTPS.
- [ ] Add a login/authentication layer before private or public multi-user deployment.
- [ ] Configure rate limits and spending limits for the API key.
- [ ] Test the app on Safari iPhone and Chrome/Edge desktop after deployment.
