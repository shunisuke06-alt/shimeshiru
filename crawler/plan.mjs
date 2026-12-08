// 企業数から巡回ジョブの数を決める。企業が増えればジョブも自動で増える
import fs from 'node:fs';
import { CONFIG, DATA_FILE } from './lib/config.mjs';

const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
const targets = data.companies.filter((c) => !(c.crawl && c.crawl.skip));
const shards = Math.max(1, Math.ceil(targets.length / CONFIG.companiesPerShard));
const matrix = { shard: Array.from({ length: shards }, (_, i) => i) };

console.log(`巡回対象 ${targets.length}社 → ${shards}ジョブ`);
if (process.env.GITHUB_OUTPUT) {
  fs.appendFileSync(process.env.GITHUB_OUTPUT, `matrix=${JSON.stringify(matrix)}\nshards=${shards}\ncount=${targets.length}\n`);
}
