/// <reference types="vite/client" />
import type { BibleReference } from '../data/dailyVerses';
import { BOOKS } from '../data/books';
// Texto vem da API.Bible (traduções licenciadas); a chave fica no .env
const API_BIBLE='https://api.scripture.api.bible/v1';
const API_BIBLE_KEY=import.meta.env.VITE_API_BIBLE_KEY as string|undefined;
// Códigos USFM na mesma ordem de BOOKS
const USFM='GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV'.split(' ');
export const TRANSLATIONS=[
  {id:'naa',bibleId:'1368c5774fbd64c0-01',name:'NAA',credit:'NAA © 2017 Sociedade Bíblica do Brasil'},
  {id:'nvt',bibleId:'41a6caa722a21d88-01',name:'NVT',credit:'NVT © 2016 Editora Mundo Cristão'},
  {id:'ntlh',bibleId:'acef2bc597c450a1-01',name:'NTLH',credit:'NTLH © 2000 Sociedade Bíblica do Brasil'},
] as const;
export type TranslationId=typeof TRANSLATIONS[number]['id'];
export const DEFAULT_TRANSLATION:TranslationId='naa';
export const isTranslationId=(value:unknown):value is TranslationId=>TRANSLATIONS.some(t=>t.id===value);
export async function fetchVerse(ref:BibleReference,translation:TranslationId,signal?:AbortSignal):Promise<string> {
  const code=USFM[BOOKS.findIndex(b=>b.id===ref.bookId)];
  if(!code)throw new Error('Livro desconhecido.');
  const bibleId=TRANSLATIONS.find(t=>t.id===translation)!.bibleId;
  const params='content-type=text&include-notes=false&include-titles=false&include-chapter-numbers=false&include-verse-numbers=false';
  const response=await fetch(`${API_BIBLE}/bibles/${bibleId}/verses/${code}.${ref.chapter}.${ref.verse}?${params}`,{signal,headers:{'api-key':API_BIBLE_KEY??''}});
  if(!response.ok)throw new Error(`Não foi possível carregar o versículo (HTTP ${response.status}).`);
  const body=await response.json() as {data?:{content?:unknown}};
  const text=body.data?.content;
  if(typeof text!=='string'||!text.trim())throw new Error('O texto do versículo não veio na resposta.');
  return text.replace(/\s+/g,' ').trim();
}
