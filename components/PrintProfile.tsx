'use client';
export default function PrintProfile(){return <button type="button" onClick={()=>window.print()} className="btn-primary print:hidden">Print or save as PDF</button>}
