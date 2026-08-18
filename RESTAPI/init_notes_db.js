const sqlite3 = require('sqlite3').verbose();

// Open or create the database file
const db = new sqlite3.Database('mynotes.sqlite');

db.serialize(() => {
  // Drop table if it exists to start fresh
  db.run('DROP TABLE IF EXISTS notes');

  // Create the notes table
  // SQLite uses INTEGER (0/1) for Boolean values like isFavorite and isSecure
  db.run(`
    CREATE TABLE notes(
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      date INTEGER NOT NULL,
      isFavorite INTEGER DEFAULT 0,
      isSecure INTEGER DEFAULT 0,
      folderId TEXT
    )
  `);

  // Prepare the insert statement
  const stmt = db.prepare(`
    INSERT INTO notes(title, content, date, isFavorite, isSecure, folderId)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  // Insert sample data for testing
  const now = Date.now();
  stmt.run('First Note', 'This is a test note content.', now, 0, 0, null);
  stmt.run('Meeting Minutes', 'Remember to discuss the project budget.', now, 1, 0, 'work_01');
  stmt.run('Secret Diary', 'This note is hidden from the home screen.', now, 0, 1, null);

  stmt.finalize();
});

db.close((err) => {
  if (err) {
    return console.error(err.message);
  }
  console.log('Database initialized successfully! "mynotes.sqlite" created.');
});