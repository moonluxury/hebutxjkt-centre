import React, { useEffect, useRef, useState } from 'react';
import '@fontsource/arimo/latin-400.css';
import '@fontsource/arimo/latin-700.css';
import Meteors from './Meteors';
import projects from './projects.json';

const home = 'http://81.70.80.234/';
const repository = 'https://github.com/moonluxury/hebutxjkt-centre';
const teamEmail = 'hebutxjkt@163.com';

function getShare(project, en) {
  const download = projects.downloads[project];
  if (!download?.url) return null;
  const { file } = download;
  const address = new URL(download.url);
  const code = download.code || address.searchParams.get('pwd');
  if (code) address.searchParams.set('pwd', code);
  const url = address.href;
  const text = project === 'fc' ? [
    file && (en ? file : '通过网盘分享的文件：' + file),
    en ? url : '链接：' + url,
    code && (en ? 'Code: ' : '提取码：') + code,
  ].filter(Boolean).join('\n') : url;
  return { file, url, code, text };
}

async function copyText(value, fallbackTarget) {
  if (window.isSecureContext && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch { /* Fall back to a selection when clipboard access is restricted. */ }
  }

  // A native dialog makes the page outside it inert, including temporary fields.
  if (!fallbackTarget?.isConnected) return false;
  const previous = document.activeElement;
  const field = document.createElement('textarea');
  field.value = value;
  field.readOnly = true;
  field.className = 'copy-buffer';
  (fallbackTarget.closest('dialog[open]') ?? document.body).append(field);
  try {
    field.focus({preventScroll:true});
    field.select();
    field.setSelectionRange(0, value.length);
    if (document.execCommand('copy')) return true;
  } catch { /* Leave the original text selected for a manual copy. */ }
  finally {
    field.remove();
    previous?.focus({preventScroll:true});
  }
  const range = document.createRange();
  range.selectNodeContents(fallbackTarget);
  const selection = window.getSelection();
  selection?.removeAllRanges();
  selection?.addRange(range);
  return false;
}

function TeamEmail({en}) {
  const [message, setMessage] = useState('');
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copyEmail(event) {
    const ok = await copyText(teamEmail, event.currentTarget);
    setMessage(ok ? (en ? 'Email copied' : '邮箱已复制')
      : (en ? 'Select and copy the email manually.' : '请手动复制邮箱'));
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(''), 2400);
  }

  return <span className="email-action">
    <button type="button" onClick={copyEmail} title={en ? 'Copy team email' : '点击复制团队邮箱'}>{teamEmail}</button>
    <span className="email-message" role="status">{message}</span>
  </span>;
}

function Icon({name}) {
  return <i aria-hidden="true" className={'icon ' + name} />;
}

function DirectoryCard({name, subtitle, icon, href, onClick, hint}) {
  const Tag = href ? 'a' : onClick ? 'button' : 'div';
  const props = href ? {href, target:'_blank', rel:'noopener noreferrer'} :
    onClick ? {type:'button', onClick, 'aria-haspopup':'dialog'} : {};
  return <Tag className="box2" {...props}>
    {icon}
    <span className="xe-comment">
      <strong>{name}</strong>
      {subtitle && <span className="caption">{subtitle}</span>}
    </span>
    {(hint || href) && <span className="tip" aria-hidden="true">{hint || href}</span>}
  </Tag>;
}

function ProjectDialog({project, en, close}) {
  const dialog = useRef(null);
  const share = useRef(null);
  const [status, setStatus] = useState('');
  const [showQA, setQA] = useState(false);
  const download = getShare(project, en);
  const kaiwu = project === 'kaiwu';
  const { title, paragraphs } = {
    kaiwu: {
      title: en ? 'Hegong Kaiwu' : '河工开物',
      paragraphs: en
        ? ['A study companion built for HEBUT students. Practice by course, review key exam topics, read selected articles and get campus news and firsthand updates.']
        : ['精心打磨，课程刷题、期末重点、优秀文章，更适合河工人的学习宝典，校园资讯与一手内容先锋获取。'],
    },
    fc: {
      title: en ? 'FC26 · Class of 2023' : 'FC26 补丁 · 23 级建环纪念',
      paragraphs: en ? ['A tribute to HEBUT’s 2023 Building Environment class. The patch brings classmates into FC26 as players.', 'Use this patch offline. Check the Q&A for game modes and conflicts before installing.'] : projects.patch,
    },
    hvac: {
      title: en ? 'Haozheng HVAC' : '浩正暖通',
      paragraphs: en ? ['An Excel add-in for HVAC design. Calculate heating and cooling loads, model air treatment, select equipment and plot psychrometric charts.', 'The project aims to bring CAD, HVAC standards and Excel together to reduce switching between applications.'] : projects.hvac,
    },
  }[project];
  const qa = projects.questions[project] ?? [];

  useEffect(() => {
    const element = dialog.current;
    const previous = document.activeElement;
    element.showModal();
    return () => {
      element.close();
      previous?.focus({preventScroll:true});
    };
  }, []);

  async function copyDownload() {
    if (!download) return;
    const ok = await copyText(download.text, share.current);
    setStatus(ok ? (en ? 'Link copied.' : '网盘链接已复制。')
      : (en ? 'Please copy the highlighted link manually.' : '请手动复制选中的网盘链接。'));
  }

  return <dialog ref={dialog} lang={en?'en':'zh-CN'} aria-labelledby="detail-heading"
      onCancel={close} onClick={event=>{if(event.target === dialog.current)close()}}>
    <article>
      <button className="close" onClick={close} aria-label={en?'Close':'关闭'}><Icon name="times" /></button>
      <h2 id="detail-heading">{title}{showQA?' Q&A':''}</h2>
      {showQA ? qa.map(({question,answer,questionEn,answerEn},i)=><section key={question}>
        <h3>Q{i+1}　{en ? questionEn : question}</h3>
        <p>{en ? answerEn : answer}</p>
      </section>) : paragraphs.map(p=><p key={p}>{p}</p>)}
      {download ? (
        <div className="share">
          {kaiwu ? <div><strong>{download.file}</strong></div> : <a href={download.url} target="_blank" rel="noopener noreferrer">
            <Icon name="out" /> {download.file || (en ? 'Baidu Netdisk' : '百度网盘')}
          </a>}
          {download.code && <span>{en?'Access code · ':'提取码 '}{download.code}</span>}
          <div ref={share}>{download.url}</div>
        </div>
      ) : (
        <p id="no-download" className="unavailable">{en ? 'No download link available yet.' : '网盘链接暂未提供'}</p>
      )}
      <div className="actions">
        <button className="primary" disabled={!download} aria-describedby={download ? undefined : 'no-download'}
          title={download ? (en ? 'Copy the Baidu Netdisk link' : '点击复制百度网盘链接') : undefined}
          onClick={copyDownload}>
          <Icon name="copy" /> {download ? (en?'Baidu Netdisk link':'百度网盘链接') : (en?'Copy link':'复制网盘链接')}
        </button>
        {qa.length > 0 && <button onClick={()=>{setQA(!showQA);setStatus('');dialog.current.scrollTop=0;}}>
          {showQA?(en?'Back to details':'返回介绍'):'Q&A'}
        </button>}
      </div>
      <div className="status" role="status">{status}</div>
    </article>
  </dialog>;
}

function Language({en, setEn}) {
  const [open,setOpen] = useState(false);
  const menu = useRef(null);
  useEffect(()=>{
    if(!open)return;
    const dismiss=e=>{if(!menu.current.contains(e.target))setOpen(false)};
    const escape=e=>{if(e.key==='Escape'){setOpen(false);menu.current.querySelector('button').focus()}};
    document.addEventListener('pointerdown',dismiss);
    document.addEventListener('keydown',escape);
    return ()=>{
      document.removeEventListener('pointerdown',dismiss);
      document.removeEventListener('keydown',escape);
    };
  },[open]);
  const label = english=><><img width="20" height="14" src={english?'./art/us.png':'./art/cn.png'} alt=""/>{english?'English':'Chinese'}</>;
  return <div className="language" ref={menu} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setOpen(false)}}>
    <button aria-expanded={open} onClick={()=>setOpen(!open)}>{label(en)}</button>
    {open && <div className="options">{[true,false].map(english=>
      <button key={String(english)} aria-pressed={en===english}
        onClick={()=>{setEn(english);setOpen(false);menu.current.querySelector('button').focus()}}>
        {label(english)}
      </button>)}</div>}
  </div>;
}

export function App() {
  const [en,setEn] = useState(false);
  const [folded,setFolded] = useState(true);
  const [mobile,setMobile] = useState('');
  const toggles = useRef(null);
  const [project,setProject] = useState(null);
  const [credits,setCredits] = useState(location.hash==='#thanks');
  const [pulse,setPulse] = useState({ name: '', count: 0 });
  const apps = en?'Apps':'应用', thanks=en?'Credits':'鸣谢';
  function navigate(event, name) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    setPulse(last => ({ name, count: last.count + 1 }));
    setCredits(name === 'heart');
    setMobile('');
  }
  // Restart only the icon on repeated clicks. Keep focus on the actual link.
  function navIcon(name) {
    const active = pulse.name === name;
    return <i key={active ? pulse.count : 0} aria-hidden="true"
      className={'icon nav-symbol ' + name + (active ? ' pulse' : '')} />;
  }
  useEffect(()=>{
    const update=()=>{setCredits(location.hash==='#thanks');setMobile('');window.scrollTo(0,0)};
    window.addEventListener('hashchange',update);
    return ()=>window.removeEventListener('hashchange',update);
  },[]);
  useEffect(()=>{
    document.documentElement.lang=en?'en':'zh-CN';
    document.title = (credits?thanks:apps) + (en?' · HEBUT Software':' · HEBUT 软件导航');
  },[en,credits,thanks,apps]);
  useEffect(()=>{
    if (!mobile) return;
    const close = () => setMobile('');
    const dismiss = event => {
      if (!event.target.closest('.mobile-menu-toggle, .main-menu, .user-info-navbar')) close();
    };
    const escape = event => {
      if (event.key !== 'Escape') return;
      toggles.current?.querySelector('[aria-expanded="true"]')?.focus();
      close();
    };
    const compact = window.matchMedia('(max-width: 991px)');
    compact.addEventListener('change',close);
    window.addEventListener('orientationchange',close);
    document.addEventListener('click',dismiss);
    document.addEventListener('keydown',escape);
    return () => {
      compact.removeEventListener('change',close);
      window.removeEventListener('orientationchange',close);
      document.removeEventListener('click',dismiss);
      document.removeEventListener('keydown',escape);
    };
  },[mobile]);
  const toggleMobile=name=>setMobile(prev=>prev===name?'':name);

  return <div className={'layout'+(folded?' folded':'')}>
    <div className="sky"><Meteors /></div>
    <aside className="sidebar-menu">
      <header className="logo-env">
        <a className="logo" href={home} aria-label={en?'HEBUT Research Center':'研究中心主页'}>
          <img src="./art/hebut.png" alt="" />
          <span><b>HEBUT</b><small>{en?'Software Directory':'先进空天研究中心'}</small></span>
        </a>
        <div className="mobile-menu-toggle" ref={toggles}>
          <button aria-label={en?'Language':'语言设置'} aria-controls="tools" aria-expanded={mobile==='settings'} onClick={()=>toggleMobile('settings')}><Icon name="cog"/></button>
          <button aria-label={en?'Navigation':'导航菜单'} aria-controls="sections" aria-expanded={mobile==='menu'} onClick={()=>toggleMobile('menu')}><Icon name="bars"/></button>
        </div>
      </header>
      <div id="sections" className={'main-menu'+(mobile==='menu'?' expanded':'')} role="navigation" aria-label={en?'Sections':'页面导航'}>
        <a href="#apps" aria-label={apps} aria-current={!credits?'page':undefined} onClick={e=>navigate(e,'star')}>{navIcon('star')}<span>{apps}</span></a>
        <a href="#thanks" aria-label={thanks} aria-current={credits?'page':undefined} onClick={e=>navigate(e,'heart')}>{navIcon('heart')}<span>{thanks}</span></a>
      </div>
    </aside>
    <main>
      <nav id="tools" className={'user-info-navbar'+(mobile==='settings'?' expanded':'')} aria-label={en?'Tools':'工具栏'}>
        <button className="collapse" onClick={()=>setFolded(!folded)} aria-expanded={!folded}
          aria-label={en?'Toggle sidebar':(folded?'展开侧栏':'收起侧栏')}><Icon name="bars"/></button>
        <Language en={en} setEn={english=>{setEn(english);setMobile('')}} />
        <a className="github" href={repository} target="_blank" rel="noopener noreferrer"><Icon name="github"/> GitHub</a>
      </nav>
      <div className="catalog">
        <h1><Icon name="tag"/>{navIcon(credits?'heart':'star')}{credits?thanks:apps}</h1>
        {credits ? <div className="row">
          <DirectoryCard name="HEBUT" subtitle={en?'Advanced Aerospace Research Center':'先进空天研究中心'} icon={<img className="pale" src="./art/hebut.png" alt=""/>} href={home} />
          <DirectoryCard name="lucas Rainer" icon={<img className="portrait" src="./art/hu-ge-2016.jpg"
            alt={en?'Hu Ge avatar':'胡歌头像'} aria-description="© 飘渺的毒毒 · Wikimedia Commons · CC BY-SA 4.0" />} />
        </div> : <div className="row">
          <DirectoryCard name={en?'Hegong Kaiwu':'河工开物'} subtitle={<>Windows x64<br/>{en?'Practice & review':'课程题库与错题复习'}</>}
            icon={<img src="./art/kaiwu.png" alt=""/>}
            onClick={()=>setProject('kaiwu')} hint={en?'Download & Q&A':'查看网盘链接和 Q&A'} />
          <DirectoryCard name={en?'FC26 Patch':'FC26 补丁'} subtitle={<>surmount V1.0<br/>{en?'All-in-one FC26 overhaul':'FC26全新体验综合大补'}</>}
            icon={<span className="football"><Icon name="ball"/></span>}
            onClick={()=>setProject('fc')} hint={en?'Download & Q&A':'查看网盘链接和 Q&A'} />
          <DirectoryCard name={en?'Haozheng HVAC':'浩正暖通'} subtitle={en?'Excel add-in for HVAC design':<>Excel 暖通计算插件<br/>负荷计算与设备选型</>}
            icon={<img src="./art/haozheng.png" alt=""/>}
            onClick={()=>setProject('hvac')} hint={en?'Download & Q&A':'查看网盘链接和 Q&A'} />
        </div>}
      </div>
      <footer>© <a href={home}>HEBUT</a><span> · </span><TeamEmail en={en}/></footer>
    </main>
    {project && <ProjectDialog project={project} en={en} close={()=>setProject(null)}/>}
  </div>;
}
