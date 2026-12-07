import { publicEncrypt, randomBytes, createCipheriv, constants } from 'crypto';

// 一次性公钥（私钥只在本地临时目录，用完即删）
const pub = `
-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA4odcjWZ0f0RfUtWqagoH
IrO0pdUsg4LK23qbVBr4N/lIxBMD9rfOa005yemJ9ml1gPZ8znJIDZ2/iA7/2OeQ
bTdQTb0XME40aN5gseEdFJQ9EDHzON96NIXjTWZhxXfPgC5aqpp3GumKatmd1jAX
pbEr8GfmmzVAXSpGIaMNKB910Dg803dhNfS46OtJhopHx+tctXpkC+cq7PrT61De
+K3KjSIe4TVgC1kQGqDDhl+EG+a6XuXRYkxvu1/e/XghjrKw+NLKuPNwzZ5HjH7l
Hli3JruuFDmS4LnYs0rl/o/aCk/vcupjCeY2KlIVR3BI67QfF51mU7OifloYmLN9
lQIDAQAB
-----END PUBLIC KEY-----
`;

const secret = process.env.LICENSE_PRIVATE_KEY;
if (!secret) { console.error('missing LICENSE_PRIVATE_KEY'); process.exit(1); }

const aesKey = randomBytes(32);
const iv = randomBytes(12);
const cipher = createCipheriv('aes-256-gcm', aesKey, iv);
const ct = Buffer.concat([cipher.update(Buffer.from(secret, 'utf8')), cipher.final()]);
const tag = cipher.getAuthTag();
const wrapped = publicEncrypt(
  { key: pub, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' },
  aesKey
);

console.log('BUNDLE:' + JSON.stringify({
  w: wrapped.toString('base64'),
  i: iv.toString('base64'),
  t: tag.toString('base64'),
  c: ct.toString('base64'),
  len: secret.length
}));
