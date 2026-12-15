# StudentScope frontend

The explorer loads attribute metadata and the full dataset into memory on entry. Select individual attributes or whole attribute types in the sidebar, then run a projection to request a two-dimensional UMAP embedding from the backend. The chart retains the last successful projection if a request fails.

After a projection is available, the histogram below it shows the distribution of a selected numerical attribute across the full dataset, independent of the projection selection. It reports the mean and population standard deviation of finite numerical values; missing or non-numerical values are excluded.

Run `npm install` to install dependencies, `npm run dev` to start the development server, and `npm run build` to create a production build.

The development server proxies `/api` requests to the backend at `localhost:8000`. Start the backend on that port before using the explorer. In Docker Compose, the frontend proxies requests to the `service` container instead.
