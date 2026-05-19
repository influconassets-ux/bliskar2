const https = require('https');

const url = 'https://res.cloudinary.com/dpjcwbxhp/image/upload/v1777353569/blikzr_profiles/fnamfpvgqq8fn2jxb0o5.jpg';

https.get(url, (res) => {
  console.log(`Status Code: ${res.statusCode}`);
  console.log('Headers:', res.headers);
  process.exit(0);
}).on('error', (e) => {
  console.error(e);
  process.exit(1);
});
