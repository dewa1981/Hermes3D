// Capture the running demo (no page injection, fixture routes, or saved login).
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
const origin = process.env.OFFICE_BASE_URL || 'http://127.0.0.1:3210';
const roster = JSON.parse(await readFile(new URL('../src/lib/office/ano99-demo.json', import.meta.url)));
const out = new URL('../out/', import.meta.url);
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ ...(process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : {}), args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage'] });
try {
  for (const [kind, width, height] of [['desktop',1440,900],['mobile',390,844]]) {
    const ctx = await browser.newContext({ viewport:{width,height}, isMobile:kind==='mobile', hasTouch:kind==='mobile', deviceScaleFactor:1, locale:'id-ID' });
    const page = await ctx.newPage(); const errors = [];
    // The fallback intentionally has the same names. Verify a real agents.list response too.
    let liveRoster = [];
    page.on('websocket', socket => {
      if (!socket.url().endsWith('/api/gateway/ws')) return;
      const listRequests = new Set();
      socket.on('framesent', ({payload}) => {
        const frame = JSON.parse(String(payload));
        if (frame.method === 'agents.list') listRequests.add(frame.id);
      });
      socket.on('framereceived', ({payload}) => {
        const frame = JSON.parse(String(payload));
        if (frame.ok && listRequests.has(frame.id)) liveRoster = frame.payload.agents;
      });
    });
    page.on('pageerror', e => { errors.push(e.message); console.error('Browser:',e.message); });
    try {
      const res = await page.goto(origin+'/office', {waitUntil:'domcontentloaded', timeout:180_000});
      assert.equal(res.status(),200);
      await page.getByText('Demo terhubung',{exact:true}).waitFor({timeout:90_000});
      await page.locator('[data-office-map] canvas').waitFor({timeout:90_000});
      await page.waitForFunction(() => document.querySelectorAll('[data-office-agent]').length === 7);
      await page.evaluate(() => document.fonts.ready);
      const heading = page.getByRole('heading', {name:'ANO99 Virtual Office',exact:true});
      for (const el of [heading, page.getByText('Kantor Virtual Tim AI Ano99 Group',{exact:true}), ...roster.flatMap(a => [page.locator(`[data-office-agent="${a.id}"]`).getByText(a.name,{exact:true}),page.locator(`[data-office-agent="${a.id}"]`).getByText(a.role,{exact:true})])]) {
        const box = await el.boundingBox();
        assert.ok(box && box.y>=0 && box.y+box.height<=height && box.x>=0 && box.x+box.width<=width, `Tidak masuk viewport: ${el}`);
        assert.ok(await el.evaluate(e=>{ const b=e.getBoundingClientRect(); const hit=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2); return hit===e || e.contains(hit); }),`Tertutup: ${el}`);
      }
      await page.waitForTimeout(650); // let the first complete game frame be painted
      assert.deepEqual(liveRoster.map(({id,name,role})=>({id,name,role})), roster.map(({id,name,role})=>({id,name,role})));
      assert.deepEqual(errors, []);
      const png = await page.screenshot({path:new URL(`office-${kind}.png`,out).pathname, fullPage:false});
      assert.equal(png.readUInt32BE(16),width); assert.equal(png.readUInt32BE(20),height);
      console.log(`${kind}: ${width}×${height}, ${png.byteLength} bytes; live gateway, map and all 7 name/role pairs in viewport.`);
    } catch (error) { console.error((await page.locator('body').innerText()).slice(0,2200)); throw error; }
    finally { await ctx.close(); }
  }
} finally { await browser.close(); }
