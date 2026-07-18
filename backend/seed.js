// Creates a demo admin account. Run once with: node seed.js
const bcrypt = require('bcryptjs');
const { v4: uuid } = require('uuid');
const db = require('./db');

const email = 'admin@organicverify.dev';
const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);

if (existing) {
  console.log('Admin account already exists:', email);
} else {
  const id = uuid();
  const password_hash = bcrypt.hashSync('admin123', 10);
  db.prepare('INSERT INTO users (id, role, name, email, password_hash) VALUES (?,?,?,?,?)')
    .run(id, 'admin', 'Platform Admin', email, password_hash);
  console.log('Created admin account:');
  console.log('  email:', email);
  console.log('  password: admin123');
}
