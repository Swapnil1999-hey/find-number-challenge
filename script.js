(function(){
  var LEVELS={
    beginner:{name:'Beginner',count:60,target:30,time:120,speed:3,min:7.4,sz:'8%',fs:'clamp(12px,3.5vw,20px)',pen:0,
      desc:'60 numbers panel par, slow chalte hue. Galti par koi saza nahi.'},
    middle:{name:'Middle',count:100,target:50,time:100,speed:5.5,min:6.2,sz:'6.6%',fs:'clamp(10px,3vw,17px)',pen:0,
      desc:'100 numbers ki bheed mein 1 se 50 dhoondho. Medium speed.'},
    advanced:{name:'Advanced',count:150,target:60,time:90,speed:9,min:4.8,sz:'5.2%',fs:'clamp(9px,2.5vw,13px)',pen:3,
      desc:'150 numbers, tez raftaar. Galat tap par -3 second.'}
  };
  var lv='middle', L=LEVELS[lv];
  var board=document.getElementById('board'), prog=document.getElementById('prog'),
      clock=document.getElementById('clock'), hint=document.getElementById('hint'),
      overlay=document.getElementById('overlay'), title=document.getElementById('title'),
      lvtag=document.getElementById('lvtag'), ld=document.getElementById('ld'), ob=document.getElementById('ob');
  var C=2*Math.PI*48.5; prog.style.strokeDasharray=C; prog.style.strokeDashoffset=0;
  var objs=[], next=1, t0=0, last=0, running=false, raf=0, lost=0, R=42;

  function best(l){try{var b=localStorage.getItem('fnc-best-'+l);return b?parseFloat(b):null;}catch(e){return null;}}
  function saveBest(l,s){try{localStorage.setItem('fnc-best-'+l,String(s));}catch(e){}}
  function fmt(s){s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+('0'+(s%60)).slice(-2);}

  function layout(n,min){
    var pts=[], fails=0;
    while(pts.length<n){
      var a=Math.random()*Math.PI*2, r=Math.sqrt(Math.random())*(R-1);
      var x=50+r*Math.cos(a), y=50+r*Math.sin(a), ok=true;
      for(var i=0;i<pts.length;i++){var dx=pts[i][0]-x, dy=pts[i][1]-y; if(dx*dx+dy*dy<min*min){ok=false;break;}}
      if(ok){pts.push([x,y]);fails=0;} else if(++fails>3000){min-=0.3;fails=0;}
    }
    return pts;
  }
  function build(){
    board.innerHTML=''; objs=[];
    board.style.setProperty('--sz',L.sz); board.style.setProperty('--fs',L.fs);
    var pts=layout(L.count,L.min), nums=[];
    for(var i=1;i<=L.count;i++) nums.push(i);
    nums.sort(function(){return Math.random()-.5;});
    nums.forEach(function(n,i){
      var el=document.createElement('button');
      el.className='n'; el.textContent=n;
      var a=Math.random()*Math.PI*2, v=L.speed*(0.6+Math.random()*0.8);
      var o={el:el,n:n,x:pts[i][0],y:pts[i][1],vx:Math.cos(a)*v,vy:Math.sin(a)*v};
      el.style.left=o.x+'%'; el.style.top=o.y+'%';
      el.addEventListener('pointerdown',function(e){e.preventDefault();tap(o);});
      board.appendChild(el); objs.push(o);
    });
  }
  function move(dt){
    for(var i=0;i<objs.length;i++){
      var o=objs[i];
      o.x+=o.vx*dt; o.y+=o.vy*dt;
      var dx=o.x-50, dy=o.y-50, d=Math.sqrt(dx*dx+dy*dy);
      if(d>R){
        var nx=dx/d, ny=dy/d, dot=o.vx*nx+o.vy*ny;
        if(dot>0){o.vx-=2*dot*nx; o.vy-=2*dot*ny;}
        o.x=50+nx*R; o.y=50+ny*R;
      }
      o.el.style.left=o.x+'%'; o.el.style.top=o.y+'%';
    }
  }
  function setHint(){hint.innerHTML='Ab dhoondo: <b>'+next+'</b>';}
  function setTitle(){title.innerHTML=L.time+' SECOND MEIN <b>1 → '+L.target+'</b>?';lvtag.textContent=L.name;}
  function tick(now){
    var dt=Math.min(0.05,(now-last)/1000); last=now;
    move(dt);
    var el=(now-t0)/1000+lost, left=L.time-el;
    prog.style.strokeDashoffset=C*Math.min(1,el/L.time);
    clock.textContent=fmt(left);
    if(left<=0){finish(false,L.time);return;}
    raf=requestAnimationFrame(tick);
  }
  function tap(o){
    if(!running) return;
    if(o.n===next){
      o.el.classList.add('found'); next++;
      if(next>L.target){finish(true,(performance.now()-t0)/1000+lost);return;}
      setHint();
    } else {
      lost+=L.pen;
      o.el.classList.add('wrong'); board.classList.remove('shake'); void board.offsetWidth; board.classList.add('shake');
      setTimeout(function(){o.el.classList.remove('wrong');},300);
    }
  }
  function bestLine(){var b=best(lv);return b!==null?'Best ('+L.name+'): <b>'+b.toFixed(1)+' sec</b>':'';}
  function finish(win,secs){
    running=false; cancelAnimationFrame(raf); setCtl();
    var ot=document.getElementById('ot'), om=document.getElementById('om');
    if(win){
      ot.textContent='Shabaash! 🎉';
      om.innerHTML='Aapne <b>1 se '+L.target+'</b> sirf <b>'+secs.toFixed(1)+' sec</b> mein dhoond liye.';
      var b=best(lv);
      if(b===null||secs<b){saveBest(lv,secs);ob.textContent='Naya best time!';} else ob.innerHTML=bestLine();
    } else {
      ot.textContent='Time khatam ⏱️';
      om.innerHTML='Aap <b>'+(next-1)+'</b> tak pahunche. Dobara try karo!';
      ob.innerHTML=bestLine();
    }
    document.getElementById('start').textContent='Phir se khelo';
    overlay.classList.remove('hide');
  }
  function pick(l){
    lv=l; L=LEVELS[l];
    document.querySelectorAll('.lv').forEach(function(b){b.classList.toggle('on',b.dataset.l===l);});
    ld.textContent=L.desc; ob.innerHTML=bestLine();
    setTitle(); clock.textContent=fmt(L.time); prog.style.strokeDashoffset=0;
    next=1; build(); setHint();
  }
  function start(){
    cancelAnimationFrame(raf); next=1; lost=0; build(); setHint(); setTitle();
    prog.style.strokeDashoffset=0; clock.textContent=fmt(L.time);
    overlay.classList.add('hide');
    running=true; setCtl(); t0=performance.now(); last=t0; raf=requestAnimationFrame(tick);
  }
  document.querySelectorAll('.lv').forEach(function(b){b.addEventListener('click',function(){pick(b.dataset.l);});});
  function setCtl(){
    document.getElementById('bstop').disabled=!running;
    document.getElementById('bstart').textContent=running?'Restart':'Start';
  }
  function stopGame(){
    if(!running) return;
    running=false; cancelAnimationFrame(raf); setCtl();
    document.getElementById('ot').textContent='Game roka gaya ⏹️';
    document.getElementById('om').innerHTML='Aap <b>'+(next-1)+'</b> tak pahunche. Level chuno aur dobara shuru karo.';
    ob.innerHTML=bestLine();
    document.getElementById('start').textContent='Shuru karo';
    overlay.classList.remove('hide');
  }
  document.getElementById('start').addEventListener('click',start);
  document.getElementById('bstart').addEventListener('click',start);
  document.getElementById('bstop').addEventListener('click',stopGame);
  setCtl();
  pick('middle');
})();
