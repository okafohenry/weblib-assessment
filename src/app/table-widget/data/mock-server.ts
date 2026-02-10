import { Server } from "./mock-server.definition";

export const MOCK_SERVERS: Server[] = Array.from({ length: 40 }, (_, i) => ({
  id: crypto.randomUUID(),
  serial: `SRV-${1000 + i}`,
  name: `Server-${i + 1}`,
  assetName: ['Paris-1', 'Paris-2', 'Berlin-1'][i % 3],
  version: ['1.0', '1.1', '2.0'][i % 3],
  serverType: ['VM', 'BareMetal', 'Container'][i % 3],
  license: ['GPL', 'Enterprise', 'Trial'][i % 3],
  hardware: ['x86', 'ARM'][i % 2],
  status: i % 5 === 0 ? 'Warnings' : 'Running',
  warningsCount: i % 5 === 0 ? Math.floor(Math.random() * 5) + 1 : 0,
  lastCommDate: new Date(Date.now() - i * 86400000),
}));