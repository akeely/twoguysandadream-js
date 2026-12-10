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
