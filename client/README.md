# MBVSV — Frontend

React 19 + Vite frontend for the **Virudhunagar Main Bazaar Viyabarigal Sangam** management
system. The production build is served by the backend (`../server.js`) at
<http://localhost:5050>.

## Commands

```bash
npm install      # install dependencies
npm run dev      # Vite dev server (API proxied to localhost:5050)
npm run build    # production build into dist/
npm run preview  # preview the production build
npm run lint     # ESLint
```

During development, start the backend (`npm start` in the repository root) and then run
`npm run dev` here. `/api` and `/uploads` are proxied to the backend automatically.
