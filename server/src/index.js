import { createApp } from './server.js';

const port = Number(process.env.PORT || 3000);
const server = createApp().listen(port, () => {
  console.log('LinkForge listening on port ' + server.address().port);
});
