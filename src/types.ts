export interface Position { name: string; }
export interface Player { id: number | string; name: string; realTeam?: string; rank?: number; positions?: Position[]; }
export interface Bid {
  player: Player;
  amount: number;
  team?: string;
  teamId?: number | string;
  secondsRemaining?: number;
  state?: 'available' | 'new' | 'updated' | 'expiring' | 'expired';
  expires?: string;
}
export interface RosteredPlayer { cost: number; player: Player; }
export interface Team {
  id: number | string;
  name: string;
  budget: number;
  commissioner?: boolean;
  roster?: RosteredPlayer[];
  statistics?: { adds?: number; maxBid?: number; rosterSize?: number };
}
export interface League { draftStatus?: string; paused?: boolean; teams?: Team[]; }
export interface KeeperSlot { minYears: number; maxYears: number; contracts: number; }
export interface KeeperContractType { type: string; minYears: number; maxYears: number; contracts: number; }
export interface KeeperSettings { increase: number; locked: boolean; slots: KeeperSlot[]; faPrices: Record<string, number>; }
export interface KeeperContract {
  type: string;
  totalYears: number;
  yearsLeft: number;
  currentCost: number;
  broken: boolean;
  penalty?: number | null;
  locked: boolean;
}
export interface KeeperTag { type: 'F' | 'T'; cost: number; locked: boolean; }
export interface KeeperPlayer {
  player: Player;
  price: number;
  cost: number;
  contract?: KeeperContract | null;
  tag?: KeeperTag | null;
  yearCosts: number[];
  tagCosts: Record<string, number>;
  tagEligible: boolean;
}
export interface KeeperTeamView {
  available: boolean;
  teamId: number;
  teamName?: string;
  locked: boolean;
  settings?: KeeperSettings;
  contractTypes: KeeperContractType[];
  players: KeeperPlayer[];
}
