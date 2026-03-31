# MediInsight AI Frontend

The frontend is a React + TypeScript application that presents the full MediInsight AI experience, including document QA with citations, Groq-powered healthcare workflows, and environment-driven API integration.

## Features

- Healthcare landing page and product overview
- Imaging analysis workflow
- Wellness planning workflow
- Mental wellness support chat
- Document QA page for RAG-based answers
- Shared API config and route metadata helpers

## Scripts

- `npm start` runs the development server on port `3000`
- `npm test` runs the frontend tests
- `npm run build` creates a production build

## Environment

Set `REACT_APP_API_BASE_URL` if the backend is not available at `http://localhost:3001/api`.

## Notes

- The frontend uses the shared `buildApiUrl` helper for backend requests.
- Route-level metadata is handled with `useDocumentMetadata`.
- The document QA workflow calls `/api/rag/upload` and `/api/rag/query`.
