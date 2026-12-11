import { History, Search, X } from 'lucide-react';
import { Avatar } from './Dialogs';
import { points, type Player } from './model';

export function RecentPlayers({players,onOpen,onClear,onSearch}:{players:Player[];onOpen:(player:Player)=>void;onClear:()=>void;onSearch:()=>void}) {
  return <section className="recent-players" aria-label="Recently viewed players">
    <div className="rail-heading"><h3><History size={17}/>Recently viewed</h3>{players.length>0&&<button className="icon-button" aria-label="Clear recent profiles" onClick={onClear}><X size={14}/></button>}</div>
    {players.length?<div className="recent-player-list">{players.map(p=><button key={p.uuid} onClick={()=>onOpen(p)} aria-label={`Reopen ${p.name} profile`}><Avatar player={p} size={32}/><span><b>{p.name}</b><small>{p.region} · {Object.keys(p.tiers).length} ranked modes</small></span><strong>{points(p)}<small>pts</small></strong></button>)}</div>:<div className="recent-player-empty"><p>Profiles you open will be kept here for your next visit.</p><button onClick={onSearch}><Search size={14}/>Find a player<kbd>/</kbd></button></div>}
    <small className="device-note">Saved on this device</small>
  </section>;
}
