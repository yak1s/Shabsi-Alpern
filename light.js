// Indirect window light and low-cost specular reflections for software rendering.
// Real-time hardware uses the physically based materials and mapped spotlights.
export function studioLight(material,source,day) {
  material.onBeforeCompile=shader=>{
    shader.uniforms.daylight=day;
    shader.uniforms.polish={value:source.metalness || 0};
    shader.uniforms.gloss={value:1-source.roughness};
    shader.vertexShader='varying vec3 worldP;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      vec4 localV=vec4(transformed,1.);
      #ifdef USE_INSTANCING
       localV=instanceMatrix*localV;
      #endif
      worldP=(modelMatrix*localV).xyz;
    `);
    shader.fragmentShader=`
    varying vec3 worldP;
    uniform float daylight;
    uniform float gloss;
    uniform float polish;
    float lights(float x) {return min(min(abs(x+1.97),abs(x)),abs(x-1.75));}
    float falloff(vec2 d){return max(0.,1.-dot(d,d));}
    `+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 P=worldP;
      vec3 N=inverseTransformDirection(normal,viewMatrix);
      vec3 V=normalize(cameraPosition-P);
      vec3 R=reflect(-V,N);
      float fresnel=pow(max(0.,1.-abs(dot(N,V))),3.);
      float edge=min(min(2.45-abs(P.x),3.1-P.y),min(P.z+3.12,5.1-P.z));
      float ao=.72+.28*smoothstep(.0,.36, P.y);
      if(P.y<.005)ao=.68+.32*smoothstep(0.,.46,edge);
      else {
        if(abs(N.x)>.98)ao*=.79+.21*smoothstep(0.,.44,min(min(3.1-P.y,P.z+3.12),5.1-P.z));
        if(abs(N.z)>.98)ao*=.76+.24*smoothstep(0.,.5,min(2.45-abs(P.x),3.1-P.y));
      }
      float back=1.-smoothstep(-3.12,4.9,P.z);
      outgoingLight*=ao*(.746+.15*back);
      // Indirect light is limited to the openings and their actual reveals.
      float wEdge=max(lights(P.x)-.395,abs(P.y-1.9)-.882);
      float jamb=(1.-smoothstep(.0,.112,wEdge))*(1.-smoothstep(.012,.24,abs(P.z+3.16)));
      outgoingLight+=daylight*(.012+.27*jamb)*vec3(1.,.8,.58)*diffuseColor.rgb;
      vec2 sunUV=P.xy+vec2(.408,.625)*(P.z+3.20);
      float u=lights(sunUV.x), h=abs(sunUV.y-1.9);
      float sun=(1.-smoothstep(.31,.41,u))*(1.-smoothstep(.74,.87,h))*max(0.,dot(N,normalize(vec3(.408,.625,-1.))));
      float stripe=smoothstep(.046,.066,u)*smoothstep(.28,.30,.56-u);
      vec3 sunColor=mix(vec3(1.,.45,.16),vec3(1.,.76,.49),stripe);
      sunColor=mix(vec3(.78,.51,1.),sunColor,smoothstep(.063,.092,u));
      float band=min(abs(sunUV.y-1.20),abs(sunUV.y-1.425));
      sunColor=mix(vec3(.62,.43,.86),sunColor,smoothstep(.034,.066,band));
      if(u<.043&&band<.05)sunColor=mix(vec3(.91,.036,.064),sunColor,smoothstep(.027,.055,u+band));
      sunColor*=.46+.54*smoothstep(.001,.017,abs(band-.052));
      float roundel=length(vec2(u,sunUV.y-2.05));
      sunColor=mix(vec3(.96,.34,.34),sunColor,smoothstep(.25,.31,roundel));
      sunColor*=.36+.64*smoothstep(.002,.021,min(abs(u-.08),abs(u-.265)));
      if(P.y<.01){
         float shade=(1.-smoothstep(1.10,1.23,abs(P.x+.24)))*(1.-smoothstep(.4,.52,abs(P.z+.03)));
         sun*=1.-shade;
      }
      outgoingLight+=daylight*4.25*sunColor*sun*(diffuseColor.rgb+vec3(.025));
      if(P.z< -2.5){
        float frameDist=max(abs(lights(P.x))-.43,abs(P.y-1.91)-.95);
        float occlude=smoothstep(.03,.088,frameDist)*(1.-smoothstep(.09,.16,frameDist));
        outgoingLight*=1.-.17*occlude;
      }
      if(abs(P.x)>2.32){
        float wallLow=1.-smoothstep(.61,1.33,P.y);
        outgoingLight*=1.-wallLow*.27;
      }
      if(P.z>-.84&&P.z<-.765&&P.y<.74&&abs(P.x+.045)<1.17){
        outgoingLight*=.62+.38*smoothstep(.0,.16,.74-P.y);
      }
      float t=(P.z+3.18)/max(.001,-R.z);
      vec2 q=P.xy+R.xy*t;
      float blur=.012+.53*pow(1.-gloss,2.)+.019*t;
      float strip=(1.-smoothstep(.28,.39+blur,lights(q.x)))*(1.-smoothstep(.71,.83+blur,abs(q.y-1.94)))*step(.001,-R.z);
      vec3 env=mix(vec3(.118,.106,.091),vec3(.53,.46,.37),smoothstep(.02,.14,R.y));
      env+=vec3(.44,.37,.32)*smoothstep(.54,.59,R.y);
      float col=lights(q.x);
      vec3 tint=mix(vec3(.77,.69,1.),vec3(1.,.69,.43),smoothstep(.055,.088+blur,col));
      tint*=.65+.35*smoothstep(0.,.024+blur,min(abs(col-.084),abs(col-.267)));
      env+=daylight*strip*tint*2.65;
      // Leather picks up a broad, grazing highlight from the high window.
      if(abs(P.x+.195)<.33&&P.z< -1.82&&P.z> -2.55&&P.y>.56&&P.y<1.49){
        float sky=.085*pow(max(0.,dot(R,normalize(vec3(-.64,.5,.8)))),6.);
        float edgeLight=.16*pow(max(0.,dot(N,normalize(vec3(.8,.64,-.16)))),5.);
        outgoingLight+=daylight*vec3(1.,.8,.67)*(sky+edgeLight+.097*fresnel);
      }
      if(P.z>2.51&&P.z<4.06&&P.x< -2.0&&P.y<2.2){
        float bay=fract((P.y-.11)/.42);
        outgoingLight*=.67+.39*smoothstep(.01,.26,bay)*(1.-smoothstep(.74,1.,bay));
        outgoingLight+=vec3(.04,.023,.012)*max(0.,N.x)*smoothstep(-2.35,-2.13,P.x);
      }
      if(P.x< -1.85&&P.z>1.81&&P.z<2.40&&P.y<2.05){
        outgoingLight+=vec3(.037,.037,.042)*pow(max(0.,dot(N,normalize(vec3(.4,.32,-.8)))),2.);
      }
      if(P.y<.008){
        float deskShadow=(1.-smoothstep(1.08,1.37,abs(P.x+.045)))*(1.-smoothstep(.36,.64,abs(P.z+1.08)));
        outgoingLight*=1.-deskShadow*.24;
      }
      env+=vec3(.34,.245,.163)*pow(max(0.,dot(R,normalize(vec3(-.92,.36,.03)))),9.);
      float rim=1.-smoothstep(.0,.18,abs(R.y-.22));
      outgoingLight=mix(outgoingLight,outgoingLight*.36+diffuseColor.rgb*env+vec3(.45,.37,.32)*rim,polish);
      outgoingLight+=env*(.085+.46*fresnel)*gloss*gloss*(1.-polish);
      outgoingLight+=vec3(.074,.054,.044)*gloss*fresnel;
      outgoingLight*=vec3(1.016,.948,.891);
      outgoingLight+=daylight*vec3(.033,.019,.008)*back*fresnel;
      #include <opaque_fragment>
    `);
  };
}

// Planar reflections of the actual leaded panes. One shared atlas, no second
// scene render. Surface roughness selects the mip level from the atlas.
export function glazing(mesh,atlas,day,finish) {
  const mat=mesh.material, prior=mat.onBeforeCompile;
  mat.customProgramCacheKey=()=> 'glazing-3-'+finish;
  mat.onBeforeCompile=(shader,renderer)=>{
    prior.call(mat,shader,renderer);
    shader.uniforms.glassAtlas={value:atlas};
    shader.uniforms.sunAmount=day;
    shader.vertexShader='varying vec3 paneP;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      paneP=(modelMatrix*vec4(transformed,1.)).xyz;
    `);
    shader.fragmentShader='varying vec3 paneP;uniform sampler2D glassAtlas;uniform float sunAmount;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      {
        vec3 approach=normalize(paneP-cameraPosition);
        vec3 mirror=reflect(approach,vec3(0.,1.,0.));
        vec2 hit=paneP.xy+mirror.xy*((paneP.z+3.20)/max(.005,-mirror.z));
        float bay=hit.x<-.985?0.:hit.x<.875?1.:2.;
        float sx=hit.x-(bay<.5?-1.97:bay<1.5?0.:1.75);
        vec2 st=vec2(sx/.77,(hit.y-1.915)/1.79)+.5;
        vec2 dist=abs(st-.5);
        float edge=1.-smoothstep(.436,.526,max(dist.x,dist.y));
        vec2 lookup=(clamp(st,.02,.98)+vec2(bay,0.))/vec2(3.,1.);
        vec3 rgb=texture2D(glassAtlas,lookup,${finish==='stone'?'1.42':'1.04'}).rgb;
        float visibility=step(.005,-mirror.z)*step(.0,mirror.y)*smoothstep(.83,.99,inverseTransformDirection(normal,viewMatrix).y);
        float shine=.052+.59*pow(1.-clamp(mirror.y,0.,1.),4.);
        ${finish==='stone'?`
          float screenX=paneP.x+mirror.x*(paneP.z+1.14)/max(.005,-mirror.z);
          float blocked=(1.-smoothstep(1.05,1.25,abs(screenX+.045)))*smoothstep(-1.00,.28,paneP.z);
          shine*=1.-blocked*.93;
          outgoingLight*=.86;
        `:`
          shine*=${finish==='leather'?'.58':'1.38'};
          float plume=1.-smoothstep(.0,.44,length((paneP.xz-vec2(.282,-.84))*vec2(1.,1.4)));
          outgoingLight+=vec3(.069,.045,.016)*plume*sunAmount;
        `}
        outgoingLight+=rgb*vec3(1.25,1.,.8)*shine*visibility*edge*sunAmount;
      }
      #include <opaque_fragment>
    `);
  };
  mat.needsUpdate=true;
}

// World-space irradiance from a visibility pass through the furnished room.
// R is ambient visibility, G is the open window area, B is direct sun.
export function bakedSurface(mat,atlas,day,kind,software){
 const old=mat.onBeforeCompile,base=mat.customProgramCacheKey();
 mat.customProgramCacheKey=()=>base+'-lighting4-'+kind;
 mat.onBeforeCompile=(s,r)=>{
  old.call(mat,s,r);
  s.uniforms.bake={value:atlas};s.uniforms.warmDay=day;
  s.vertexShader='varying vec3 bakePos;\n'+s.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    bakePos=(modelMatrix*vec4(transformed,1.)).xyz;
  `);
  s.fragmentShader=`
  varying vec3 bakePos;
  uniform sampler2D bake;
  uniform float warmDay;
  vec3 visibilityAt(vec3 p){
    vec3 unitPosition=(p+vec3(2.45,0.,3.12))/vec3(4.9,3.1,8.22);
    vec2 st;
    ${kind==='floor'?'st=unitPosition.xz*vec2(640.,1024.);':
       kind==='desk'?'st=vec2(640.,768.)+clamp((p.xz+vec2(1.195,1.51))/vec2(2.3,.86),.002,.998)*vec2(1024.,384.);':`
    if(abs(p.x)>2.448)st=vec2(640.,p.x<0.?0.:384.)+unitPosition.zy*vec2(1024.,384.);
    else st=vec2(0.,p.z<0.?1024.:1408.)+unitPosition.xy*vec2(640.,384.);
    `}
    return texture2D(bake,(st+.0001)/vec2(1664.,1792.)).rgb;
  }
  `+s.fragmentShader;
  if(software)s.fragmentShader=s.fragmentShader.replace('sunColor*sun*','sunColor*sun*visibilityAt(bakePos).b*');
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
  {
    vec3 vis=visibilityAt(bakePos);
    float factor=clamp(vis.r,0.,1.);
    vec3 P=bakePos;
    float bounce=warmDay*(1.-smoothstep(-3.25,3.45,P.z));
    vec3 reflected=vec3(1.,.674,.392)*bounce*vis.g;
    ${kind==='wall'?`
      float side=abs(P.x)>2.441?1.:0.;
      float edge=min(min(P.y,3.1-P.y),mix(2.45-abs(P.x),min(P.z+3.12,5.1-P.z),side));
      outgoingLight*=.76+.24*smoothstep(.0,.29,edge);
      outgoingLight+=diffuseColor.rgb*reflected*.32;
      outgoingLight*=.44+.64*factor;
    `:kind==='desk'?`
      float side=smoothstep(.3,.8,inverseTransformDirection(normal,viewMatrix).y);
      outgoingLight+=diffuseColor.rgb*reflected*.23;
      outgoingLight+=vec3(.13,.068,.026)*vis.b*bounce*side;
      outgoingLight*=mix(1.,.26+.79*factor,side);
    `:`
      outgoingLight+=diffuseColor.rgb*reflected*.42;
      outgoingLight*=.29+.79*factor;
    `}
  }
  #include <opaque_fragment>
  `);
 };
 mat.needsUpdate=true;
}
