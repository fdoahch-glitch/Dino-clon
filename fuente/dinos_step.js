step(a,duck){if(lc===null)lc=clock;const dt=Math.min(.1,Math.max(0,clock-lc));lc=clock;
    const run=state==="play"&&speed>.5,A=R.A;
    /* dinos nuevos (8-dic): Correr, Agacharse y Saltar se mezclan; si el modelo no las trae, queda el comportamiento anterior */
    if(A.Duck&&A.Jump&&A.Run){
     if(!run){if(R.m3){R.m3=0;for(const n of["Run","Duck","Jump"])A[n].fadeOut(.25);R.act=null}play("Idle");R.mix.update(dt);return}
     if(!R.m3){R.m3=1;if(A.Idle&&A.Idle.isRunning())A.Idle.fadeOut(.2);if(A.Neck_Look&&A.Neck_Look.isRunning())A.Neck_Look.fadeOut(.2);
      for(const n of["Run","Duck","Jump"]){const x=A[n];x.reset();x.enabled=true;x.setEffectiveTimeScale(1);x.play();x.setEffectiveWeight(n==="Run"?1:0)}
      A.Jump.setLoop(T.LoopOnce,1);A.Jump.clampWhenFinished=true;R.act="Run3";R.wj=a?1:0;R.wd=0;R.air=a}
     const ts=Math.max(.75,Math.min(1.45,speed/20));A.Run.setEffectiveTimeScale(ts);A.Duck.setEffectiveTimeScale(ts);A.Duck.time=A.Run.time%A.Duck.getClip().duration;
     if(a&&!R.air){A.Jump.reset();A.Jump.enabled=true;A.Jump.play()}R.air=a;
     R.wj+=((a?1:0)-R.wj)*Math.min(1,dt*(a?16:10));R.wd+=((duck>0?1:0)-R.wd)*Math.min(1,dt*14);
     A.Jump.setEffectiveWeight(R.wj);A.Run.setEffectiveWeight((1-R.wj)*(1-R.wd));A.Duck.setEffectiveWeight((1-R.wj)*R.wd);
     R.mix.update(dt);return}
    play(run?"Run":"Idle");
    if(run&&A.Run)A.Run.timeScale=Math.max(.75,Math.min(1.45,speed/20))*(a?.3:1);
    R.mix.update(dt)}};
