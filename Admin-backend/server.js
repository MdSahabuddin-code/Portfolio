require('dotenv').config();

const connectDB = require('./src/config/db');
const app = require('./src/app');

const port = Number(process.env.PORT || 5002);

async function start() {
  await connectDB();
  app.listen(port, () => {
    console.log(`Admin API listening on port ${port}`);
  });
}

start().catch((error) => {
  console.error('Unable to start Admin API:', error.message);
  process.exit(1);
});
