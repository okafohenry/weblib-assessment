export interface Server {
  id: string;
  serial: string;
  name: string;
  assetName: string;
  version: string;
  serverType: 'VM' | 'BareMetal' | 'Container' | string;
  license: 'GPL' | 'Enterprise' | 'Trial' | string;
  hardware: 'x86' | 'ARM' | string;
  status: 'Running' | 'Stopped' | 'Warnings';
  warningsCount: number;
  lastCommDate: Date;
}
