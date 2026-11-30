"use client";

import { useRef, type ReactNode } from "react";
import { ArrowUpRight, AudioLines, Building2, ChevronRight, ClipboardList, Layers3, Map, Settings2, Users, Waypoints } from "lucide-react";
import { AgentAvatar } from "@/features/agents/components/AgentAvatar";
import type { OfficeAgent } from "@/features/retro-office/core/types";
import { officeBrands, officeRooms } from "@/lib/office/ano99";
import styles from "./AnoOfficeDesk.module.css";

const number = (n: number) => String(n).padStart(2, "0");
type Props = {
  children: ReactNode; agents: OfficeAgent[]; connection: string; online: boolean;
  onAgent: (id: string) => void; onExplore: () => void; onTasks: () => void;
  onMeeting: () => void; onSettings: () => void; onLog: () => void;
};

export function AnoOfficeDesk({ children, agents, connection, online, onAgent, onExplore, onTasks, onMeeting, onSettings, onLog }: Props) {
  const directory = useRef<HTMLElement>(null);
  return <div className={styles.shell}>
    <header className={styles.bar}>
      <div className={styles.identity}><svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="10" fill="#f7d774"/><path d="M7 29 19 8h5l-5 9-7 12zm13-9 4-7 10 16h-6l-2-4h-9z" fill="#131315"/></svg><strong>ANO99<span> GROUP</span></strong></div>
      <nav className={styles.nav} aria-label="Navigasi kantor">
        <span aria-current="page"><Building2/>Kantor</span>
        <button onClick={()=>{ directory.current?.scrollIntoView({ block: 'nearest' }); directory.current?.focus({ preventScroll:true }); }}><Users/>Agen</button>
        <button onClick={onTasks}><ClipboardList/>Tugas</button><button onClick={onMeeting}><Waypoints/>Rapat</button><button onClick={onLog}><AudioLines/>Log</button>
      </nav>
      <button className={styles.settings} aria-label="Pengaturan" title="Pengaturan" onClick={onSettings}><Settings2 size={18}/><span>Pengaturan</span></button>
    </header>
    <div className={styles.page}>
      <div className={styles.intro}>
        <div><p className={styles.kicker}><i/> PUSAT OPERASI <b>/</b> LANTAI 01</p>
          <h1><em>ANO99</em> Virtual Office</h1><p className={styles.tagline}>Kantor Virtual Tim AI Ano99 Group</p></div>
        <span className={styles.connection} data-online={online}><i/>{connection}</span>
      </div>
      <div className={styles.work}>
        <section className={styles.mapPanel} aria-label="Peta kantor">
          <div className={styles.panelHead}><div><p className={styles.micro}>01 / RUANG KERJA</p><h2>Denah kantor</h2></div><button className={styles.explore} onClick={onExplore}>Jelajahi kantor <ArrowUpRight size={15}/></button></div>
          <div className={styles.scene} data-office-map>{children}</div>
          <div className={styles.legend}>{officeRooms.map((room,i)=><span key={room}><b>{number(i+1)}</b>{room}</span>)}</div>
        </section>
        <section className={styles.team} ref={directory} tabIndex={-1} aria-label="Direktori agen">
          <div className={styles.panelHead}><div><p className={styles.micro}>02 / PERSONEL</p><h2>Direktori agen</h2></div><span className={styles.count}><Users size={13}/>{number(agents.length)}</span></div>
          <div className={styles.list}>{agents.map((agent,i)=><button key={agent.id} onClick={()=>onAgent(agent.id)} data-office-agent={agent.id}>
            <span className={styles.portrait}><AgentAvatar name={agent.name} seed={agent.id} avatarProfile={agent.avatarProfile} size={36}/></span>
            <span className={styles.person}><strong>{agent.name}</strong><small>{agent.subtitle || 'Agen'}</small></span>
            <span aria-hidden="true" className={styles.personIndex}>{number(i+1)}</span><ChevronRight className={styles.chevron} size={14}/>
          </button>)}</div>
          {!agents.length && <p className={styles.empty}>Belum ada agen di kantor ini.</p>}
        </section>
      </div>
      <section className={styles.brands} aria-label="Dinding brand"><div className={styles.wallTitle}><Layers3 size={17}/><div><p className={styles.micro}>03 / GALERI</p><h2>Dinding brand</h2></div></div><div className={styles.plaques}>{officeBrands.map((brand,i)=><div key={brand}><small>A / {number(i+1)}</small><strong>{brand}</strong></div>)}</div></section>
      <footer className={styles.footer}><span><Map size={13}/> ANO99 GROUP</span><span>KANTOR VIRTUAL &nbsp; / &nbsp; LANTAI 01</span></footer>
    </div>
  </div>;
}
