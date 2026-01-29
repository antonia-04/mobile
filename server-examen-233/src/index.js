const Koa = require('koa');
const app = new Koa();
const server = require('http').createServer(app.callback());
const WebSocket = require('ws');
const wss = new WebSocket.Server({server});
const Router = require('koa-router');
const cors = require('koa-cors');
const bodyparser = require('koa-bodyparser');

app.use(bodyparser());
app.use(cors());

// Delay artificial pentru realism
app.use(async (ctx, next) => {
  await new Promise(resolve => setTimeout(resolve, 300 + Math.random() * 700));
  await next();
});

const categories = ["Electronics", "Clothing", "Home", "Toys", "Books"];
const zones = ["Zone A", "Zone B", "Zone C", "Zone D"];

// Generare 100 de pachete
let packages = Array.from(Array(100).keys()).map(id => ({
  id: id + 1,
  code: `PKG-${1000 + id}`,
  name: `${categories[id % 5]} Item #${id}`,
  category: categories[id % 5],
  zone: zones[id % 4],
  status: 'pending' // pending, cancelled, shipped
}));

const broadcast = (data) => {
  console.log('broadcast', data);
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(data));
    }
  });
};

wss.on('connection', ws => {
  console.log('Client connected');
  ws.send(JSON.stringify({ type: 'connected', message: 'Ready for updates' }));
});

// SIMULATOR
// Serverul anuleaza pachete random pentru a testa reactia clientului
setInterval(() => {
    const active = packages.filter(p => p.status === 'pending');
    if (active.length > 0) {
      const target = active[0];
      target.status = 'cancelled';
      console.log(`[BOT] Package ${target.code} CANCELLED by system.`);
      broadcast({ type: 'packageCancelled', code: target.code });
    }
}, 5000);

const router = new Router();

// 1. GET Paginat & Search
router.get('/packages', ctx => {
    const page = parseInt(ctx.query.page) || 1;
    const limit = parseInt(ctx.query.limit) || 20;
    const q = ctx.query.q ? ctx.query.q.toLowerCase() : '';

    let filtered = packages.filter(p => p.status === 'pending'); // Doar cele active se pot lua

    if (q) {
        filtered = filtered.filter(p => 
            p.name.toLowerCase().includes(q) || 
            p.code.toLowerCase().includes(q)
        );
    }

    const start = (page - 1) * limit;
    const end = start + limit;
    const result = filtered.slice(start, end);

    ctx.body = {
        data: result,
        total: filtered.length,
        page,
        limit,
        hasMore: end < filtered.length
    };
});

// 2. GET Single (pentru detalii extra daca e nevoie)
router.get('/package/:code', ctx => {
    const p = packages.find(x => x.code === ctx.params.code);
    if (p) ctx.body = p;
    else ctx.status = 404;
});

// 3. SYNC (Upload changes)
router.post('/sync', ctx => {
    const { code } = ctx.request.body;
    const p = packages.find(x => x.code === code);
    
    if (!p) {
        ctx.status = 404;
        ctx.body = { error: 'Package not found' };
        return;
    }

    if (p.status === 'cancelled') {
        ctx.status = 409; // Conflict
        ctx.body = { error: 'Package was cancelled by system' };
        return;
    }

    p.status = 'shipped';
    console.log(`[API] Package ${code} marked as SHIPPED`);
    ctx.body = { success: true, status: 'shipped' };
});

app.use(router.routes());
app.use(router.allowedMethods());

server.listen(3000);
console.log("Warehouse Server running on port 3000");
