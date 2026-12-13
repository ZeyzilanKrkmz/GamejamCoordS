import { createApp } from "./app";

createApp().then((app) => app.listen(Number(process.env.API_PORT ?? 4000), "0.0.0.0"));
