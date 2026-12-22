import {academic,press,honors} from './content.js';
import {sound} from './ambience.js';

const gala={...academic[0],head:'Os filhos dos mandamentos',pub:'Ana Lúcia Galinkin · USP',date:'2001',url:academic[2].url+'#page=72',note:'PDF page 72 · São Paulo',
 body:['Alongside classes and holiday gatherings, the Alperns found a way to teach people at home. A caller could dial a number and hear a Torah message. Galinkin also records the distribution of Chabad News in Portuguese and seminars for young people.']};
const renee={...academic[1],head:'Judeus, sinagogas e rabinos',pub:'Renée Avigdor · USP',date:'2010',url:academic[1].url+'#page=94',
 body:['On page 94, Avigdor follows the magazine from the synagogue into people’s homes. Distributed free of charge, it introduced Chassidic teachings to families across São Paulo. She credits Esther alongside Rabbi Alpern for the gatherings and classes they led.']};
const articles=press.map(p=>({...p}));
articles[2].url='https://derher.org/wp-content/uploads/85-Elul-5779-Rabbi-Shabsi-Halperin-and-his-shlichus-to-Brazil-1.pdf';
articles[2].head='Building a Country';
articles[2].note='Rabbi Alpern’s interview spans his life, from his childhood in Dokshitz to the call that woke him at three in the morning.';
articles[1].pub='COLlive · Mindy Rubenstein';
articles[1].note='Forty-eight years after arriving in Brazil, Rabbi Alpern spoke in Florida about how much could still be done.';
articles[0].pub='Folha de S.Paulo · Nizan Guanaes';
articles[0].note='Guanaes remembers the rabbi who would ask for help again and again on behalf of others. He calls the synagogue a happy one.';
const report={...honors[3],head:'A tribute to Projeto Felicidade',pub:'São Paulo State Assembly',date:'28 May 2018',note:'Rabbi Alpern spoke at the Assembly about why he wanted children undergoing cancer treatment to have a holiday with their families.'};
export const records=[[articles[2],articles[0],report,...articles.slice(3,5),articles[1],...articles.slice(5),{pub:'BC News',date:'March 2013',head:'At the White House',note:'Rabbi Alpern’s own account of meeting President George W. Bush, on page 18.',book:true}],honors.slice(0,3),[gala,renee]];
// Only open publisher pages that allow framing. The clipping stays available offline.
const sources=new Set([articles[0],articles[2],report,articles[7],gala,renee,honors[1],honors[2]]);
export function sourceButton(f,i){
 const r=records[f][i];
 if(r.book)return '<button class="btn small" data-edition="bk-bcnews" data-p="18">Read the issue</button>';
 if(!sources.has(r))return '<small class="source-note">'+(r.pub?'Press note · '+r.pub:'City record · '+r.by)+'</small>';
 return '<button class="btn small primary" data-source="'+f+'-'+i+'">'+(f===2?'Read full thesis':f===1?'Read official record':r===articles[2]?'Read the interview':'Read full article')+' ↗</button>';
}
const viewer=document.createElement('dialog');
viewer.id='source-reader';viewer.setAttribute('aria-label','Original document');
viewer.innerHTML='<header><strong></strong><button aria-label="Close document">×</button></header><div class="reader-space"></div>';
document.body.append(viewer);
viewer.querySelector('button').onclick=()=>viewer.close();
viewer.onclose=()=>viewer.lastElementChild.replaceChildren();
export function readOriginal(f,i){
 const r=records[f][i];if(!sources.has(r))return;
 sound('page');
 const frame=document.createElement('iframe');
 frame.title=r.head||r.title;frame.referrerPolicy='no-referrer';
 if(!r.url.includes('.pdf'))frame.sandbox='allow-scripts';
 frame.src=r.url;
 viewer.querySelector('strong').textContent=frame.title;
 viewer.lastElementChild.replaceChildren(frame);
 viewer.showModal();
}
const ribbon='<path d="M19 0L45 37L71 0" fill="none" stroke="#1a1921" stroke-width="14"/><path d="M17 0L45 39L73 0" fill="none" stroke="#fffaf1" stroke-width="9"/><path d="M14 0L45 43L76 0" fill="none" stroke="#b5282b" stroke-width="4"/>';
function artifact(i){
 const metal='<defs><linearGradient id="disc" x1=".2" x2=".86" y2="1"><stop stop-color="#aaa397"/><stop offset=".35" stop-color="#fffdf4"/><stop offset=".6" stop-color="#95938e"/><stop offset="1" stop-color="#ece5db"/></linearGradient></defs>';
 const arms=Array.from({length:4},(_,j)=>'<g transform="rotate('+90*j+' 45 64)"><path d="M45 65L31 34L45 39L59 34Z" stroke="#151621" fill="#fffaf2" stroke-width="1.5"/><path d="M45 62L35 38L45 42L55 38Z" fill="#ab191f"/></g>').join('');
 const art=[
 '<path fill="#8d6241" d="M6 22H84V86H6z"/><path fill="#f1e2bf" stroke="#bb9654" d="M7 21H83V83H7z"/><path stroke="#ae8952" fill="none" d="M11 25H79V79H11z"/><path d="M40 30H50V39L45 42L40 39" fill="#963523"/><text x="45" y="51" font-size="8.5" fill="#56372a" text-anchor="middle">São Paulo</text><path stroke="#9d896b" d="M20 57H70 M24 60H66 M25 63H65 M18 73H37 M52 73H71"/><circle cx="45" cy="70" r="5" fill="#b09151"/>',
 metal+'<path fill="#fffcf4" stroke="#111" stroke-width="2" d="M25 0V28L45 42L65 28V0"/><path d="M28 0V27L45 39L62 27V0" stroke="#c42928" stroke-width="2" fill="none"/><g stroke="#514c43" fill="url(#disc)"><circle cx="45" cy="39" r="5"/><circle cx="45" cy="65" r="25"/><circle cx="45" cy="65" r="21" stroke-width=".65"/><path d="M32 81H58L55 78H35ZM41 77L43 66L39 59L43 55L41 51H38L45 48L53 51H48L47 55L53 61L52 64L54 76H49L45 68L44 77Z"/><path d="M39 59L32 75M53 60L54 75"/></g>',
 ribbon+arms+'<circle cx="45" cy="64" r="17" stroke="#dbb361" stroke-width="2" fill="#ac2228"/><circle cx="45" cy="64" r="13" fill="#16171b" stroke="#edcc7e"/><path d="M35 69H55M36 66H54M36 60H54L45 57L36 60M38 61V66M42 61V66M46 61V66M50 61V66M53 61V66" stroke="#ecc56b" stroke-width="1.6"/>'
 ][i];
 return '<svg viewBox="0 0 90 102" aria-hidden="true">'+art+'</svg>';
}
export function caseDisplay(selected){
 return '<div class="medals">'+records[1].map((r,i)=>'<button data-record="'+i+'" aria-label="'+r.title+'" aria-pressed="'+(selected===i)+'">'+artifact(i)+'<span>'+r.year+'</span></button>').join('')+'</div><small class="case-credit">Illustrated reconstructions · São Paulo</small>';
}
