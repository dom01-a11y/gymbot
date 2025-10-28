import { Client, GatewayIntentBits, EmbedBuilder } from 'discord.js';
import { db } from './db.js';
import { Points, resolveCategory, extractMinutes, parseMacros } from './points.js';

function getConfig(key){ return db.prepare('SELECT value FROM config WHERE key=?').get(key)?.value; }
function setConfig(key,v){ db.prepare('INSERT INTO config (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run(key,v); }

export async function startBot(){
  const client = new Client({ intents:[GatewayIntentBits.Guilds,GatewayIntentBits.GuildMessages,GatewayIntentBits.MessageContent]});
  client.once('ready',()=> console.log(`🤖 Logged in as ${client.user.tag}`));
  client.on('messageCreate', async (message)=>{
    if (message.author.bot) return;
    const content = message.content || '';

    // Commands
    if (content.startsWith('!')){
      const [cmd] = content.slice(1).trim().split(/\s+/);
      if (cmd==='setup'){ setConfig('FITNESS_CHANNEL_ID', message.channel.id); await message.reply('✅ This channel is now your Fitness Channel.'); return; }
      if (cmd==='help'){ await message.channel.send('Post a **photo** + hashtag to earn points. Outdoor gets 20 pts with `30m`+ in caption. Macros must include `P: C: F:`. Commands: !setup !help !points !leaderboard !cooldown !season'); return; }
      if (cmd==='points'){ const row=db.prepare('SELECT points FROM users WHERE user_id=?').get(message.author.id); await message.reply(`You have **${row?.points||0}** points.`); return; }
      if (cmd==='leaderboard'){ const rows=db.prepare('SELECT username,points FROM users ORDER BY points DESC LIMIT 10').all(); const t=rows.map((r,i)=>`${i+1}. **${r.username||'User'}** — ${r.points||0} pts`).join('\n')||'No data yet.'; await message.channel.send(`**Leaderboard**\n${t}`); return; }
      if (cmd==='cooldown'){ await message.channel.send('Cooldowns: training ~6h, rest/recovery ~24h. Mealprep/macros once per day. Outdoor 20 pts needs ≥30m.'); return; }
      if (cmd==='season'){ await message.channel.send('Season = calendar month. View dashboard for details.'); return; }
    }

    // Auto count posts in fitness channel
    const fitnessId = getConfig('FITNESS_CHANNEL_ID') || process.env.FITNESS_CHANNEL_ID;
    if (!fitnessId || message.channel.id !== fitnessId) return;
    const hasImage = message.attachments?.some(a => (a.contentType||'').startsWith('image/'));
    if (!hasImage) return;

    const catInfo = resolveCategory(content);
    if (!catInfo) return;

    let pts = 0;
    if (catInfo.cat==='outdoor'){ const mins=extractMinutes(content); pts = (mins && mins>=30)? Points.outdoor_full : Points.outdoor_base; }
    else { pts = Points[catInfo.cat] || 0; }
    if (catInfo.cat==='macros'){ const m=parseMacros(content); if(!m){ await message.reply('📊 Include `P: C: F:` e.g. `P:30 C:45 F:15`'); return; } }

    const uid=message.author.id; const uname=message.author.globalName||message.author.username; const avatar=message.author.displayAvatarURL?.()||null;
    db.prepare('INSERT INTO posts (user_id,timestamp,category,subtype,points_awarded) VALUES (?,?,?,?,?)').run(uid, Date.now(), catInfo.cat, null, pts);
    db.prepare('INSERT INTO users (user_id,username,avatar_url,points) VALUES (?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET username=excluded.username, avatar_url=excluded.avatar_url, points=users.points+excluded.points').run(uid, uname, avatar, pts);

    const embed=new EmbedBuilder().setTitle(`Counted: ${catInfo.cat}`).setDescription(`${message.author} earned **${pts}** points.`).setTimestamp();
    await message.channel.send({ embeds:[embed] });
  });
  if (!process.env.BOT_TOKEN) throw new Error('BOT_TOKEN not set'); await client.login(process.env.BOT_TOKEN);
}