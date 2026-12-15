# StudentScope frontend

The explorer loads attribute metadata on entry. Select individual attributes or whole attribute types in the sidebar, then run a projection to request a two-dimensional UMAP embedding from the backend. The chart retains the last successful projection if a request fails.

Run `npm install` to install dependencies, `npm run dev` to start the development server, and `npm run build` to create a production build.

The development server proxies `/api` requests to the backend at `localhost:8000`. Start the backend on that port before using the explorer. In Docker Compose, the frontend proxies requests to the `service` container instead.
