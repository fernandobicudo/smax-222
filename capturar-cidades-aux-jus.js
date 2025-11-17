// ==UserScript==
// @name         Capturar Municípios - Variante B (Spinner-aware)
// @namespace    https://github.com/fernandobicudo/smax-222/blob/main/capturar-cidades-aux-jus.js
// @author       Luís Bicudo
// @version      1.0
// @description  Detecta spinner/loading do grid e espera até sumir antes de capturar
// @match        *://*/*
// @grant        none
// @run-at       document-end
// ==/UserScript==

(function(){
    'use strict';

    const TAB_ARIA_CONTROLS = "tabstrip-2";
    const TAB_TRIGGER_SELECTOR = `#tabstrip .k-tabstrip-items li[aria-controls="${TAB_ARIA_CONTROLS}"] a.k-link`;
    const TAB_CONTENT_SELECTOR = `#${TAB_ARIA_CONTROLS}`;
    const GRID_SELECTOR = `${TAB_CONTENT_SELECTOR} #GridImoveis`;
    const TBODY_SELECTOR = `${GRID_SELECTOR} tbody`;
    const NEXT_BTN_SELECTOR = `${GRID_SELECTOR} a.k-link.k-pager-nav[title="Próxima página"]`;

    const POLL = 600;
    const TIMEOUT = 30000;
    const POST_LOAD = 1400;

    if (!window.__municipiosTamper) window.__municipiosTamper = new Set();
    const S = window.__municipiosTamper;
    const sleep = ms=>new Promise(r=>setTimeout(r,ms));

    function capture(){
        const rows = Array.from(document.querySelectorAll(`${TBODY_SELECTOR} tr`));
        const found = rows.map(r=>r.querySelector('td')?.innerText?.trim()).filter(Boolean);
        found.forEach(x=>S.add(x));
        console.log('capturados spinner:',found);
    }

    function spinnerVisible(){
        return !!document.querySelector(`${GRID_SELECTOR} .k-loading-mask, ${GRID_SELECTOR} .k-loading`);
    }

    async function waitForNoSpinner(){
        const start=Date.now();
        while(true){
            if(!spinnerVisible()) return true;
            if(Date.now()-start>TIMEOUT) return false;
            await sleep(POLL);
        }
    }

    async function waitForRows(){
        const start=Date.now();
        while(true){
            const tbody = document.querySelector(TBODY_SELECTOR);
            const rows = tbody?.querySelectorAll('tr')?.length||0;
            if(rows>0 && !(rows===1 && tbody.querySelector('tr td')?.innerText.trim()==='')) return true;
            if(Date.now()-start>TIMEOUT) return false;
            await sleep(POLL);
        }
    }

    async function run(){
        S.clear();
        const trigger = document.querySelector(TAB_TRIGGER_SELECTOR);
        if(trigger) { trigger.click(); await sleep(400); }

        while(true){
            await waitForNoSpinner();
            await waitForRows();
            await sleep(POST_LOAD);
            capture();

            const btn = document.querySelector(NEXT_BTN_SELECTOR);
            if(!btn || btn.classList.contains('k-state-disabled')) break;

            btn.click();

            const spinnerAppeared = await (async ()=>{
                const t0=Date.now();
                while(Date.now()-t0<2000){ if(spinnerVisible()) return true; await sleep(400);} return false;
            })();

            if(spinnerAppeared){ await waitForNoSpinner(); }
            await waitForRows();
            await sleep(POST_LOAD);
        }

        const res=Array.from(S).sort((a,b)=>a.localeCompare(b,'pt-BR'));
        alert(`Variante B - encontrados (${res.length}):\n\n${res.join('\n')}`);
    }

    function addBtn(){
        if(document.getElementById('btnVarB')) return;
        const b=document.createElement('button'); b.id='btnVarB'; b.innerText='Capturar B (spinner)';
        Object.assign(b.style,{position:'fixed',top:'20px',right:'180px',zIndex:999999,padding:'8px',background:'#17a2b8',color:'white',borderRadius:'6px',border:'none'});
        b.onclick=async()=>{b.disabled=true;b.innerText='capturando B...'; await run(); b.disabled=false; b.innerText='Capturar B (spinner)';};
        document.body.appendChild(b);
    }

    addBtn();
})();
