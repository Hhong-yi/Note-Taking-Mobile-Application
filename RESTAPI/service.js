const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');

const app = express();
const DB = 'mynotes.sqlite';

app.use(express.json());
app.use(cors());


function getRowAsDict(row) {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    date: row.date,
    isFavorite: row.isFavorite === 1,
    isSecure: row.isSecure === 1,  
    folderId: row.folderId
  };
}


app.get('/api/notes', (req, res) => {
  const db = new sqlite3.Database(DB);
  db.all('SELECT * FROM notes ORDER BY date DESC', [], (err, rows) => {
    if (err) return res.status(500).json(err);
    res.status(200).json(rows.map(getRowAsDict));
  });
  db.close();
});


app.put('/api/notes/:id', (req, res) => {
  if (!req.body) return res.sendStatus(400);

  const { title, content, isFavorite, isSecure, folderId } = req.body;
  const db = new sqlite3.Database(DB);

  const sql = `UPDATE notes SET title=?, content=?, isFavorite=?, isSecure=?, folderId=? WHERE id=?`;
  const params = [
    title, 
    content, 
    isFavorite ? 1 : 0, 
    isSecure ? 1 : 0, 
    folderId, 
    req.params.id
  ];

  db.run(sql, params, function (err) {
    if (err) return res.status(500).json(err);
    res.status(200).json({
      id: req.params.id,
      affected: this.changes, 
    });
  });
  db.close();
});

app.post('/api/notes', (req, res) => {
  if (!req.body) return res.sendStatus(400);

  const { title, content, date, isFavorite, isSecure, folderId } = req.body;
  const db = new sqlite3.Database(DB);

  const sql = `INSERT INTO notes(title, content, date, isFavorite, isSecure, folderId) VALUES (?, ?, ?, ?, ?, ?)`;
  const params = [title, content, date, isFavorite ? 1 : 0, isSecure ? 1 : 0, folderId];

  db.run(sql, params, function (err) {
    if (err) return res.status(500).json(err);
    res.status(201).json({
      id: this.lastID,
      affected: this.changes,
    });
  });
  db.close();
});


app.delete('/api/notes/:id', (req, res) => {
  const db = new sqlite3.Database(DB);
  db.run('DELETE FROM notes WHERE id=?', [req.params.id], function (err) {
    if (err) return res.status(500).json(err);
    res.status(200).json({ affected: this.changes });
  });
  db.close();
});

const PORT = 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running at http://0.0.0.0:${PORT}`);
});