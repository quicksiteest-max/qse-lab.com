/* Pure state machine: no network, no storage, no AI calls. */
export const QSEEngine = (()=>{
 const ids=['orders','booking','crm','assistant','office'];
 const fresh=(id='orders')=>({id:ids.includes(id)?id:'orders',phase:'idle',step:0});
 function reduce(s, action, id){
  switch(action){
   case 'select': return fresh(id);
   case 'reset': return fresh(s.id);
   case 'run': return s.phase==='idle'||s.phase==='done'?{...fresh(s.id),phase:'running'}:s;
   case 'pause': return s.phase==='running'?{...s,phase:'paused'}:s;
   case 'resume':return s.phase==='paused'?{...s,phase:'running'}:s;
   case 'tick':if(s.phase!=='running')return s;return {...s,step:s.step+1,phase:s.step+1===4?'done':'running'};
   default:return s;
  }
 }
 return {fresh,reduce};
})();
