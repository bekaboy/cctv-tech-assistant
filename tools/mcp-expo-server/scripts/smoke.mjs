import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const transport = new StdioClientTransport({
  command: process.execPath,
  args: [path.join(here, '../dist/index.js')],
});

const client = new Client({ name: 'cctv-expo-smoke', version: '0.0.0' });
await client.connect(transport);

const { tools } = await client.listTools();
const names = tools.map(tool => tool.name).sort();
const expected = [
  'expo_project_status',
  'list_evidence',
  'list_screens',
  'navigation_status',
  'read_screen',
];

if (JSON.stringify(names) !== JSON.stringify(expected)) {
  throw new Error(`Unexpected tools: ${names.join(', ')}`);
}

const status = await client.callTool({ name: 'expo_project_status', arguments: {} });
const statusText = status.content?.[0]?.text ?? '';
if (!statusText.includes('cctv-tech-assistant')) {
  throw new Error('Project status did not return the app slug.');
}

const screens = await client.callTool({ name: 'list_screens', arguments: {} });
const screensText = screens.content?.[0]?.text ?? '';
if (!screensText.includes('TodayScreen.tsx')) {
  throw new Error('Screen list did not include TodayScreen.tsx.');
}

const screen = await client.callTool({
  name: 'read_screen',
  arguments: { file: 'TodayScreen.tsx' },
});
const screenText = screen.content?.[0]?.text ?? '';
if (!screenText.includes('Today')) {
  throw new Error('Screen read did not return TodayScreen source.');
}

const traversal = await client.callTool({
  name: 'read_screen',
  arguments: { file: '../App.tsx' },
});
if (!traversal.isError) {
  throw new Error('Path traversal was not rejected.');
}

const evidence = await client.callTool({ name: 'list_evidence', arguments: {} });
const evidenceText = evidence.content?.[0]?.text ?? '';
if (!evidenceText.includes('en-100-light.png')) {
  throw new Error('Evidence list did not include the light screenshot.');
}

const navigation = await client.callTool({ name: 'navigation_status', arguments: {} });
const navigationText = navigation.content?.[0]?.text ?? '';
if (!navigationText.includes('navigationImplemented')) {
  throw new Error('Navigation status did not return its flags.');
}

await client.close();
console.log(`SMOKE OK: tools=${names.length}, screens=TodayScreen.tsx, traversal=rejected`);
