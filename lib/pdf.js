function ascii(value) { return String(value ?? '').normalize('NFKD').replace(/[^\x20-\x7E]/g, ''); }
function escapePdf(value) { return ascii(value).replace(/\\/g,'\\\\').replace(/\(/g,'\\(').replace(/\)/g,'\\)'); }
function money(value) { return `INR ${Number(value || 0).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2})}`; }
function wrap(value, width=52) {
  const words=ascii(value).split(/\s+/).filter(Boolean); const lines=[]; let line='';
  for(const word of words) {
    if(word.length>width) {
      if(line){lines.push(line);line='';}
      for(let i=0;i<word.length;i+=width)lines.push(word.slice(i,i+width));
    } else if(!line) line=word;
    else if(`${line} ${word}`.length<=width) line+=` ${word}`;
    else {lines.push(line);line=word;}
  }
  if(line)lines.push(line);
  return lines.length?lines:[''];
}

export function renderInvoicePdf({ invoice, client, items, payments, status, total, balance }) {
  // The renderer uses small PDF drawing commands so the downloaded copy stays clean and dependency-free.
  const pages=[];
  const ink=[0.08,0.15,0.24], muted=[0.36,0.43,0.51], teal=[0.04,0.43,0.38], pale=[0.94,0.97,0.98], line=[0.84,0.88,0.91];
  const addPage=(continued=false)=>{
    const page={commands:[],cursor:0}; pages.push(page);
    const c=page.commands;
    c.push('0.04 0.43 0.38 rg 0 832 612 10 re f');
    drawText(c,48,35,'ARJUN SHARMA',10,'F2',teal);
    drawText(c,48,59,continued?'INVOICE (CONTINUED)':'INVOICE',23,'F2',ink);
    drawText(c,48,84,'Management consulting services',9,'F1',muted);
    drawText(c,410,42,'INVOICE NUMBER',8,'F2',muted);
    drawText(c,410,60,invoice.invoice_number,11,'F2',ink);
    if(!continued) {
      drawRect(c,48,105,516,78,pale);
      drawText(c,62,119,'BILL TO',8,'F2',teal);
      drawText(c,62,137,client.company,12,'F2',ink);
      drawText(c,62,154,client.name,9,'F1',muted);
      drawText(c,62,168,client.email,8,'F1',muted);
      drawText(c,364,119,'ISSUED',8,'F2',teal);
      drawText(c,364,138,invoice.issue_date,10,'F2',ink);
      drawText(c,464,119,'DUE DATE',8,'F2',teal);
      drawText(c,464,138,invoice.due_date,10,'F2',ink);
      drawText(c,364,163,'PAYMENT STATUS',8,'F2',teal);
      drawText(c,464,163,String(status).toUpperCase(),9,'F2',status==='overdue'?[0.65,0.22,0.2]:status==='paid'?teal:[0.48,0.34,0.07]);
    }
    const tableTop=continued?104:201;
    drawRect(c,48,tableTop,516,30,[0.91,0.95,0.96]);
    drawText(c,60,tableTop+10,'DESCRIPTION',8,'F2',muted);
    drawText(c,370,tableTop+10,'QTY',8,'F2',muted);
    drawText(c,420,tableTop+10,'RATE',8,'F2',muted);
    drawText(c,500,tableTop+10,'AMOUNT',8,'F2',muted);
    page.cursor=tableTop+42;
    return page;
  };
  const first=addPage();
  const ensureRoom=(page,height)=>page.cursor+height<=720?page:addPage(true);
  items.forEach((item,index)=>{
    const lines=wrap(item.description); const height=Math.max(28,lines.length*13+12);
    let page=ensureRoom(pages.at(-1),height);
    const top=page.cursor;
    lines.forEach((lineText,lineIndex)=>drawText(page.commands,60,top+lineIndex*13,lineText,9,'F1',ink));
    drawText(page.commands,370,top,String(Number(item.quantity).toLocaleString('en-IN')),9,'F1',ink);
    drawRight(page.commands,490,top,money(item.rate_inr),9,'F1',ink);
    drawRight(page.commands,552,top,money(Number(item.quantity)*Number(item.rate_inr)),9,'F2',ink);
    page.cursor+=height;
    if(index<items.length-1)page.commands.push(`0.84 0.88 0.91 RG 48 ${842-page.cursor} m 564 ${842-page.cursor} l S`);
  });
  if(invoice.notes) {
    const noteLines=wrap(invoice.notes,76); const height=28+noteLines.length*12;
    let page=ensureRoom(pages.at(-1),height);
    drawText(page.commands,48,page.cursor,'NOTE',8,'F2',teal); page.cursor+=15;
    noteLines.forEach((note,index)=>drawText(page.commands,48,page.cursor+index*12,note,9,'F1',muted));
    page.cursor+=height-15;
  }
  if(payments.length) {
    let page=ensureRoom(pages.at(-1),46);
    drawText(page.commands,48,page.cursor,'PAYMENT HISTORY',9,'F2',teal); page.cursor+=20;
    payments.forEach(payment=>{
      const detail=[payment.mode,payment.note].filter(Boolean).join(' / ');
      const lines=wrap(detail||'Payment recorded',65); const height=Math.max(22,lines.length*12+7);
      page=ensureRoom(pages.at(-1),height);
      drawText(page.commands,48,page.cursor,payment.payment_date,8,'F1',muted);
      lines.forEach((entry,index)=>drawText(page.commands,128,page.cursor+index*12,entry,8,'F1',ink));
      drawRight(page.commands,552,page.cursor,money(payment.amount_inr),8,'F2',ink);
      page.cursor+=height;
    });
  }
  let page=ensureRoom(pages.at(-1),114);
  page.cursor+=10;
  drawRect(page.commands,316,page.cursor,248,92,pale);
  const paid=payments.reduce((sum,payment)=>sum+Number(payment.amount_inr),0);
  drawText(page.commands,330,page.cursor+15,'INVOICE TOTAL',9,'F1',muted);
  drawRight(page.commands,550,page.cursor+15,money(total),9,'F2',ink);
  drawText(page.commands,330,page.cursor+37,'PAYMENTS RECEIVED',9,'F1',muted);
  drawRight(page.commands,550,page.cursor+37,money(paid),9,'F2',ink);
  page.commands.push(`0.80 0.86 0.88 RG 330 ${842-page.cursor-50} m 550 ${842-page.cursor-50} l S`);
  drawText(page.commands,330,page.cursor+63,'BALANCE DUE',9,'F2',teal);
  drawRight(page.commands,550,page.cursor+63,money(balance),10,'F2',teal);
  page.cursor+=106;
  pages.forEach((page,index)=>{
    drawText(page.commands,48,773,'Arjun Invoice Manager · Generated invoice copy',8,'F1',muted);
    drawRight(page.commands,564,773,`Page ${index+1} of ${pages.length}`,8,'F1',muted);
  });
  const objects=['<< /Type /Catalog /Pages 2 0 R >>'];
  const fontRegular=3+pages.length*2, fontBold=fontRegular+1;
  objects.push(`<< /Type /Pages /Kids [${pages.map((_,index)=>`${3+index*2} 0 R`).join(' ')}] /Count ${pages.length} >>`);
  pages.forEach((page,index)=>{
    const stream=page.commands.join('\n');
    objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 842] /Resources << /Font << /F1 ${fontRegular} 0 R /F2 ${fontBold} 0 R >> >> /Contents ${4+index*2} 0 R >>`);
    objects.push(`<< /Length ${Buffer.byteLength(stream,'ascii')} >>\nstream\n${stream}\nendstream`);
  });
  objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');
  let pdf='%PDF-1.4\n'; const offsets=[0];
  objects.forEach((object,index)=>{offsets.push(Buffer.byteLength(pdf,'ascii'));pdf+=`${index+1} 0 obj\n${object}\nendobj\n`;});
  const xref=Buffer.byteLength(pdf,'ascii'); pdf+=`xref\n0 ${objects.length+1}\n0000000000 65535 f \n`;
  for(let index=1;index<offsets.length;index++)pdf+=`${String(offsets[index]).padStart(10,'0')} 00000 n \n`;
  pdf+=`trailer\n<< /Size ${objects.length+1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(pdf,'ascii');
}

function drawText(commands,x,top,value,size=10,font='F1',color=[0,0,0]) {
  const y=842-top-size;
  commands.push(`${color[0]} ${color[1]} ${color[2]} rg BT /${font} ${size} Tf 1 0 0 1 ${x} ${y} Tm (${escapePdf(value)}) Tj ET`);
}
function drawRight(commands,right,top,value,size=10,font='F1',color=[0,0,0]) {
  const width=ascii(value).length*size*0.53;
  drawText(commands,Math.max(48,right-width),top,value,size,font,color);
}
function drawRect(commands,x,top,width,height,color) {
  commands.push(`${color[0]} ${color[1]} ${color[2]} rg ${x} ${842-top-height} ${width} ${height} re f`);
}

