process.env.APP_ENV = 'production';
process.env.NODE_ENV = 'production';
if (!process.argv.includes('--production')) process.argv.push('--production');
await import('./dev.js');
