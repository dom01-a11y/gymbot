import express from 'express';
import { db } from './db.js';
import path from 'path'; import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url); const __dirname=path.dirname(__filename);
export async function startWeb(){
  const app = express();
  app.set('view engine','ejs'); app.set('views', path.join(__dirname,'../views'));
  app.get('/', (req,res)=> res.redirect('/leaderboard'));
  app.get('/leaderboard', (req,res)=>{
    const users = db.prepare('SELECT username, avatar_url, points FROM users ORDER BY points DESC LIMIT 50').all();
    res.render('leaderboard', { title:'FitnessBot — Leaderboard', users });
  });
  const port=parseInt(process.env.PORT||'3000',10);
  app.listen(port, ()=> console.log(`🌐 Web dashboard on http://localhost:${port}`));
}