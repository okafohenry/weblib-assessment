import { Server } from "../data/mock-server.definition";

export interface TableActionEvent {
  action:
    | 'OPEN_LOCAL_UI'
    | 'MOVE_SERVER'
    | 'CONNECT_REMOTE'
    | 'DEBUG_24H';
  targetRows: Server[];
}
