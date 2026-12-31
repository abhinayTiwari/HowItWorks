import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lightbulb, Snowflake, Droplets, Layers3 } from 'lucide-react';

export function House({ compact = false }: { compact?: boolean }) {
  const [layer, setLayer] = useState('rooms');
  const [selected, setSelected] = useState('Kitchen');
  const rooms = [{ name: 'Kitchen', id: 'refrigerator', question: 'Why is a fridge warm at the back?', icon: Snowflake }, { name: 'Bathroom', id: 'toilet', question: 'What makes a toilet flush?', icon: Droplets }, { name: 'Living room', id: 'light-switch', question: 'What happens when you flip a switch?', icon: Lightbulb }];
  const room = rooms.find(r => r.name === selected)!;
  return <div className={`house-explorer ${compact ? 'compact' : ''}`}>
    <div className="house-tools"><span><Layers3 size={16} /> Look beneath the surface</span><div className="segment-control" aria-label="House layers">{['rooms', 'water', 'electricity'].map(v => <button key={v} aria-pressed={layer === v} onClick={() => setLayer(v)}>{v === 'rooms' ? 'Rooms' : v === 'water' ? 'Water' : 'Electricity'}</button>)}</div></div>
    <svg viewBox="0 0 860 480" className="house-svg" role="img" aria-labelledby="house-title house-desc">
      <title id="house-title">An interactive cutaway of an everyday home</title><desc id="house-desc">A kitchen, bathroom and living room connect to three interactive lessons. Choose a room using the buttons below. Water and electricity layers show conceptual service routes, not installation plans.</desc>
      <defs>
        <pattern id="house-grid" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".7" fill="#aab6ad" opacity=".3"/></pattern>
        <pattern id="timber" width="38" height="18" patternUnits="userSpaceOnUse"><path d="M0 18H38M0 0V18" stroke="#c7b596" strokeWidth=".6"/></pattern>
        <linearGradient id="roof" x2="0" y2="1"><stop stopColor="#526762"/><stop offset="1" stopColor="#283e39"/></linearGradient>
        <linearGradient id="cabinet" x2="1" y2="0"><stop stopColor="#d5dfd5"/><stop offset=".8" stopColor="#eef2e8"/><stop offset="1" stopColor="#a9bcae"/></linearGradient>
        <linearGradient id="glass" x2="1" y2="1"><stop stopColor="#f3faf7"/><stop offset="1" stopColor="#b7d1cb"/></linearGradient>
        <filter id="house-shadow" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="12" stdDeviation="12" floodOpacity=".09"/></filter>
      </defs>
      <rect width="860" height="480" fill="url(#house-grid)"/>
      <ellipse cx="433" cy="426" rx="328" ry="22" fill="#425d4c" opacity=".08"/>
      <g filter="url(#house-shadow)">
        <path d="M110 212L402 40 741 197 741 413H110Z" fill="#ddded3" stroke="#839288" strokeWidth="2"/>
        <path d="M110 212L402 40 741 197 713 212 402 70 135 227Z" fill="url(#roof)"/>
        <path d="M155 210L402 91 698 223V404H155Z" fill="#f1eee4" stroke="#a7afa0"/>
        <path d="M155 211L402 91 698 223" fill="none" stroke="#bcab8d" strokeWidth="9"/>
        <path d="M402 91V220M295 144V221M506 140V221M600 181V221" stroke="#bda98b" strokeWidth="7"/>
        <path d="M155 229H698V245H155Z" fill="#b4a082"/><path d="M155 239H698" stroke="#81765f"/>
        <path d="M155 390H698V407H155Z" fill="url(#timber)" stroke="#b49f7e"/>
        <path d="M155 407H698V420H155Z" fill="#8c9a8e"/>
        <path d="M363 246V390M527 246V390" stroke="#d1c4ae" strokeWidth="12"/>
        <path d="M363 246V390M527 246V390" stroke="#8d8c79" strokeWidth="1"/>
        <rect x="225" y="263" width="74" height="56" rx="2" fill="url(#glass)" stroke="#9ea99a" strokeWidth="4"/><path d="M262 263V319M225 291H299" stroke="#e9eadf" strokeWidth="4"/>
        <rect x="212" y="340" width="129" height="50" fill="#b2c1ac" stroke="#748977"/><path d="M213 338H341" stroke="#687c6c" strokeWidth="6"/><path d="M250 345V389M300 345V389" stroke="#7b927c"/><path d="M257 350H270M307 350H320" stroke="#526853" strokeWidth="2"/>
        <ellipse cx="316" cy="335" rx="16" ry="4" fill="#65736b"/><path d="M317 333V318Q317 310 325 313V321" fill="none" stroke="#6a8073" strokeWidth="3"/>
        <rect x="167" y="277" width="39" height="111" rx="4" fill="url(#cabinet)" stroke="#6e8274" strokeWidth="1.5"/><path d="M167 314H206" stroke="#768b7b"/><path d="M198 289V304M198 324V343" stroke="#576e5c" strokeWidth="3"/>
        <path d="M172 389V394M201 389V394" stroke="#566958" strokeWidth="3"/>
        <rect x="387" y="259" width="47" height="59" rx="2" fill="url(#glass)" stroke="#b2b5a4" strokeWidth="3"/>
        <path d="M374 344H433M374 348Q403 368 430 348M401 358V390" fill="none" stroke="#bbc4b9" strokeWidth="8"/><path d="M401 342V332Q402 327 411 328" fill="none" stroke="#738b7f" strokeWidth="3"/>
        <rect x="465" y="313" width="34" height="43" rx="5" fill="#fafbf5" stroke="#93a79a" strokeWidth="2"/><path d="M449 353H502Q504 373 480 375L487 388H458L461 369Q450 369 449 353Z" fill="#f6f9f1" stroke="#93a79a" strokeWidth="2"/><ellipse cx="474" cy="353" rx="26" ry="5" fill="#e2ece6" stroke="#99aea0"/>
        <path d="M543 339Q543 330 555 330H651Q661 330 661 340V374H543Z" fill="#d19a71" stroke="#9e7153"/><rect x="546" y="350" width="111" height="26" rx="6" fill="#d9aa83"/><rect x="538" y="344" width="17" height="33" rx="5" fill="#bc8964"/><rect x="649" y="344" width="17" height="33" rx="5" fill="#bc8964"/><path d="M551 377V389M654 377V389M598 352V373" stroke="#8d6952" strokeWidth="3"/>
        <rect x="577" y="263" width="44" height="48" fill="#e8e5d8" stroke="#a69c87" strokeWidth="3"/><path d="M584 299L595 283 605 293 616 276" fill="none" stroke="#8fa790" strokeWidth="2"/>
        <path d="M619 247V274" stroke="#7b8172" strokeWidth="2"/><path d="M606 283Q619 262 632 283Z" fill="#6e8472"/>
        <ellipse cx="619" cy="285" rx="11" ry="4" fill={layer === 'electricity' ? '#f4cb6c' : '#e9d6a5'}/>
        <path d="M675 387V350M674 367Q657 355 668 342Q680 346 675 361M675 372Q692 359 689 348Q678 352 675 366" fill="#708f6c" stroke="#4e7355"/><path d="M663 380H688L685 395H666Z" fill="#b8886d"/>
        <g opacity={layer === 'water' ? 1 : .12} fill="none" strokeLinecap="round"><path d="M110 433H419V365M419 400H486V332M290 400V343" stroke="#288ca0" strokeWidth="4"/><path d="M478 375V414H114M402 367V414M315 346V414" stroke="#737f75" strokeWidth="4" strokeDasharray="7 5"/></g>
        <g opacity={layer === 'electricity' ? 1 : .1} fill="none" stroke="#c7952e" strokeWidth="3"><path d="M114 385H139V253H350V377M139 253H620V282M174 377H139M547 321V253"/><path d="M543 315L550 315V327H543Z" fill="#f4ebd2"/></g>
      </g>
      <g fill="#40594c" fontFamily="inherit" fontSize="13" letterSpacing="2"><text x="220" y="462">KITCHEN</text><text x="402" y="462">BATHROOM</text><text x="561" y="462">LIVING ROOM</text></g>
      {rooms.map((r, i) => <g key={r.id} role="button" tabIndex={0} aria-label={`Inspect ${r.name}`} onClick={() => setSelected(r.name)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelected(r.name); } }} className="house-hotspot" transform={`translate(${[187, 479, 619][i]},${[304, 339, 285][i]})`}><circle r="18" fill={selected === r.name ? '#176b58' : '#fafcf7'} stroke="#176b58" strokeWidth="1.5"/><path d="M-5 0H5M0-5V5" stroke={selected === r.name ? '#fff' : '#176b58'} strokeWidth="1.5"/></g>)}
    </svg>
    <div className="house-selection"><div className="room-tabs">{rooms.map(r => <button key={r.id} className={r.name === selected ? 'selected' : ''} onClick={() => setSelected(r.name)} aria-pressed={r.name === selected}><r.icon size={17}/>{r.name}</button>)}</div><Link to={`/lesson/${room.id}`} className="house-question"><span>{room.question}</span><span className="text-link">Look inside</span></Link></div>
    {layer !== 'rooms' && <p className="house-disclaimer">{layer === 'water' ? 'Solid blue: fresh-water supply. Dashed gray: gravity drainage. Venting and hot-water services omitted.' : 'Gold lines: conceptual electricity routes to appliances. Neutral, earth and protection omitted.'} This cutaway is not an installation drawing.</p>}
  </div>;
}
