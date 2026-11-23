// Motion data is independent of rendering. All angles are degrees in a fixed 600x900 rig.
export const neutral = kind => ({elbow:0,wrist:0,head:0,headY:0,left:0,right:0,tablet:0,foot:0,smile:0,screen:0,gaze:kind==='desk'?1:0,actionBlink:0});

// Minimum-jerk interpolation has zero velocity AND acceleration at each hold.
export function track(t, points) {
 if (t <= points[0][0]) return points[0][1];
 for(let i=1;i<points.length;i++) {
  if(t <= points[i][0]) {
   const [a,x]=points[i-1],[b,y]=points[i];
   const u=(t-a)/(b-a),s=u*u*u*(10+u*(-15+6*u));
   return x+(y-x)*s;
  }
 }
 return points.at(-1)[1];
}

export const durations={rooftop:6200,desk:6400,bench:7000};
export function poseAt(kind, time) {
 const t=Math.max(0,Math.min(1,time)),p=neutral(kind);
 p.smile=track(t,[[0,0],[.19,1],[.73,1],[1,0]]);
 if(kind==='rooftop') {
  // Keep the original raised palm throughout, including rest and reduced motion.
  // The palm is already turned out in the artwork. Avoid folding it towards
  // the forearm: share a small wave between the elbow and wrist instead.
  p.elbow=track(t,[[0,0],[.17,-3],[.30,2],[.43,-3],[.56,2],[.69,-3],[.86,0],[1,0]]);
  p.wrist=track(t,[[0,0],[.17,-10],[.30,5],[.43,-10],[.56,5],[.69,-8],[.86,0],[1,0]]);
  // One readable greeting tilt follows the raised palm, rather than matching
  // every wrist oscillation. Hold the expression, then settle without a snap.
  p.head=track(t,[[0,0],[.10,-1.25],[.25,6],[.68,6],[.84,.8],[.94,-.4],[1,0]]);
  // A single small downward nod while the welcoming tilt is held. The
  // controller applies this rigid translation; there is no face deformation.
  p.headY=track(t,[[0,0],[.27,0],[.36,3],[.46,0],[1,0]]);
  // A short blink during anticipation makes the greeting less mechanical.
  p.actionBlink=track(t,[[0,0],[.08,0],[.093,1],[.104,1],[.116,0],[1,0]]);
 } else if(kind==='desk') {
  // Hands stay planted. Eye direction switches only behind closed eyelids.
  p.head=track(t,[[0,0],[.13,0],[.32,-3],[.62,-3],[.83,0],[1,0]]);
  p.gaze=track(t,[[0,1],[.207,1],[.223,0],[.692,0],[.708,1],[1,1]]);
  p.actionBlink=track(t,[[0,0],[.195,0],[.205,1],[.225,1],[.237,0],[.68,0],[.69,1],[.71,1],[.722,0],[1,0]]);
  p.screen=track(t,[[0,0],[.26,1],[.39,.3],[.53,.9],[.69,.3],[.86,0],[1,0]]);
 } else {
  // Independent head tilt; the support arm follows by a tenth of this angle around its elbow.
  p.head=track(t,[[0,0],[.13,-2],[.34,6],[.64,6],[.86,-1.5],[1,0]]);
  p.tablet=track(t,[[0,0],[.11,2],[.34,-13],[.66,-13],[.89,1.5],[1,0]]);
  p.foot=track(t,[[0,0],[.22,-4],[.42,11],[.60,-6],[.78,5],[1,0]]);
 }
 return p;
}

export function blinkAt(ms) {
 return track(ms,[[0,0],[70,1],[115,1],[205,0]]);
}
