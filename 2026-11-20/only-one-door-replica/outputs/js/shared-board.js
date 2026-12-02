/* Hell alpha: no network requests or classic identity creation. */
(function(root,factory){
 'use strict';
 if(typeof module==='object'&&module.exports)module.exports=factory();else root.OODSharedBoard=factory();
}(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 function createClient(){
   return {
     sync:function(){return Promise.resolve({ok:true,localOnly:true});},
     status:function(){return {state:'local',message:'地狱模式 Alpha · 成绩仅保存在本机'};},
     leaderboard:function(){return Promise.reject(new Error('地狱模式暂未开放公网榜'));}
   };
 }
 return {createClient:createClient};
}));
