const required = ['MONGODB_URI'];
const missing = required.filter((name) => !process.env[name]);

if (missing.length > 0) {
  console.error(`Missing required environment variables: ${missing.join(', ')}`);
  process.exit(1);
}

const port = Number(process.env.PORT || 3000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error('PORT must be a number between 1 and 65535');
  process.exit(1);
}

export const config = Object.freeze({
  mongoUri: process.env.MONGODB_URI,
  port,
  nodeEnv: process.env.NODE_ENV || 'development',
});