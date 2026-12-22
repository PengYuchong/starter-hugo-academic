import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const fields = ["id","title","authors","short","venue","pages","doi","topic","pdf","volume","issue","project"];
const rows = JSON.parse(readFileSync('papers.json', 'utf8'));
assert.equal(new Set(rows.map(p=>p.doi)).size, rows.length, 'Each DOI must be unique');
assert.equal(new Set(rows.map(p=>p.id)).size, rows.length, 'Each key must be unique');
const papers = rows.map(p => {
  assert(/^[a-z][a-z0-9-]+$/.test(p.id));
  assert(/^10\.1109\/[A-Za-z0-9_-]+\.20\d\d\.\d+$/.test(p.doi), 'Expected IEEE DOI');
  assert(['llc','wireless','dc'].includes(p.topic));
  assert(p.authors.split(', ').includes('Yuchong Peng'));
  assert(p.title && p.pages && p.short && p.venue);
  for(const u of [p.pdf, p.project]) if (u) assert(new URL(u).protocol === 'https:');
  return fields.map(k => k === 'doi' ? p.doi.slice(8) : p[k]);
});
const data = { p:papers, orcid:"https://orcid.org/0009-0003-9691-6821", scholar:"https://scholar.google.com/citations?user=B7iM1JoAAAAJ&hl=en" };
const store=(k,v)=>{ data[k]=v };
const load=k=>data[k];
const ic=x=>'<svg class="ico" focusable="false" aria-hidden="true"><use href="#s-'+x+'"/></svg>';
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const render=()=>{
 const citations=[],schema=[],papers=load('p')
 const items=papers.map(([id,title,names,short,venue,pages,code,topic,pdf,vol,num,repo])=>{
 const doi="10.1109/"+code,year=code.split('.')[1],isJ=!!vol,authors=names.split(', '),url='https://doi.org/'+doi,source=isJ?venue:`${year} ${venue}`
 const fields={author:authors.join(" and "),title:"{"+title+"}",[isJ?"journal":"booktitle"]:source,year,volume:vol,number:num,pages:pages.replace('–','--'),doi}
 const bib=`@${isJ?'article':'inproceedings'}{${id},\n`+Object.entries(fields).filter(x=>x[1]).map(([k,v])=>`  ${k} = {${v.replaceAll('&','\\&')}}`).join(',\n')+'\n}'
 citations.push(bib)
 const fmt=authors.map(name=>name.split(" ").map((part,i)=>i===0?part[0]+".":part).join(" ")), by=fmt.slice(0,-1).join(', ')+', and '+fmt.at(-1)
 const details=(vol?', vol. '+vol:'')+(num?', no. '+num:'')+', pp. '+pages
 const ref=by+', “'+title+',” '+(isJ?'':'in ')+venue+details+', '+year+', doi: '+doi+'.'
 schema.push({'@type':'ScholarlyArticle',headline:title,author:authors.map(name=>({'@type':'Person',name,...(name==='Yuchong Peng'?{'@id':load('orcid')}:{})})),datePublished:year,isPartOf:{'@type':isJ?'Periodical':'CreativeWork',name:source},url,identifier:doi,...(pdf?{encoding:{'@type':'MediaObject',contentUrl:pdf,encodingFormat:'application/pdf'}}:{})})
 return `<article id="${id}" data-kind="${isJ?'journal':'conference'}" data-topic="${topic}" data-year="${year}"${authors[0]==="Yuchong Peng"?' data-first':''}>
<div class="stamp"><time>${year}</time><span>${short}</span></div>
<div class="record">
<h3><a href="${url}">${esc(title)}</a></h3>
<p class="authors">${names.replace('Yuchong Peng','<strong>Yuchong Peng</strong>')}</p>
<p class="venue"><em>${esc(venue)}</em>${details}</p>
<div class="links"><a href="${url}" title="${doi}">DOI ${ic("arrow")}</a>
${pdf?`<a href="${esc(pdf)}" class="pdf">${ic("pdf")} PDF</a>`:`<a href="mailto:yup424@lehigh.edu?subject=${encodeURIComponent('Paper request — '+short+' '+year+' ('+doi+')')}&amp;body=${encodeURIComponent('Dear Yuchong,\\n\\nCould you please share a copy of “'+title+'” for my research?\\n\\nThank you!').replaceAll('%5Cn','%0A')}">${ic('mail')} Request a copy</a>`}
${repo?`<a href="${esc(repo)}">${ic('code')} Project files</a>`:""}
<button class="cite js" type="button" aria-haspopup="dialog" aria-label="Cite ${esc(title)}">${ic('cite')} Cite</button></div>
<template class="citations"><span>${esc(ref)}</span><pre>${esc(bib)}</pre></template>
</div></article>`})
 store("bibs",citations.join('\n\n')+'\n');store("articles",items.join("\n"));store("schema",JSON.stringify({"@context":"https://schema.org","@type":"ProfilePage",mainEntity:{"@type":"Person","@id":load('orcid'),name:"Yuchong Peng",givenName:"Yuchong",familyName:"Peng",jobTitle:"Ph.D. Student",affiliation:{"@type":"CollegeOrUniversity",name:"Lehigh University"},sameAs:[load('scholar'),load("orcid"),"https://github.com/PengYuchong"],knowsAbout:["Power electronics","Planar magnetics","Wireless power transfer","LLC resonant converters","DC microgrids"]},hasPart:schema}))
};
render();
const original = readFileSync('index.html','utf8');
const put = (s,start,end,body)=>{
  const i=s.indexOf(start), j=s.indexOf(end,i+start.length);
  assert(i>=0 && j>i, 'Missing HTML marker '+start);
  return s.slice(0,i+start.length)+body+s.slice(j);
};
let html=put(original,'<script type="application/ld+json">','</script>',data.schema.replaceAll('<','\\u003c'));
html=put(html,'<div id="records">','</div>\n<p id="empty"',data.articles);
html=put(html,'id="report">','</span>',rows.length+' publications');
writeFileSync('index.html',html);
writeFileSync('publications.bib',data.bibs);
console.log('Built',rows.length,'papers');
