(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const o of s)if(o.type==="childList")for(const r of o.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&n(r)}).observe(document,{childList:!0,subtree:!0});function e(s){const o={};return s.integrity&&(o.integrity=s.integrity),s.referrerPolicy&&(o.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?o.credentials="include":s.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function n(s){if(s.ep)return;s.ep=!0;const o=e(s);fetch(s.href,o)}})();/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Ca="187",ru=0,hl=1,au=2,Ts=1,lu=2,ys=3,Pi=0,hn=1,Me=2,ts=0,As=1,Qn=2,ul=3,dl=4,cu=5,ji=100,hu=101,uu=102,du=103,fu=104,pu=200,mu=201,gu=202,xu=203,Oc=204,zc=205,_u=206,vu=207,Mu=208,yu=209,Su=210,bu=211,wu=212,Eu=213,Tu=214,kr=0,Nr=1,Ur=2,Ps=3,Fr=4,Or=5,zr=6,Br=7,Bc=0,Au=1,Ru=2,Kn=0,Gc=1,Hc=2,Vc=3,Wc=4,Xc=5,Yc=6,qc=7,fl="attached",Cu="detached",Zc=300,ns=301,Ls=302,Yo=303,qo=304,Is=1e3,Fn=1001,Gr=1002,Qe=1003,Pu=1004,Xs=1005,cn=1006,Zo=1007,ui=1008,xn=1009,$c=1010,Kc=1011,Ds=1012,Pa=1013,Bn=1014,Cn=1015,Gn=1016,La=1017,Ia=1018,is=1020,Jc=35902,Qc=35899,jc=1021,th=1022,Pn=1023,fi=1026,di=1027,eh=1028,Da=1029,Li=1030,ka=1031,Na=1033,wo=33776,Eo=33777,To=33778,Ao=33779,Hr=35840,Vr=35841,Wr=35842,Xr=35843,Yr=36196,qr=37492,Zr=37496,$r=37488,Kr=37489,Io=37490,Jr=37491,Qr=37808,jr=37809,ta=37810,ea=37811,na=37812,ia=37813,sa=37814,oa=37815,ra=37816,aa=37817,la=37818,ca=37819,ha=37820,ua=37821,da=36492,fa=36494,pa=36495,ma=36283,ga=36284,Do=36285,xa=36286,Lu=3200,_a=0,Iu=1,hi="",sn="srgb",ko="srgb-linear",No="linear",Pe="srgb",$o=7680,Du=519,ku=512,Nu=513,Uu=514,nh=515,Fu=516,Ou=517,ih=518,sh=519,zu=35044,pl="300 es",Ln=2e3,ks=2001;function Bu(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function Uo(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Gu(){const i=Uo("canvas");return i.style.display="block",i}const ml={};function gl(...i){const t="THREE."+i.shift();console.log(t,...i)}function oh(i){const t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){const e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function ne(...i){i=oh(i);const t="THREE."+i.shift();{const e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function we(...i){i=oh(i);const t="THREE."+i.shift();{const e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function Ro(...i){const t=i.join(" ");t in ml||(ml[t]=!0,ne(...i))}function Hu(i,t,e){return new Promise(function(n,s){function o(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(o,e);break;default:n()}}setTimeout(o,e)})}const Vu={[kr]:kr,[Ur]:zr,[Fr]:Fr,[Ps]:Or,[Nr]:Nr,[zr]:Ur,[Br]:Br,[Or]:Ps};class Ni{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){const n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){const n=this._listeners;if(n===void 0)return;const s=n[t];if(s!==void 0){const o=s.indexOf(e);o!==-1&&s.splice(o,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const n=e[t.type];if(n!==void 0){t.target=this;const s=n.slice(0);for(let o=0,r=s.length;o<r;o++)s[o].call(this,t);t.target=null}}}const en=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Ko=Math.PI/180,va=180/Math.PI;function Ui(){const i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(en[i&255]+en[i>>8&255]+en[i>>16&255]+en[i>>24&255]+"-"+en[t&255]+en[t>>8&255]+"-"+en[t>>16&15|64]+en[t>>24&255]+"-"+en[e&63|128]+en[e>>8&255]+"-"+en[e>>16&255]+en[e>>24&255]+en[n&255]+en[n>>8&255]+en[n>>16&255]+en[n>>24&255]).toLowerCase()}function me(i,t,e){return Math.max(t,Math.min(e,i))}function Wu(i,t){return(i%t+t)%t}function Jo(i,t,e){return(1-e)*i+e*t}function Xu(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Ua(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Yu(i,t){if(t.constructor===Float32Array)return i;const e=Ua(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/e,-1)}function qu(i,t){if(t.constructor===Float32Array)return i;const e=Ua(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*e)}class Lt{static{this.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=me(this.x,t.x,e.x),this.y=me(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=me(this.x,t,e),this.y=me(this.y,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(me(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(me(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),s=Math.sin(e),o=this.x-t.x,r=this.y-t.y;return this.x=o*n-r*s+t.x,this.y=o*s+r*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class xi{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,o,r,a){let l=n[s+0],c=n[s+1],h=n[s+2],u=n[s+3],p=o[r+0],d=o[r+1],f=o[r+2],_=o[r+3];if(u!==_||l!==p||c!==d||h!==f){let m=l*p+c*d+h*f+u*_;m<0&&(p=-p,d=-d,f=-f,_=-_,m=-m);let g=1-a;if(m<.9995){const v=Math.acos(m),S=Math.sin(v);g=Math.sin(g*v)/S,a=Math.sin(a*v)/S,l=l*g+p*a,c=c*g+d*a,h=h*g+f*a,u=u*g+_*a}else{l=l*g+p*a,c=c*g+d*a,h=h*g+f*a,u=u*g+_*a;const v=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=v,c*=v,h*=v,u*=v}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,s,o,r){const a=n[s],l=n[s+1],c=n[s+2],h=n[s+3],u=o[r],p=o[r+1],d=o[r+2],f=o[r+3];return t[e]=a*f+h*u+l*d-c*p,t[e+1]=l*f+h*p+c*u-a*d,t[e+2]=c*f+h*d+a*p-l*u,t[e+3]=h*f-a*u-l*p-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,s=t._y,o=t._z,r=t._order,a=Math.cos,l=Math.sin,c=a(n/2),h=a(s/2),u=a(o/2),p=l(n/2),d=l(s/2),f=l(o/2);switch(r){case"XYZ":this._x=p*h*u+c*d*f,this._y=c*d*u-p*h*f,this._z=c*h*f+p*d*u,this._w=c*h*u-p*d*f;break;case"YXZ":this._x=p*h*u+c*d*f,this._y=c*d*u-p*h*f,this._z=c*h*f-p*d*u,this._w=c*h*u+p*d*f;break;case"ZXY":this._x=p*h*u-c*d*f,this._y=c*d*u+p*h*f,this._z=c*h*f+p*d*u,this._w=c*h*u-p*d*f;break;case"ZYX":this._x=p*h*u-c*d*f,this._y=c*d*u+p*h*f,this._z=c*h*f-p*d*u,this._w=c*h*u+p*d*f;break;case"YZX":this._x=p*h*u+c*d*f,this._y=c*d*u+p*h*f,this._z=c*h*f-p*d*u,this._w=c*h*u-p*d*f;break;case"XZY":this._x=p*h*u-c*d*f,this._y=c*d*u-p*h*f,this._z=c*h*f+p*d*u,this._w=c*h*u+p*d*f;break;default:ne("Quaternion: .setFromEuler() encountered an unknown order: "+r)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],s=e[4],o=e[8],r=e[1],a=e[5],l=e[9],c=e[2],h=e[6],u=e[10],p=n+a+u;if(p>0){const d=.5/Math.sqrt(p+1);this._w=.25/d,this._x=(h-l)*d,this._y=(o-c)*d,this._z=(r-s)*d}else if(n>a&&n>u){const d=2*Math.sqrt(1+n-a-u);this._w=(h-l)/d,this._x=.25*d,this._y=(s+r)/d,this._z=(o+c)/d}else if(a>u){const d=2*Math.sqrt(1+a-n-u);this._w=(o-c)/d,this._x=(s+r)/d,this._y=.25*d,this._z=(l+h)/d}else{const d=2*Math.sqrt(1+u-n-a);this._w=(r-s)/d,this._x=(o+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(me(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,s=t._y,o=t._z,r=t._w,a=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+r*a+s*c-o*l,this._y=s*h+r*l+o*a-n*c,this._z=o*h+r*c+n*l-s*a,this._w=r*h-n*a-s*l-o*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,s=t._y,o=t._z,r=t._w,a=this.dot(t);a<0&&(n=-n,s=-s,o=-o,r=-r,a=-a);let l=1-e;if(a<.9995){const c=Math.acos(a),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+o*e,this._w=this._w*l+r*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+o*e,this._w=this._w*l+r*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),o=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),o*Math.sin(e),o*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class z{static{this.prototype.isVector3=!0}constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(xl.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(xl.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,s=this.z,o=t.elements;return this.x=o[0]*e+o[3]*n+o[6]*s,this.y=o[1]*e+o[4]*n+o[7]*s,this.z=o[2]*e+o[5]*n+o[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,o=t.elements,r=1/(o[3]*e+o[7]*n+o[11]*s+o[15]);return this.x=(o[0]*e+o[4]*n+o[8]*s+o[12])*r,this.y=(o[1]*e+o[5]*n+o[9]*s+o[13])*r,this.z=(o[2]*e+o[6]*n+o[10]*s+o[14])*r,this}applyQuaternion(t){const e=this.x,n=this.y,s=this.z,o=t.x,r=t.y,a=t.z,l=t.w,c=2*(r*s-a*n),h=2*(a*e-o*s),u=2*(o*n-r*e);return this.x=e+l*c+r*u-a*h,this.y=n+l*h+a*c-o*u,this.z=s+l*u+o*h-r*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,s=this.z,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s,this.y=o[1]*e+o[5]*n+o[9]*s,this.z=o[2]*e+o[6]*n+o[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=me(this.x,t.x,e.x),this.y=me(this.y,t.y,e.y),this.z=me(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=me(this.x,t,e),this.y=me(this.y,t,e),this.z=me(this.z,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(me(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,s=t.y,o=t.z,r=e.x,a=e.y,l=e.z;return this.x=s*l-o*a,this.y=o*r-n*l,this.z=n*a-s*r,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Qo.copy(this).projectOnVector(t),this.sub(Qo)}reflect(t){return this.sub(Qo.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(me(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Qo=new z,xl=new xi;class ae{static{this.prototype.isMatrix3=!0}constructor(t,e,n,s,o,r,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,o,r,a,l,c)}set(t,e,n,s,o,r,a,l,c){const h=this.elements;return h[0]=t,h[1]=s,h[2]=a,h[3]=e,h[4]=o,h[5]=l,h[6]=n,h[7]=r,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,o=this.elements,r=n[0],a=n[3],l=n[6],c=n[1],h=n[4],u=n[7],p=n[2],d=n[5],f=n[8],_=s[0],m=s[3],g=s[6],v=s[1],S=s[4],M=s[7],b=s[2],w=s[5],x=s[8];return o[0]=r*_+a*v+l*b,o[3]=r*m+a*S+l*w,o[6]=r*g+a*M+l*x,o[1]=c*_+h*v+u*b,o[4]=c*m+h*S+u*w,o[7]=c*g+h*M+u*x,o[2]=p*_+d*v+f*b,o[5]=p*m+d*S+f*w,o[8]=p*g+d*M+f*x,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],s=t[2],o=t[3],r=t[4],a=t[5],l=t[6],c=t[7],h=t[8];return e*r*h-e*a*c-n*o*h+n*a*l+s*o*c-s*r*l}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],o=t[3],r=t[4],a=t[5],l=t[6],c=t[7],h=t[8],u=h*r-a*c,p=a*l-h*o,d=c*o-r*l,f=e*u+n*p+s*d;if(f===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/f;return t[0]=u*_,t[1]=(s*c-h*n)*_,t[2]=(a*n-s*r)*_,t[3]=p*_,t[4]=(h*e-s*l)*_,t[5]=(s*o-a*e)*_,t[6]=d*_,t[7]=(n*l-c*e)*_,t[8]=(r*e-n*o)*_,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,o,r,a){const l=Math.cos(o),c=Math.sin(o);return this.set(n*l,n*c,-n*(l*r+c*a)+r+t,-s*c,s*l,-s*(-c*r+l*a)+a+e,0,0,1),this}scale(t,e){return Ro("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(jo.makeScale(t,e)),this}rotate(t){return Ro("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(jo.makeRotation(-t)),this}translate(t,e){return Ro("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(jo.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const jo=new ae,_l=new ae().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),vl=new ae().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Zu(){const i={enabled:!0,workingColorSpace:ko,spaces:{},convert:function(s,o,r){return this.enabled===!1||o===r||!o||!r||(this.spaces[o].transfer===Pe&&(s.r=Jn(s.r),s.g=Jn(s.g),s.b=Jn(s.b)),this.spaces[o].primaries!==this.spaces[r].primaries&&(s.applyMatrix3(this.spaces[o].toXYZ),s.applyMatrix3(this.spaces[r].fromXYZ)),this.spaces[r].transfer===Pe&&(s.r=es(s.r),s.g=es(s.g),s.b=es(s.b))),s},workingToColorSpace:function(s,o){return this.convert(s,this.workingColorSpace,o)},colorSpaceToWorking:function(s,o){return this.convert(s,o,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===hi?No:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,o=this.workingColorSpace){return s.fromArray(this.spaces[o].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,o,r){return s.copy(this.spaces[r].fromXYZ).multiply(this.spaces[o].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[ko]:{primaries:t,whitePoint:n,transfer:No,toXYZ:_l,fromXYZ:vl,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:sn},outputColorSpaceConfig:{drawingBufferColorSpace:sn}},[sn]:{primaries:t,whitePoint:n,transfer:Pe,toXYZ:_l,fromXYZ:vl,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:sn}}}),i}const ve=Zu();function Jn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function es(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let zi;class $u{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{zi===void 0&&(zi=Uo("canvas")),zi.width=t.width,zi.height=t.height;const s=zi.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=zi}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=Uo("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const s=n.getImageData(0,0,t.width,t.height),o=s.data;for(let r=0;r<o.length;r++)o[r]=Jn(o[r]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Jn(e[n]/255)*255):e[n]=Jn(e[n]);return{data:e,width:t.width,height:t.height}}else return ne("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let Ku=0;class Fa{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Ku++}),this.uuid=Ui(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){const e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let o;if(Array.isArray(s)){o=[];for(let r=0,a=s.length;r<a;r++)s[r].isDataTexture?o.push(tr(s[r].image)):o.push(tr(s[r]))}else o=tr(s);n.url=o}return e||(t.images[this.uuid]=n),n}}function tr(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?$u.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(ne("Texture: Unable to serialize Texture."),{})}let Ju=0;const er=new z;class on extends Ni{constructor(t=on.DEFAULT_IMAGE,e=on.DEFAULT_MAPPING,n=Fn,s=Fn,o=cn,r=ui,a=Pn,l=xn,c=on.DEFAULT_ANISOTROPY,h=hi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Ju++}),this.uuid=Ui(),this.name="",this.source=new Fa(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=o,this.minFilter=r,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new Lt(0,0),this.repeat=new Lt(1,1),this.center=new Lt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ae,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(er).x}get height(){return this.source.getSize(er).y}get depth(){return this.source.getSize(er).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(const e in t){const n=t[e];if(n===void 0){ne(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){ne(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Zc)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Is:t.x=t.x-Math.floor(t.x);break;case Fn:t.x=t.x<0?0:1;break;case Gr:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Is:t.y=t.y-Math.floor(t.y);break;case Fn:t.y=t.y<0?0:1;break;case Gr:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}on.DEFAULT_IMAGE=null;on.DEFAULT_MAPPING=Zc;on.DEFAULT_ANISOTROPY=1;class Le{static{this.prototype.isVector4=!0}constructor(t=0,e=0,n=0,s=1){this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,o=this.w,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s+r[12]*o,this.y=r[1]*e+r[5]*n+r[9]*s+r[13]*o,this.z=r[2]*e+r[6]*n+r[10]*s+r[14]*o,this.w=r[3]*e+r[7]*n+r[11]*s+r[15]*o,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,o;const l=t.elements,c=l[0],h=l[4],u=l[8],p=l[1],d=l[5],f=l[9],_=l[2],m=l[6],g=l[10];if(Math.abs(h-p)<.01&&Math.abs(u-_)<.01&&Math.abs(f-m)<.01){if(Math.abs(h+p)<.1&&Math.abs(u+_)<.1&&Math.abs(f+m)<.1&&Math.abs(c+d+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const S=(c+1)/2,M=(d+1)/2,b=(g+1)/2,w=(h+p)/4,x=(u+_)/4,y=(f+m)/4;return S>M&&S>b?S<.01?(n=0,s=.707106781,o=.707106781):(n=Math.sqrt(S),s=w/n,o=x/n):M>b?M<.01?(n=.707106781,s=0,o=.707106781):(s=Math.sqrt(M),n=w/s,o=y/s):b<.01?(n=.707106781,s=.707106781,o=0):(o=Math.sqrt(b),n=x/o,s=y/o),this.set(n,s,o,e),this}let v=Math.sqrt((m-f)*(m-f)+(u-_)*(u-_)+(p-h)*(p-h));return Math.abs(v)<.001&&(v=1),this.x=(m-f)/v,this.y=(u-_)/v,this.z=(p-h)/v,this.w=Math.acos((c+d+g-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=me(this.x,t.x,e.x),this.y=me(this.y,t.y,e.y),this.z=me(this.z,t.z,e.z),this.w=me(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=me(this.x,t,e),this.y=me(this.y,t,e),this.z=me(this.z,t,e),this.w=me(this.w,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(me(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Qu extends Ni{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:cn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new Le(0,0,t,e),this.scissorTest=!1,this.viewport=new Le(0,0,t,e),this.textures=[];const s=n.count;for(let o=0;o<s;o++)this.textures[o]=new on({width:t,height:e,depth:n.depth}),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){const e={minFilter:cn,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,o=this.textures.length;s<o;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const s=Object.assign({},t.textures[e].image);this.textures[e].source=new Fa(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){const e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class On extends Qu{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class rh extends on{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Qe,this.minFilter=Qe,this.wrapR=Fn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class ju extends on{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Qe,this.minFilter=Qe,this.wrapR=Fn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}}class ge{static{this.prototype.isMatrix4=!0}constructor(t,e,n,s,o,r,a,l,c,h,u,p,d,f,_,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,o,r,a,l,c,h,u,p,d,f,_,m)}set(t,e,n,s,o,r,a,l,c,h,u,p,d,f,_,m){const g=this.elements;return g[0]=t,g[4]=e,g[8]=n,g[12]=s,g[1]=o,g[5]=r,g[9]=a,g[13]=l,g[2]=c,g[6]=h,g[10]=u,g[14]=p,g[3]=d,g[7]=f,g[11]=_,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new ge().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();const e=this.elements,n=t.elements,s=1/Bi.setFromMatrixColumn(t,0).length(),o=1/Bi.setFromMatrixColumn(t,1).length(),r=1/Bi.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*o,e[5]=n[5]*o,e[6]=n[6]*o,e[7]=0,e[8]=n[8]*r,e[9]=n[9]*r,e[10]=n[10]*r,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,s=t.y,o=t.z,r=Math.cos(n),a=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(o),u=Math.sin(o);if(t.order==="XYZ"){const p=r*h,d=r*u,f=a*h,_=a*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=d+f*c,e[5]=p-_*c,e[9]=-a*l,e[2]=_-p*c,e[6]=f+d*c,e[10]=r*l}else if(t.order==="YXZ"){const p=l*h,d=l*u,f=c*h,_=c*u;e[0]=p+_*a,e[4]=f*a-d,e[8]=r*c,e[1]=r*u,e[5]=r*h,e[9]=-a,e[2]=d*a-f,e[6]=_+p*a,e[10]=r*l}else if(t.order==="ZXY"){const p=l*h,d=l*u,f=c*h,_=c*u;e[0]=p-_*a,e[4]=-r*u,e[8]=f+d*a,e[1]=d+f*a,e[5]=r*h,e[9]=_-p*a,e[2]=-r*c,e[6]=a,e[10]=r*l}else if(t.order==="ZYX"){const p=r*h,d=r*u,f=a*h,_=a*u;e[0]=l*h,e[4]=f*c-d,e[8]=p*c+_,e[1]=l*u,e[5]=_*c+p,e[9]=d*c-f,e[2]=-c,e[6]=a*l,e[10]=r*l}else if(t.order==="YZX"){const p=r*l,d=r*c,f=a*l,_=a*c;e[0]=l*h,e[4]=_-p*u,e[8]=f*u+d,e[1]=u,e[5]=r*h,e[9]=-a*h,e[2]=-c*h,e[6]=d*u+f,e[10]=p-_*u}else if(t.order==="XZY"){const p=r*l,d=r*c,f=a*l,_=a*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=p*u+_,e[5]=r*h,e[9]=d*u-f,e[2]=f*u-d,e[6]=a*h,e[10]=_*u+p}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(td,t,ed)}lookAt(t,e,n){const s=this.elements;return fn.subVectors(t,e),fn.lengthSq()===0&&(fn.z=1),fn.normalize(),ni.crossVectors(n,fn),ni.lengthSq()===0&&(Math.abs(n.z)===1?fn.x+=1e-4:fn.z+=1e-4,fn.normalize(),ni.crossVectors(n,fn)),ni.normalize(),Ys.crossVectors(fn,ni),s[0]=ni.x,s[4]=Ys.x,s[8]=fn.x,s[1]=ni.y,s[5]=Ys.y,s[9]=fn.y,s[2]=ni.z,s[6]=Ys.z,s[10]=fn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,o=this.elements,r=n[0],a=n[4],l=n[8],c=n[12],h=n[1],u=n[5],p=n[9],d=n[13],f=n[2],_=n[6],m=n[10],g=n[14],v=n[3],S=n[7],M=n[11],b=n[15],w=s[0],x=s[4],y=s[8],T=s[12],A=s[1],C=s[5],I=s[9],U=s[13],P=s[2],D=s[6],k=s[10],N=s[14],X=s[3],F=s[7],V=s[11],W=s[15];return o[0]=r*w+a*A+l*P+c*X,o[4]=r*x+a*C+l*D+c*F,o[8]=r*y+a*I+l*k+c*V,o[12]=r*T+a*U+l*N+c*W,o[1]=h*w+u*A+p*P+d*X,o[5]=h*x+u*C+p*D+d*F,o[9]=h*y+u*I+p*k+d*V,o[13]=h*T+u*U+p*N+d*W,o[2]=f*w+_*A+m*P+g*X,o[6]=f*x+_*C+m*D+g*F,o[10]=f*y+_*I+m*k+g*V,o[14]=f*T+_*U+m*N+g*W,o[3]=v*w+S*A+M*P+b*X,o[7]=v*x+S*C+M*D+b*F,o[11]=v*y+S*I+M*k+b*V,o[15]=v*T+S*U+M*N+b*W,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],s=t[8],o=t[12],r=t[1],a=t[5],l=t[9],c=t[13],h=t[2],u=t[6],p=t[10],d=t[14],f=t[3],_=t[7],m=t[11],g=t[15],v=l*d-c*p,S=a*d-c*u,M=a*p-l*u,b=r*d-c*h,w=r*p-l*h,x=r*u-a*h;return e*(_*v-m*S+g*M)-n*(f*v-m*b+g*w)+s*(f*S-_*b+g*x)-o*(f*M-_*w+m*x)}determinantAffine(){const t=this.elements,e=t[0],n=t[4],s=t[8],o=t[1],r=t[5],a=t[9],l=t[2],c=t[6],h=t[10];return e*(r*h-a*c)-n*(o*h-a*l)+s*(o*c-r*l)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],o=t[3],r=t[4],a=t[5],l=t[6],c=t[7],h=t[8],u=t[9],p=t[10],d=t[11],f=t[12],_=t[13],m=t[14],g=t[15],v=e*a-n*r,S=e*l-s*r,M=e*c-o*r,b=n*l-s*a,w=n*c-o*a,x=s*c-o*l,y=h*_-u*f,T=h*m-p*f,A=h*g-d*f,C=u*m-p*_,I=u*g-d*_,U=p*g-d*m,P=v*U-S*I+M*C+b*A-w*T+x*y;if(P===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const D=1/P;return t[0]=(a*U-l*I+c*C)*D,t[1]=(s*I-n*U-o*C)*D,t[2]=(_*x-m*w+g*b)*D,t[3]=(p*w-u*x-d*b)*D,t[4]=(l*A-r*U-c*T)*D,t[5]=(e*U-s*A+o*T)*D,t[6]=(m*M-f*x-g*S)*D,t[7]=(h*x-p*M+d*S)*D,t[8]=(r*I-a*A+c*y)*D,t[9]=(n*A-e*I-o*y)*D,t[10]=(f*w-_*M+g*v)*D,t[11]=(u*M-h*w-d*v)*D,t[12]=(a*T-r*C-l*y)*D,t[13]=(e*C-n*T+s*y)*D,t[14]=(_*S-f*b-m*v)*D,t[15]=(h*b-u*S+p*v)*D,this}scale(t){const e=this.elements,n=t.x,s=t.y,o=t.z;return e[0]*=n,e[4]*=s,e[8]*=o,e[1]*=n,e[5]*=s,e[9]*=o,e[2]*=n,e[6]*=s,e[10]*=o,e[3]*=n,e[7]*=s,e[11]*=o,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),s=Math.sin(e),o=1-n,r=t.x,a=t.y,l=t.z,c=o*r,h=o*a;return this.set(c*r+n,c*a-s*l,c*l+s*a,0,c*a+s*l,h*a+n,h*l-s*r,0,c*l-s*a,h*l+s*r,o*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,o,r){return this.set(1,n,o,0,t,1,r,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){const s=this.elements,o=e._x,r=e._y,a=e._z,l=e._w,c=o+o,h=r+r,u=a+a,p=o*c,d=o*h,f=o*u,_=r*h,m=r*u,g=a*u,v=l*c,S=l*h,M=l*u,b=n.x,w=n.y,x=n.z;return s[0]=(1-(_+g))*b,s[1]=(d+M)*b,s[2]=(f-S)*b,s[3]=0,s[4]=(d-M)*w,s[5]=(1-(p+g))*w,s[6]=(m+v)*w,s[7]=0,s[8]=(f+S)*x,s[9]=(m-v)*x,s[10]=(1-(p+_))*x,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){const s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];const o=this.determinantAffine();if(o===0)return n.set(1,1,1),e.identity(),this;let r=Bi.set(s[0],s[1],s[2]).length();const a=Bi.set(s[4],s[5],s[6]).length(),l=Bi.set(s[8],s[9],s[10]).length();o<0&&(r=-r),wn.copy(this);const c=1/r,h=1/a,u=1/l;return wn.elements[0]*=c,wn.elements[1]*=c,wn.elements[2]*=c,wn.elements[4]*=h,wn.elements[5]*=h,wn.elements[6]*=h,wn.elements[8]*=u,wn.elements[9]*=u,wn.elements[10]*=u,e.setFromRotationMatrix(wn),n.x=r,n.y=a,n.z=l,this}makePerspective(t,e,n,s,o,r,a=Ln,l=!1){const c=this.elements,h=2*o/(e-t),u=2*o/(n-s),p=(e+t)/(e-t),d=(n+s)/(n-s);let f,_;if(l)f=o/(r-o),_=r*o/(r-o);else if(a===Ln)f=-(r+o)/(r-o),_=-2*r*o/(r-o);else if(a===ks)f=-r/(r-o),_=-r*o/(r-o);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=p,c[12]=0,c[1]=0,c[5]=u,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=f,c[14]=_,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,o,r,a=Ln,l=!1){const c=this.elements,h=2/(e-t),u=2/(n-s),p=-(e+t)/(e-t),d=-(n+s)/(n-s);let f,_;if(l)f=1/(r-o),_=r/(r-o);else if(a===Ln)f=-2/(r-o),_=-(r+o)/(r-o);else if(a===ks)f=-1/(r-o),_=-o/(r-o);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=0,c[12]=p,c[1]=0,c[5]=u,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=f,c[14]=_,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const Bi=new z,wn=new ge,td=new z(0,0,0),ed=new z(1,1,1),ni=new z,Ys=new z,fn=new z,Ml=new ge,yl=new xi;class pi{constructor(t=0,e=0,n=0,s=pi.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const s=t.elements,o=s[0],r=s[4],a=s[8],l=s[1],c=s[5],h=s[9],u=s[2],p=s[6],d=s[10];switch(e){case"XYZ":this._y=Math.asin(me(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-r,o)):(this._x=Math.atan2(p,c),this._z=0);break;case"YXZ":this._x=Math.asin(-me(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,o),this._z=0);break;case"ZXY":this._x=Math.asin(me(p,-1,1)),Math.abs(p)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-r,c)):(this._y=0,this._z=Math.atan2(l,o));break;case"ZYX":this._y=Math.asin(-me(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(p,d),this._z=Math.atan2(l,o)):(this._x=0,this._z=Math.atan2(-r,c));break;case"YZX":this._z=Math.asin(me(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,o)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-me(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(p,c),this._y=Math.atan2(a,o)):(this._x=Math.atan2(-h,d),this._y=0);break;default:ne("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Ml.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Ml,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return yl.setFromEuler(this),this.setFromQuaternion(yl,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}pi.DEFAULT_ORDER="XYZ";class ah{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let nd=0;const Sl=new z,Gi=new xi,Wn=new ge,qs=new z,hs=new z,id=new z,sd=new xi,bl=new z(1,0,0),wl=new z(0,1,0),El=new z(0,0,1),Tl={type:"added"},od={type:"removed"},Hi={type:"childadded",child:null},nr={type:"childremoved",child:null};class Oe extends Ni{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:nd++}),this.uuid=Ui(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Oe.DEFAULT_UP.clone();const t=new z,e=new pi,n=new xi,s=new z(1,1,1);function o(){n.setFromEuler(e,!1)}function r(){e.setFromQuaternion(n,void 0,!1)}e._onChange(o),n._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ge},normalMatrix:{value:new ae}}),this.matrix=new ge,this.matrixWorld=new ge,this.matrixAutoUpdate=Oe.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Oe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ah,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Gi.setFromAxisAngle(t,e),this.quaternion.multiply(Gi),this}rotateOnWorldAxis(t,e){return Gi.setFromAxisAngle(t,e),this.quaternion.premultiply(Gi),this}rotateX(t){return this.rotateOnAxis(bl,t)}rotateY(t){return this.rotateOnAxis(wl,t)}rotateZ(t){return this.rotateOnAxis(El,t)}translateOnAxis(t,e){return Sl.copy(t).applyQuaternion(this.quaternion),this.position.add(Sl.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(bl,t)}translateY(t){return this.translateOnAxis(wl,t)}translateZ(t){return this.translateOnAxis(El,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Wn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?qs.copy(t):qs.set(t,e,n);const s=this.parent;this.updateWorldMatrix(!0,!1),hs.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Wn.lookAt(hs,qs,this.up):Wn.lookAt(qs,hs,this.up),this.quaternion.setFromRotationMatrix(Wn),s&&(Wn.extractRotation(s.matrixWorld),Gi.setFromRotationMatrix(Wn),this.quaternion.premultiply(Gi.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(we("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Tl),Hi.child=t,this.dispatchEvent(Hi),Hi.child=null):we("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(od),nr.child=t,this.dispatchEvent(nr),nr.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Wn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Wn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Wn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Tl),Hi.child=t,this.dispatchEvent(Hi),Hi.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){const r=this.children[n].getObjectByProperty(t,e);if(r!==void 0)return r}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const s=this.children;for(let o=0,r=s.length;o<r;o++)s[o].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(hs,t,id),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(hs,sd,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const t=this.pivot;if(t!==null){const e=t.x,n=t.y,s=t.z,o=this.matrix.elements;o[12]+=e-o[0]*e-o[4]*n-o[8]*s,o[13]+=n-o[1]*e-o[5]*n-o[9]*s,o[14]+=s-o[2]*e-o[6]*n-o[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){const s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){const o=this.children;for(let r=0,a=o.length;r<a;r++)o[r].updateWorldMatrix(!1,!0,n)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function o(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=o(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const u=l[c];o(t.shapes,u)}else o(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(o(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(o(t.materials,this.material[l]));s.material=a}else s.material=o(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){const l=this.animations[a];s.animations.push(o(t.animations,l))}}if(e){const a=r(t.geometries),l=r(t.materials),c=r(t.textures),h=r(t.images),u=r(t.shapes),p=r(t.skeletons),d=r(t.animations),f=r(t.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),p.length>0&&(n.skeletons=p),d.length>0&&(n.animations=d),f.length>0&&(n.nodes=f)}return n.object=s,n;function r(a){const l=[];for(const c in a){const h=a[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const s=t.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}}Oe.DEFAULT_UP=new z(0,1,0);Oe.DEFAULT_MATRIX_AUTO_UPDATE=!0;Oe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;class ue extends Oe{constructor(){super(),this.isGroup=!0,this.type="Group"}}const rd={type:"move"};class ir{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ue,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ue,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new z,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new z),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ue,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new z,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new z,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,o=null,r=null;const a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){r=!0;for(const _ of t.hand.values()){const m=e.getJointPose(_,n),g=this._getHandJoint(c,_);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}const h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],p=h.position.distanceTo(u.position),d=.02,f=.005;c.inputState.pinching&&p>d+f?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&p<=d-f&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(o=e.getPose(t.gripSpace,n),o!==null&&(l.matrix.fromArray(o.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,o.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(o.linearVelocity)):l.hasLinearVelocity=!1,o.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(o.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&o!==null&&(s=o),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(rd)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=o!==null),c!==null&&(c.visible=r!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new ue;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}const lh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ii={h:0,s:0,l:0},Zs={h:0,s:0,l:0};function sr(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}class Gt{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=sn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ve.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=ve.workingColorSpace){return this.r=t,this.g=e,this.b=n,ve.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=ve.workingColorSpace){if(t=Wu(t,1),e=me(e,0,1),n=me(n,0,1),e===0)this.r=this.g=this.b=n;else{const o=n<=.5?n*(1+e):n+e-n*e,r=2*n-o;this.r=sr(r,o,t+1/3),this.g=sr(r,o,t),this.b=sr(r,o,t-1/3)}return ve.colorSpaceToWorking(this,s),this}setStyle(t,e=sn){function n(o){o!==void 0&&parseFloat(o)<1&&ne("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let o;const r=s[1],a=s[2];switch(r){case"rgb":case"rgba":if(o=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(o[4]),this.setRGB(Math.min(255,parseInt(o[1],10))/255,Math.min(255,parseInt(o[2],10))/255,Math.min(255,parseInt(o[3],10))/255,e);if(o=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(o[4]),this.setRGB(Math.min(100,parseFloat(o[1]))/100,Math.min(100,parseFloat(o[2]))/100,Math.min(100,parseFloat(o[3]))/100,e);break;case"hsl":case"hsla":if(o=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(o[4]),this.setHSL(parseFloat(o[1])/360,parseFloat(o[2])/100,parseFloat(o[3])/100,e);break;default:ne("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){const o=s[1],r=o.length;if(r===3)return this.setRGB(parseInt(o.charAt(0),16)/15,parseInt(o.charAt(1),16)/15,parseInt(o.charAt(2),16)/15,e);if(r===6)return this.setHex(parseInt(o,16),e);ne("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=sn){const n=lh[t.toLowerCase()];return n!==void 0?this.setHex(n,e):ne("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Jn(t.r),this.g=Jn(t.g),this.b=Jn(t.b),this}copyLinearToSRGB(t){return this.r=es(t.r),this.g=es(t.g),this.b=es(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=sn){return ve.workingToColorSpace(nn.copy(this),t),Math.round(me(nn.r*255,0,255))*65536+Math.round(me(nn.g*255,0,255))*256+Math.round(me(nn.b*255,0,255))}getHexString(t=sn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ve.workingColorSpace){ve.workingToColorSpace(nn.copy(this),e);const n=nn.r,s=nn.g,o=nn.b,r=Math.max(n,s,o),a=Math.min(n,s,o);let l,c;const h=(a+r)/2;if(a===r)l=0,c=0;else{const u=r-a;switch(c=h<=.5?u/(r+a):u/(2-r-a),r){case n:l=(s-o)/u+(s<o?6:0);break;case s:l=(o-n)/u+2;break;case o:l=(n-s)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=ve.workingColorSpace){return ve.workingToColorSpace(nn.copy(this),e),t.r=nn.r,t.g=nn.g,t.b=nn.b,t}getStyle(t=sn){ve.workingToColorSpace(nn.copy(this),t);const e=nn.r,n=nn.g,s=nn.b;return t!==sn?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(ii),this.setHSL(ii.h+t,ii.s+e,ii.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(ii),t.getHSL(Zs);const n=Jo(ii.h,Zs.h,e),s=Jo(ii.s,Zs.s,e),o=Jo(ii.l,Zs.l,e);return this.setHSL(n,s,o),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,s=this.b,o=t.elements;return this.r=o[0]*e+o[3]*n+o[6]*s,this.g=o[1]*e+o[4]*n+o[7]*s,this.b=o[2]*e+o[5]*n+o[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const nn=new Gt;Gt.NAMES=lh;class Oa{constructor(t,e=1,n=1e3){this.isFog=!0,this.name="",this.color=new Gt(t),this.near=e,this.far=n}clone(){return new Oa(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class ad extends Oe{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new pi,this.environmentIntensity=1,this.environmentRotation=new pi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}}const En=new z,Xn=new z,or=new z,Yn=new z,Vi=new z,Wi=new z,Al=new z,rr=new z,ar=new z,lr=new z,cr=new Le,hr=new Le,ur=new Le;class Rn{constructor(t=new z,e=new z,n=new z){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),En.subVectors(t,e),s.cross(En);const o=s.lengthSq();return o>0?s.multiplyScalar(1/Math.sqrt(o)):s.set(0,0,0)}static getBarycoord(t,e,n,s,o){En.subVectors(s,e),Xn.subVectors(n,e),or.subVectors(t,e);const r=En.dot(En),a=En.dot(Xn),l=En.dot(or),c=Xn.dot(Xn),h=Xn.dot(or),u=r*c-a*a;if(u===0)return o.set(0,0,0),null;const p=1/u,d=(c*l-a*h)*p,f=(r*h-a*l)*p;return o.set(1-d-f,f,d)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,Yn)===null?!1:Yn.x>=0&&Yn.y>=0&&Yn.x+Yn.y<=1}static getInterpolation(t,e,n,s,o,r,a,l){return this.getBarycoord(t,e,n,s,Yn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(o,Yn.x),l.addScaledVector(r,Yn.y),l.addScaledVector(a,Yn.z),l)}static getInterpolatedAttribute(t,e,n,s,o,r){return cr.setScalar(0),hr.setScalar(0),ur.setScalar(0),cr.fromBufferAttribute(t,e),hr.fromBufferAttribute(t,n),ur.fromBufferAttribute(t,s),r.setScalar(0),r.addScaledVector(cr,o.x),r.addScaledVector(hr,o.y),r.addScaledVector(ur,o.z),r}static isFrontFacing(t,e,n,s){return En.subVectors(n,e),Xn.subVectors(t,e),En.cross(Xn).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return En.subVectors(this.c,this.b),Xn.subVectors(this.a,this.b),En.cross(Xn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return Rn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return Rn.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,o){return Rn.getInterpolation(t,this.a,this.b,this.c,e,n,s,o)}containsPoint(t){return Rn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return Rn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,s=this.b,o=this.c;let r,a;Vi.subVectors(s,n),Wi.subVectors(o,n),rr.subVectors(t,n);const l=Vi.dot(rr),c=Wi.dot(rr);if(l<=0&&c<=0)return e.copy(n);ar.subVectors(t,s);const h=Vi.dot(ar),u=Wi.dot(ar);if(h>=0&&u<=h)return e.copy(s);const p=l*u-h*c;if(p<=0&&l>=0&&h<=0&&l-h>0)return r=l/(l-h),e.copy(n).addScaledVector(Vi,r);lr.subVectors(t,o);const d=Vi.dot(lr),f=Wi.dot(lr);if(f>=0&&d<=f)return e.copy(o);const _=d*c-l*f;if(_<=0&&c>=0&&f<=0)return a=c/(c-f),e.copy(n).addScaledVector(Wi,a);const m=h*f-d*u;if(m<=0&&u-h>=0&&d-f>=0)return Al.subVectors(o,s),a=(u-h)/(u-h+(d-f)),e.copy(s).addScaledVector(Al,a);const g=1/(m+_+p);return r=_*g,a=p*g,e.copy(n).addScaledVector(Vi,r).addScaledVector(Wi,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}class Fi{constructor(t=new z(1/0,1/0,1/0),e=new z(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Tn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Tn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=Tn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const o=n.getAttribute("position");if(e===!0&&o!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let r=0,a=o.count;r<a;r++)t.isMesh===!0?t.getVertexPosition(r,Tn):Tn.fromBufferAttribute(o,r),Tn.applyMatrix4(t.matrixWorld),this.expandByPoint(Tn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),$s.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),$s.copy(n.boundingBox)),$s.applyMatrix4(t.matrixWorld),this.union($s)}const s=t.children;for(let o=0,r=s.length;o<r;o++)this.expandByObject(s[o],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Tn),Tn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(us),Ks.subVectors(this.max,us),Xi.subVectors(t.a,us),Yi.subVectors(t.b,us),qi.subVectors(t.c,us),si.subVectors(Yi,Xi),oi.subVectors(qi,Yi),yi.subVectors(Xi,qi);let e=[0,-si.z,si.y,0,-oi.z,oi.y,0,-yi.z,yi.y,si.z,0,-si.x,oi.z,0,-oi.x,yi.z,0,-yi.x,-si.y,si.x,0,-oi.y,oi.x,0,-yi.y,yi.x,0];return!dr(e,Xi,Yi,qi,Ks)||(e=[1,0,0,0,1,0,0,0,1],!dr(e,Xi,Yi,qi,Ks))?!1:(Js.crossVectors(si,oi),e=[Js.x,Js.y,Js.z],dr(e,Xi,Yi,qi,Ks))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Tn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Tn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(qn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),qn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),qn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),qn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),qn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),qn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),qn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),qn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(qn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}}const qn=[new z,new z,new z,new z,new z,new z,new z,new z],Tn=new z,$s=new Fi,Xi=new z,Yi=new z,qi=new z,si=new z,oi=new z,yi=new z,us=new z,Ks=new z,Js=new z,Si=new z;function dr(i,t,e,n,s){for(let o=0,r=i.length-3;o<=r;o+=3){Si.fromArray(i,o);const a=s.x*Math.abs(Si.x)+s.y*Math.abs(Si.y)+s.z*Math.abs(Si.z),l=t.dot(Si),c=e.dot(Si),h=n.dot(Si);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}const He=new z,Qs=new Lt;let ld=0;class Re extends Ni{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:ld++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=zu,this.updateRanges=[],this.gpuType=Cn,this.version=0,this._normalizationScale=t!==void 0?Ua(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,o=this.itemSize;s<o;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Qs.fromBufferAttribute(this,e),Qs.applyMatrix3(t),this.setXY(e,Qs.x,Qs.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)He.fromBufferAttribute(this,e),He.applyMatrix3(t),this.setXYZ(e,He.x,He.y,He.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)He.fromBufferAttribute(this,e),He.applyMatrix4(t),this.setXYZ(e,He.x,He.y,He.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)He.fromBufferAttribute(this,e),He.applyNormalMatrix(t),this.setXYZ(e,He.x,He.y,He.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)He.fromBufferAttribute(this,e),He.transformDirection(t),this.setXYZ(e,He.x,He.y,He.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,o){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s),o=this._normalize(o)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=o,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){const e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Yu(t,this.array)}_normalize(t){const e=this._normalizationScale;return e!==void 0?Math.round(t*e):qu(t,this.array)}}class ch extends Re{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class hh extends Re{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class jt extends Re{constructor(t,e,n){super(new Float32Array(t),e,n)}}const cd=new Fi,ds=new z,fr=new z;class Oi{constructor(t=new z,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):cd.setFromPoints(t).getCenter(n);let s=0;for(let o=0,r=t.length;o<r;o++)s=Math.max(s,n.distanceToSquared(t[o]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;ds.subVectors(t,this.center);const e=ds.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(ds,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(fr.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(ds.copy(t.center).add(fr)),this.expandByPoint(ds.copy(t.center).sub(fr))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}}let hd=0;const _n=new ge,pr=new Oe,Zi=new z,pn=new Fi,fs=new Fi,Ke=new z;class pe extends Ni{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:hd++}),this.uuid=Ui(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Bu(t)?hh:ch)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const o=new ae().getNormalMatrix(t);n.applyNormalMatrix(o),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return _n.makeRotationFromQuaternion(t),this.applyMatrix4(_n),this}rotateX(t){return _n.makeRotationX(t),this.applyMatrix4(_n),this}rotateY(t){return _n.makeRotationY(t),this.applyMatrix4(_n),this}rotateZ(t){return _n.makeRotationZ(t),this.applyMatrix4(_n),this}translate(t,e,n){return _n.makeTranslation(t,e,n),this.applyMatrix4(_n),this}scale(t,e,n){return _n.makeScale(t,e,n),this.applyMatrix4(_n),this}lookAt(t){return pr.lookAt(t),pr.updateMatrix(),this.applyMatrix4(pr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Zi).negate(),this.translate(Zi.x,Zi.y,Zi.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let s=0,o=t.length;s<o;s++){const r=t[s];n.push(r.x,r.y,r.z||0)}this.setAttribute("position",new jt(n,3))}else{const n=Math.min(t.length,e.count);for(let s=0;s<n;s++){const o=t[s];e.setXYZ(s,o.x,o.y,o.z||0)}t.length>e.count&&ne("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Fi);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){we("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new z(-1/0,-1/0,-1/0),new z(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){const o=e[n];pn.setFromBufferAttribute(o),this.morphTargetsRelative?(Ke.addVectors(this.boundingBox.min,pn.min),this.boundingBox.expandByPoint(Ke),Ke.addVectors(this.boundingBox.max,pn.max),this.boundingBox.expandByPoint(Ke)):(this.boundingBox.expandByPoint(pn.min),this.boundingBox.expandByPoint(pn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&we('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Oi);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){we("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new z,1/0);return}if(t){const n=this.boundingSphere.center;if(pn.setFromBufferAttribute(t),e)for(let o=0,r=e.length;o<r;o++){const a=e[o];fs.setFromBufferAttribute(a),this.morphTargetsRelative?(Ke.addVectors(pn.min,fs.min),pn.expandByPoint(Ke),Ke.addVectors(pn.max,fs.max),pn.expandByPoint(Ke)):(pn.expandByPoint(fs.min),pn.expandByPoint(fs.max))}pn.getCenter(n);let s=0;for(let o=0,r=t.count;o<r;o++)Ke.fromBufferAttribute(t,o),s=Math.max(s,n.distanceToSquared(Ke));if(e)for(let o=0,r=e.length;o<r;o++){const a=e[o],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)Ke.fromBufferAttribute(a,c),l&&(Zi.fromBufferAttribute(t,c),Ke.add(Zi)),s=Math.max(s,n.distanceToSquared(Ke))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&we('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){we("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,s=e.normal,o=e.uv;let r=this.getAttribute("tangent");(r===void 0||r.count!==n.count)&&(r=new Re(new Float32Array(4*n.count),4),this.setAttribute("tangent",r));const a=[],l=[],c=new Uint8Array(n.count);for(let T=0;T<n.count;T++)a[T]=new z,l[T]=new z;const h=new z,u=new z,p=new z,d=new Lt,f=new Lt,_=new Lt,m=new z,g=new z;function v(T,A,C){c[T]=c[A]=c[C]=1,h.fromBufferAttribute(n,T),u.fromBufferAttribute(n,A),p.fromBufferAttribute(n,C),d.fromBufferAttribute(o,T),f.fromBufferAttribute(o,A),_.fromBufferAttribute(o,C),u.sub(h),p.sub(h),f.sub(d),_.sub(d);const I=1/(f.x*_.y-_.x*f.y);isFinite(I)&&(m.copy(u).multiplyScalar(_.y).addScaledVector(p,-f.y).multiplyScalar(I),g.copy(p).multiplyScalar(f.x).addScaledVector(u,-_.x).multiplyScalar(I),a[T].add(m),a[A].add(m),a[C].add(m),l[T].add(g),l[A].add(g),l[C].add(g))}let S=this.groups;S.length===0&&(S=[{start:0,count:t.count}]);for(let T=0,A=S.length;T<A;++T){const C=S[T],I=C.start,U=C.count;for(let P=I,D=I+U;P<D;P+=3)v(t.getX(P+0),t.getX(P+1),t.getX(P+2))}const M=new z,b=new z,w=new z,x=new z;function y(T){w.fromBufferAttribute(s,T),x.copy(w);const A=a[T];M.copy(A),M.sub(w.multiplyScalar(w.dot(A))).normalize(),b.crossVectors(x,A);const I=b.dot(l[T])<0?-1:1;r.setXYZW(T,M.x,M.y,M.z,I)}for(let T=0,A=n.count;T<A;++T)c[T]&&y(T);this._transformed=!0}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new Re(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let p=0,d=n.count;p<d;p++)n.setXYZ(p,0,0,0);const s=new z,o=new z,r=new z,a=new z,l=new z,c=new z,h=new z,u=new z;if(t)for(let p=0,d=t.count;p<d;p+=3){const f=t.getX(p+0),_=t.getX(p+1),m=t.getX(p+2);s.fromBufferAttribute(e,f),o.fromBufferAttribute(e,_),r.fromBufferAttribute(e,m),h.subVectors(r,o),u.subVectors(s,o),h.cross(u),a.fromBufferAttribute(n,f),l.fromBufferAttribute(n,_),c.fromBufferAttribute(n,m),a.add(h),l.add(h),c.add(h),n.setXYZ(f,a.x,a.y,a.z),n.setXYZ(_,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let p=0,d=e.count;p<d;p+=3)s.fromBufferAttribute(e,p+0),o.fromBufferAttribute(e,p+1),r.fromBufferAttribute(e,p+2),h.subVectors(r,o),u.subVectors(s,o),h.cross(u),n.setXYZ(p+0,h.x,h.y,h.z),n.setXYZ(p+1,h.x,h.y,h.z),n.setXYZ(p+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Ke.fromBufferAttribute(t,e),Ke.normalize(),t.setXYZ(e,Ke.x,Ke.y,Ke.z)}toNonIndexed(){function t(a,l){const c=a.array,h=a.itemSize,u=a.normalized,p=new c.constructor(l.length*h);let d=0,f=0;for(let _=0,m=l.length;_<m;_++){a.isInterleavedBufferAttribute?d=l[_]*a.data.stride+a.offset:d=l[_]*h;for(let g=0;g<h;g++)p[f++]=c[d++]}return new Re(p,h,u)}if(this.index===null)return ne("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new pe,n=this.index.array,s=this.attributes;for(const a in s){const l=s[a],c=t(l,n);e.setAttribute(a,c)}const o=this.morphAttributes;for(const a in o){const l=[],c=o[a];for(let h=0,u=c.length;h<u;h++){const p=c[h],d=t(p,n);l.push(d)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;const r=this.groups;for(let a=0,l=r.length;a<l;a++){const c=r[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const l in n){const c=n[l];t.data.attributes[l]=c.toJSON(t.data)}const s={};let o=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let u=0,p=c.length;u<p;u++){const d=c[u];h.push(d.toJSON(t.data))}h.length>0&&(s[l]=h,o=!0)}o&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);const r=this.groups;r.length>0&&(t.data.groups=JSON.parse(JSON.stringify(r)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone());const s=t.attributes;for(const c in s){const h=s[c];this.setAttribute(c,h.clone(e))}const o=t.morphAttributes;for(const c in o){const h=[],u=o[c];for(let p=0,d=u.length;p<d;p++)h.push(u[p].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;const r=t.groups;for(let c=0,h=r.length;c<h;c++){const u=r[c];this.addGroup(u.start,u.count,u.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}const mr=new z,ud=new z,dd=new ae;class ci{constructor(t=new z(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const s=mr.subVectors(n,e).cross(ud.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){const s=t.delta(mr),o=this.normal.dot(s);if(o===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/o;return n===!0&&(r<0||r>1)?null:e.copy(t.start).addScaledVector(s,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||dd.getNormalMatrix(t),s=this.coplanarPoint(mr).applyMatrix4(t),o=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(o),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}}let fd=0;class as extends Ni{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:fd++}),this.uuid=Ui(),this.name="",this.type="Material",this.blending=As,this.side=Pi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Oc,this.blendDst=zc,this.blendEquation=ji,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Gt(0,0,0),this.blendAlpha=0,this.depthFunc=Ps,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Du,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=$o,this.stencilZFail=$o,this.stencilZPass=$o,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){ne(`Material: parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){ne(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(o=>o.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(o){const r=[];for(const a in o){const l=o[a];delete l.metadata,r.push(l)}return r}if(e){const o=s(t.textures),r=s(t.images);o.length>0&&(n.textures=o),r.length>0&&(n.images=r)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Gt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new ci().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Lt().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Lt().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const s=e.length;n=new Array(s);for(let o=0;o!==s;++o)n[o]=e[o].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}const Zn=new z,gr=new z,js=new z,to=new z;class za{constructor(t=new z,e=new z(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Zn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=Zn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Zn.copy(this.origin).addScaledVector(this.direction,e),Zn.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){gr.copy(t).add(e).multiplyScalar(.5),js.copy(e).sub(t).normalize(),to.copy(this.origin).sub(gr);const o=t.distanceTo(e)*.5,r=-this.direction.dot(js),a=to.dot(this.direction),l=-to.dot(js),c=to.lengthSq(),h=Math.abs(1-r*r);let u,p,d,f;if(h>0)if(u=r*l-a,p=r*a-l,f=o*h,u>=0)if(p>=-f)if(p<=f){const _=1/h;u*=_,p*=_,d=u*(u+r*p+2*a)+p*(r*u+p+2*l)+c}else p=o,u=Math.max(0,-(r*p+a)),d=-u*u+p*(p+2*l)+c;else p=-o,u=Math.max(0,-(r*p+a)),d=-u*u+p*(p+2*l)+c;else p<=-f?(u=Math.max(0,-(-r*o+a)),p=u>0?-o:Math.min(Math.max(-o,-l),o),d=-u*u+p*(p+2*l)+c):p<=f?(u=0,p=Math.min(Math.max(-o,-l),o),d=p*(p+2*l)+c):(u=Math.max(0,-(r*o+a)),p=u>0?o:Math.min(Math.max(-o,-l),o),d=-u*u+p*(p+2*l)+c);else p=r>0?-o:o,u=Math.max(0,-(r*p+a)),d=-u*u+p*(p+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(gr).addScaledVector(js,p),d}intersectSphere(t,e){if(t.radius<0)return null;Zn.subVectors(t.center,this.origin);const n=Zn.dot(this.direction),s=Zn.dot(Zn)-n*n,o=t.radius*t.radius;if(s>o)return null;const r=Math.sqrt(o-s),a=n-r,l=n+r;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,o,r,a,l;const c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,p=this.origin;return c>=0?(n=(t.min.x-p.x)*c,s=(t.max.x-p.x)*c):(n=(t.max.x-p.x)*c,s=(t.min.x-p.x)*c),h>=0?(o=(t.min.y-p.y)*h,r=(t.max.y-p.y)*h):(o=(t.max.y-p.y)*h,r=(t.min.y-p.y)*h),n>r||o>s||((o>n||isNaN(n))&&(n=o),(r<s||isNaN(s))&&(s=r),u>=0?(a=(t.min.z-p.z)*u,l=(t.max.z-p.z)*u):(a=(t.max.z-p.z)*u,l=(t.min.z-p.z)*u),n>l||a>s)||((a>n||n!==n)&&(n=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,Zn)!==null}intersectTriangle(t,e,n,s,o){const r=this.origin,a=this.direction,l=a.x,c=a.y,h=a.z,u=t.x-r.x,p=t.y-r.y,d=t.z-r.z,f=e.x-r.x,_=e.y-r.y,m=e.z-r.z,g=n.x-r.x,v=n.y-r.y,S=n.z-r.z,M=Math.abs(l),b=Math.abs(c),w=Math.abs(h);let x,y,T,A,C,I,U,P,D,k,N,X;if(M>=b&&M>=w?(T=l,I=u,D=f,X=g,l>=0?(x=c,y=h,A=p,C=d,U=_,P=m,k=v,N=S):(x=h,y=c,A=d,C=p,U=m,P=_,k=S,N=v)):b>=w?(T=c,I=p,D=_,X=v,c>=0?(x=h,y=l,A=d,C=u,U=m,P=f,k=S,N=g):(x=l,y=h,A=u,C=d,U=f,P=m,k=g,N=S)):(T=h,I=d,D=m,X=S,h>=0?(x=l,y=c,A=u,C=p,U=f,P=_,k=g,N=v):(x=c,y=l,A=p,C=u,U=_,P=f,k=v,N=g)),T===0)return null;const F=x/T,V=y/T,W=1/T,J=A-F*I,mt=C-V*I,q=U-F*D,ut=P-V*D,st=k-F*X,_t=N-V*X,$=st*ut-_t*q,et=J*_t-mt*st,ht=q*mt-ut*J;if(s){if($<0||et<0||ht<0)return null}else if(($<0||et<0||ht<0)&&($>0||et>0||ht>0))return null;const lt=$+et+ht;if(lt===0)return null;const gt=W*($*I+et*D+ht*X);return(lt>0?gt<0:gt>0)?null:this.at(gt/lt,o)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class ce extends as{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Gt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new pi,this.combine=Bc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const Rl=new ge,bi=new za,eo=new Oi,Cl=new z,no=new z,io=new z,so=new z,xr=new z,oo=new z,Pl=new z,ro=new z;class Z extends Oe{constructor(t=new pe,e=new ce){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let o=0,r=s.length;o<r;o++){const a=s[o].name||String(o);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=o}}}}getVertexPosition(t,e){const n=this.geometry,s=n.attributes.position,o=n.morphAttributes.position,r=n.morphTargetsRelative;e.fromBufferAttribute(s,t);const a=this.morphTargetInfluences;if(o&&a){oo.set(0,0,0);for(let l=0,c=o.length;l<c;l++){const h=a[l],u=o[l];h!==0&&(xr.fromBufferAttribute(u,t),r?oo.addScaledVector(xr,h):oo.addScaledVector(xr.sub(e),h))}e.add(oo)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){const n=this.geometry,s=this.material,o=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),eo.copy(n.boundingSphere),eo.applyMatrix4(o),bi.copy(t.ray).recast(t.near),!(eo.containsPoint(bi.origin)===!1&&(bi.intersectSphere(eo,Cl)===null||bi.origin.distanceToSquared(Cl)>(t.far-t.near)**2))&&(Rl.copy(o).invert(),bi.copy(t.ray).applyMatrix4(Rl),!(n.boundingBox!==null&&bi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,bi)))}_computeIntersections(t,e,n){let s;const o=this.geometry,r=this.material,a=o.index,l=o.attributes.position,c=o.attributes.uv,h=o.attributes.uv1,u=o.attributes.normal,p=o.groups,d=o.drawRange;if(a!==null)if(Array.isArray(r))for(let f=0,_=p.length;f<_;f++){const m=p[f],g=r[m.materialIndex],v=Math.max(m.start,d.start),S=Math.min(a.count,Math.min(m.start+m.count,d.start+d.count));for(let M=v,b=S;M<b;M+=3){const w=a.getX(M),x=a.getX(M+1),y=a.getX(M+2);s=ao(this,g,t,n,c,h,u,w,x,y),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const f=Math.max(0,d.start),_=Math.min(a.count,d.start+d.count);for(let m=f,g=_;m<g;m+=3){const v=a.getX(m),S=a.getX(m+1),M=a.getX(m+2);s=ao(this,r,t,n,c,h,u,v,S,M),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(r))for(let f=0,_=p.length;f<_;f++){const m=p[f],g=r[m.materialIndex],v=Math.max(m.start,d.start),S=Math.min(l.count,Math.min(m.start+m.count,d.start+d.count));for(let M=v,b=S;M<b;M+=3){const w=M,x=M+1,y=M+2;s=ao(this,g,t,n,c,h,u,w,x,y),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const f=Math.max(0,d.start),_=Math.min(l.count,d.start+d.count);for(let m=f,g=_;m<g;m+=3){const v=m,S=m+1,M=m+2;s=ao(this,r,t,n,c,h,u,v,S,M),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}}function pd(i,t,e,n,s,o,r,a){let l;if(t.side===hn?l=n.intersectTriangle(r,o,s,!0,a):l=n.intersectTriangle(s,o,r,t.side===Pi,a),l===null)return null;ro.copy(a),ro.applyMatrix4(i.matrixWorld);const c=e.ray.origin.distanceTo(ro);return c<e.near||c>e.far?null:{distance:c,point:ro.clone(),object:i}}function ao(i,t,e,n,s,o,r,a,l,c){i.getVertexPosition(a,no),i.getVertexPosition(l,io),i.getVertexPosition(c,so);const h=pd(i,t,e,n,no,io,so,Pl);if(h){const u=new z;Rn.getBarycoord(Pl,no,io,so,u),s&&(h.uv=Rn.getInterpolatedAttribute(s,a,l,c,u,new Lt)),o&&(h.uv1=Rn.getInterpolatedAttribute(o,a,l,c,u,new Lt)),r&&(h.normal=Rn.getInterpolatedAttribute(r,a,l,c,u,new z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const p={a,b:l,c,normal:new z,materialIndex:0};Rn.getNormal(no,io,so,p.normal),h.face=p,h.barycoord=u}return h}const ps=new Le,Ll=new Le,Il=new Le,md=new Le,Dl=new ge,lo=new z,_r=new Oi,kl=new ge,vr=new za;class gd extends Z{constructor(t,e){super(t,e),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=fl,this.bindMatrix=new ge,this.bindMatrixInverse=new ge,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){const t=this.geometry;this.boundingBox===null&&(this.boundingBox=new Fi),this.boundingBox.makeEmpty();const e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,lo),this.boundingBox.expandByPoint(lo)}computeBoundingSphere(){const t=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Oi),this.boundingSphere.makeEmpty();const e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,lo),this.boundingSphere.expandByPoint(lo)}copy(t,e){return super.copy(t,e),this.bindMode=t.bindMode,this.bindMatrix.copy(t.bindMatrix),this.bindMatrixInverse.copy(t.bindMatrixInverse),this.skeleton=t.skeleton,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}raycast(t,e){const n=this.material,s=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),_r.copy(this.boundingSphere),_r.applyMatrix4(s),t.ray.intersectsSphere(_r)!==!1&&(kl.copy(s).invert(),vr.copy(t.ray).applyMatrix4(kl),!(this.boundingBox!==null&&vr.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(t,e,vr)))}getVertexPosition(t,e){return super.getVertexPosition(t,e),this.applyBoneTransform(t,e),e}bind(t,e){this.skeleton=t,e===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),e=this.matrixWorld),this.bindMatrix.copy(e),this.bindMatrixInverse.copy(e).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){const t=new Le,e=this.geometry.attributes.skinWeight;for(let n=0,s=e.count;n<s;n++){t.fromBufferAttribute(e,n);const o=1/t.manhattanLength();o!==1/0?t.multiplyScalar(o):t.set(1,0,0,0),e.setXYZW(n,t.x,t.y,t.z,t.w)}}updateMatrixWorld(t){super.updateMatrixWorld(t),this.bindMode===fl?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Cu?this.bindMatrixInverse.copy(this.bindMatrix).invert():ne("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(t,e){const n=this.skeleton,s=this.geometry;Ll.fromBufferAttribute(s.attributes.skinIndex,t),Il.fromBufferAttribute(s.attributes.skinWeight,t),e.isVector4?(ps.copy(e),e.set(0,0,0,0)):(ps.set(e.x,e.y,e.z,1),e.set(0,0,0)),ps.applyMatrix4(this.bindMatrix);for(let o=0;o<4;o++){const r=Il.getComponent(o);if(r!==0){const a=Ll.getComponent(o);Dl.multiplyMatrices(n.bones[a].matrixWorld,n.boneInverses[a]),e.addScaledVector(md.copy(ps).applyMatrix4(Dl),r)}}return e.isVector4&&(e.w=ps.w),e.applyMatrix4(this.bindMatrixInverse)}}class uh extends Oe{constructor(){super(),this.isBone=!0,this.type="Bone"}}class Ba extends on{constructor(t=null,e=1,n=1,s,o,r,a,l,c=Qe,h=Qe,u,p){super(null,r,a,l,c,h,s,o,u,p),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const Nl=new ge,xd=new ge;class Ga{constructor(t=[],e=[]){this.uuid=Ui(),this.bones=t.slice(0),this.boneInverses=e,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){const t=this.bones,e=this.boneInverses;if(this.boneMatrices=new Float32Array(t.length*16),e.length===0)this.calculateInverses();else if(t.length!==e.length){ne("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,s=this.bones.length;n<s;n++)this.boneInverses.push(new ge)}}calculateInverses(){this.boneInverses.length=0;for(let t=0,e=this.bones.length;t<e;t++){const n=new ge;this.bones[t]&&n.copy(this.bones[t].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let t=0,e=this.bones.length;t<e;t++){const n=this.bones[t];n&&n.matrixWorld.copy(this.boneInverses[t]).invert()}for(let t=0,e=this.bones.length;t<e;t++){const n=this.bones[t];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){const t=this.bones,e=this.boneInverses,n=this.boneMatrices,s=this.boneTexture;for(let o=0,r=t.length;o<r;o++){const a=t[o]?t[o].matrixWorld:xd;Nl.multiplyMatrices(a,e[o]),Nl.toArray(n,o*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new Ga(this.bones,this.boneInverses)}computeBoneTexture(){let t=Math.sqrt(this.bones.length*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);const e=new Float32Array(t*t*4);e.set(this.boneMatrices);const n=new Ba(e,t,t,Pn,Cn);return n.needsUpdate=!0,this.boneMatrices=e,this.boneTexture=n,this}getBoneByName(t){for(let e=0,n=this.bones.length;e<n;e++){const s=this.bones[e];if(s.name===t)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(t,e){this.uuid=t.uuid;for(let n=0,s=t.bones.length;n<s;n++){const o=t.bones[n];let r=e[o];r===void 0&&(ne("Skeleton: No bone found with UUID:",o),r=new uh),this.bones.push(r),this.boneInverses.push(new ge().fromArray(t.boneInverses[n]))}return this.init(),this}toJSON(){const t={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};t.uuid=this.uuid;const e=this.bones,n=this.boneInverses;for(let s=0,o=e.length;s<o;s++){const r=e[s];t.bones.push(r.uuid);const a=n[s];t.boneInverses.push(a.toArray())}return t}}const wi=new Oi,_d=new Lt(.5,.5),co=new z;class Ns{constructor(t=new ci,e=new ci,n=new ci,s=new ci,o=new ci,r=new ci){this.planes=[t,e,n,s,o,r]}set(t,e,n,s,o,r){const a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(o),a[5].copy(r),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Ln,n=!1){const s=this.planes,o=t.elements,r=o[0],a=o[1],l=o[2],c=o[3],h=o[4],u=o[5],p=o[6],d=o[7],f=o[8],_=o[9],m=o[10],g=o[11],v=o[12],S=o[13],M=o[14],b=o[15];if(s[0].setComponents(c-r,d-h,g-f,b-v).normalize(),s[1].setComponents(c+r,d+h,g+f,b+v).normalize(),s[2].setComponents(c+a,d+u,g+_,b+S).normalize(),s[3].setComponents(c-a,d-u,g-_,b-S).normalize(),n)s[4].setComponents(l,p,m,M).normalize(),s[5].setComponents(c-l,d-p,g-m,b-M).normalize();else if(s[4].setComponents(c-l,d-p,g-m,b-M).normalize(),e===Ln)s[5].setComponents(c+l,d+p,g+m,b+M).normalize();else if(e===ks)s[5].setComponents(l,p,m,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),wi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),wi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(wi)}intersectsSprite(t){wi.center.set(0,0,0);const e=_d.distanceTo(t.center);return wi.radius=.7071067811865476+e,wi.applyMatrix4(t.matrixWorld),this.intersectsSphere(wi)}intersectsSphere(t){const e=this.planes,n=t.center,s=-t.radius;for(let o=0;o<6;o++)if(e[o].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const s=e[n];if(co.x=s.normal.x>0?t.max.x:t.min.x,co.y=s.normal.y>0?t.max.y:t.min.y,co.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(co)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const Ul=new ge;class Ha{constructor(){this.coordinateSystem=Ln,this._frustums=[],this._count=0}setFromArrayCamera(t){const e=t.cameras,n=this._frustums;for(let s=0;s<e.length;s++){const o=e[s];Ul.multiplyMatrices(o.projectionMatrix,o.matrixWorldInverse),n[s]===void 0&&(n[s]=new Ns),n[s].setFromProjectionMatrix(Ul,o.coordinateSystem,o.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;const e=this._frustums,n=t._frustums;for(let s=0;s<t._count;s++)e[s]===void 0&&(e[s]=new Ns),e[s].copy(n[s]);return this._count=t._count,this}clone(){return new Ha().copy(this)}}class mi extends as{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Gt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}const Fl=new ge,Ma=new za,ho=new Oi,uo=new z;class Ii extends Oe{constructor(t=new pe,e=new mi){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){const n=this.geometry,s=this.matrixWorld,o=t.params.Points.threshold,r=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ho.copy(n.boundingSphere),ho.applyMatrix4(s),ho.radius+=o,t.ray.intersectsSphere(ho)===!1)return;Fl.copy(s).invert(),Ma.copy(t.ray).applyMatrix4(Fl);const a=o/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=n.index,u=n.attributes.position;if(c!==null){const p=Math.max(0,r.start),d=Math.min(c.count,r.start+r.count);for(let f=p,_=d;f<_;f++){const m=c.getX(f);uo.fromBufferAttribute(u,m),Ol(uo,m,l,s,t,e,this)}}else{const p=Math.max(0,r.start),d=Math.min(u.count,r.start+r.count);for(let f=p,_=d;f<_;f++)uo.fromBufferAttribute(u,f),Ol(uo,f,l,s,t,e,this)}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let o=0,r=s.length;o<r;o++){const a=s[o].name||String(o);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=o}}}}}function Ol(i,t,e,n,s,o,r){const a=Ma.distanceSqToPoint(i);if(a<e){const l=new z;Ma.closestPointToPoint(i,l),l.applyMatrix4(n);const c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;o.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:r})}}class dh extends on{constructor(t=[],e=ns,n,s,o,r,a,l,c,h){super(t,e,n,s,o,r,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class zs extends on{constructor(t,e,n,s,o,r,a,l,c){super(t,e,n,s,o,r,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class ss extends on{constructor(t,e,n=Bn,s,o,r,a=Qe,l=Qe,c,h=fi,u=1){if(h!==fi&&h!==di)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const p={width:t,height:e,depth:u};super(p,s,o,r,a,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Fa(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}}class fh extends ss{constructor(t,e=Bn,n=ns,s,o,r=Qe,a=Qe,l,c=fi){const h={width:t,height:t,depth:1},u=[h,h,h,h,h,h];super(t,t,e,n,s,o,r,a,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}}class ph extends on{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}}class $t extends pe{constructor(t=1,e=1,n=1,s=1,o=1,r=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:o,depthSegments:r};const a=this;s=Math.floor(s),o=Math.floor(o),r=Math.floor(r);const l=[],c=[],h=[],u=[];let p=0,d=0;f("z","y","x",-1,-1,n,e,t,r,o,0),f("z","y","x",1,-1,n,e,-t,r,o,1),f("x","z","y",1,1,t,n,e,s,r,2),f("x","z","y",1,-1,t,n,-e,s,r,3),f("x","y","z",1,-1,t,e,n,s,o,4),f("x","y","z",-1,-1,t,e,-n,s,o,5),this.setIndex(l),this.setAttribute("position",new jt(c,3)),this.setAttribute("normal",new jt(h,3)),this.setAttribute("uv",new jt(u,2));function f(_,m,g,v,S,M,b,w,x,y,T){const A=M/x,C=b/y,I=M/2,U=b/2,P=w/2,D=x+1,k=y+1;let N=0,X=0;const F=new z;for(let V=0;V<k;V++){const W=V*C-U;for(let J=0;J<D;J++){const mt=J*A-I;F[_]=mt*v,F[m]=W*S,F[g]=P,c.push(F.x,F.y,F.z),F[_]=0,F[m]=0,F[g]=w>0?1:-1,h.push(F.x,F.y,F.z),u.push(J/x),u.push(1-V/y),N+=1}}for(let V=0;V<y;V++)for(let W=0;W<x;W++){const J=p+W+D*V,mt=p+W+D*(V+1),q=p+(W+1)+D*(V+1),ut=p+(W+1)+D*V;l.push(J,mt,ut),l.push(mt,q,ut),X+=6}a.addGroup(d,X,T),d+=X,p+=N}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new $t(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}class Va extends pe{constructor(t=1,e=1,n=4,s=8,o=1){super(),this.type="CapsuleGeometry",this.parameters={radius:t,height:e,capSegments:n,radialSegments:s,heightSegments:o},e=Math.max(0,e),n=Math.max(1,Math.floor(n)),s=Math.max(3,Math.floor(s)),o=Math.max(1,Math.floor(o));const r=[],a=[],l=[],c=[],h=e/2,u=Math.PI/2*t,p=e,d=2*u+p,f=n*2+o,_=s+1,m=new z,g=new z;for(let v=0;v<=f;v++){let S=0,M=0,b=0,w=0;if(v<=n){const T=v/n,A=T*Math.PI/2;M=-h-t*Math.cos(A),b=t*Math.sin(A),w=-t*Math.cos(A),S=T*u}else if(v<=n+o){const T=(v-n)/o;M=-h+T*e,b=t,w=0,S=u+T*p}else{const T=(v-n-o)/n,A=T*Math.PI/2;M=h+t*Math.sin(A),b=t*Math.cos(A),w=t*Math.sin(A),S=u+p+T*u}const x=Math.max(0,Math.min(1,S/d));let y=0;v===0?y=.5/s:v===f&&(y=-.5/s);for(let T=0;T<=s;T++){const A=T/s,C=A*Math.PI*2,I=Math.sin(C),U=Math.cos(C);g.x=-b*U,g.y=M,g.z=b*I,a.push(g.x,g.y,g.z),m.set(-b*U,w,b*I),m.normalize(),l.push(m.x,m.y,m.z),c.push(A+y,x)}if(v>0){const T=(v-1)*_;for(let A=0;A<s;A++){const C=T+A,I=T+A+1,U=v*_+A,P=v*_+A+1;r.push(C,I,U),r.push(I,P,U)}}}this.setIndex(r),this.setAttribute("position",new jt(a,3)),this.setAttribute("normal",new jt(l,3)),this.setAttribute("uv",new jt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Va(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}}class Bs extends pe{constructor(t=1,e=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:s},e=Math.max(3,e);const o=[],r=[],a=[],l=[],c=new z,h=new Lt;r.push(0,0,0),a.push(0,0,1),l.push(.5,.5);for(let u=0,p=3;u<=e;u++,p+=3){const d=n+u/e*s;c.x=t*Math.cos(d),c.y=t*Math.sin(d),r.push(c.x,c.y,c.z),a.push(0,0,1),h.x=(r[p]/t+1)/2,h.y=(r[p+1]/t+1)/2,l.push(h.x,h.y)}for(let u=1;u<=e;u++)o.push(u,u+1,0);this.setIndex(o),this.setAttribute("position",new jt(r,3)),this.setAttribute("normal",new jt(a,3)),this.setAttribute("uv",new jt(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Bs(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class Ee extends pe{constructor(t=1,e=1,n=1,s=32,o=1,r=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:o,openEnded:r,thetaStart:a,thetaLength:l};const c=this;s=Math.floor(s),o=Math.floor(o);const h=[],u=[],p=[],d=[];let f=0;const _=[],m=n/2;let g=0;v(),r===!1&&(t>0&&S(!0),e>0&&S(!1)),this.setIndex(h),this.setAttribute("position",new jt(u,3)),this.setAttribute("normal",new jt(p,3)),this.setAttribute("uv",new jt(d,2));function v(){const M=new z,b=new z;let w=0;const x=(e-t)/n;for(let y=0;y<=o;y++){const T=[],A=y/o,C=A*(e-t)+t;for(let I=0;I<=s;I++){const U=I/s,P=U*l+a,D=Math.sin(P),k=Math.cos(P);b.x=C*D,b.y=-A*n+m,b.z=C*k,u.push(b.x,b.y,b.z),M.set(D,x,k).normalize(),p.push(M.x,M.y,M.z),d.push(U,1-A),T.push(f++)}_.push(T)}for(let y=0;y<s;y++)for(let T=0;T<o;T++){const A=_[T][y],C=_[T+1][y],I=_[T+1][y+1],U=_[T][y+1];(t>0||T!==0)&&(h.push(A,C,U),w+=3),(e>0||T!==o-1)&&(h.push(C,I,U),w+=3)}c.addGroup(g,w,0),g+=w}function S(M){const b=f,w=new Lt,x=new z;let y=0;const T=M===!0?t:e,A=M===!0?1:-1;for(let I=1;I<=s;I++)u.push(0,m*A,0),p.push(0,A,0),d.push(.5,.5),f++;const C=f;for(let I=0;I<=s;I++){const P=I/s*l+a,D=Math.cos(P),k=Math.sin(P);x.x=T*k,x.y=m*A,x.z=T*D,u.push(x.x,x.y,x.z),p.push(0,A,0),w.x=D*.5+.5,w.y=k*.5*A+.5,d.push(w.x,w.y),f++}for(let I=0;I<s;I++){const U=b+I,P=C+I;M===!0?h.push(P,P+1,U):h.push(P+1,P,U),y+=3}c.addGroup(g,y,M===!0?1:2),g+=y}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ee(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class We extends Ee{constructor(t=1,e=1,n=32,s=1,o=!1,r=0,a=Math.PI*2){super(0,t,e,n,s,o,r,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:s,openEnded:o,thetaStart:r,thetaLength:a}}static fromJSON(t){return new We(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Bo extends pe{constructor(t=[],e=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:s};const o=[],r=[];a(s),c(n),h(),this.setAttribute("position",new jt(o,3)),this.setAttribute("normal",new jt(o.slice(),3)),this.setAttribute("uv",new jt(r,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(v){const S=new z,M=new z,b=new z;for(let w=0;w<e.length;w+=3)d(e[w+0],S),d(e[w+1],M),d(e[w+2],b),l(S,M,b,v)}function l(v,S,M,b){const w=b+1,x=[];for(let y=0;y<=w;y++){x[y]=[];const T=v.clone().lerp(M,y/w),A=S.clone().lerp(M,y/w),C=w-y;for(let I=0;I<=C;I++)I===0&&y===w?x[y][I]=T:x[y][I]=T.clone().lerp(A,I/C)}for(let y=0;y<w;y++)for(let T=0;T<2*(w-y)-1;T++){const A=Math.floor(T/2);T%2===0?(p(x[y][A+1]),p(x[y+1][A]),p(x[y][A])):(p(x[y][A+1]),p(x[y+1][A+1]),p(x[y+1][A]))}}function c(v){const S=new z;for(let M=0;M<o.length;M+=3)S.x=o[M+0],S.y=o[M+1],S.z=o[M+2],S.normalize().multiplyScalar(v),o[M+0]=S.x,o[M+1]=S.y,o[M+2]=S.z}function h(){const v=new z;for(let S=0;S<o.length;S+=3){v.x=o[S+0],v.y=o[S+1],v.z=o[S+2];const M=m(v)/2/Math.PI+.5,b=g(v)/Math.PI+.5;r.push(M,1-b)}f(),u()}function u(){for(let v=0;v<r.length;v+=6){const S=r[v+0],M=r[v+2],b=r[v+4],w=Math.max(S,M,b),x=Math.min(S,M,b);w>.9&&x<.1&&(S<.2&&(r[v+0]+=1),M<.2&&(r[v+2]+=1),b<.2&&(r[v+4]+=1))}}function p(v){o.push(v.x,v.y,v.z)}function d(v,S){const M=v*3;S.x=t[M+0],S.y=t[M+1],S.z=t[M+2]}function f(){const v=new z,S=new z,M=new z,b=new z,w=new Lt,x=new Lt,y=new Lt;for(let T=0,A=0;T<o.length;T+=9,A+=6){v.set(o[T+0],o[T+1],o[T+2]),S.set(o[T+3],o[T+4],o[T+5]),M.set(o[T+6],o[T+7],o[T+8]),w.set(r[A+0],r[A+1]),x.set(r[A+2],r[A+3]),y.set(r[A+4],r[A+5]),b.copy(v).add(S).add(M).divideScalar(3);const C=m(b);_(w,A+0,v,C),_(x,A+2,S,C),_(y,A+4,M,C)}}function _(v,S,M,b){b<0&&v.x===1&&(r[S]=v.x-1),M.x===0&&M.z===0&&(r[S]=b/2/Math.PI+.5)}function m(v){return Math.atan2(v.z,-v.x)}function g(v){return Math.atan2(-v.y,Math.sqrt(v.x*v.x+v.z*v.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Bo(t.vertices,t.indices,t.radius,t.detail)}}class Hn{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){ne("Curve: .getPoint() not implemented.")}getPointAt(t,e){const n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let n,s=this.getPoint(0),o=0;e.push(0);for(let r=1;r<=t;r++)n=this.getPoint(r/t),o+=n.distanceTo(s),e.push(o),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){const n=this.getLengths();let s=0;const o=n.length;let r;e?r=e:r=t*n[o-1];let a=0,l=o-1,c;for(;a<=l;)if(s=Math.floor(a+(l-a)/2),c=n[s]-r,c<0)a=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===r)return s/(o-1);const h=n[s],p=n[s+1]-h,d=(r-h)/p;return(s+d)/(o-1)}getTangent(t,e){let s=t-1e-4,o=t+1e-4;s<0&&(s=0),o>1&&(o=1);const r=this.getPoint(s),a=this.getPoint(o),l=e||(r.isVector2?new Lt:new z);return l.copy(a).sub(r).normalize(),l}getTangentAt(t,e){const n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){const n=new z,s=[],o=[],r=[],a=new z,l=new ge;for(let d=0;d<=t;d++){const f=d/t;s[d]=this.getTangentAt(f,new z)}o[0]=new z,r[0]=new z;let c=Number.MAX_VALUE;const h=Math.abs(s[0].x),u=Math.abs(s[0].y),p=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),p<=c&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),o[0].crossVectors(s[0],a),r[0].crossVectors(s[0],o[0]);for(let d=1;d<=t;d++){if(o[d]=o[d-1].clone(),r[d]=r[d-1].clone(),a.crossVectors(s[d-1],s[d]),a.length()>Number.EPSILON){a.normalize();const f=Math.acos(me(s[d-1].dot(s[d]),-1,1));o[d].applyMatrix4(l.makeRotationAxis(a,f))}r[d].crossVectors(s[d],o[d])}if(e===!0){let d=Math.acos(me(o[0].dot(o[t]),-1,1));d/=t,s[0].dot(a.crossVectors(o[0],o[t]))>0&&(d=-d);for(let f=1;f<=t;f++)o[f].applyMatrix4(l.makeRotationAxis(s[f],d*f)),r[f].crossVectors(s[f],o[f])}return{tangents:s,normals:o,binormals:r}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){const t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}}class Wa extends Hn{constructor(t=0,e=0,n=1,s=1,o=0,r=Math.PI*2,a=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=o,this.aEndAngle=r,this.aClockwise=a,this.aRotation=l}getPoint(t,e=new Lt){const n=e,s=Math.PI*2;let o=this.aEndAngle-this.aStartAngle;const r=Math.abs(o)<Number.EPSILON;for(;o<0;)o+=s;for(;o>s;)o-=s;o<Number.EPSILON&&(r?o=0:o=s),this.aClockwise===!0&&!r&&(o===s?o=-s:o=o-s);const a=this.aStartAngle+t*o;let l=this.aX+this.xRadius*Math.cos(a),c=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){const h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),p=l-this.aX,d=c-this.aY;l=p*h-d*u+this.aX,c=p*u+d*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class vd extends Wa{constructor(t,e,n,s,o,r){super(t,e,n,n,s,o,r),this.isArcCurve=!0,this.type="ArcCurve"}}function Xa(){let i=0,t=0,e=0,n=0;function s(o,r,a,l){i=o,t=a,e=-3*o+3*r-2*a-l,n=2*o-2*r+a+l}return{initCatmullRom:function(o,r,a,l,c){s(r,a,c*(a-o),c*(l-r))},initNonuniformCatmullRom:function(o,r,a,l,c,h,u){let p=(r-o)/c-(a-o)/(c+h)+(a-r)/h,d=(a-r)/h-(l-r)/(h+u)+(l-a)/u;p*=h,d*=h,s(r,a,p,d)},calc:function(o){const r=o*o,a=r*o;return i+t*o+e*r+n*a}}}const zl=new z,Bl=new z,Mr=new Xa,yr=new Xa,Sr=new Xa;class Go extends Hn{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new z){const n=e,s=this.points,o=s.length,r=(o-(this.closed?0:1))*t;let a=Math.floor(r),l=r-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/o)+1)*o:l===0&&a===o-1&&(a=o-2,l=1);let c,h;this.closed||a>0?c=s[(a-1)%o]:(Bl.subVectors(s[0],s[1]).add(s[0]),c=Bl);const u=s[a%o],p=s[(a+1)%o];if(this.closed||a+2<o?h=s[(a+2)%o]:(zl.subVectors(s[o-1],s[o-2]).add(s[o-1]),h=zl),this.curveType==="centripetal"||this.curveType==="chordal"){const d=this.curveType==="chordal"?.5:.25;let f=Math.pow(c.distanceToSquared(u),d),_=Math.pow(u.distanceToSquared(p),d),m=Math.pow(p.distanceToSquared(h),d);_<1e-4&&(_=1),f<1e-4&&(f=_),m<1e-4&&(m=_),Mr.initNonuniformCatmullRom(c.x,u.x,p.x,h.x,f,_,m),yr.initNonuniformCatmullRom(c.y,u.y,p.y,h.y,f,_,m),Sr.initNonuniformCatmullRom(c.z,u.z,p.z,h.z,f,_,m)}else this.curveType==="catmullrom"&&(Mr.initCatmullRom(c.x,u.x,p.x,h.x,this.tension),yr.initCatmullRom(c.y,u.y,p.y,h.y,this.tension),Sr.initCatmullRom(c.z,u.z,p.z,h.z,this.tension));return n.set(Mr.calc(l),yr.calc(l),Sr.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(new z().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function Gl(i,t,e,n,s){const o=(n-t)*.5,r=(s-e)*.5,a=i*i,l=i*a;return(2*e-2*n+o+r)*l+(-3*e+3*n-2*o-r)*a+o*i+e}function Md(i,t){const e=1-i;return e*e*t}function yd(i,t){return 2*(1-i)*i*t}function Sd(i,t){return i*i*t}function Rs(i,t,e,n){return Md(i,t)+yd(i,e)+Sd(i,n)}function bd(i,t){const e=1-i;return e*e*e*t}function wd(i,t){const e=1-i;return 3*e*e*i*t}function Ed(i,t){return 3*(1-i)*i*i*t}function Td(i,t){return i*i*i*t}function Cs(i,t,e,n,s){return bd(i,t)+wd(i,e)+Ed(i,n)+Td(i,s)}class mh extends Hn{constructor(t=new Lt,e=new Lt,n=new Lt,s=new Lt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new Lt){const n=e,s=this.v0,o=this.v1,r=this.v2,a=this.v3;return n.set(Cs(t,s.x,o.x,r.x,a.x),Cs(t,s.y,o.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class Ad extends Hn{constructor(t=new z,e=new z,n=new z,s=new z){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new z){const n=e,s=this.v0,o=this.v1,r=this.v2,a=this.v3;return n.set(Cs(t,s.x,o.x,r.x,a.x),Cs(t,s.y,o.y,r.y,a.y),Cs(t,s.z,o.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class gh extends Hn{constructor(t=new Lt,e=new Lt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new Lt){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new Lt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Rd extends Hn{constructor(t=new z,e=new z){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new z){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new z){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class xh extends Hn{constructor(t=new Lt,e=new Lt,n=new Lt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new Lt){const n=e,s=this.v0,o=this.v1,r=this.v2;return n.set(Rs(t,s.x,o.x,r.x),Rs(t,s.y,o.y,r.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class _h extends Hn{constructor(t=new z,e=new z,n=new z){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new z){const n=e,s=this.v0,o=this.v1,r=this.v2;return n.set(Rs(t,s.x,o.x,r.x),Rs(t,s.y,o.y,r.y),Rs(t,s.z,o.z,r.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class vh extends Hn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new Lt){const n=e,s=this.points,o=(s.length-1)*t,r=Math.floor(o),a=o-r,l=s[r===0?r:r-1],c=s[r],h=s[r>s.length-2?s.length-1:r+1],u=s[r>s.length-3?s.length-1:r+2];return n.set(Gl(a,l.x,c.x,h.x,u.x),Gl(a,l.y,c.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(new Lt().fromArray(s))}return this}}var Fo=Object.freeze({__proto__:null,ArcCurve:vd,CatmullRomCurve3:Go,CubicBezierCurve:mh,CubicBezierCurve3:Ad,EllipseCurve:Wa,LineCurve:gh,LineCurve3:Rd,QuadraticBezierCurve:xh,QuadraticBezierCurve3:_h,SplineCurve:vh});class Cd extends Hn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Fo[n](e,t))}return this}getPoint(t,e){const n=t*this.getLength(),s=this.getCurveLengths();let o=0;for(;o<s.length;){if(s[o]>=n){const r=s[o]-n,a=this.curves[o],l=a.getLength(),c=l===0?0:1-r/l;return a.getPointAt(c,e)}o++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let n;for(let s=0,o=this.curves;s<o.length;s++){const r=o[s],a=r.isEllipseCurve?t*2:r.isLineCurve||r.isLineCurve3?1:r.isSplineCurve?t*r.points.length:t,l=r.getPoints(a);for(let c=0;c<l.length;c++){const h=l[c];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this.cacheLengths=null,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){const s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const s=t.curves[e];this.curves.push(new Fo[s.type]().fromJSON(s))}return this.cacheLengths=null,this}}class Hl extends Cd{constructor(t){super(),this.type="Path",this.currentPoint=new Lt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const n=new gh(this.currentPoint.clone(),new Lt(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,s){const o=new xh(this.currentPoint.clone(),new Lt(t,e),new Lt(n,s));return this.curves.push(o),this.currentPoint.set(n,s),this}bezierCurveTo(t,e,n,s,o,r){const a=new mh(this.currentPoint.clone(),new Lt(t,e),new Lt(n,s),new Lt(o,r));return this.curves.push(a),this.currentPoint.set(o,r),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),n=new vh(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,s,o,r){const a=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+a,e+l,n,s,o,r),this}absarc(t,e,n,s,o,r){return this.absellipse(t,e,n,n,s,o,r),this}ellipse(t,e,n,s,o,r,a,l){const c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,n,s,o,r,a,l),this}absellipse(t,e,n,s,o,r,a,l){const c=new Wa(t,e,n,s,o,r,a,l);if(this.curves.length>0){const u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);const h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class mn extends Hl{constructor(t){super(t),this.uuid=Ui(),this.type="Shape",this.holes=[]}getPointsHoles(t){const e=[];for(let n=0,s=this.holes.length;n<s;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){const s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const s=t.holes[e];this.holes.push(new Hl().fromJSON(s))}return this}}function Pd(i,t,e=2){const n=t&&t.length,s=n?t[0]*e:i.length;let o=Mh(i,0,s,e,!0);const r=[];if(!o||o.next===o.prev)return r;let a,l,c;if(n&&(o=Nd(i,t,o,e)),i.length>80*e){a=i[0],l=i[1];let h=a,u=l;for(let p=e;p<s;p+=e){const d=i[p],f=i[p+1];d<a&&(a=d),f<l&&(l=f),d>h&&(h=d),f>u&&(u=f)}c=Math.max(h-a,u-l),c=c!==0?32767/c:0}return Us(o,r,e,a,l,c,0),r}function Mh(i,t,e,n,s){let o;if(s===Yd(i,t,e,n)>0)for(let r=t;r<e;r+=n)o=Vl(r/n|0,i[r],i[r+1],o);else for(let r=e-n;r>=t;r-=n)o=Vl(r/n|0,i[r],i[r+1],o);return o&&os(o,o.next)&&(Os(o),o=o.next),o}function Di(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(os(e,e.next)||Fe(e.prev,e,e.next)===0)){if(Os(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function Us(i,t,e,n,s,o,r){if(!i)return;!r&&o&&Bd(i,n,s,o);let a=i;for(;i.prev!==i.next;){const l=i.prev,c=i.next;if(o?Id(i,n,s,o):Ld(i)){t.push(l.i,i.i,c.i),Os(i),i=c.next,a=c.next;continue}if(i=c,i===a){r?r===1?(i=Dd(Di(i),t),Us(i,t,e,n,s,o,2)):r===2&&kd(i,t,e,n,s,o):Us(Di(i),t,e,n,s,o,1);break}}}function Ld(i){const t=i.prev,e=i,n=i.next;if(Fe(t,e,n)>=0)return!1;const s=t.x,o=e.x,r=n.x,a=t.y,l=e.y,c=n.y,h=Math.min(s,o,r),u=Math.min(a,l,c),p=Math.max(s,o,r),d=Math.max(a,l,c);let f=n.next;for(;f!==t;){if(f.x>=h&&f.x<=p&&f.y>=u&&f.y<=d&&Ss(s,a,o,l,r,c,f.x,f.y)&&Fe(f.prev,f,f.next)>=0)return!1;f=f.next}return!0}function Id(i,t,e,n){const s=i.prev,o=i,r=i.next;if(Fe(s,o,r)>=0)return!1;const a=s.x,l=o.x,c=r.x,h=s.y,u=o.y,p=r.y,d=Math.min(a,l,c),f=Math.min(h,u,p),_=Math.max(a,l,c),m=Math.max(h,u,p),g=ya(d,f,t,e,n),v=ya(_,m,t,e,n);let S=i.prevZ,M=i.nextZ;for(;S&&S.z>=g&&M&&M.z<=v;){if(S.x>=d&&S.x<=_&&S.y>=f&&S.y<=m&&S!==s&&S!==r&&Ss(a,h,l,u,c,p,S.x,S.y)&&Fe(S.prev,S,S.next)>=0||(S=S.prevZ,M.x>=d&&M.x<=_&&M.y>=f&&M.y<=m&&M!==s&&M!==r&&Ss(a,h,l,u,c,p,M.x,M.y)&&Fe(M.prev,M,M.next)>=0))return!1;M=M.nextZ}for(;S&&S.z>=g;){if(S.x>=d&&S.x<=_&&S.y>=f&&S.y<=m&&S!==s&&S!==r&&Ss(a,h,l,u,c,p,S.x,S.y)&&Fe(S.prev,S,S.next)>=0)return!1;S=S.prevZ}for(;M&&M.z<=v;){if(M.x>=d&&M.x<=_&&M.y>=f&&M.y<=m&&M!==s&&M!==r&&Ss(a,h,l,u,c,p,M.x,M.y)&&Fe(M.prev,M,M.next)>=0)return!1;M=M.nextZ}return!0}function Dd(i,t){let e=i;do{const n=e.prev,s=e.next.next;!os(n,s)&&Sh(n,e,e.next,s)&&Fs(n,s)&&Fs(s,n)&&(t.push(n.i,e.i,s.i),Os(e),Os(e.next),e=i=s),e=e.next}while(e!==i);return Di(e)}function kd(i,t,e,n,s,o){let r=i;do{let a=r.next.next;for(;a!==r.prev;){if(r.i!==a.i&&Vd(r,a)){let l=bh(r,a);r=Di(r,r.next),l=Di(l,l.next),Us(r,t,e,n,s,o,0),Us(l,t,e,n,s,o,0);return}a=a.next}r=r.next}while(r!==i)}function Nd(i,t,e,n){const s=[];for(let o=0,r=t.length;o<r;o++){const a=t[o]*n,l=o<r-1?t[o+1]*n:i.length,c=Mh(i,a,l,n,!1);c===c.next&&(c.steiner=!0),s.push(Hd(c))}s.sort(Ud);for(let o=0;o<s.length;o++)e=Fd(s[o],e);return e}function Ud(i,t){let e=i.x-t.x;if(e===0&&(e=i.y-t.y,e===0)){const n=(i.next.y-i.y)/(i.next.x-i.x),s=(t.next.y-t.y)/(t.next.x-t.x);e=n-s}return e}function Fd(i,t){const e=Od(i,t);if(!e)return t;const n=bh(e,i);return Di(n,n.next),Di(e,e.next)}function Od(i,t){let e=t;const n=i.x,s=i.y;let o=-1/0,r;if(os(i,e))return e;do{if(os(i,e.next))return e.next;if(s<=e.y&&s>=e.next.y&&e.next.y!==e.y){const u=e.x+(s-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(u<=n&&u>o&&(o=u,r=e.x<e.next.x?e:e.next,u===n))return r}e=e.next}while(e!==t);if(!r)return null;const a=r,l=r.x,c=r.y;let h=1/0;e=r;do{if(n>=e.x&&e.x>=l&&n!==e.x&&yh(s<c?n:o,s,l,c,s<c?o:n,s,e.x,e.y)){const u=Math.abs(s-e.y)/(n-e.x);Fs(e,i)&&(u<h||u===h&&(e.x>r.x||e.x===r.x&&zd(r,e)))&&(r=e,h=u)}e=e.next}while(e!==a);return r}function zd(i,t){return Fe(i.prev,i,t.prev)<0&&Fe(t.next,i,i.next)<0}function Bd(i,t,e,n){let s=i;do s.z===0&&(s.z=ya(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,Gd(s)}function Gd(i){let t,e=1;do{let n=i,s;i=null;let o=null;for(t=0;n;){t++;let r=n,a=0;for(let c=0;c<e&&(a++,r=r.nextZ,!!r);c++);let l=e;for(;a>0||l>0&&r;)a!==0&&(l===0||!r||n.z<=r.z)?(s=n,n=n.nextZ,a--):(s=r,r=r.nextZ,l--),o?o.nextZ=s:i=s,s.prevZ=o,o=s;n=r}o.nextZ=null,e*=2}while(t>1);return i}function ya(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function Hd(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function yh(i,t,e,n,s,o,r,a){return(s-r)*(t-a)>=(i-r)*(o-a)&&(i-r)*(n-a)>=(e-r)*(t-a)&&(e-r)*(o-a)>=(s-r)*(n-a)}function Ss(i,t,e,n,s,o,r,a){return!(i===r&&t===a)&&yh(i,t,e,n,s,o,r,a)}function Vd(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!Wd(i,t)&&(Fs(i,t)&&Fs(t,i)&&Xd(i,t)&&(Fe(i.prev,i,t.prev)||Fe(i,t.prev,t))||os(i,t)&&Fe(i.prev,i,i.next)>0&&Fe(t.prev,t,t.next)>0)}function Fe(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function os(i,t){return i.x===t.x&&i.y===t.y}function Sh(i,t,e,n){const s=po(Fe(i,t,e)),o=po(Fe(i,t,n)),r=po(Fe(e,n,i)),a=po(Fe(e,n,t));return!!(s!==o&&r!==a||s===0&&fo(i,e,t)||o===0&&fo(i,n,t)||r===0&&fo(e,i,n)||a===0&&fo(e,t,n))}function fo(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function po(i){return i>0?1:i<0?-1:0}function Wd(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&Sh(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function Fs(i,t){return Fe(i.prev,i,i.next)<0?Fe(i,t,i.next)>=0&&Fe(i,i.prev,t)>=0:Fe(i,t,i.prev)<0||Fe(i,i.next,t)<0}function Xd(i,t){let e=i,n=!1;const s=(i.x+t.x)/2,o=(i.y+t.y)/2;do e.y>o!=e.next.y>o&&e.next.y!==e.y&&s<(e.next.x-e.x)*(o-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function bh(i,t){const e=Sa(i.i,i.x,i.y),n=Sa(t.i,t.x,t.y),s=i.next,o=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,o.next=n,n.prev=o,n}function Vl(i,t,e,n){const s=Sa(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function Os(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Sa(i,t,e){return{i,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Yd(i,t,e,n){let s=0;for(let o=t,r=e-n;o<e;o+=n)s+=(i[r]-i[o])*(i[o+1]+i[r+1]),r=o;return s}class qd{static triangulate(t,e,n=2){return Pd(t,e,n)}}class $n{static area(t){const e=t.length;let n=0;for(let s=e-1,o=0;o<e;s=o++)n+=t[s].x*t[o].y-t[o].x*t[s].y;return n*.5}static isClockWise(t){return $n.area(t)<0}static triangulateShape(t,e){const n=[],s=[],o=[];Wl(t),Xl(n,t);let r=t.length;e.forEach(Wl);for(let l=0;l<e.length;l++)s.push(r),r+=e[l].length,Xl(n,e[l]);const a=qd.triangulate(n,s);for(let l=0;l<a.length;l+=3)o.push(a.slice(l,l+3));return o}}function Wl(i){const t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function Xl(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}class Mn extends pe{constructor(t=new mn([new Lt(.5,.5),new Lt(-.5,.5),new Lt(-.5,-.5),new Lt(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];const n=this,s=[],o=[];for(let a=0,l=t.length;a<l;a++){const c=t[a];r(c)}this.setAttribute("position",new jt(s,3)),this.setAttribute("uv",new jt(o,2)),this.computeVertexNormals();function r(a){const l=[],c=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,u=e.depth!==void 0?e.depth:1;let p=e.bevelEnabled!==void 0?e.bevelEnabled:!0,d=e.bevelThickness!==void 0?e.bevelThickness:.2,f=e.bevelSize!==void 0?e.bevelSize:d-.1,_=e.bevelOffset!==void 0?e.bevelOffset:0,m=e.bevelSegments!==void 0?e.bevelSegments:3;const g=e.extrudePath,v=e.UVGenerator!==void 0?e.UVGenerator:Zd;let S,M=!1,b,w,x,y;if(g){S=g.getSpacedPoints(h),M=!0,p=!1;const G=g.isCatmullRomCurve3?g.closed:!1;b=g.computeFrenetFrames(h,G),w=new z,x=new z,y=new z}p||(m=0,d=0,f=0,_=0);const T=a.extractPoints(c);let A=T.shape;const C=T.holes;if(!$n.isClockWise(A)){A=A.reverse();for(let G=0,tt=C.length;G<tt;G++){const K=C[G];$n.isClockWise(K)&&(C[G]=K.reverse())}}function U(G){const K=10000000000000001e-36;let it=G[0];for(let ot=1;ot<=G.length;ot++){const At=ot%G.length,yt=G[At],Wt=yt.x-it.x,ee=yt.y-it.y,oe=Wt*Wt+ee*ee,B=Math.max(Math.abs(yt.x),Math.abs(yt.y),Math.abs(it.x),Math.abs(it.y)),Se=K*B*B;if(oe<=Se){G.splice(At,1),ot--;continue}it=yt}}U(A),C.forEach(U);const P=C.length,D=A;for(let G=0;G<P;G++){const tt=C[G];A=A.concat(tt)}function k(G,tt,K){return tt||we("ExtrudeGeometry: vec does not exist"),G.clone().addScaledVector(tt,K)}const N=A.length;function X(G,tt,K){let it,ot,At;const yt=G.x-tt.x,Wt=G.y-tt.y,ee=K.x-G.x,oe=K.y-G.y,B=yt*yt+Wt*Wt,Se=yt*oe-Wt*ee;if(Math.abs(Se)>Number.EPSILON){const ie=Math.sqrt(B),be=Math.sqrt(ee*ee+oe*oe),Ct=tt.x-Wt/ie,ft=tt.y+yt/ie,Mt=K.x-oe/be,bt=K.y+ee/be,L=((Mt-Ct)*oe-(bt-ft)*ee)/(yt*oe-Wt*ee);it=Ct+yt*L-G.x,ot=ft+Wt*L-G.y;const E=it*it+ot*ot;if(E<=2)return new Lt(it,ot);At=Math.sqrt(E/2)}else{let ie=!1;yt>Number.EPSILON?ee>Number.EPSILON&&(ie=!0):yt<-Number.EPSILON?ee<-Number.EPSILON&&(ie=!0):Math.sign(Wt)===Math.sign(oe)&&(ie=!0),ie?(it=-Wt,ot=yt,At=Math.sqrt(B)):(it=yt,ot=Wt,At=Math.sqrt(B/2))}return new Lt(it/At,ot/At)}const F=[];for(let G=0,tt=D.length,K=tt-1,it=G+1;G<tt;G++,K++,it++)K===tt&&(K=0),it===tt&&(it=0),F[G]=X(D[G],D[K],D[it]);const V=[];let W,J=F.concat();for(let G=0,tt=P;G<tt;G++){const K=C[G];W=[];for(let it=0,ot=K.length,At=ot-1,yt=it+1;it<ot;it++,At++,yt++)At===ot&&(At=0),yt===ot&&(yt=0),W[it]=X(K[it],K[At],K[yt]);V.push(W),J=J.concat(W)}let mt;if(m===0)mt=$n.triangulateShape(D,C);else{const G=[],tt=[];for(let K=0;K<m;K++){const it=K/m,ot=d*Math.cos(it*Math.PI/2),At=f*Math.sin(it*Math.PI/2)+_;for(let yt=0,Wt=D.length;yt<Wt;yt++){const ee=k(D[yt],F[yt],At);et(ee.x,ee.y,-ot),it===0&&G.push(ee)}for(let yt=0,Wt=P;yt<Wt;yt++){const ee=C[yt];W=V[yt];const oe=[];for(let B=0,Se=ee.length;B<Se;B++){const ie=k(ee[B],W[B],At);et(ie.x,ie.y,-ot),it===0&&oe.push(ie)}it===0&&tt.push(oe)}}mt=$n.triangulateShape(G,tt)}const q=mt.length,ut=f+_;for(let G=0;G<N;G++){const tt=p?k(A[G],J[G],ut):A[G];M?(x.copy(b.normals[0]).multiplyScalar(tt.x),w.copy(b.binormals[0]).multiplyScalar(tt.y),y.copy(S[0]).add(x).add(w),et(y.x,y.y,y.z)):et(tt.x,tt.y,0)}for(let G=1;G<=h;G++)for(let tt=0;tt<N;tt++){const K=p?k(A[tt],J[tt],ut):A[tt];M?(x.copy(b.normals[G]).multiplyScalar(K.x),w.copy(b.binormals[G]).multiplyScalar(K.y),y.copy(S[G]).add(x).add(w),et(y.x,y.y,y.z)):et(K.x,K.y,u/h*G)}for(let G=m-1;G>=0;G--){const tt=G/m,K=d*Math.cos(tt*Math.PI/2),it=f*Math.sin(tt*Math.PI/2)+_;for(let ot=0,At=D.length;ot<At;ot++){const yt=k(D[ot],F[ot],it);et(yt.x,yt.y,u+K)}for(let ot=0,At=C.length;ot<At;ot++){const yt=C[ot];W=V[ot];for(let Wt=0,ee=yt.length;Wt<ee;Wt++){const oe=k(yt[Wt],W[Wt],it);M?et(oe.x,oe.y+S[h-1].y,S[h-1].x+K):et(oe.x,oe.y,u+K)}}}st(),_t();function st(){const G=s.length/3;if(p){let tt=0,K=N*tt;for(let it=0;it<q;it++){const ot=mt[it];ht(ot[2]+K,ot[1]+K,ot[0]+K)}tt=h+m*2,K=N*tt;for(let it=0;it<q;it++){const ot=mt[it];ht(ot[0]+K,ot[1]+K,ot[2]+K)}}else{for(let tt=0;tt<q;tt++){const K=mt[tt];ht(K[2],K[1],K[0])}for(let tt=0;tt<q;tt++){const K=mt[tt];ht(K[0]+N*h,K[1]+N*h,K[2]+N*h)}}n.addGroup(G,s.length/3-G,0)}function _t(){const G=s.length/3;let tt=0;$(D,tt),tt+=D.length;for(let K=0,it=C.length;K<it;K++){const ot=C[K];$(ot,tt),tt+=ot.length}n.addGroup(G,s.length/3-G,1)}function $(G,tt){let K=G.length;for(;--K>=0;){const it=K;let ot=K-1;ot<0&&(ot=G.length-1);for(let At=0,yt=h+m*2;At<yt;At++){const Wt=N*At,ee=N*(At+1),oe=tt+it+Wt,B=tt+ot+Wt,Se=tt+ot+ee,ie=tt+it+ee;lt(oe,B,Se,ie)}}}function et(G,tt,K){l.push(G),l.push(tt),l.push(K)}function ht(G,tt,K){gt(G),gt(tt),gt(K);const it=s.length/3,ot=v.generateTopUV(n,s,it-3,it-2,it-1);dt(ot[0]),dt(ot[1]),dt(ot[2])}function lt(G,tt,K,it){gt(G),gt(tt),gt(it),gt(tt),gt(K),gt(it);const ot=s.length/3,At=v.generateSideWallUV(n,s,ot-6,ot-3,ot-2,ot-1);dt(At[0]),dt(At[1]),dt(At[3]),dt(At[1]),dt(At[2]),dt(At[3])}function gt(G){s.push(l[G*3+0]),s.push(l[G*3+1]),s.push(l[G*3+2])}function dt(G){o.push(G.x),o.push(G.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return $d(e,n,t)}static fromJSON(t,e){const n=[];for(let o=0,r=t.shapes.length;o<r;o++){const a=e[t.shapes[o]];n.push(a)}const s=t.options.extrudePath;return s!==void 0&&(t.options.extrudePath=new Fo[s.type]().fromJSON(s)),new Mn(n,t.options)}}const Zd={generateTopUV:function(i,t,e,n,s){const o=t[e*3],r=t[e*3+1],a=t[n*3],l=t[n*3+1],c=t[s*3],h=t[s*3+1];return[new Lt(o,r),new Lt(a,l),new Lt(c,h)]},generateSideWallUV:function(i,t,e,n,s,o){const r=t[e*3],a=t[e*3+1],l=t[e*3+2],c=t[n*3],h=t[n*3+1],u=t[n*3+2],p=t[s*3],d=t[s*3+1],f=t[s*3+2],_=t[o*3],m=t[o*3+1],g=t[o*3+2];return Math.abs(a-h)<Math.abs(r-c)?[new Lt(r,1-l),new Lt(c,1-u),new Lt(p,1-f),new Lt(_,1-g)]:[new Lt(a,1-l),new Lt(h,1-u),new Lt(d,1-f),new Lt(m,1-g)]}};function $d(i,t,e){if(e.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){const o=i[n];e.shapes.push(o.uuid)}else e.shapes.push(i.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}class Ya extends Bo{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],o=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,o,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new Ya(t.radius,t.detail)}}class qa extends Bo{constructor(t=1,e=0){const n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,s,t,e),this.type="OctahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new qa(t.radius,t.detail)}}class dn extends pe{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};const o=t/2,r=e/2,a=Math.floor(n),l=Math.floor(s),c=a+1,h=l+1,u=t/a,p=e/l,d=[],f=[],_=[],m=[];for(let g=0;g<h;g++){const v=g*p-r;for(let S=0;S<c;S++){const M=S*u-o;f.push(M,-v,0),_.push(0,0,1),m.push(S/a),m.push(1-g/l)}}for(let g=0;g<l;g++)for(let v=0;v<a;v++){const S=v+c*g,M=v+c*(g+1),b=v+1+c*(g+1),w=v+1+c*g;d.push(S,M,w),d.push(M,b,w)}this.setIndex(d),this.setAttribute("position",new jt(f,3)),this.setAttribute("normal",new jt(_,3)),this.setAttribute("uv",new jt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new dn(t.width,t.height,t.widthSegments,t.heightSegments)}}class gi extends pe{constructor(t=.5,e=1,n=32,s=1,o=0,r=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:s,thetaStart:o,thetaLength:r},n=Math.max(3,n),s=Math.max(1,s);const a=[],l=[],c=[],h=[];let u=t;const p=(e-t)/s,d=new z,f=new Lt;for(let _=0;_<=s;_++){for(let m=0;m<=n;m++){const g=o+m/n*r;d.x=u*Math.cos(g),d.y=u*Math.sin(g),l.push(d.x,d.y,d.z),c.push(0,0,1),f.x=(d.x/e+1)/2,f.y=(d.y/e+1)/2,h.push(f.x,f.y)}u+=p}for(let _=0;_<s;_++){const m=_*(n+1);for(let g=0;g<n;g++){const v=g+m,S=v,M=v+n+1,b=v+n+2,w=v+1;a.push(S,M,w),a.push(M,b,w)}}this.setIndex(a),this.setAttribute("position",new jt(l,3)),this.setAttribute("normal",new jt(c,3)),this.setAttribute("uv",new jt(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new gi(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}}class Za extends pe{constructor(t=new mn([new Lt(0,.5),new Lt(-.5,-.5),new Lt(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};const n=[],s=[],o=[],r=[];let a=0,l=0;if(Array.isArray(t)===!1)c(t);else for(let h=0;h<t.length;h++)c(t[h]),this.addGroup(a,l,h),a+=l,l=0;this.setIndex(n),this.setAttribute("position",new jt(s,3)),this.setAttribute("normal",new jt(o,3)),this.setAttribute("uv",new jt(r,2));function c(h){const u=s.length/3,p=h.extractPoints(e);let d=p.shape;const f=p.holes;$n.isClockWise(d)===!1&&(d=d.reverse());for(let m=0,g=f.length;m<g;m++){const v=f[m];$n.isClockWise(v)===!0&&(f[m]=v.reverse())}const _=$n.triangulateShape(d,f);for(let m=0,g=f.length;m<g;m++){const v=f[m];d=d.concat(v)}for(let m=0,g=d.length;m<g;m++){const v=d[m];s.push(v.x,v.y,0),o.push(0,0,1),r.push(v.x,v.y)}for(let m=0,g=_.length;m<g;m++){const v=_[m],S=v[0]+u,M=v[1]+u,b=v[2]+u;n.push(S,M,b),l+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes;return Kd(e,t)}static fromJSON(t,e){const n=[];for(let s=0,o=t.shapes.length;s<o;s++){const r=e[t.shapes[s]];n.push(r)}return new Za(n,t.curveSegments)}}function Kd(i,t){if(t.shapes=[],Array.isArray(i))for(let e=0,n=i.length;e<n;e++){const s=i[e];t.shapes.push(s.uuid)}else t.shapes.push(i.uuid);return t}class Xe extends pe{constructor(t=1,e=32,n=16,s=0,o=Math.PI*2,r=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:o,thetaStart:r,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const l=Math.min(r+a,Math.PI);let c=0;const h=[],u=new z,p=new z,d=[],f=[],_=[],m=[];for(let g=0;g<=n;g++){const v=[],S=g/n,M=r+S*a,b=t*Math.cos(M),w=Math.sqrt(t*t-b*b);let x=0;g===0&&r===0?x=.5/e:g===n&&l===Math.PI&&(x=-.5/e);for(let y=0;y<=e;y++){const T=y/e,A=s+T*o;u.x=-w*Math.cos(A),u.y=b,u.z=w*Math.sin(A),f.push(u.x,u.y,u.z),p.copy(u).normalize(),_.push(p.x,p.y,p.z),m.push(T+x,1-S),v.push(c++)}h.push(v)}for(let g=0;g<n;g++)for(let v=0;v<e;v++){const S=h[g][v+1],M=h[g][v],b=h[g+1][v],w=h[g+1][v+1];(g!==0||r>0)&&d.push(S,M,w),(g!==n-1||l<Math.PI)&&d.push(M,b,w)}this.setIndex(d),this.setAttribute("position",new jt(f,3)),this.setAttribute("normal",new jt(_,3)),this.setAttribute("uv",new jt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Xe(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class Gs extends pe{constructor(t=1,e=.4,n=12,s=48,o=Math.PI*2,r=0,a=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:o,thetaStart:r,thetaLength:a},n=Math.floor(n),s=Math.floor(s);const l=[],c=[],h=[],u=[],p=new z,d=new z,f=new z;for(let _=0;_<=n;_++){const m=r+_/n*a;for(let g=0;g<=s;g++){const v=g/s*o;d.x=(t+e*Math.cos(m))*Math.cos(v),d.y=(t+e*Math.cos(m))*Math.sin(v),d.z=e*Math.sin(m),c.push(d.x,d.y,d.z),p.x=t*Math.cos(v),p.y=t*Math.sin(v),f.subVectors(d,p).normalize(),h.push(f.x,f.y,f.z),u.push(g/s),u.push(_/n)}}for(let _=1;_<=n;_++)for(let m=1;m<=s;m++){const g=(s+1)*_+m-1,v=(s+1)*(_-1)+m-1,S=(s+1)*(_-1)+m,M=(s+1)*_+m;l.push(g,v,M),l.push(v,S,M)}this.setIndex(l),this.setAttribute("position",new jt(c,3)),this.setAttribute("normal",new jt(h,3)),this.setAttribute("uv",new jt(u,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Gs(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}}class $a extends pe{constructor(t=new _h(new z(-1,-1,0),new z(-1,1,0),new z(1,1,0)),e=64,n=1,s=8,o=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:s,closed:o};const r=t.computeFrenetFrames(e,o);this.tangents=r.tangents,this.normals=r.normals,this.binormals=r.binormals;const a=new z,l=new z,c=new Lt;let h=new z;const u=[],p=[],d=[],f=[];_(),this.setIndex(f),this.setAttribute("position",new jt(u,3)),this.setAttribute("normal",new jt(p,3)),this.setAttribute("uv",new jt(d,2));function _(){for(let S=0;S<e;S++)m(S);m(o===!1?e:0),v(),g()}function m(S){h=t.getPointAt(S/e,h);const M=r.normals[S],b=r.binormals[S];for(let w=0;w<=s;w++){const x=w/s*Math.PI*2,y=Math.sin(x),T=-Math.cos(x);l.x=T*M.x+y*b.x,l.y=T*M.y+y*b.y,l.z=T*M.z+y*b.z,l.normalize(),p.push(l.x,l.y,l.z),a.x=h.x+n*l.x,a.y=h.y+n*l.y,a.z=h.z+n*l.z,u.push(a.x,a.y,a.z)}}function g(){for(let S=1;S<=e;S++)for(let M=1;M<=s;M++){const b=(s+1)*(S-1)+(M-1),w=(s+1)*S+(M-1),x=(s+1)*S+M,y=(s+1)*(S-1)+M;f.push(b,w,y),f.push(w,x,y)}}function v(){for(let S=0;S<=e;S++)for(let M=0;M<=s;M++)c.x=S/e,c.y=M/s,d.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new $a(new Fo[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}}function rs(i){const t={};for(const e in i){t[e]={};for(const n in i[e]){const s=i[e][n];if(Yl(s))s.isRenderTargetTexture?(ne("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone();else if(Array.isArray(s))if(Yl(s[0])){const o=[];for(let r=0,a=s.length;r<a;r++)o[r]=s[r].clone();t[e][n]=o}else t[e][n]=s.slice();else t[e][n]=s}}return t}function ln(i){const t={};for(let e=0;e<i.length;e++){const n=rs(i[e]);for(const s in n)t[s]=n[s]}return t}function Yl(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function Jd(i){const t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function wh(i){const t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ve.workingColorSpace}const Qd={clone:rs,merge:ln};var jd=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,tf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class ki extends as{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=jd,this.fragmentShader=tf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=rs(t.uniforms),this.uniformsGroups=Jd(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const s in this.uniforms){const r=this.uniforms[s].value;r&&r.isTexture?e.uniforms[s]={type:"t",value:r.toJSON(t).uuid}:r&&r.isColor?e.uniforms[s]={type:"c",value:r.getHex()}:r&&r.isVector2?e.uniforms[s]={type:"v2",value:r.toArray()}:r&&r.isVector3?e.uniforms[s]={type:"v3",value:r.toArray()}:r&&r.isVector4?e.uniforms[s]={type:"v4",value:r.toArray()}:r&&r.isMatrix3?e.uniforms[s]={type:"m3",value:r.toArray()}:r&&r.isMatrix4?e.uniforms[s]={type:"m4",value:r.toArray()}:e.uniforms[s]={value:r}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(const n in t.uniforms){const s=t.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=e[s.value]||null;break;case"c":this.uniforms[n].value=new Gt().setHex(s.value);break;case"v2":this.uniforms[n].value=new Lt().fromArray(s.value);break;case"v3":this.uniforms[n].value=new z().fromArray(s.value);break;case"v4":this.uniforms[n].value=new Le().fromArray(s.value);break;case"m3":this.uniforms[n].value=new ae().fromArray(s.value);break;case"m4":this.uniforms[n].value=new ge().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(const n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}}class ef extends ki{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class nf extends as{constructor(t){super(),this.isMeshToonMaterial=!0,this.defines={TOON:""},this.type="MeshToonMaterial",this.color=new Gt(16777215),this.map=null,this.gradientMap=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Gt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=_a,this.normalScale=new Lt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.alphaMap=null,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.gradientMap=t.gradientMap,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.alphaMap=t.alphaMap,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}class sf extends as{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Lu,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class of extends as{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}class Eh extends Oe{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Gt(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}}class Th extends Eh{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Oe.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Gt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){const e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}}const br=new ge,ql=new z,Zl=new z;class rf{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Lt(512,512),this.mapType=xn,this.map=null,this.mapPass=null,this.matrix=new ge,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ns,this._frameExtents=new Lt(1,1),this._viewportCount=1,this._viewports=[new Le(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera;ql.setFromMatrixPosition(t.matrixWorld),e.position.copy(ql),Zl.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Zl),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,s){br.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(br,t.coordinateSystem,t.reversedDepth);const o=this._frameExtents,r=s?s.z/o.x:1,a=s?s.w/o.y:1,l=s?s.x/o.x:0,c=s?s.y/o.y:0;t.coordinateSystem===ks||t.reversedDepth?e.set(.5*r,0,0,.5*r+l,0,.5*a,0,.5*a+c,0,0,1,0,0,0,0,1):e.set(.5*r,0,0,.5*r+l,0,.5*a,0,.5*a+c,0,0,.5,.5,0,0,0,1),e.multiply(br)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}const mo=new z,go=new xi,In=new z;class Ah extends Oe{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ge,this.projectionMatrix=new ge,this.projectionMatrixInverse=new ge,this.coordinateSystem=Ln,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(mo,go,In),In.x===1&&In.y===1&&In.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(mo,go,In.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){super.updateWorldMatrix(t,e,n),this.matrixWorld.decompose(mo,go,In),In.x===1&&In.y===1&&In.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(mo,go,In.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}}const ri=new z,$l=new Lt,Kl=new Lt;class yn extends Ah{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=va*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Ko*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return va*2*Math.atan(Math.tan(Ko*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){ri.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(ri.x,ri.y).multiplyScalar(-t/ri.z),ri.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(ri.x,ri.y).multiplyScalar(-t/ri.z)}getViewSize(t,e){return this.getViewBounds(t,$l,Kl),e.subVectors(Kl,$l)}setViewOffset(t,e,n,s,o,r){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=o,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(Ko*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,o=-.5*s;const r=this.view;if(this.view!==null&&this.view.enabled){const l=r.fullWidth,c=r.fullHeight;o+=r.offsetX*s/l,e-=r.offsetY*n/c,s*=r.width/l,n*=r.height/c}const a=this.filmOffset;a!==0&&(o+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(o,o+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}class Rh extends Ah{constructor(t=-1,e=1,n=1,s=-1,o=.1,r=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=o,this.far=r,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,o,r){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=o,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let o=n-t,r=n+t,a=s+e,l=s-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;o+=c*this.view.offsetX,r=o+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(o,r,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}class af extends rf{constructor(){super(new Rh(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Ch extends Eh{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Oe.DEFAULT_UP),this.updateMatrix(),this.target=new Oe,this.shadow=new af}dispose(){super.dispose(),this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){const e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}}const $i=-90,Ki=1;class ba extends Oe{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new yn($i,Ki,t,e);s.layers=this.layers,this.add(s);const o=new yn($i,Ki,t,e);o.layers=this.layers,this.add(o);const r=new yn($i,Ki,t,e);r.layers=this.layers,this.add(r);const a=new yn($i,Ki,t,e);a.layers=this.layers,this.add(a);const l=new yn($i,Ki,t,e);l.layers=this.layers,this.add(l);const c=new yn($i,Ki,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,s,o,r,a,l]=e;for(const c of e)this.remove(c);if(t===Ln)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),o.up.set(0,0,-1),o.lookAt(0,1,0),r.up.set(0,0,1),r.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===ks)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),o.up.set(0,0,1),o.lookAt(0,1,0),r.up.set(0,0,-1),r.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[o,r,a,l,c,h]=this.children,u=t.getRenderTarget(),p=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),f=t.xr.enabled;t.xr.enabled=!1;const _=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let m=!1;t.isWebGLRenderer===!0?m=t.state.buffers.depth.getReversed():m=t.reversedDepthBuffer,t.setRenderTarget(n,0,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,1,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,2,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,3,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,4,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.mipmapsAutoUpdate=_,t.setRenderTarget(n,5,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(u,p,d),t.xr.enabled=f,n.texture.needsPMREMUpdate=!0}}class lf extends yn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}}function Jl(i,t,e,n){const s=cf(n);switch(e){case jc:return i*t;case eh:return i*t/s.components*s.byteLength;case Da:return i*t/s.components*s.byteLength;case Li:return i*t*2/s.components*s.byteLength;case ka:return i*t*2/s.components*s.byteLength;case th:return i*t*3/s.components*s.byteLength;case Pn:return i*t*4/s.components*s.byteLength;case Na:return i*t*4/s.components*s.byteLength;case wo:case Eo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case To:case Ao:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Vr:case Xr:return Math.max(i,16)*Math.max(t,8)/4;case Hr:case Wr:return Math.max(i,8)*Math.max(t,8)/2;case Yr:case qr:case $r:case Kr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Zr:case Io:case Jr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Qr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case jr:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case ta:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case ea:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case na:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case ia:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case sa:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case oa:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case ra:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case aa:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case la:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case ca:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case ha:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case ua:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case da:case fa:case pa:return Math.ceil(i/4)*Math.ceil(t/4)*16;case ma:case ga:return Math.ceil(i/4)*Math.ceil(t/4)*8;case Do:case xa:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function cf(i){switch(i){case xn:case $c:return{byteLength:1,components:1};case Ds:case Kc:case Gn:return{byteLength:2,components:1};case La:case Ia:return{byteLength:2,components:4};case Bn:case Pa:case Cn:return{byteLength:4,components:1};case Jc:case Qc:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Ca}}));typeof window<"u"&&(window.__THREE__?ne("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Ca);/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Ph(){let i=null,t=!1,e=null,n=null;function s(o,r){n=i.requestAnimationFrame(s),e(o,r)}return{start:function(){t!==!0&&e!==null&&i!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(o){e=o},setContext:function(o){i=o}}}function hf(i){const t=new WeakMap;function e(a,l){const c=a.array,h=a.usage,u=c.byteLength,p=i.createBuffer();i.bindBuffer(l,p),i.bufferData(l,c,h),a.onUploadCallback();let d;if(c instanceof Float32Array)d=i.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)d=i.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?d=i.HALF_FLOAT:d=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=i.SHORT;else if(c instanceof Uint32Array)d=i.UNSIGNED_INT;else if(c instanceof Int32Array)d=i.INT;else if(c instanceof Int8Array)d=i.BYTE;else if(c instanceof Uint8Array)d=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:p,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,l,c){const h=l.array,u=l.updateRanges;if(i.bindBuffer(c,a),u.length===0)i.bufferSubData(c,0,h);else{u.sort((d,f)=>d.start-f.start);let p=0;for(let d=1;d<u.length;d++){const f=u[p],_=u[d];_.start<=f.start+f.count+1?f.count=Math.max(f.count,_.start+_.count-f.start):(++p,u[p]=_)}u.length=p+1;for(let d=0,f=u.length;d<f;d++){const _=u[d];i.bufferSubData(c,_.start*h.BYTES_PER_ELEMENT,h,_.start,_.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function o(a){a.isInterleavedBufferAttribute&&(a=a.data);const l=t.get(a);l&&(i.deleteBuffer(l.buffer),t.delete(a))}function r(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){const h=t.get(a);(!h||h.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}const c=t.get(a);if(c===void 0)t.set(a,e(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:s,remove:o,update:r}}var uf=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,df=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,ff=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,pf=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,mf=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,gf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,xf=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,_f=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,vf=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,Mf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,yf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Sf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bf=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,wf=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Ef=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Tf=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Af=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Rf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Cf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Pf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Lf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,If=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Df=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,kf=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Nf=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,Uf=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Ff=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Of=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,zf=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Bf="gl_FragColor = linearToOutputTexel( gl_FragColor );",Gf=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Hf=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Vf=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Wf=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Xf=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Yf=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,qf=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Zf=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,$f=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Kf=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Jf=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Qf=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,jf=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,tp=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,ep=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,np=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,ip=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,sp=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,op=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,rp=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,ap=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lp=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,cp=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,hp=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,up=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,dp=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,fp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,pp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,mp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,gp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,xp=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,_p=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,vp=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Mp=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,yp=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Sp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,bp=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,wp=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Ep=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Tp=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Ap=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Rp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Cp=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Pp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Lp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Ip=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Dp=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,kp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Np=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Up=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Fp=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Op=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,zp=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,Bp=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Gp=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Hp=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Vp=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Wp=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Xp=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Yp=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,qp=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Zp=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,$p=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Kp=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Jp=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Qp=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,jp=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,t0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,e0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,n0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,i0=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,s0=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,o0=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,r0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,a0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,l0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,c0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const h0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,u0=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,d0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,f0=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,p0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,m0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,g0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,x0=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,_0=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,v0=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,M0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,y0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,S0=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,b0=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,w0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,E0=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,T0=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,A0=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,R0=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,C0=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,P0=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,L0=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,I0=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,D0=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,k0=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,N0=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,U0=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,F0=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,O0=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,z0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,B0=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,G0=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,H0=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,V0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,fe={alphahash_fragment:uf,alphahash_pars_fragment:df,alphamap_fragment:ff,alphamap_pars_fragment:pf,alphatest_fragment:mf,alphatest_pars_fragment:gf,aomap_fragment:xf,aomap_pars_fragment:_f,batching_pars_vertex:vf,batching_vertex:Mf,begin_vertex:yf,beginnormal_vertex:Sf,bsdfs:bf,iridescence_fragment:wf,bumpmap_pars_fragment:Ef,clipping_planes_fragment:Tf,clipping_planes_pars_fragment:Af,clipping_planes_pars_vertex:Rf,clipping_planes_vertex:Cf,color_fragment:Pf,color_pars_fragment:Lf,color_pars_vertex:If,color_vertex:Df,common:kf,defaultnormal_vertex:Nf,displacementmap_pars_vertex:Uf,displacementmap_vertex:Ff,emissivemap_fragment:Of,emissivemap_pars_fragment:zf,colorspace_fragment:Bf,colorspace_pars_fragment:Gf,envmap_fragment:Hf,envmap_common_pars_fragment:Vf,envmap_pars_fragment:Wf,envmap_pars_vertex:Xf,envmap_physical_pars_fragment:np,envmap_vertex:Yf,fog_vertex:qf,fog_pars_vertex:Zf,fog_fragment:$f,fog_pars_fragment:Kf,gradientmap_pars_fragment:Jf,lightmap_pars_fragment:Qf,lights_lambert_fragment:jf,lights_lambert_pars_fragment:tp,lights_pars_begin:ep,lights_toon_fragment:ip,lights_toon_pars_fragment:sp,lights_phong_fragment:op,lights_phong_pars_fragment:rp,lights_physical_fragment:ap,lights_physical_pars_fragment:lp,lights_fragment_begin:cp,lights_fragment_maps:hp,lights_fragment_end:up,lightprobes_pars_fragment:dp,logdepthbuf_fragment:fp,logdepthbuf_pars_fragment:pp,logdepthbuf_pars_vertex:mp,logdepthbuf_vertex:gp,map_fragment:xp,map_pars_fragment:_p,map_particle_fragment:vp,map_particle_pars_fragment:Mp,metalnessmap_fragment:yp,metalnessmap_pars_fragment:Sp,morphinstance_vertex:bp,morphcolor_vertex:wp,morphnormal_vertex:Ep,morphtarget_pars_vertex:Tp,morphtarget_vertex:Ap,normal_fragment_begin:Rp,normal_fragment_maps:Cp,normal_pars_fragment:Pp,normal_pars_vertex:Lp,normal_vertex:Ip,normalmap_pars_fragment:Dp,clearcoat_normal_fragment_begin:kp,clearcoat_normal_fragment_maps:Np,clearcoat_pars_fragment:Up,iridescence_pars_fragment:Fp,opaque_fragment:Op,packing:zp,premultiplied_alpha_fragment:Bp,project_vertex:Gp,dithering_fragment:Hp,dithering_pars_fragment:Vp,roughnessmap_fragment:Wp,roughnessmap_pars_fragment:Xp,shadowmap_pars_fragment:Yp,shadowmap_pars_vertex:qp,shadowmap_vertex:Zp,shadowmask_pars_fragment:$p,skinbase_vertex:Kp,skinning_pars_vertex:Jp,skinning_vertex:Qp,skinnormal_vertex:jp,specularmap_fragment:t0,specularmap_pars_fragment:e0,tonemapping_fragment:n0,tonemapping_pars_fragment:i0,transmission_fragment:s0,transmission_pars_fragment:o0,uv_pars_fragment:r0,uv_pars_vertex:a0,uv_vertex:l0,worldpos_vertex:c0,background_vert:h0,background_frag:u0,backgroundCube_vert:d0,backgroundCube_frag:f0,cube_vert:p0,cube_frag:m0,depth_vert:g0,depth_frag:x0,distance_vert:_0,distance_frag:v0,equirect_vert:M0,equirect_frag:y0,linedashed_vert:S0,linedashed_frag:b0,meshbasic_vert:w0,meshbasic_frag:E0,meshlambert_vert:T0,meshlambert_frag:A0,meshmatcap_vert:R0,meshmatcap_frag:C0,meshnormal_vert:P0,meshnormal_frag:L0,meshphong_vert:I0,meshphong_frag:D0,meshphysical_vert:k0,meshphysical_frag:N0,meshtoon_vert:U0,meshtoon_frag:F0,points_vert:O0,points_frag:z0,shadow_vert:B0,shadow_frag:G0,sprite_vert:H0,sprite_frag:V0},Ot={common:{diffuse:{value:new Gt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ae},alphaMap:{value:null},alphaMapTransform:{value:new ae},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ae}},envmap:{envMap:{value:null},envMapRotation:{value:new ae},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ae}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ae}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ae},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ae},normalScale:{value:new Lt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ae},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ae}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ae}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ae}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Gt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Gt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ae},alphaTest:{value:0},uvTransform:{value:new ae}},sprite:{diffuse:{value:new Gt(16777215)},opacity:{value:1},center:{value:new Lt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ae},alphaMap:{value:null},alphaMapTransform:{value:new ae},alphaTest:{value:0}}},Un={basic:{uniforms:ln([Ot.common,Ot.specularmap,Ot.envmap,Ot.aomap,Ot.lightmap,Ot.fog]),vertexShader:fe.meshbasic_vert,fragmentShader:fe.meshbasic_frag},lambert:{uniforms:ln([Ot.common,Ot.specularmap,Ot.envmap,Ot.aomap,Ot.lightmap,Ot.emissivemap,Ot.bumpmap,Ot.normalmap,Ot.displacementmap,Ot.fog,Ot.lights,{emissive:{value:new Gt(0)},envMapIntensity:{value:1}}]),vertexShader:fe.meshlambert_vert,fragmentShader:fe.meshlambert_frag},phong:{uniforms:ln([Ot.common,Ot.specularmap,Ot.envmap,Ot.aomap,Ot.lightmap,Ot.emissivemap,Ot.bumpmap,Ot.normalmap,Ot.displacementmap,Ot.fog,Ot.lights,{emissive:{value:new Gt(0)},specular:{value:new Gt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:fe.meshphong_vert,fragmentShader:fe.meshphong_frag},standard:{uniforms:ln([Ot.common,Ot.envmap,Ot.aomap,Ot.lightmap,Ot.emissivemap,Ot.bumpmap,Ot.normalmap,Ot.displacementmap,Ot.roughnessmap,Ot.metalnessmap,Ot.fog,Ot.lights,{emissive:{value:new Gt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:fe.meshphysical_vert,fragmentShader:fe.meshphysical_frag},toon:{uniforms:ln([Ot.common,Ot.aomap,Ot.lightmap,Ot.emissivemap,Ot.bumpmap,Ot.normalmap,Ot.displacementmap,Ot.gradientmap,Ot.fog,Ot.lights,{emissive:{value:new Gt(0)}}]),vertexShader:fe.meshtoon_vert,fragmentShader:fe.meshtoon_frag},matcap:{uniforms:ln([Ot.common,Ot.bumpmap,Ot.normalmap,Ot.displacementmap,Ot.fog,{matcap:{value:null}}]),vertexShader:fe.meshmatcap_vert,fragmentShader:fe.meshmatcap_frag},points:{uniforms:ln([Ot.points,Ot.fog]),vertexShader:fe.points_vert,fragmentShader:fe.points_frag},dashed:{uniforms:ln([Ot.common,Ot.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:fe.linedashed_vert,fragmentShader:fe.linedashed_frag},depth:{uniforms:ln([Ot.common,Ot.displacementmap]),vertexShader:fe.depth_vert,fragmentShader:fe.depth_frag},normal:{uniforms:ln([Ot.common,Ot.bumpmap,Ot.normalmap,Ot.displacementmap,{opacity:{value:1}}]),vertexShader:fe.meshnormal_vert,fragmentShader:fe.meshnormal_frag},sprite:{uniforms:ln([Ot.sprite,Ot.fog]),vertexShader:fe.sprite_vert,fragmentShader:fe.sprite_frag},background:{uniforms:{uvTransform:{value:new ae},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:fe.background_vert,fragmentShader:fe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ae}},vertexShader:fe.backgroundCube_vert,fragmentShader:fe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:fe.cube_vert,fragmentShader:fe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:fe.equirect_vert,fragmentShader:fe.equirect_frag},distance:{uniforms:ln([Ot.common,Ot.displacementmap,{referencePosition:{value:new z},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:fe.distance_vert,fragmentShader:fe.distance_frag},shadow:{uniforms:ln([Ot.lights,Ot.fog,{color:{value:new Gt(0)},opacity:{value:1}}]),vertexShader:fe.shadow_vert,fragmentShader:fe.shadow_frag}};Un.physical={uniforms:ln([Un.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ae},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ae},clearcoatNormalScale:{value:new Lt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ae},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new ae},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ae},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ae},sheen:{value:0},sheenColor:{value:new Gt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ae},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ae},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ae},transmissionSamplerSize:{value:new Lt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ae},attenuationDistance:{value:0},attenuationColor:{value:new Gt(0)},specularColor:{value:new Gt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ae},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ae},anisotropyVector:{value:new Lt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ae}}]),vertexShader:fe.meshphysical_vert,fragmentShader:fe.meshphysical_frag};const xo={r:0,b:0,g:0},W0=new ge,Lh=new ae;Lh.set(-1,0,0,0,1,0,0,0,1);function X0(i,t,e,n,s,o){const r=new Gt(0);let a=s===!0?0:1,l,c,h=null,u=0,p=null;function d(v){let S=v.isScene===!0?v.background:null;if(S&&S.isTexture){const M=v.backgroundBlurriness>0;S=t.get(S,M)}return S}function f(v){let S=!1;const M=d(v);M===null?m(r,a):M&&M.isColor&&(m(M,1),S=!0);const b=i.xr.getEnvironmentBlendMode();b==="additive"?e.buffers.color.setClear(0,0,0,1,o):b==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,o),(i.autoClear||S)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function _(v,S){const M=d(S);M&&M.isCubeTexture?(c===void 0&&(c=new Z(new $t(1,1,1),new ki({name:"BackgroundCubeMaterial",uniforms:rs(Un.backgroundCube.uniforms),vertexShader:Un.backgroundCube.vertexShader,fragmentShader:Un.backgroundCube.fragmentShader,side:hn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(b,w,x){this.matrixWorld.copyPosition(x.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=M,c.material.uniforms.backgroundBlurriness.value=S.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(W0.makeRotationFromEuler(S.backgroundRotation)).transpose(),M.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Lh),c.material.toneMapped=ve.getTransfer(M.colorSpace)!==Pe,(h!==M||u!==M.version||p!==i.toneMapping)&&(c.material.needsUpdate=!0,h=M,u=M.version,p=i.toneMapping),c.layers.enableAll(),v.unshift(c,c.geometry,c.material,0,0,null)):M&&M.isTexture&&(l===void 0&&(l=new Z(new dn(2,2),new ki({name:"BackgroundMaterial",uniforms:rs(Un.background.uniforms),vertexShader:Un.background.vertexShader,fragmentShader:Un.background.fragmentShader,side:Pi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=M,l.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,l.material.toneMapped=ve.getTransfer(M.colorSpace)!==Pe,M.matrixAutoUpdate===!0&&M.updateMatrix(),l.material.uniforms.uvTransform.value.copy(M.matrix),(h!==M||u!==M.version||p!==i.toneMapping)&&(l.material.needsUpdate=!0,h=M,u=M.version,p=i.toneMapping),l.layers.enableAll(),v.unshift(l,l.geometry,l.material,0,0,null))}function m(v,S){v.getRGB(xo,wh(i)),e.buffers.color.setClear(xo.r,xo.g,xo.b,S,o)}function g(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return r},setClearColor:function(v,S=1){r.set(v),a=S,m(r,a)},getClearAlpha:function(){return a},setClearAlpha:function(v){a=v,m(r,a)},render:f,addToRenderList:_,dispose:g}}function Y0(i,t){const e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=p(null);let o=s,r=!1;function a(C,I,U,P,D){let k=!1;const N=u(C,P,U,I);o!==N&&(o=N,c(o.object)),k=d(C,P,U,D),k&&f(C,P,U,D),D!==null&&t.update(D,i.ELEMENT_ARRAY_BUFFER),(k||r)&&(r=!1,M(C,I,U,P),D!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(D).buffer))}function l(){return i.createVertexArray()}function c(C){return i.bindVertexArray(C)}function h(C){return i.deleteVertexArray(C)}function u(C,I,U,P){const D=P.wireframe===!0;let k=n[I.id];k===void 0&&(k={},n[I.id]=k);const N=C.isInstancedMesh===!0?C.id:0;let X=k[N];X===void 0&&(X={},k[N]=X);let F=X[U.id];F===void 0&&(F={},X[U.id]=F);let V=F[D];return V===void 0&&(V=p(l()),F[D]=V),V}function p(C){const I=[],U=[],P=[];for(let D=0;D<e;D++)I[D]=0,U[D]=0,P[D]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:I,enabledAttributes:U,attributeDivisors:P,object:C,attributes:{},index:null}}function d(C,I,U,P){const D=o.attributes,k=I.attributes;let N=0;const X=U.getAttributes();for(const F in X)if(X[F].location>=0){const W=D[F];let J=k[F];if(J===void 0&&(F==="instanceMatrix"&&C.instanceMatrix&&(J=C.instanceMatrix),F==="instanceColor"&&C.instanceColor&&(J=C.instanceColor)),W===void 0||W.attribute!==J||J&&W.data!==J.data)return!0;N++}return o.attributesNum!==N||o.index!==P}function f(C,I,U,P){const D={},k=I.attributes;let N=0;const X=U.getAttributes();for(const F in X)if(X[F].location>=0){let W=k[F];W===void 0&&(F==="instanceMatrix"&&C.instanceMatrix&&(W=C.instanceMatrix),F==="instanceColor"&&C.instanceColor&&(W=C.instanceColor));const J={};J.attribute=W,W&&W.data&&(J.data=W.data),D[F]=J,N++}o.attributes=D,o.attributesNum=N,o.index=P}function _(){const C=o.newAttributes;for(let I=0,U=C.length;I<U;I++)C[I]=0}function m(C){g(C,0)}function g(C,I){const U=o.newAttributes,P=o.enabledAttributes,D=o.attributeDivisors;U[C]=1,P[C]===0&&(i.enableVertexAttribArray(C),P[C]=1),D[C]!==I&&(i.vertexAttribDivisor(C,I),D[C]=I)}function v(){const C=o.newAttributes,I=o.enabledAttributes;for(let U=0,P=I.length;U<P;U++)I[U]!==C[U]&&(i.disableVertexAttribArray(U),I[U]=0)}function S(C,I,U,P,D,k,N){N===!0?i.vertexAttribIPointer(C,I,U,D,k):i.vertexAttribPointer(C,I,U,P,D,k)}function M(C,I,U,P){_();const D=P.attributes,k=U.getAttributes(),N=I.defaultAttributeValues;for(const X in k){const F=k[X];if(F.location>=0){let V=D[X];if(V===void 0&&(X==="instanceMatrix"&&C.instanceMatrix&&(V=C.instanceMatrix),X==="instanceColor"&&C.instanceColor&&(V=C.instanceColor)),V!==void 0){const W=V.normalized,J=V.itemSize,mt=t.get(V);if(mt===void 0)continue;const q=mt.buffer,ut=mt.type,st=mt.bytesPerElement,_t=ut===i.INT||ut===i.UNSIGNED_INT||V.gpuType===Pa;if(V.isInterleavedBufferAttribute){const $=V.data,et=$.isInterleavedBuffer===!0?$.stride:$.itemSize,ht=V.offset;if($.isInstancedInterleavedBuffer||$.isInstancedBufferAttribute){for(let lt=0;lt<F.locationSize;lt++)g(F.location+lt,$.meshPerAttribute);C.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=$.meshPerAttribute*$.count)}else for(let lt=0;lt<F.locationSize;lt++)m(F.location+lt);i.bindBuffer(i.ARRAY_BUFFER,q);for(let lt=0;lt<F.locationSize;lt++)S(F.location+lt,J/F.locationSize,ut,W,et*st,(ht+J/F.locationSize*lt)*st,_t)}else{if(V.isInstancedBufferAttribute){for(let $=0;$<F.locationSize;$++)g(F.location+$,V.meshPerAttribute);C.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=V.meshPerAttribute*V.count)}else for(let $=0;$<F.locationSize;$++)m(F.location+$);i.bindBuffer(i.ARRAY_BUFFER,q);for(let $=0;$<F.locationSize;$++)S(F.location+$,J/F.locationSize,ut,W,J*st,J/F.locationSize*$*st,_t)}}else if(N!==void 0){const W=N[X];if(W!==void 0)switch(W.length){case 2:i.vertexAttrib2fv(F.location,W);break;case 3:i.vertexAttrib3fv(F.location,W);break;case 4:i.vertexAttrib4fv(F.location,W);break;default:i.vertexAttrib1fv(F.location,W)}}}}v()}function b(){T();for(const C in n){const I=n[C];for(const U in I){const P=I[U];for(const D in P){const k=P[D];for(const N in k)h(k[N].object),delete k[N];delete P[D]}}delete n[C]}}function w(C){if(n[C.id]===void 0)return;const I=n[C.id];for(const U in I){const P=I[U];for(const D in P){const k=P[D];for(const N in k)h(k[N].object),delete k[N];delete P[D]}}delete n[C.id]}function x(C){for(const I in n){const U=n[I];for(const P in U){const D=U[P];if(D[C.id]===void 0)continue;const k=D[C.id];for(const N in k)h(k[N].object),delete k[N];delete D[C.id]}}}function y(C){for(const I in n){const U=n[I],P=C.isInstancedMesh===!0?C.id:0,D=U[P];if(D!==void 0){for(const k in D){const N=D[k];for(const X in N)h(N[X].object),delete N[X];delete D[k]}delete U[P],Object.keys(U).length===0&&delete n[I]}}}function T(){A(),r=!0,o!==s&&(o=s,c(o.object))}function A(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:T,resetDefaultState:A,dispose:b,releaseStatesOfGeometry:w,releaseStatesOfObject:y,releaseStatesOfProgram:x,initAttributes:_,enableAttribute:m,disableUnusedAttributes:v}}function q0(i,t,e){let n;function s(l){n=l}function o(l,c){i.drawArrays(n,l,c),e.update(c,n,1)}function r(l,c,h){h!==0&&(i.drawArraysInstanced(n,l,c,h),e.update(c,n,h))}function a(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let p=0;for(let d=0;d<h;d++)p+=c[d];e.update(p,n,1)}this.setMode=s,this.render=o,this.renderInstances=r,this.renderMultiDraw=a}function Z0(i,t,e,n){let s;function o(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){const x=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function r(x){return!(x!==Pn&&n.convert(x)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(x){const y=x===Gn&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(x!==xn&&x!==Cn&&!y&&n.convert(x)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(x){if(x==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";x="mediump"}return x==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const h=l(c);h!==c&&(ne("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),p=e.logarithmicDepthBuffer===!0&&u===!1;e.reversedDepthBuffer===!0&&u===!1&&ne("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&u===!0&&ne("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),f=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),g=i.getParameter(i.MAX_VERTEX_ATTRIBS),v=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),S=i.getParameter(i.MAX_VARYING_VECTORS),M=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),b=i.getParameter(i.MAX_SAMPLES),w=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:o,getMaxPrecision:l,textureFormatReadable:r,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:p,reversedDepthBuffer:u,maxTextures:d,maxVertexTextures:f,maxTextureSize:_,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:v,maxVaryings:S,maxFragmentUniforms:M,maxSamples:b,samples:w}}function $0(i){const t=this;let e=null,n=0,s=!1,o=!1;const r=new ci,a=new ae,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,p){const d=u.length!==0||p||n!==0||s;return s=p,n=u.length,d},this.beginShadows=function(){o=!0,h(null)},this.endShadows=function(){o=!1},this.setGlobalState=function(u,p){e=h(u,p,0)},this.setState=function(u,p,d){const f=u.clippingPlanes,_=u.clipIntersection,m=u.clipShadows,g=i.get(u);if(!s||f===null||f.length===0||o&&!m)o?h(null):c();else{const v=o?0:n,S=v*4;let M=g.clippingState||null;l.value=M,M=h(f,p,S,d);for(let b=0;b!==S;++b)M[b]=e[b];g.clippingState=M,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=v}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,p,d,f){const _=u!==null?u.length:0;let m=null;if(_!==0){if(m=l.value,f!==!0||m===null){const g=d+_*4,v=p.matrixWorldInverse;a.getNormalMatrix(v),(m===null||m.length<g)&&(m=new Float32Array(g));for(let S=0,M=d;S!==_;++S,M+=4)r.copy(u[S]).applyMatrix4(v,a),r.normal.toArray(m,M),m[M+3]=r.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,m}}class Ka extends On{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new dh(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new $t(5,5,5),o=new ki({name:"CubemapFromEquirect",uniforms:rs(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:hn,blending:ts});o.uniforms.tEquirect.value=e;const r=new Z(s,o),a=e.minFilter;return e.minFilter===ui&&(e.minFilter=cn),new ba(1,10,this).update(t,r),e.minFilter=a,r.geometry.dispose(),r.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){const o=t.getRenderTarget();for(let r=0;r<6;r++)t.setRenderTarget(this,r),t.clear(e,n,s);t.setRenderTarget(o)}}const Ql=256,K0=3,J0=20,Ih=256,Dh=16,Q0=3,j0=new z,tm=new Gt;class Oo{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new ba(1,10,null),this._boxMesh=new Z(new $t(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,s=100,o={}){const{size:r=256,position:a=j0}=o,l=this._renderer;this._setSize(r);const c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);const u=l.autoClear,p=l.autoClearColor,d=l.autoClearDepth,f=l.autoClearStencil,_=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,_===null&&(t.background=l.getClearColor(tm));const m=new ba(n,s,h);return m.position.copy(a),m.update(l,t),l.autoClear=u,l.autoClearColor=p,l.autoClearDepth=d,l.autoClearStencil=f,t.background=_,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=ec(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=tc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(Ql,Xu(t))}_fromTexture(t,e){t.mapping===ns||t.mapping===Ls?this._setSize(t.image.length===0?Ql:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);const n=e||this._allocateTarget();return this._textureToCubemap(t),this._applyPMREM(n),n}_allocateTarget(){const t=this._cubeSize,e=jl(t,!1,!1),n=Math.log2(t)-K0;for(let s=0;s<=n;s++)e.texture.mipmaps.push({width:t>>s,height:t>>s});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){const e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=jl(e,!0,t)),this._sourceTarget}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(t,e,n){const s=this._boxMesh,o=this._cubeCamera;s.material=n,o.renderTarget=t,o.activeMipmapLevel=e;const r=t.width>>e;t.viewport.set(0,0,r,r),o.update(this._renderer,s),t.viewport.set(0,0,t.width,t.height)}_textureToCubemap(t){let e;t.mapping===ns||t.mapping===Ls?(this._cubemapMaterial===null&&(this._cubemapMaterial=ec()),e=this._cubemapMaterial,e.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=tc()),e=this._equirectMaterial),e.uniforms.envMap.value=t,this._renderCube(this._getSourceTarget(),0,e)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=em(),this._integrationMaterial=nm());const e=this._cubeSize,n=t.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;const o=this._integrationMaterial.uniforms;o.envMap.value=this._sourceTarget.texture,o.sourceLod.value=Math.log2(e/Dh);for(let r=0;r<=n;r++){const a=Oo.lodToRoughness(r,n);if(r>n-Q0)o.roughness.value=a,this._renderCube(t,r,this._integrationMaterial);else{const l=a>0?Math.log2(e)+.5*Math.log2(6/(Ih*Math.pow(a,4)))+.5:0;s.roughness.value=a,s.lodBias.value=l,this._renderCube(t,r,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=im());const n=this._blurMaterial,s=n.uniforms,o=this._sourceTarget;s.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,s.envMap.value=o.texture,this._renderCube(t,0,n),s.envMap.value=t.texture,this._renderCube(o,0,n)}}function jl(i,t,e){return new Ka(i,{minFilter:ui,generateMipmaps:t,type:Gn,colorSpace:ko,depthBuffer:e})}function Hs(i,t,e){return new ki({name:i,uniforms:t,vertexShader:fe.cube_vert,fragmentShader:e,side:hn,blending:ts,depthTest:!1,depthWrite:!1})}function em(){return Hs("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Ih}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function nm(){return Hs("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Dh}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function im(){return Hs("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${J0}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function tc(){return Hs("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function ec(){return Hs("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function sm(i){let t=new WeakMap,e=new WeakMap,n=null;function s(p,d=!1){return p==null?null:d?r(p):o(p)}function o(p){if(p&&p.isTexture){const d=p.mapping;if(d===Yo||d===qo)if(t.has(p)){const f=t.get(p).texture;return a(f,p.mapping)}else{const f=p.image;if(f&&f.height>0){const _=new Ka(f.height);return _.fromEquirectangularTexture(i,p),t.set(p,_),p.addEventListener("dispose",c),a(_.texture,p.mapping)}else return null}}return p}function r(p){if(p&&p.isTexture&&p.isPMREMTexture!==!0){const d=p.mapping,f=d===Yo||d===qo,_=d===ns||d===Ls;if(f||_){let m=e.get(p);const g=m!==void 0?m.texture.pmremVersion:0;if(p.isRenderTargetTexture&&p.pmremVersion!==g)return n===null&&(n=new Oo(i)),m=f?n.fromEquirectangular(p,m):n.fromCubemap(p,m),m.texture.pmremVersion=p.pmremVersion,e.set(p,m),m.texture;if(m!==void 0)return m.texture;{const v=p.image;return f&&v&&v.height>0||_&&v&&l(v)?(n===null&&(n=new Oo(i)),m=f?n.fromEquirectangular(p):n.fromCubemap(p),m.texture.pmremVersion=p.pmremVersion,e.set(p,m),p.addEventListener("dispose",h),m.texture):null}}}return p}function a(p,d){return d===Yo?p.mapping=ns:d===qo&&(p.mapping=Ls),p}function l(p){let d=0;const f=6;for(let _=0;_<f;_++)p[_]!==void 0&&d++;return d===f}function c(p){const d=p.target;d.removeEventListener("dispose",c);const f=t.get(d);f!==void 0&&(t.delete(d),f.dispose())}function h(p){const d=p.target;d.removeEventListener("dispose",h);const f=e.get(d);f!==void 0&&(e.delete(d),f.dispose())}function u(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:u}}function om(i){const t={};function e(n){if(t[n]!==void 0)return t[n];const s=i.getExtension(n);return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const s=e(n);return s===null&&Ro("WebGLRenderer: "+n+" extension not supported."),s}}}function rm(i,t,e,n){const s={},o=new WeakMap,r=new FinalizationRegistry(f=>delete s[f]);function a(f){l(f.target)}function l(f){f.index!==null&&t.remove(f.index);for(const m in f.attributes)t.remove(f.attributes[m]);f.removeEventListener("dispose",a),delete s[f.id],r.unregister(f);const _=o.get(f);_&&(t.remove(_),o.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,e.memory.geometries--}function c(f,_){return s[_.id]!==void 0||(_.addEventListener("dispose",a),s[_.id]=new WeakRef(_),r.register(_,_.id,_),e.memory.geometries++),_}function h(f){const _=f.attributes;for(const m in _)t.update(_[m],i.ARRAY_BUFFER)}function u(f){const _=f.index,m=f.attributes.position;let g=0;if(m===void 0)return;const v=_!==null?_.array.length:m.array.length/3-1,S=m.count>=65535?hh:ch,M=new S(Math.ceil(v/3)*6,1),b=M.array;if(_!==null){const x=_.array;g=_.version;for(let y=0,T=0;y<v;y+=3){const A=x[y+0],C=x[y+1],I=x[y+2];b[T++]=A,b[T++]=C,b[T++]=C,b[T++]=I,b[T++]=I,b[T++]=A}}else{g=m.version;for(let x=0,y=0;x<v;x+=3){const T=x+0,A=x+1,C=x+2;b[y++]=T,b[y++]=A,b[y++]=A,b[y++]=C,b[y++]=C,b[y++]=T}}M.version=g;const w=o.get(f);w&&t.remove(w),o.set(f,M)}function p(f){const _=o.get(f);if(_){const m=f.index;m!==null&&_.version<m.version&&u(f)}else u(f);return o.get(f)}function d(){for(const f in s){const _=s[f].deref();_!==void 0&&l(_)}}return{get:c,update:h,getWireframeAttribute:p,dispose:d}}function am(i,t,e){let n;function s(u){n=u}let o,r;function a(u){o=u.type,r=u.bytesPerElement}function l(u,p){i.drawElements(n,p,o,u*r),e.update(p,n,1)}function c(u,p,d){d!==0&&(i.drawElementsInstanced(n,p,o,u*r,d),e.update(p,n,d))}function h(u,p,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,p,0,o,u,0,d);let _=0;for(let m=0;m<d;m++)_+=p[m];e.update(_,n,1)}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function lm(i){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(o,r,a){switch(e.calls++,r){case i.TRIANGLES:e.triangles+=a*(o/3);break;case i.LINES:e.lines+=a*(o/2);break;case i.LINE_STRIP:e.lines+=a*(o-1);break;case i.LINE_LOOP:e.lines+=a*o;break;case i.POINTS:e.points+=a*o;break;default:we("WebGLInfo: Unknown draw mode:",r);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function cm(i,t,e){const n=new WeakMap,s=new Le;function o(r,a,l){const c=r.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0;let p=n.get(a);if(p===void 0||p.count!==u){let A=function(){y.dispose(),n.delete(a),a.removeEventListener("dispose",A)};var d=A;p!==void 0&&p.texture.dispose();const f=a.morphAttributes.position!==void 0,_=a.morphAttributes.normal!==void 0,m=a.morphAttributes.color!==void 0,g=a.morphAttributes.position||[],v=a.morphAttributes.normal||[],S=a.morphAttributes.color||[];let M=0;f===!0&&(M=1),_===!0&&(M=2),m===!0&&(M=3);let b=a.attributes.position.count*M,w=1;b>t.maxTextureSize&&(w=Math.ceil(b/t.maxTextureSize),b=t.maxTextureSize);const x=new Float32Array(b*w*4*u),y=new rh(x,b,w,u);y.type=Cn,y.needsUpdate=!0;const T=M*4;for(let C=0;C<u;C++){const I=g[C],U=v[C],P=S[C],D=b*w*4*C;for(let k=0;k<I.count;k++){const N=k*T;f===!0&&(s.fromBufferAttribute(I,k),x[D+N+0]=s.x,x[D+N+1]=s.y,x[D+N+2]=s.z,x[D+N+3]=0),_===!0&&(s.fromBufferAttribute(U,k),x[D+N+4]=s.x,x[D+N+5]=s.y,x[D+N+6]=s.z,x[D+N+7]=0),m===!0&&(s.fromBufferAttribute(P,k),x[D+N+8]=s.x,x[D+N+9]=s.y,x[D+N+10]=s.z,x[D+N+11]=P.itemSize===4?s.w:1)}}p={count:u,texture:y,size:new Lt(b,w)},n.set(a,p),a.addEventListener("dispose",A)}if(r.isInstancedMesh===!0&&r.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",r.morphTexture,e);else{let f=0;for(let m=0;m<c.length;m++)f+=c[m];const _=a.morphTargetsRelative?1:1-f;l.getUniforms().setValue(i,"morphTargetBaseInfluence",_),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",p.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",p.size)}return{update:o}}function hm(i,t,e,n,s){let o=new WeakMap;function r(c){const h=s.render.frame,u=c.geometry,p=t.get(c,u);if(o.get(p)!==h&&(t.update(p),o.set(p,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),o.get(c)!==h&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),o.set(c,h))),c.isSkinnedMesh){const d=c.skeleton;o.get(d)!==h&&(d.update(),o.set(d,h))}return p}function a(){o=new WeakMap}function l(c){const h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:r,dispose:a}}const um={[Gc]:"LINEAR_TONE_MAPPING",[Hc]:"REINHARD_TONE_MAPPING",[Vc]:"CINEON_TONE_MAPPING",[Wc]:"ACES_FILMIC_TONE_MAPPING",[Yc]:"AGX_TONE_MAPPING",[qc]:"NEUTRAL_TONE_MAPPING",[Xc]:"CUSTOM_TONE_MAPPING"};function dm(i,t,e,n,s,o){const r=new On(t,e,{type:i,depthBuffer:s,stencilBuffer:o,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let a=null,l=null,c=null;const h=new pe;h.setAttribute("position",new jt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new jt([0,2,0,0,2,0],2));const u=new ef({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),p=new Z(h,u),d=new Rh(-1,1,1,-1,0,1);let f=null,_=null,m=!1,g,v=null,S=[],M=!1;this.setSize=function(b,w){r.setSize(b,w),a!==null&&a.setSize(b,w),l!==null&&l.setSize(b,w);for(let x=0;x<S.length;x++){const y=S[x];y.setSize&&y.setSize(b,w)}},this.setEffects=function(b){S=b,M=S.length>0&&S[0].isRenderPass===!0;const w=r.width,x=r.height;S.length>0&&a===null&&(a=new On(w,x,{type:Gn,depthBuffer:!1,stencilBuffer:!1}),l=new On(w,x,{type:Gn,depthBuffer:!1,stencilBuffer:!1}));const y=s===!0&&S.some(T=>T.needsDepthTexture===!0);y!==(r.depthTexture!==null)&&(y===!0&&c===null&&(c=new ss(w,x),o===!0&&(c.format=di,c.type=is)),r.dispose(),r.depthTexture=y?c:null,r.resolveDepthBuffer=y,r.storeMultisampledDepthBuffer=y);for(let T=0;T<S.length;T++){const A=S[T];A.setSize&&A.setSize(w,x),y&&A.needsDepthTexture===!0&&A.setDepthTexture&&A.setDepthTexture(c)}},this.begin=function(b,w){if(m||b.toneMapping===Kn&&S.length===0)return!1;if(v=w,w!==null){const x=w.width,y=w.height;(r.width!==x||r.height!==y)&&this.setSize(x,y)}return M===!1&&b.setRenderTarget(r),g=b.toneMapping,b.toneMapping=Kn,!0},this.hasRenderPass=function(){return M},this.end=function(b,w){b.toneMapping=g,m=!0;let x=r,y=a;for(let T=0;T<S.length;T++){const A=S[T];A.enabled!==!1&&(A.render(b,y,x,w),A.needsSwap!==!1&&(x=y,y=y===a?l:a))}if(f!==b.outputColorSpace||_!==b.toneMapping){f=b.outputColorSpace,_=b.toneMapping,u.defines={},ve.getTransfer(f)===Pe&&(u.defines.SRGB_TRANSFER="");const T=um[_];T&&(u.defines[T]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=x.texture,b.setRenderTarget(v),b.render(p,d),v=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){r.dispose(),a!==null&&a.dispose(),l!==null&&l.dispose(),h.dispose(),u.dispose()}}const kh=new on,Nh=new ss(1,1),Uh=new fh(1),Fh=new rh,Oh=new ju,zh=new dh,nc=[],ic=[],sc=new Float32Array(16),oc=new Float32Array(9),rc=new Float32Array(4);function ls(i,t,e){const n=i[0];if(n<=0||n>0)return i;const s=t*e;let o=nc[s];if(o===void 0&&(o=new Float32Array(s),nc[s]=o),t!==0){n.toArray(o,0);for(let r=1,a=0;r!==t;++r)a+=e,i[r].toArray(o,a)}return o}function Ye(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function qe(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function Ho(i,t){let e=ic[t];e===void 0&&(e=new Int32Array(t),ic[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function fm(i,t){const e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function pm(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ye(e,t))return;i.uniform2fv(this.addr,t),qe(e,t)}}function mm(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ye(e,t))return;i.uniform3fv(this.addr,t),qe(e,t)}}function gm(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ye(e,t))return;i.uniform4fv(this.addr,t),qe(e,t)}}function xm(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Ye(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),qe(e,t)}else{if(Ye(e,n))return;rc.set(n),i.uniformMatrix2fv(this.addr,!1,rc),qe(e,n)}}function _m(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Ye(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),qe(e,t)}else{if(Ye(e,n))return;oc.set(n),i.uniformMatrix3fv(this.addr,!1,oc),qe(e,n)}}function vm(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Ye(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),qe(e,t)}else{if(Ye(e,n))return;sc.set(n),i.uniformMatrix4fv(this.addr,!1,sc),qe(e,n)}}function Mm(i,t){const e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function ym(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ye(e,t))return;i.uniform2iv(this.addr,t),qe(e,t)}}function Sm(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ye(e,t))return;i.uniform3iv(this.addr,t),qe(e,t)}}function bm(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ye(e,t))return;i.uniform4iv(this.addr,t),qe(e,t)}}function wm(i,t){const e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function Em(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ye(e,t))return;i.uniform2uiv(this.addr,t),qe(e,t)}}function Tm(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ye(e,t))return;i.uniform3uiv(this.addr,t),qe(e,t)}}function Am(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ye(e,t))return;i.uniform4uiv(this.addr,t),qe(e,t)}}function Vo(i){return i.version===0&&(i.compareFunction=sh,i.needsUpdate=!0),i}function Rm(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let o;this.type===i.SAMPLER_2D_SHADOW?o=Vo(Nh):o=kh,e.setTexture2D(t||o,s)}function Cm(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||Oh,s)}function Pm(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let o;this.type===i.SAMPLER_CUBE_SHADOW?o=Vo(Uh):o=zh,e.setTextureCube(t||o,s)}function Lm(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Fh,s)}function Im(i){switch(i){case 5126:return fm;case 35664:return pm;case 35665:return mm;case 35666:return gm;case 35674:return xm;case 35675:return _m;case 35676:return vm;case 5124:case 35670:return Mm;case 35667:case 35671:return ym;case 35668:case 35672:return Sm;case 35669:case 35673:return bm;case 5125:return wm;case 36294:return Em;case 36295:return Tm;case 36296:return Am;case 35678:case 36198:case 36298:case 36306:case 35682:return Rm;case 35679:case 36299:case 36307:return Cm;case 35680:case 36300:case 36308:case 36293:return Pm;case 36289:case 36303:case 36311:case 36292:return Lm}}function Dm(i,t){i.uniform1fv(this.addr,t)}function km(i,t){const e=ls(t,this.size,2);i.uniform2fv(this.addr,e)}function Nm(i,t){const e=ls(t,this.size,3);i.uniform3fv(this.addr,e)}function Um(i,t){const e=ls(t,this.size,4);i.uniform4fv(this.addr,e)}function Fm(i,t){const e=ls(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function Om(i,t){const e=ls(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function zm(i,t){const e=ls(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function Bm(i,t){i.uniform1iv(this.addr,t)}function Gm(i,t){i.uniform2iv(this.addr,t)}function Hm(i,t){i.uniform3iv(this.addr,t)}function Vm(i,t){i.uniform4iv(this.addr,t)}function Wm(i,t){i.uniform1uiv(this.addr,t)}function Xm(i,t){i.uniform2uiv(this.addr,t)}function Ym(i,t){i.uniform3uiv(this.addr,t)}function qm(i,t){i.uniform4uiv(this.addr,t)}function Zm(i,t,e){const n=this.cache,s=t.length,o=Ho(e,s);Ye(n,o)||(i.uniform1iv(this.addr,o),qe(n,o));let r;this.type===i.SAMPLER_2D_SHADOW?r=Vo(Nh):r=kh;for(let a=0;a!==s;++a)e.setTexture2D(t[a]||r,o[a])}function $m(i,t,e){const n=this.cache,s=t.length,o=Ho(e,s);Ye(n,o)||(i.uniform1iv(this.addr,o),qe(n,o));for(let r=0;r!==s;++r)e.setTexture3D(t[r]||Oh,o[r])}function Km(i,t,e){const n=this.cache,s=t.length,o=Ho(e,s);Ye(n,o)||(i.uniform1iv(this.addr,o),qe(n,o));let r;this.type===i.SAMPLER_CUBE_SHADOW?r=Vo(Uh):r=zh;for(let a=0;a!==s;++a)e.setTextureCube(t[a]||r,o[a])}function Jm(i,t,e){const n=this.cache,s=t.length,o=Ho(e,s);Ye(n,o)||(i.uniform1iv(this.addr,o),qe(n,o));for(let r=0;r!==s;++r)e.setTexture2DArray(t[r]||Fh,o[r])}function Qm(i){switch(i){case 5126:return Dm;case 35664:return km;case 35665:return Nm;case 35666:return Um;case 35674:return Fm;case 35675:return Om;case 35676:return zm;case 5124:case 35670:return Bm;case 35667:case 35671:return Gm;case 35668:case 35672:return Hm;case 35669:case 35673:return Vm;case 5125:return Wm;case 36294:return Xm;case 36295:return Ym;case 36296:return qm;case 35678:case 36198:case 36298:case 36306:case 35682:return Zm;case 35679:case 36299:case 36307:return $m;case 35680:case 36300:case 36308:case 36293:return Km;case 36289:case 36303:case 36311:case 36292:return Jm}}class jm{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Im(e.type)}}class tg{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Qm(e.type)}}class eg{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const s=this.seq;for(let o=0,r=s.length;o!==r;++o){const a=s[o];a.setValue(t,e[a.id],n)}}}const wr=/(\w+)(\])?(\[|\.)?/g;function ac(i,t){i.seq.push(t),i.map[t.id]=t}function ng(i,t,e){const n=i.name,s=n.length;for(wr.lastIndex=0;;){const o=wr.exec(n),r=wr.lastIndex;let a=o[1];const l=o[2]==="]",c=o[3];if(l&&(a=a|0),c===void 0||c==="["&&r+2===s){ac(e,c===void 0?new jm(a,i,t):new tg(a,i,t));break}else{let u=e.map[a];u===void 0&&(u=new eg(a),ac(e,u)),e=u}}}class Co{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){const a=t.getActiveUniform(e,r),l=t.getUniformLocation(e,a.name);ng(a,l,this)}const s=[],o=[];for(const r of this.seq)r.type===t.SAMPLER_2D_SHADOW||r.type===t.SAMPLER_CUBE_SHADOW||r.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(r):o.push(r);s.length>0&&(this.seq=s.concat(o))}setValue(t,e,n,s){const o=this.map[e];o!==void 0&&o.setValue(t,n,s)}setOptional(t,e,n){const s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let o=0,r=e.length;o!==r;++o){const a=e[o],l=n[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,s)}}static seqWithValue(t,e){const n=[];for(let s=0,o=t.length;s!==o;++s){const r=t[s];r.id in e&&n.push(r)}return n}}function lc(i,t,e){const n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}const ig=37297;let sg=0;function og(i,t){const e=i.split(`
`),n=[],s=Math.max(t-6,0),o=Math.min(t+6,e.length);for(let r=s;r<o;r++){const a=r+1;n.push(`${a===t?">":" "} ${a}: ${e[r]}`)}return n.join(`
`)}const cc=new ae;function rg(i){ve._getMatrix(cc,ve.workingColorSpace,i);const t=`mat3( ${cc.elements.map(e=>e.toFixed(4))} )`;switch(ve.getTransfer(i)){case No:return[t,"LinearTransferOETF"];case Pe:return[t,"sRGBTransferOETF"];default:return ne("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function hc(i,t,e){const n=i.getShaderParameter(t,i.COMPILE_STATUS),o=(i.getShaderInfoLog(t)||"").trim();if(n&&o==="")return"";const r=/ERROR: 0:(\d+)/.exec(o);if(r){const a=parseInt(r[1]);return e.toUpperCase()+`

`+o+`

`+og(i.getShaderSource(t),a)}else return o}function ag(i,t){const e=rg(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const lg={[Gc]:"Linear",[Hc]:"Reinhard",[Vc]:"Cineon",[Wc]:"ACESFilmic",[Yc]:"AgX",[qc]:"Neutral",[Xc]:"Custom"};function cg(i,t){const e=lg[t];return e===void 0?(ne("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const _o=new z;function hg(){ve.getLuminanceCoefficients(_o);const i=_o.x.toFixed(4),t=_o.y.toFixed(4),e=_o.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function ug(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(bs).join(`
`)}function dg(i){const t=[];for(const e in i){const n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function fg(i,t){const e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const o=i.getActiveAttrib(t,s),r=o.name;let a=1;o.type===i.FLOAT_MAT2&&(a=2),o.type===i.FLOAT_MAT3&&(a=3),o.type===i.FLOAT_MAT4&&(a=4),e[r]={type:o.type,location:i.getAttribLocation(t,r),locationSize:a}}return e}function bs(i){return i!==""}function uc(i,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function dc(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const pg=/^[ \t]*#include +<([\w\d./]+)>/gm;function wa(i){return i.replace(pg,mg)}function mg(i,t){const e=fe[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return wa(e)}const gg=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function fc(i){return i.replace(gg,xg)}function xg(i,t,e,n){let s="";for(let o=parseInt(t);o<parseInt(e);o++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+o+" ]").replace(/UNROLLED_LOOP_INDEX/g,o);return s}function pc(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}const _g={[Ts]:"SHADOWMAP_TYPE_PCF",[ys]:"SHADOWMAP_TYPE_VSM"};function vg(i){return _g[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const Mg={[Ls]:"ENVMAP_MODE_REFRACTION"};function yg(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":Mg[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}const Sg={[Bc]:"ENVMAP_BLENDING_MULTIPLY",[Au]:"ENVMAP_BLENDING_MIX",[Ru]:"ENVMAP_BLENDING_ADD"};function bg(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":Sg[i.combine]||"ENVMAP_BLENDING_NONE"}function wg(i,t,e,n){const s=i.getContext(),o=e.defines;let r=e.vertexShader,a=e.fragmentShader;const l=vg(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=yg(e),u=bg(e),p=ug(e),d=dg(o),f=s.createProgram();let _,m,g=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(_=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(bs).join(`
`),_.length>0&&(_+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(bs).join(`
`),m.length>0&&(m+=`
`)):(_=[pc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(bs).join(`
`),m=[pc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Kn?"#define TONE_MAPPING":"",e.toneMapping!==Kn?fe.tonemapping_pars_fragment:"",e.toneMapping!==Kn?cg("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",fe.colorspace_pars_fragment,ag("linearToOutputTexel",e.outputColorSpace),hg(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(bs).join(`
`)),r=wa(r),r=uc(r,e),r=dc(r,e),a=wa(a),a=uc(a,e),a=dc(a,e),r=fc(r),a=fc(a),e.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,_=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+_,m=["#define varying in",e.glslVersion===pl?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===pl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);const v=g+_+r,S=g+m+a,M=lc(s,s.VERTEX_SHADER,v),b=lc(s,s.FRAGMENT_SHADER,S);s.attachShader(f,M),s.attachShader(f,b),e.index0AttributeName!==void 0?s.bindAttribLocation(f,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(f,0,"position"),s.linkProgram(f);function w(A){if(i.debug.checkShaderErrors){const C=s.getProgramInfoLog(f)||"",I=s.getShaderInfoLog(M)||"",U=s.getShaderInfoLog(b)||"",P=C.trim(),D=I.trim(),k=U.trim();let N=!0,X=!0;if(s.getProgramParameter(f,s.LINK_STATUS)===!1)if(N=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,f,M,b);else{const F=hc(s,M,"vertex"),V=hc(s,b,"fragment");we("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(f,s.VALIDATE_STATUS)+`

Material Name: `+A.name+`
Material Type: `+A.type+`

Program Info Log: `+P+`
`+F+`
`+V)}else P!==""?ne("WebGLProgram: Program Info Log:",P):(D===""||k==="")&&(X=!1);X&&(A.diagnostics={runnable:N,programLog:P,vertexShader:{log:D,prefix:_},fragmentShader:{log:k,prefix:m}})}s.deleteShader(M),s.deleteShader(b),x=new Co(s,f),y=fg(s,f)}let x;this.getUniforms=function(){return x===void 0&&w(this),x};let y;this.getAttributes=function(){return y===void 0&&w(this),y};let T=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=s.getProgramParameter(f,ig)),T},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(f),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=sg++,this.cacheKey=t,this.usedTimes=1,this.program=f,this.vertexShader=M,this.fragmentShader=b,this}let Eg=0;class Tg{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){const s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new Ag(t),e.set(t,n)),n}}class Ag{constructor(t){this.id=Eg++,this.code=t,this.usedTimes=0}}function Rg(i){return i===Li||i===Io||i===Do}function Cg(i,t,e,n,s,o){const r=new ah,a=new Tg,l=new Set,c=[],h=new Map,u=n.logarithmicDepthBuffer,p={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(x){return l.add(x),x===0?"uv":`uv${x}`}function f(x,y,T,A,C,I){const U=A.fog,P=C.geometry,D=x.isMeshStandardMaterial||x.isMeshLambertMaterial||x.isMeshPhongMaterial?A.environment:null,k=x.isMeshStandardMaterial||x.isMeshLambertMaterial&&!x.envMap||x.isMeshPhongMaterial&&!x.envMap,N=t.get(x.envMap||D,k),X=p[x.type];let F=n.precision;x.precision!==null&&(F=n.getMaxPrecision(x.precision),F!==x.precision&&ne("WebGLProgram.getParameters:",x.precision,"not supported, using",F,"instead."));const V=P.morphAttributes.position||P.morphAttributes.normal||P.morphAttributes.color,W=V!==void 0?V.length:0;let J=0;P.morphAttributes.position!==void 0&&(J=1),P.morphAttributes.normal!==void 0&&(J=2),P.morphAttributes.color!==void 0&&(J=3);let mt,q,ut,st;if(X){const Ft=Un[X];mt=Ft.vertexShader,q=Ft.fragmentShader}else{mt=x.vertexShader,q=x.fragmentShader;const Ft=a.getVertexShaderStage(x),Ce=a.getFragmentShaderStage(x);a.update(x,Ft,Ce),ut=Ft.id,st=Ce.id}const _t=i.getRenderTarget(),$=i.state.buffers.depth.getReversed(),et=C.isInstancedMesh===!0,ht=C.isBatchedMesh===!0,lt=!!x.map,gt=!!x.matcap,dt=!!N,G=dt&&N.isPMREMTexture===!0,tt=!!x.aoMap,K=!!x.lightMap,it=!!x.bumpMap&&x.wireframe===!1,ot=!!x.normalMap,At=!!x.displacementMap,yt=!!x.emissiveMap,Wt=!!x.metalnessMap,ee=!!x.roughnessMap,oe=x.anisotropy>0,B=x.clearcoat>0,Se=x.diffuseRoughness>0,ie=x.dispersion>0,be=x.retroreflectivity>0,Ct=x.iridescence>0,ft=x.sheen>0,Mt=x.transmission>0,bt=oe&&!!x.anisotropyMap,L=B&&!!x.clearcoatMap,E=B&&!!x.clearcoatNormalMap,Y=B&&!!x.clearcoatRoughnessMap,vt=Se&&!!x.diffuseRoughnessMap,xt=Ct&&!!x.iridescenceMap,St=Ct&&!!x.iridescenceThicknessMap,Et=ft&&!!x.sheenColorMap,rt=ft&&!!x.sheenRoughnessMap,ct=!!x.specularMap,wt=!!x.specularColorMap,O=!!x.specularIntensityMap,pt=Mt&&!!x.transmissionMap,at=Mt&&!!x.thicknessMap,It=!!x.gradientMap,Rt=!!x.alphaMap,Pt=x.alphaTest>0,Kt=!!x.alphaHash,de=!!x.extensions;let Tt=Kn;x.toneMapped&&(_t===null||_t.isXRRenderTarget===!0)&&(Tt=i.toneMapping);const Jt=G?N.isCompressedCubeTexture?N.image[0].mipmaps:N.mipmaps:null,he={shaderID:X,shaderType:x.type,shaderName:x.name,vertexShader:mt,fragmentShader:q,defines:x.defines,customVertexShaderID:ut,customFragmentShaderID:st,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:F,batching:ht,batchingColor:ht&&C._colorsTexture!==null,instancing:et,instancingColor:et&&C.instanceColor!==null,instancingMorph:et&&C.morphTexture!==null,outputColorSpace:_t===null?i.outputColorSpace:_t.isXRRenderTarget===!0?_t.texture.colorSpace:ve.workingColorSpace,alphaToCoverage:!!x.alphaToCoverage,map:lt,matcap:gt,envMap:dt,envMapMode:dt&&N.mapping,envMapPMREM:G,envMapMaxLod:G?Jt.length-1:null,envMapSize:G?Jt[0].width:null,aoMap:tt,lightMap:K,bumpMap:it,normalMap:ot,displacementMap:At,emissiveMap:yt,normalMapObjectSpace:ot&&x.normalMapType===Iu,normalMapTangentSpace:ot&&x.normalMapType===_a,packedNormalMap:ot&&x.normalMapType===_a&&Rg(x.normalMap.format),metalnessMap:Wt,roughnessMap:ee,anisotropy:oe,anisotropyMap:bt,clearcoat:B,clearcoatMap:L,clearcoatNormalMap:E,clearcoatRoughnessMap:Y,diffuseRoughness:Se,diffuseRoughnessMap:vt,dispersion:ie,retroreflection:be,iridescence:Ct,iridescenceMap:xt,iridescenceThicknessMap:St,sheen:ft,sheenColorMap:Et,sheenRoughnessMap:rt,specularMap:ct,specularColorMap:wt,specularIntensityMap:O,transmission:Mt,transmissionMap:pt,thicknessMap:at,gradientMap:It,opaque:x.transparent===!1&&x.blending===As&&x.alphaToCoverage===!1,alphaMap:Rt,alphaTest:Pt,alphaHash:Kt,combine:x.combine,mapUv:lt&&d(x.map.channel),aoMapUv:tt&&d(x.aoMap.channel),lightMapUv:K&&d(x.lightMap.channel),bumpMapUv:it&&d(x.bumpMap.channel),normalMapUv:ot&&d(x.normalMap.channel),displacementMapUv:At&&d(x.displacementMap.channel),emissiveMapUv:yt&&d(x.emissiveMap.channel),metalnessMapUv:Wt&&d(x.metalnessMap.channel),roughnessMapUv:ee&&d(x.roughnessMap.channel),anisotropyMapUv:bt&&d(x.anisotropyMap.channel),clearcoatMapUv:L&&d(x.clearcoatMap.channel),clearcoatNormalMapUv:E&&d(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Y&&d(x.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:vt&&d(x.diffuseRoughnessMap.channel),iridescenceMapUv:xt&&d(x.iridescenceMap.channel),iridescenceThicknessMapUv:St&&d(x.iridescenceThicknessMap.channel),sheenColorMapUv:Et&&d(x.sheenColorMap.channel),sheenRoughnessMapUv:rt&&d(x.sheenRoughnessMap.channel),specularMapUv:ct&&d(x.specularMap.channel),specularColorMapUv:wt&&d(x.specularColorMap.channel),specularIntensityMapUv:O&&d(x.specularIntensityMap.channel),transmissionMapUv:pt&&d(x.transmissionMap.channel),thicknessMapUv:at&&d(x.thicknessMap.channel),alphaMapUv:Rt&&d(x.alphaMap.channel),vertexTangents:!!P.attributes.tangent&&(ot||oe),vertexNormals:!!P.attributes.normal,vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!P.attributes.color&&P.attributes.color.itemSize===4,pointsUvs:C.isPoints===!0&&!!P.attributes.uv&&(lt||Rt),fog:!!U,useFog:x.fog===!0,fogExp2:!!U&&U.isFogExp2,flatShading:x.wireframe===!1&&(x.flatShading===!0||P.attributes.normal===void 0&&ot===!1&&(x.isMeshLambertMaterial||x.isMeshPhongMaterial||x.isMeshStandardMaterial||x.isMeshPhysicalMaterial)),sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:$,skinning:C.isSkinnedMesh===!0,hasPositionAttribute:P.attributes.position!==void 0,morphTargets:P.morphAttributes.position!==void 0,morphNormals:P.morphAttributes.normal!==void 0,morphColors:P.morphAttributes.color!==void 0,morphTargetsCount:W,morphTextureStride:J,numSunLights:y.sun.length,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numSunLightShadows:y.sunShadowMap.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbes:y.numLightProbes,numLightProbeGrids:I.filter(Ft=>Ft.texture!==null).length,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:x.dithering,shadowMapEnabled:i.shadowMap.enabled&&T.length>0,shadowMapType:i.shadowMap.type,toneMapping:Tt,decodeVideoTexture:lt&&x.map.isVideoTexture===!0&&ve.getTransfer(x.map.colorSpace)===Pe,decodeVideoTextureEmissive:yt&&x.emissiveMap.isVideoTexture===!0&&ve.getTransfer(x.emissiveMap.colorSpace)===Pe,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===Me,flipSided:x.side===hn,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:de&&x.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(de&&x.extensions.multiDraw===!0||ht)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return he.vertexUv1s=l.has(1),he.vertexUv2s=l.has(2),he.vertexUv3s=l.has(3),l.clear(),he}function _(x){const y=[];if(x.shaderID?y.push(x.shaderID):(y.push(x.customVertexShaderID),y.push(x.customFragmentShaderID)),x.defines!==void 0)for(const T in x.defines)y.push(T),y.push(x.defines[T]);return x.isRawShaderMaterial===!1&&(m(y,x),g(y,x),y.push(i.outputColorSpace)),y.push(x.customProgramCacheKey),y.join()}function m(x,y){x.push(y.precision),x.push(y.outputColorSpace),x.push(y.envMapMode),x.push(y.envMapPMREM),x.push(y.envMapMaxLod),x.push(y.envMapSize),x.push(y.mapUv),x.push(y.alphaMapUv),x.push(y.lightMapUv),x.push(y.aoMapUv),x.push(y.bumpMapUv),x.push(y.normalMapUv),x.push(y.displacementMapUv),x.push(y.emissiveMapUv),x.push(y.metalnessMapUv),x.push(y.roughnessMapUv),x.push(y.anisotropyMapUv),x.push(y.clearcoatMapUv),x.push(y.clearcoatNormalMapUv),x.push(y.clearcoatRoughnessMapUv),x.push(y.diffuseRoughnessMapUv),x.push(y.iridescenceMapUv),x.push(y.iridescenceThicknessMapUv),x.push(y.sheenColorMapUv),x.push(y.sheenRoughnessMapUv),x.push(y.specularMapUv),x.push(y.specularColorMapUv),x.push(y.specularIntensityMapUv),x.push(y.transmissionMapUv),x.push(y.thicknessMapUv),x.push(y.combine),x.push(y.fogExp2),x.push(y.sizeAttenuation),x.push(y.morphTargetsCount),x.push(y.numSunLights),x.push(y.numDirLights),x.push(y.numPointLights),x.push(y.numSpotLights),x.push(y.numSpotLightMaps),x.push(y.numHemiLights),x.push(y.numRectAreaLights),x.push(y.numSunLightShadows),x.push(y.numDirLightShadows),x.push(y.numPointLightShadows),x.push(y.numSpotLightShadows),x.push(y.numSpotLightShadowsWithMaps),x.push(y.numLightProbes),x.push(y.numLightProbeGrids),x.push(y.shadowMapType),x.push(y.toneMapping),x.push(y.numClippingPlanes),x.push(y.numClipIntersection),x.push(y.depthPacking)}function g(x,y){r.disableAll(),y.instancing&&r.enable(0),y.instancingColor&&r.enable(1),y.instancingMorph&&r.enable(2),y.matcap&&r.enable(3),y.envMap&&r.enable(4),y.normalMapObjectSpace&&r.enable(5),y.normalMapTangentSpace&&r.enable(6),y.clearcoat&&r.enable(7),y.iridescence&&r.enable(8),y.alphaTest&&r.enable(9),y.vertexColors&&r.enable(10),y.vertexAlphas&&r.enable(11),y.vertexUv1s&&r.enable(12),y.vertexUv2s&&r.enable(13),y.vertexUv3s&&r.enable(14),y.vertexTangents&&r.enable(15),y.anisotropy&&r.enable(16),y.alphaHash&&r.enable(17),y.batching&&r.enable(18),y.dispersion&&r.enable(19),y.retroreflection&&r.enable(24),y.diffuseRoughness&&r.enable(25),y.batchingColor&&r.enable(20),y.gradientMap&&r.enable(21),y.packedNormalMap&&r.enable(22),y.vertexNormals&&r.enable(23),x.push(r.mask),r.disableAll(),y.fog&&r.enable(0),y.useFog&&r.enable(1),y.flatShading&&r.enable(2),y.logarithmicDepthBuffer&&r.enable(3),y.reversedDepthBuffer&&r.enable(4),y.skinning&&r.enable(5),y.morphTargets&&r.enable(6),y.morphNormals&&r.enable(7),y.morphColors&&r.enable(8),y.premultipliedAlpha&&r.enable(9),y.shadowMapEnabled&&r.enable(10),y.doubleSided&&r.enable(11),y.flipSided&&r.enable(12),y.useDepthPacking&&r.enable(13),y.dithering&&r.enable(14),y.transmission&&r.enable(15),y.sheen&&r.enable(16),y.opaque&&r.enable(17),y.pointsUvs&&r.enable(18),y.decodeVideoTexture&&r.enable(19),y.decodeVideoTextureEmissive&&r.enable(20),y.alphaToCoverage&&r.enable(21),y.numLightProbeGrids>0&&r.enable(22),y.hasPositionAttribute&&r.enable(23),x.push(r.mask)}function v(x){const y=p[x.type];let T;if(y){const A=Un[y];T=Qd.clone(A.uniforms)}else T=x.uniforms;return T}function S(x,y){let T=h.get(y);return T!==void 0?++T.usedTimes:(T=new wg(i,y,x,s),c.push(T),h.set(y,T)),T}function M(x){if(--x.usedTimes===0){const y=c.indexOf(x);c[y]=c[c.length-1],c.pop(),h.delete(x.cacheKey),x.destroy()}}function b(x){a.remove(x)}function w(){a.dispose()}return{getParameters:f,getProgramCacheKey:_,getUniforms:v,acquireProgram:S,releaseProgram:M,releaseShaderCache:b,programs:c,dispose:w}}function Pg(){let i=new WeakMap;function t(r){return i.has(r)}function e(r){let a=i.get(r);return a===void 0&&(a={},i.set(r,a)),a}function n(r){i.delete(r)}function s(r,a,l){i.get(r)[a]=l}function o(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:o}}function Lg(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.materialVariant!==t.materialVariant?i.materialVariant-t.materialVariant:i.z!==t.z?i.z-t.z:i.id-t.id}function mc(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function gc(){const i=[];let t=0;const e=[],n=[],s=[];function o(){t=0,e.length=0,n.length=0,s.length=0}function r(p){let d=0;return p.isInstancedMesh&&(d+=2),p.isSkinnedMesh&&(d+=1),d}function a(p,d,f,_,m,g){let v=i[t];return v===void 0?(v={id:p.id,object:p,geometry:d,material:f,materialVariant:r(p),groupOrder:_,renderOrder:p.renderOrder,z:m,group:g},i[t]=v):(v.id=p.id,v.object=p,v.geometry=d,v.material=f,v.materialVariant=r(p),v.groupOrder=_,v.renderOrder=p.renderOrder,v.z=m,v.group=g),t++,v}function l(p,d,f,_,m,g,v){v.reversedDepth===!0&&(m=-m);const S=a(p,d,f,_,m,g);f.transmission>0?n.push(S):f.transparent===!0?s.push(S):e.push(S)}function c(p,d,f,_,m,g){const v=a(p,d,f,_,m,g);f.transmission>0?n.unshift(v):f.transparent===!0?s.unshift(v):e.unshift(v)}function h(p,d){e.length>1&&e.sort(p||Lg),n.length>1&&n.sort(d||mc),s.length>1&&s.sort(d||mc)}function u(){for(let p=t,d=i.length;p<d;p++){const f=i[p];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:e,transmissive:n,transparent:s,init:o,push:l,unshift:c,finish:u,sort:h}}function Ig(){let i=new WeakMap;function t(n,s){const o=i.get(n);let r;return o===void 0?(r=new gc,i.set(n,[r])):s>=o.length?(r=new gc,o.push(r)):r=o[s],r}function e(){i=new WeakMap}return{get:t,dispose:e}}function Dg(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new z,color:new Gt};break;case"SpotLight":e={position:new z,direction:new z,color:new Gt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new z,color:new Gt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new z,skyColor:new Gt,groundColor:new Gt};break;case"RectAreaLight":e={color:new Gt,position:new z,halfWidth:new z,halfHeight:new z};break}return i[t.id]=e,e}}}function kg(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Lt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Lt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Lt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}let Ng=0;function Ug(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function Fg(i){const t=new Dg,e=kg(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new z);const s=new z,o=new ge,r=new ge;function a(c){let h=0,u=0,p=0;for(let I=0;I<9;I++)n.probe[I].set(0,0,0);let d=0,f=0,_=0,m=0,g=0,v=0,S=0,M=0,b=0,w=0,x=0,y=0,T=0,A=0;c.sort(Ug);for(let I=0,U=c.length;I<U;I++){const P=c[I],D=P.color,k=P.intensity,N=P.distance;let X=null;if(P.shadow&&P.shadow.map&&(P.shadow.map.texture.format===Li?X=P.shadow.map.texture:X=P.shadow.map.depthTexture||P.shadow.map.texture),P.isAmbientLight)h+=D.r*k,u+=D.g*k,p+=D.b*k;else if(P.isLightProbe){for(let F=0;F<9;F++)n.probe[F].addScaledVector(P.sh.coefficients[F],k);A++}else if(P.isSunLight){const F=t.get(P);if(F.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const V=P.shadow,W=e.get(P);W.shadowIntensity=V.intensity,W.shadowBias=V.bias,W.shadowNormalBias=V.normalBias,W.shadowRadius=V.radius,W.shadowMapSize.copy(V.mapSize).multiply(V.getFrameExtents()),n.sunShadow[f]=W,n.sunShadowMap[f]=X;const J=V.getViewportCount();for(let mt=0;mt<J;mt++)n.sunShadowMatrix[_+mt]=V.getMatrix(mt),n.sunShadowCascade[_+mt]=V._cascadeData[mt];_+=J,f++}n.sun[d]=F,d++}else if(P.isDirectionalLight){const F=t.get(P);if(F.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const V=P.shadow,W=e.get(P);W.shadowIntensity=V.intensity,W.shadowBias=V.bias,W.shadowNormalBias=V.normalBias,W.shadowRadius=V.radius,W.shadowMapSize=V.mapSize,n.directionalShadow[m]=W,n.directionalShadowMap[m]=X,n.directionalShadowMatrix[m]=P.shadow.matrix,b++}n.directional[m]=F,m++}else if(P.isSpotLight){const F=t.get(P);F.position.setFromMatrixPosition(P.matrixWorld),F.color.copy(D).multiplyScalar(k),F.distance=N,F.coneCos=Math.cos(P.angle),F.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),F.decay=P.decay,n.spot[v]=F;const V=P.shadow;if(P.map&&(n.spotLightMap[y]=P.map,y++,V.updateMatrices(P),P.castShadow&&T++),n.spotLightMatrix[v]=V.matrix,P.castShadow){const W=e.get(P);W.shadowIntensity=V.intensity,W.shadowBias=V.bias,W.shadowNormalBias=V.normalBias,W.shadowRadius=V.radius,W.shadowMapSize=V.mapSize,n.spotShadow[v]=W,n.spotShadowMap[v]=X,x++}v++}else if(P.isRectAreaLight){const F=t.get(P);F.color.copy(D).multiplyScalar(k),F.halfWidth.set(P.width*.5,0,0),F.halfHeight.set(0,P.height*.5,0),n.rectArea[S]=F,S++}else if(P.isPointLight){const F=t.get(P);if(F.color.copy(P.color).multiplyScalar(P.intensity),F.distance=P.distance,F.decay=P.decay,P.castShadow){const V=P.shadow,W=e.get(P);W.shadowIntensity=V.intensity,W.shadowBias=V.bias,W.shadowNormalBias=V.normalBias,W.shadowRadius=V.radius,W.shadowMapSize=V.mapSize,W.shadowCameraNear=V.camera.near,W.shadowCameraFar=V.camera.far,n.pointShadow[g]=W,n.pointShadowMap[g]=X,n.pointShadowMatrix[g]=P.shadow.matrix,w++}n.point[g]=F,g++}else if(P.isHemisphereLight){const F=t.get(P);F.skyColor.copy(P.color).multiplyScalar(k),F.groundColor.copy(P.groundColor).multiplyScalar(k),n.hemi[M]=F,M++}}S>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Ot.LTC_FLOAT_1,n.rectAreaLTC2=Ot.LTC_FLOAT_2):(n.rectAreaLTC1=Ot.LTC_HALF_1,n.rectAreaLTC2=Ot.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=p;const C=n.hash;(C.sunLength!==d||C.directionalLength!==m||C.pointLength!==g||C.spotLength!==v||C.rectAreaLength!==S||C.hemiLength!==M||C.numSunShadows!==f||C.numDirectionalShadows!==b||C.numPointShadows!==w||C.numSpotShadows!==x||C.numSpotMaps!==y||C.numLightProbes!==A)&&(n.sun.length=d,n.directional.length=m,n.spot.length=v,n.rectArea.length=S,n.point.length=g,n.hemi.length=M,n.sunShadow.length=f,n.sunShadowMap.length=f,n.sunShadowMatrix.length=_,n.sunShadowCascade.length=_,n.directionalShadow.length=b,n.directionalShadowMap.length=b,n.directionalShadowMatrix.length=b,n.pointShadow.length=w,n.pointShadowMap.length=w,n.pointShadowMatrix.length=w,n.spotShadow.length=x,n.spotShadowMap.length=x,n.spotLightMatrix.length=x+y-T,n.spotLightMap.length=y,n.numSpotLightShadowsWithMaps=T,n.numLightProbes=A,C.sunLength=d,C.directionalLength=m,C.pointLength=g,C.spotLength=v,C.rectAreaLength=S,C.hemiLength=M,C.numSunShadows=f,C.numDirectionalShadows=b,C.numPointShadows=w,C.numSpotShadows=x,C.numSpotMaps=y,C.numLightProbes=A,n.version=Ng++)}function l(c,h){let u=0,p=0,d=0,f=0,_=0,m=0;const g=h.matrixWorldInverse;for(let v=0,S=c.length;v<S;v++){const M=c[v];if(M.isSunLight){const b=n.sun[u];b.direction.setFromMatrixPosition(M.matrixWorld),b.direction.transformDirection(g),u++}else if(M.isDirectionalLight){const b=n.directional[p];b.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(g),p++}else if(M.isSpotLight){const b=n.spot[f];b.position.setFromMatrixPosition(M.matrixWorld),b.position.applyMatrix4(g),b.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(g),f++}else if(M.isRectAreaLight){const b=n.rectArea[_];b.position.setFromMatrixPosition(M.matrixWorld),b.position.applyMatrix4(g),r.identity(),o.copy(M.matrixWorld),o.premultiply(g),r.extractRotation(o),b.halfWidth.set(M.width*.5,0,0),b.halfHeight.set(0,M.height*.5,0),b.halfWidth.applyMatrix4(r),b.halfHeight.applyMatrix4(r),_++}else if(M.isPointLight){const b=n.point[d];b.position.setFromMatrixPosition(M.matrixWorld),b.position.applyMatrix4(g),d++}else if(M.isHemisphereLight){const b=n.hemi[m];b.direction.setFromMatrixPosition(M.matrixWorld),b.direction.transformDirection(g),m++}}}return{setup:a,setupView:l,state:n}}function xc(i){const t=new Fg(i),e=[],n=[],s=[];function o(u){h.camera=u,e.length=0,n.length=0,s.length=0}function r(u){u.isLightProbeGrid?s.push(u):e.push(u)}function a(u){n.push(u)}function l(){t.setup(e),s.sort((u,p)=>u.priority-p.priority||u.id-p.id)}function c(u){t.setupView(e,u)}const h={lightsArray:e,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:o,state:h,setupLights:l,setupLightsView:c,pushLight:r,pushShadow:a}}function Og(i){let t=new WeakMap;function e(s,o=0){const r=t.get(s);let a;return r===void 0?(a=new xc(i),t.set(s,[a])):o>=r.length?(a=new xc(i),r.push(a)):a=r[o],a}function n(){t=new WeakMap}return{get:e,dispose:n}}const zg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Bg=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Gg=[new z(1,0,0),new z(-1,0,0),new z(0,1,0),new z(0,-1,0),new z(0,0,1),new z(0,0,-1)],Hg=[new z(0,-1,0),new z(0,-1,0),new z(0,0,1),new z(0,0,-1),new z(0,-1,0),new z(0,-1,0)],_c=new ge,ms=new z,Er=new z;function Vg(i,t,e){let n=new Ns;const s=new Lt,o=new Lt,r=new Le,a=new sf,l=new of,c={},h=e.maxTextureSize,u={[Pi]:hn,[hn]:Pi,[Me]:Me},p=new ki({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Lt},radius:{value:4}},vertexShader:zg,fragmentShader:Bg}),d=p.clone();d.defines.HORIZONTAL_PASS=1;const f=new pe;f.setAttribute("position",new Re(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new Z(f,p),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Ts;let g=this.type;this.render=function(w,x,y){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||w.length===0)return;this.type===lu&&(ne("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Ts);const T=i.getRenderTarget(),A=i.getActiveCubeFace(),C=i.getActiveMipmapLevel(),I=i.state;I.setBlending(ts),I.buffers.depth.getReversed()===!0?I.buffers.color.setClear(0,0,0,0):I.buffers.color.setClear(1,1,1,1),I.buffers.depth.setTest(!0),I.setScissorTest(!1);const U=g!==this.type;U&&x.traverse(function(P){P.material&&(Array.isArray(P.material)?P.material.forEach(D=>D.needsUpdate=!0):P.material.needsUpdate=!0)});for(let P=0,D=w.length;P<D;P++){const k=w[P],N=k.shadow;if(N===void 0){ne("WebGLShadowMap:",k,"has no shadow.");continue}if(N.autoUpdate===!1&&N.needsUpdate===!1)continue;s.copy(N.mapSize);const X=N.getFrameExtents();s.multiply(X),o.copy(N.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(o.x=Math.floor(h/X.x),s.x=o.x*X.x,N.mapSize.x=o.x),s.y>h&&(o.y=Math.floor(h/X.y),s.y=o.y*X.y,N.mapSize.y=o.y));const F=i.state.buffers.depth.getReversed();if(N.camera._reversedDepth=F,N.map===null||U===!0){if(N.map!==null&&(N.map.depthTexture!==null&&(N.map.depthTexture.dispose(),N.map.depthTexture=null),N.map.dispose()),this.type===ys){if(k.isPointLight){ne("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}N.map=new On(s.x,s.y,{format:Li,type:Gn,minFilter:cn,magFilter:cn,generateMipmaps:!1}),N.map.texture.name=k.name+".shadowMap",N.map.depthTexture=new ss(s.x,s.y,Cn),N.map.depthTexture.name=k.name+".shadowMapDepth",N.map.depthTexture.format=fi,N.map.depthTexture.compareFunction=null,N.map.depthTexture.minFilter=Qe,N.map.depthTexture.magFilter=Qe}else k.isPointLight?(N.map=new Ka(s.x),N.map.depthTexture=new fh(s.x,Bn)):(N.map=new On(s.x,s.y),N.map.depthTexture=new ss(s.x,s.y,Bn)),N.map.depthTexture.name=k.name+".shadowMap",N.map.depthTexture.format=fi,this.type===Ts?(N.map.depthTexture.compareFunction=F?ih:nh,N.map.depthTexture.minFilter=cn,N.map.depthTexture.magFilter=cn):(N.map.depthTexture.compareFunction=null,N.map.depthTexture.minFilter=Qe,N.map.depthTexture.magFilter=Qe);N.camera.updateProjectionMatrix()}N.map.isWebGLCubeRenderTarget!==!0&&(N.map.width!==s.x||N.map.height!==s.y)&&N.map.setSize(s.x,s.y);const V=N.map.isWebGLCubeRenderTarget?6:N.getViewportCount();k.isPointLight!==!0&&N.updateMatrices(k,y);const W=(N.camera.layers.mask&4294967294)!==0?N.camera.layers:y.layers;for(let J=0;J<V;J++){const mt=N.getCamera(J);if(k.isPointLight){const q=N.camera,ut=N.matrix,st=k.distance||q.far;st!==q.far&&(q.far=st,q.updateProjectionMatrix()),ms.setFromMatrixPosition(k.matrixWorld),q.position.copy(ms),Er.copy(q.position),Er.add(Gg[J]),q.up.copy(Hg[J]),q.lookAt(Er),q.updateMatrixWorld(),ut.makeTranslation(-ms.x,-ms.y,-ms.z),_c.multiplyMatrices(q.projectionMatrix,q.matrixWorldInverse),N._frustum.setFromProjectionMatrix(_c,q.coordinateSystem,q.reversedDepth)}if(N.map.isWebGLCubeRenderTarget)i.setRenderTarget(N.map,J),i.clear();else{J===0&&(i.setRenderTarget(N.map),i.clear());const q=N.getViewport(J);r.set(o.x*q.x,o.y*q.y,o.x*q.z,o.y*q.w),I.viewport(r)}n=N.getFrustum(J),M(x,y,mt,k,W,this.type)}N.isPointLightShadow!==!0&&this.type===ys&&v(N,y),N.needsUpdate=!1}g=this.type,m.needsUpdate=!1,i.setRenderTarget(T,A,C)};function v(w,x){const y=t.update(_);p.defines.VSM_SAMPLES!==w.blurSamples&&(p.defines.VSM_SAMPLES=w.blurSamples,d.defines.VSM_SAMPLES=w.blurSamples,p.needsUpdate=!0,d.needsUpdate=!0),w.mapPass===null?w.mapPass=new On(s.x,s.y,{format:Li,type:Gn}):(w.mapPass.width!==w.map.width||w.mapPass.height!==w.map.height)&&w.mapPass.setSize(w.map.width,w.map.height),p.uniforms.shadow_pass.value=w.map.depthTexture,p.uniforms.resolution.value.set(w.map.width,w.map.height),p.uniforms.radius.value=w.radius,i.setRenderTarget(w.mapPass),i.clear(),i.renderBufferDirect(x,null,y,p,_,null),d.uniforms.shadow_pass.value=w.mapPass.texture,d.uniforms.resolution.value.set(w.map.width,w.map.height),d.uniforms.radius.value=w.radius,i.setRenderTarget(w.map),i.clear(),i.renderBufferDirect(x,null,y,d,_,null)}function S(w,x,y,T){let A=null;const C=y.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(C!==void 0)A=C;else if(A=y.isPointLight===!0?l:a,i.localClippingEnabled&&x.clipShadows===!0&&Array.isArray(x.clippingPlanes)&&x.clippingPlanes.length!==0||x.displacementMap&&x.displacementScale!==0||x.alphaMap&&x.alphaTest>0||x.map&&x.alphaTest>0||x.alphaToCoverage===!0){const I=A.uuid,U=x.uuid;let P=c[I];P===void 0&&(P={},c[I]=P);let D=P[U];D===void 0&&(D=A.clone(),P[U]=D,x.addEventListener("dispose",b)),A=D}if(A.visible=x.visible,A.wireframe=x.wireframe,T===ys?A.side=x.shadowSide!==null?x.shadowSide:x.side:A.side=x.shadowSide!==null?x.shadowSide:u[x.side],A.alphaMap=x.alphaMap,A.alphaTest=x.alphaToCoverage===!0?.5:x.alphaTest,A.map=x.map,A.clipShadows=x.clipShadows,A.clippingPlanes=x.clippingPlanes,A.clipIntersection=x.clipIntersection,A.displacementMap=x.displacementMap,A.displacementScale=x.displacementScale,A.displacementBias=x.displacementBias,A.wireframeLinewidth=x.wireframeLinewidth,A.linewidth=x.linewidth,y.isPointLight===!0&&A.isMeshDistanceMaterial===!0){const I=i.properties.get(A);I.light=y}return A}function M(w,x,y,T,A,C){if(w.visible===!1)return;if(w.layers.test(A)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&C===ys)&&(!w.frustumCulled||w.intersectsFrustum(n))){w.modelViewMatrix.multiplyMatrices(y.matrixWorldInverse,w.matrixWorld);const P=t.update(w),D=w.material;if(Array.isArray(D)){const k=P.groups;for(let N=0,X=k.length;N<X;N++){const F=k[N],V=D[F.materialIndex];if(V&&V.visible){const W=S(w,V,T,C);w.onBeforeShadow(i,w,x,y,P,W,F),i.renderBufferDirect(y,null,P,W,w,F),w.onAfterShadow(i,w,x,y,P,W,F)}}}else if(D.visible){const k=S(w,D,T,C);w.onBeforeShadow(i,w,x,y,P,k,null),i.renderBufferDirect(y,null,P,k,w,null),w.onAfterShadow(i,w,x,y,P,k,null)}}const U=w.children;for(let P=0,D=U.length;P<D;P++)M(U[P],x,y,T,A,C)}function b(w){w.target.removeEventListener("dispose",b);for(const y in c){const T=c[y],A=w.target.uuid;A in T&&(T[A].dispose(),delete T[A])}}}function Wg(i,t){function e(){let O=!1;const pt=new Le;let at=null;const It=new Le(0,0,0,0);return{setMask:function(Rt){at!==Rt&&!O&&(i.colorMask(Rt,Rt,Rt,Rt),at=Rt)},setLocked:function(Rt){O=Rt},setClear:function(Rt,Pt,Kt,de,Tt){Tt===!0&&(Rt*=de,Pt*=de,Kt*=de),pt.set(Rt,Pt,Kt,de),It.equals(pt)===!1&&(i.clearColor(Rt,Pt,Kt,de),It.copy(pt))},reset:function(){O=!1,at=null,It.set(-1,0,0,0)}}}function n(){let O=!1,pt=!1,at=null,It=null,Rt=null;return{setReversed:function(Pt){if(pt!==Pt){const Kt=t.get("EXT_clip_control");Pt?Kt.clipControlEXT(Kt.LOWER_LEFT_EXT,Kt.ZERO_TO_ONE_EXT):Kt.clipControlEXT(Kt.LOWER_LEFT_EXT,Kt.NEGATIVE_ONE_TO_ONE_EXT),pt=Pt;const de=Rt;Rt=null,this.setClear(de)}},getReversed:function(){return pt},setTest:function(Pt){Pt?$(i.DEPTH_TEST):et(i.DEPTH_TEST)},setMask:function(Pt){at!==Pt&&!O&&(i.depthMask(Pt),at=Pt)},setFunc:function(Pt){if(pt&&(Pt=Vu[Pt]),It!==Pt){switch(Pt){case kr:i.depthFunc(i.NEVER);break;case Nr:i.depthFunc(i.ALWAYS);break;case Ur:i.depthFunc(i.LESS);break;case Ps:i.depthFunc(i.LEQUAL);break;case Fr:i.depthFunc(i.EQUAL);break;case Or:i.depthFunc(i.GEQUAL);break;case zr:i.depthFunc(i.GREATER);break;case Br:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}It=Pt}},setLocked:function(Pt){O=Pt},setClear:function(Pt){Rt!==Pt&&(Rt=Pt,pt&&(Pt=1-Pt),i.clearDepth(Pt))},reset:function(){O=!1,at=null,It=null,Rt=null,pt=!1}}}function s(){let O=!1,pt=null,at=null,It=null,Rt=null,Pt=null,Kt=null,de=null,Tt=null;return{setTest:function(Jt){O||(Jt?$(i.STENCIL_TEST):et(i.STENCIL_TEST))},setMask:function(Jt){pt!==Jt&&!O&&(i.stencilMask(Jt),pt=Jt)},setFunc:function(Jt,he,Ft){(at!==Jt||It!==he||Rt!==Ft)&&(i.stencilFunc(Jt,he,Ft),at=Jt,It=he,Rt=Ft)},setOp:function(Jt,he,Ft){(Pt!==Jt||Kt!==he||de!==Ft)&&(i.stencilOp(Jt,he,Ft),Pt=Jt,Kt=he,de=Ft)},setLocked:function(Jt){O=Jt},setClear:function(Jt){Tt!==Jt&&(i.clearStencil(Jt),Tt=Jt)},reset:function(){O=!1,pt=null,at=null,It=null,Rt=null,Pt=null,Kt=null,de=null,Tt=null}}}const o=new e,r=new n,a=new s;let l={};const c=new WeakMap;let h={},u={},p={},d=new WeakMap,f=[],_=null,m=!1,g=null,v=null,S=null,M=null,b=null,w=null,x=null,y=new Gt(0,0,0),T=0,A=!1,C=null,I=null,U=null,P=null,D=null;const k=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let N=!1,X=0;const F=i.getParameter(i.VERSION);F.indexOf("WebGL")!==-1?(X=parseFloat(/^WebGL (\d)/.exec(F)[1]),N=X>=1):F.indexOf("OpenGL ES")!==-1&&(X=parseFloat(/^OpenGL ES (\d)/.exec(F)[1]),N=X>=2);let V=null,W={};const J=i.getParameter(i.SCISSOR_BOX),mt=i.getParameter(i.VIEWPORT),q=new Le().fromArray(J),ut=new Le().fromArray(mt);function st(O,pt,at,It){const Rt=new Uint8Array(4),Pt=i.createTexture();i.bindTexture(O,Pt),i.texParameteri(O,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(O,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Kt=0;Kt<at;Kt++)O===i.TEXTURE_3D||O===i.TEXTURE_2D_ARRAY?i.texImage3D(pt,0,i.RGBA,1,1,It,0,i.RGBA,i.UNSIGNED_BYTE,Rt):i.texImage2D(pt+Kt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Rt);return Pt}const _t={};_t[i.TEXTURE_2D]=st(i.TEXTURE_2D,i.TEXTURE_2D,1),_t[i.TEXTURE_CUBE_MAP]=st(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),_t[i.TEXTURE_2D_ARRAY]=st(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),_t[i.TEXTURE_3D]=st(i.TEXTURE_3D,i.TEXTURE_3D,1,1),o.setClear(0,0,0,1),r.setClear(1),a.setClear(0),$(i.DEPTH_TEST),r.setFunc(Ps),it(!1),ot(hl),$(i.CULL_FACE),tt(ts);function $(O){h[O]!==!0&&(i.enable(O),h[O]=!0)}function et(O){h[O]!==!1&&(i.disable(O),h[O]=!1)}function ht(O,pt){return p[O]!==pt?(i.bindFramebuffer(O,pt),p[O]=pt,O===i.DRAW_FRAMEBUFFER&&(p[i.FRAMEBUFFER]=pt),O===i.FRAMEBUFFER&&(p[i.DRAW_FRAMEBUFFER]=pt),!0):!1}function lt(O,pt){let at=f,It=!1;if(O){at=d.get(pt),at===void 0&&(at=[],d.set(pt,at));const Rt=O.textures;if(at.length!==Rt.length||at[0]!==i.COLOR_ATTACHMENT0){for(let Pt=0,Kt=Rt.length;Pt<Kt;Pt++)at[Pt]=i.COLOR_ATTACHMENT0+Pt;at.length=Rt.length,It=!0}}else at[0]!==i.BACK&&(at[0]=i.BACK,It=!0);It&&i.drawBuffers(at)}function gt(O){return _!==O?(i.useProgram(O),_=O,!0):!1}const dt={[ji]:i.FUNC_ADD,[hu]:i.FUNC_SUBTRACT,[uu]:i.FUNC_REVERSE_SUBTRACT};dt[du]=i.MIN,dt[fu]=i.MAX;const G={[pu]:i.ZERO,[mu]:i.ONE,[gu]:i.SRC_COLOR,[Oc]:i.SRC_ALPHA,[Su]:i.SRC_ALPHA_SATURATE,[Mu]:i.DST_COLOR,[_u]:i.DST_ALPHA,[xu]:i.ONE_MINUS_SRC_COLOR,[zc]:i.ONE_MINUS_SRC_ALPHA,[yu]:i.ONE_MINUS_DST_COLOR,[vu]:i.ONE_MINUS_DST_ALPHA,[bu]:i.CONSTANT_COLOR,[wu]:i.ONE_MINUS_CONSTANT_COLOR,[Eu]:i.CONSTANT_ALPHA,[Tu]:i.ONE_MINUS_CONSTANT_ALPHA};function tt(O,pt,at,It,Rt,Pt,Kt,de,Tt,Jt){if(O===ts){m===!0&&(et(i.BLEND),m=!1);return}if(m===!1&&($(i.BLEND),m=!0),O!==cu){if(O!==g||Jt!==A){if((v!==ji||b!==ji)&&(i.blendEquation(i.FUNC_ADD),v=ji,b=ji),Jt)switch(O){case As:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Qn:i.blendFunc(i.ONE,i.ONE);break;case ul:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case dl:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:we("WebGLState: Invalid blending: ",O);break}else switch(O){case As:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Qn:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case ul:we("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case dl:we("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:we("WebGLState: Invalid blending: ",O);break}S=null,M=null,w=null,x=null,y.set(0,0,0),T=0,g=O,A=Jt}return}Rt=Rt||pt,Pt=Pt||at,Kt=Kt||It,(pt!==v||Rt!==b)&&(i.blendEquationSeparate(dt[pt],dt[Rt]),v=pt,b=Rt),(at!==S||It!==M||Pt!==w||Kt!==x)&&(i.blendFuncSeparate(G[at],G[It],G[Pt],G[Kt]),S=at,M=It,w=Pt,x=Kt),(de.equals(y)===!1||Tt!==T)&&(i.blendColor(de.r,de.g,de.b,Tt),y.copy(de),T=Tt),g=O,A=!1}function K(O,pt){O.side===Me?et(i.CULL_FACE):$(i.CULL_FACE);let at=O.side===hn;pt&&(at=!at),it(at),O.blending===As&&O.transparent===!1?tt(ts):tt(O.blending,O.blendEquation,O.blendSrc,O.blendDst,O.blendEquationAlpha,O.blendSrcAlpha,O.blendDstAlpha,O.blendColor,O.blendAlpha,O.premultipliedAlpha),r.setFunc(O.depthFunc),r.setTest(O.depthTest),r.setMask(O.depthWrite),o.setMask(O.colorWrite);const It=O.stencilWrite;a.setTest(It),It&&(a.setMask(O.stencilWriteMask),a.setFunc(O.stencilFunc,O.stencilRef,O.stencilFuncMask),a.setOp(O.stencilFail,O.stencilZFail,O.stencilZPass)),yt(O.polygonOffset,O.polygonOffsetFactor,O.polygonOffsetUnits),O.alphaToCoverage===!0?$(i.SAMPLE_ALPHA_TO_COVERAGE):et(i.SAMPLE_ALPHA_TO_COVERAGE)}function it(O){C!==O&&(O?i.frontFace(i.CW):i.frontFace(i.CCW),C=O)}function ot(O){O!==ru?($(i.CULL_FACE),O!==I&&(O===hl?i.cullFace(i.BACK):O===au?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):et(i.CULL_FACE),I=O}function At(O){O!==U&&(N&&i.lineWidth(O),U=O)}function yt(O,pt,at){O?($(i.POLYGON_OFFSET_FILL),(P!==pt||D!==at)&&(P=pt,D=at,r.getReversed()&&(pt=-pt,at=-at),i.polygonOffset(pt,at))):et(i.POLYGON_OFFSET_FILL)}function Wt(O){O?$(i.SCISSOR_TEST):et(i.SCISSOR_TEST)}function ee(O){O===void 0&&(O=i.TEXTURE0+k-1),V!==O&&(i.activeTexture(O),V=O)}function oe(O,pt,at){at===void 0&&(V===null?at=i.TEXTURE0+k-1:at=V);let It=W[at];It===void 0&&(It={type:void 0,texture:void 0},W[at]=It),(It.type!==O||It.texture!==pt)&&(V!==at&&(i.activeTexture(at),V=at),i.bindTexture(O,pt||_t[O]),It.type=O,It.texture=pt)}function B(){const O=W[V];O!==void 0&&O.type!==void 0&&(i.bindTexture(O.type,null),O.type=void 0,O.texture=void 0)}function Se(){try{i.compressedTexImage2D(...arguments)}catch(O){we("WebGLState:",O)}}function ie(){try{i.compressedTexImage3D(...arguments)}catch(O){we("WebGLState:",O)}}function be(){try{i.texSubImage2D(...arguments)}catch(O){we("WebGLState:",O)}}function Ct(){try{i.texSubImage3D(...arguments)}catch(O){we("WebGLState:",O)}}function ft(){try{i.compressedTexSubImage2D(...arguments)}catch(O){we("WebGLState:",O)}}function Mt(){try{i.compressedTexSubImage3D(...arguments)}catch(O){we("WebGLState:",O)}}function bt(){try{i.texStorage2D(...arguments)}catch(O){we("WebGLState:",O)}}function L(){try{i.texStorage3D(...arguments)}catch(O){we("WebGLState:",O)}}function E(){try{i.texImage2D(...arguments)}catch(O){we("WebGLState:",O)}}function Y(){try{i.texImage3D(...arguments)}catch(O){we("WebGLState:",O)}}function vt(O){return u[O]!==void 0?u[O]:i.getParameter(O)}function xt(O,pt){u[O]!==pt&&(i.pixelStorei(O,pt),u[O]=pt)}function St(O){q.equals(O)===!1&&(i.scissor(O.x,O.y,O.z,O.w),q.copy(O))}function Et(O){ut.equals(O)===!1&&(i.viewport(O.x,O.y,O.z,O.w),ut.copy(O))}function rt(O,pt){let at=c.get(pt);at===void 0&&(at=new WeakMap,c.set(pt,at));let It=at.get(O);It===void 0&&(It=i.getUniformBlockIndex(pt,O.name),i.uniformBlockBinding(pt,It,It),at.set(O,It))}function ct(O,pt,at){const Rt=c.get(pt).get(O);l[Rt]!==at&&(i.bindBufferBase(i.UNIFORM_BUFFER,Rt,at),l[Rt]=at)}function wt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),r.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},u={},V=null,W={},p={},l={},d=new WeakMap,f=[],_=null,m=!1,g=null,v=null,S=null,M=null,b=null,w=null,x=null,y=new Gt(0,0,0),T=0,A=!1,C=null,I=null,U=null,P=null,D=null,q.set(0,0,i.canvas.width,i.canvas.height),ut.set(0,0,i.canvas.width,i.canvas.height),o.reset(),r.reset(),a.reset()}return{buffers:{color:o,depth:r,stencil:a},enable:$,disable:et,bindFramebuffer:ht,drawBuffers:lt,useProgram:gt,setBlending:tt,setMaterial:K,setFlipSided:it,setCullFace:ot,setLineWidth:At,setPolygonOffset:yt,setScissorTest:Wt,activeTexture:ee,bindTexture:oe,unbindTexture:B,compressedTexImage2D:Se,compressedTexImage3D:ie,texImage2D:E,texImage3D:Y,pixelStorei:xt,getParameter:vt,updateUBOMapping:rt,uniformBlockBinding:ct,texStorage2D:bt,texStorage3D:L,texSubImage2D:be,texSubImage3D:Ct,compressedTexSubImage2D:ft,compressedTexSubImage3D:Mt,scissor:St,viewport:Et,reset:wt}}function Xg(i,t,e,n,s,o,r){const a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Lt,h=new WeakMap,u=new Set;let p;const d=new WeakMap,f=new Set,_=new FinalizationRegistry(L=>f.delete(L));let m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(L,E){return m?new OffscreenCanvas(L,E):Uo("canvas")}function v(L,E,Y){let vt=1;const xt=bt(L);if((xt.width>Y||xt.height>Y)&&(vt=Y/Math.max(xt.width,xt.height)),vt<1)if(typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&L instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&L instanceof ImageBitmap||typeof VideoFrame<"u"&&L instanceof VideoFrame){const St=Math.floor(vt*xt.width),Et=Math.floor(vt*xt.height);p===void 0&&(p=g(St,Et));const rt=E?g(St,Et):p;return rt.width=St,rt.height=Et,rt.getContext("2d").drawImage(L,0,0,St,Et),ne("WebGLRenderer: Texture has been resized from ("+xt.width+"x"+xt.height+") to ("+St+"x"+Et+")."),rt}else return"data"in L&&ne("WebGLRenderer: Image in DataTexture is too big ("+xt.width+"x"+xt.height+")."),L;return L}function S(L){return L.generateMipmaps}function M(L){i.generateMipmap(L)}function b(L){return L.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:L.isWebGL3DRenderTarget?i.TEXTURE_3D:L.isWebGLArrayRenderTarget||L.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function w(L,E,Y,vt,xt,St=!1){if(L!==null){if(i[L]!==void 0)return i[L];ne("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+L+"'")}let Et;vt&&(Et=t.get("EXT_texture_norm16"),Et||ne("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let rt=E;if(E===i.RED&&(Y===i.FLOAT&&(rt=i.R32F),Y===i.HALF_FLOAT&&(rt=i.R16F),Y===i.UNSIGNED_BYTE&&(rt=i.R8),Y===i.UNSIGNED_SHORT&&Et&&(rt=Et.R16_EXT),Y===i.SHORT&&Et&&(rt=Et.R16_SNORM_EXT)),E===i.RED_INTEGER&&(Y===i.UNSIGNED_BYTE&&(rt=i.R8UI),Y===i.UNSIGNED_SHORT&&(rt=i.R16UI),Y===i.UNSIGNED_INT&&(rt=i.R32UI),Y===i.BYTE&&(rt=i.R8I),Y===i.SHORT&&(rt=i.R16I),Y===i.INT&&(rt=i.R32I)),E===i.RG&&(Y===i.FLOAT&&(rt=i.RG32F),Y===i.HALF_FLOAT&&(rt=i.RG16F),Y===i.UNSIGNED_BYTE&&(rt=i.RG8),Y===i.UNSIGNED_SHORT&&Et&&(rt=Et.RG16_EXT),Y===i.SHORT&&Et&&(rt=Et.RG16_SNORM_EXT)),E===i.RG_INTEGER&&(Y===i.UNSIGNED_BYTE&&(rt=i.RG8UI),Y===i.UNSIGNED_SHORT&&(rt=i.RG16UI),Y===i.UNSIGNED_INT&&(rt=i.RG32UI),Y===i.BYTE&&(rt=i.RG8I),Y===i.SHORT&&(rt=i.RG16I),Y===i.INT&&(rt=i.RG32I)),E===i.RGB_INTEGER&&(Y===i.UNSIGNED_BYTE&&(rt=i.RGB8UI),Y===i.UNSIGNED_SHORT&&(rt=i.RGB16UI),Y===i.UNSIGNED_INT&&(rt=i.RGB32UI),Y===i.BYTE&&(rt=i.RGB8I),Y===i.SHORT&&(rt=i.RGB16I),Y===i.INT&&(rt=i.RGB32I)),E===i.RGBA_INTEGER&&(Y===i.UNSIGNED_BYTE&&(rt=i.RGBA8UI),Y===i.UNSIGNED_SHORT&&(rt=i.RGBA16UI),Y===i.UNSIGNED_INT&&(rt=i.RGBA32UI),Y===i.BYTE&&(rt=i.RGBA8I),Y===i.SHORT&&(rt=i.RGBA16I),Y===i.INT&&(rt=i.RGBA32I)),E===i.RGB&&(Y===i.UNSIGNED_SHORT&&Et&&(rt=Et.RGB16_EXT),Y===i.SHORT&&Et&&(rt=Et.RGB16_SNORM_EXT),Y===i.UNSIGNED_INT_5_9_9_9_REV&&(rt=i.RGB9_E5),Y===i.UNSIGNED_INT_10F_11F_11F_REV&&(rt=i.R11F_G11F_B10F)),E===i.RGBA){const ct=St?No:ve.getTransfer(xt);Y===i.FLOAT&&(rt=i.RGBA32F),Y===i.HALF_FLOAT&&(rt=i.RGBA16F),Y===i.UNSIGNED_BYTE&&(rt=ct===Pe?i.SRGB8_ALPHA8:i.RGBA8),Y===i.UNSIGNED_SHORT&&Et&&(rt=Et.RGBA16_EXT),Y===i.SHORT&&Et&&(rt=Et.RGBA16_SNORM_EXT),Y===i.UNSIGNED_SHORT_4_4_4_4&&(rt=i.RGBA4),Y===i.UNSIGNED_SHORT_5_5_5_1&&(rt=i.RGB5_A1)}return(rt===i.R16F||rt===i.R32F||rt===i.RG16F||rt===i.RG32F||rt===i.RGBA16F||rt===i.RGBA32F)&&t.get("EXT_color_buffer_float"),rt}function x(L,E){let Y;return L?E===null||E===Bn||E===is?Y=i.DEPTH24_STENCIL8:E===Cn?Y=i.DEPTH32F_STENCIL8:E===Ds&&(Y=i.DEPTH24_STENCIL8,ne("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):E===null||E===Bn||E===is?Y=i.DEPTH_COMPONENT24:E===Cn?Y=i.DEPTH_COMPONENT32F:E===Ds&&(Y=i.DEPTH_COMPONENT16),Y}function y(L,E){return S(L)===!0||L.isFramebufferTexture&&L.minFilter!==Qe&&L.minFilter!==cn?Math.log2(Math.max(E.width,E.height))+1:L.mipmaps.length>0?L.mipmaps.length:L.isCompressedTexture&&Array.isArray(L.image)?E.mipmaps.length:1}function T(L){const E=new WeakRef(L);n.get(L).__ref=E,f.add(E),_.register(L,E,E)}function A(L){const E=n.get(L).__ref;E!==void 0&&(f.delete(E),_.unregister(E))}function C(L){U(L.target)}function I(L){P(L.target)}function U(L){L.removeEventListener("dispose",C),A(L),k(L),L.isVideoTexture&&h.delete(L),L.isHTMLTexture&&u.delete(L)}function P(L){L.removeEventListener("dispose",I),A(L),X(L)}function D(){for(const L of f){const E=L.deref();E!==void 0&&(E.isRenderTarget===!0?P(E):U(E))}f.clear(),u.clear()}function k(L){const E=n.get(L);if(E.__webglInit===void 0)return;const Y=L.source,vt=d.get(Y);if(vt){const xt=vt[E.__cacheKey];xt.usedTimes--,xt.usedTimes===0&&N(L),Object.keys(vt).length===0&&d.delete(Y)}n.remove(L)}function N(L){const E=n.get(L);i.deleteTexture(E.__webglTexture);const Y=L.source,vt=d.get(Y);delete vt[E.__cacheKey],r.memory.textures--}function X(L){const E=n.get(L);E.__depthDisposeCallback&&E.__depthDisposeCallback();const Y=L.depthTexture;if(Y&&Y.renderTarget===L&&U(Y),L.isWebGLCubeRenderTarget)for(let xt=0;xt<6;xt++){if(Array.isArray(E.__webglFramebuffer[xt]))for(let St=0;St<E.__webglFramebuffer[xt].length;St++)i.deleteFramebuffer(E.__webglFramebuffer[xt][St]);else i.deleteFramebuffer(E.__webglFramebuffer[xt]);E.__webglDepthbuffer&&i.deleteRenderbuffer(E.__webglDepthbuffer[xt])}else{if(Array.isArray(E.__webglFramebuffer))for(let xt=0;xt<E.__webglFramebuffer.length;xt++)i.deleteFramebuffer(E.__webglFramebuffer[xt]);else i.deleteFramebuffer(E.__webglFramebuffer);if(E.__webglDepthbuffer&&i.deleteRenderbuffer(E.__webglDepthbuffer),E.__webglMultisampledFramebuffer&&i.deleteFramebuffer(E.__webglMultisampledFramebuffer),E.__webglColorRenderbuffer)for(let xt=0;xt<E.__webglColorRenderbuffer.length;xt++)E.__webglColorRenderbuffer[xt]&&i.deleteRenderbuffer(E.__webglColorRenderbuffer[xt]);E.__webglDepthRenderbuffer&&i.deleteRenderbuffer(E.__webglDepthRenderbuffer)}const vt=L.textures;for(let xt=0,St=vt.length;xt<St;xt++){const Et=n.get(vt[xt]);Et.__webglTexture&&(i.deleteTexture(Et.__webglTexture),r.memory.textures--),n.remove(vt[xt])}n.remove(L)}let F=0;function V(){F=0}function W(){return F}function J(L){F=L}function mt(){const L=F;return L>=s.maxTextures&&ne("WebGLTextures: Trying to use "+(L+1)+" texture units while this GPU supports only "+s.maxTextures),F+=1,L}function q(L){const E=[];return E.push(L.wrapS),E.push(L.wrapT),E.push(L.wrapR||0),E.push(L.magFilter),E.push(L.minFilter),E.push(L.anisotropy),E.push(L.internalFormat),E.push(L.format),E.push(L.type),E.push(L.generateMipmaps),E.push(L.mipmapsAutoUpdate),E.push(L.premultiplyAlpha),E.push(L.flipY),E.push(L.unpackAlignment),E.push(L.colorSpace),E.join()}function ut(L,E){const Y=n.get(L);if(L.isVideoTexture&&ft(L),L.isRenderTargetTexture===!1&&L.isExternalTexture!==!0&&L.version>0&&Y.__version!==L.version){const vt=L.image;if(vt===null)ne("WebGLRenderer: Texture marked for update but no image data found.");else if(vt.complete===!1)ne("WebGLRenderer: Texture marked for update but image is incomplete");else{K(Y,L,E);return}}else L.isExternalTexture&&(Y.__webglTexture=L.sourceTexture?L.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,Y.__webglTexture,i.TEXTURE0+E)}function st(L,E){const Y=n.get(L);if(L.isRenderTargetTexture===!1&&L.version>0&&Y.__version!==L.version){K(Y,L,E);return}else L.isExternalTexture&&(Y.__webglTexture=L.sourceTexture?L.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,Y.__webglTexture,i.TEXTURE0+E)}function _t(L,E){const Y=n.get(L);if(L.isRenderTargetTexture===!1&&L.version>0&&Y.__version!==L.version){K(Y,L,E);return}e.bindTexture(i.TEXTURE_3D,Y.__webglTexture,i.TEXTURE0+E)}function $(L,E){const Y=n.get(L);if(L.version>0&&Y.__version!==L.version){it(Y,L,E);return}e.bindTexture(i.TEXTURE_CUBE_MAP,Y.__webglTexture,i.TEXTURE0+E)}const et={[Is]:i.REPEAT,[Fn]:i.CLAMP_TO_EDGE,[Gr]:i.MIRRORED_REPEAT},ht={[Qe]:i.NEAREST,[Pu]:i.NEAREST_MIPMAP_NEAREST,[Xs]:i.NEAREST_MIPMAP_LINEAR,[cn]:i.LINEAR,[Zo]:i.LINEAR_MIPMAP_NEAREST,[ui]:i.LINEAR_MIPMAP_LINEAR},lt={[ku]:i.NEVER,[sh]:i.ALWAYS,[Nu]:i.LESS,[nh]:i.LEQUAL,[Uu]:i.EQUAL,[ih]:i.GEQUAL,[Fu]:i.GREATER,[Ou]:i.NOTEQUAL};function gt(L,E){if(E.type===Cn&&t.has("OES_texture_float_linear")===!1&&(E.magFilter===cn||E.magFilter===Zo||E.magFilter===Xs||E.magFilter===ui||E.minFilter===cn||E.minFilter===Zo||E.minFilter===Xs||E.minFilter===ui)&&ne("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(L,i.TEXTURE_WRAP_S,et[E.wrapS]),i.texParameteri(L,i.TEXTURE_WRAP_T,et[E.wrapT]),(L===i.TEXTURE_3D||L===i.TEXTURE_2D_ARRAY)&&i.texParameteri(L,i.TEXTURE_WRAP_R,et[E.wrapR]),i.texParameteri(L,i.TEXTURE_MAG_FILTER,ht[E.magFilter]),i.texParameteri(L,i.TEXTURE_MIN_FILTER,ht[E.minFilter]),E.compareFunction&&(i.texParameteri(L,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(L,i.TEXTURE_COMPARE_FUNC,lt[E.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(E.magFilter===Qe||E.minFilter!==Xs&&E.minFilter!==ui||E.type===Cn&&t.has("OES_texture_float_linear")===!1)return;if(E.anisotropy>1||n.get(E).__currentAnisotropy){const Y=t.get("EXT_texture_filter_anisotropic");i.texParameterf(L,Y.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(E.anisotropy,s.getMaxAnisotropy())),n.get(E).__currentAnisotropy=E.anisotropy}}}function dt(L,E){let Y=!1;L.__webglInit===void 0&&(L.__webglInit=!0,E.addEventListener("dispose",C),T(E));const vt=E.source;let xt=d.get(vt);xt===void 0&&(xt={},d.set(vt,xt));const St=q(E);if(St!==L.__cacheKey){xt[St]===void 0&&(xt[St]={texture:i.createTexture(),usedTimes:0},r.memory.textures++,Y=!0),xt[St].usedTimes++;const Et=xt[L.__cacheKey];Et!==void 0&&(xt[L.__cacheKey].usedTimes--,Et.usedTimes===0&&N(E)),L.__cacheKey=St,L.__webglTexture=xt[St].texture}return Y}function G(L,E,Y){return Math.floor(Math.floor(L/Y)/E)}function tt(L,E,Y,vt){const St=L.updateRanges;if(St.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,E.width,E.height,Y,vt,E.data);else{St.sort((O,pt)=>O.start-pt.start);let Et=0;for(let O=1;O<St.length;O++){const pt=St[Et],at=St[O],It=pt.start+pt.count,Rt=G(at.start,E.width,4),Pt=G(pt.start,E.width,4);at.start<=It+1&&Rt===Pt&&G(at.start+at.count-1,E.width,4)===Rt?pt.count=Math.max(pt.count,at.start+at.count-pt.start):(++Et,St[Et]=at)}St.length=Et+1;const rt=e.getParameter(i.UNPACK_ROW_LENGTH),ct=e.getParameter(i.UNPACK_SKIP_PIXELS),wt=e.getParameter(i.UNPACK_SKIP_ROWS);e.pixelStorei(i.UNPACK_ROW_LENGTH,E.width);for(let O=0,pt=St.length;O<pt;O++){const at=St[O],It=Math.floor(at.start/4),Rt=Math.ceil(at.count/4),Pt=It%E.width,Kt=Math.floor(It/E.width),de=Rt,Tt=1;e.pixelStorei(i.UNPACK_SKIP_PIXELS,Pt),e.pixelStorei(i.UNPACK_SKIP_ROWS,Kt),e.texSubImage2D(i.TEXTURE_2D,0,Pt,Kt,de,Tt,Y,vt,E.data)}L.clearUpdateRanges(),e.pixelStorei(i.UNPACK_ROW_LENGTH,rt),e.pixelStorei(i.UNPACK_SKIP_PIXELS,ct),e.pixelStorei(i.UNPACK_SKIP_ROWS,wt)}}function K(L,E,Y){let vt=i.TEXTURE_2D;(E.isDataArrayTexture||E.isCompressedArrayTexture)&&(vt=i.TEXTURE_2D_ARRAY),E.isData3DTexture&&(vt=i.TEXTURE_3D);const xt=dt(L,E),St=E.source;e.bindTexture(vt,L.__webglTexture,i.TEXTURE0+Y);const Et=n.get(St);if(St.version!==Et.__version||xt===!0){if(e.activeTexture(i.TEXTURE0+Y),(typeof ImageBitmap<"u"&&E.image instanceof ImageBitmap)===!1){const Tt=ve.getPrimaries(ve.workingColorSpace),Jt=E.colorSpace===hi?null:ve.getPrimaries(E.colorSpace),he=E.colorSpace===hi||Tt===Jt?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,E.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,he)}e.pixelStorei(i.UNPACK_ALIGNMENT,E.unpackAlignment);let ct=v(E.image,!1,s.maxTextureSize);ct=Mt(E,ct);const wt=o.convert(E.format,E.colorSpace),O=o.convert(E.type);let pt=w(E.internalFormat,wt,O,E.normalized,E.colorSpace,E.isVideoTexture);gt(vt,E);let at;const It=E.mipmaps,Rt=E.isVideoTexture!==!0,Pt=Et.__version===void 0||xt===!0,Kt=St.dataReady,de=y(E,ct);if(E.isDepthTexture)pt=x(E.format===di,E.type),Pt&&(Rt?e.texStorage2D(i.TEXTURE_2D,1,pt,ct.width,ct.height):e.texImage2D(i.TEXTURE_2D,0,pt,ct.width,ct.height,0,wt,O,null));else if(E.isDataTexture)if(It.length>0){Rt&&Pt&&e.texStorage2D(i.TEXTURE_2D,de,pt,It[0].width,It[0].height);for(let Tt=0,Jt=It.length;Tt<Jt;Tt++)at=It[Tt],Rt?Kt&&e.texSubImage2D(i.TEXTURE_2D,Tt,0,0,at.width,at.height,wt,O,at.data):e.texImage2D(i.TEXTURE_2D,Tt,pt,at.width,at.height,0,wt,O,at.data);E.generateMipmaps=!1}else Rt?(Pt&&e.texStorage2D(i.TEXTURE_2D,de,pt,ct.width,ct.height),Kt&&tt(E,ct,wt,O)):e.texImage2D(i.TEXTURE_2D,0,pt,ct.width,ct.height,0,wt,O,ct.data);else if(E.isCompressedTexture)if(E.isCompressedArrayTexture){Rt&&Pt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,de,pt,It[0].width,It[0].height,ct.depth);for(let Tt=0,Jt=It.length;Tt<Jt;Tt++)if(at=It[Tt],E.format!==Pn)if(wt!==null)if(Rt){if(Kt)if(E.layerUpdates.size>0){const he=Jl(at.width,at.height,E.format,E.type);for(const Ft of E.layerUpdates){const Ce=at.data.subarray(Ft*he/at.data.BYTES_PER_ELEMENT,(Ft+1)*he/at.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,Tt,0,0,Ft,at.width,at.height,1,wt,Ce)}}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,Tt,0,0,0,at.width,at.height,ct.depth,wt,at.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,Tt,pt,at.width,at.height,ct.depth,0,at.data,0,0);else ne("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Rt?Kt&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,Tt,0,0,0,at.width,at.height,ct.depth,wt,O,at.data):e.texImage3D(i.TEXTURE_2D_ARRAY,Tt,pt,at.width,at.height,ct.depth,0,wt,O,at.data);E.layerUpdates.size>0&&E.clearLayerUpdates()}else{Rt&&Pt&&e.texStorage2D(i.TEXTURE_2D,de,pt,It[0].width,It[0].height);for(let Tt=0,Jt=It.length;Tt<Jt;Tt++)at=It[Tt],E.format!==Pn?wt!==null?Rt?Kt&&e.compressedTexSubImage2D(i.TEXTURE_2D,Tt,0,0,at.width,at.height,wt,at.data):e.compressedTexImage2D(i.TEXTURE_2D,Tt,pt,at.width,at.height,0,at.data):ne("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Rt?Kt&&e.texSubImage2D(i.TEXTURE_2D,Tt,0,0,at.width,at.height,wt,O,at.data):e.texImage2D(i.TEXTURE_2D,Tt,pt,at.width,at.height,0,wt,O,at.data)}else if(E.isDataArrayTexture)if(Rt){if(Pt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,de,pt,ct.width,ct.height,ct.depth),Kt)if(E.layerUpdates.size>0){const Tt=Jl(ct.width,ct.height,E.format,E.type);for(const Jt of E.layerUpdates){const he=ct.data.subarray(Jt*Tt/ct.data.BYTES_PER_ELEMENT,(Jt+1)*Tt/ct.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Jt,ct.width,ct.height,1,wt,O,he)}E.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,ct.width,ct.height,ct.depth,wt,O,ct.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,pt,ct.width,ct.height,ct.depth,0,wt,O,ct.data);else if(E.isData3DTexture)Rt?(Pt&&e.texStorage3D(i.TEXTURE_3D,de,pt,ct.width,ct.height,ct.depth),Kt&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,ct.width,ct.height,ct.depth,wt,O,ct.data)):e.texImage3D(i.TEXTURE_3D,0,pt,ct.width,ct.height,ct.depth,0,wt,O,ct.data);else if(E.isFramebufferTexture){if(Pt)if(Rt)e.texStorage2D(i.TEXTURE_2D,de,pt,ct.width,ct.height);else{let Tt=ct.width,Jt=ct.height;for(let he=0;he<de;he++)e.texImage2D(i.TEXTURE_2D,he,pt,Tt,Jt,0,wt,O,null),Tt>>=1,Jt>>=1}}else if(E.isHTMLTexture){if("texElementImage2D"in i){const Tt=i.canvas;if(Tt.hasAttribute("layoutsubtree")||Tt.setAttribute("layoutsubtree","true"),ct.parentNode!==Tt){Tt.appendChild(ct),u.add(E),Tt.onpaint=Jt=>{const he=Jt.changedElements;for(const Ft of u)he.includes(Ft.image)&&(Ft.needsUpdate=!0)},Tt.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,ct);else{const he=i.RGBA,Ft=i.RGBA,Ce=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,he,Ft,Ce,ct)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(It.length>0){if(Rt&&Pt){const Tt=bt(It[0]);e.texStorage2D(i.TEXTURE_2D,de,pt,Tt.width,Tt.height)}for(let Tt=0,Jt=It.length;Tt<Jt;Tt++)at=It[Tt],Rt?Kt&&e.texSubImage2D(i.TEXTURE_2D,Tt,0,0,wt,O,at):e.texImage2D(i.TEXTURE_2D,Tt,pt,wt,O,at);E.generateMipmaps=!1}else if(Rt){if(Pt){const Tt=bt(ct);e.texStorage2D(i.TEXTURE_2D,de,pt,Tt.width,Tt.height)}Kt&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,wt,O,ct)}else e.texImage2D(i.TEXTURE_2D,0,pt,wt,O,ct);S(E)&&E.mipmapsAutoUpdate===!0&&M(vt),Et.__version=St.version,E.onUpdate&&E.onUpdate(E)}L.__version=E.version}function it(L,E,Y){if(E.image.length!==6)return;const vt=dt(L,E),xt=E.source;e.bindTexture(i.TEXTURE_CUBE_MAP,L.__webglTexture,i.TEXTURE0+Y);const St=n.get(xt);if(xt.version!==St.__version||vt===!0){e.activeTexture(i.TEXTURE0+Y);const Et=ve.getPrimaries(ve.workingColorSpace),rt=E.colorSpace===hi?null:ve.getPrimaries(E.colorSpace),ct=E.colorSpace===hi||Et===rt?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,E.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),e.pixelStorei(i.UNPACK_ALIGNMENT,E.unpackAlignment),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ct);const wt=E.isCompressedTexture||E.image[0].isCompressedTexture,O=E.image[0]&&E.image[0].isDataTexture,pt=[];for(let Ft=0;Ft<6;Ft++)!wt&&!O?pt[Ft]=v(E.image[Ft],!0,s.maxCubemapSize):pt[Ft]=O?E.image[Ft].image:E.image[Ft],pt[Ft]=Mt(E,pt[Ft]);const at=pt[0],It=o.convert(E.format,E.colorSpace),Rt=o.convert(E.type);let Pt=w(E.internalFormat,It,Rt,E.normalized,E.colorSpace);const Kt=E.isVideoTexture!==!0,de=St.__version===void 0||vt===!0,Tt=xt.dataReady;let Jt=y(E,at);gt(i.TEXTURE_CUBE_MAP,E);let he;if(E.isDepthTexture){if(Pt=x(E.format===di,E.type),de)if(Kt)e.texStorage2D(i.TEXTURE_CUBE_MAP,1,Pt,at.width,at.height);else for(let Ft=0;Ft<6;Ft++)e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ft,0,Pt,at.width,at.height,0,It,Rt,null)}else if(wt){Kt&&de&&e.texStorage2D(i.TEXTURE_CUBE_MAP,Jt,Pt,at.width,at.height);for(let Ft=0;Ft<6;Ft++){he=pt[Ft].mipmaps;for(let Ce=0;Ce<he.length;Ce++){const Ze=he[Ce];E.format!==Pn?It!==null?Kt?Tt&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ft,Ce,0,0,Ze.width,Ze.height,It,Ze.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ft,Ce,Pt,Ze.width,Ze.height,0,Ze.data):ne("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Kt?Tt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ft,Ce,0,0,Ze.width,Ze.height,It,Rt,Ze.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ft,Ce,Pt,Ze.width,Ze.height,0,It,Rt,Ze.data)}}}else{if(he=E.mipmaps,Kt&&de){he.length>0&&Jt++;const Ft=bt(pt[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,Jt,Pt,Ft.width,Ft.height)}for(let Ft=0;Ft<6;Ft++)if(O){Kt?Tt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ft,0,0,0,pt[Ft].width,pt[Ft].height,It,Rt,pt[Ft].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ft,0,Pt,pt[Ft].width,pt[Ft].height,0,It,Rt,pt[Ft].data);for(let Ce=0;Ce<he.length;Ce++){const ti=he[Ce].image[Ft].image;Kt?Tt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ft,Ce+1,0,0,ti.width,ti.height,It,Rt,ti.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ft,Ce+1,Pt,ti.width,ti.height,0,It,Rt,ti.data)}}else{Kt?Tt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ft,0,0,0,It,Rt,pt[Ft]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ft,0,Pt,It,Rt,pt[Ft]);for(let Ce=0;Ce<he.length;Ce++){const Ze=he[Ce];Kt?Tt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ft,Ce+1,0,0,It,Rt,Ze.image[Ft]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ft,Ce+1,Pt,It,Rt,Ze.image[Ft])}}}S(E)&&E.mipmapsAutoUpdate===!0&&M(i.TEXTURE_CUBE_MAP),St.__version=xt.version,E.onUpdate&&E.onUpdate(E)}L.__version=E.version}function ot(L,E,Y,vt,xt,St){const Et=o.convert(Y.format,Y.colorSpace),rt=o.convert(Y.type),ct=w(Y.internalFormat,Et,rt,Y.normalized,Y.colorSpace),wt=n.get(E),O=n.get(Y);if(O.__renderTarget=E,!wt.__hasExternalTextures){const pt=Math.max(1,E.width>>St),at=Math.max(1,E.height>>St);xt===i.TEXTURE_3D||xt===i.TEXTURE_2D_ARRAY?e.texImage3D(xt,St,ct,pt,at,E.depth,0,Et,rt,null):e.texImage2D(xt,St,ct,pt,at,0,Et,rt,null)}e.bindFramebuffer(i.FRAMEBUFFER,L),Ct(E)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,vt,xt,O.__webglTexture,0,be(E)):(xt===i.TEXTURE_2D||xt>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&xt<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,vt,xt,O.__webglTexture,St),e.bindFramebuffer(i.FRAMEBUFFER,null)}function At(L,E,Y){if(i.bindRenderbuffer(i.RENDERBUFFER,L),E.depthBuffer){const vt=E.depthTexture,xt=vt&&vt.isDepthTexture?vt.type:null,St=x(E.stencilBuffer,xt),Et=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;Ct(E)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,be(E),St,E.width,E.height):Y?i.renderbufferStorageMultisample(i.RENDERBUFFER,be(E),St,E.width,E.height):i.renderbufferStorage(i.RENDERBUFFER,St,E.width,E.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Et,i.RENDERBUFFER,L)}else{const vt=E.textures;for(let xt=0;xt<vt.length;xt++){const St=vt[xt],Et=o.convert(St.format,St.colorSpace),rt=o.convert(St.type),ct=w(St.internalFormat,Et,rt,St.normalized,St.colorSpace);Ct(E)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,be(E),ct,E.width,E.height):Y?i.renderbufferStorageMultisample(i.RENDERBUFFER,be(E),ct,E.width,E.height):i.renderbufferStorage(i.RENDERBUFFER,ct,E.width,E.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function yt(L,E,Y){const vt=E.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,L),!(E.depthTexture&&E.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const xt=n.get(E.depthTexture);xt.__renderTarget=E;const St=vt?E.depthTexture.image[0]:E.depthTexture.image;(!xt.__webglTexture||St.width!==E.width||St.height!==E.height)&&(St.width=E.width,St.height=E.height,E.depthTexture.needsUpdate=!0),vt?$(E.depthTexture,0):ut(E.depthTexture,0);const Et=xt.__webglTexture,rt=be(E),ct=vt?i.TEXTURE_CUBE_MAP_POSITIVE_X+Y:i.TEXTURE_2D,wt=E.depthTexture.format===di?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(E.depthTexture.format===fi)Ct(E)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,wt,ct,Et,0,rt):i.framebufferTexture2D(i.FRAMEBUFFER,wt,ct,Et,0);else if(E.depthTexture.format===di)Ct(E)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,wt,ct,Et,0,rt):i.framebufferTexture2D(i.FRAMEBUFFER,wt,ct,Et,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Wt(L){const E=n.get(L),Y=L.isWebGLCubeRenderTarget===!0;if(E.__boundDepthTexture!==L.depthTexture){const vt=L.depthTexture;if(E.__depthDisposeCallback&&E.__depthDisposeCallback(),vt){const xt=()=>{delete E.__boundDepthTexture,delete E.__depthDisposeCallback,vt.removeEventListener("dispose",xt)};vt.addEventListener("dispose",xt),E.__depthDisposeCallback=xt}E.__boundDepthTexture=vt}if(L.depthTexture&&!E.__autoAllocateDepthBuffer)if(Y)for(let vt=0;vt<6;vt++)yt(E.__webglFramebuffer[vt],L,vt);else L.texture.mipmaps.length>0?yt(E.__webglFramebuffer[0],L,0):yt(E.__webglFramebuffer,L,0);else if(Y){E.__webglDepthbuffer=[];for(let vt=0;vt<6;vt++)if(e.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer[vt]),E.__webglDepthbuffer[vt]===void 0)E.__webglDepthbuffer[vt]=i.createRenderbuffer(),At(E.__webglDepthbuffer[vt],L,!1);else{const xt=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,St=E.__webglDepthbuffer[vt];i.bindRenderbuffer(i.RENDERBUFFER,St),i.framebufferRenderbuffer(i.FRAMEBUFFER,xt,i.RENDERBUFFER,St)}}else if(L.texture.mipmaps.length>0?e.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer),E.__webglDepthbuffer===void 0)E.__webglDepthbuffer=i.createRenderbuffer(),At(E.__webglDepthbuffer,L,!1);else{const xt=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,St=E.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,St),i.framebufferRenderbuffer(i.FRAMEBUFFER,xt,i.RENDERBUFFER,St)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function ee(L,E,Y){const vt=n.get(L);E!==void 0&&ot(vt.__webglFramebuffer,L,L.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),Y!==void 0&&Wt(L)}function oe(L){const E=L.texture,Y=n.get(L),vt=n.get(E);L.addEventListener("dispose",I),T(L);const xt=L.textures,St=L.isWebGLCubeRenderTarget===!0,Et=xt.length>1;if(Et||(vt.__webglTexture===void 0&&(vt.__webglTexture=i.createTexture()),vt.__version=E.version,r.memory.textures++),St){Y.__webglFramebuffer=[];for(let rt=0;rt<6;rt++)if(E.mipmaps.length>0){Y.__webglFramebuffer[rt]=[];for(let ct=0;ct<E.mipmaps.length;ct++)Y.__webglFramebuffer[rt][ct]=i.createFramebuffer()}else Y.__webglFramebuffer[rt]=i.createFramebuffer()}else{if(E.mipmaps.length>0){Y.__webglFramebuffer=[];for(let rt=0;rt<E.mipmaps.length;rt++)Y.__webglFramebuffer[rt]=i.createFramebuffer()}else Y.__webglFramebuffer=i.createFramebuffer();if(Et)for(let rt=0,ct=xt.length;rt<ct;rt++){const wt=n.get(xt[rt]);wt.__webglTexture===void 0&&(wt.__webglTexture=i.createTexture(),r.memory.textures++)}if(L.samples>0&&Ct(L)===!1){Y.__webglMultisampledFramebuffer=i.createFramebuffer(),Y.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,Y.__webglMultisampledFramebuffer);for(let rt=0;rt<xt.length;rt++){const ct=xt[rt];Y.__webglColorRenderbuffer[rt]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,Y.__webglColorRenderbuffer[rt]);const wt=o.convert(ct.format,ct.colorSpace),O=o.convert(ct.type),pt=w(ct.internalFormat,wt,O,ct.normalized,ct.colorSpace,L.isXRRenderTarget===!0),at=be(L);i.renderbufferStorageMultisample(i.RENDERBUFFER,at,pt,L.width,L.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+rt,i.RENDERBUFFER,Y.__webglColorRenderbuffer[rt])}i.bindRenderbuffer(i.RENDERBUFFER,null),L.depthBuffer&&(Y.__webglDepthRenderbuffer=i.createRenderbuffer(),At(Y.__webglDepthRenderbuffer,L,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(St){e.bindTexture(i.TEXTURE_CUBE_MAP,vt.__webglTexture),gt(i.TEXTURE_CUBE_MAP,E);for(let rt=0;rt<6;rt++)if(E.mipmaps.length>0)for(let ct=0;ct<E.mipmaps.length;ct++)ot(Y.__webglFramebuffer[rt][ct],L,E,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+rt,ct);else ot(Y.__webglFramebuffer[rt],L,E,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+rt,0);S(E)?M(i.TEXTURE_CUBE_MAP):E.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,E.mipmaps.length-1),e.unbindTexture()}else if(Et){for(let rt=0,ct=xt.length;rt<ct;rt++){const wt=xt[rt],O=n.get(wt);let pt=i.TEXTURE_2D;(L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(pt=L.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(pt,O.__webglTexture),gt(pt,wt),ot(Y.__webglFramebuffer,L,wt,i.COLOR_ATTACHMENT0+rt,pt,0),S(wt)&&M(pt)}e.unbindTexture()}else{let rt=i.TEXTURE_2D;if((L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(rt=L.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(rt,vt.__webglTexture),gt(rt,E),E.mipmaps.length>0)for(let ct=0;ct<E.mipmaps.length;ct++)ot(Y.__webglFramebuffer[ct],L,E,i.COLOR_ATTACHMENT0,rt,ct);else ot(Y.__webglFramebuffer,L,E,i.COLOR_ATTACHMENT0,rt,0);S(E)?M(rt):E.mipmaps.length>0&&i.texParameteri(rt,i.TEXTURE_MAX_LEVEL,E.mipmaps.length-1),e.unbindTexture()}L.depthBuffer&&Wt(L)}function B(L){const E=L.textures;for(let Y=0,vt=E.length;Y<vt;Y++){const xt=E[Y];if(S(xt)&&xt.mipmapsAutoUpdate===!0){const St=b(L),Et=n.get(xt).__webglTexture;e.bindTexture(St,Et),M(St),e.unbindTexture()}}}const Se=[];function ie(L){if(L.samples>0){if(Ct(L)===!1){const E=L.textures,Y=L.width,vt=L.height;let xt=i.COLOR_BUFFER_BIT;const St=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Et=n.get(L),rt=E.length>1;if(rt)for(let wt=0;wt<E.length;wt++)e.bindFramebuffer(i.FRAMEBUFFER,Et.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+wt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,Et.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+wt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,Et.__webglMultisampledFramebuffer),L.texture.mipmaps.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Et.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Et.__webglFramebuffer);for(let wt=0;wt<E.length;wt++){if(L.resolveDepthBuffer&&(L.depthBuffer&&(xt|=i.DEPTH_BUFFER_BIT),L.stencilBuffer&&L.resolveStencilBuffer&&(xt|=i.STENCIL_BUFFER_BIT)),rt){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Et.__webglColorRenderbuffer[wt]);const O=n.get(E[wt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,O,0)}i.blitFramebuffer(0,0,Y,vt,0,0,Y,vt,xt,i.NEAREST),l===!0&&(Se.length=0,Se.push(i.COLOR_ATTACHMENT0+wt),L.depthBuffer&&L.storeMultisampledDepthBuffer===!1&&Se.push(St),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Se))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),rt)for(let wt=0;wt<E.length;wt++){e.bindFramebuffer(i.FRAMEBUFFER,Et.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+wt,i.RENDERBUFFER,Et.__webglColorRenderbuffer[wt]);const O=n.get(E[wt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,Et.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+wt,i.TEXTURE_2D,O,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Et.__webglMultisampledFramebuffer)}else if(L.depthBuffer&&L.storeMultisampledDepthBuffer===!1&&l){const E=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[E])}}}function be(L){return Math.min(s.maxSamples,L.samples)}function Ct(L){const E=n.get(L);return L.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&E.__useRenderToTexture!==!1}function ft(L){const E=r.render.frame;h.get(L)!==E&&(h.set(L,E),L.update())}function Mt(L,E){const Y=L.colorSpace,vt=L.format,xt=L.type;return L.isCompressedTexture===!0||L.isVideoTexture===!0||Y!==ko&&Y!==hi&&(ve.getTransfer(Y)===Pe?(vt!==Pn||xt!==xn)&&ne("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):we("WebGLTextures: Unsupported texture color space:",Y)),E}function bt(L){return typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement?(c.width=L.naturalWidth||L.width,c.height=L.naturalHeight||L.height):typeof VideoFrame<"u"&&L instanceof VideoFrame?(c.width=L.displayWidth,c.height=L.displayHeight):(c.width=L.width,c.height=L.height),c}this.allocateTextureUnit=mt,this.resetTextureUnits=V,this.getTextureUnits=W,this.setTextureUnits=J,this.setTexture2D=ut,this.setTexture2DArray=st,this.setTexture3D=_t,this.setTextureCube=$,this.rebindTextures=ee,this.setupRenderTarget=oe,this.updateRenderTargetMipmap=B,this.updateMultisampleRenderTarget=ie,this.setupDepthRenderbuffer=Wt,this.setupFrameBufferTexture=ot,this.useMultisampledRTT=Ct,this.dispose=D}function Yg(i,t){function e(n,s=hi){let o;const r=ve.getTransfer(s);if(n===xn)return i.UNSIGNED_BYTE;if(n===La)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Ia)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Jc)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Qc)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===$c)return i.BYTE;if(n===Kc)return i.SHORT;if(n===Ds)return i.UNSIGNED_SHORT;if(n===Pa)return i.INT;if(n===Bn)return i.UNSIGNED_INT;if(n===Cn)return i.FLOAT;if(n===Gn)return i.HALF_FLOAT;if(n===jc)return i.ALPHA;if(n===th)return i.RGB;if(n===Pn)return i.RGBA;if(n===fi)return i.DEPTH_COMPONENT;if(n===di)return i.DEPTH_STENCIL;if(n===eh)return i.RED;if(n===Da)return i.RED_INTEGER;if(n===Li)return i.RG;if(n===ka)return i.RG_INTEGER;if(n===Na)return i.RGBA_INTEGER;if(n===wo||n===Eo||n===To||n===Ao)if(r===Pe)if(o=t.get("WEBGL_compressed_texture_s3tc_srgb"),o!==null){if(n===wo)return o.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Eo)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===To)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Ao)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(o=t.get("WEBGL_compressed_texture_s3tc"),o!==null){if(n===wo)return o.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Eo)return o.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===To)return o.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Ao)return o.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Hr||n===Vr||n===Wr||n===Xr)if(o=t.get("WEBGL_compressed_texture_pvrtc"),o!==null){if(n===Hr)return o.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Vr)return o.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Wr)return o.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Xr)return o.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Yr||n===qr||n===Zr||n===$r||n===Kr||n===Io||n===Jr)if(o=t.get("WEBGL_compressed_texture_etc"),o!==null){if(n===Yr||n===qr)return r===Pe?o.COMPRESSED_SRGB8_ETC2:o.COMPRESSED_RGB8_ETC2;if(n===Zr)return r===Pe?o.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:o.COMPRESSED_RGBA8_ETC2_EAC;if(n===$r)return o.COMPRESSED_R11_EAC;if(n===Kr)return o.COMPRESSED_SIGNED_R11_EAC;if(n===Io)return o.COMPRESSED_RG11_EAC;if(n===Jr)return o.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Qr||n===jr||n===ta||n===ea||n===na||n===ia||n===sa||n===oa||n===ra||n===aa||n===la||n===ca||n===ha||n===ua)if(o=t.get("WEBGL_compressed_texture_astc"),o!==null){if(n===Qr)return r===Pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:o.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===jr)return r===Pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:o.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===ta)return r===Pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:o.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===ea)return r===Pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:o.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===na)return r===Pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:o.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===ia)return r===Pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:o.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===sa)return r===Pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:o.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===oa)return r===Pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:o.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===ra)return r===Pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:o.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===aa)return r===Pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:o.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===la)return r===Pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:o.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===ca)return r===Pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:o.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===ha)return r===Pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:o.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===ua)return r===Pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:o.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===da||n===fa||n===pa)if(o=t.get("EXT_texture_compression_bptc"),o!==null){if(n===da)return r===Pe?o.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:o.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===fa)return o.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===pa)return o.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===ma||n===ga||n===Do||n===xa)if(o=t.get("EXT_texture_compression_rgtc"),o!==null){if(n===ma)return o.COMPRESSED_RED_RGTC1_EXT;if(n===ga)return o.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Do)return o.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===xa)return o.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===is?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}const qg=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Zg=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class $g{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){const n=new ph(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new ki({vertexShader:qg,fragmentShader:Zg,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Z(new dn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Kg extends Ni{constructor(t,e){super();const n=this;let s=null,o=1,r=null,a="local-floor",l=1,c=null,h=null,u=null,p=null,d=null,f=null;const _=typeof XRWebGLBinding<"u",m=new $g,g={},v=e.getContextAttributes();let S=null,M=null;const b=[],w=[],x=new Lt;let y=null,T=null;const A=new yn;A.viewport=new Le;const C=new yn;C.viewport=new Le;const I=[A,C],U=new lf;let P=null,D=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(q){let ut=b[q];return ut===void 0&&(ut=new ir,b[q]=ut),ut.getTargetRaySpace()},this.getControllerGrip=function(q){let ut=b[q];return ut===void 0&&(ut=new ir,b[q]=ut),ut.getGripSpace()},this.getHand=function(q){let ut=b[q];return ut===void 0&&(ut=new ir,b[q]=ut),ut.getHandSpace()};function k(q){const ut=w.indexOf(q.inputSource);if(ut===-1)return;const st=b[ut];st!==void 0&&(st.update(q.inputSource,q.frame,c||r),st.dispatchEvent({type:q.type,data:q.inputSource}))}function N(){s.removeEventListener("select",k),s.removeEventListener("selectstart",k),s.removeEventListener("selectend",k),s.removeEventListener("squeeze",k),s.removeEventListener("squeezestart",k),s.removeEventListener("squeezeend",k),s.removeEventListener("end",N),s.removeEventListener("inputsourceschange",X);for(let q=0;q<b.length;q++){const ut=w[q];ut!==null&&(w[q]=null,b[q].disconnect(ut))}P=null,D=null,m.reset();for(const q in g)delete g[q];if(t.setRenderTarget(S),d=null,p=null,u=null,s=null,M=null,mt.stop(),n.isPresenting=!1,t.setPixelRatio(y),t.setSize(x.width,x.height,!1),T!==null){const q=T.camera;q.fov=T.fov,q.zoom=T.zoom,q.updateProjectionMatrix(),T=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(q){o=q,n.isPresenting===!0&&ne("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(q){a=q,n.isPresenting===!0&&ne("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||r},this.setReferenceSpace=function(q){c=q},this.getBaseLayer=function(){return p!==null?p:d},this.getBinding=function(){return u===null&&_&&(u=new XRWebGLBinding(s,e)),u},this.getFrame=function(){return f},this.getSession=function(){return s},this.setSession=async function(q){if(s=q,s!==null){if(S=t.getRenderTarget(),s.addEventListener("select",k),s.addEventListener("selectstart",k),s.addEventListener("selectend",k),s.addEventListener("squeeze",k),s.addEventListener("squeezestart",k),s.addEventListener("squeezeend",k),s.addEventListener("end",N),s.addEventListener("inputsourceschange",X),v.xrCompatible!==!0&&await e.makeXRCompatible(),y=t.getPixelRatio(),t.getSize(x),_&&"createProjectionLayer"in XRWebGLBinding.prototype){let st=null,_t=null,$=null;v.depth&&($=v.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,st=v.stencil?di:fi,_t=v.stencil?is:Bn);const et={colorFormat:e.RGBA8,depthFormat:$,scaleFactor:o};u=this.getBinding(),p=u.createProjectionLayer(et),s.updateRenderState({layers:[p]}),t.setPixelRatio(1),t.setSize(p.textureWidth,p.textureHeight,!1),M=new On(p.textureWidth,p.textureHeight,{format:Pn,type:xn,depthTexture:new ss(p.textureWidth,p.textureHeight,_t,void 0,void 0,void 0,void 0,void 0,void 0,st),stencilBuffer:v.stencil,colorSpace:t.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}else{const st={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:o};d=new XRWebGLLayer(s,e,st),s.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),M=new On(d.framebufferWidth,d.framebufferHeight,{format:Pn,type:xn,colorSpace:t.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(l),c=null,r=await s.requestReferenceSpace(a),mt.setContext(s),mt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function X(q){for(let ut=0;ut<q.removed.length;ut++){const st=q.removed[ut],_t=w.indexOf(st);_t>=0&&(w[_t]=null,b[_t].disconnect(st))}for(let ut=0;ut<q.added.length;ut++){const st=q.added[ut];let _t=w.indexOf(st);if(_t===-1){for(let et=0;et<b.length;et++)if(et>=w.length){w.push(st),_t=et;break}else if(w[et]===null){w[et]=st,_t=et;break}if(_t===-1)break}const $=b[_t];$&&$.connect(st)}}function F(q,ut){ut===null?q.matrixWorld.copy(q.matrix):q.matrixWorld.multiplyMatrices(ut.matrixWorld,q.matrix),q.matrixWorldInverse.copy(q.matrixWorld).invert()}this.updateCamera=function(q){if(s===null)return;let ut=q.near,st=q.far;m.texture!==null&&(m.depthNear>0&&(ut=m.depthNear),m.depthFar>0&&(st=m.depthFar)),U.near=C.near=A.near=ut,U.far=C.far=A.far=st,(P!==U.near||D!==U.far)&&(s.updateRenderState({depthNear:U.near,depthFar:U.far}),P=U.near,D=U.far),U.layers.mask=q.layers.mask|6,A.layers.mask=U.layers.mask&-5,C.layers.mask=U.layers.mask&-3;const _t=q.parent,$=U.cameras;F(U,_t);for(let et=0;et<$.length;et++)F($[et],_t);U.projectionMatrix.copy(A.projectionMatrix),U.projectionMatrixInverse.copy(A.projectionMatrixInverse),T===null&&q.isPerspectiveCamera&&(T={camera:q,fov:q.fov,zoom:q.zoom}),V(q,U,_t)};function V(q,ut,st){st===null?q.matrix.copy(ut.matrixWorld):(q.matrix.copy(st.matrixWorld),q.matrix.invert(),q.matrix.multiply(ut.matrixWorld)),q.matrix.decompose(q.position,q.quaternion,q.scale),q.updateMatrixWorld(!0),q.projectionMatrix.copy(ut.projectionMatrix),q.projectionMatrixInverse.copy(ut.projectionMatrixInverse),q.isPerspectiveCamera&&(q.fov=va*2*Math.atan(1/q.projectionMatrix.elements[5]),q.zoom=1)}this.getCamera=function(){return U},this.getFoveation=function(){if(!(p===null&&d===null))return l},this.setFoveation=function(q){l=q,p!==null&&(p.fixedFoveation=q),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=q)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(U)},this.getCameraTexture=function(q){return g[q]};let W=null;function J(q,ut){if(h=ut.getViewerPose(c||r),f=ut,h!==null){const st=h.views;d!==null&&(t.setRenderTargetFramebuffer(M,d.framebuffer),t.setRenderTarget(M));let _t=!1;st.length!==U.cameras.length&&(U.cameras.length=0,_t=!0);for(let lt=0;lt<st.length;lt++){const gt=st[lt];let dt=null;if(d!==null)dt=d.getViewport(gt);else{const tt=u.getViewSubImage(p,gt);dt=tt.viewport,lt===0&&(t.setRenderTargetTextures(M,tt.colorTexture,tt.depthStencilTexture),t.setRenderTarget(M))}let G=I[lt];G===void 0&&(G=new yn,G.layers.enable(lt),G.viewport=new Le,I[lt]=G),G.matrix.fromArray(gt.transform.matrix),G.matrix.decompose(G.position,G.quaternion,G.scale),G.projectionMatrix.fromArray(gt.projectionMatrix),G.projectionMatrixInverse.copy(G.projectionMatrix).invert(),G.viewport.set(dt.x,dt.y,dt.width,dt.height),lt===0&&(U.matrix.copy(G.matrix),U.matrix.decompose(U.position,U.quaternion,U.scale)),_t===!0&&U.cameras.push(G)}const $=s.enabledFeatures;if($&&$.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&_){u=n.getBinding();const lt=u.getDepthInformation(st[0]);lt&&lt.isValid&&lt.texture&&m.init(lt,s.renderState)}if($&&$.includes("camera-access")&&_){t.state.unbindTexture(),u=n.getBinding();for(let lt=0;lt<st.length;lt++){const gt=st[lt].camera;if(gt){let dt=g[gt];dt||(dt=new ph,g[gt]=dt);const G=u.getCameraImage(gt);dt.sourceTexture=G}}}}for(let st=0;st<b.length;st++){const _t=w[st],$=b[st];_t!==null&&$!==void 0&&$.update(_t,ut,c||r)}W&&W(q,ut),ut.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ut}),f=null}const mt=new Ph;mt.setAnimationLoop(J),this.setAnimationLoop=function(q){W=q},this.dispose=function(){}}}const Jg=new ge,Bh=new ae;Bh.set(-1,0,0,0,1,0,0,0,1);function Qg(i,t){function e(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function n(m,g){g.color.getRGB(m.fogColor.value,wh(i)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function s(m,g,v,S,M){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?o(m,g):g.isMeshLambertMaterial?(o(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(o(m,g),u(m,g)):g.isMeshPhongMaterial?(o(m,g),h(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(o(m,g),p(m,g),g.isMeshPhysicalMaterial&&d(m,g,M)):g.isMeshMatcapMaterial?(o(m,g),f(m,g)):g.isMeshDepthMaterial?o(m,g):g.isMeshDistanceMaterial?(o(m,g),_(m,g)):g.isMeshNormalMaterial?o(m,g):g.isLineBasicMaterial?(r(m,g),g.isLineDashedMaterial&&a(m,g)):g.isPointsMaterial?l(m,g,v,S):g.isSpriteMaterial?c(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function o(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,e(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===hn&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,e(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===hn&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,e(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,e(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,e(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);const v=t.get(g),S=v.envMap,M=v.envMapRotation;S&&(m.envMap.value=S,m.envMapRotation.value.setFromMatrix4(Jg.makeRotationFromEuler(M)).transpose(),S.isCubeTexture&&S.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(Bh),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,e(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,e(g.aoMap,m.aoMapTransform))}function r(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform))}function a(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function l(m,g,v,S){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*v,m.scale.value=S*.5,g.map&&(m.map.value=g.map,e(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function c(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function h(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function u(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function p(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,e(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,e(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function d(m,g,v){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,e(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,e(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,e(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,e(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,e(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,e(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===hn&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,e(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,e(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=v.texture,m.transmissionSamplerSize.value.set(v.width,v.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,e(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,e(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,e(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,e(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,e(g.specularIntensityMap,m.specularIntensityMapTransform))}function f(m,g){g.matcap&&(m.matcap.value=g.matcap)}function _(m,g){const v=t.get(g).light;m.referencePosition.value.setFromMatrixPosition(v.matrixWorld),m.nearDistance.value=v.shadow.camera.near,m.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function jg(i,t,e,n){let s={},o={};function r(v,S){const M=S.program;n.uniformBlockBinding(v,M,s[v.id])}function a(v,S){let M=s[v.id];M===void 0&&(f(v),M=l(v),s[v.id]=M,v.addEventListener("dispose",m));const b=S.program;n.updateUBOMapping(v,b);const w=t.render.frame;o[v.id]!==w&&(c(v),o[v.id]=w)}function l(v){const S=i.createBuffer(),M=v.__size,b=v.usage;return i.bindBuffer(i.UNIFORM_BUFFER,S),i.bufferData(i.UNIFORM_BUFFER,M,b),i.bindBuffer(i.UNIFORM_BUFFER,null),S}function c(v){const S=s[v.id],M=v.uniforms,b=v.__cache;i.bindBuffer(i.UNIFORM_BUFFER,S);for(let w=0,x=M.length;w<x;w++){const y=M[w];if(Array.isArray(y))for(let T=0,A=y.length;T<A;T++)h(y[T],w,T,b);else h(y,w,0,b)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(v,S,M,b){if(p(v,S,M,b)===!0){const w=v.__offset,x=v.value;if(Array.isArray(x)){let y=0;for(let T=0;T<x.length;T++){const A=x[T],C=_(A,!0);u(A,v.__data,y),y+=C.storage/Float32Array.BYTES_PER_ELEMENT}}else u(x,v.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,w,v.__data)}}function u(v,S,M){typeof v=="number"||typeof v=="boolean"?S[M]=v:v.isMatrix3?(S[M]=v.elements[0],S[M+1]=v.elements[1],S[M+2]=v.elements[2],S[M+3]=0,S[M+4]=v.elements[3],S[M+5]=v.elements[4],S[M+6]=v.elements[5],S[M+7]=0,S[M+8]=v.elements[6],S[M+9]=v.elements[7],S[M+10]=v.elements[8],S[M+11]=0):ArrayBuffer.isView(v)?S.set(v.subarray(0,S.length-M),M):v.toArray(S,M)}function p(v,S,M,b){const w=v.value,x=S+"_"+M;if(Array.isArray(w)){b[x]===void 0&&(b[x]=[]);const y=b[x];let T=!1;for(let A=0;A<w.length;A++)d(w[A],y,A)===!0&&(T=!0);return T}return d(w,b,x)}function d(v,S,M){if(S[M]===void 0)return typeof v=="number"||typeof v=="boolean"?S[M]=v:ArrayBuffer.isView(v)?S[M]=v.slice():S[M]=v.clone(),!0;{const b=S[M];if(typeof v=="number"||typeof v=="boolean"){if(b!==v)return S[M]=v,!0}else{if(ArrayBuffer.isView(v))return!0;if(b.equals(v)===!1)return b.copy(v),!0}}return!1}function f(v){const S=v.uniforms;let M=0;const b=16;for(let x=0,y=S.length;x<y;x++){const T=Array.isArray(S[x])?S[x]:[S[x]];for(let A=0,C=T.length;A<C;A++){const I=T[A],U=Array.isArray(I.value)?I.value:[I.value],P=Array.isArray(S[x])||Array.isArray(I.value);let D=M;for(let N=0,X=U.length;N<X;N++){const F=U[N],V=_(F,P),W=M%b,J=W%V.boundary,mt=W+J;M+=J,mt!==0&&b-mt<V.storage&&(M+=b-mt),N===0&&(D=M),M+=V.storage}const k=I.type==="int"?Int32Array:I.type==="uint"?Uint32Array:Float32Array;I.__data=new k((M-D)/Float32Array.BYTES_PER_ELEMENT),I.__offset=D}}const w=M%b;return w>0&&(M+=b-w),v.__size=M,v.__cache={},this}function _(v,S){const M={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(M.boundary=4,M.storage=4):v.isVector2?(M.boundary=8,M.storage=8):v.isVector3||v.isColor?(M.boundary=16,M.storage=12):v.isVector4?(M.boundary=16,M.storage=16):v.isMatrix3?(M.boundary=16,M.storage=48):v.isMatrix4?(M.boundary=16,M.storage=64):v.isTexture?ne("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(v)?(M.boundary=16,M.storage=v.byteLength):ne("WebGLRenderer: Unsupported uniform value type.",v),S===!0&&(M.boundary=16,M.storage=Math.ceil(M.storage/16)*16),M}function m(v){const S=v.target;S.removeEventListener("dispose",m),i.deleteBuffer(s[S.id]),delete s[S.id],delete o[S.id]}function g(){for(const v in s)i.deleteBuffer(s[v]);s={},o={}}return{bind:r,update:a,dispose:g}}const t1=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let Dn=null;function e1(){return Dn===null&&(Dn=new Ba(t1,16,16,Li,Gn),Dn.name="DFG_LUT",Dn.minFilter=cn,Dn.magFilter=cn,Dn.wrapS=Fn,Dn.wrapT=Fn,Dn.generateMipmaps=!1,Dn.needsUpdate=!0),Dn}class n1{constructor(t={}){const{canvas:e=Gu(),context:n=null,depth:s=!0,stencil:o=!1,alpha:r=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:p=!1,outputBufferType:d=xn}=t;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=r;const _=d,m=new Set([Na,ka,Da]),g=new Set([xn,Bn,Ds,is,La,Ia]),v=new Uint32Array(4),S=new Int32Array(4),M={textures:[],min:[],max:[],resolution:[]};let b=null,w=null;const x=[],y=[];let T=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Kn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const A=this;let C=!1,I=null,U=null,P=null,D=null;this._outputColorSpace=sn;let k=0,N=0,X=null,F=-1,V=null;const W=new Le,J=new Le;let mt=null;const q=new Gt(0);let ut=0,st=e.width,_t=e.height,$=1,et=null,ht=null;const lt=new Le(0,0,st,_t),gt=new Le(0,0,st,_t);let dt=!1;const G=new Ns,tt=new Ha;let K=!1,it=!1;const ot=new ge,At=new z,yt=new Le,Wt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let ee=!1;function oe(){return X===null?$:1}let B=n;function Se(R,H){return e.getContext(R,H)}let ie,be,Ct,ft,Mt,bt,L,E,Y,vt,xt,St,Et,rt,ct,wt,O,pt,at,It,Rt,Pt,Kt;try{const R={alpha:!0,depth:s,stencil:o,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Ca}`),e.addEventListener("webglcontextlost",Jt,!1),e.addEventListener("webglcontextrestored",he,!1),e.addEventListener("webglcontextcreationerror",Ft,!1),B===null){const H="webgl2";if(B=Se(H,R),B===null)throw Se(H)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}de()}catch(R){throw e.removeEventListener("webglcontextlost",Jt,!1),e.removeEventListener("webglcontextrestored",he,!1),e.removeEventListener("webglcontextcreationerror",Ft,!1),we("WebGLRenderer: "+R.message),R}function de(){ie=new om(B),ie.init(),Rt=new Yg(B,ie),be=new Z0(B,ie,t,Rt),Ct=new Wg(B,ie),be.reversedDepthBuffer&&p&&Ct.buffers.depth.setReversed(!0),U=B.createFramebuffer(),P=B.createFramebuffer(),D=B.createFramebuffer(),ft=new lm(B),Mt=new Pg,bt=new Xg(B,ie,Ct,Mt,be,Rt,ft),L=new sm(A),E=new hf(B),Pt=new Y0(B,E),Y=new rm(B,E,ft,Pt),vt=new hm(B,Y,E,Pt,ft),pt=new cm(B,be,bt),ct=new $0(Mt),xt=new Cg(A,L,ie,be,Pt,ct),St=new Qg(A,Mt),Et=new Ig,rt=new Og(ie),O=new X0(A,L,Ct,vt,f,l),wt=new Vg(A,vt,be),Kt=new jg(B,ft,be,Ct),at=new q0(B,ie,ft),It=new am(B,ie,ft),ft.programs=xt.programs,A.capabilities=be,A.extensions=ie,A.properties=Mt,A.renderLists=Et,A.shadowMap=wt,A.state=Ct,A.info=ft}_!==xn&&(T=new dm(_,e.width,e.height,a,s,o));const Tt=new Kg(A,B);this.xr=Tt,this.getContext=function(){return B},this.getContextAttributes=function(){return B.getContextAttributes()},this.forceContextLoss=function(){const R=ie.get("WEBGL_lose_context");R&&R.loseContext()},this.forceContextRestore=function(){const R=ie.get("WEBGL_lose_context");R&&R.restoreContext()},this.getPixelRatio=function(){return $},this.setPixelRatio=function(R){R!==void 0&&($=R,this.setSize(st,_t,!1))},this.getSize=function(R){return R.set(st,_t)},this.setSize=function(R,H,nt=!0){if(Tt.isPresenting){ne("WebGLRenderer: Can't change size while VR device is presenting.");return}st=R,_t=H,e.width=Math.floor(R*$),e.height=Math.floor(H*$),nt===!0&&(e.style.width=R+"px",e.style.height=H+"px"),T!==null&&T.setSize(e.width,e.height),this.setViewport(0,0,R,H)},this.getDrawingBufferSize=function(R){return R.set(st*$,_t*$).floor()},this.setDrawingBufferSize=function(R,H,nt){st=R,_t=H,$=nt,e.width=Math.floor(R*nt),e.height=Math.floor(H*nt),this.setViewport(0,0,R,H)},this.setEffects=function(R){if(_===xn){we("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(R){for(let H=0;H<R.length;H++)if(R[H].isOutputPass===!0){ne("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}T.setEffects(R||[])},this.getCurrentViewport=function(R){return R.copy(W)},this.getViewport=function(R){return R.copy(lt)},this.setViewport=function(R,H,nt,Q){R.isVector4?lt.set(R.x,R.y,R.z,R.w):lt.set(R,H,nt,Q),Ct.viewport(W.copy(lt).multiplyScalar(oe()).round())},this.getScissor=function(R){return R.copy(gt)},this.setScissor=function(R,H,nt,Q){R.isVector4?gt.set(R.x,R.y,R.z,R.w):gt.set(R,H,nt,Q),Ct.scissor(J.copy(gt).multiplyScalar(oe()).round())},this.getScissorTest=function(){return dt},this.setScissorTest=function(R){Ct.setScissorTest(dt=R)},this.setOpaqueSort=function(R){et=R},this.setTransparentSort=function(R){ht=R},this.getClearColor=function(R){return R.copy(O.getClearColor())},this.setClearColor=function(){O.setClearColor(...arguments)},this.getClearAlpha=function(){return O.getClearAlpha()},this.setClearAlpha=function(){O.setClearAlpha(...arguments)},this.clear=function(R=!0,H=!0,nt=!0){let Q=0;if(R){let j=!1;if(X!==null){const kt=X.texture.format;j=m.has(kt)}if(j){const kt=X.texture.type,Ht=g.has(kt),Dt=O.getClearColor(),zt=O.getClearAlpha(),qt=Dt.r,re=Dt.g,xe=Dt.b;Ht?(v[0]=qt,v[1]=re,v[2]=xe,v[3]=zt,B.clearBufferuiv(B.COLOR,0,v)):(S[0]=qt,S[1]=re,S[2]=xe,S[3]=zt,B.clearBufferiv(B.COLOR,0,S))}else Q|=B.COLOR_BUFFER_BIT}H&&(Q|=B.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),nt&&(Q|=B.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),Q!==0&&B.clear(Q)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(R){R.setRenderer(this),I=R},this.dispose=function(){e.removeEventListener("webglcontextlost",Jt,!1),e.removeEventListener("webglcontextrestored",he,!1),e.removeEventListener("webglcontextcreationerror",Ft,!1),O.dispose(),Et.dispose(),rt.dispose(),bt.dispose(),Mt.dispose(),L.dispose(),vt.dispose(),Y.dispose(),Pt.dispose(),Kt.dispose(),xt.dispose(),Tt.dispose(),Tt.removeEventListener("sessionstart",tl),Tt.removeEventListener("sessionend",el),_i.stop()};function Jt(R){R.preventDefault(),gl("WebGLRenderer: Context Lost."),C=!0}function he(){gl("WebGLRenderer: Context Restored."),C=!1;const R=ft.autoReset,H=wt.enabled,nt=wt.autoUpdate,Q=wt.needsUpdate,j=wt.type;de(),ft.autoReset=R,wt.enabled=H,wt.autoUpdate=nt,wt.needsUpdate=Q,wt.type=j}function Ft(R){we("WebGLRenderer: A WebGL context could not be created. Reason: ",R.statusMessage)}function Ce(R){const H=R.target;H.removeEventListener("dispose",Ce),Ze(H)}function Ze(R){ti(R),Mt.remove(R)}function ti(R){const H=Mt.get(R).programs;H!==void 0&&(H.forEach(function(nt){xt.releaseProgram(nt)}),R.isShaderMaterial&&xt.releaseShaderCache(R))}this.renderBufferDirect=function(R,H,nt,Q,j,kt){H===null&&(H=Wt);const Ht=j.isMesh&&j.matrixWorld.determinantAffine()<0,Dt=iu(R,H,nt,Q,j);Ct.setMaterial(Q,Ht);let zt=nt.index,qt=1;if(Q.wireframe===!0){if(zt=Y.getWireframeAttribute(nt),zt===void 0)return;qt=2}const re=nt.drawRange,xe=nt.attributes.position;let Xt=re.start*qt,_e=(re.start+re.count)*qt;kt!==null&&(Xt=Math.max(Xt,kt.start*qt),_e=Math.min(_e,(kt.start+kt.count)*qt)),zt!==null?(Xt=Math.max(Xt,0),_e=Math.min(_e,zt.count)):xe!=null&&(Xt=Math.max(Xt,0),_e=Math.min(_e,xe.count));const Ge=_e-Xt;if(Ge<0||Ge===1/0)return;Pt.setup(j,Q,Dt,nt,zt);let De,Ie=at;if(zt!==null&&(De=E.get(zt),Ie=It,Ie.setIndex(De)),j.isMesh)Q.wireframe===!0?(Ct.setLineWidth(Q.wireframeLinewidth*oe()),Ie.setMode(B.LINES)):Ie.setMode(B.TRIANGLES);else if(j.isLine){let je=Q.linewidth;je===void 0&&(je=1),Ct.setLineWidth(je*oe()),j.isLineSegments?Ie.setMode(B.LINES):j.isLineLoop?Ie.setMode(B.LINE_LOOP):Ie.setMode(B.LINE_STRIP)}else j.isPoints?Ie.setMode(B.POINTS):j.isSprite&&Ie.setMode(B.TRIANGLES);if(j.isBatchedMesh)if(ie.get("WEBGL_multi_draw"))Ie.renderMultiDraw(j._multiDrawStarts,j._multiDrawCounts,j._multiDrawCount);else{const je=j._multiDrawStarts,Yt=j._multiDrawCounts,rn=j._multiDrawCount,Te=zt?E.get(zt).bytesPerElement:1,vi=Mt.get(Q).currentProgram.getUniforms();for(let tn=0;tn<rn;tn++)vi.setValue(B,"_gl_DrawID",tn),Ie.render(je[tn]/Te,Yt[tn])}else if(j.isInstancedMesh)Ie.renderInstances(Xt,Ge,j.count);else if(nt.isInstancedBufferGeometry){const je=nt._maxInstanceCount!==void 0?nt._maxInstanceCount:1/0,Yt=Math.min(nt.instanceCount,je);Ie.renderInstances(Xt,Ge,Yt)}else Ie.render(Xt,Ge)};function ja(R,H,nt,Q){I!==null&&R.isNodeMaterial&&I.setObject(Q,R),K===!0&&ct.setState(R,nt,!1),R.transparent===!0&&R.side===Me&&R.forceSinglePass===!1?(R.side=hn,R.needsUpdate=!0,cs(R,H,Q),R.side=Pi,R.needsUpdate=!0,cs(R,H,Q),R.side=Me):cs(R,H,Q)}this.compile=function(R,H,nt=null){nt===null&&(nt=R),I!==null&&I.renderStart(R,H,nt),w=rt.get(nt),w.init(H),y.push(w),nt.traverseVisible(function(j){j.isLight&&j.layers.test(H.layers)&&(w.pushLight(j),j.castShadow&&w.pushShadow(j))}),R!==nt&&R.traverseVisible(function(j){j.isLight&&j.layers.test(H.layers)&&(w.pushLight(j),j.castShadow&&w.pushShadow(j))}),w.setupLights(),I!==null&&I.updateLights(w.state.lightsArray),it=this.localClippingEnabled,K=ct.init(this.clippingPlanes,it),K===!0&&ct.setGlobalState(this.clippingPlanes,H),I!==null&&wt.render(w.state.shadowsArray,nt,H);const Q=new Set;return R.traverse(function(j){if(!(j.isMesh||j.isPoints||j.isLine||j.isSprite))return;const kt=j.material;if(kt)if(Array.isArray(kt))for(let Ht=0;Ht<kt.length;Ht++){const Dt=kt[Ht];ja(Dt,nt,H,j),Q.add(Dt)}else ja(kt,nt,H,j),Q.add(kt)}),w=y.pop(),I!==null&&I.renderEnd(),Q},this.compileAsync=function(R,H,nt=null){const Q=this.compile(R,H,nt);return new Promise(j=>{function kt(){if(Q.forEach(function(Ht){const zt=Mt.get(Ht).currentProgram;(zt===void 0||zt.isReady())&&Q.delete(Ht)}),Q.size===0){j(R);return}setTimeout(kt,10)}ie.get("KHR_parallel_shader_compile")!==null?kt():setTimeout(kt,10)})};let Wo=null;function eu(R){Wo&&Wo(R)}function tl(){_i.stop()}function el(){_i.start()}const _i=new Ph;_i.setAnimationLoop(eu),typeof self<"u"&&_i.setContext(self),this.setAnimationLoop=function(R){Wo=R,Tt.setAnimationLoop(R),R===null?_i.stop():_i.start()},Tt.addEventListener("sessionstart",tl),Tt.addEventListener("sessionend",el),this.render=function(R,H){if(H!==void 0&&H.isCamera!==!0){we("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;I!==null&&I.renderStart(R,H);const nt=Tt.enabled===!0&&Tt.isPresenting===!0,Q=T!==null&&(X===null||nt)&&T.begin(A,X);if(R.matrixWorldAutoUpdate===!0&&R.updateMatrixWorld(),H.parent===null&&H.matrixWorldAutoUpdate===!0&&H.updateMatrixWorld(),Tt.enabled===!0&&Tt.isPresenting===!0&&(T===null||T.isCompositing()===!1)&&(Tt.cameraAutoUpdate===!0&&Tt.updateCamera(H),H=Tt.getCamera()),R.isScene===!0&&R.onBeforeRender(A,R,H,X),w=rt.get(R,y.length),w.init(H),w.state.textureUnits=bt.getTextureUnits(),y.push(w),ot.multiplyMatrices(H.projectionMatrix,H.matrixWorldInverse),H.isArrayCamera?tt.setFromArrayCamera(H):G.setFromProjectionMatrix(ot,Ln,H.reversedDepth),it=this.localClippingEnabled,K=ct.init(this.clippingPlanes,it),b=Et.get(R,x.length),b.init(),x.push(b),this.info.render.frame++,Tt.enabled===!0&&Tt.isPresenting===!0){const Ht=A.xr.getDepthSensingMesh();Ht!==null&&Xo(Ht,H,-1/0,A.sortObjects)}Xo(R,H,0,A.sortObjects),b.finish(),I!==null&&I.updateLights(w.state.lightsArray),A.sortObjects===!0&&b.sort(et,ht),ee=Tt.enabled===!1||Tt.isPresenting===!1||Tt.hasDepthSensing()===!1,ee&&O.addToRenderList(b,R),this.info.autoReset===!0&&this.info.reset(),K===!0&&ct.beginShadows();const j=w.state.shadowsArray;if(wt.render(j,R,H),K===!0&&ct.endShadows(),(Q&&T.hasRenderPass())===!1){const Ht=b.opaque,Dt=b.transmissive;if(w.setupLights(),H.isArrayCamera){const zt=H.cameras;if(Dt.length>0)for(let qt=0,re=zt.length;qt<re;qt++){const xe=zt[qt];il(Ht,Dt,R,xe)}ee&&O.render(R);for(let qt=0,re=zt.length;qt<re;qt++){const xe=zt[qt];nl(b,R,xe,xe.viewport)}}else Dt.length>0&&il(Ht,Dt,R,H),ee&&O.render(R),nl(b,R,H)}X!==null&&N===0&&(bt.updateMultisampleRenderTarget(X),bt.updateRenderTargetMipmap(X)),Q&&T.end(A),R.isScene===!0&&R.onAfterRender(A,R,H),Pt.resetDefaultState(),F=-1,V=null,y.pop(),y.length>0?(w=y[y.length-1],bt.setTextureUnits(w.state.textureUnits),K===!0&&ct.setGlobalState(A.clippingPlanes,w.state.camera)):w=null,x.pop(),x.length>0?b=x[x.length-1]:b=null,I!==null&&I.renderEnd()};function Xo(R,H,nt,Q){if(R.visible===!1)return;if(R.layers.test(H.layers)){if(R.isGroup)nt=R.renderOrder;else if(R.isLOD)R.autoUpdate===!0&&R.update(H);else if(R.isLight)w.pushLight(R),R.castShadow&&w.pushShadow(R);else if(R.isSprite){const Ht=H.isArrayCamera?tt:G;if(!R.frustumCulled||R.intersectsFrustum(Ht)){Q&&yt.setFromMatrixPosition(R.matrixWorld).applyMatrix4(ot);const Dt=vt.update(R),zt=R.material;zt.visible&&b.push(R,Dt,zt,nt,yt.z,null,H)}}else if(R.isMesh||R.isLine||R.isPoints){const Ht=H.isArrayCamera?tt:G;if(!R.frustumCulled||R.intersectsFrustum(Ht)){const Dt=vt.update(R),zt=R.material;if(Q&&(R.boundingSphere!==void 0?(R.boundingSphere===null&&R.computeBoundingSphere(),yt.copy(R.boundingSphere.center)):(Dt.boundingSphere===null&&Dt.computeBoundingSphere(),yt.copy(Dt.boundingSphere.center)),yt.applyMatrix4(R.matrixWorld).applyMatrix4(ot)),Array.isArray(zt)){const qt=Dt.groups;for(let re=0,xe=qt.length;re<xe;re++){const Xt=qt[re],_e=zt[Xt.materialIndex];_e&&_e.visible&&b.push(R,Dt,_e,nt,yt.z,Xt,H)}}else zt.visible&&b.push(R,Dt,zt,nt,yt.z,null,H)}}}const kt=R.children;for(let Ht=0,Dt=kt.length;Ht<Dt;Ht++)Xo(kt[Ht],H,nt,Q)}function nl(R,H,nt,Q){const{opaque:j,transmissive:kt,transparent:Ht}=R;w.setupLightsView(nt),K===!0&&ct.setGlobalState(A.clippingPlanes,nt),Q&&Ct.viewport(W.copy(Q)),j.length>0&&Vs(j,H,nt),kt.length>0&&Vs(kt,H,nt),Ht.length>0&&Vs(Ht,H,nt),Ct.buffers.depth.setTest(!0),Ct.buffers.depth.setMask(!0),Ct.buffers.color.setMask(!0),Ct.setPolygonOffset(!1)}function il(R,H,nt,Q){if((nt.isScene===!0?nt.overrideMaterial:null)!==null)return;if(w.state.transmissionRenderTarget[Q.id]===void 0){const Xt=ie.has("EXT_color_buffer_half_float")||ie.has("EXT_color_buffer_float");w.state.transmissionRenderTarget[Q.id]=new On(1,1,{generateMipmaps:!0,type:Xt?Gn:xn,minFilter:ui,samples:Math.max(4,be.samples),stencilBuffer:o,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:ve.workingColorSpace})}const kt=w.state.transmissionRenderTarget[Q.id],Ht=Q.viewport||W;kt.setSize(Ht.z*A.transmissionResolutionScale,Ht.w*A.transmissionResolutionScale);const Dt=A.getRenderTarget(),zt=A.getActiveCubeFace(),qt=A.getActiveMipmapLevel();A.setRenderTarget(kt),A.getClearColor(q),ut=A.getClearAlpha(),ut<1&&A.setClearColor(16777215,.5),A.clear(),ee&&O.render(nt);const re=A.toneMapping;A.toneMapping=Kn;const xe=Q.viewport;if(Q.viewport!==void 0&&(Q.viewport=void 0),w.setupLightsView(Q),K===!0&&ct.setGlobalState(A.clippingPlanes,Q),Vs(R,nt,Q),bt.updateMultisampleRenderTarget(kt),bt.updateRenderTargetMipmap(kt),ie.has("WEBGL_multisampled_render_to_texture")===!1){let Xt=!1;for(let _e=0,Ge=H.length;_e<Ge;_e++){const De=H[_e],{object:Ie,geometry:je,material:Yt,group:rn}=De;if(Yt.side===Me&&Ie.layers.test(Q.layers)){const Te=Yt.side;Yt.side=hn,Yt.needsUpdate=!0,sl(Ie,nt,Q,je,Yt,rn),Yt.side=Te,Yt.needsUpdate=!0,Xt=!0}}Xt===!0&&(bt.updateMultisampleRenderTarget(kt),bt.updateRenderTargetMipmap(kt))}A.setRenderTarget(Dt,zt,qt),A.setClearColor(q,ut),xe!==void 0&&(Q.viewport=xe),A.toneMapping=re}function Vs(R,H,nt){const Q=H.isScene===!0?H.overrideMaterial:null;for(let j=0,kt=R.length;j<kt;j++){const Ht=R[j],{object:Dt,geometry:zt,group:qt}=Ht;let re=Ht.material;re.allowOverride===!0&&Q!==null&&(re=Q),Dt.layers.test(nt.layers)&&sl(Dt,H,nt,zt,re,qt)}}function sl(R,H,nt,Q,j,kt){I!==null&&j.isNodeMaterial&&I.setObject(R,j),R.onBeforeRender(A,H,nt,Q,j,kt),R.modelViewMatrix.multiplyMatrices(nt.matrixWorldInverse,R.matrixWorld),R.normalMatrix.getNormalMatrix(R.modelViewMatrix),j.onBeforeRender(A,H,nt,Q,R,kt),j.transparent===!0&&j.side===Me&&j.forceSinglePass===!1?(j.side=hn,j.needsUpdate=!0,A.renderBufferDirect(nt,H,Q,j,R,kt),j.side=Pi,j.needsUpdate=!0,A.renderBufferDirect(nt,H,Q,j,R,kt),j.side=Me):A.renderBufferDirect(nt,H,Q,j,R,kt),R.onAfterRender(A,H,nt,Q,j,kt)}function ol(R){let H=0;for(const nt of R)nt.texture!==null&&H++;return H}function cs(R,H,nt){H.isScene!==!0&&(H=Wt);const Q=Mt.get(R),j=w.state.lights,kt=w.state.shadowsArray,Ht=j.state.version,Dt=xt.getParameters(R,j.state,kt,H,nt,w.state.lightProbeGridArray),zt=xt.getProgramCacheKey(Dt);let qt=Q.programs;Q.environment=R.isMeshStandardMaterial||R.isMeshLambertMaterial||R.isMeshPhongMaterial?H.environment:null,Q.fog=H.fog;const re=R.isMeshStandardMaterial||R.isMeshLambertMaterial&&!R.envMap||R.isMeshPhongMaterial&&!R.envMap;Q.envMap=L.get(R.envMap||Q.environment,re),Q.envMapRotation=Q.environment!==null&&R.envMap===null?H.environmentRotation:R.envMapRotation,qt===void 0&&(R.addEventListener("dispose",Ce),qt=new Map,Q.programs=qt,Q.programVariants=new Map);let xe=qt.get(zt);if(xe!==void 0){if(Q.currentProgram===xe&&Q.lightsStateVersion===Ht)return al(R,Dt),xe}else Dt.uniforms=xt.getUniforms(R),I!==null&&R.isNodeMaterial&&I.build(R,nt,Dt),R.onBeforeCompile(Dt,A),xe=xt.acquireProgram(Dt,zt),qt.set(zt,xe),Q.uniforms=Dt.uniforms;const Xt=Q.uniforms;return(!R.isShaderMaterial&&!R.isRawShaderMaterial||R.clipping===!0)&&(Xt.clippingPlanes=ct.uniform),al(R,Dt),Q.needsLights=ou(R),Q.lightsStateVersion=Ht,Q.needsLights&&(Xt.ambientLightColor.value=j.state.ambient,Xt.lightProbe.value=j.state.probe,Xt.sunLights.value=j.state.sun,Xt.sunLightShadows.value=j.state.sunShadow,Xt.directionalLights.value=j.state.directional,Xt.directionalLightShadows.value=j.state.directionalShadow,Xt.spotLights.value=j.state.spot,Xt.spotLightShadows.value=j.state.spotShadow,Xt.rectAreaLights.value=j.state.rectArea,Xt.ltc_1.value=j.state.rectAreaLTC1,Xt.ltc_2.value=j.state.rectAreaLTC2,Xt.pointLights.value=j.state.point,Xt.pointLightShadows.value=j.state.pointShadow,Xt.hemisphereLights.value=j.state.hemi,Xt.sunShadowMatrix.value=j.state.sunShadowMatrix,Xt.sunShadowCascade.value=j.state.sunShadowCascade,Xt.directionalShadowMatrix.value=j.state.directionalShadowMatrix,Xt.spotLightMatrix.value=j.state.spotLightMatrix,Xt.spotLightMap.value=j.state.spotLightMap,Xt.pointShadowMatrix.value=j.state.pointShadowMatrix),Q.numLightProbeGrids=ol(w.state.lightProbeGridArray),Q.currentProgram=xe,Q.uniformsList=null,xe}function nu(R,H,nt,Q,j){const kt=Mt.get(R),Ht=kt.currentProgram.id+","+Q+","+j;let Dt=kt.programVariants.get(Ht);return Dt===void 0?(Dt=cs(R,H,nt),kt.programVariants.set(Ht,Dt)):(kt.currentProgram=Dt,kt.uniformsList=null,kt.outputColorSpace=Q,kt.toneMapping=j),Dt}function rl(R){if(R.uniformsList===null){const H=R.currentProgram.getUniforms();R.uniformsList=Co.seqWithValue(H.seq,R.uniforms)}return R.uniformsList}function al(R,H){const nt=Mt.get(R);nt.outputColorSpace=H.outputColorSpace,nt.batching=H.batching,nt.batchingColor=H.batchingColor,nt.instancing=H.instancing,nt.instancingColor=H.instancingColor,nt.instancingMorph=H.instancingMorph,nt.skinning=H.skinning,nt.morphTargets=H.morphTargets,nt.morphNormals=H.morphNormals,nt.morphColors=H.morphColors,nt.morphTargetsCount=H.morphTargetsCount,nt.numClippingPlanes=H.numClippingPlanes,nt.numIntersection=H.numClipIntersection,nt.vertexAlphas=H.vertexAlphas,nt.vertexTangents=H.vertexTangents,nt.toneMapping=H.toneMapping}function iu(R,H,nt,Q,j){H.isScene!==!0&&(H=Wt),bt.resetTextureUnits();const kt=H.fog,Ht=Q.isMeshStandardMaterial||Q.isMeshLambertMaterial||Q.isMeshPhongMaterial?H.environment:null,Dt=X===null?A.outputColorSpace:X.isXRRenderTarget===!0?X.texture.colorSpace:ve.workingColorSpace,zt=Q.isMeshStandardMaterial||Q.isMeshLambertMaterial&&!Q.envMap||Q.isMeshPhongMaterial&&!Q.envMap,qt=L.get(Q.envMap||Ht,zt),re=Q.vertexColors===!0&&!!nt.attributes.color&&nt.attributes.color.itemSize===4,xe=!!nt.attributes.tangent&&(!!Q.normalMap||Q.anisotropy>0),Xt=!!nt.morphAttributes.position,_e=!!nt.morphAttributes.normal,Ge=!!nt.morphAttributes.color;let De=Kn;Q.toneMapped&&(X===null||X.isXRRenderTarget===!0)&&(De=A.toneMapping);const Ie=nt.morphAttributes.position||nt.morphAttributes.normal||nt.morphAttributes.color,je=Ie!==void 0?Ie.length:0,Yt=Mt.get(Q),rn=w.state.lights;if(K===!0&&(it===!0||R!==V)){const Ue=R===V&&Q.id===F;ct.setState(Q,R,Ue)}let Te=!1,vi=!1;Q.version===Yt.__version?Yt.needsLights&&Yt.lightsStateVersion!==rn.state.version||j.isBatchedMesh&&Yt.batching===!1||!j.isBatchedMesh&&Yt.batching===!0||j.isBatchedMesh&&Yt.batchingColor===!0&&j._colorsTexture===null||j.isBatchedMesh&&Yt.batchingColor===!1&&j._colorsTexture!==null||j.isInstancedMesh&&Yt.instancing===!1||!j.isInstancedMesh&&Yt.instancing===!0||j.isSkinnedMesh&&Yt.skinning===!1||!j.isSkinnedMesh&&Yt.skinning===!0||j.isInstancedMesh&&Yt.instancingColor===!0&&j.instanceColor===null||j.isInstancedMesh&&Yt.instancingColor===!1&&j.instanceColor!==null||j.isInstancedMesh&&Yt.instancingMorph===!0&&j.morphTexture===null||j.isInstancedMesh&&Yt.instancingMorph===!1&&j.morphTexture!==null||Yt.envMap!==qt||Q.fog===!0&&Yt.fog!==kt||Yt.numClippingPlanes!==void 0&&(Yt.numClippingPlanes!==ct.numPlanes||Yt.numIntersection!==ct.numIntersection)||Yt.vertexAlphas!==re||Yt.vertexTangents!==xe||Yt.morphTargets!==Xt||Yt.morphNormals!==_e||Yt.morphColors!==Ge||Yt.morphTargetsCount!==je||Yt.numLightProbeGrids!==ol(w.state.lightProbeGridArray)?Te=!0:(Yt.outputColorSpace!==Dt||Yt.toneMapping!==De)&&(vi=!0):(Te=!0,Yt.__version=Q.version);let tn=Yt.currentProgram;(Te===!0||vi===!0)&&(tn=vi===!0?nu(Q,H,j,Dt,De):cs(Q,H,j),I&&Q.isNodeMaterial&&I.onUpdateProgram(Q,tn,Yt));let Ws=!1,ei=!1,Mi=!1;const ye=tn.getUniforms(),Je=Yt.uniforms;if(Ct.useProgram(tn.program)&&(Ws=!0,ei=!0,Mi=!0),Q.id!==F&&(F=Q.id,ei=!0),Ws||V!==R){Ct.buffers.depth.getReversed()&&R.reversedDepth!==!0&&(R._reversedDepth=!0,R.updateProjectionMatrix()),ye.setValue(B,"projectionMatrix",R.projectionMatrix),ye.setValue(B,"viewMatrix",R.matrixWorldInverse);const $e=ye.map.cameraPosition;$e!==void 0&&$e.setValue(B,At.setFromMatrixPosition(R.matrixWorld)),be.logarithmicDepthBuffer&&ye.setValue(B,"logDepthBufFC",2/(Math.log(R.far+1)/Math.LN2)),(Q.isMeshPhongMaterial||Q.isMeshToonMaterial||Q.isMeshLambertMaterial||Q.isMeshBasicMaterial||Q.isMeshStandardMaterial||Q.isShaderMaterial)&&ye.setValue(B,"isOrthographic",R.isOrthographicCamera===!0),V!==R&&(V=R,ei=!0,Mi=!0)}if(Yt.needsLights&&(rn.state.sunShadowMap.length>0&&ye.setValue(B,"sunShadowMap",rn.state.sunShadowMap,bt),rn.state.directionalShadowMap.length>0&&ye.setValue(B,"directionalShadowMap",rn.state.directionalShadowMap,bt),rn.state.spotShadowMap.length>0&&ye.setValue(B,"spotShadowMap",rn.state.spotShadowMap,bt),rn.state.pointShadowMap.length>0&&ye.setValue(B,"pointShadowMap",rn.state.pointShadowMap,bt)),j.isSkinnedMesh){ye.setOptional(B,j,"bindMatrix"),ye.setOptional(B,j,"bindMatrixInverse");const Ue=j.skeleton;Ue&&(Ue.boneTexture===null&&Ue.computeBoneTexture(),ye.setValue(B,"boneTexture",Ue.boneTexture,bt))}j.isBatchedMesh&&(ye.setOptional(B,j,"batchingTexture"),ye.setValue(B,"batchingTexture",j._matricesTexture,bt),ye.setOptional(B,j,"batchingIdTexture"),ye.setValue(B,"batchingIdTexture",j._indirectTexture,bt),ye.setOptional(B,j,"batchingColorTexture"),j._colorsTexture!==null&&ye.setValue(B,"batchingColorTexture",j._colorsTexture,bt));const bn=nt.morphAttributes;if((bn.position!==void 0||bn.normal!==void 0||bn.color!==void 0)&&pt.update(j,nt,tn),(ei||Yt.receiveShadow!==j.receiveShadow)&&(Yt.receiveShadow=j.receiveShadow,ye.setValue(B,"receiveShadow",j.receiveShadow)),(Q.isMeshStandardMaterial||Q.isMeshLambertMaterial||Q.isMeshPhongMaterial)&&Q.envMap===null&&H.environment!==null&&(Je.envMapIntensity.value=H.environmentIntensity),Je.dfgLUT!==void 0&&(Je.dfgLUT.value=e1()),ei){if(ye.setValue(B,"toneMappingExposure",A.toneMappingExposure),Yt.needsLights&&su(Je,Mi),kt&&Q.fog===!0&&St.refreshFogUniforms(Je,kt),St.refreshMaterialUniforms(Je,Q,$,_t,w.state.transmissionRenderTarget[R.id]),Yt.needsLights&&Yt.numLightProbeGrids>0){const Ue=M;let $e=0;for(const Vn of w.state.lightProbeGridArray)Vn.texture!==null&&(Ue.textures[$e]=Vn.texture,Ue.min[$e]=Vn.boundingBox.min,Ue.max[$e]=Vn.boundingBox.max,Ue.resolution[$e]=Vn.resolution,$e++);for(const Vn in Ue)Ue[Vn].length=$e;Je.probesSH.value=Ue.textures,Je.probesMin.value=Ue.min,Je.probesMax.value=Ue.max,Je.probesResolution.value=Ue.resolution}Co.upload(B,rl(Yt),Je,bt)}if(Q.isShaderMaterial&&Q.uniformsNeedUpdate===!0&&(Co.upload(B,rl(Yt),Je,bt),Q.uniformsNeedUpdate=!1),Q.isSpriteMaterial&&ye.setValue(B,"center",j.center),ye.setValue(B,"modelViewMatrix",j.modelViewMatrix),ye.setValue(B,"normalMatrix",j.normalMatrix),ye.setValue(B,"modelMatrix",j.matrixWorld),Q.uniformsGroups!==void 0){const Ue=Q.uniformsGroups;for(let $e=0,Vn=Ue.length;$e<Vn;$e++){const cl=Ue[$e];Kt.update(cl,tn),Kt.bind(cl,tn)}}return tn}function su(R,H){R.ambientLightColor.needsUpdate=H,R.lightProbe.needsUpdate=H,R.sunLights.needsUpdate=H,R.sunLightShadows.needsUpdate=H,R.directionalLights.needsUpdate=H,R.directionalLightShadows.needsUpdate=H,R.pointLights.needsUpdate=H,R.pointLightShadows.needsUpdate=H,R.spotLights.needsUpdate=H,R.spotLightShadows.needsUpdate=H,R.rectAreaLights.needsUpdate=H,R.hemisphereLights.needsUpdate=H}function ou(R){return R.isMeshLambertMaterial||R.isMeshToonMaterial||R.isMeshPhongMaterial||R.isMeshStandardMaterial||R.isShadowMaterial||R.isShaderMaterial&&R.lights===!0}this.getActiveCubeFace=function(){return k},this.getActiveMipmapLevel=function(){return N},this.getRenderTarget=function(){return X},this.setRenderTargetTextures=function(R,H,nt){const Q=Mt.get(R);Q.__autoAllocateDepthBuffer=R.resolveDepthBuffer===!1,Q.__autoAllocateDepthBuffer===!1&&(Q.__useRenderToTexture=!1),Mt.get(R.texture).__webglTexture=H,Mt.get(R.depthTexture).__webglTexture=Q.__autoAllocateDepthBuffer?void 0:nt,Q.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(R,H){const nt=Mt.get(R);nt.__webglFramebuffer=H,nt.__useDefaultFramebuffer=H===void 0},this.setRenderTarget=function(R,H=0,nt=0){X=R,k=H,N=nt;let Q=null,j=!1,kt=!1;if(R){const Dt=Mt.get(R);if(Dt.__useDefaultFramebuffer!==void 0){Ct.bindFramebuffer(B.FRAMEBUFFER,Dt.__webglFramebuffer),W.copy(R.viewport),J.copy(R.scissor),mt=R.scissorTest,Ct.viewport(W),Ct.scissor(J),Ct.setScissorTest(mt),F=-1;return}else if(Dt.__webglFramebuffer===void 0)bt.setupRenderTarget(R);else if(Dt.__hasExternalTextures)bt.rebindTextures(R,Mt.get(R.texture).__webglTexture,Mt.get(R.depthTexture).__webglTexture);else if(R.depthBuffer){const re=R.depthTexture;if(Dt.__boundDepthTexture!==re){if(re!==null&&Mt.has(re)&&(R.width!==re.image.width||R.height!==re.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");bt.setupDepthRenderbuffer(R)}}const zt=R.texture;(zt.isData3DTexture||zt.isDataArrayTexture||zt.isCompressedArrayTexture)&&(kt=!0);const qt=Mt.get(R).__webglFramebuffer;R.isWebGLCubeRenderTarget?(Array.isArray(qt[H])?Q=qt[H][nt]:Q=qt[H],j=!0):R.samples>0&&bt.useMultisampledRTT(R)===!1?Q=Mt.get(R).__webglMultisampledFramebuffer:Array.isArray(qt)?Q=qt[nt]:Q=qt,W.copy(R.viewport),J.copy(R.scissor),mt=R.scissorTest}else W.copy(lt).multiplyScalar($).floor(),J.copy(gt).multiplyScalar($).floor(),mt=dt;if(nt!==0&&(Q=U),Ct.bindFramebuffer(B.FRAMEBUFFER,Q)&&Ct.drawBuffers(R,Q),Ct.viewport(W),Ct.scissor(J),Ct.setScissorTest(mt),j){const Dt=Mt.get(R.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_CUBE_MAP_POSITIVE_X+H,Dt.__webglTexture,nt)}else if(kt){const Dt=H;for(let zt=0;zt<R.textures.length;zt++){const qt=Mt.get(R.textures[zt]);B.framebufferTextureLayer(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0+zt,qt.__webglTexture,nt,Dt)}}else if(R!==null&&nt!==0){const Dt=Mt.get(R.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,Dt.__webglTexture,nt)}F=-1};function ll(R){const H=Mt.get(R);return(H.__readFormat!==R.format||H.__readType!==R.type)&&(H.__readFormat=R.format,H.__readType=R.type,H.__formatReadable=be.textureFormatReadable(R.format),H.__typeReadable=be.textureTypeReadable(R.type)),H}this.readRenderTargetPixels=function(R,H,nt,Q,j,kt,Ht,Dt=0){if(!(R&&R.isWebGLRenderTarget)){we("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let zt=Mt.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&Ht!==void 0&&(zt=zt[Ht],Array.isArray(zt)&&(zt=zt[0])),zt){Ct.bindFramebuffer(B.FRAMEBUFFER,zt);try{const qt=R.textures[Dt],re=qt.format,xe=qt.type;R.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+Dt);const Xt=ll(qt);if(Xt.__formatReadable===!1){we("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Xt.__typeReadable===!1){we("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}H>=0&&H<=R.width-Q&&nt>=0&&nt<=R.height-j&&B.readPixels(H,nt,Q,j,Rt.convert(re),Rt.convert(xe),kt)}finally{const qt=X!==null?Mt.get(X).__webglFramebuffer:null;Ct.bindFramebuffer(B.FRAMEBUFFER,qt)}}},this.readRenderTargetPixelsAsync=async function(R,H,nt,Q,j,kt,Ht,Dt=0){if(!(R&&R.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let zt=Mt.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&Ht!==void 0&&(zt=zt[Ht],Array.isArray(zt)&&(zt=zt[0])),zt)if(H>=0&&H<=R.width-Q&&nt>=0&&nt<=R.height-j){Ct.bindFramebuffer(B.FRAMEBUFFER,zt);const qt=R.textures[Dt],re=qt.format,xe=qt.type;R.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+Dt);const Xt=ll(qt);if(Xt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Xt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const _e=B.createBuffer();B.bindBuffer(B.PIXEL_PACK_BUFFER,_e),B.bufferData(B.PIXEL_PACK_BUFFER,kt.byteLength,B.STREAM_READ),B.readPixels(H,nt,Q,j,Rt.convert(re),Rt.convert(xe),0),B.bindBuffer(B.PIXEL_PACK_BUFFER,null);const Ge=X!==null?Mt.get(X).__webglFramebuffer:null;Ct.bindFramebuffer(B.FRAMEBUFFER,Ge);const De=B.fenceSync(B.SYNC_GPU_COMMANDS_COMPLETE,0);return B.flush(),await Hu(B,De,4),B.bindBuffer(B.PIXEL_PACK_BUFFER,_e),B.getBufferSubData(B.PIXEL_PACK_BUFFER,0,kt),B.bindBuffer(B.PIXEL_PACK_BUFFER,null),B.deleteBuffer(_e),B.deleteSync(De),kt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(R,H=null,nt=0){const Q=Math.pow(2,-nt),j=Math.floor(R.image.width*Q),kt=Math.floor(R.image.height*Q),Ht=H!==null?H.x:0,Dt=H!==null?H.y:0;bt.setTexture2D(R,0),B.copyTexSubImage2D(B.TEXTURE_2D,nt,0,0,Ht,Dt,j,kt),Ct.unbindTexture()},this.copyTextureToTexture=function(R,H,nt=null,Q=null,j=0,kt=0){let Ht,Dt,zt,qt,re,xe,Xt,_e,Ge;const De=R.isCompressedTexture?R.mipmaps[kt]:R.image;if(nt!==null)Ht=nt.max.x-nt.min.x,Dt=nt.max.y-nt.min.y,zt=nt.isBox3?nt.max.z-nt.min.z:1,qt=nt.min.x,re=nt.min.y,xe=nt.isBox3?nt.min.z:0;else{const ye=Math.pow(2,-j);Ht=Math.floor(De.width*ye),Dt=Math.floor(De.height*ye),R.isDataArrayTexture?zt=De.depth:R.isData3DTexture?zt=Math.floor(De.depth*ye):zt=1,qt=0,re=0,xe=0}Q!==null?(Xt=Q.x,_e=Q.y,Ge=Q.z):(Xt=0,_e=0,Ge=0);const Ie=Rt.convert(H.format),je=Rt.convert(H.type);let Yt;H.isData3DTexture?(bt.setTexture3D(H,0),Yt=B.TEXTURE_3D):H.isDataArrayTexture||H.isCompressedArrayTexture?(bt.setTexture2DArray(H,0),Yt=B.TEXTURE_2D_ARRAY):(bt.setTexture2D(H,0),Yt=B.TEXTURE_2D),Ct.activeTexture(B.TEXTURE0),Ct.pixelStorei(B.UNPACK_FLIP_Y_WEBGL,H.flipY),Ct.pixelStorei(B.UNPACK_PREMULTIPLY_ALPHA_WEBGL,H.premultiplyAlpha),Ct.pixelStorei(B.UNPACK_ALIGNMENT,H.unpackAlignment);const rn=Ct.getParameter(B.UNPACK_ROW_LENGTH),Te=Ct.getParameter(B.UNPACK_IMAGE_HEIGHT),vi=Ct.getParameter(B.UNPACK_SKIP_PIXELS),tn=Ct.getParameter(B.UNPACK_SKIP_ROWS),Ws=Ct.getParameter(B.UNPACK_SKIP_IMAGES);Ct.pixelStorei(B.UNPACK_ROW_LENGTH,De.width),Ct.pixelStorei(B.UNPACK_IMAGE_HEIGHT,De.height),Ct.pixelStorei(B.UNPACK_SKIP_PIXELS,qt),Ct.pixelStorei(B.UNPACK_SKIP_ROWS,re),Ct.pixelStorei(B.UNPACK_SKIP_IMAGES,xe);const ei=R.isDataArrayTexture||R.isData3DTexture,Mi=H.isDataArrayTexture||H.isData3DTexture;if(R.isDepthTexture){const ye=Mt.get(R),Je=Mt.get(H),bn=Mt.get(ye.__renderTarget),Ue=Mt.get(Je.__renderTarget);Ct.bindFramebuffer(B.READ_FRAMEBUFFER,bn.__webglFramebuffer),Ct.bindFramebuffer(B.DRAW_FRAMEBUFFER,Ue.__webglFramebuffer);for(let $e=0;$e<zt;$e++)ei&&(B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Mt.get(R).__webglTexture,j,xe+$e),B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Mt.get(H).__webglTexture,kt,Ge+$e)),B.blitFramebuffer(qt,re,qt+Ht,re+Dt,Xt,_e,Xt+Ht,_e+Dt,B.DEPTH_BUFFER_BIT,B.NEAREST);Ct.bindFramebuffer(B.READ_FRAMEBUFFER,null),Ct.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else if(j!==0||R.isRenderTargetTexture||Mt.has(R)){const ye=Mt.get(R),Je=Mt.get(H);Ct.bindFramebuffer(B.READ_FRAMEBUFFER,P),Ct.bindFramebuffer(B.DRAW_FRAMEBUFFER,D);for(let bn=0;bn<zt;bn++)ei?B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,ye.__webglTexture,j,xe+bn):B.framebufferTexture2D(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,ye.__webglTexture,j),Mi?B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Je.__webglTexture,kt,Ge+bn):B.framebufferTexture2D(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,Je.__webglTexture,kt),j!==0?B.blitFramebuffer(qt,re,qt+Ht,re+Dt,Xt,_e,Xt+Ht,_e+Dt,B.COLOR_BUFFER_BIT,B.NEAREST):Mi?B.copyTexSubImage3D(Yt,kt,Xt,_e,Ge+bn,qt,re,Ht,Dt):B.copyTexSubImage2D(Yt,kt,Xt,_e,qt,re,Ht,Dt);Ct.bindFramebuffer(B.READ_FRAMEBUFFER,null),Ct.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else Mi?R.isDataTexture||R.isData3DTexture?B.texSubImage3D(Yt,kt,Xt,_e,Ge,Ht,Dt,zt,Ie,je,De.data):H.isCompressedArrayTexture?B.compressedTexSubImage3D(Yt,kt,Xt,_e,Ge,Ht,Dt,zt,Ie,De.data):B.texSubImage3D(Yt,kt,Xt,_e,Ge,Ht,Dt,zt,Ie,je,De):R.isDataTexture?B.texSubImage2D(B.TEXTURE_2D,kt,Xt,_e,Ht,Dt,Ie,je,De.data):R.isCompressedTexture?B.compressedTexSubImage2D(B.TEXTURE_2D,kt,Xt,_e,De.width,De.height,Ie,De.data):B.texSubImage2D(B.TEXTURE_2D,kt,Xt,_e,Ht,Dt,Ie,je,De);Ct.pixelStorei(B.UNPACK_ROW_LENGTH,rn),Ct.pixelStorei(B.UNPACK_IMAGE_HEIGHT,Te),Ct.pixelStorei(B.UNPACK_SKIP_PIXELS,vi),Ct.pixelStorei(B.UNPACK_SKIP_ROWS,tn),Ct.pixelStorei(B.UNPACK_SKIP_IMAGES,Ws),kt===0&&H.generateMipmaps===!0&&H.mipmapsAutoUpdate===!0&&B.generateMipmap(Yt),Ct.unbindTexture()},this.initRenderTarget=function(R){Mt.get(R).__webglFramebuffer===void 0&&bt.setupRenderTarget(R)},this.initTexture=function(R){R.isCubeTexture?bt.setTextureCube(R,0):R.isData3DTexture?bt.setTexture3D(R,0):R.isDataArrayTexture||R.isCompressedArrayTexture?bt.setTexture2DArray(R,0):bt.setTexture2D(R,0),Ct.unbindTexture()},this.resetState=function(){k=0,N=0,X=null,Ct.reset(),Pt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ln}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=ve._getDrawingBufferColorSpace(t),e.unpackColorSpace=ve._getUnpackColorSpace()}}function i1(){const t=new Uint8Array(256);for(let n=0;n<64;n++){const s=(n+.5)/64*2-1,o=Math.min(1,Math.max(0,(s+.02)/.3)),r=Math.round(255*o*o*(3-2*o));t.set([r,r,r,255],n*4)}const e=new Ba(t,64,1);return e.minFilter=e.magFilter=cn,e.needsUpdate=!0,e}const s1=i1(),Ut=(i={})=>new nf({gradientMap:s1,...i}),Gh={value:0},Hh=i=>{i.uniforms.uNight=Gh,i.fragmentShader=i.fragmentShader.replace("#include <common>",`#include <common>
uniform float uNight;`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
  #ifdef USE_COLOR_ALPHA
  { float k = 1.0 - vColor.a; if (k > 0.25) totalEmissiveRadiance += (k > 0.75 ? diffuse * vColor.rgb * 1.05 : vec3(1.0, 0.66, 0.28)) * uNight; }
  #endif`)},jn=Ut({vertexColors:!0});jn.onBeforeCompile=Hh;jn.customProgramCacheKey=()=>"glow";const o1={value:[new Le(0,0,0,0),new Le(0,0,0,0)]};function r1(i={}){const t=Ut({vertexColors:!0,...i}),e={value:0};return t.onBeforeCompile=n=>{Hh(n),n.uniforms.uKid=o1,n.uniforms.uGone=e,n.vertexShader=n.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vWP;`).replace("#include <project_vertex>",`#include <project_vertex>
vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;`),n.fragmentShader=n.fragmentShader.replace("#include <common>",`#include <common>
      varying vec3 vWP; uniform vec4 uKid[2]; uniform float uGone;
      float bayer(vec2 p) { vec2 a = floor(mod(p, 4.0)); float x = a.x, y = a.y; float q = mod(x + y * 2.0, 2.0); return fract((mod(x, 2.0) * 2.0 + mod(y, 2.0) * 3.0 - 4.0 * mod(x, 2.0) * mod(y, 2.0) + (floor(x / 2.0) * 2.0 + floor(y / 2.0) * 3.0 - 4.0 * floor(x / 2.0) * floor(y / 2.0)) / 4.0) / 4.0 + 0.03125); }`).replace("void main() {",`void main() {
      float hole = uGone;
      for (int i = 0; i < 2; i++) { vec4 k = uKid[i]; if (k.w <= 0.0) continue; vec3 a = k.xyz - cameraPosition; float L = length(a); a /= L; vec3 b = vWP - cameraPosition; float t = dot(b, a);
        if (t < L - 0.55 && vWP.y > k.y + 0.32) hole = max(hole, smoothstep(k.w, k.w * 0.8, length(b - a * t) * L / t)); }
      if (hole > bayer(gl_FragCoord.xy)) discard;`)},t.customProgramCacheKey=()=>"see",Object.assign(t,{gone:e})}r1();const Tr=new z(-.46,.74,.52).normalize();new Gt(13625838);const Vh=Math.PI;new Th(15000054,15785938,.73*Vh);new Ch(16774106,.37*Vh);new Gt;const vo=new Gt,vc=new ge,a1=new xi,l1=new pi;class c1{pos=[];nor=[];col=[];add(t,e,n=0,s=0,o=0,r=0,a=0,l=0,c=1,h=c,u=c){const p=t.index?t.toNonIndexed():t;vc.compose(new z(n,s,o),a1.setFromEuler(l1.set(r,a,l)),new z(c,h,u)),p.applyMatrix4(vc);const d=p.attributes.position.array,f=p.attributes.normal.array;vo.set(e);for(let _=0;_<d.length;_+=3)this.pos.push(d[_],d[_+1],d[_+2]),this.nor.push(f[_],f[_+1],f[_+2]),this.col.push(vo.r,vo.g,vo.b);return this}put(t,e=0,n=0,s=0,o=0,r=1){const a=Math.cos(o),l=Math.sin(o);for(let c=0;c<t.pos.length;c+=3){const h=t.pos[c]*r,u=t.pos[c+2]*r;this.pos.push(h*a+u*l+e,t.pos[c+1]*r+n,-h*l+u*a+s);const p=t.nor[c],d=t.nor[c+2];this.nor.push(p*a+d*l,t.nor[c+1],-p*l+d*a),this.col.push(t.col[c],t.col[c+1],t.col[c+2])}return this}box(t,e,n,s,o=0,r=0,a=0,l=0,c=0,h=0){return this.add(new $t(t,e,n),s,o,r,a,l,c,h)}cyl(t,e,n,s,o=0,r=0,a=0,l=0,c=0,h=0,u=14,p=!1){return this.add(new Ee(t,e,n,u,1,p),s,o,r,a,l,c,h)}ball(t,e,n=0,s=0,o=0,r=1,a=r,l=r,c=0,h=0,u=0){const p=t>1?18:t>.12?14:9;return this.add(new Xe(t,p,Math.ceil(p*.7)),e,n,s,o,c,h,u,r,a,l)}blob(t,e,n=0,s=0,o=0,r=1,a=r,l=r){return this.add(new Ya(t,2),e,n,s,o,n*3,o*5,s,r,a,l)}cap(t,e,n,s=0,o=0,r=0,a=0,l=0,c=0){return this.add(new Va(t,e,4,10),n,s,o,r,a,l,c)}torus(t,e,n,s=0,o=0,r=0,a=0,l=0,c=0,h=Math.PI*2){return this.add(new Gs(t,e,7,20,h),n,s,o,r,a,l,c)}slab(t,e,n,s=0,o=0,r=0,a=0,l=0,c=0){const h=new mn(t.map(p=>new Lt(p[0],p[1]))),u=new Mn(h,{depth:e,bevelEnabled:!1});return u.translate(0,0,-e/2),this.add(u,n,s,o,r,a,l,c)}star(t,e,n,s=0,o=0,r=0,a=0,l=0,c=0){const h=[];for(let u=0;u<10;u++){const p=u/10*Math.PI*2+Math.PI/2,d=u%2?t*.48:t;h.push([Math.cos(p)*d,Math.sin(p)*d])}return this.slab(h,e,n,s,o,r,a,l,c)}geo(){const t=new pe;return t.setAttribute("position",new jt(this.pos,3)),t.setAttribute("normal",new jt(this.nor,3)),t.setAttribute("color",new jt(this.col,3)),t.computeBoundingSphere(),t}mesh(t=jn){const e=new Z(this.geo(),t);return e.castShadow=e.receiveShadow=!0,e}}const Nt=(i=1,t)=>t===void 0?Math.random()*i:i+Math.random()*(t-i),Ci=i=>i[Math.floor(Math.random()*i.length)],Bt=(i,t=0,e=1)=>Math.min(e,Math.max(t,i)),gs=(i,t,e)=>{const n=Bt((e-i)/(t-i));return n*n*(3-2*n)},Ne=(i,t,e,n)=>i+(t-i)*(1-Math.exp(-e*n)),ai=(i,t)=>Math.atan2(Math.sin(t-i),Math.cos(t-i)),Ja="../",h1="../";function u1(){location.href=h1}const Po=`${Ja}audio/`,Mc=24e3,d1=11,Mo=i=>i.toLowerCase().replace(/ł/g,"l").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z ]/g,"").replace(/([a-z])\1+/g,"$1").replace(/\s+/g," ").trim(),f1=/\p{L}/u,p1=/Eli|Ga[ij]/;class m1{voz="voz";translate=t=>t;lines={};marks={};packed=new Map;open=new Map;busy=new Set;last=new Map;mouth=new Map;callAt=0;hmAt=0;ctx;out;loops=new Map;configure(t,e){this.voz=t,e&&(this.translate=e)}get kids(){return[`${this.voz}/gaia`,`${this.voz}/elian`]}async index(){try{const[t,e]=await Promise.all([`${this.voz}/index.json`,"sfx.json"].map(n=>fetch(Po+n).then(s=>{if(!s.ok)throw s.status;return s.json()})));this.lines=t,this.marks=e}catch{}for(const t of["sfx",...this.kids])this.fetch(t)}start(t,e){this.ctx=t,this.out=e;for(const n of["sfx",...this.kids])this.need(n);for(const n of["sea","bar","roll","street"])this.loop(n)}fetch(t){let e=this.packed.get(t);return e||(e=fetch(`${Po}${t}.mp3`).then(n=>{if(!n.ok)throw n.status;return n.arrayBuffer()}),this.packed.set(t,e),e.catch(()=>this.packed.delete(t))),e}need(t){const e=this.open.get(t);return e?(this.open.delete(t),this.open.set(t,e),e):(!this.ctx||this.busy.has(t)||(this.busy.add(t),this.fetch(t).then(n=>new OfflineAudioContext(1,1,Mc).decodeAudioData(n.slice(0))).then(n=>{this.open.set(t,n);for(const s of this.open.keys()){if(this.open.size<=d1+3)break;s.startsWith(this.voz)&&!this.kids.includes(s)&&this.open.delete(s)}}).catch(()=>{}).finally(()=>this.busy.delete(t))),null)}prime(t){this.lines[t]&&this.need(`${this.voz}/${t}`)}has(t){return!!this.lines[t]}said=new Map;find(t,e,n,s=!1){const o=this.lines[t];if(!o)return null;const r=Mo(e);if(r){const u=o.find(p=>Mo(p[1])===r)??o.find(p=>Mo(p[1]).startsWith(r))??(r.length>3?o.find(p=>p[0]==="own"&&Mo(p[1]).split(" ")[0]===r.split(" ")[0]&&r.split(" ")[0].length>3):void 0);if(u)return u}if(!n)return null;let a=o.filter(u=>u[0]===n&&!(s&&p1.test(u[1])));if(!a.length&&n.startsWith("ola")&&(a=o.filter(u=>u[0]==="ola")),!a.length)return null;const l=performance.now(),c=a.filter(u=>u[1]!==this.last.get(t+n)&&l-(this.said.get(u[1])??-9e9)>5e3),h=Ci(c.length?c:a);return this.last.set(t+n,h[1]),this.said.set(h[1],l),h}say(t,e,n,s,o,r=!1,a=!1){e=this.translate(e);const l=this.find(t,e,n,a);if(!l)return null;const c=f1.test(e)?e.replace(/[\p{L}¡!¿?.,…'’\s]+/gu," ").trim():e,h={text:`${l[1]} ${c}`.trim(),len:l[3]};if(!this.ctx||s<.03)return h;const u=this.ctx.currentTime;if(n==="hm"&&!r){if(u<this.hmAt)return null;this.hmAt=u+9}else if(r||n==="chat"){if(u<this.callAt)return null;this.callAt=u+4}const p=this.need(`${this.voz}/${t}`);if(!p)return h;const d=this.mouth.get(t);d&&d.until>u&&(d.g.gain.setTargetAtTime(0,u,.03),d.s.stop(u+.15));const f=this.ctx.createBufferSource(),_=this.ctx.createGain(),m=this.ctx.createStereoPanner();return f.buffer=p,_.gain.value=s,m.pan.value=Bt(o,-.7,.7),f.connect(_).connect(m).connect(this.out),f.start(u,l[2]-.02,l[3]+.06),this.mouth.set(t,{g:_,s:f,until:u+l[3]}),h}own(t){const e=this.lines[t]?.filter(o=>o[0]==="own");if(!e?.length)return null;const n=e.filter(o=>o[1]!==this.last.get(t+"own")),s=Ci(n.length?n:e);return this.last.set(t+"own",s[1]),s[1]}talking(t){const e=this.mouth.get(t);return!!e&&!!this.ctx&&e.until>this.ctx.currentTime}fx(t,e=1,n=Nt(.94,1.07)){const s=this.marks[t];if(!s||!this.ctx)return!1;const o=this.need("sfx");if(!o)return!1;if(e<.02)return!0;const r=this.ctx.createBufferSource(),a=this.ctx.createGain();return r.buffer=o,r.playbackRate.value=n,a.gain.value=e,r.connect(a).connect(this.out),r.start(0,s[0],s[1]),!0}async loop(t){try{const e=await new OfflineAudioContext(1,1,Mc).decodeAudioData(await(await fetch(`${Po}${t}.mp3`)).arrayBuffer()),n=this.ctx.createBufferSource(),s=this.ctx.createGain();n.buffer=e,n.loop=!0,n.loopStart=.06,n.loopEnd=e.duration-.06,s.gain.value=0,n.connect(s).connect(this.out),n.start(),this.loops.set(t,s)}catch{}}level(t,e,n=.4){const s=this.loops.get(t);return s&&this.ctx&&s.gain.setTargetAtTime(e,this.ctx.currentTime,n),!!s}}class Ar{constructor(t,e,n,s=!1){this.ctx=t,this.onEnd=n,this.el=new Audio,this.el.preload="auto",this.g=t.createGain(),this.g.gain.value=0,this.f=t.createBiquadFilter(),this.f.type="highpass",this.f.frequency.value=s?220:20,t.createMediaElementSource(this.el).connect(this.f).connect(this.g).connect(e),this.el.addEventListener("ended",()=>{const o=this.onEnd();this.song=null,o&&this.play(o)}),this.el.addEventListener("playing",()=>{this.ready=!0})}el;g;f;song=null;level=0;ready=!1;play(t){this.song!==t&&(this.song=t,this.el.src=`${Po}musica/${t}.mp3`,this.el.play().catch(()=>{this.song=null}))}volume(t,e=.35){Math.abs(t-this.level)>.004&&(this.level=t,this.g.gain.setTargetAtTime(t,this.ctx.currentTime,e)),t<.005&&!this.el.paused&&this.g.gain.value<.01?this.el.pause():t>=.005&&this.el.paused&&this.song&&this.el.readyState>1&&this.el.play().catch(()=>{})}}const an=24e3,yc={a:[800,1300,2600,1],e:[480,1900,2600,.9],i:[310,2250,3e3,.8],o:[480,850,2500,.95],u:[340,750,2400,.8],l:[360,1250,2650,.5],y:[290,2150,2900,.55],m:[260,1e3,2200,.35],r:[420,1300,1700,.35],h:[500,1500,2500,0]};class g1{ctx;out;music;noise;cache=new Map;nextBeat=0;beat=0;mood=0;rec=new m1;base;set;hot;hotTill=0;muted=!1;lastHit=0;warm(){for(const[t,e]of[[300,1.2],[345,1.28]])this.speak("olA",t,e,1.05),this.speak("OlAA",t,e,.8);for(const t of[...this.chords,...this.sunny])for(const e of t)this.string(e),this.string(e+12);for(const t of[71,72,74,76,77,79,84])this.string(t)}start(){if(this.ctx){this.ctx.resume();return}const t=this.ctx=new AudioContext,e=t.createDynamicsCompressor();e.threshold.value=-16,e.ratio.value=5,e.connect(t.destination),this.out=t.createGain(),this.out.gain.value=.9,this.out.connect(e),this.music=t.createGain(),this.music.gain.value=.34,this.music.connect(this.out),this.noise=t.createBuffer(1,an,an);const n=this.noise.getChannelData(0);for(let r=0;r<n.length;r++)n[r]=Math.random()*2-1;this.sea(),this.rec.start(t,this.out);const s=["rumba","salsa","charanga","surf","disco"];let o=0;this.base=new Ar(t,this.out,()=>s[++o%s.length]),this.base.play(s[0]),this.set=new Ar(t,this.out,()=>this.tuned,!0),this.hot=new Ar(t,this.out,()=>this.mood>=2?"tema":null)}get awake(){return this.ctx?.state==="running"}get bus(){return this.ctx?{ctx:this.ctx,out:this.out}:null}toggleMute(){this.muted=!this.muted,this.ctx&&this.out.gain.setTargetAtTime(this.muted?0:.9,this.ctx.currentTime,.05)}seaGain;sea(){const t=this.ctx,e=t.createBufferSource(),n=t.createBiquadFilter(),s=this.seaGain=t.createGain(),o=t.createOscillator(),r=t.createGain();e.buffer=this.noise,e.loop=!0,e.playbackRate.value=.5,n.type="lowpass",n.frequency.value=500,s.gain.value=0,o.frequency.value=.13,r.gain.value=260,o.connect(r).connect(n.frequency),o.start(),e.connect(n).connect(s).connect(this.out),e.start()}tuned=null;ambience(t,e,n,s,o){if(!this.ctx)return;const r=this.ctx.currentTime;this.seaGain.gain.setTargetAtTime(this.rec.level("sea",.02+t*.34)?0:.03+t*.2,r,.4),this.rec.level("bar",e*.42),this.rec.level("street",.13*(1-t*.7)),this.rec.level("roll",o*.5,.06),s&&n>.02&&this.tuned!==s&&(this.tuned=s,this.set.play(s)),this.set.volume(this.tuned?n*.62:0,.12),this.mood>=2?(this.hot.play("tema"),this.hotTill=r+2):this.mood===1&&(r>this.hotTill&&this.hot.play("ska"),this.hotTill=r+5);const a=r<this.hotTill?1-n*.8:0;this.hot.volume(a*(this.mood>=2?.5:.34),.25),this.base.volume(.3*(1-n*.95)*(1-a),.5),this.music.gain.setTargetAtTime(this.base.ready?0:.34*(1-n*.85),r,.4)}raceMusic(t,e=.44){if(!this.ctx)return;const n=this.ctx.currentTime;this.seaGain.gain.setTargetAtTime(0,n,.25);for(const s of["sea","bar","street","roll"])this.rec.level(s,0,.2);this.base?.volume(0,.25),this.hot?.volume(0,.25),t&&this.tuned!==t&&(this.tuned=t,this.set.play(t)),this.set?.volume(t?e:0,.25),this.music.gain.setTargetAtTime(0,n,.25)}beep(t=!1){this.ctx&&(this.tone(t?880:440,t?.34:.14,t?.34:.26,t?"triangle":"sine",t?1.04:1),t&&this.tone(1320,.3,.18,"sine",1))}speak(t,e,n,s){const o=`${t}|${e}|${n}|${s}`,r=this.cache.get(o);if(r)return r;const a=[...t].map(T=>{const A=yc[T.toLowerCase()]??yc.a,C=T!==T.toLowerCase(),I="aeiou".includes(T.toLowerCase());return{k:A,big:C,len:(I?C?.3:.13:.065)/s}}),l=a.reduce((T,A)=>T+A.len,0)+.08,c=Math.floor(l*an),h=new AudioBuffer({length:c,sampleRate:an}),u=h.getChannelData(0),p=new Float64Array(6),d=new Float64Array(6);let f=0,_=0,m=0,g=0,v=e,S=0,M=0,b=0;const w=[...a[0].k.slice(0,3)],x=1-Math.exp(-1/(an*.022));for(let T=0;T<c;T++){const A=T/an;for(;_<a.length-1&&A>m+a[_].len;)m+=a[_].len,_++;const C=a[_],I=Bt((A-m)/C.len),U=A>l-.1;for(let F=0;F<3;F++)w[F]+=(C.k[F]-w[F])*x;g+=((U?0:C.k[3])-g)*x*(U?.9:1);const P=e*(C.big?1.28-.42*I*I:.98)*(1+.02*Math.sin(A*38));v+=(P-v)*x*.7,f+=v/an;let D=0;f>=1&&(f-=1,D=1);const k=Math.exp(-Math.PI*120/an),N=(1-k)*(1-k)*D*60+2*k*S-k*k*M;M=S,S=N;let X=N-b+(Math.random()-.5)*.004;b=N;for(let F=0;F<5;F++){const V=Math.min((F<3?w[F]:F===3?3600:4600)*n,an*.46),W=[90,110,160,260,340][F],J=Math.exp(-Math.PI*W/an),mt=-J*J,q=2*J*Math.cos(2*Math.PI*V/an),st=(1-q-mt)*X+q*p[F]+mt*d[F];d[F]=p[F],p[F]=st,X=st}u[T]=X*g}let y=0;for(const T of u)y=Math.max(y,Math.abs(T));for(let T=0;T<c;T++)u[T]=Math.tanh(u[T]/y*1.4)*.8;return this.cache.set(o,h),h}play(t,e,n=1,s,o=0){const r=this.ctx,a=r.createBufferSource(),l=r.createGain();return a.buffer=t,a.playbackRate.value=n,l.gain.value=e,a.connect(l).connect(s??this.out),a.start(o||r.currentTime),l}voice(t,e,n,s=.6,o=1){this.ctx&&this.play(this.speak(t,e,n,o),s,Nt(.96,1.05))}ola(t,e=!1){if(!this.ctx||this.rec.say(t?"elian":"gaia","",e?"mega":"ola",1,0))return;const[n,s]=t===0?[300,1.2]:[345,1.28];this.play(this.speak(e?"OlAA":"olA",n,s,e?.8:1.05),e?1:.85,Nt(.94,1.08))}kid(t,e,n="",s=!1,o=.95){return this.rec.say(t?"elian":"gaia",n,e,o,0,!1,s)}static(){this.burst(2600,.7,.16,.3,"bandpass",.5),this.burst(5200,1.5,.12,.2,"bandpass",1.6,this.now+.12),this.tone(1900,.1,.06,"sine",.5,this.now+.05)}burst(t,e,n,s,o="bandpass",r=1,a=0){const l=this.ctx;if(!l)return;const c=a||l.currentTime,h=l.createBufferSource(),u=l.createBiquadFilter(),p=l.createGain();h.buffer=this.noise,h.loop=!0,u.type=o,u.Q.value=e,u.frequency.setValueAtTime(t,c),u.frequency.exponentialRampToValueAtTime(Math.max(40,t*r),c+n),p.gain.setValueAtTime(s,c),p.gain.exponentialRampToValueAtTime(8e-4,c+n),h.connect(u).connect(p).connect(this.out),h.start(c,Math.random()*.9),h.stop(c+n+.02)}tone(t,e,n,s="sine",o=1,r=0,a){const l=this.ctx;if(!l)return;const c=r||l.currentTime,h=l.createOscillator(),u=l.createGain();h.type=s,h.frequency.setValueAtTime(t,c),h.frequency.exponentialRampToValueAtTime(Math.max(20,t*o),c+e),u.gain.setValueAtTime(1e-4,c),u.gain.linearRampToValueAtTime(n,c+.004),u.gain.exponentialRampToValueAtTime(8e-4,c+e),h.connect(u).connect(a??this.out),h.start(c),h.stop(c+e+.02)}impact(t,e,n=1){if(!this.ctx||this.ctx.currentTime-this.lastHit<.025)return;this.lastHit=this.ctx.currentTime;const s=Bt(e/9,.04,.8),o=Nt(.9,1.12)/Math.sqrt(n);if(t==="wood")this.tone(260*o,.09,s*.7,"triangle",.7),this.burst(900*o,2,.05,s*.6);else if(t==="metal"){for(const r of[1,2.76,5.4])this.tone(620*o*r,.35/r,s*.25,"sine",.99);this.burst(3200,3,.03,s*.4)}else t==="clay"?(this.tone(520*o,.07,s*.5,"triangle",.8),this.burst(2100*o,4,.05,s*.5)):t==="glass"?(this.tone(1700*o,.22,s*.3),this.tone(2900*o,.14,s*.2)):t==="ball"?(this.tone(190*o,.13,s*.9,"sine",.55),this.burst(700,1,.03,s*.3)):t==="fruit"?(this.tone(150*o,.08,s*.8,"sine",.6),this.burst(500,1,.05,s*.4)):t==="soft"?this.burst(380*o,.8,.09,s*.6):(this.tone(170*o,.09,s*.6,"triangle",.6),this.burst(1300,1.5,.05,s*.4))}step(t){t?this.burst(Nt(700,1100),1.2,.12,.09,"bandpass",.6):this.burst(Nt(500,900),1,.035,.05)}grab(){this.tone(420,.07,.16,"sine",1.6)}drop(){this.tone(520,.08,.12,"sine",.6)}hum(t,e,n=.3,s=.8,o="triangle"){this.tone(t,e,n,o,s)}tinkle(t,e=.5){this.pluck(84+t,e,this.now+.001,this.out),this.tone(440*2**((t+15)/12),.5,e*.18,"sine",1,this.now+.001)}night(t,e=1){if(t==="cricket"){const n=Nt(3900,4500);for(let s=0;s<4;s++)this.tone(n,.035,.035*e,"sine",1,this.now+s*.06+.001)}else t==="owl"?(this.tone(390,.24,.13*e,"sine",.92),this.tone(400,.6,.15*e,"sine",.82,this.now+.42)):this.tone(Nt(1500,1600),.02,.09*e,"triangle",.6)}steam(t=1){for(const[e,n]of[[466,0],[587,.02],[698,.04]])this.tone(e*.94,.16,.13*t,"sawtooth",1.06,this.now+n+.001),this.tone(e,1,.11*t,"triangle",.97,this.now+n+.15);this.burst(2400,.5,1.1,.12*t,"bandpass",.8)}chuff(t=1){this.burst(Nt(520,640),.7,.13,.3*t,"bandpass",.5)}clack(t=1){this.burst(240,1.4,.05,.4*t,"lowpass",.6),this.burst(260,1.4,.05,.32*t,"lowpass",.6,this.now+.13)}firework(t=1){this.tone(130,.5,.4*t,"sine",.3),this.burst(900,.5,.6,.4*t,"lowpass",.3);for(let e=0;e<9;e++)this.burst(Nt(2500,5200),2,.03,.09*t,"bandpass",.8,this.now+.2+Nt(.7))}whoosh(){this.burst(600,1.2,.2,.2,"bandpass",2.6)}jump(){this.tone(260,.13,.11,"sine",1.9)}boing(){this.rec.fx("boing",.7)||this.tone(150,.38,.3,"triangle",2.7)}splash(t){t>.35&&this.rec.fx("splash",Math.min(1,t))||(this.burst(900,.7,.25+t*.35,.15+t*.35,"bandpass",.35),this.burst(2600,.8,.2+t*.2,.08+t*.12,"highpass",.6))}smash(t){if(!this.rec.fx(t?"melon":Ci(["pot","glass"]),.75))if(t)this.burst(420,.8,.22,.7,"lowpass",.4),this.burst(1300,1,.16,.25);else for(let e=0;e<6;e++)this.burst(Nt(1800,4200),7,.09,.32,"bandpass",1,this.ctx.currentTime+e*.022)}bell(){if(!this.rec.fx("bell",.9,1))for(const[t,e,n]of[[.5,.2,4],[1,.3,3.2],[1.19,.17,2.4],[1.5,.12,2],[2,.16,1.6],[2.74,.07,1]])this.tone(392*t,n,e)}bark(t=1){if(!this.rec.fx(t<.95?"bark2":"bark",.6,t*Nt(.95,1.05)))for(const e of[0,.17])this.tone(420,.1,.3,"sawtooth",.5,(this.ctx?.currentTime??0)+e+.001),this.burst(900,1,.08,.2,"bandpass",.6,(this.ctx?.currentTime??0)+e+.001)}quack(){this.rec.fx("quack",.4)||this.tone(Nt(330,390),.14,.12,"sawtooth",.72)}flap(){if(!this.rec.fx("flutter",.45))for(let t=0;t<5;t++)this.burst(700,1,.05,.1,"bandpass",.6,(this.ctx?.currentTime??0)+t*.06+.001)}spray(){this.burst(3e3,.5,.3,.05,"highpass")}scribble(){for(let t=0;t<5;t++)this.burst(2400+t*200,2,.06,.12,"bandpass",1.3,(this.ctx?.currentTime??0)+t*.07+.001)}chime(){[0,4,7,12].forEach((t,e)=>this.pluck(72+t,.5,(this.ctx?.currentTime??0)+.15+e*.09,this.out))}whistle(){this.rec.fx("whistle",.4)||(this.tone(2100,.12,.12,"sine",1.02),this.tone(2100,.4,.12,"sine",.98,(this.ctx?.currentTime??0)+.17))}boom(){this.rec.fx("cannon",.8)||(this.tone(110,.5,.5,"sine",.3),this.burst(1500,.6,.5,.2,"bandpass",.3))}get now(){return this.ctx?.currentTime??0}tock(t){this.tone(700,.04,.1*t+.02,"triangle",.7)}honk(t=1,e=1){if(!this.rec.fx(t>1.2?"bike":"horn",.6*e))for(const n of[0,.19])for(const s of[392,494])this.tone(s*t,.14,.13*e,"sawtooth",.99,this.now+n+.001)}bellSmall(t){for(const e of[0,.22])for(const n of[1,2.7])this.tone(1180*n,.5/n,.16*t/n,"sine",1,this.now+e+.001)}alarm(t){this.rec.fx("alarm",.4*t,1)||(this.tone(880,.19,.12*t,"square",1,this.now+.001),this.tone(620,.19,.12*t,"square",1,this.now+.21))}slide(){this.rec.fx("slip",.8)||(this.tone(900,.55,.22,"sine",.22),this.burst(1800,1,.3,.08,"bandpass",.4))}rise(){this.tone(240,.9,.2,"sine",4.2)}doorbell(){this.rec.fx("ding",.8)||(this.tone(660,.5,.25,"sine",1,this.now+.001),this.tone(1320,.3,.07,"sine",1,this.now+.001),this.tone(523,.7,.25,"sine",1,this.now+.36))}gull(t=1){if(!this.rec.fx("gull",.5*t))for(const e of[0,.24,.46])this.tone(1500,.2,.12*t,"sawtooth",.62,this.now+e+.001)}meow(t=1){this.rec.fx("meow",.7*t)||(this.tone(520,.42,.2*t,"triangle",1.35),this.tone(1040,.42,.08*t,"triangle",1.3))}purr(){if(!this.rec.fx("purr",.9))for(let t=0;t<12;t++)this.burst(110,2,.07,.5,"lowpass",1,this.now+t*.085+.001)}bray(t=1){if(!this.rec.fx("bray",.8*t))for(const e of[0,.62])this.tone(700,.28,.16*t,"sawtooth",1.4,this.now+e+.001),this.tone(330,.34,.24*t,"sawtooth",.7,this.now+e+.3)}shutter(){this.burst(3800,2,.03,.5),this.burst(2600,2,.05,.4,"bandpass",1,this.now+.09)}burp(){this.tone(130,.3,.32,"sawtooth",.6),this.burst(300,2,.25,.2,"lowpass",.6)}munch(){for(let t=0;t<3;t++)this.burst(Nt(900,1500),1.4,.06,.24,"bandpass",.7,this.now+t*.16+.001)}pop(){this.rec.fx("popper",.6)||(this.burst(1600,.7,.07,.6,"bandpass",.4),this.tone(300,.06,.3,"sine",.5))}baby(t,e=1){if(this.rec.fx(t?"laugh":"cry",.8*e))return;const n=this.now+.001;if(t)for(let s=0;s<5;s++)this.tone(Nt(560,720),.09,.2*e,"triangle",1.4,n+s*.13);else for(let s=0;s<3;s++)this.tone(620,.42,.13*e,"sawtooth",.7,n+s*.5),this.tone(930,.42,.06*e,"sawtooth",.7,n+s*.5)}note(t,e=.6){const n=60+[0,2,4,5,7,9,11,12][(t%8+8)%8];this.pluck(n+12,e,this.now+.001,this.out),this.tone(440*2**((n-69)/12),.7,e*.4,"triangle")}toyAt=0;toy(t){if(!this.ctx)return;const e=this.now+.001,n=this.tune.filter(Boolean),s=n[this.toyAt++%n.length],o=440*2**((s-69)/12);if(t==="brass")for(const r of[1,2,3])this.tone(o*r,.32,.22/r,"sawtooth",1,e);else if(t==="bells")this.tone(o*2,.7,.3,"sine",1,e),this.tone(o*5.4,.25,.08,"sine",1,e);else if(t==="pluck")for(const r of[0,-5,-8])this.pluck(s+r,.5,e,this.out);else if(t==="drum")for(const r of[0,.12,.24])this.tone(180,.16,.5,"sine",.5,e+r),this.burst(1400,.8,.07,.3,"bandpass",1,e+r);else if(t==="shake")for(let r=0;r<4;r++)this.burst(5200,2,.06,.4,"bandpass",1,e+r*.09);else t==="rumble"?this.tone(95,.6,.6,"sawtooth",.8,e):(this.tone(900,.13,.3,"square",1.5,e),this.tone(1300,.12,.25,"square",.7,e+.13))}chirp(t,e=1){if(!this.ctx)return;const n=this.now+.001,s=Nt(.94,1.08);switch(t){case"mouse":for(const o of[0,.1])this.tone(2100*s,.09,.14*e,"sine",1.45,n+o);break;case"robot":for(let o=0;o<4;o++)this.tone(Ci([520,660,780,990,1240])*s,.07,.09*e,"square",1,n+o*.085);break;case"drum":for(const o of[0,.09,.16,.25])this.burst(1500,.9,.06,.22*e,"bandpass",1,n+o);break;case"frog":for(const o of[0,.13])this.tone(230*s,.1,.2*e,"sawtooth",.7,n+o),this.tone(118*s,.1,.14*e,"square",1.2,n+o);break;case"penguin":this.tone(420*s,.2,.16*e,"sawtooth",1.25,n),this.tone(630*s,.16,.08*e,"square",.8,n+.14);break;case"dino":this.tone(210*s,.42,.26*e,"sawtooth",.5,n),this.burst(500,.8,.36,.2*e,"bandpass",.5,n);break;case"doll":this.tone(660*s,.16,.16*e,"triangle",1.08,n),this.tone(523*s,.24,.16*e,"triangle",.95,n+.19);break;case"bear":this.tone(170*s,.34,.26*e,"triangle",.8,n),this.tone(255*s,.3,.1*e,"sawtooth",.8,n);break;case"balloon":this.tone(760*s,.12,.14*e,"sawtooth",1.7,n),this.tone(1200*s,.09,.1*e,"sawtooth",.6,n+.12);break;case"octopus":for(let o=0;o<4;o++)this.tone((300+o*130)*s,.07,.17*e,"sine",1.7,n+o*.075);break;case"duckling":for(const o of[0,.13,.25])this.tone(1500*s,.07,.11*e,"triangle",1.3,n+o);break;case"duck":this.rec.fx("quack",.45*e)||this.tone(350*s,.14,.14*e,"sawtooth",.72,n);break;case"puff":this.burst(900,.6,.22,.2*e,"bandpass",.4,n);break}}string(t){const e="s"+t,n=this.cache.get(e);if(n)return n;const s=440*2**((t-69)/12),o=Math.floor(an/s-.5),r=Math.floor(an*1.5),a=new AudioBuffer({length:r,sampleRate:an}),l=a.getChannelData(0),c=new Float32Array(o);let h=0,u=0;for(let p=0;p<o;p++)h+=(Math.random()*2-1-h)*.6,c[p]=h*1.6;for(let p=0;p<r;p++){const d=c[u],f=c[(u+1)%o];c[u]=(d+f)*.498,l[p]=d*Math.min(1,(r-p)/2400),u=(u+1)%o}return this.cache.set(e,a),this.tuning.set(a,s/(an/(o+.5))),a}tuning=new Map;pluck(t,e,n,s=this.music){if(!this.ctx)return;const o=this.string(t);this.play(o,e,this.tuning.get(o)??1,s,n)}chords=[[45,52,57,60,64],[43,50,55,59,62],[41,48,53,57,60],[40,47,52,56,59]];sunny=[[48,55,60,64,67],[45,52,57,60,64],[41,53,57,60,65],[43,50,55,59,65]];tune=["E.E.E...E.E.E...E.G.C..DE.......F.F.F..FF.E.E.EEE.D.D.E.D...G...","E.E.E...E.E.E...E.G.C..DE.......F.F.F..FF.E.E.EEG.G.F.D.C......."].join("").split("").map(t=>({C:72,D:74,E:76,F:77,G:79})[t]??0);carol=[0,0,0,0,2,0,3,3,0,0,0,0,2,0,3,0];tick(){const t=this.ctx;if(!(!t||t.state!=="running"))for(this.nextBeat<t.currentTime&&(this.nextBeat=t.currentTime+.05);this.nextBeat<t.currentTime+.14;){const e=this.nextBeat,n=this.beat++,s=Math.floor(n/8),o=n%8,r=this.mood<.5,a=this.sunny[this.carol[s%16]],l=this.mood>=2?a:(r?this.sunny:this.chords)[s%4];if(this.base?.ready){this.nextBeat+=.5;continue}if(o%2===0&&this.burst(7200,3,.06,(o%4===0?.03:.015)*(r?.6:1.6),"bandpass",1,e),r)o===0&&this.pluck(l[0],.55,e),Math.random()<(s%8<5?.5:.16)&&this.pluck(l[1+n*3%4]+(Math.random()<.25?12:0),Nt(.18,.4),e+Nt(.02));else if(o%4===0&&this.pluck(l[0],.7,e),[0,3,4,6,7].includes(o)&&l.slice(1).forEach((c,h)=>this.pluck(c,.27,e+h*.011)),o%2&&this.burst(1500,1.4,.045,this.mood>=2?.2:.09,"bandpass",1,e),this.mood>=2){const c=this.tune[n%128];c&&this.pluck(c,.7,e)}this.nextBeat+=this.mood>=2?.17:r?.27:.165}}mumble(t,e,n){const s=["ola","ay","oye","hm","jo","hoho","chat"].find(r=>r===n)??(["caer","agua","pintura","wow"].includes(n)?"ay":n==="verás"?"oye":"ola"),o={ola:"olA",ay:Ci(["Ay","ayayA"]),oye:Ci(["OyE","eyE"]),hm:"mm",jo:"oOo",hoho:"hOhOhO",chat:Ci(["mamelA","yaromA","elomarA","ayaremO"])}[s];this.voice(o,t,e,s==="hm"?.35:.5)}}const Qt=new g1,xs=()=>({x:0,y:0,grab:!1,throw:!1,ola:!1,jump:!1,menu:!1,hit:{grab:!1,throw:!1,ola:!1,jump:!1,menu:!1,up:!1,down:!1,left:!1,right:!1}}),Ea=/joy-?con|0?57e.*200[67e]|200[67e].*0?57e/i,Wh=/l\s*[+/&]\s*r|\band\b|\bdual\b|\bpair\b|200e/i;function Ji(i){const t=i.id??"";return Ea.test(t)?Wh.test(t)?"pair":/\b(?:l|left)\b|2006/i.test(t)?"left":/\b(?:r|right)\b|2007/i.test(t)?"right":i.mapping==="standard"&&i.axes.length===4&&i.buttons.length>=18?"pair":null:null}const x1=[{left:["KeyA"],right:["KeyD"],up:["KeyW"],down:["KeyS"],grab:["KeyF","KeyE"],jump:["KeyG","Space"],ola:["KeyH","KeyQ"],throw:["KeyT","KeyR"],menu:["Escape","Tab"]},{left:["ArrowLeft"],right:["ArrowRight"],up:["ArrowUp"],down:["ArrowDown"],grab:["KeyJ","Numpad1"],jump:["KeyK","Numpad2"],ola:["KeyL","Numpad3"],throw:["KeyI","Numpad5"],menu:["Backspace"]}],_s=.26;function Sc(i){if(!Number.isFinite(i)||Math.abs(i)>1.1)return[0,0];const t=(Math.round((i+1)*3.5)%8+8)%8;return[[0,-1],[.7,-.7],[1,0],[.7,.7],[0,1],[-.7,.7],[-1,0],[-.7,-.7]][t]}class _1{down=new Set;tapped=new Set;slots=[null,null];state=[xs(),xs()];onJoin=()=>{};constructor(){addEventListener("keydown",t=>{["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space","Tab","Backspace"].includes(t.code)&&t.preventDefault(),t.repeat||(this.down.add(t.code),this.tapped.add(t.code))}),addEventListener("keyup",t=>this.down.delete(t.code)),addEventListener("blur",()=>this.down.clear())}pads(){try{return[...navigator.getGamepads?.()??[]].filter(t=>!!t?.connected)}catch{return[]}}sources(){const t=[...this.pads()].sort((s,o)=>+!/Vendor:\s*0?57e/i.test(s.id)-+!/Vendor:\s*0?57e/i.test(o.id)||+(Ji(s)!=="pair")-+(Ji(o)!=="pair")),e=t.filter(s=>Ea.test(s.id)).length,n=[];for(const s of t){const r=Ji(s)==="pair"&&(e===1||Wh.test(s.id))?["L","R"]:["all"];for(const a of r)n.push({type:"pad",index:s.index,half:a,id:s.id})}return n.push({type:"keys",index:0,half:"all",id:"keys"},{type:"keys",index:1,half:"all",id:"keys"}),n}side(t){if(t.type!=="pad")return null;if(t.half==="L")return 0;if(t.half==="R")return 1;const e=Ji({id:t.id,axes:[],buttons:[]});return e==="left"?0:e==="right"?1:null}read(t){const e=xs();if(t.type==="keys"){const u=x1[t.index],p=d=>d.some(f=>this.down.has(f)||this.tapped.has(f));return e.x=+p(u.right)-+p(u.left),e.y=+p(u.down)-+p(u.up),e.x&&e.y&&(e.x*=.7071,e.y*=.7071),e.grab=p(u.grab),e.jump=p(u.jump),e.ola=p(u.ola),e.throw=p(u.throw),e.menu=p(u.menu),e}const n=this.pads().find(u=>u.index===t.index&&u.id===t.id);if(!n)return e;const s=u=>!!n.buttons[u]?.pressed,o=u=>n.axes[u]??0,r=Ji(n),a=!/Vendor:/i.test(n.id)&&(/ (?:Extended )?Gamepad$/i.test(n.id)||/\(STANDARD GAMEPAD\)/i.test(n.id));let l,c;if(t.half==="L")l=o(1),c=-o(0),e.jump=s(14),e.grab=s(12),e.throw=s(13),e.ola=s(15)||s(4)||s(18)||s(19),e.menu=s(8);else if(t.half==="R")l=-o(3),c=o(2),e.jump=s(a?0:1),e.grab=s(a?1:0),e.throw=s(a?2:3),e.ola=s(a?3:2)||s(5)||s(20)||s(21),e.menu=s(9);else if(r==="left"||r==="right"||Ea.test(n.id)){const u=n.mapping!=="standard"&&n.axes.length>=10&&Math.abs(o(9))<=1.5;if(u)[l,c]=Sc(o(9));else if(l=o(0),c=o(1),Math.hypot(l,c)<_s&&n.buttons.length>=16){const p=d=>n.buttons[d]?.value||+s(d);l=p(15)-p(14),c=p(13)-p(12)}e.jump=s(0),e.grab=s(a?1:2),e.throw=s(a?2:1),e.ola=s(3)||s(4)||s(5)||u&&(s(14)||s(15)),e.menu=s(8)||s(9)}else{if(l=o(0)||0,c=o(1)||0,n.mapping!=="standard"&&n.axes.length>=10&&Math.abs(o(9))<=1.1)[l,c]=Sc(o(9));else if(Math.hypot(l,c)<_s){const u=p=>n.buttons[p]?.value||+s(p);l=u(15)-u(14),c=u(13)-u(12)}e.jump=s(0),e.grab=s(2),e.throw=s(1)||s(7),e.ola=s(3)||s(4)||s(5)||s(6),e.menu=s(8)||s(9)}const h=Math.hypot(l,c);if(h>_s){const u=Math.min(1,(h-_s)/(.85-_s))/h;e.x=l*u,e.y=c*u}return e}same=(t,e)=>!!t&&t.type===e.type&&t.index===e.index&&t.half===e.half&&t.id===e.id;update(t){const e=this.sources();for(const n of[0,1]){const s=this.slots[n];s?.type==="pad"&&!e.some(o=>this.same(s,o))&&(this.slots[n]=null)}if(t)for(const n of e){if(this.slots.some(a=>this.same(a,n)))continue;const s=this.side(n);if(s!==null&&this.slots.some(a=>a&&this.side(a)===s))continue;const o=s!==null&&!this.slots[s]?s:this.slots.findIndex(a=>!a);if(o<0)break;const r=this.read(n);(r.grab||r.throw||r.ola||r.jump||Math.hypot(r.x,r.y)>.7)&&(this.slots[o]=n,this.state[o]={...xs(),...r},this.onJoin(o))}for(const n of[0,1]){const s=this.slots[n],o=this.state[n],r=s?this.read(s):xs(),a=l=>r[l]&&!o[l];this.state[n]={...r,hit:{grab:a("grab"),throw:a("throw"),ola:a("ola"),jump:a("jump"),menu:a("menu"),up:r.y<-.6&&o.y>=-.6,down:r.y>.6&&o.y<=.6,left:r.x<-.6&&o.x>=-.6,right:r.x>.6&&o.x<=.6}}}this.tapped.clear()}swap(){this.slots.reverse(),this.state.reverse()}get count(){return this.slots.filter(Boolean).length}label(t){const e=this.slots[t];if(!e)return null;if(e.type==="keys")return e.index?"keys2":"keys1";if(e.half!=="all")return e.half==="L"?"joyL":"joyR";const n=Ji({id:e.id,axes:[],buttons:[]});return n==="left"?"joyL":n==="right"?"joyR":/joy-?con|0?57e/i.test(e.id)?"joy":"pad"}rumble(t,e,n){const s=this.slots[t];if(s?.type!=="pad")return;navigator.getGamepads?.()[s.index]?.vibrationActuator?.playEffect?.("dual-rumble",{duration:n,strongMagnitude:e,weakMagnitude:e})?.catch?.(()=>{})}}const Ae=new _1,v1=new Float32Array(256).map((i,t)=>{const e=t/255;return e<=.04045?e/12.92:((e+.055)/1.055)**2.4}),M1=[6260630,6196123,16769696],y1=[16769696,16773040,16773304,16243082,16244839],S1=new Set(["lamp","lantern_wall","latarnia","lantern","lampa_stojaca","grzybek","zegar_st","lokomotywa","jupiter","loko_z"]);function b1(i,t,e){if(i.startsWith("car")||i.startsWith("pedal"))return;const n=S1.has(i),s=n?y1:M1;let o=-1,r=!1,a=i.length*7;for(let l=0;l<t.length;l+=4){const c=t[l]<<16|t[l+1]<<8|t[l+2],h=s.findIndex(u=>Math.abs((u>>16)-t[l])+Math.abs((u>>8&255)-t[l+1])+Math.abs((u&255)-t[l+2])<9);if(h<0){o=-1;continue}if(c!==o){o=c,a++;const u=Math.sin(a*127.1)*43758.5453;r=n||h===2||u-Math.floor(u)<.62}r&&(e[l+3]=n?0:32768)}}function w1(i,t=""){const e=new DataView(i).getUint32(0,!0),n=4+e,{models:s,...o}=JSON.parse(new TextDecoder().decode(new Uint8Array(i,4,e))),r={models:{},meta:{},extra:o};for(const a in s){const l=s[a],c=new pe,h=new Uint16Array(i,n+l.p,l.n*4),u=new Float32Array(l.n*3),p=new Uint8Array(i,n+l.c,l.n*4),d=new Uint16Array(l.n*4);for(let f=0;f<l.n;f++)for(let _=0;_<3;_++)u[f*3+_]=l.lo[_]+h[f*4+_]/65535*l.ext[_],d[f*4+_]=v1[p[f*4+_]]*65535;for(let f=3;f<d.length;f+=4)d[f]=65535;t!=="people"&&t!=="pila_people"&&b1(a,p,d),c.setAttribute("position",new Re(u,3)),c.setAttribute("normal",new Re(new Int8Array(i,n+l.m,l.n*4),4,!0)),c.setAttribute("color",new Re(d,4,!0)),l.j!==void 0&&(c.setAttribute("skinIndex",new Re(new Uint8Array(i,n+l.j,l.n*4),4)),c.setAttribute("skinWeight",new Re(new Uint8Array(i,n+l.w,l.n*4),4,!0))),c.setIndex(new Re(l.w32?new Uint32Array(i,n+l.t,l.i):new Uint16Array(i,n+l.t,l.i),1)),c.boundingBox=new Fi(new z(...l.lo),new z(l.lo[0]+l.ext[0],l.lo[1]+l.ext[1],l.lo[2]+l.ext[2])),c.computeBoundingSphere(),r.models[a]=c,r.meta[a]=l.meta}return r}async function E1(i,t=Ja){const e=await fetch(`${t}assets/${i}.pakz`);if(!e.ok)throw new Error(`${i}: ${e.status}`);return w1(await new Response(e.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(),i)}const zn={},bc=new Map;function T1(i){for(const t of Object.values(i.models)){const e=t.boundingBox;if(!e)continue;const n=(e.min.x+e.max.x)*.5,s=(e.min.z+e.max.z)*.5;t.translate(-n,-e.min.y,-s),t.computeBoundingBox(),t.computeBoundingSphere()}}async function A1(i,t){let e=0;const n=await Promise.all(i.map(async s=>{const o=await E1(s);return t?.(++e/i.length),[s,o]}));for(const[s,o]of n)zn[s]=o;return zn}const Xh=["pila","zabawki","props","kit","nature","extra","town"];function Yh(i,t=Xh){for(const n of t){const s=zn[n]?.models[i];if(s)return s}let e=bc.get(i);if(!e){e=new $t(.4,.4,.4).translate(0,.2,0);const n=e.attributes.position.count;e.setAttribute("color",new Re(new Float32Array(n*4).fill(.8),4)),e.computeBoundingBox(),e.computeBoundingSphere(),bc.set(i,e)}return e}function R1(i,t=Xh){for(const e of t)if(zn[e]?.models[i])return zn[e].meta[i]??{};return{}}function C1(i,t=jn,e){const n=new Z(Yh(i,e),t);return n.castShadow=n.receiveShadow=!0,n}function qh(i,t,e){const n=i.clone(),s=n.attributes.color,o=new Gt(t),r=new Gt(e),a=s.array.slice();for(let l=0;l<s.count;l++){const c=a[l*4]/65535,h=a[l*4+1]/65535,u=a[l*4+2]/65535;Math.abs(c-o.r)+Math.abs(h-o.g)+Math.abs(u-o.b)<.03&&(a[l*4]=r.r*65535,a[l*4+1]=r.g*65535,a[l*4+2]=r.b*65535)}return n.setAttribute("color",new Re(a,4,!0)),n}const P1=["props","kit","nature","extra","people","pila","zabawki","town"],Qa=["pila","zabawki","props","kit","nature","extra","town"];async function L1(i){await A1(P1,i),zn.town&&T1(zn.town)}const wc=i=>Yh(i,Qa),I1=i=>R1(i,Qa),Ve=(i,t=jn)=>C1(i,t,Qa),D1=qh,ws=["es","pl","en"],k1={gameMain:{es:"🏠 Juegos",pl:"🏠 Gry",en:"🏠 Games"},gameKart:{es:"🏎️ Super Kart",pl:"🏎️ Super Kart",en:"🏎️ Super Kart"},loading:{es:"Calentando motores…",pl:"Rozgrzewamy silniki…",en:"Warming up engines…"},title1:{es:"¡Super Kart!",pl:"Super Kart!",en:"Super Kart!"},title2:{es:"Copa en Familia",pl:"Rodzinny Puchar",en:"Family Grand Prix"},pickDriver:{es:"¿Quién conduce?",pl:"Kto jedzie?",en:"Who drives?"},pickKart:{es:"Elige coche",pl:"Wybierz auto",en:"Pick a ride"},pickStage:{es:"Elige pista",pl:"Wybierz trasę",en:"Pick a track"},nextStep:{es:"Siguiente",pl:"Dalej",en:"Next"},backStep:{es:"Atrás",pl:"Wstecz",en:"Back"},addP2:{es:"+ 2P",pl:"+ 2P",en:"+ 2P"},twoPlayers:{es:"2P",pl:"2P",en:"2P"},settings:{es:"Ajustes",pl:"Ustawienia",en:"Settings"},smartSteer:{es:"Ayuda giro",pl:"Asysta skrętu",en:"Smart steer"},pace:{es:"Ritmo",pl:"Tempo",en:"Pace"},gentle:{es:"Suave",pl:"Spokojnie",en:"Gentle"},classic:{es:"Clásico",pl:"Klasycznie",en:"Classic"},laps:{es:"vueltas",pl:"okr.",en:"laps"},single:{es:"Carrera",pl:"Wyścig",en:"Race"},cup:{es:"Copa (6)",pl:"Puchar (6)",en:"Cup (6)"},driver:{es:"Piloto",pl:"Kierowca",en:"Driver"},kart:{es:"Vehículo",pl:"Pojazd",en:"Vehicle"},brake:{es:"Frenar",pl:"Hamuj",en:"Brake"},gas:{es:"Acelerar",pl:"Gaz",en:"Accelerate"},auto:{es:"Auto-gas",pl:"Auto-gaz",en:"Auto-gas"},on:{es:"SÍ",pl:"TAK",en:"ON"},off:{es:"NO",pl:"NIE",en:"OFF"},ready:{es:"¡A correr!",pl:"Start!",en:"GO!"},p1:{es:"J1",pl:"G1",en:"P1"},p2:{es:"J2",pl:"G2",en:"P2"},lap:{es:"Vuelta",pl:"Okr.",en:"Lap"},finalLap:{es:"¡ÚLTIMA!",pl:"OSTATNIE!",en:"FINAL!"},go:{es:"¡YA!",pl:"START!",en:"GO!"},wrong:{es:"↺",pl:"↺",en:"↺"},finish:{es:"¡META!",pl:"META!",en:"FINISH!"},rocketStart:{es:"¡COHETE!",pl:"RAKIETA!",en:"ROCKET!"},bigAir:{es:"¡SUPER SALTO!",pl:"SUPER SKOK!",en:"BIG AIR!"},turbo:{es:"¡TURBO!",pl:"TURBO!",en:"TURBO!"},rescued:{es:"¡A LA PISTA!",pl:"NA TRASĘ!",en:"SAVED!"},results:{es:"Resultados",pl:"Wyniki",en:"Results"},podium:{es:"¡Podio!",pl:"Podium!",en:"Podium!"},next:{es:"Siguiente pista",pl:"Następna trasa",en:"Next stage"},again:{es:"Otra vez",pl:"Jeszcze raz",en:"Play again"},lobby:{es:"Elegir",pl:"Wybór",en:"Menu"},resume:{es:"Seguir",pl:"Dalej",en:"Resume"},sound:{es:"Sonido",pl:"Dźwięk",en:"Sound"},full:{es:"Pantalla completa",pl:"Pełny ekran",en:"Fullscreen"},backMain:{es:"🏠 Todos los juegos",pl:"🏠 Wszystkie gry",en:"🏠 All games"},pts:{es:"pts",pl:"pkt",en:"pts"},stageOf:{es:"Pista",pl:"Trasa",en:"Stage"},giftGoal:{es:"Usa regalos para ganar estrellas",pl:"Używaj prezentów, by zdobyć gwiazdki",en:"Use gifts to earn stars"},item_banana:{es:"Plátano",pl:"Banan",en:"Banana"},item_shell:{es:"Globo",pl:"Balon",en:"Balloon"},item_boost:{es:"Turbo",pl:"Turbo",en:"Turbo"},item_star:{es:"Estrella",pl:"Gwiazda",en:"Star"},item_cream:{es:"Tartazo",pl:"Tort",en:"Cream"},item_hola:{es:"¡HOLA!",pl:"HEJ!",en:"HOLA!"}};let Ta=null;try{Ta=localStorage.getItem("ola-lang")}catch{}let Sn=ws.includes(Ta)?Ta:"es";const Vt=i=>k1[i][Sn];function Ec(i){Sn=i,document.documentElement.lang=i;try{localStorage.setItem("ola-lang",i)}catch{}}const li=Math.PI,Rr={y:0,lean:0,roll:0,twist:0,counter:0,shift:0,tilt:0,hx:0,hy:0,hz:0,lx:0,lz:.12,le:.15,rx:0,rz:.12,re:.15,Lx:0,Lz:.03,Lk:0,LF:0,Rx:0,Rz:.03,Rk:0,RF:0,mouth:0,breath:0},N1={idle:i=>({y:Math.sin(i*2)*.006-.004,lean:Math.sin(i*1.4)*.008,roll:Math.sin(i*.5)*.02,shift:Math.sin(i*.5)*.02,lz:.12+Math.sin(i*2)*.02,rz:.12+Math.sin(i*2)*.02,le:.15+Math.sin(i*1.4+.4)*.03,re:.15+Math.sin(i*1.4)*.03,hy:Math.sin(i*.7)*.18,hz:Math.sin(i*.9)*.04}),carry:i=>({lx:1.15+Math.sin(i*2)*.015,rx:1.15-Math.sin(i*2)*.015,lz:-.12,rz:-.12,le:.45,re:.45,lean:-.05,y:Math.sin(i*2)*.004}),ola:i=>({lx:2.2,rx:2.2,lz:.75,rz:.75,le:.15,re:.15,lean:-.2,hx:-.28,y:Math.abs(Math.sin(i*14))*.05,mouth:1}),wave:i=>({rx:2.5,rz:.55+Math.sin(i*11)*.35,re:.3,lx:.1,hz:.12+Math.sin(i*11)*.03,roll:-.025+Math.sin(i*11)*.012,mouth:.6}),throw:()=>({rx:.7,lx:.5,re:.05,le:.1,lean:.35,twist:.3}),windup:i=>({rx:2.9,lx:2.9,re:.9,le:.9,lean:-.22+Math.sin(i*30)*.012,roll:Math.sin(i*15)*.01,mouth:.25}),kick:()=>({Rx:1.25,Rk:.1,RF:-.4,Lx:-.1,LF:.05,lean:-.3,lz:.8,rz:.8}),sit:i=>({y:-1,Lx:1.5,Rx:1.5,Lk:1.45,Rk:1.45,lx:.5,rx:.5,le:.6,re:.6,hy:Math.sin(i*.6)*.2}),fall:i=>({y:-2,Lx:1.45,Rx:1.45,Lz:.35,Rz:.35,LF:-.6,RF:-.6,lean:-.3,lx:-.6,rx:-.6,lz:.4,rz:.4,hx:-.1,hz:Math.sin(i*9)*.1,mouth:.8}),lie:i=>({tilt:-li/2,lx:2.6,rx:2.6,lz:.5,rz:.5,le:1.7,re:1.7,Lx:.12,Rx:.35,Rk:.5+Math.sin(i*1.5)*.15}),sweep:i=>({lx:.9+Math.sin(i*4)*.25,rx:.7+Math.sin(i*4)*.25,lz:-.25,rz:-.1,le:.5,re:.7,lean:.18,twist:Math.sin(i*4)*.32,hx:.25}),water:i=>({rx:1.05+Math.sin(i*2)*.08,lx:.9,lz:-.25,le:.4,re:.15,lean:.14,hx:.3,twist:Math.sin(i*1.1)*.3}),read:i=>({y:-1,Lx:1.5,Rx:1.5,Lk:1.45,Rk:1.45,lx:1.05,rx:1.05,lz:-.1,rz:-.1,le:.85,re:.85,hx:.28,hy:Math.sin(i*1.3)*.12}),fish:i=>({rx:.95+Math.sin(i*1.2)*.05,lx:.85,lz:-.3,re:.45,le:.6,lean:.08,hx:.22}),guitar:i=>({y:-1,Lx:1.5,Rx:1.5,Lk:1.45,Rk:1.45,rx:.6+Math.sin(i*9)*.1,re:1.25,rz:.2,lx:.8,lz:.5,le:1.4,hz:Math.sin(i*2.4)*.12,hx:.12,lean:Math.sin(i*2.4)*.05}),dance:i=>{const t=Math.sin(i*8.6);return{y:Math.abs(t)*.06,roll:t*.09,shift:t*.035,twist:t*.3,lx:2.35+t*.35,rx:2.35-t*.35,lz:.5,rz:.5,le:.35,re:.35,Lx:t>0?t*.6:0,Lk:t>0?t*.9:0,LF:t>0?-t*.35:0,Rx:t<0?-t*.6:0,Rk:t<0?-t*.9:0,RF:t<0?t*.35:0,hz:t*.14,mouth:.5}},tray:()=>({rx:1.2,re:1.2,rz:.25,lx:-.25,le:.5,lean:-.04}),startle:i=>({y:.13,lx:1.7,rx:1.7,lz:.9,rz:.9,le:.8,re:.8,hx:-.22,lean:-.18+Math.sin(i*40)*.03,Lz:.25,Rz:.25,mouth:1}),shrug:()=>({lx:.6,rx:.6,lz:.65,rz:.65,le:1.2,re:1.2,hz:.2,y:.015}),reach:()=>({lean:.85,lx:1.4,rx:1.4,le:.05,re:.05,Lk:.5,Rk:.5,Lx:.35,Rx:.35,y:-.07,hx:-.2}),grabby:i=>({lx:1.5+Math.sin(i*13)*.16,rx:1.5-Math.sin(i*13)*.16,lz:.04,rz:.04,le:.1,re:.1,lean:.16,mouth:.7}),drag:()=>({lx:.85,rx:.85,le:.1,re:.1,lz:-.05,rz:-.05,lean:-.3}),cheer:i=>({lx:2.9,rx:2.9,lz:.4,rz:.4,y:Math.abs(Math.sin(i*9))*.14,hx:-.18,mouth:1}),call:i=>({rx:2.1,re:1.6,rz:.1,lx:.2,lz:.6,le:1.5,lean:.04,hx:-.1,mouth:.5+Math.sin(i*9)*.5}),cook:i=>({rx:1+Math.sin(i*6)*.15,re:.5,lx:.2,lz:.55,le:1.5,lean:.1,hx:.25}),sneak:i=>({lean:.42,lx:1.2,rx:1.2,le:1.5,re:1.5,lz:.1,rz:.1,hy:Math.sin(i*2.6)*.65,hx:-.2,y:-.03}),swim:i=>({lx:1.6+Math.sin(i*7)*1.2,rx:1.6-Math.sin(i*7)*1.2,lz:.3,rz:.3,lean:.3,hx:-.3,mouth:.5}),hang:i=>({lx:2.7,rx:2.7,lz:.25+Math.sin(i*2)*.2,rz:.25+Math.sin(i*2)*.2,hx:-.3,Lx:.15,Lk:.25,Rx:-.1,Rk:.3}),laugh:i=>({lx:.75,rx:.75,lz:.35,rz:.35,le:1.5,re:1.5,lean:-.14+Math.sin(i*16)*.05,hx:-.15,y:Math.abs(Math.sin(i*16))*.025,mouth:1}),knit:i=>({y:-1,Lx:1.5,Rx:1.5,Lk:1.45,Rk:1.45,lx:.75+Math.sin(i*8)*.07,rx:.75-Math.sin(i*8)*.07,le:1.1,re:1.1,lz:-.2,rz:-.2,hx:.3}),cold:i=>({lx:.7,rx:.7,le:1.9,re:1.9,lz:-.25,rz:-.25,hz:Math.sin(i*34)*.05,y:Math.sin(i*34)*.006}),point:i=>({rx:1.5+Math.sin(i*9)*.06,rz:.1,re:0,lx:.2,lz:.55,le:1.4,lean:.08,mouth:.4+Math.sin(i*13)*.4}),clap:i=>({lx:1.25,rx:1.25,le:.6,re:.6,lz:-.05+Math.abs(Math.sin(i*11))*.35,rz:-.05+Math.abs(Math.sin(i*11))*.35,hx:-.08,y:Math.abs(Math.sin(i*11))*.02,mouth:.5}),cry:i=>({lx:1.5,rx:1.5,le:2,re:2,lz:-.15,rz:-.15,lean:.2,hx:.3,y:Math.abs(Math.sin(i*15))*.02,mouth:.35}),paint:i=>({rx:1.25+Math.sin(i*3.1)*.22,re:.35,rz:Math.sin(i*2.3)*.25,lx:.75,le:1.2,lz:.05,hz:Math.sin(i*.8)*.12}),drum:i=>({y:-1,Lx:1.5,Rx:1.5,Lk:1.45,Rk:1.45,lx:.85+Math.sin(i*15)*.25,rx:.85-Math.sin(i*15)*.25,le:.9,re:.9,hx:Math.sin(i*7.5)*.1}),photo:()=>({lx:1.45,rx:1.45,le:1.35,re:1.35,lz:-.12,rz:-.12,lean:.05,hx:.05}),whistle:i=>({rx:1.55,re:2.05,rz:-.1,lx:.2+Math.max(0,Math.sin(i*5))*1.5,lz:.3,le:.1,hx:-.06,mouth:.2}),drive:()=>({y:-1,Lx:1.5,Rx:1.5,Lk:1.2,Rk:1.2,lx:1.05,rx:1.05,le:.3,re:.3,lz:-.02,rz:-.02,lean:.04}),hug:i=>({lx:1.3,rx:1.3,lz:-.2+Math.sin(i*5)*.05,rz:-.2+Math.sin(i*5)*.05,le:.9,re:.9,hz:.18,lean:.12}),think:i=>({rx:1.1,re:2.1,rz:-.1,lx:.75,le:1.5,lz:-.3,hz:.14,hx:-.1+Math.sin(i)*.05,hy:Math.sin(i*.8)*.2}),crossed:i=>({lx:.85,rx:.85,le:1.55,re:1.55,lz:-.42,rz:-.42,hx:.05,hz:Math.sin(i*1.2)*.05,y:Math.max(0,Math.sin(i*8))*.01}),slip:i=>({tilt:-Math.min(1.45,i<0?0:1.45),lx:2.2,rx:2.2,lz:1,rz:1,Lx:.9,Rx:1.2,Lk:.3,Rk:.5,LF:-.25,RF:-.3,mouth:1}),spin:i=>({lx:1.5,rx:1.5,lz:1.35,rz:1.35,hx:-.15,y:Math.abs(Math.sin(i*8))*.05,shift:Math.sin(i*8)*.025,mouth:.6}),baby:i=>({lx:.95,le:1.5,lz:.02,rx:.8+Math.sin(i*5)*.06,re:1.35,rz:-.22,hz:.1,hy:.25+Math.sin(i*.9)*.15,roll:Math.sin(i*2.2)*.035}),chat:i=>({rx:.75+Math.sin(i*3.7)*.35,re:1.2+Math.sin(i*2.9)*.3,rz:.2,lx:.55+Math.sin(i*2.3+1)*.3,le:1.2,lz:.2,hz:Math.sin(i*2.1)*.08,mouth:.35+Math.sin(i*12)*.35})},U1={calm:[0,0,.75,1],happy:[-.12,.012,1.15,.86],angry:[.5,-.012,-.8,.85],sad:[-.5,.008,-.8,.9],shock:[-.15,.035,.4,1.22],sleepy:[-.1,-.004,.5,.35],cheeky:[.28,.01,1.3,.9]},F1={startle:"shock",slip:"shock",fall:"shock",cry:"sad",cold:"sad",laugh:"happy",cheer:"happy",dance:"happy",wave:"happy",clap:"happy",hug:"happy",ola:"happy",grabby:"angry",crossed:"angry",sneak:"cheeky",lie:"sleepy",shrug:"sad"},yo=[-1,0,1,1,3,4,1,6,7,0,9,10,0,12,13,2,2,2,2,2,2],O1={gaia:{from:[3816564,5527456],to:[[15295119,16230596],[4174247,10149842],[15906354,16507018],[10120392,13479658],[14173500,16182488]]},elian:{from:[5723487,4605006,14043199],to:[[15906354,14260767,4158376],[15295119,13191283,5723487],[5214042,3895622,15764021],[4158376,3103368,15646533],[16182488,14173500,3519915]]}},Tc=new Map;function z1(i){let t=Tc.get(i);if(!t){t=jn.clone();const e=new Gt(i);t.color.copy(e).lerp(new Gt(1,1,1),.2),t.emissive.copy(e).multiplyScalar(.55),Tc.set(i,t)}return t}class Zh{constructor(t){this.id=t;const e=zn.people.meta[t],n=zn.people.models[t],s=e.joints;this.legLen=e.L,this.height=e.h,this.hipY=s[9][1],this.ankleY=s[11][1],this.l1=Math.hypot(s[10][1]-s[9][1],s[10][2]-s[9][2]),this.l2=Math.hypot(s[11][1]-s[10][1],s[11][2]-s[10][2]),this.reach=this.l1+this.l2,e.joints.forEach((o,r)=>{const a=new uh,l=yo[r]<0?[0,0,0]:e.joints[yo[r]];a.position.set(o[0]-l[0],o[1]-l[1],o[2]-l[2]),this.at.push(a.position.clone()),this.b.push(a),yo[r]>=0&&this.b[yo[r]].add(a)}),this.root.add(this.inner),this.inner.add(this.b[0]),this.spine=this.b[1],this.head=this.b[2],this.root.updateMatrixWorld(!0),this.mesh=new gd(n,jn),this.inner.add(this.mesh),this.mesh.bind(new Ga(this.b),new ge),this.mesh.castShadow=this.mesh.receiveShadow=!0,this.mesh.boundingSphere=new Oi(new z(0,e.h*.5,0),e.h*1.2),this.hatSpot.position.y=e.hat,this.head.add(this.hatSpot),this.hold.position.set(e.hold[0],e.hold[1]-e.joints[1][1],e.hold[2]),this.spine.add(this.hold),this.crook.position.set(e.joints[3][0]*.95,e.joints[3][1]-e.joints[1][1]-e.h*.17,e.h*.1),this.spine.add(this.crook)}root=new ue;inner=new ue;head;spine;hold=new Oe;hatSpot=new Oe;crook=new Oe;b=[];at=[];mesh;cur={...Rr};legLen;height;phase=0;t=Math.random()*9;animT=0;last="idle";hipY=0;ankleY=0;l1=.2;l2=.18;reach=.38;anim="idle";speed=0;air=!1;vy=0;steer=0;mood=null;talk=0;anger=0;look={yaw:0,pitch:0};lookNow={yaw:0,pitch:0};face=[0,0,.75,1];blink=2;hair={x:0,z:0,vx:0,vz:0,yaw:NaN,sp:0};scale=1;onStep=()=>{};turnRate=0;accel=0;lastSpeed=0;wasAir=!1;airFall=0;landT=0;landK=0;striding=!1;glance={yaw:0,to:0,hold:0,wait:2+Math.random()*3};stance=1;stanceT=3+Math.random()*4;stanceV=0;coatFor=0;creamFor=0;cream=null;coat(t,e){this.mesh.material=z1(t),this.coatFor=e}pie(t,e,n=1){this.cream&&this.head.remove(this.cream);const s=this.hatSpot.position.y,o=new c1,r=s*.36*n;o.blob(r,t,0,s*.5,s*.36,1.05,.95,.42).blob(r*.55,t,r*.8,s*.62,s*.3,1,.8,.5).blob(r*.5,t,-r*.8,s*.38,s*.32,1,1.1,.5).blob(r*.42,t,r*.35,s*.16,s*.34,.8,1.4,.6).blob(r*.38,t,-r*.3,s*.86,s*.26,1.2,.7,.6),this.cream=o.mesh(),this.head.add(this.cream),this.creamFor=e}wash(){this.coatFor=Math.min(this.coatFor,.01),this.creamFor=Math.min(this.creamFor,.01)}get dirty(){return this.coatFor>0||this.creamFor>0}outfit=0;dress(){const t=O1[this.id];if(!t)return;this.outfit=(this.outfit+1)%(t.to.length+1);let e=zn.people.models[this.id];this.outfit&&t.from.forEach((n,s)=>{e=qh(e,n,t.to[this.outfit-1][s])}),this.mesh.geometry=e}snap(){const t=this.targetPose(0,!1);this.cur={...Rr,...t},this.lookNow.yaw=this.look.yaw,this.lookNow.pitch=this.look.pitch,this.hair.x=0,this.hair.z=0,this.hair.vx=0,this.hair.vz=0,this.glance.yaw=0,this.glance.to=0,this.glance.hold=0,this.applyPose(0),this.yawReset(),this.root.updateMatrixWorld(!0)}yawReset(){this.hair.yaw=this.root.rotation.y,this.turnRate=0}targetPose(t,e){const n=this.t,s=this.speed,o={...Rr,...N1[this.anim](n)},r=o.y>-.9&&!o.tilt,a=s>.25&&r&&!this.air;if(this.striding=a,a){const c=Bt((s-.6)/4.5),h=this.reach/.384,u=.5-c*.24,p=.46+c*.48,d=this.reach*Math.sin(p)*.92,f=Math.max(.12,d/u);if(e){const X=this.phase;this.phase+=t*li*s/f,Math.floor(X/li)!==Math.floor(this.phase/li)&&this.onStep()}const _=(this.phase/(2*li)%1+1)%1,m=.22+c*.1,g=.42+c*.35,v=.085*h,S=.025*h,M=(.012+c*.045)*h,b=(.045+c*.065)*h,w=X=>Math.max(0,X)*v+Math.max(0,-X)*S,x=X=>{const F=(_+X)%1;if(F<u){const mt=F/u,q=-m*(1-gs(.04,.28,mt))+g*gs(.65,1,mt);return{stance:!0,z:d*(1-2*mt),y:this.ankleY+w(q),pitch:q}}const V=(F-u)/(1-u),W=Math.pow(V*V*(3-2*V),1+c*.9),J=g*(1-gs(0,.38,V))-m*gs(.62,1,V);return{stance:!1,z:-d+2*d*W,y:this.ankleY+b*Math.pow(Math.sin(li*Math.pow(V,.62)),.9)+w(J),pitch:J}},y=x(0),T=x(.5),A=X=>X.y+Math.sqrt(Math.max(0,this.reach*this.reach-X.z*X.z));let C=this.hipY-M;if(y.stance&&(C=A(y)-M),T.stance&&(C=Math.min(C,A(T)-M)),!y.stance&&!T.stance){const X=_<.5?(_-u)/(.5-u):(_-(.5+u))/(.5-u),F=this.ankleY+g*v+Math.sqrt(Math.max(0,this.reach*this.reach-d*d))-M,V=this.ankleY+m*S+Math.sqrt(Math.max(0,this.reach*this.reach-d*d))-M;C=F+(V-F)*gs(0,1,X)+b*.35*Math.sin(li*Bt(X))}o.lean=(o.lean??0)+.03+c*.18;const I=o.lean??0,U=X=>{const F=Math.max(.001,C-X.y),V=Bt(Math.sqrt(X.z*X.z+F*F),Math.abs(this.l1-this.l2)+.001,this.reach-1e-4),J=Math.atan2(X.z,F)+Math.acos(Bt((this.l1*this.l1+V*V-this.l2*this.l2)/(2*this.l1*V),-1,1)),mt=li-Math.acos(Bt((this.l1*this.l1+this.l2*this.l2-V*V)/(2*this.l1*this.l2),-1,1));return{Lx:J+.05*I,Lk:mt,LF:X.pitch-.35*I}},P=U(y),D=U(T);o.Lx=P.Lx,o.Lk=P.Lk,o.LF=P.LF,o.Rx=D.Lx,o.Rk=D.Lk,o.RF=D.LF,o.y=C-this.hipY;const k=Math.cos(this.phase),N=Math.sin(this.phase);if(o.roll=(o.roll??0)-N*(.03+c*.05),o.counter=(o.counter??0)+k*(.04+c*.07),o.shift=(o.shift??0)+N*(.012+c*.015)*h,this.anim==="idle"||this.anim==="sneak"){const X=this.anim==="idle"?1:.2,F=(.38+c*.62)*X,V=.2+c*.85;X===1?(o.lx=-k*F,o.rx=k*F,o.le=V+Math.max(0,-k)*(.14+c*.28),o.re=V+Math.max(0,k)*(.14+c*.28),o.lz=.16,o.rz=.16):(o.lx=(o.lx??0)-k*F,o.rx=(o.rx??0)+k*F,o.le=(o.le??0)+c*.2*X,o.re=(o.re??0)+c*.2*X),o.hy=(o.hy??0)*.2}}if(this.air&&r){const c=Bt((this.vy+2.6)/5.4);o.Lx=(o.Lx??0)+.55+.5*c,o.Lk=(o.Lk??0)+.75+.55*c,o.Rx=(o.Rx??0)-.15+.55*c,o.Rk=(o.Rk??0)+.5+.3*c,o.Lz=.1,o.Rz=.1,o.LF=.42,o.RF=.36,o.lean=(o.lean??0)+.12*c-.05*(1-c),o.roll=(o.roll??0)+.05*c,(this.anim==="idle"||this.anim==="sneak")&&(o.lx=.35+2.2*c,o.rx=.3+2.25*c,o.lz=.92-.42*c,o.rz=.97-.47*c,o.le=.65-.45*c,o.re=.65-.45*c,o.hx=(o.hx??0)-.15*c+.06*(1-c),o.hy=(o.hy??0)*.2)}if(this.landT>0&&r){const c=this.landT*this.landT*this.landK,h=.7*c,u=1.35*c,p=.22*c,d=p*.3;o.y=(o.y??0)-(this.reach-(this.l1*Math.cos(h+d)+this.l2*Math.cos(h+d-u))),o.Lx=(o.Lx??0)+h,o.Rx=(o.Rx??0)+h,o.Lk=(o.Lk??0)+u,o.Rk=(o.Rk??0)+u,o.lean=(o.lean??0)+p,o.lx=(o.lx??0)+.28*c,o.rx=(o.rx??0)+.28*c,o.lz=(o.lz??0)+.25*c,o.rz=(o.rz??0)+.25*c,o.le=(o.le??0)+.35*c,o.re=(o.re??0)+.35*c}if(r&&!this.air){const c=Bt(s/4);o.tilt||(o.roll=(o.roll??0)-Bt(this.turnRate*(.022+.028*c),-.17,.17)),o.lean=(o.lean??0)+Bt(this.accel*(.008+.008*c),-.09,.1)}if(this.anim==="drive"){const c=Bt(this.steer,-1,1),h=Bt(s/16);o.twist=(o.twist??0)+c*.16,o.lean=(o.lean??0)+Math.sin(n*(4.6+h*8))*(.01+h*.022)-c*.03,o.hx=(o.hx??0)+Math.sin(n*2.1)*.025-h*.03,o.hy=o.hy??0,o.lx=(o.lx??0)+c*.24,o.rx=(o.rx??0)-c*.24,o.le=(o.le??0)+Math.max(0,c)*.14,o.re=(o.re??0)+Math.max(0,-c)*.14}if(this.talk>0){const c=Bt(this.talk*2);o.hx=(o.hx??0)+Math.sin(n*5.4)*.03*c,o.lean=(o.lean??0)+Math.sin(n*2.7)*.012*c}const l=this.anim==="drive"||this.anim==="sit"||this.anim==="lie"?0:Bt(s/5);return o.breath=(o.breath??0)+Math.sin(n*(1.5+l*1.6))*(.016+l*.024),this.talk>0&&(o.mouth=Math.max(o.mouth??0,.25+Math.abs(Math.sin(n*13)*Math.sin(n*7.3))*.75)),o}update(t){this.coatFor>0&&(this.coatFor-=t)<=0&&(this.mesh.material=jn),this.creamFor>0&&(this.creamFor-=t)<=0&&this.cream&&(this.head.remove(this.cream),this.cream=null),this.t+=t,this.anim!==this.last&&(this.last=this.anim,this.animT=0),this.animT+=t;const e=Math.min(t,.033),n=this.root.rotation.y,s=Number.isFinite(this.hair.yaw)?Math.atan2(Math.sin(n-this.hair.yaw),Math.cos(n-this.hair.yaw)):0;if(t>1e-4){const _=Bt(s/t,-9,9),m=Bt((this.speed-this.lastSpeed)/t,-12,12);this.turnRate=Ne(this.turnRate,Math.abs(s)>.5?0:_,9,e),this.accel=Ne(this.accel,m,7,e)}this.lastSpeed=this.speed,this.air?(this.wasAir||(this.airFall=this.vy),this.airFall=Math.min(this.airFall,this.vy)):this.wasAir&&(this.landK=Bt(-this.airFall/7.5,.3,1),this.landT=1,this.airFall=0),this.wasAir=this.air,this.landT>0&&(this.landT=Math.max(0,this.landT-t/.3));const o=this.targetPose(t,!0),r=this.anim==="idle"&&!this.striding&&!this.air&&this.speed<.25,a=this.glance,l=Math.abs(this.look.yaw)<.05&&this.talk<=0;r&&l?a.hold>0?(a.hold-=t)<=0&&(a.to=0):(a.wait-=t)<=0&&(a.to=(Math.random()*2-1)*.42,a.hold=1.2+Math.random()*.8,a.wait=2.5+Math.random()*4.5):(a.to=0,a.hold=0,a.wait=Math.max(a.wait,1.5)),a.yaw=Ne(a.yaw,a.to,Math.abs(a.to)>Math.abs(a.yaw)?9:4,t),this.talk>0&&(this.talk-=t),r&&(this.stanceT-=t)<=0&&(this.stance=-this.stance,this.stanceT=4+Math.random()*5),this.stanceV=Ne(this.stanceV,r?this.stance:0,1.2,t);const c=this.stanceV,h=Math.abs(c);h>.001&&(o.shift=(o.shift??0)+c*.022,o.roll=(o.roll??0)+c*.03,c>0?(o.Rk=(o.Rk??0)+h*.12,o.Rz=(o.Rz??0)+h*.03):(o.Lk=(o.Lk??0)+h*.12,o.Lz=(o.Lz??0)+h*.03));const u=this.cur,p=Bt((this.speed-.6)/4.5),d=this.striding?42+p*20:this.landT>0?24:["startle","kick","throw","ola","slip"].includes(this.anim)?26:14,f=this.anim==="idle"&&!this.striding&&!this.air;for(const _ in u){const m=_,g=f?/^[lr][xze]$/.test(_)?d*.55:_[0]==="h"?d*.75:d:d;u[m]=Ne(u[m],o[m],g,t)}this.applyPose(t)}applyPose(t){const e=this.cur,n=this.b,s=this.legLen,o=this.speed,r=e.y<-.2?e.y<=-1?-(s*.42)*(2+e.y)-s*.84*(-1-e.y):s*.42*e.y:e.y;this.inner.rotation.x=e.tilt,this.inner.position.y=e.tilt<0?-e.tilt*this.height*.07:0,this.inner.position.z=e.tilt<0?-e.tilt*this.height*.3:0,n[0].position.set(this.at[0].x+e.shift,this.at[0].y+r,this.at[0].z),n[0].rotation.set(e.lean*.35,e.twist*.25-e.counter,e.roll*.5),n[1].rotation.set(e.lean*.65+e.breath,e.twist*.75+e.counter*2,e.roll*.5),this.lookNow.yaw=Ne(this.lookNow.yaw,this.look.yaw,9,t),this.lookNow.pitch=Ne(this.lookNow.pitch,this.look.pitch,9,t),n[2].rotation.set(e.hx-e.lean*.6+this.lookNow.pitch-e.breath*.7,e.hy+this.lookNow.yaw+this.glance.yaw-e.twist*.7-e.counter*.7,e.hz-e.roll*.5),n[3].rotation.set(-e.lx,0,e.lz),n[6].rotation.set(-e.rx,0,-e.rz),n[4].rotation.x=-e.le,n[7].rotation.x=-e.re;const a=e.lean*.3;n[9].rotation.set(-e.Lx-a,-e.twist*.2+e.counter,e.Lz-e.roll*.4),n[12].rotation.set(-e.Rx-a,-e.twist*.2+e.counter,-e.Rz-e.roll*.4),n[10].rotation.x=e.Lk,n[13].rotation.x=e.Rk,n[11].rotation.x=e.LF+e.Lx+a-e.Lk,n[14].rotation.x=e.RF+e.Rx+a-e.Rk;const l=this.hair,c=this.root.rotation.y,h=Number.isFinite(l.yaw)?Math.atan2(Math.sin(c-l.yaw),Math.cos(c-l.yaw))/Math.max(t,.004):0,u=(o-l.sp)/Math.max(t,.004);l.yaw=c,l.sp=o;const p=Bt(o*.07+u*.008-e.y*.5,-.5,.6)+n[2].rotation.x*-.4+(o>.4?Math.sin(this.phase*2)*.05:0),d=Bt(h*.05,-.5,.5)-n[2].rotation.z*.6,f=Math.min(t,.033);l.vx+=((p-l.x)*130-l.vx*13)*f,l.vz+=((d-l.z)*130-l.vz*13)*f,l.x+=l.vx*f,l.z+=l.vz*f,n[15].rotation.set(Bt(l.x,-.35,.7),0,Bt(l.z,-.5,.5));const _=U1[this.mood??(this.anger>.5?"angry":F1[this.anim]??"calm")],m=this.face,g=this.anim==="idle"&&!this.mood&&this.anger<=.5?1:0,v=[_[0],_[1]+g*.008*Math.sin(this.t*.8),_[2]+g*.06*Math.sin(this.t*.45+1),_[3]];if(t<=0)for(let x=0;x<4;x++)m[x]=v[x];else for(let x=0;x<4;x++)m[x]=Ne(m[x],v[x],14,t);this.blink-=t,this.blink<-.13&&(this.blink=1.6+Math.random()*3.6);const S=t<=0?m[3]:this.blink<0?.1:m[3];n[16].scale.y=t<=0?S:Ne(n[16].scale.y,S,40,t),n[17].rotation.z=m[0],n[18].rotation.z=-m[0],n[17].position.y=this.at[17].y+m[1],n[18].position.y=this.at[18].y+m[1];const M=e.mouth,b=M>.06?M:.001;n[20].scale.set(b>.01?.55+M*.45:.001,b,b>.01?1:.001);const w=M>.12?.001:m[2];n[19].scale.set(Math.min(1.2,Math.abs(w)+.15)*(M>.12?.001:1),w,M>.12?.001:1)}}const ke=[{id:"gaia",name:"Gaia",color:"#ec5ea6",hex:15490726,defaultKart:3,seatScale:1,voicePitch:[300,1.2]},{id:"elian",name:"Elian",color:"#35b5ab",hex:3519915,defaultKart:1,seatScale:1.05,voicePitch:[345,1.28]},{id:"marta",name:"Marta",color:"#f08f35",hex:15765301,defaultKart:2,seatScale:.78,voicePitch:[212,1.06]},{id:"hektor",name:"Hektor",color:"#5878d6",hex:5798102,defaultKart:5,seatScale:.74,voicePitch:[115,.98]}],Ti=[{id:"pedal_red",icon:"🏎️",name:{es:"Bólido Rojo",pl:"Czerwony Bolid",en:"Red Racer"},model:"pedalcar_red",wheel:"wheel_small",scale:1.18,seat:[0,.34,-.18],stats:{speed:4,turn:4,boost:4}},{id:"pedal_blue",icon:"🚙",name:{es:"Rayo Azul",pl:"Niebieska Strzała",en:"Blue Bolt"},model:"pedalcar_blue",wheel:"wheel_small",scale:1.18,seat:[0,.34,-.18],stats:{speed:4,turn:5,boost:3}},{id:"pedal_sun",icon:"🌟",name:{es:"Kart Solar",pl:"Słoneczny Kart",en:"Sunny Kart"},model:"pedalcar_red",paintFrom:14043712,paintTo:16041541,wheel:"wheel_small",scale:1.18,seat:[0,.34,-.18],stats:{speed:3,turn:4,boost:5}},{id:"pedal_pink",icon:"💖",name:{es:"Kart Rosa",pl:"Różowy Kart",en:"Pink Comet"},model:"pedalcar_red",paintFrom:14043712,paintTo:15490726,wheel:"wheel_small",scale:1.18,seat:[0,.34,-.18],stats:{speed:3,turn:5,boost:4}},{id:"pedal_mint",icon:"🍀",name:{es:"Kart Menta",pl:"Miętowy Kart",en:"Mint Kart"},model:"pedalcar_red",paintFrom:14043712,paintTo:3978150,wheel:"wheel_small",scale:1.18,seat:[0,.34,-.18],stats:{speed:4,turn:4,boost:4}},{id:"jeep",icon:"🛻",name:{es:"Jeep Safari",pl:"Jeep Safari",en:"Safari Jeep"},model:"car_jeep",paintFrom:14043712,paintTo:6130252,wheel:"wheel_car",scale:.62,seat:[.16,.44,-.14],stats:{speed:5,turn:3,boost:3}},{id:"moped",icon:"🛵",name:{es:"Vespa Playa",pl:"Skuter Plażowy",en:"Beach Scooter"},model:"moped",scale:1,seat:[0,.5,-.22],stats:{speed:3,turn:5,boost:5}},{id:"sleigh",icon:"🛷",name:{es:"Trineo Noel",pl:"Sanie Mikołaja",en:"Santa Sleigh"},model:"sleigh",scale:.64,ry:-Math.PI/2,seat:[0,.3,-.32],stats:{speed:5,turn:3,boost:5}},{id:"traktor",icon:"🚜",name:{es:"Tractor Rojo",pl:"Czerwony Traktor",en:"Red Tractor"},model:"traktor",scale:.72,seat:[0,.78,-.42],stats:{speed:5,turn:3,boost:3}},{id:"plane",icon:"✈️",name:{es:"Avioneta Turbo",pl:"Samolot Turbo",en:"Turbo Biplane"},model:"samolot",propeller:[0,0,1.2],scale:.7,yOff:.56,seat:[0,.54,-.14],stats:{speed:5,turn:4,boost:5}},{id:"train",icon:"🚂",name:{es:"Tren Madera",pl:"Drewniana Ciuchcia",en:"Wooden Loco"},model:"loko_z",wheel:"kolo_z",scale:.68,seat:[0,.78,-.48],stats:{speed:4,turn:3,boost:4}},{id:"flamingo",icon:"🦩",name:{es:"Flamenco Veloz",pl:"Szybki Flaming",en:"Speed Flamingo"},model:"flamingo",scale:1.04,yOff:.54,customWheels:[[.44,.17,.42],[-.44,.17,.42],[.44,.17,-.42],[-.44,.17,-.42]],seat:[0,.44,-.02],stats:{speed:3,turn:5,boost:5}},{id:"eurovan",icon:"🚐",name:{es:"VW Eurovan Azul",pl:"Niebieski VW Eurovan",en:"Blue VW Eurovan"},model:"car_van",scale:.66,customChassis:B1,seat:[0,.76,.18],stats:{speed:5,turn:4,boost:4}}];function B1(i){const t=Ut({color:2845872}),e=Ut({color:1986181}),n=Ut({color:3092792}),s=Ut({color:9226206,transparent:!0,opacity:.72}),o=Ut({color:15134194}),r=Ut({color:16774084}),a=Ut({color:16031031}),l=Ut({color:14041146}),c=Ut({color:15920868}),h=(d,f,_,m,g,v,S,M=0)=>{const b=new Z(new $t(d,f,_),m);return b.position.set(g,v,S),M&&(b.rotation.x=M),b.castShadow=b.receiveShadow=!0,i.add(b),b};h(1.76,.74,3.22,t,0,.72,-.06),h(1.7,.44,.92,t,0,.9,1.38,.24),h(1.84,.24,.34,n,0,.38,1.72),h(1.84,.24,.3,n,0,.38,-1.68);for(const d of[-1,1])h(.06,.12,1.48,n,d*.88,.46,.02);h(1.72,.9,1.74,t,0,1.48,-.78),h(1.56,.12,1.66,c,0,1.97,-.78);for(const d of[-1,1])h(.06,.1,1.5,n,d*.62,2.04,-.78),h(.11,.78,.12,e,d*.8,1.42,.96,-.26),h(.16,.22,.1,n,d*.96,1.16,.96),h(.04,.045,1.35,n,d*.89,1,-.68),h(.05,.56,1.46,s,d*.86,1.48,-.78),h(.24,.34,.06,l,d*.7,.86,-1.68),h(.24,.14,.06,a,d*.7,.62,-1.68);h(1.66,.1,.14,t,0,1.8,.84),h(1.54,.66,.06,s,0,1.42,.97,-.26),h(1.36,.54,.05,s,0,1.52,-1.65),h(.54,.16,.05,o,0,.7,-1.68),h(1.52,.12,2.9,n,0,.34,-.02);for(const d of[-1,1])h(.1,.12,.74,e,d*.87,.64,1.08),h(.1,.12,.74,e,d*.87,.64,-1.04),h(.05,.05,1.5,o,d*.87,1.2,-.78),h(.18,.72,1.38,t,d*.83,.96,.36),h(.22,.1,.06,r,d*.56,.36,1.88);h(1.58,.44,.56,n,0,.98,.86),h(1.3,.06,.1,o,0,2.08,-.22),h(1.3,.06,.1,o,0,2.08,-1.32),h(.96,.28,.06,n,0,.74,1.84);for(const d of[-1,1])h(.32,.22,.06,r,d*.6,.74,1.84),h(.12,.22,.14,a,d*.81,.74,1.78);const u=new Z(new Ee(.14,.14,.05,18),o);u.rotation.x=Math.PI/2,u.position.set(0,.76,1.88),i.add(u);const p=new Z(new Ee(.1,.1,.055,18),e);return p.rotation.x=Math.PI/2,p.position.set(0,.76,1.885),i.add(p),{wheels:[[.78,.31,1.08],[-.78,.31,1.08],[.78,.31,-1.04],[-.78,.31,-1.04]],wheelModel:"wheel_car",wr:.31}}const Cr=i=>i.name[Sn],Ac=new Map;function G1(i){if(i.paintFrom===void 0||i.paintTo===void 0)return wc(i.model);const t=`${i.model}_${i.paintFrom}_${i.paintTo}`;let e=Ac.get(t);return e||(e=D1(wc(i.model),i.paintFrom,i.paintTo),Ac.set(t,e)),e}let Pr=null,So=null;function H1(){if(!Pr){const e=document.createElement("canvas");e.width=64,e.height=64;const n=e.getContext("2d"),s=n.createRadialGradient(32,32,4,32,32,30);s.addColorStop(0,"rgba(18, 22, 34, 0.52)"),s.addColorStop(.58,"rgba(18, 22, 34, 0.24)"),s.addColorStop(1,"rgba(18, 22, 34, 0)"),n.fillStyle=s,n.fillRect(0,0,64,64),Pr=new zs(e)}So||(So=new dn(1.9,2.8),So.rotateX(-Math.PI/2));const i=new ce({map:Pr,transparent:!0,opacity:.9,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1}),t=new Z(So,i);return t.renderOrder=1,t}function V1(i,t){const e=new ue,n=new ue;e.add(n);const s=new ue;if(s.scale.setScalar(t.scale),s.position.y=(t.yOff??0)*t.scale,t.ry&&(s.rotation.y=t.ry),n.add(s),t.id.startsWith("pedal_")){const b=new Z(new $t(.6,.03,1),Ut({color:2500915}));b.position.set(0,.115,.02),b.castShadow=!0,s.add(b)}const o=[],r=[];let a=.24;if(t.customChassis){const b=t.customChassis(s);a=b.wr*t.scale;for(const w of b.wheels){const x=new ue;x.position.set(w[0],w[1],w[2]);const y=Ve(b.wheelModel);x.add(y),s.add(x),o.push(y),w[2]>0&&r.push(x)}}else{const b=new Z(G1(t),jn);if(b.castShadow=b.receiveShadow=!0,s.add(b),t.wheel){const w=I1(t.model);a=(w.wr??.24)*t.scale;for(const x of w.wheels??[]){const y=new ue;y.position.set(x[0],x[1],x[2]);const T=Ve(t.wheel);y.add(T),s.add(y),o.push(T),x[2]>0&&r.push(y)}}else if(t.customWheels){a=.17;for(const w of t.customWheels){const x=new ue;x.position.set(w[0],w[1],w[2]);const y=Ve("wheel_small");x.add(y),n.add(x),o.push(y),w[2]>0&&r.push(x)}}}let l=null;t.propeller&&(l=Ve("smiglo"),l.position.set(...t.propeller),s.add(l));const c=new Zh(i.id);c.anim="drive",c.root.scale.setScalar(i.seatScale),c.root.position.set(t.seat[0],t.seat[1]-c.legLen*.52*i.seatScale,t.seat[2]),c.snap(),n.add(c.root);const h=new Z(new We(.24,.85,10),new ce({color:16754740,transparent:!0,opacity:.9}));h.rotation.x=-Math.PI/2,h.position.set(0,.34,-1.15),h.visible=!1,n.add(h);const u=new ue,p=new Z(new Xe(1.16,18,14),new ce({color:16770125,transparent:!0,opacity:.2,blending:Qn,depthWrite:!1}));p.name="aura",u.add(p);const d=new qa(.18,0),f=[16734558,16763450,9095462,3918299,15490726];for(let b=0;b<5;b++){const w=b/5*Math.PI*2,x=new Z(d,new ce({color:f[b]}));x.position.set(Math.cos(w)*1.18,.05+Math.sin(w*2)*.2,Math.sin(w)*1.18),x.name="gem",u.add(x)}u.position.set(0,.72,0),u.visible=!1,n.add(u);const _=new ue,m=new We(.65,3.6,10,1,!0);m.translate(0,-1.8,0),m.rotateX(-Math.PI/2);const g=new ce({color:16774064,transparent:!0,opacity:.09,blending:Qn,depthWrite:!1,side:Me}),v=new Xe(.11,6,6),S=new ce({color:16728642});for(const b of[-.4,.4]){const w=new Z(m,g);w.position.set(b,.42,1.18),w.rotation.x=.08,_.add(w);const x=new Z(v,S);x.position.set(b,.42,-.95),_.add(x)}_.visible=!1,n.add(_);const M=H1();return{root:e,tilt:n,rig:c,wheels:o,frontWheels:r,propeller:l,flame:h,shield:u,shadowBlob:M,headGlow:_,wr:a}}function $h(i,t,e){return Math.max(t,Math.min(e,i))}function Nn(i,t,e){const n=$h((e-i)/(t-i),0,1);return n*n*(3-2*n)}function Lr(i,t,e,n=.55,s=1.35){const o=i.length,r=new Float32Array(o*2*3),a=[];for(let c=0;c<o;c++){const h=c/Math.max(1,o-1),u=Nn(0,.14,h)*Nn(1,.86,h),p=1+Math.sin(c*s)*n+Math.cos(c*s*.53)*n*.35,d=e*u*p,[f,_]=i[c],[m,g]=t[c],v=c*2;if(r[v*3]=f-m*d*.55,r[v*3+1]=0,r[v*3+2]=_-g*d*.55,r[(v+1)*3]=f+m*d*.95,r[(v+1)*3+1]=0,r[(v+1)*3+2]=_+g*d*.95,c<o-1){const S=c*2;a.push(S,S+1,S+2,S+1,S+3,S+2)}}const l=new pe;return l.setAttribute("position",new Re(r,3)),l.setIndex(a),l.computeVertexNormals(),l}function W1(i,t,e,n,s="cheer",o=!0){const r=i.atU(e,0,0),a=i.atU(e,n,0);if(i.minClearance(a.x,a.z)<i.def.halfWidth+1.8)return;const l=o?i.terrainY(a.x,a.z):a.y,c=Math.atan2(r.x-a.x,r.z-a.z);i.addSpectator(t,a.x,l,a.z,c,s)}function An(i,t,e,n,s={}){const o=i.atU(e,n,0);return i.placeGrounded(t,o.x,o.z,{ry:o.yaw+(s.ryOff??0),scale:s.scale,minExtra:s.minExtra??2,centerXZ:!0,sink:s.sink??.22,maxSlope:s.maxSlope,yOff:s.yOff})}const X1={id:"beach",icon:"🏖️",name:{es:"Playa de Nerja",pl:"Plaża w Nerji",en:"Nerja Beach"},subtitle:{es:"Acantilados, cueva marina y playa",pl:"Klify, morska jaskinia i plaża",en:"Coastal cliffs, sea cave & sunny surf"},song:"surf",halfWidth:6.8,wallMargin:.4,grip:.96,offroadDrag:.72,roadStyle:"boardwalk",sky:{up:8902143,down:16771270,sun:16774356,fog:13168374},ground:16046232,road:14264170,roadAlt:13210455,curbA:15294294,curbB:16775403,bridgeColor:14603459,pierColor:12365464,color:"#2dc2c9",points:[[-22,.7,36,0],[-28,.6,4,-.05],[-34,.8,-28,.14],[-16,2.2,-56,.17],[16,6.2,-62,.18],[46,10.4,-46,.19],[52,10.6,-12,.16],[40,9.8,16,.12],[22,8.2,36,-.15],[32,5.6,60,.17],[10,3.2,74,.16],[-16,1.4,60,.12]],boosts:[[.08,-2],[.24,1.6],[.39,0],[.53,-1.8],[.67,0],[.86,0],[.96,1.8]],ramps:[[.19,1,10],[.47,0,10.6],[.75,-1.2,9.8]],itemRows:[.12,.34,.58,.79],bridges:[[.61,.73]],shortcuts:[{uStart:.08,uEnd:.16,side:1,extraWidth:4,color:16242548}],terrain(i,t){const e=Nn(-24,-44,i),n=Math.hypot((i-24)*.9,(t-24)*1.05),s=1-Nn(14,29,n),o=Math.max(e,s*.92),r=.85+Math.sin(i*.055+t*.04)*1.1+Math.cos(i*.09-t*.075)*.65+Math.sin((i+t)*.03)*.55,a=Nn(20,62,i),l=Nn(-32,-74,t)*Nn(-30,8,i),c=Nn(54,105,i)+Nn(-66,-110,t)*.8,h=Math.max(a*11.2,l*10.8)+c*6.8,u=h>2?Math.sin(h*1.05)*.45:0,p=Math.hypot((i-16)*.75,(t-78)*.85),d=(1-Nn(16,44,p))*11.5,f=r+h+u+d,_=-2.35+Math.sin(i*.08)*.25+Math.cos(t*.07)*.2,m=f*(1-o)+_*o;let g=16046232;return m<-.7?g=5942968:m<.15?g=14664068:m>9.4?g=8237924:m>5.2&&(g=13217926),{y:m,color:g,slopeColor:10192752}},build(i){const t=new dn(310,340),e=Ut({color:2002856}),n=new dn(310,340,24,24),s=new ce({color:3524564,transparent:!0,opacity:.78});i.trackDisposable(t,e,n,s);const o=new Z(t,e);o.rotation.x=-Math.PI/2,o.position.set(-45,-.82,6),i.add(o);const r=new Z(n,s);r.rotation.x=-Math.PI/2,r.position.set(-45,-.55,6),i.add(r);const a=170,l=new Float32Array(a*3),c=new Float32Array(a*3),h=new Float32Array(a*3),u=new Float32Array(a),p=new Float32Array(a);let d=48271;const f=()=>(d=d*16807%2147483647,(d-1)/2147483646),_=[new Gt(16774592),new Gt(16769149),new Gt(16777215)];for(let ft=0;ft<a;ft++){let Mt,bt;if(ft<130)Mt=-112+f()*72,bt=-68+f()*140;else{const E=f()*Math.PI*2,Y=1.5+Math.sqrt(f())*9.8;Mt=23.5+Math.cos(E)*Y,bt=24.5+Math.sin(E)*(Y*.88)}l[ft*3]=Mt,l[ft*3+1]=-.44,l[ft*3+2]=bt;const L=_[ft%_.length];h[ft*3]=L.r,h[ft*3+1]=L.g,h[ft*3+2]=L.b,u[ft]=f()*Math.PI*2,p[ft]=1.6+f()*2.4}const m=new pe;m.setAttribute("position",new Re(l,3)),m.setAttribute("color",new Re(c,3));const g=new mi({size:.72,vertexColors:!0,transparent:!0,opacity:.88,depthWrite:!1,blending:Qn});i.trackDisposable(m,g);const v=new Ii(m,g);i.add(v);const S=new ce({color:16056063,transparent:!0,opacity:.74,side:Me}),M=new ce({color:10285302,transparent:!0,opacity:.46,side:Me});i.trackDisposable(S,M);const b=[],w=[];for(let ft=-66;ft<=70;ft+=4){let Mt=-42;for(let bt=-22;bt>=-54;bt-=.75)if(i.terrainY(bt,ft)<=-.55){Mt=bt;break}b.push(Mt),w.push(ft)}const x=[],y=[];for(let ft=0;ft<b.length;ft++){let Mt=0,bt=0;for(let L=-2;L<=2;L++){const E=$h(ft+L,0,b.length-1);Mt+=b[E],bt++}x.push([Mt/bt,w[ft]])}for(let ft=0;ft<x.length;ft++){const Mt=x[Math.max(0,ft-1)],bt=x[Math.min(x.length-1,ft+1)],L=bt[0]-Mt[0],E=bt[1]-Mt[1],Y=Math.hypot(L,E)||1;y.push([-E/Y,L/Y])}const T=[],A=[{offset:.4,width:1.55,mat:S,baseY:-.47,phase:0,amp:1.35,freq:.9},{offset:2.9,width:2.35,mat:M,baseY:-.49,phase:1.3,amp:1.75,freq:.72},{offset:5.4,width:1.05,mat:S,baseY:-.48,phase:2.6,amp:2.1,freq:1.15}];for(const ft of A){const Mt=x.map(([E,Y],vt)=>[E+y[vt][0]*ft.offset,Y+y[vt][1]*ft.offset]),bt=Lr(Mt,y,ft.width,.48,ft.freq);i.trackDisposable(bt);const L=new Z(bt,ft.mat);L.position.y=ft.baseY,i.add(L),T.push({mesh:L,nx:-1,nz:0,baseY:ft.baseY,phase:ft.phase,amp:ft.amp})}const C=[],I=[];for(let ft=0;ft<=26;ft++){const Mt=-.3+ft/26*(Math.PI*2+.05),bt=12.2+Math.sin(Mt*3)*1.1,L=10.6+Math.cos(Mt*2)*.9;C.push([23.5+Math.cos(Mt)*bt,24.5+Math.sin(Mt)*L]),I.push([-Math.cos(Mt),-Math.sin(Mt)])}const U=Lr(C,I,1.05,.5,1.2),P=Lr(C,I,2,.35,.85);i.trackDisposable(U,P);const D=new Z(U,S);D.position.y=-.47,i.add(D);const k=new Z(P,M);k.position.y=-.49,i.add(k);const N=[5,10,15,20,25,30];for(const ft of N){if(ft>=x.length)continue;const[Mt,bt]=x[ft];i.addEmitter(Mt-.8,-.36,bt,{color:[15269119,10416375,16777215],rate:5,spread:1.5,up:1.9,size:.24,life:.95,grav:4.8})}i.addEmitter(23.5,-.36,15,{color:[15269119,10416375,16777215],rate:5,spread:1.8,up:1.8,size:.24,life:.9,grav:4.8});const X=[],F=(ft,Mt,bt,L,E=1.1,Y=-.52)=>{const vt=i.put(ft,Mt,Y,bt,L,E);X.push({obj:vt,baseY:Y,phase:Mt*.13+bt*.09,rollAmp:.08})};F("rowboat_red",-50,22,.5,1.25),F("rowboat_blue",-56,-12,-.7,1.25),F("pedalo",-47,-38,1.1,1.2),F("rowboat_red",24,25,.8,1.15),F("pedalo",18,19,-.4,1.1),F("buoy",-48,42,0,1.25,-.48),F("buoy",-46,8,.4,1.25,-.48),F("buoy",-52,-24,.8,1.25,-.48),F("buoy",28,30,.2,1.15,-.48),F("buoy",15,29,.6,1.15,-.48),F("flamingo",10,14,-.6,1.3,-.08);const V=new $t(1.55,.55,3.8),W=new We(1.08,1.4,4);W.rotateX(Math.PI/2),W.rotateZ(Math.PI/4);const J=new Ee(.08,.1,4.6,6),mt=new We(1.45,3.6,3);mt.scale(.12,1,1);const q=new We(.95,2.5,3);q.scale(.1,1,1);const ut=new We(.16,.72,3);ut.rotateX(-Math.PI/2);const st=Ut({color:16513265}),_t=Ut({color:15294294}),$=Ut({color:3123388}),et=Ut({color:10251842}),ht=Ut({color:16775403}),lt=Ut({color:16743270}),gt=Ut({color:5427673});i.trackDisposable(V,W,J,mt,q,ut,st,_t,$,et,ht,lt,gt);const dt=[],G=[[-78,2,10,24,.11,.3,1.35,_t,lt],[-74,-42,8,14,-.14,.65,1.15,$,gt]];for(const[ft,Mt,bt,L,E,Y,vt,xt,St]of G){const Et=new ue,rt=new Z(V,st);rt.position.y=.2,rt.castShadow=!0;const ct=new Z(W,xt);ct.position.set(0,.22,2.35),ct.scale.set(.95,.42,1);const wt=new Z(J,et);wt.position.set(0,2.45,.1);const O=new Z(mt,ht);O.position.set(.06,2.65,-.58),O.rotation.y=.12;const pt=new Z(q,St);pt.position.set(-.04,2.1,1.15),pt.rotation.y=-.1;const at=new Z(ut,St);at.position.set(0,4.72,-.26),Et.add(rt,ct,wt,O,pt,at),Et.scale.setScalar(vt),i.add(Et),dt.push({root:Et,cx:ft,cz:Mt,rx:bt,rz:L,speed:E,phase:Y,scale:vt})}const tt=new We(.18,.95,6);tt.rotateX(Math.PI/2);const K=new $t(.92,.06,.34);K.translate(.46,0,0);const it=new $t(.32,.055,.24);it.translate(.96,0,-.04);const ot=new We(.06,.22,4);ot.rotateX(Math.PI/2);const At=Ut({color:16514559}),yt=Ut({color:11188164}),Wt=Ut({color:15900477});i.trackDisposable(tt,K,it,ot,At,yt,Wt);const ee=[],oe=[[-20,8,18,14,15.5,.34,0],[-28,-14,22,16,18,.29,1.4],[-10,28,16,12,14,.38,2.7],[34,-22,20,17,22.5,.27,.9],[44,-8,15,19,24.5,.31,3.6],[22,24,17,13,19,.35,4.8],[-14,-40,20,14,17,.32,5.5]];for(let ft=0;ft<oe.length;ft++){const[Mt,bt,L,E,Y,vt,xt]=oe[ft],St=new ue,Et=new Z(tt,At);St.add(Et);const rt=new Z(ot,Wt);rt.position.set(0,.02,.54),St.add(rt);const ct=new ue;ct.position.set(.1,.06,.05),ct.add(new Z(K,At)),ct.add(new Z(it,yt)),St.add(ct);const wt=new ue;wt.position.set(-.1,.06,.05),wt.rotation.y=Math.PI,wt.add(new Z(K,At)),wt.add(new Z(it,yt)),St.add(wt),St.scale.setScalar(1.05+ft%3*.14),i.add(St),ee.push({root:St,leftWing:wt,rightWing:ct,cx:Mt,cz:bt,rx:L,rz:E,y:Y,speed:vt,phase:xt,flapRate:4.8+ft%3*.65})}i.addAnim(ft=>{r.position.y=-.55+Math.sin(ft*1.4)*.08,v.position.y=Math.sin(ft*1.4)*.06;const Mt=m.attributes.color;for(let E=0;E<a;E++){const Y=Math.max(0,Math.sin(ft*p[E]+u[E])),vt=.08+.92*Y*Y*Y*Y;Mt.setXYZ(E,h[E*3]*vt,h[E*3+1]*vt,h[E*3+2]*vt)}Mt.needsUpdate=!0;for(const E of T){const Y=Math.sin(ft*1.55+E.phase);E.mesh.position.x=E.nx*Y*E.amp,E.mesh.position.y=E.baseY+Math.sin(ft*1.4+E.phase)*.04}const bt=1+Math.sin(ft*1.45)*.06;D.scale.set(bt,1,bt),D.position.set(23.5*(1-bt),-.47+Math.sin(ft*1.4)*.04,24.5*(1-bt));const L=1+Math.sin(ft*1.2+1.1)*.08;k.scale.set(L,1,L),k.position.set(23.5*(1-L),-.49+Math.sin(ft*1.4+.9)*.04,24.5*(1-L));for(const E of X)E.obj.position.y=E.baseY+Math.sin(ft*2.1+E.phase)*.14,E.obj.rotation.z=Math.sin(ft*1.7+E.phase)*E.rollAmp,E.obj.rotation.x=Math.cos(ft*1.5+E.phase)*E.rollAmp*.7;for(const E of dt){const Y=ft*E.speed+E.phase,vt=E.cx+Math.cos(Y)*E.rx,xt=E.cz+Math.sin(Y)*E.rz,St=-Math.sin(Y)*E.rx*E.speed,Et=Math.cos(Y)*E.rz*E.speed;E.root.position.set(vt,-.56+Math.sin(ft*1.65+E.phase)*.1,xt),E.root.rotation.y=Math.atan2(St,Et),E.root.rotation.z=Math.sin(ft*1.4+E.phase)*.08+.06,E.root.rotation.x=Math.cos(ft*1.2+E.phase)*.04}for(const E of ee){const Y=ft*E.speed+E.phase,vt=E.cx+Math.cos(Y)*E.rx,xt=E.cz+Math.sin(Y)*E.rz,St=-Math.sin(Y)*E.rx,Et=Math.cos(Y)*E.rz;E.root.position.set(vt,E.y+Math.sin(ft*1.8+E.phase)*.9,xt),E.root.rotation.y=Math.atan2(St,Et),E.root.rotation.z=-.18;const rt=Math.sin(ft*E.flapRate+E.phase)*.52+.1;E.rightWing.rotation.z=rt,E.leftWing.rotation.z=rt}}),i.addGuardrail(.39,.615,1,{style:"stone",color:16249576,accent:3123388,height:1.15}),i.addGuardrail(.73,.81,1,{style:"wood",color:12158290,accent:16116953,height:1}),i.addTunnel(.815,.915,{color:8810588,innerColor:6048572,height:6.4,lanterns:!0}),i.addArch(.21,{style:"garland",color:15984075,height:6.2}),i.addArch(.29,{style:"garland",color:15984075,height:6.2}),i.addArch(.49,{style:"stone",color:16249317,accent:3126202,bannerColor:3126202,height:6.6,thickness:1.05}),An(i,"lifeguard",.07,-11.5,{ryOff:Math.PI*.5,scale:1.25,minExtra:2.2,sink:.22}),An(i,"surfrack",.05,-10.8,{ryOff:Math.PI*.4,scale:1.2,minExtra:2,sink:.22}),An(i,"hut",.11,14.8,{ryOff:-Math.PI*.5,scale:1.2,minExtra:3.5,sink:.22}),An(i,"grillboat",.13,14.5,{ryOff:-Math.PI*.3,scale:1.15,minExtra:2.5,sink:.22}),An(i,"churrovan",.03,12.6,{ryOff:-Math.PI*.55,scale:1.15,minExtra:3,sink:.22}),An(i,"icecart",.045,12.4,{ryOff:-Math.PI*.5,scale:1.2,minExtra:2.4,sink:.22}),i.placeGrounded("castle",-10,22,{ry:.4,scale:2,minExtra:3,centerXZ:!0,sink:.22}),i.placeGrounded("castle",-14,-10,{ry:-.5,scale:1.7,minExtra:3,centerXZ:!0,sink:.22}),i.placeGrounded("castle",-39,-12,{ry:.8,scale:1.6,minExtra:2.6,centerXZ:!0,sink:.22}),i.placeGrounded("sandman",-12,6,{ry:1.2,scale:1.35,minExtra:2.6,centerXZ:!0,sink:.22}),i.placeGrounded("boat_flipped",-36,16,{ry:.6,scale:1.15,minExtra:2.6,centerXZ:!0,sink:.22}),i.placeGrounded("camper",-5,21,{ry:-Math.PI*.55,scale:1.2,minExtra:3.5,centerXZ:!0,sink:.25,maxSlope:.22}),i.placeGrounded("sleigh",-8,28,{ry:-Math.PI*.35,scale:1.2,minExtra:3,centerXZ:!0,sink:.25,maxSlope:.22}),i.placeGrounded("sandman",-3,25,{ry:-.6,scale:1.3,minExtra:2.8,centerXZ:!0,sink:.22});const B=[[-9,32,.2],[-11,14,-.4],[-12,-22,.6],[-4,-36,.1],[6,-24,-.7],[2,2,.4]];for(const[ft,Mt,bt]of B)i.placeGrounded("parasol",ft,Mt,{ry:bt,scale:1.15,minExtra:2.8,centerXZ:!0,sink:.2,maxSlope:.16}),i.placeGrounded("deckchair",ft+2.1,Mt+.8,{ry:bt+.5,scale:1.1,minExtra:2.4,centerXZ:!0,sink:.2,maxSlope:.16}),i.placeGrounded("lounger",ft-2,Mt-1.1,{ry:bt-.3,scale:1.1,minExtra:2.4,centerXZ:!0,sink:.2,maxSlope:.16}),i.placeGrounded("cooler",ft+1,Mt-1.6,{ry:bt,scale:1.1,minExtra:2.2,centerXZ:!0,sink:.2,maxSlope:.16});i.placeGrounded("surfboard",-14,28,{ry:.3,scale:1.2,minExtra:2.4,centerXZ:!0,sink:.16,maxSlope:.18}),i.placeGrounded("surfboard",-12,-4,{ry:-.4,scale:1.2,minExtra:2.4,centerXZ:!0,sink:.16,maxSlope:.18}),i.placeGrounded("parasol",4,36,{ry:-.35,scale:1.22,minExtra:2.8,centerXZ:!0,sink:.2,maxSlope:.16}),i.placeGrounded("surfboard",5.8,35.2,{ry:.55,scale:1.22,minExtra:2.4,centerXZ:!0,sink:.2,maxSlope:.16}),i.placeGrounded("surfboard",2.4,36.8,{ry:-.8,scale:1.18,minExtra:2.4,centerXZ:!0,sink:.2,maxSlope:.16}),i.placeGrounded("flamingo",-36,30,{ry:.5,scale:1.3,minExtra:2.4,centerXZ:!0,sink:.14}),i.placeGrounded("cafe",68,-28,{ry:-Math.PI*.5,scale:1.15,minExtra:7.5,centerXZ:!0,plinthColor:12759707}),i.placeGrounded("hostal",69,-10,{ry:-Math.PI*.5,scale:1.15,minExtra:7.5,centerXZ:!0,plinthColor:12759707}),i.placeGrounded("hu1",64,-48,{ry:-Math.PI*.32,scale:1.1,minExtra:7.5,centerXZ:!0,plinthColor:12759707}),i.placeGrounded("hu3",44,-68,{ry:-Math.PI*.12,scale:1.1,minExtra:7.5,centerXZ:!0,plinthColor:12759707}),i.placeGrounded("ca0",62,12,{ry:-Math.PI*.58,scale:1.1,minExtra:7.5,centerXZ:!0,plinthColor:12759707}),i.placeGrounded("ca2",52,48,{ry:-Math.PI*.72,scale:1.1,minExtra:7.5,centerXZ:!0,plinthColor:12759707}),i.placeGrounded("ermita",22,-82,{ry:.15,scale:1.15,minExtra:7.5,centerXZ:!0,plinthColor:12759707});for(let ft=.44;ft<=.59;ft+=.03)An(i,"lamp",ft,-9.8,{ryOff:Math.PI*.5,scale:1.15,minExtra:2,sink:.22}),An(i,"planter",ft+.015,-9.6,{ryOff:-Math.PI*.5,scale:1.15,minExtra:2,sink:.22});i.placeAlong("cannon_base",.51,9.6,{ryOff:-Math.PI*.5,scale:1.25,onTerrain:!1,minExtra:1.8}),An(i,"bench",.47,-10.6,{ryOff:Math.PI*.5,scale:1.15,minExtra:2.2,sink:.22}),An(i,"bench",.55,-10.6,{ryOff:Math.PI*.5,scale:1.15,minExtra:2.2,sink:.22}),An(i,"signpost",.25,10.5,{ryOff:-Math.PI*.4,scale:1.2,minExtra:2.2,sink:.22});const Se=[["palm_a",-8,42,1.15],["palm_b",-4,30,1.2],["palm_a",-7,16,1.1],["palm_small",-9,0,1.25],["palm_b",-14,-18,1.2],["palm_a",-26,-42,1.15],["palm_b",-44,-42,1.1],["palm_a",-8,-42,1.2],["palm_small",4,-44,1.15],["palm_a",18,-36,1.25],["palm_b",28,-22,1.15],["palm_a",14,-12,1.2],["palm_b",4,-8,1.1],["palm_small",2,14,1.2],["palm_a",-2,26,1.15],["palm_b",8,42,1.2],["palm_a",-6,74,1.2],["palm_b",-28,70,1.15],["palm_a",-34,52,1.2],["palm_a",58,-36,1.15],["palm_b",60,-2,1.1],["palm_small",50,28,1.2],["palm_a",31,78,1.2],["palm_small",18,60,1.15],["palm_b",-18,72,1.2],["palm_small",-8,76,1.15]];for(let ft=0;ft<Se.length;ft++){const[Mt,bt,L,E]=Se[ft];i.placeGrounded(Mt,bt,L,{ry:ft*1.17,scale:E,minExtra:3,centerXZ:!0,sink:.28})}const ie=[["rock_c",-4,-68,2.4],["rock_b",10,-73,2.2],["rock_c",26,-72,2.5],["rock_c",38,-58,2.2],["rock_b",34,-36,1.9],["rock_c",36,-12,2.1],["rock_b",44,40,2.3],["rock_c",44,62,2.6],["rock_c",26,84,2.8],["rock_b",14,86,2.5],["rock_c",0,82,2.6],["rock_b",18,60,2],["rock_a",-4,66,1.9],["rock_c",-26,72,2.1],["rock_b",-40,-18,1.8],["rock_a",-38,28,1.6],["rock_c",33,73,2.7],["rock_b",20,80,2.6],["rock_c",8,84,2.9],["rock_b",-6,77,2.4],["rock_c",-16,74,2.5],["rock_b",12,62,2.1],["rock_c",2,61,2.2],["rock_a",29,60,1.9]];for(let ft=0;ft<ie.length;ft++){const[Mt,bt,L,E]=ie[ft];i.placeGrounded(Mt,bt,L,{ry:ft*.9,scale:E,minExtra:2.8,centerXZ:!0,sink:.34})}const be=[["agave",8,-48,1.3],["cactus_big",22,-46,1.2],["bush_pink",34,-46,1.3],["agave",42,-26,1.2],["bush_white",58,-20,1.3],["bush_pink",56,2,1.3],["cactus_big",48,36,1.15],["agave",30,48,1.3],["bush_pink",4,58,1.3],["flowers",-10,38,1.4],["flowers",-12,18,1.4],["bush_green",24,-68,1.3],["cypress",66,-38,1.25],["cypress",66,2,1.25]];for(let ft=0;ft<be.length;ft++){const[Mt,bt,L,E]=be[ft];i.placeGrounded(Mt,bt,L,{ry:ft*.8,scale:E,minExtra:2.6,centerXZ:!0,sink:.24})}const Ct=[["olga",.02,9.6,"cheer",!0],["manolo",.04,9.8,"wave",!0],["leo",.08,-9.6,"ola",!0],["vega",.11,-9.8,"dance",!0],["rafa",.055,10.6,"clap",!0],["lucia",.28,10,"cheer",!0],["klaus",.47,-9.8,"wave",!0],["carmen",.51,-9.8,"ola",!0],["paco",.55,-9.8,"cheer",!0],["pepa",.58,-9.6,"clap",!0],["santa",.94,9.8,"dance",!0],["nina",.97,9.8,"cheer",!0]];for(const[ft,Mt,bt,L,E]of Ct)W1(i,ft,Mt,bt,L,E)}};function Y1(i,t,e){return Math.max(t,Math.min(e,i))}function vn(i,t,e){const n=Y1((e-i)/(t-i),0,1);return n*n*(3-2*n)}function q1(i,t,e,n,s="cheer",o=!0){const r=i.atU(e,0,0),a=i.atU(e,n,0);if(i.minClearance(a.x,a.z)<i.def.halfWidth+1.8)return;const l=o?i.terrainY(a.x,a.z)-.05:a.y,c=Math.atan2(r.x-a.x,r.z-a.z);i.addSpectator(t,a.x,l,a.z,c,s)}function Qi(i,t,e,n,s={}){const o=i.atU(e,n,0);return i.placeGrounded(t,o.x,o.z,{ry:o.yaw+(s.ryOff??0),scale:s.scale,minExtra:s.minExtra??2,centerXZ:!0,sink:s.sink??.22,maxSlope:s.maxSlope,yOff:s.yOff})}const Z1={id:"plaza",icon:"🎄",name:{es:"Plaza de Nerja",pl:"Rynek w Nerji",en:"Nerja Plaza"},subtitle:{es:"Calles blancas, mercadillo y fiesta",pl:"Białe uliczki, targ i fiesta",en:"Whitewashed streets, market & fiesta"},song:"rumba",halfWidth:6.5,wallMargin:.4,grip:1,offroadDrag:.78,roadStyle:"cobble",sky:{up:16240557,down:15516574,sun:16769704,fog:15915454,night:.36},ground:15191976,road:14273464,roadAlt:13154466,curbA:14240579,curbB:16446435,bridgeColor:14668734,pierColor:12759707,color:"#e85d4a",points:[[6,.2,46,0],[-24,.2,46,0],[-52,.8,32,.15],[-56,3,0,-.09],[-62,5.6,-28,.16],[-34,8.2,-52,.15],[2,8.6,-54,.1],[38,7.8,-46,.16],[52,6.4,-18,.14],[40,4.8,12,-.1],[42,2.4,32,.15],[28,.6,46,.14]],boosts:[[.07,-1.8],[.21,1.4],[.36,0],[.52,-1.6],[.68,1.4],[.78,0],[.95,0]],ramps:[[.14,1.6,9.8],[.48,0,10.2],[.75,-1.5,9.6]],itemRows:[.11,.31,.56,.8],bridges:[[.71,.84]],shortcuts:[{uStart:.1,uEnd:.18,side:1,extraWidth:4,color:16041541}],terrain(i,t){const e=vn(-8,-60,t)*9+vn(-58,-110,t)*5.6,n=vn(-58,-98,i)*7.8+vn(-74,-124,i)*6.5,s=vn(56,102,i)*6.6*vn(38,-24,t)+vn(66,120,i)*4.8,o=vn(56,98,t)*6.2+vn(74,125,t)*5.4,r=Math.hypot(i*.92,(t-4)*1.02),a=vn(64,108,r)*(Math.sin(i*.048+t*.038)*1.8+Math.cos(i*.036-t*.052)*1.4+2.2),l=(1-vn(14,28,Math.hypot(i-44,t+4)))*4.5,c=Math.max(0,e+n+s+o+a-l),h=c>1.5?Math.sin(c*1.15)*.38:0,u=Math.sin(i*.06+t*.05)*.25+Math.cos(i*.045-t*.07)*.2,p=Math.max(0,c+h+u*vn(1,4,c)),d=i<-68||t>58||i>64||r>74;let f=15325111;if(d){const _=Math.sin(i*.065-t*.055);f=p>9||_>.15?9087069:10270824}else p>9.4?f=8561499:p>4.6?f=14334093:p>1.8&&(f=14862237);return{y:p,color:f,slopeColor:12026978}},build(i){i.addGuardrail(.34,.71,1,{style:"stone",color:16051424,accent:13196866,height:1.08}),i.addGuardrail(.4,.68,-1,{style:"stone",color:15458510,accent:12026978,height:.95}),i.addTunnel(.855,.922,{color:15853266,innerColor:14075050,height:5.9,lanterns:!0}),i.addArch(.072,{style:"garland",color:16050388,height:6.2}),i.addArch(.215,{style:"garland",color:16050388,height:6.1}),i.addArch(.3,{style:"garland",color:16050388,height:6.1}),i.addArch(.39,{style:"stone",color:16117216,accent:14240579,bannerColor:15646533,height:6.5,thickness:1}),i.addArch(.51,{style:"garland",color:16050388,height:6.2}),i.addArch(.57,{style:"garland",color:16050388,height:6.2}),i.addArch(.63,{style:"garland",color:16050388,height:6.2});const t=90,e=new Float32Array(t*3),n=new Float32Array(t*3);let s=9187;const o=()=>(s=s*16807%2147483647,(s-1)/2147483646),r=[new Gt(16769126),new Gt(16765056),new Gt(16774348),new Gt(16758216)];for(let b=0;b<t;b++){e[b*3]=-28+o()*56,e[b*3+1]=1.6+o()*12.2,e[b*3+2]=-18+o()*54;const w=r[b%r.length];n[b*3]=w.r,n[b*3+1]=w.g,n[b*3+2]=w.b}const a=new pe;a.setAttribute("position",new Re(e,3)),a.setAttribute("color",new Re(n,3));const l=new mi({size:.42,vertexColors:!0,transparent:!0,opacity:.78,depthWrite:!1});i.trackDisposable(a,l);const c=new Ii(a,l);i.add(c),i.addAnim((b,w)=>{const x=a.attributes.position;for(let y=0;y<t;y++){let T=x.getX(y)+(.35+Math.sin(b*.75+y)*.42)*w,A=x.getY(y)-(.32+y%4*.1)*w,C=x.getZ(y)+Math.cos(b*.65+y*1.17)*.35*w;A<1.2&&(A=13.8),T>28&&(T=-28),T<-28&&(T=28),C>36&&(C=-18),C<-18&&(C=36),x.setXYZ(y,T,A,C)}x.needsUpdate=!0});const h=i.terrainY(0,12);i.put("xmastree",0,h,12,0,1.65);const u=h+11.15,p=i.put("star_big",0,u,12,0,1.35);i.addAnim(b=>{p.rotation.y=b*1.4,p.position.y=u});const d=-15,f=22,_=i.terrainY(d,f);i.put("fountain",d,_,f,0,1.35),i.addEmitter(d,_+2.97*1.35,f,{color:[10217727,15268863,6082034],rate:16,spread:2.3,up:5.8,size:.28,life:1.25,grav:9.8}),i.placeOnTerrain("belen",14,22,-.35,1.25,3),i.placeOnTerrain("statue",0,-4,0,1.3,3);const m=[["stall_red",-20,32,.2],["stall_yellow",-11,33,.05],["stall_blue",-2,33,-.05],["stall_teal",8,32,-.2],["stall_pink",18,30,-.55],["stall_green",20,10,-Math.PI*.55],["stall_yellow",16,-6,-Math.PI*.72],["stall_red",-24,10,Math.PI*.48],["stall_blue",-18,-8,Math.PI*.25],["stall_pink",-8,-14,.1],["stall_teal",-20,-2,Math.PI*.38],["stall_yellow",12,-20,-.35],["stall_red",-4,-22,.2]];for(const[b,w,x,y]of m)i.placeOnTerrain(b,w,x,y,1.18,3);i.placeOnTerrain("stage",4,-18,.05,1.25,3.6),i.placeOnTerrain("tablao",-12,4,.35,1.15,3.4),i.placeOnTerrain("bar",16,0,-Math.PI*.5,1.1,4),i.placeOnTerrain("hinchable",-28,22,.45,1.15,4.5),i.placeOnTerrain("popcorncart",-6,26,.3,1.2,2.6),i.placeOnTerrain("cottoncandycart",6,26,-.3,1.2,2.6),i.placeOnTerrain("arcoglobos",-14,34,0,1.15,2.8),i.placeOnTerrain("arcoglobos",10,34,0,1.15,2.8),i.placeOnTerrain("arcoglobos",-12,-2,.35,1.1,2.8),i.placeOnTerrain("arcoglobos",4,-11,.05,1.1,2.8),i.placeOnTerrain("bench",-18,4,Math.PI*.35,1.15,2.5),i.placeOnTerrain("bench",-6,2,-Math.PI*.35,1.15,2.5),i.placeOnTerrain("bench",-2,-14,.05,1.15,2.5),i.placeOnTerrain("bench",10,-14,-.05,1.15,2.5),i.placeOnTerrain("lamp",-18,8,0,1.15,2.4),i.placeOnTerrain("lamp",-4,-12,0,1.15,2.4),i.placeOnTerrain("lamp",12,-12,0,1.15,2.4),i.placeOnTerrain("lamp",-22,18,0,1.15,2.4);const g=[["beertable",8,6,.2],["beertable",8,14,-.15],["beertable",-6,16,.4],["barreltable",12,12,0],["barreltable",12,16,.5],["barreltable",-8,10,.2]];for(const[b,w,x,y]of g)i.placeOnTerrain(b,w,x,y,1.15,2.6);const v=(b,w,x,y,T=1.1,A=6.8)=>i.placeGrounded(b,w,x,{ry:y,scale:T,minExtra:A,centerXZ:!0,plinthColor:14207666});v("iglesia",-35,-14,Math.PI*.22,1.15,7.2),v("torre",-26,-18,0,1.15,5),v("panaderia",-72,24,Math.PI*.42,1.12,7),v("mish",-70,8,Math.PI*.48,1.1,7),v("libreria",-76,-10,Math.PI*.52,1.12,7),v("hu1",-77,-28,Math.PI*.45,1.1,7),v("hu2",-67,-52,Math.PI*.28,1.1,7),v("cafe",-50,53,Math.PI*.78,1.12,6.8),v("cottage",-38,12,-Math.PI*.48,1.08,6.2),v("hu1",-68,42,Math.PI*.58,1.1,6.8),v("cottage",-76,34,Math.PI*.5,1.08,6.4),v("ca3",-60,55,Math.PI*.72,1.1,6.8),v("ca4",-42,66,Math.PI*.88,1.1,6.8),v("hu3",-64,62,Math.PI*.65,1.08,6.8),v("ermita",-44,-68,.22,1.15,7),v("hu3",-28,-68,.12,1.1,6.8),v("home",-12,-70,.05,1.1,7),v("hu5",4,-70,0,1.1,6.8),v("hu6",18,-68,-.1,1.1,6.8),v("hu7",32,-66,-.22,1.1,6.8),v("hu8",48,-60,-.38,1.1,6.8),v("ca0",-34,-84,.1,1.12,7.2),v("ca1",-16,-86,.05,1.12,7.2),v("ca2",2,-86,0,1.12,7.2),v("ca3",20,-84,-.08,1.12,7.2),v("ca4",38,-78,-.2,1.12,7.2),v("hostal",66,-34,-Math.PI*.42,1.12,7.2),v("ca5",67,-14,-Math.PI*.5,1.1,7),v("ca6",62,14,-Math.PI*.55,1.1,7),v("hu6",58,36,-Math.PI*.65,1.1,7),v("cafe",26,62,Math.PI,1.12,7),v("ca1",8,62,Math.PI,1.1,6.8),v("ca2",-10,62,Math.PI,1.1,6.8),v("panaderia",-28,62,Math.PI*.94,1.1,7),v("ca0",-18,74,Math.PI,1.08,6.8),v("ca3",0,74,Math.PI,1.08,6.8),v("ca4",18,74,Math.PI,1.08,6.8),v("cottage",38,68,-Math.PI*.85,1.08,6.4),v("hu4",52,54,-Math.PI*.72,1.08,6.8),v("cottage",-14,-34,.08,1.05,6.2),v("hu2",20,-34,-.15,1.05,6.5);for(let b=0;b<18;b++){const w=(b/18+.02)%1;if(w>.71&&w<.93)continue;const x=w>=.34&&w<=.71,y=x?-9.2:9.2;(x||w<.07||w>.205)&&Qi(i,"lamp",w,y,{ryOff:x?Math.PI*.5:-Math.PI*.5,scale:1.15,minExtra:2,sink:.22}),b%2===0&&!x&&Qi(i,"planter",w+.015,-9.2,{ryOff:Math.PI*.5,scale:1.15,minExtra:2,sink:.22})}Qi(i,"postbox",.04,-9.4,{ryOff:Math.PI*.5,scale:1.15,minExtra:2,sink:.22}),Qi(i,"bench",.09,-9.6,{ryOff:Math.PI*.5,scale:1.15,minExtra:2.2,sink:.22}),Qi(i,"bench",.54,-9.6,{ryOff:Math.PI*.5,scale:1.15,minExtra:2.2,sink:.22}),Qi(i,"signpost",.24,-9.5,{ryOff:Math.PI*.4,scale:1.2,minExtra:2,sink:.22});const S=[["tree_lemon",16,36,1.25],["tree_orange",24,24,1.3],["tree_orange",-34,2,1.3],["tree_lemon",-44,-22,1.3],["tree_orange",-24,-36,1.35],["tree_round",4,-34,1.25],["tree_orange",30,-28,1.3],["tree_lemon",34,-12,1.25],["cypress",-40,-56,1.35],["cypress",-8,-64,1.35],["cypress",24,-62,1.35],["cypress",54,-46,1.3],["cypress",-56,-74,1.4],["cypress",44,-70,1.4],["bush_pink",-46,12,1.35],["bush_pink",-48,-14,1.35],["bush_pink",-26,-42,1.35],["bush_pink",12,-42,1.35],["bush_pink",38,-36,1.35],["bush_pink",28,16,1.35],["bush_white",-6,22,1.25],["bush_white",10,18,1.25],["flowers",-18,26,1.4],["flowers",-10,26,1.4],["flowers",8,22,1.4],["hedge",-2,6,1.2],["hedge",4,6,1.2],["cypress",-62,34,1.35],["cypress",-72,48,1.4],["cypress",-54,64,1.38],["cypress",-34,70,1.35],["cypress",28,70,1.35],["cypress",48,62,1.35],["tree_orange",-58,48,1.3],["tree_lemon",-74,18,1.3],["tree_orange",-48,62,1.32],["tree_lemon",-22,68,1.28],["tree_orange",14,68,1.3],["tree_lemon",42,58,1.28],["bush_pink",-66,32,1.35],["bush_pink",-56,56,1.35],["bush_pink",-18,62,1.35],["bush_pink",18,64,1.35],["bush_pink",46,52,1.35]];for(let b=0;b<S.length;b++){const[w,x,y,T]=S[b];i.placeGrounded(w,x,y,{ry:b*.9,scale:T,minExtra:2.5,sink:.16,maxSlope:.42})}i.placeGrounded("bigpot",20,36,{ry:-.3,scale:1.25,minExtra:2.4,centerXZ:!0,sink:.14}),i.placeGrounded("bigpot",-44,-4,{ry:.5,scale:1.25,minExtra:2.4,centerXZ:!0,sink:.14}),i.placeGrounded("bigpot",2,-42,{ry:.1,scale:1.25,minExtra:2.4,centerXZ:!0,sink:.14}),i.placeGrounded("bigpot",-16,10,{ry:.2,scale:1.2,minExtra:2.4,centerXZ:!0,sink:.14}),i.placeGrounded("bigpot",-4,6,{ry:-.2,scale:1.2,minExtra:2.4,centerXZ:!0,sink:.14}),i.placeGrounded("bigpot",-2,-18,{ry:.4,scale:1.2,minExtra:2.4,centerXZ:!0,sink:.14}),i.placeGrounded("bigpot",10,-18,{ry:-.4,scale:1.2,minExtra:2.4,centerXZ:!0,sink:.14});const M=[["abuela",.02,9.2,"cheer"],["paco",.05,9.4,"wave"],["pepa",.09,-9.2,"ola"],["carmen",.13,13.4,"dance"],["luis",.18,-9.2,"clap"],["rafa",.25,9.4,"cheer"],["agente",.29,-9.2,"wave"],["lucia",.37,-9.4,"ola"],["manolo",.47,-9.4,"cheer"],["olga",.55,-9.4,"clap"],["leo",.64,-9.4,"dance"],["vega",.7,-9.2,"wave"],["nina",.95,9.2,"cheer"],["santa",.98,-9.2,"ola"]];for(const[b,w,x,y]of M)q1(i,b,w,x,y,!0)}};function $1(i){let t=i>>>0;return()=>(t=t*1664525+1013904223>>>0,t/4294967295)}function Es(i){return 2+Math.sin(i*.032)*8}function K1(i,t,e,n){let s=1.4+Math.sin(i*.026+.4)*2.2+Math.cos(t*.029-.3)*2.1+Math.sin((i-t)*.02)*1.4;const o=(i-8)*(i-8)+(t+24)*(t+24);if(s+=12.6*Math.exp(-o/576),t<-42){const d=(-42-t)/48;s+=Math.min(16,d*11.5)+Math.sin(i*.055)*2.6}const r=(i+20)*(i+20)+(t-16)*(t-16);s+=6.6*Math.exp(-r/324);const a=Math.hypot(i-e,t-n);if(a>64){const d=(a-64)/60,f=.72+.28*Math.sin(Math.atan2(t-n,i-e)*5+.6);s+=Math.min(16.5,d*d*12.5+d*6)*f}const l=Es(t),c=Math.abs(i-l),h=t>18?Math.min(1,(t-18)/22):Math.exp(-((18-t)*(18-t))/256),u=Math.exp(-(c*c)/361)*h;if(u>.01){const d=-3.4+Math.sin(t*.08)*.25;s=s*(1-u)+d*u}let p=10401885;return u>.45&&s<.2?p=8101447:s>9.5||Math.sin(i*.045+t*.038)>.45?p=12760666:Math.cos(i*.03-t*.04)>.52&&(p=9349458),{y:s,color:p,slopeColor:12088396}}const J1=[[-52,.5,4,0],[-52,1,-20,0],[-38,4.8,-46,.14],[-10,9.8,-60,.16],[22,13,-52,.06],[48,9,-30,.18],[38,6,-2,-.16],[56,5.2,24,.18],[42,5.4,50,.08],[18,5.8,56,0],[-18,5.6,54,0],[-44,2.8,44,0],[-52,.8,24,0]];function Q1(i,t){const e=-Math.sign(t||1);return Math.atan2(e*i.right.x,e*i.right.z)}function j1(i){const t=$1(3031);{const l=i.terrainY(8,-24),c=new Ee(5.8,7.6,6.5,14),h=Ut({color:12757902}),u=new Ee(6.1,6.1,.55,14),p=Ut({color:10191461});i.trackDisposable(c,h,u,p);const d=new Z(c,h);d.position.set(8,l+.9-3.25,-24),d.castShadow=d.receiveShadow=!0,i.add(d);const f=new Z(u,p);f.position.set(8,l+.9,-24),f.castShadow=f.receiveShadow=!0,i.add(f);const _=new ue;_.position.set(8,l+1.175,-24),_.rotation.y=-.38,_.scale.setScalar(2.35);const m=i.put("molino",0,0,0,0,1),g=i.put("aspas",0,0,0,0,1);g.position.set(0,4.2,2.05),_.add(m,g),i.add(_),i.addAnim(q=>{g.rotation.z=q*.72}),i.placeGrounded("hay",8-7.4,-24+3.2,{ry:.4,scale:1.35,minExtra:3.2,centerXZ:!0,sink:.28,maxSlope:.44}),i.placeGrounded("hay",2,-24+4.4,{ry:1.3,scale:1.35,minExtra:3.2,centerXZ:!0,sink:.28,maxSlope:.44}),i.placeGrounded("hay",8-6.7,-24+3.8,{ry:.85,scale:1.25,minExtra:3.2,centerXZ:!0,sink:.28,maxSlope:.44,yOff:.9}),i.placeGrounded("barrel",8+6.8,-24+2.4,{ry:.5,scale:1.4,minExtra:3.2,centerXZ:!0,sink:.28,maxSlope:.44}),i.placeGrounded("crate",8+7.6,-24+1.2,{ry:.9,scale:1.4,minExtra:3.2,centerXZ:!0,sink:.28,maxSlope:.44}),i.placeGrounded("cypress",8-9.2,-24-4.2,{ry:.3,scale:1.45,minExtra:3.4,sink:.28,maxSlope:.44}),i.placeGrounded("cypress",8+9.4,-24-3.6,{ry:1.2,scale:1.5,minExtra:3.4,sink:.28,maxSlope:.44}),i.placeGrounded("tree_olive",8+8.5,-24+6.2,{ry:.7,scale:1.3,minExtra:3.4,sink:.28,maxSlope:.44}),i.placeGrounded("bigpot",4.5,-16.2,{ry:.3,scale:1.25,minExtra:3,centerXZ:!0,sink:.26,maxSlope:.46}),i.placeGrounded("bigpot",11.5,-16.2,{ry:-.4,scale:1.25,minExtra:3,centerXZ:!0,sink:.26,maxSlope:.46}),i.placeGrounded("lavender",6.2,-16,{ry:.5,scale:1.45,minExtra:3,centerXZ:!0,sink:.26,maxSlope:.46}),i.placeGrounded("lavender",9.8,-16,{ry:-.5,scale:1.45,minExtra:3,centerXZ:!0,sink:.26,maxSlope:.46});const v=8-6.8,S=-24-9.2,M=8+6.8,b=-24-9.2,w=i.terrainY(v,S),x=i.terrainY(M,b),y=5.4,T=new Ee(.14,.18,y,8),A=Ut({color:8015407}),C=Ut({color:16050898}),I=new We(.42,.82,3);I.rotateX(Math.PI);const P=[15228223,16240454,3519915,15490726,16774108].map(q=>Ut({color:q}));i.trackDisposable(T,A,C,I,...P);const D=new Z(T,A);D.position.set(v,w+y*.5-.5,S),D.castShadow=!0;const k=new Z(T,A);k.position.set(M,x+y*.5-.5,b),k.castShadow=!0,i.add(D),i.add(k);const N=w+y-.45,X=x+y-.45,F=[],V=[],W=11;for(let q=0;q<W;q++){const ut=q/(W-1),st=v+(M-v)*ut,_t=S+(b-S)*ut,$=N+(X-N)*ut-Math.sin(ut*Math.PI)*1.15;F.push(new z(st,$,_t));const et=new Z(I,P[q%P.length]);et.position.set(st,$-.38,_t),et.castShadow=!0,i.add(et),V.push({mesh:et,phase:q*.55})}const J=new $a(new Go(F),24,.04,6,!1);i.trackDisposable(J);const mt=new Z(J,C);i.add(mt),i.addAnim(q=>{for(const ut of V)ut.mesh.rotation.x=Math.sin(q*4.6+ut.phase)*.32,ut.mesh.rotation.z=Math.cos(q*3.1+ut.phase)*.14})}{const h=[],u=[],p=[],d=[];for(let M=0;M<=36;M++){const w=16+M/36*96,x=Es(w),y=-2.65;if(h.push(x-5.4,y,w,x+5.4,y,w),p.push(x-5.4*.25,y+.04,w,x+5.4*.25,y+.04,w),M<36){const T=M*2;u.push(T,T+2,T+1,T+1,T+2,T+3),d.push(T,T+2,T+1,T+1,T+2,T+3)}}const f=new pe;f.setAttribute("position",new jt(h,3)),f.setIndex(u),f.computeVertexNormals();const _=Ut({color:3909833,side:Me}),m=new pe;m.setAttribute("position",new jt(p,3)),m.setIndex(d),m.computeVertexNormals();const g=new ce({color:11988729,transparent:!0,opacity:.55,side:Me});i.trackDisposable(f,_,m,g),i.add(new Z(f,_));const v=new Z(m,g);i.add(v),i.addAnim(M=>{v.position.y=Math.sin(M*2.4)*.03});for(const M of[46,56,66])i.addEmitter(Es(M),-2.55,M,{color:[15137791,11988729,16777215],rate:5,spread:1.8,up:1.9,size:.24,life:1.15,grav:3.2});const S=["rock_a","rock_b","rock_c"];for(let M=0;M<16;M++){const b=22+M*5.2,w=Es(b),x=M%2===0?-1:1,y=w+x*(5.6+t()*3.8);if(i.placeGrounded(S[M%S.length],y,b,{ry:t()*Math.PI*2,scale:1.25+t()*.9,minExtra:-12,sink:.32}),M%2===0){const T=w-x*(6.2+t()*3.2);i.placeGrounded("bush_green",T,b,{ry:t()*Math.PI*2,scale:1.25+t()*.5,minExtra:-12,sink:.28})}}for(const M of[24,34,42,68,76,86,94]){const b=Es(M);for(const w of[-1,1]){const x=b+w*(7.8+t()*3.5),y=(M+(w>0?1:0))%2===0?"tree_olive":"cypress";i.placeGrounded(y,x,M,{ry:t()*Math.PI*2,scale:y==="cypress"?1.2+t()*.35:1.1+t()*.35,minExtra:-12,sink:.28})}}}{const a=new Float32Array(330),l=new Float32Array(330),c=[new Gt(16769126),new Gt(16758605),new Gt(16774348)];for(let d=0;d<110;d++){a[d*3]=-68+t()*72,a[d*3+1]=1.5+t()*14,a[d*3+2]=-64+t()*98;const f=c[d%c.length];l[d*3]=f.r,l[d*3+1]=f.g,l[d*3+2]=f.b}const h=new pe;h.setAttribute("position",new Re(a,3)),h.setAttribute("color",new Re(l,3));const u=new mi({size:.42,vertexColors:!0,transparent:!0,opacity:.85,depthWrite:!1});i.trackDisposable(h,u);const p=new Ii(h,u);i.add(p),i.addAnim((d,f)=>{const _=h.attributes.position;for(let m=0;m<110;m++){let g=_.getX(m)+(.6+Math.sin(d*.9+m)*.45)*f,v=_.getY(m)-(.55+m%4*.14)*f,S=_.getZ(m)+Math.cos(d*.8+m*1.3)*.4*f;v<.8&&(v=15.5),g>4&&(g=-68),_.setXYZ(m,g,v,S)}_.needsUpdate=!0})}i.addTunnel(.886,.946,{color:8145451,innerColor:5189145,height:6.4,lanterns:!0}),i.addArch(.11,{style:"garland",color:8015407,height:6.4}),i.addArch(.315,{style:"garland",color:8015407,height:6.6}),i.addArch(.585,{style:"garland",color:8015407,height:6.4}),i.addArch(.685,{style:"garland",color:8015407,height:6.4}),i.addGuardrail(.08,.34,-1,{style:"wood",color:9132598,accent:6109471,height:1.05}),i.addGuardrail(.16,.3,1,{style:"wood",color:9132598,accent:6109471,height:.95}),i.addGuardrail(.38,.5,-1,{style:"wood",color:9132598,accent:6109471,height:1.05}),i.addGuardrail(.5,.66,1,{style:"wood",color:9132598,accent:6109471,height:1.05}),i.addGuardrail(.835,.878,0,{style:"wood",color:9132598,accent:6109471,height:.95}),i.placeGrounded("ermita",-20,16,{ry:.45,scale:1.65,minExtra:4.5,plinthColor:12560779,centerXZ:!0}),i.placeGrounded("fountain",-20+7.5,16+4.8,{ry:0,scale:1.35,minExtra:3.8,sink:.24}),i.placeGrounded("cypress",-20-7.2,16-5.4,{ry:.2,scale:1.55,minExtra:3.5,sink:.24,maxSlope:.42}),i.placeGrounded("cypress",-20-5.2,16-7.8,{ry:1.1,scale:1.45,minExtra:3.5,sink:.24,maxSlope:.42}),i.placeGrounded("cypress",-20+6.8,16-6.2,{ry:2,scale:1.5,minExtra:3.5,sink:.24,maxSlope:.42}),i.placeGrounded("bench",-20+4.5,16+7.6,{ry:-.5,scale:1.3,minExtra:3.2,sink:.24,maxSlope:.42}),i.placeGrounded("lavender",-20+2.2,24,{ry:.4,scale:1.5,minExtra:3,sink:.24,maxSlope:.42}),i.placeGrounded("lavender",-20-4.2,16+6.8,{ry:1.2,scale:1.5,minExtra:3,sink:.24,maxSlope:.42}),i.placeGrounded("flowers",-20+9.2,18,{ry:.6,scale:1.45,minExtra:3,sink:.24,maxSlope:.42});{i.placeGrounded("cottage",-72,22,{ry:1.35,scale:1.55,minExtra:5,plinthColor:12560779,centerXZ:!0}),i.placeGrounded("home",-72,-4,{ry:1.5,scale:1.45,minExtra:5,plinthColor:12560779,centerXZ:!0}),i.placeGrounded("gallinero",-68,38,{ry:.85,scale:1.55,minExtra:4,plinthColor:12560779,centerXZ:!0}),i.placeGrounded("scarecrow",-66,10,{ry:1.2,scale:1.4,minExtra:3.2,sink:.24,maxSlope:.42}),i.placeGrounded("donkey_body",-69,13,{ry:.9,scale:1.45,minExtra:3.2,sink:.24,maxSlope:.42}),i.placeGrounded("valla",-65,29,{ry:1.55,scale:1.4,minExtra:3.2,sink:.24,maxSlope:.42}),i.placeGrounded("valla",-65,33,{ry:1.55,scale:1.4,minExtra:3.2,sink:.24,maxSlope:.42});for(const[a,l,c]of[[-65.5,36.5,.4],[-64.2,37.8,1.1],[-67,17.5,.7],[-34.5,34.5,.3],[-33.2,35.8,1.4]])i.placeGrounded("hay",a,l,{ry:c,scale:1.3,minExtra:3,sink:.24,maxSlope:.42});i.placeGrounded("hay",-64.8,37.1,{ry:.8,scale:1.2,minExtra:3,sink:.24,maxSlope:.42,yOff:.88}),i.placeGrounded("scarecrow",-35.5,32,{ry:-.8,scale:1.4,minExtra:3.2,sink:.24,maxSlope:.42});const r=[];for(const[a,l,c]of[[-65.2,41.2,.2],[-63.8,39.8,1.7],[-66.8,42.5,3.1],[-64.5,43.2,4.5]]){const h=i.placeGrounded("hen",a,l,{ry:c,scale:1.5,minExtra:3,sink:.14,maxSlope:.42});h&&r.push({obj:h,baseY:h.position.y,phase:c})}r.length&&i.addAnim(a=>{for(const l of r)l.obj.position.y=l.baseY+Math.abs(Math.sin(a*5.2+l.phase))*.14,l.obj.rotation.y=l.phase+Math.sin(a*1.4+l.phase)*.5})}i.placeGrounded("cottage",74,-8,{ry:-1.7,scale:1.5,minExtra:5.5,plinthColor:12560779,centerXZ:!0}),i.placeGrounded("cottage",64,52,{ry:-2.3,scale:1.5,minExtra:5.5,plinthColor:12560779,centerXZ:!0}),i.placeGrounded("cottage",-34,-74,{ry:.2,scale:1.55,minExtra:5.5,plinthColor:12560779,centerXZ:!0}),i.placeGrounded("arcoglobos",-40,12,{ry:1.57,scale:1.35,minExtra:3.8,sink:.24,maxSlope:.42});for(const[r,a,l]of[[-62.5,2,.2],[-62.5,-6,-.35],[-62.5,-14,.6],[-63,14,-.5]])i.placeGrounded("bigpot",r,a,{ry:l,scale:1.28,minExtra:2.8,centerXZ:!0,sink:.22,maxSlope:.45});for(const[r,a,l,c]of[[-78,-18,1.55,.3],[-81,-14,1.38,1.1],[-79,-23,1.46,2],[32,-72,1.58,.5],[36,-69,1.42,1.4],[28,-74,1.5,2.2],[58,-42,1.52,.8],[62,-38,1.4,1.9],[64,-44,1.6,2.7]])i.placeGrounded("cypress",r,a,{ry:c,scale:l,minExtra:3.2,sink:.28,maxSlope:.48});const e=(r,a)=>a>0&&r>.12&&r<.25;for(let r=0;r<11;r++){const a=.08+r*.021,l=i.atU(a,-10.8);if(i.placeGrounded("cypress",l.x,l.z,{ry:l.yaw,scale:1.35+r%3*.15,minExtra:2.8,sink:.24,maxSlope:.42}),r%2===0){const c=a+.008;if(!e(c,1)){const h=i.atU(c,11.4);i.placeGrounded("cypress",h.x,h.z,{ry:h.yaw,scale:1.4,minExtra:3,sink:.24,maxSlope:.42})}}}const n=["tree_orange","tree_orange","tree_lemon","tree_olive","tree_round"];for(let r=0;r<42;r++){const a=(r/42+.012)%1;if(a>.69&&a<.84||a>.875&&a<.955)continue;const l=r%2===0?1:-1;if(e(a,l))continue;const c=l*(11.2+r%4*2.2),h=n[r%n.length],u=i.atU(a,c);i.placeGrounded(h,u.x,u.z,{ry:u.yaw+t()*Math.PI*2,scale:1.15+t()*.45,minExtra:3,sink:.24,maxSlope:.42})}for(let r=0;r<20;r++){const a=(r*.049+.02)%1;if(a>.69&&a<.84||a>.875&&a<.955)continue;const l=r%2===0?1:-1;if(e(a,l))continue;const c=r%5===0?"lamp":r%5===1?"flowers":r%5===2?"bush_pink":r%5===3?"lavender":"planter",h=i.atU(a,l*9.8);i.placeGrounded(c,h.x,h.z,{ry:h.yaw+(l>0?-Math.PI/2:Math.PI/2),scale:c==="lamp"?1.25:1.35,minExtra:2.4,sink:.24,maxSlope:.42})}const s=["tree_orange","tree_lemon","tree_olive","cypress","tree_round","bush_green","bush_pink","bush_white","cactus_big","cactus_pear","agave","yucca","rock_a","rock_b","rock_c","flowers"];for(let r=0;r<145;r++){const a=t()*Math.PI*2,l=16+Math.sqrt(t())*112,c=i.bounds.cx+Math.cos(a)*l,h=i.bounds.cz+Math.sin(a)*l;if(i.minClearance(c,h)<i.def.halfWidth+5.8||Math.hypot(c-8,h+24)<12||Math.hypot(c+20,h-16)<12)continue;const u=i.terrainY(c,h);if(u<-2.1)continue;let p;if(u>10.5&&t()<.45){const f=["cactus_big","cactus_pear","agave","yucca","rock_a","rock_b","cypress"];p=f[Math.floor(t()*f.length)]}else p=s[Math.floor(t()*s.length)];const d=p.startsWith("rock_")?1.1+t()*1.4:1.05+t()*.65;i.placeGrounded(p,c,h,{ry:t()*Math.PI*2,scale:d,minExtra:5.8,sink:.24,maxSlope:.42})}const o=[["genaro",.015,9.6,"cheer"],["abuela",.025,9.8,"wave"],["ines",.018,-9.6,"ola"],["borja",.275,10.2,"cheer"],["mateo",.285,-10.2,"dance"],["kiko",.585,10,"clap"],["vecino",.665,-9.8,"wave"],["vecina",.865,9.8,"cheer"],["genaro",.972,-9.6,"ola"]];for(const[r,a,l,c]of o){const h=i.atU(a,l);i.minClearance(h.x,h.z)<i.def.halfWidth+2.2||i.addSpectator(r,h.x,i.terrainY(h.x,h.z),h.z,Q1(h,l),c)}}const t2={id:"molino",icon:"🍊",name:{es:"Colina del Molino",pl:"Wzgórze Wiatraka",en:"Windmill Hills"},subtitle:{es:"Naranjos, viaducto y grandes saltos",pl:"Pomarańcze, wiadukt i wielkie skoki",en:"Orange groves, viaduct & big jumps"},song:"charanga",halfWidth:6.6,wallMargin:.4,grip:.96,offroadDrag:.72,roadStyle:"dirt",sky:{up:9226741,down:16245173,sun:16770730,fog:14478552},ground:10401885,road:13207643,roadAlt:11957321,curbA:15228223,curbB:16774108,bridgeColor:9265986,pierColor:11902080,points:J1,boosts:[[.09,-1.6],[.24,1.4],[.45,0],[.75,0],[.915,0]],ramps:[[.335,0,12.4],[.57,1.5,10.6],[.84,-1.2,10.2]],itemRows:[.16,.4,.67,.865],bridges:[[.7,.83]],shortcuts:[{uStart:.14,uEnd:.23,side:1,extraWidth:4,color:15777369}],color:"#e87a38",terrain:K1,build:j1};function e2(i){let t=i>>>0;return()=>(t=t*1664525+1013904223>>>0,t/4294967295)}function Lo(i){return 16+Math.sin((i+54)*.036)*7.5}function n2(i,t,e,n){let s=1.6+Math.sin(i*.028-.5)*2.1+Math.cos(t*.03+.4)*2+Math.sin((i+t)*.022)*1.4;if(t<-36){const h=(-36-t)/44,u=.75+.25*Math.cos(i*.065+.8);s+=Math.min(18.5,h*13.5+h*h*4.5)*u}const o=(i-24)*(i-24)+(t+10)*(t+10);s+=9.4*Math.exp(-o/324);const r=Math.hypot(i-e,t-n);if(r>65){const h=(r-65)/58,u=.68+.32*Math.sin(Math.atan2(t-n,i-e)*6-.4);s+=Math.min(18,h*h*12.5+h*6.5)*u}let a=0;if(i<24){const h=Lo(i),u=Math.abs(t-h),p=i<-4?1:Math.exp(-((i+4)*(i+4))/256);a=Math.max(a,Math.exp(-(u*u)/225)*p)}const l=((i+8)/22)**2+((t-15)/14)**2;a=Math.max(a,Math.exp(-l*1.35)),a>.01&&(s=s*(1-a)+-2.25*a);let c=15922938;return a>.45&&s<.2?c=14412535:s>12.5?c=16251903:Math.sin(i*.04-t*.035)>.5&&(c=15200504),{y:s,color:c,slopeColor:9284036}}const i2=[[-4,.5,50,0],[24,1,48,0],[52,4.4,30,-.18],[56,8.6,-4,-.18],[36,11.4,-38,-.18],[8,10.2,-24,.16],[-16,10.6,-52,-.18],[-46,7.6,-44,0],[-58,4.6,-18,0],[-56,4.2,8,0],[-50,3.6,32,0],[-38,1.2,48,-.1],[-24,.5,50,0]];function Ir(i,t){const e=-Math.sign(t||1);return Math.atan2(e*i.right.x,e*i.right.z)}function s2(i){const t=e2(4049);{const S=[],M=[],b=[],w=[];for(let st=0;st<=34;st++){const $=-124+st/34*118,et=Lo($);if(S.push($,-1.6,et-10.5,$,-1.6,et+10.5),b.push($,-1.6+.04,et-2.6,$,-1.6+.04,et+2.6),st<34){const ht=st*2;M.push(ht,ht+1,ht+2,ht+1,ht+3,ht+2),w.push(ht,ht+1,ht+2,ht+1,ht+3,ht+2)}}const x=new pe;x.setAttribute("position",new jt(S,3)),x.setIndex(M),x.computeVertexNormals();const y=Ut({color:7786482,side:Me}),T=new pe;T.setAttribute("position",new jt(b,3)),T.setIndex(w),T.computeVertexNormals();const A=new ce({color:14284799,transparent:!0,opacity:.62,side:Me}),C=new Bs(21,32);C.rotateX(-Math.PI/2),C.scale(1.18,1,.72);const I=new Z(C,y);I.position.set(-8,-1.6+.01,15),I.receiveShadow=!0;const U=new gi(6,12,24);U.rotateX(-Math.PI/2),U.scale(1.2,1,.65);const P=new Z(U,A);P.position.set(-8,-1.6+.05,15),i.trackDisposable(x,T,C,U,y,A);const D=new Z(x,y);D.receiveShadow=!0,i.add(D),i.add(new Z(T,A)),i.add(I),i.add(P);const k=115,N=new Float32Array(k*3),X=new Float32Array(k*3),F=new Float32Array(k),V=new Float32Array(k),W=[new Gt(16777215),new Gt(13629183),new Gt(10217215),new Gt(15268351)];for(let st=0;st<k;st++){let _t,$;if(st<70){const lt=t()*Math.PI*2,gt=Math.sqrt(t());_t=-8+Math.cos(lt)*gt*21.5,$=15+Math.sin(lt)*gt*13}else _t=-66+t()*44,$=Lo(_t)+(t()-.5)*14.5;const et=-1.6+.35+t()*2.5;N[st*3]=_t,N[st*3+1]=et,N[st*3+2]=$,F[st]=et,V[st]=t()*Math.PI*2;const ht=W[st%W.length];X[st*3]=ht.r,X[st*3+1]=ht.g,X[st*3+2]=ht.b}const J=new pe;J.setAttribute("position",new Re(N,3)),J.setAttribute("color",new Re(X,3));const mt=new mi({size:.38,vertexColors:!0,transparent:!0,opacity:.78,blending:Qn,depthWrite:!1});i.trackDisposable(J,mt);const q=new Ii(J,mt);i.add(q),i.addAnim((st,_t)=>{const $=J.attributes.position;for(let et=0;et<k;et++){const ht=V[et];$.setY(et,F[et]+Math.sin(st*1.45+ht)*.28),$.setX(et,$.getX(et)+Math.cos(st*.65+ht)*_t*.14),$.setZ(et,$.getZ(et)+Math.sin(st*.55+ht)*_t*.12)}$.needsUpdate=!0,mt.opacity=.56+Math.sin(st*2.6)*.22}),i.placeGrounded("balwan",-12,27.5,{ry:.5,scale:1.35,minExtra:3.2,sink:.34,maxSlope:.24}),i.placeGrounded("balwan_lysy",-4,28.5,{ry:-.4,scale:1.25,minExtra:3.2,sink:.34,maxSlope:.24}),i.placeGrounded("zaspa",-26,25.5,{ry:.4,scale:1.6,minExtra:3.5,sink:.34,maxSlope:.24}),i.placeGrounded("zaspa",12,24.5,{ry:-.6,scale:1.6,minExtra:3.5,sink:.34,maxSlope:.24}),i.placeGrounded("kopiec",16,12,{ry:.3,scale:1.7,minExtra:3.5,sink:.34,maxSlope:.24});const ut=["zaspa","kopiec","rock_a","rock_b"];for(let st=0;st<20;st++){const _t=st/20*Math.PI*2,$=-8+Math.cos(_t)*(23.2+st%3*1.4),et=15+Math.sin(_t)*(14+st%2*1.3),ht=ut[st%ut.length];i.placeGrounded(ht,$,et,{ry:_t+t()*.8,scale:ht.startsWith("rock_")?1.15+t()*.85:1.55+t()*.75,minExtra:2.2,sink:.34,maxSlope:.32})}for(let st=-98;st<=-24;st+=6.5){const _t=Lo(st);for(const $ of[-1,1]){const et=_t+$*(9.6+t()*1.8),ht=ut[Math.floor(t()*ut.length)];i.placeGrounded(ht,st+(t()-.5)*2.2,et,{ry:t()*Math.PI*2,scale:ht.startsWith("rock_")?1.1+t()*.8:1.65+t()*.75,minExtra:-12,sink:.36})}}}i.addTunnel(.655,.735,{color:7293486,innerColor:4664860,height:6.4,lanterns:!0}),i.addArch(.175,{style:"garland",color:7030574,height:6.4}),i.addArch(.365,{style:"garland",color:7030574,height:6.4}),i.addArch(.895,{style:"garland",color:7030574,height:6.4}),i.addGuardrail(.12,.4,1,{style:"snow",color:15134712,accent:4161464,height:1.1}),i.addGuardrail(.28,.48,-1,{style:"snow",color:15134712,accent:4161464,height:1.05}),i.addGuardrail(.45,.63,1,{style:"snow",color:15134712,accent:4161464,height:1.1}),i.addGuardrail(.5,.63,-1,{style:"snow",color:15134712,accent:4161464,height:1}),i.addGuardrail(.875,.945,1,{style:"snow",color:15134712,accent:4161464,height:1});{i.placeGrounded("dom_a",-14,68,{ry:Math.PI,scale:1.5,minExtra:5.5,plinthColor:10465988,centerXZ:!0}),i.placeGrounded("dom_b",6,68,{ry:Math.PI+.12,scale:1.5,minExtra:5.5,plinthColor:10465988,centerXZ:!0}),i.placeGrounded("dom_c",26,66,{ry:Math.PI-.18,scale:1.48,minExtra:5.5,plinthColor:10465988,centerXZ:!0}),i.placeGrounded("sklep",-28,34,{ry:.12,scale:1.45,minExtra:5.5,plinthColor:10465988,centerXZ:!0}),i.placeGrounded("dom_b",18,33,{ry:-.15,scale:1.45,minExtra:5.5,plinthColor:10465988,centerXZ:!0}),i.placeGrounded("szopa",40,62,{ry:-2.5,scale:1.45,minExtra:5,plinthColor:10465988,centerXZ:!0}),i.placeGrounded("golebnik",28,28,{ry:-.4,scale:1.45,minExtra:4.5,plinthColor:10465988,centerXZ:!0}),i.placeGrounded("kurnik",-34,65,{ry:2.7,scale:1.4,minExtra:4,plinthColor:10465988,centerXZ:!0}),i.placeGrounded("traktor",34,60,{ry:-2.2,scale:1.4,minExtra:4,sink:.2,maxSlope:.24}),i.placeGrounded("kulig",-20,36,{ry:.35,scale:1.35,minExtra:3.8,sink:.2,maxSlope:.24}),i.placeGrounded("choinka",-2,62.5,{ry:.3,scale:1.55,minExtra:3.5,sink:.34,maxSlope:.24}),i.placeGrounded("choinka",16,62,{ry:1.1,scale:1.5,minExtra:3.5,sink:.34,maxSlope:.24}),i.placeGrounded("choinka",-16,36.5,{ry:.8,scale:1.5,minExtra:3.5,sink:.34,maxSlope:.24}),i.placeGrounded("choinka",8,36.8,{ry:2,scale:1.45,minExtra:3.5,sink:.34,maxSlope:.24});for(const f of[-24,-18,-12,12,18,24])i.placeGrounded("plot",f,61.8,{ry:0,scale:1.35,minExtra:3,sink:.34,maxSlope:.24});i.placeGrounded("balwan",-9,61,{ry:3,scale:1.35,minExtra:3,sink:.34,maxSlope:.24}),i.placeGrounded("balwan",12,37.8,{ry:.2,scale:1.35,minExtra:3,sink:.34,maxSlope:.24})}{const f=i.atU(.905,-12.4),_=i.terrainY(f.x,f.z);i.placeGrounded("ognisko",f.x,f.z,{ry:.4,scale:1.75,minExtra:2.6,sink:.22});const m=new We(.62,1.35,7),g=new ce({color:16747563});i.trackDisposable(m,g);const v=new Z(m,g);v.position.set(f.x,_+.85,f.z),i.add(v),i.addAnim(y=>{v.scale.set(.9+Math.sin(y*14)*.12,.92+Math.cos(y*17)*.18,.9+Math.sin(y*11+1)*.12),v.rotation.y=y*2.5}),i.addEmitter(f.x,_+1,f.z,{color:[16734751,16752412,16769126],rate:12,spread:1.15,up:3.8,size:.24,life:1.5,grav:-.9});const S=i.atU(.888,13.5);i.placeGrounded("igloo",S.x,S.z,{ry:S.yaw-Math.PI/2,scale:1.5,minExtra:4,sink:.25,centerXZ:!0});const M=i.atU(.922,14.5);i.placeGrounded("igloo",M.x,M.z,{ry:M.yaw-1.2,scale:1.4,minExtra:4,sink:.25,centerXZ:!0});const b=i.atU(.905,11.4);i.placeGrounded("mur_sniezny",b.x,b.z,{ry:b.yaw,scale:1.4,minExtra:3,sink:.34,maxSlope:.24});const w=i.atU(.892,-10.4);i.placeGrounded("balwan",w.x,w.z,{ry:Ir(w,-10.4),scale:1.4,minExtra:2.8,sink:.34,maxSlope:.24});const x=i.atU(.93,10.6);i.placeGrounded("balwan_lysy",x.x,x.z,{ry:Ir(x,10.6),scale:1.35,minExtra:2.8,sink:.34,maxSlope:.24}),i.placeGrounded("pasnik",f.x+6.5,f.z-5.5,{ry:.7,scale:1.45,minExtra:3.5,plinthColor:10465988,centerXZ:!0}),i.placeGrounded("deer_body",f.x+8.8,f.z-3.6,{ry:-1.2,scale:1.4,minExtra:3.5,sink:.22,maxSlope:.24}),i.placeGrounded("karmnik",f.x-5.2,f.z-4.2,{ry:.2,scale:1.45,minExtra:3.2,sink:.34,maxSlope:.24})}i.placeGrounded("sleigh",24,-10,{ry:-.55,scale:1.75,minExtra:2.6,sink:.32}),i.placeGrounded("deer_body",24-3.2,-10-2.4,{ry:-.55,scale:1.55,minExtra:2.6,sink:.38}),i.placeGrounded("deer_body",24-1.6,-10-3.8,{ry:-.55,scale:1.55,minExtra:2.6,sink:.38}),i.placeGrounded("choinka",24+4.8,-10+3.2,{ry:.4,scale:1.65,minExtra:3.5,sink:.46,maxSlope:.24}),i.placeGrounded("latarnia",24-4.6,-10+2.8,{ry:.2,scale:1.4,minExtra:3.2,sink:.36,maxSlope:.32}),i.placeGrounded("balwan",24+3.8,-10-3.4,{ry:-.8,scale:1.4,minExtra:3.2,sink:.46,maxSlope:.24}),i.placeGrounded("dom_a",72,14,{ry:-1.7,scale:1.45,minExtra:5.5,plinthColor:10465988,centerXZ:!0}),i.placeGrounded("dom_c",52,-56,{ry:-2.5,scale:1.5,minExtra:5.5,plinthColor:10465988,centerXZ:!0,yOff:-.2}),i.placeGrounded("szopa",-26,-70,{ry:.3,scale:1.5,minExtra:5.5,plinthColor:10465988,centerXZ:!0,yOff:-.2}),i.placeGrounded("pasnik",18,-42,{ry:.5,scale:1.45,minExtra:3.8,plinthColor:10465988,centerXZ:!0}),i.placeGrounded("deer_body",21,-40,{ry:2.2,scale:1.4,minExtra:3.8,sink:.32,maxSlope:.24});const e=(f,_)=>_<0&&f>.06&&f<.18,n=new Xe(.24,10,8),s=new Xe(.58,10,8),o=new We(.32,.22,8),r=new ce({color:16770206}),a=new ce({color:16758861,transparent:!0,opacity:.26,blending:Qn,depthWrite:!1}),l=Ut({color:16054783});i.trackDisposable(n,s,o,r,a,l);const c=[],h=f=>{if(!f)return;const _=new Z(n,r);_.position.set(0,4.18,1.15);const m=new Z(s,a);m.position.set(0,4.18,1.15);const g=new Z(o,l);g.position.set(0,4.56,1.15),f.add(_,m,g),c.push(m)};for(let f=0;f<22;f++){const _=(f*.045+.015)%1;if(_>.645&&_<.745||_>.752&&_<.872)continue;const m=f%2===0?1:-1;if(!e(_,m)){const g=i.atU(_,m*9.8);h(i.placeGrounded("latarnia",g.x,g.z,{ry:g.yaw+(m>0?-Math.PI/2:Math.PI/2),scale:1.3,minExtra:2.3,sink:.36,maxSlope:.32}))}if(f%3===0){const g=(_+.018)%1;if(!e(g,-m)){const v=f%6===0?"zaspa":"kopiec",S=i.atU(g,-m*10.6);i.placeGrounded(v,S.x,S.z,{ry:S.yaw+t()*Math.PI,scale:1.35+t()*.4,minExtra:2.8,sink:.45,maxSlope:.22})}}}for(const f of[.035,.24,.33,.42,.51,.935]){const _=i.atU(f,10.3);h(i.placeGrounded("latarnia",_.x,_.z,{ry:_.yaw-Math.PI/2,scale:1.35,minExtra:2.6,sink:.42,maxSlope:.3}))}i.addAnim(f=>{a.opacity=.21+Math.sin(f*2.4)*.07;for(let _=0;_<c.length;_++)c[_].scale.setScalar(.92+Math.sin(f*3.1+_*.7)*.12)});const u=["swierk_a","swierk_b","swierk_c","brzoza","drzewo_zima"];for(let f=0;f<50;f++){const _=(f/50+.008)%1;if(_>.645&&_<.745||_>.752&&_<.872)continue;const m=f%2===0?1:-1;if(e(_,m))continue;const g=m*(11.2+f%4*2.1),v=u[f%u.length],S=i.atU(_,g);i.placeGrounded(v,S.x,S.z,{ry:S.yaw+t()*Math.PI*2,scale:1.2+t()*.55,minExtra:3.1,sink:.48,maxSlope:.22})}const p=["swierk_a","swierk_a","swierk_b","swierk_c","swierk_c","brzoza","drzewo_zima","zaspa","zaspa","kopiec","rock_a","rock_b"];for(let f=0;f<185;f++){const _=t()*Math.PI*2,m=16+Math.sqrt(t())*114,g=i.bounds.cx+Math.cos(_)*m,v=i.bounds.cz+Math.sin(_)*m;if(i.minClearance(g,v)<i.def.halfWidth+5.8||Math.hypot(g-24,v+10)<11)continue;const S=i.terrainY(g,v);if(S<-1.1)continue;const M=S<5.5&&t()<.08?"krzak_zima":p[Math.floor(t()*p.length)],b=M.startsWith("swierk_")?1.2+t()*.85:1.05+t()*.6,w=M==="krzak_zima"?.3:M.startsWith("rock_")?.55:.48;i.placeGrounded(M,g,v,{ry:t()*Math.PI*2,scale:b,minExtra:5.8,sink:w,maxSlope:.21})}const d=[["santa",.015,9.6,"cheer"],["klaus",.025,9.8,"ola"],["leo",.018,-9.6,"dance"],["vega",.03,-9.6,"wave"],["paco",.365,-10.2,"cheer"],["vecino",.63,9.8,"clap"],["vecina",.892,-9.8,"cheer"],["leo",.916,-9.8,"ola"],["santa",.972,9.6,"wave"]];for(const[f,_,m,g]of d){const v=i.atU(_,m);i.minClearance(v.x,v.z)<i.def.halfWidth+2.2||i.addSpectator(f,v.x,i.terrainY(v.x,v.z),v.z,Ir(v,m),g)}}const o2={id:"forest",icon:"⛄",name:{es:"Bosque de Piła",pl:"Zimowy Las w Pile",en:"Piła Snow Forest"},subtitle:{es:"Montañas nevadas, río helado y cabañas",pl:"Śnieżne wzgórza, zamarznięta rzeka i las",en:"Snowy peaks, frozen river & cozy cabins"},song:"ska",halfWidth:6.6,wallMargin:.4,grip:.86,offroadDrag:.68,roadStyle:"snow",snow:!0,sky:{up:7053528,down:14280949,sun:16773334,fog:14083826},ground:15922938,road:14411504,roadAlt:12965606,curbA:14240587,curbB:16120316,bridgeColor:7293746,pierColor:5519397,points:i2,boosts:[[.075,0],[.25,-1.4],[.455,1.4],[.695,0],[.81,0]],ramps:[[.385,0,11.4],[.58,-1.2,10.6],[.9,1.4,10.2]],itemRows:[.16,.42,.635,.9],bridges:[[.76,.865]],shortcuts:[{uStart:.08,uEnd:.16,side:-1,extraWidth:4,color:8378623}],color:"#4f9fd8",terrain:n2,build:s2},un=Math.PI;function Kh(i,t,e){return i<t?t:i>e?e:i}function vs(i,t,e){const n=Kh((e-i)/(t-i),0,1);return n*n*(3-2*n)}const r2=[[-18,0,42,0],[24,0,42,-.05],[56,1,28,-.22],[64,3.2,-4,-.22],[50,7.6,-34,-.16],[20,9.5,-46,-.05],[-18,9.5,-46,0],[-48,8.6,-36,-.14],[-62,4.4,-14,-.2],[-42,.8,2,.18],[-56,0,24,-.18],[-40,0,40,-.14]],a2={id:"stadium",icon:"❄️",name:{es:"Estadio de Hielo",pl:"Lodowy Stadion",en:"Ice Stadium"},subtitle:{es:"Arena nocturna con focos, puente y fuegos",pl:"Nocna arena, most i fajerwerki",en:"Floodlit night arena, flyover & fireworks"},song:"disco",halfWidth:7,wallMargin:.4,grip:.78,offroadDrag:.88,roadStyle:"ice",sky:{up:2899064,down:4939678,sun:14411775,fog:2569832,night:.92},ground:13624053,road:13953784,roadAlt:15135999,curbA:15091800,curbB:16054783,bridgeColor:2771328,pierColor:3892131,snow:!0,color:"#5ec8ff",points:r2,bridges:[[.33,.72]],boosts:[[.06,0],[.24,-1.6],[.44,0],[.56,1.5],[.78,-1.4],[.91,0]],ramps:[[.37,0,10.6],[.7,-1,11.4],[.85,1.4,9.8]],itemRows:[.14,.48,.78,.94],shortcuts:[{uStart:.14,uEnd:.22,side:-1,extraWidth:4.2,color:4581621}],terrain(i,t,e,n){const s=i-e,o=t-n,r=Math.hypot(s/76,o/56);if(r<.7){const g=Math.hypot((i-8)/26,(t+2)/17)<1;return{y:-.35,color:Math.abs(Math.hypot(i-8,t+2)-6.2)<.9?14701154:g?12772603:14084600,slopeColor:9024473}}if(r<.96){const m=vs(.7,.96,r);return{y:-.35+m*.75,color:m>.55?14543863:13427702,slopeColor:6061744}}const a=Kh((r-.96)/.62,0,1),l=vs(0,.24,a)*3.8,c=vs(.3,.56,a)*4.6,h=vs(.62,.92,a)*5.6,u=Math.atan2(o,s),p=vs(.65,1,a)*(1.2+Math.sin(u*5)*.9+Math.cos(u*3+1.1)*.7),d=.4+l+c+h+p,_=a>.22&&a<.31||a>.54&&a<.63?3889294:a>.86?15660540:14477557;return{y:d,color:_,slopeColor:3559554}},build(i){const{cx:t,cz:e}=i.bounds;i.addGuardrail(.01,.32,0,{style:"boards",color:16054268,accent:4161464,height:1.15}),i.addGuardrail(.73,.99,0,{style:"boards",color:16054268,accent:15091800,height:1.15});const n=[.38,.46,.54,.62];for(const ht of n)i.addArch(ht,{style:"neon",color:2512040,accent:16765503,bannerColor:3729618,height:6.4,thickness:.95});i.addArch(.05,{style:"garland",color:15091800,height:6.6}),i.addArch(.88,{style:"garland",color:4161464,height:6.6});const s=new Xe(.42,10,10),o=[new ce({color:4584936}),new ce({color:16767050}),new ce({color:16735400})],r=new $t(.16,5.4,.12),a=new $t(1.32,.2,1.32),c=[4584936,16735400,16767050,7121151].map(ht=>new ce({color:ht,transparent:!0,opacity:.92}));i.trackDisposable(s,...o,r,a,...c);const h=[],u=i.def.halfWidth+1.45,p=.95*1.25*.5;for(let ht=0;ht<n.length;ht++){const lt=n[ht],gt=i.atU(lt,0,0),dt=new ue;dt.position.set(gt.x,gt.y,gt.z),dt.rotation.y=gt.yaw;const G=c[ht%c.length],tt=c[(ht+1)%c.length];for(const K of[-1,1]){const it=K*u;for(const At of[-1,1]){const yt=new Z(r,G);yt.position.set(it,3.2,At*(p+.05)),dt.add(yt)}const ot=new Z(r,tt);ot.position.set(it-K*(p+.05),3.2,0),ot.rotation.y=un/2,dt.add(ot);for(const At of[1.4,3.2,5]){const yt=new Z(a,tt);yt.position.set(it,At,0),dt.add(yt)}}i.add(dt);for(const K of[-u,0,u]){const it=i.atU(lt,K,K===0?7.2:6.9),ot=new Z(s,o[(ht+(K===0?1:0))%o.length]);ot.position.set(it.x,it.y,it.z),i.add(ot),h.push(ot)}}l2(i);const d=28,f=82,_=62;for(let ht=0;ht<d;ht++){const lt=ht/d*un*2,gt=t+Math.cos(lt)*f,dt=e+Math.sin(lt)*_;if(Math.abs(gt-(t-10))<18&&dt<e-52||Math.abs(gt-(t+12))<11&&dt>e+52)continue;const G=Math.atan2(t-gt,e-dt);i.placeGrounded("trybuna",gt,dt,{ry:G,scale:1.55,minExtra:4,plinthColor:3427968,centerXZ:!0})}for(let ht=0;ht<14;ht++){const lt=-.75+ht/13*2.55,gt=t+Math.cos(lt)*95,dt=e+Math.sin(lt)*73,G=Math.atan2(t-gt,e-dt);i.placeGrounded("trybuna",gt,dt,{ry:G,scale:1.75,minExtra:5,plinthColor:3427968,centerXZ:!0})}const m=new We(6.2,30,16,1,!0);m.translate(0,-15,0);const g=new ce({color:15135487,transparent:!0,opacity:.024,blending:Qn,depthWrite:!1,side:Me});i.trackDisposable(m,g);const v=[];[[t-68,e+56],[t+16,e+62],[t+80,e+40],[t+88,e-14],[t+66,e-58],[t-8,e-64],[t-72,e-52],[t-84,e+12]].forEach(([ht,lt],gt)=>{const dt=Math.atan2(t-ht,e-lt),G=i.terrainY(ht,lt),tt=i.placeGrounded("jupiter",ht,lt,{ry:dt,scale:1.6,minExtra:2,plinthColor:3427968,centerXZ:!0}),K=tt?tt.position.y:G,it=new Z(m,g);it.position.set(ht,K+14.95,lt),it.lookAt(ht*.42+8*.58,.2,lt*.42+-2*.58),it.rotateX(-un/2),i.add(it),v.push({mesh:it,baseRotZ:it.rotation.z,phase:gt*.85})});const M=t+10,b=e+61;i.placeGrounded("tablica_wynikow",M,b,{ry:un,scale:2.5,minExtra:2,plinthColor:3427968,centerXZ:!0});const w=t+48,x=e-64;i.placeGrounded("tablica_wynikow",w,x,{ry:Math.atan2(t-w,e-x),scale:2.3,minExtra:2,plinthColor:3427968,centerXZ:!0});const y=t-12,T=e-72;i.placeGrounded("hala",y,T,{ry:.08,scale:1.75,minExtra:2,plinthColor:3427968,centerXZ:!0}),i.placeGrounded("sklep",t-64,e+64,{ry:.65,scale:1.35,minExtra:5,plinthColor:3427968,centerXZ:!0}),i.placeGrounded("przystanek",t-42,e+62,{ry:.25,scale:1.35,minExtra:4,plinthColor:3427968,centerXZ:!0}),i.placeGrounded("hinchable",t+56,e+56,{ry:-.75,scale:1.45,minExtra:5,plinthColor:3427968,centerXZ:!0}),i.placeGrounded("stage",t-14,e+60,{ry:un,scale:1.45,minExtra:4.5,plinthColor:3427968,centerXZ:!0}),i.placeGrounded("arcoglobos",t-22,e+56,{ry:.1,scale:1.4,minExtra:3,sink:.25});const A=[[.25,-7.8],[.27,-7.8],[.29,-7.8],[.31,-7.8],[.72,7.8],[.74,7.8],[.76,7.8],[.82,-7.8],[.84,-7.8],[.86,-7.8]];for(const[ht,lt]of A)i.placeAlong("cone",ht,lt,{scale:1.5,yOff:.26*1.5-.02,onTerrain:!1,minExtra:.2});const C=[[.21,8.6],[.23,8.6],[.25,8.6],[.75,8.6],[.77,8.6],[.84,8.6],[.86,8.6]];for(const[ht,lt]of C){const gt=i.atU(ht,lt,0),dt=i.placeGrounded("tyre",gt.x,gt.z,{ry:gt.yaw,scale:1.55,minExtra:1.2,sink:.04});dt&&i.put("tyre",gt.x,dt.position.y+.21*1.55+.1*1.45,gt.z,gt.yaw,1.45)}for(const[ht,lt]of[[.04,9.2],[.07,9.2],[.95,9.2],[.98,9.2]]){const gt=i.atU(ht,lt,0);i.placeGrounded("valla",gt.x,gt.z,{ry:gt.yaw+un/2,scale:1.35,minExtra:1.5,sink:.06})}for(const ht of[.02,.1,.18,.28,.7,.8,.9])i.placeAlong("latarnia",ht,11.2,{scale:1.25,ryOff:-un/2,minExtra:2.8}),(ht<.12||ht>.24)&&i.placeAlong("lamp",ht,-11.2,{scale:1.35,minExtra:2.8});const I=[],U=new Ee(.11,.14,5.4,8),P=new Ee(.42,.56,1.35,10),D=new mn;D.moveTo(0,.68),D.lineTo(2.45,0),D.lineTo(0,-.68),D.closePath();const k=new Za(D),N=Ut({color:3427968}),X=Ut({color:15660540}),F=[15091800,3729618,16765503,16735400,5023999].map(ht=>Ut({color:ht,side:Me})),V=new Xe(.24,8,8),W=[4584936,16767050,16735400].map(ht=>new ce({color:ht}));i.trackDisposable(U,P,k,N,X,...F,V,...W),[[.08,10.2],[.14,10.2],[.2,10.2],[.26,10.2],[.3,10.2],[.74,10.2],[.82,10.2],[.88,10.2],[.94,10.2],[.06,-10.2],[.1,-10.2],[.27,-10.2],[.3,-10.2],[.76,-10.2],[.8,-10.2],[.88,-10.2],[.94,-10.2]].forEach(([ht,lt],gt)=>{const dt=i.atU(ht,lt,0);if(i.minClearance(dt.x,dt.z)<i.def.halfWidth+2.2)return;const G=i.terrainY(dt.x,dt.z),tt=new ue;tt.position.set(dt.x,G,dt.z),tt.rotation.y=dt.yaw+(lt>0?-un/2:un/2);const K=new Z(P,N);K.position.y=-.32;const it=new Z(U,X);it.position.y=2.4,it.castShadow=!0;const ot=new Z(V,W[gt%W.length]);ot.position.y=5.18;const At=new Z(k,F[gt%F.length]);At.position.set(.06,4.35,0),At.castShadow=!0,tt.add(K,it,ot,At),i.add(tt),I.push(At)});const mt=new $t(.95,4.4,.95),q=new $t(.28,3.4,1.04),ut=new ce({color:4584936});i.trackDisposable(mt,q,ut);for(const[ht,lt]of[[.32,10.2],[.73,10.2]]){const gt=i.atU(ht,lt,0);if(i.minClearance(gt.x,gt.z)<i.def.halfWidth+2.2)continue;const dt=i.terrainY(gt.x,gt.z),G=new ue;G.position.set(gt.x,dt,gt.z),G.rotation.y=gt.yaw;const tt=new Z(mt,N);tt.position.y=1.65,tt.castShadow=!0;const K=new Z(q,ut);K.position.y=1.9;const it=new Z(s,o[0]);it.position.y=4.2,G.add(tt,K,it),i.add(G),h.push(it)}const st=["swierk_a","swierk_b","swierk_c"];for(let ht=0;ht<46;ht++){const lt=ht/46*un*2+.04,gt=104+ht%3*9,dt=t+Math.cos(lt)*gt,G=e+Math.sin(lt)*(gt*.77),tt=1.25+ht%4*.35;i.placeGrounded(st[ht%3],dt,G,{ry:lt*2.3,scale:tt,minExtra:4.5,sink:.25})}const _t=[["igloo",t-34,e-24,.6,1.35],["igloo",t+38,e+14,-1.2,1.3],["balwan",t-22,e+26,.4,1.45],["balwan",t+32,e+24,-.5,1.45],["balwan",t+44,e-14,-1.4,1.35],["mur_sniezny",t-26,e+22,.25,1.4],["mur_sniezny",t+28,e+20,-.3,1.4],["zaspa",t-18,e-28,.2,1.6],["zaspa",t+28,e-24,-.4,1.6],["kopiec",t+36,e-2,.9,1.8],["kopiec",t-26,e-14,1.4,1.6]];for(const[ht,lt,gt,dt,G]of _t)i.placeGrounded(ht,lt,gt,{ry:dt,scale:G,minExtra:3.2,sink:.25});const $=[[t-32,26,e-46,[16733608,16767306,16777215]],[t+34,28,e-42,[4388326,7780607,16777215]],[t+66,24,e+6,[16767306,16739914,16751317]],[t-64,25,e+10,[4388326,16733608,16770168]],[t+12,29,e+48,[16739914,16767306,4388326]],[t+4,31,e-4,[16733608,4388326,16767306]]];for(const[ht,lt,gt,dt]of $)i.addEmitter(ht,lt,gt,{color:dt,rate:11,spread:8.5,up:9.5,size:.48,life:1.65,grav:8.5});const et=[["borja",.03,-9.2,"ola"],["leo",.05,-9.2,"wave"],["vega",.07,-9.2,"dance"],["abril",.09,-9.2,"ola"],["mateo",.04,9.2,"wave"],["kiko",.08,9.2,"dance"],["santa",.14,9.5,"ola"],["klaus",.17,9.5,"wave"],["chema",.23,9.5,"ola"],["carmen",.27,9.5,"dance"],["rafa",.72,-9.3,"ola"],["lucia",.76,-9.3,"wave"],["borja",.84,9.3,"dance"],["vega",.89,9.3,"ola"],["leo",.94,-9.2,"wave"],["carmen",.97,9.2,"ola"]];for(const[ht,lt,gt,dt]of et){const G=i.atU(lt,gt,0);if(i.minClearance(G.x,G.z)<i.def.halfWidth+1.4)continue;const tt=G.yaw+(gt>0?-un/2:un/2);i.addSpectator(ht,G.x,i.terrainY(G.x,G.z),G.z,tt,dt)}i.addAnim(ht=>{for(let lt=0;lt<h.length;lt++){const gt=.85+.35*Math.sin(ht*4.2+lt*.9);h[lt].scale.setScalar(gt)}for(let lt=0;lt<c.length;lt++)c[lt].opacity=.65+.3*Math.sin(ht*3.1+lt*1.4);for(const lt of v)lt.mesh.rotation.z=lt.baseRotZ+Math.sin(ht*.75+lt.phase)*.07;for(let lt=0;lt<I.length;lt++)I[lt].rotation.y=Math.sin(ht*3.8+lt*.9)*.28})}};function l2(i){const n=i.terrainY(8,-2),s=new Ee(18.5,18.5,.14,36);s.scale(1.38,1,.92);const o=Ut({color:13954812}),r=Ut({color:15091800}),a=Ut({color:4161464});i.trackDisposable(s,o,r,a);const l=new Z(s,o);l.position.set(8,n+.04,-2),l.receiveShadow=!0,i.add(l);const c=new $t(.45,.04,32),h=new gi(4.4,5,32);h.rotateX(-un/2),i.trackDisposable(c,h);const u=new Z(c,r);u.position.set(8,n+.12,-2),i.add(u);for(const M of[-9.5,9.5]){const b=new Z(c,a);b.scale.z=.88,b.position.set(8+M,n+.12,-2),i.add(b)}const p=new Z(h,a);p.position.set(8,n+.13,-2),i.add(p),i.put("bramka",8-19.5,n+.1,-2,un,1.05),i.put("bramka",8+19.5,n+.1,-2,0,1.05),i.put("football",0,n+.48,-2+4.5,.3,1.5),i.put("volleyball",17,n+.48,-2-5.2,.9,1.5);const d=new Ee(4.6,5.2,.85,16),f=Ut({color:3037342}),_=new Ee(4.8,4.8,.16,16),m=Ut({color:16765503});i.trackDisposable(d,f,_,m);const g=new Z(d,f);g.position.set(8,n+.45,-2),g.castShadow=g.receiveShadow=!0,i.add(g);const v=new Z(_,m);v.position.set(8,n+.86,-2),i.add(v),i.put("choinka",8,n+.92,-2,0,4.4);const S=i.put("star_big",8,n+11.52,-2,0,1.35);i.placeGrounded("xmastree",-3,-13,{ry:.4,scale:1.15,minExtra:3,sink:.2}),i.placeGrounded("xmastree",20,8,{ry:-.6,scale:1.15,minExtra:3,sink:.2}),i.addAnim(M=>{S.rotation.y=M*1.4})}const Zt=Math.PI,c2=[[-20,0,44,0],[22,0,44,-.04],[54,.8,32,-.18],[64,3.8,2,-.18],[52,8,-28,-.14],[24,9.5,-44,-.04],[-16,9.5,-44,0],[-48,8.2,-32,-.14],[-64,4.2,-10,-.18],[-52,1,12,.14],[-60,.2,34,-.18],[-42,0,44,-.12]],ze=-32,Be=-4,Ai=-82,Ri=34,h2={id:"toys",icon:"🧸",name:{es:"Cuarto de Juguetes",pl:"Pokój Zabawek",en:"Toy Room Speedway"},subtitle:{es:"Bloques gigantes, tren y volcán en erupción",pl:"Wielkie klocki, kolejka i wulkan",en:"Giant blocks, toy train & erupting volcano"},song:"chip",halfWidth:6.8,wallMargin:.4,grip:.94,offroadDrag:.78,roadStyle:"toyroad",sky:{up:16771527,down:15124385,sun:16774620,fog:14084338,night:.08},ground:14465162,road:4936035,roadAlt:5660016,curbA:15224134,curbB:16240454,bridgeColor:15226956,pierColor:3901137,color:"#ff9248",points:c2,bridges:[[.33,.72]],boosts:[[.07,0],[.25,-1.4],[.43,0],[.6,1.2],[.78,-1.2],[.92,0]],ramps:[[.36,0,10.4],[.69,0,11.2],[.85,-1.2,9.6]],itemRows:[.14,.45,.78,.94],shortcuts:[{uStart:.12,uEnd:.2,side:-1,extraWidth:4.2,color:16765503}],terrain(i,t){const e=Math.hypot(i-ze,t-Be);if(e<22)return{y:0,color:e<15.2?5721170:e<17.5?7315020:8368982,slopeColor:6196288};const n=Math.hypot(i-Ai,t-Ri);if(n<16.5)return{y:0,color:n<14?7783659:10870261,slopeColor:5416662};if(i>-6&&i<48&&t>-24&&t<26){const a=Math.min(i+6,48-i,t+24,26-t);return a<1.6?{y:0,color:14174271}:a<2.6?{y:0,color:16050898}:{y:0,color:(Math.floor(i/4)+Math.floor(t/4))%2===0?8830562:8172377}}const o=Math.hypot(i-74,t-36);if(o<17){const a=Math.floor(o/3.5)%4;return{y:0,color:[16173526,16641739,12575706,13489906][a]}}return{y:0,color:Math.floor(t/3.2)%2===0?14465162:13871736,slopeColor:11962968}},build(i){u2(i),i.addArch(.04,{style:"blocks",color:15224134,accent:16240454,bannerColor:3901137,height:6.8,thickness:1.15}),i.addArch(.28,{style:"blocks",color:3901137,accent:6469720,bannerColor:16240454,height:6.8,thickness:1.15}),i.addArch(.88,{style:"blocks",color:16240454,accent:15224134,bannerColor:6469720,height:6.6,thickness:1.1}),i.addTunnel(.48,.58,{color:13210457,height:6.2,lanterns:!0}),i.addGuardrail(.01,.32,0,{style:"blocks",color:15226956,accent:16240454,height:1.1}),i.addGuardrail(.73,.99,0,{style:"blocks",color:3901137,accent:6469720,height:1.1}),d2(i),f2(i),p2(i),m2(i),g2(i)}};function u2(i){const c=Ut({color:12179174}),h=Ut({color:13230574}),u=Ut({color:16315368}),p=Ut({color:15195334}),d=new ce({color:14217727});i.trackDisposable(c,h,u,p,d);const f=14,_=new $t(f,44.5,1.4);i.trackDisposable(_);for(let dt=-112+f*.5;dt<112;dt+=f){if(dt>-18&&dt<30)continue;const G=new Z(_,Math.round(dt/f)%2===0?c:h);G.position.set(dt,21.75,-88),i.add(G)}const m=new $t(48,12.5,1.4),g=new dn(44,34);i.trackDisposable(m,g);const v=new Z(m,c);v.position.set(6,5.75,-88),i.add(v);const S=new Z(g,d);S.position.set(6,28,-88-1.2),i.add(S),i.put("okno_olb",6,13.5,-87,0,1.65);const M=new $t(228,44.5,1.4),b=new $t(1.4,44.5,184);i.trackDisposable(M,b);const w=new Z(M,h);w.position.set(0,21.75,92),i.add(w);const x=new Z(b,c);x.position.set(-112,21.75,2),i.add(x);const y=new Z(b,h);y.position.set(112,21.75,2),i.add(y);const T=new $t(228,6.9,1.8),A=new $t(228,.75,2.3),C=new $t(1.8,6.9,184),I=new $t(2.3,.75,184);i.trackDisposable(T,A,C,I);for(const dt of[-88+.9,92-.9]){const G=new Z(T,u);G.position.set(0,2.95,dt);const tt=new Z(A,p);tt.position.set(0,6.6,dt),i.add(G),i.add(tt)}for(const dt of[-112+.9,112-.9]){const G=new Z(C,u);G.position.set(dt,2.95,2);const tt=new Z(I,p);tt.position.set(dt,6.6,2),i.add(G),i.add(tt)}x2(i,-88+.7,92-.7,-112+.7,112-.7);const U=120,P=new Float32Array(U*3),D=new Float32Array(U);for(let dt=0;dt<U;dt++)P[dt*3]=-18+Math.random()*48,P[dt*3+1]=2+Math.random()*34,P[dt*3+2]=-86+Math.random()*64,D[dt]=Math.random()*Zt*2;const k=new pe;k.setAttribute("position",new Re(P,3));const N=new mi({color:16774863,size:.65,transparent:!0,opacity:.72,depthWrite:!1});i.trackDisposable(k,N);const X=new Ii(k,N);i.add(X);const F=Ut({color:16776696}),V=new ce({color:15660539,transparent:!0,opacity:.65}),W=new Xe(2.6,12,10),J=new Xe(1.9,10,8),mt=new Ee(.06,.06,1,6),q=new mn;for(let dt=0;dt<10;dt++){const G=dt%2===0?1.55:.72,tt=dt/10*Zt*2-Zt/2,K=Math.cos(tt)*G,it=Math.sin(tt)*G;dt===0?q.moveTo(K,it):q.lineTo(K,it)}q.closePath();const ut=new Mn(q,{depth:.45,bevelEnabled:!0,bevelThickness:.14,bevelSize:.12,bevelSegments:2});ut.center();const _t=[16767050,16745640,7261183,8118410,16757575].map(dt=>new ce({color:dt}));i.trackDisposable(F,V,W,J,mt,ut,..._t);const $=43.5,et=[];[[-46,31,-24,1.15],[-8,33,-12,1.3],[32,30,-28,1.05],[54,32,16,1.1],[-22,29,26,1],[14,34,30,1.2]].forEach(([dt,G,tt,K],it)=>{const ot=new ue;ot.position.set(dt,G,tt);const At=new Z(W,F);At.scale.set(1.35,.88,.9);const yt=new Z(J,F);yt.position.set(-2.6,-.35,.1);const Wt=new Z(J,F);Wt.position.set(2.6,-.3,-.1);const ee=new Z(J,F);ee.position.set(.8,1.15,.25),ee.scale.setScalar(.88),ot.add(At,yt,Wt,ee);const oe=Math.max(1,$-G),B=new Z(mt,V);B.scale.set(1,oe/K,1),B.position.set(0,oe*.5/K,0),ot.add(B),ot.scale.setScalar(K),ot.rotation.y=it*.7,i.add(ot),et.push({g:ot,baseY:G,phase:it*1.15,speed:.7+it%3*.18})});const lt=[];[[-62,27,-6,1.1],[-28,28,-32,.95],[8,29,-30,1.15],[46,27,-4,1],[28,26,18,.95],[-4,27,14,1.1],[-42,28,18,1],[68,29,-24,1.05]].forEach(([dt,G,tt,K],it)=>{const ot=new ue;ot.position.set(dt,G,tt);const At=new Z(ut,_t[it%_t.length]);ot.add(At);const yt=Math.max(1,$-G),Wt=new Z(mt,V);Wt.scale.set(.85,yt/K,.85),Wt.position.set(0,yt*.5/K,0),ot.add(Wt),ot.scale.setScalar(K),i.add(ot),lt.push({g:ot,baseY:G,phase:it*.9,spin:(it%2===0?1:-1)*(.45+it%3*.14)})}),i.addAnim((dt,G)=>{const tt=k.attributes.position;for(let K=0;K<U;K++){let it=tt.getY(K)-G*(.65+K%4*.2);it<1.2&&(it=34+K%5*.5),tt.setY(K,it),tt.setX(K,tt.getX(K)+Math.sin(dt*.9+D[K])*G*.35),tt.setZ(K,tt.getZ(K)+Math.cos(dt*.7+D[K])*G*.2)}tt.needsUpdate=!0,N.opacity=.58+Math.sin(dt*1.4)*.14;for(const K of et)K.g.position.y=K.baseY+Math.sin(dt*K.speed+K.phase)*.85,K.g.rotation.y+=G*.06;for(const K of lt)K.g.position.y=K.baseY+Math.sin(dt*1.15+K.phase)*.65,K.g.rotation.y+=G*K.spin})}function d2(i){i.put("wulkan",ze,-.06,Be,.35,2.65);const e=new Ee(13.2,14.5,.7,24),n=Ut({color:4931654});i.trackDisposable(e,n);const s=new Z(e,n);s.position.set(ze,.2,Be),s.receiveShadow=s.castShadow=!0,i.add(s);const o=-.06+3.55*2.65,r=new Bs(3.2,24);r.rotateX(-Zt/2);const a=new ce({color:16739108});i.trackDisposable(r,a);const l=new Z(r,a);l.position.set(ze,o,Be),i.add(l);const c=new gi(2.8,4.1,24);c.rotateX(-Zt/2);const h=new ce({color:16762941,side:Me});i.trackDisposable(c,h);const u=new Z(c,h);u.position.set(ze,o-.08,Be),i.add(u),i.addEmitter(ze,o+.2,Be,{color:[16726820,16745508,16767050],rate:14,spread:5.2,up:12.5,size:.55,life:1.55,grav:11}),i.addEmitter(ze,o+.45,Be,{color:[16733471,16757560],rate:9,spread:3,up:16,size:.42,life:1.85,grav:9.8}),i.addAnim(_=>{const m=1+.08*Math.sin(_*5.2);l.scale.setScalar(m),u.scale.setScalar(1+.05*Math.cos(_*4.1))});const p=[["dinek",ze-11,Be+12,.9,3.6],["dinek_f",ze+14,Be+12,-.7,3.4],["dinek",ze-11,Be-14,2.2,3.2],["dinek_f",ze+13,Be-12,-2.1,3.5]];for(const[_,m,g,v,S]of p)i.minClearance(m,g)<i.def.halfWidth+2.2||Jh(i,_,m,0,g,v,S);const d=[[ze-7,Be+16,2.4],[ze-5.2,Be+17.2,2],[ze+9,Be+16,2.3],[ze+10.6,Be+15.2,1.9]];for(const[_,m,g]of d)i.placeGrounded("jajo",_,m,{ry:_*.7,scale:g,minExtra:2.2,sink:.02});const f=[[ze-16.5,Be-4,2.1],[ze-15,Be+16,1.9],[ze+16,Be+4,2],[ze+15,Be-16,1.85],[ze-4,Be-18,2.15],[ze+3,Be+18,1.95]];for(const[_,m,g]of f)i.placeGrounded("palma_plast",_,m,{ry:_*1.1,scale:g,minExtra:2.6,sink:.02})}function f2(i){const r=[];for(let P=0;P<64;P++){const D=P/64*Zt*2,k=22+Math.cos(D)*20,N=0+Math.sin(D)*15;r.push(new z(k,i.terrainY(k,N)+.05,N))}const a=new Go(r,!0),l=a.getLength(),c=new $t(3.2,.14,.55),h=Ut({color:12158034}),u=new $t(.18,.16,1.85),p=Ut({color:15443002});i.trackDisposable(c,h,u,p);const d=Math.round(l/1.55),f=new z,_=new z;for(let P=0;P<d;P++){const D=P/d;a.getPointAt(D,f),a.getTangentAt(D,_);const k=Math.atan2(_.x,_.z),N=new Z(c,h);N.position.set(f.x,f.y+.04,f.z),N.rotation.y=k,i.add(N);for(const X of[-1.05,1.05]){const F=new Z(u,p);F.position.set(f.x+Math.cos(k)*X,f.y+.16,f.z-Math.sin(k)*X),F.rotation.y=k,i.add(F)}}const m=1.75,g=[[-.62,.3,.7],[.62,.3,.7],[-.62,.3,-.7],[.62,.3,-.7]],v=["loko_z","wagon_za","wagon_zb"],S=[0,5.2,10],M=[],b=[];let w=null;for(const P of v){const D=new ue,k=Ve(P);if(D.add(k),P==="loko_z"){k.geometry.boundingBox||k.geometry.computeBoundingBox();const N=k.geometry.boundingBox,X=N.min.y+(N.max.y-N.min.y)*.45,F=N.max.z-.02,V=new Xe(.18,12,10),W=new ce({color:16770155}),J=new Xe(.34,12,10),mt=new ce({color:16765503,transparent:!0,opacity:.34,blending:Qn,depthWrite:!1});i.trackDisposable(V,W,J,mt);const q=new Z(V,W);q.position.set(0,X,F),w=new Z(J,mt),w.position.set(0,X,F+.05),D.add(q,w)}for(const[N,X,F]of g){const V=Ve("kolo_z");V.position.set(N,X,F),D.add(V),b.push(V)}D.scale.setScalar(m),i.add(D),M.push(D)}i.placeGrounded("chatka_a",15,-3,{ry:.2,scale:1.35,minExtra:0,sink:.02}),i.placeGrounded("chatka_b",27,-4,{ry:-.35,scale:1.35,minExtra:0,sink:.02}),i.placeGrounded("chatka_c",21,5,{ry:Zt+.15,scale:1.35,minExtra:0,sink:.02}),i.placeGrounded("drzewko_plast",11,3,{ry:.5,scale:1.5,minExtra:0,sink:.02}),i.placeGrounded("drzewko_plast",33,2,{ry:1.4,scale:1.45,minExtra:0,sink:.02}),i.placeGrounded("swiatla",20,-9,{ry:0,scale:1.4,minExtra:0,sink:.02});const x=new Xe(.45,8,8),y=Ut({color:16777215,transparent:!0,opacity:.78});i.trackDisposable(x,y);const T=Array.from({length:4},()=>{const P=new Z(x,y);return i.add(P),P}),A=13.5;let C=0;const I=new z,U=new z;i.addAnim((P,D)=>{C=(C+A*D)%l;const k=A*D/(.3*m);for(const W of b)W.rotation.x+=k;for(let W=0;W<M.length;W++){const mt=((C-S[W])%l+l)%l/l;a.getPointAt(mt,I),a.getTangentAt(mt,U),M[W].position.set(I.x,I.y+.14,I.z),M[W].rotation.y=Math.atan2(U.x,U.z)}w&&w.scale.setScalar(.92+Math.sin(P*5.2)*.14);const N=M[0],X=N.rotation.y,F=N.position.x+Math.sin(X)*1.45,V=N.position.z+Math.cos(X)*1.45;for(let W=0;W<T.length;W++){const J=(P*1.15+W*.25)%1;T[W].position.set(F-Math.sin(X)*J*1.8,N.position.y+3.6+J*3.2,V-Math.cos(X)*J*1.8),T[W].scale.setScalar(.5+J*1.15)}})}function p2(i){i.put("lozko_dol",-82,0,-60,.12,1.5),i.put("lozko_gora",-82,0,-60,.12,1.5);const o=0+5.25*1.5;i.put("poduszka_olb",-91,o,-67,.18,1.5),i.put("poduszka_olb",-77,o,-68,.04,1.5),i.put("mis_olb",-86,o,-61,.42,1.55),i.put("regal_olb",56,0,-78,0,1.75);const l=["ksiazka_a","ksiazka_b","ksiazka_c","ksiazka_d","ksiazka_e"],c=2.6;for(let d=0;d<5;d++)for(let f=0;f<=d;f++){const _=22+d*4.4,m=-72+(d+f)%2*.6,g=f*.735*c;i.put(l[(d*2+f)%5],_,g,m,(f-1)*.06,c)}i.placeGrounded("ksiazka_b",-44,-74,{ry:.35,scale:2.8,minExtra:4,sink:.02}),i.placeGrounded("ksiazka_d",86,-42,{ry:-.5,scale:2.6,minExtra:4,sink:.02});const h=92,u=0,p=1.55;i.put("domek_dol",h,0,u,-Zt/2,p),i.put("domek_gora",h,0,u,-Zt/2,p),i.put("domek_dach",h,-.1*p,u,-Zt/2,p),i.placeGrounded("skrzynia",18,70,{ry:Zt-.15,scale:2.35,minExtra:4.5,sink:.02}),i.placeGrounded("mis_olb",-14,70,{ry:Zt+.25,scale:1.85,minExtra:4.5,sink:.02})}function m2(i){const t=[[10,56,"r",1.9],[34,56,"b",1.9],[48,52,"y",1.75],[-32,58,"g",1.85],[78,-28,"r",2.1],[82,22,"b",1.9],[-82,-26,"y",2]],e={r:"y",b:"r",y:"g",g:"b"};for(const[C,I,U,P]of t)i.minClearance(C,I)<i.def.halfWidth+3||(i.put(`walec_${U}`,C,0,I,0,P),i.put(`stozek_${e[U]}`,C,3.88*P,I,0,P*.92));const n=[["luk_r",22,56,0,2.2],["luk_b",74,18,-Zt/2,2.1],["luk_y",-36,58,.2,2]];for(const[C,I,U,P,D]of n)i.placeGrounded(C,I,U,{ry:P,scale:D,minExtra:3.2,sink:.02});const s=["blok_a","blok_b","blok_c","blok_d","blok_e","blok_f"];[[-8,56,.3,2],[-2,57,-.2,1.9],[40,56,.4,2.1],[76,-12,.5,2.2],[74,44,-.3,2],[-74,14,.2,2.1],[-16,-64,.4,2.2],[10,-64,-.3,2]].forEach(([C,I,U,P],D)=>{if(i.placeGrounded(s[D%s.length],C,I,{ry:U,scale:P,minExtra:3,sink:.02})&&D%2===0){const N=["dach_r","dach_b","dach_y","dach_g"];i.put(N[D%4],C,1.98*P,I,U,P*.85)}}),i.placeGrounded("deska_r",66,48,{ry:.5,scale:2.1,minExtra:3.2,sink:.02}),i.placeGrounded("deska_b",-28,62,{ry:-.3,scale:2.1,minExtra:3.2,sink:.02}),i.placeGrounded("deska_y",82,-18,{ry:1.2,scale:2.1,minExtra:3.2,sink:.02}),i.placeGrounded("deska_g",-76,-18,{ry:.9,scale:2.1,minExtra:3.2,sink:.02}),i.placeGrounded("garaz",-4,30,{ry:0,scale:1.4,minExtra:3.6,sink:.02}),i.placeGrounded("dystrybutor",5,31,{ry:-.3,scale:1.55,minExtra:2.6,sink:.02}),i.placeGrounded("chatka_a",-24,30,{ry:.1,scale:1.5,minExtra:3.2,sink:.02}),i.placeGrounded("chatka_c",31,22,{ry:-.2,scale:1.5,minExtra:3.2,sink:.02}),i.placeAlong("swiatla",.02,-9,{scale:1.45,minExtra:1.6}),i.placeAlong("znak_stop",.12,9,{scale:1.45,ryOff:Zt,minExtra:1.6}),i.placeAlong("znak_p",.95,9,{scale:1.45,minExtra:1.6});for(const[C,I]of[[12,31],[-14,31],[26,22],[-34,28]])i.placeGrounded("drzewko_plast",C,I,{ry:C*.6,scale:1.45,minExtra:2.6,sink:.02});i.placeGrounded("beben_olb",72,34,{ry:.2,scale:2.25,minExtra:4,sink:.02}),i.placeGrounded("pozytywka",80,48,{ry:-.4,scale:1.75,minExtra:4,sink:.02}),i.placeGrounded("pajac_pudlo",58,54,{ry:-.5,scale:2.2,minExtra:3.2,sink:.02})&&i.put("pajac",58,.75*2.2,54,-.5,2.2);const a=64,l=48,c=new ue;c.position.set(a,0,l);const h=Ve("bak_olb");h.geometry.boundingBox||h.geometry.computeBoundingBox();const u=h.geometry.boundingBox.min.y;h.scale.setScalar(2.35),h.position.y=-u*2.35,c.add(h),i.add(c),i.addAnim((C,I)=>{h.rotation.y+=I*5.2,c.rotation.z=Math.sin(C*2.1)*.14,c.rotation.x=Math.cos(C*2.1)*.14});const p=[["kredka_olb_r",-64,54,.35,2.2],["kredka_olb_y",-52,60,.15,2.2],["kredka_olb_g",-38,66,-.2,2.2],["kredka_olb_b",-74,48,.85,2.1],["kredka_olb_p",32,66,-.25,2.1],["kredka_olb_o",-22,64,.08,2.1]];for(const[C,I,U,P,D]of p)i.placeGrounded(C,I,U,{ry:P,scale:D,minExtra:3,sink:.02});i.placeGrounded("olowek_olb",-44,72,{ry:.12,scale:1.85,minExtra:4,sink:.02}),i.placeGrounded("szpulka",-68,22,{ry:.2,scale:2.3,minExtra:3,sink:.02}),i.placeGrounded("szpulka",-72,16,{ry:.7,scale:1.9,minExtra:3,sink:.02}),i.placeGrounded("szpulka",52,64,{ry:.1,scale:2.1,minExtra:3,sink:.02});const d=new Ee(14,14.4,1.35,36,1,!0),f=new Gs(14,.72,12,36);f.rotateX(Zt/2);const _=Ut({color:16054783,side:Me}),m=Ut({color:8308973});i.trackDisposable(d,f,_,m);const g=new Z(d,_);g.position.set(Ai,.675,Ri),g.castShadow=g.receiveShadow=!0,i.add(g);const v=new Z(f,m);v.position.set(Ai,1.32,Ri),v.castShadow=v.receiveShadow=!0,i.add(v);const S=.55,M=new Bs(13.85,36);M.rotateX(-Zt/2);const b=Ut({color:8377584,transparent:!0,opacity:.72});i.trackDisposable(M,b);const w=new Z(M,b);w.position.set(Ai,S,Ri),i.add(w);const x=(C,I,U,P,D)=>{const k=Ve(C);k.geometry.boundingBox||k.geometry.computeBoundingBox();const N=k.geometry.boundingBox.min.y,X=S-N*D*.72;return k.position.set(I,X,U),k.rotation.y=P,k.scale.setScalar(D),i.add(k),{mesh:k,baseY:X}},y=x("kaczka",Ai-3.5,Ri-2,.7,4.2),T=x("kaczka_b",Ai+4.2,Ri+3.2,-1.1,3.4),A=x("osmiornica",Ai+1.2,Ri-5.2,.2,3.6);i.addAnim(C=>{y.mesh.position.y=y.baseY+Math.sin(C*2.4)*.14,T.mesh.position.y=T.baseY+Math.cos(C*2.8+1)*.12,A.mesh.position.y=A.baseY+Math.sin(C*2+2)*.11,A.mesh.rotation.y=.2+Math.sin(C*1.1)*.35})}function g2(i){const t=[["zolnierz",.03,-9.2,2.1],["zolnierz",.05,-9.2,2.1],["robocik",.07,-9.2,2.2],["misio",.04,9.2,2.2],["kaczka",.1,9.2,2.1],["osmiornica",.16,9.4,2],["robocik",.24,-9.2,2.3],["misio",.26,9.4,2.2],["dinek",.72,-9.4,2.4],["dinek_f",.76,-9.4,2.3],["kaczka_b",.84,9.4,2.2],["zolnierz",.92,-9.2,2.1],["robocik",.96,9.2,2.2]],e=[];t.forEach(([n,s,o,r],a)=>{const l=i.atU(s,o,0);if(i.minClearance(l.x,l.z)<i.def.halfWidth+1.5)return;const c=l.yaw+(o>0?-Zt/2:Zt/2),h=i.terrainY(l.x,l.z),u=Jh(i,n,l.x,h,l.z,c,r);e.push({obj:u,baseY:u.position.y,phase:a*.75})}),i.addAnim(n=>{for(const s of e)s.obj.position.y=s.baseY+Math.abs(Math.sin(n*3.8+s.phase))*.35})}function Jh(i,t,e,n,s,o,r){const a=new ue,l=Ve(t);a.add(l);let c=.42;if(t==="zolnierz"){c=.92;for(const h of[-.1,.1]){const u=Ve("zolnierz_noga");u.position.set(h,-.51,-.003),a.add(u)}}else if(t==="misio"){c=.55;for(const h of[-.14,.14]){const u=Ve("misio_noga");u.position.set(h,-.35,-.018),a.add(u)}}else if(t==="robocik"){c=.66;for(const h of[-.12,.12]){const u=Ve("robocik_noga");u.position.set(h,-.37,-.038),a.add(u)}}else if(t==="dinek"||t==="dinek_f"){c=1.02;const h=t==="dinek"?"dinek_noga":"dinek_f_noga";for(const u of[-.24,.24]){const p=Ve(h);p.position.set(u,-.42,.071),a.add(p)}}else t==="kaczka"||t==="kaczka_b"?c=.41:t==="osmiornica"&&(c=.43);return a.scale.setScalar(r),a.position.set(e,n+c*r,s),a.rotation.y=o,i.add(a),a}function x2(i,t,e,n,s){const o=new Map,r=y=>{let T=o.get(y);return T||(T=Ut({color:y}),i.trackDisposable(T),o.set(y,T)),T},a=y=>(i.trackDisposable(y),y),l=a(new $t(.65,6.2,.38)),c=a(new $t(226,.65,.55)),h=a(new $t(226,.55,.45)),u=a(new $t(.55,.65,182)),p=a(new $t(.45,.55,182)),d=r(15392972),f=r(16038241),_=r(14667698);for(const[y,T]of[[t,1],[e,-1]]){const A=y+T*1.1,C=new Z(h,f);C.position.set(0,7.12,y+T*.22);const I=new Z(c,_);I.position.set(0,.22,A+T*.27),i.add(C),i.add(I);for(let U=-102;U<=102;U+=12){const P=new Z(l,d);P.position.set(U,3.2,A+T*.14),i.add(P)}}for(const[y,T]of[[n,1],[s,-1]]){const A=y+T*1.1,C=new Z(p,f);C.position.set(y+T*.22,7.12,2);const I=new Z(u,_);I.position.set(A+T*.27,.22,2),i.add(C),i.add(I);for(let U=-80;U<=84;U+=12){const P=new Z(l,d);P.rotation.y=Zt/2,P.position.set(A+T*.14,3.2,U),i.add(P)}}const m=(y,T,A)=>{const C=new mn;for(let I=0;I<10;I++){const U=I%2===0?y:T,P=I/10*Zt*2-Zt/2;I===0?C.moveTo(Math.cos(P)*U,Math.sin(P)*U):C.lineTo(Math.cos(P)*U,Math.sin(P)*U)}return C.closePath(),a(new Mn(C,{depth:A,bevelEnabled:!1}))},g=m(1,.45,.22),v=m(2,.9,.35),S=a(new Ee(1.15,1.15,.28,16));S.rotateX(Zt/2);const M=(y,T,A,C,I,U,P,D)=>{const k=new ue,N=1.25,X=.72,F=r(C),V=a(new $t(T,A,.47)),W=new Z(V,r(16644334));W.position.set(0,0,.085),k.add(W);const J=a(new $t(T+N*2,N,X)),mt=a(new $t(N,A,X)),q=new Z(J,F);q.position.set(0,A*.5+N*.5,X*.5-.1);const ut=new Z(J,F);ut.position.set(0,-A*.5-N*.5,X*.5-.1);const st=new Z(mt,F);st.position.set(-T*.5-N*.5,0,X*.5-.1);const _t=new Z(mt,F);_t.position.set(T*.5+N*.5,0,X*.5-.1),k.add(q,ut,st,_t);const $=T-2,et=A-2,ht={rainbow:14676991,rocket:3360645,mountains:14676716,stars:16575729,sail:16774100},lt=new Z(a(new $t($,et,.14)),r(ht[y]));if(lt.position.set(0,0,.34),k.add(lt),y==="rainbow"){const gt=[15885399,16754237,16769106,7197064,5683701],dt=Math.min($*.42,et*.72),G=dt*.145;gt.forEach((K,it)=>{const ot=dt-it*G,At=Math.max(.35,ot-G*.96),yt=new Z(a(new gi(At,ot,28,1,0,Zt)),r(K));yt.position.set(0,-et*.28,.46+it*.01),k.add(yt)});const tt=a(new Ee(1.55,1.55,.26,16));tt.rotateX(Zt/2);for(const K of[-1,1])for(const[it,ot,At]of[[-1.3,0,.95],[0,.65,1.15],[1.3,0,.9]]){const yt=new Z(tt,r(16777215));yt.position.set(K*dt*.76+it,-et*.26+ot,.52),yt.scale.set(At,At,1),k.add(yt)}}else if(y==="rocket"){const gt=new ue;gt.position.set(-$*.06,-.3,.5),gt.rotation.z=-.34;const dt=new Z(a(new $t(2.6,5.2,.32)),r(16644334)),G=new Z(a(new We(1.65,2.8,4)),r(15224902));G.rotation.y=Zt/4,G.scale.set(.88,1,.22),G.position.set(0,3.85,0);const tt=new Z(a(new Ee(.72,.72,.4,16)),r(6211839));tt.rotation.x=Zt/2,tt.position.set(0,1.1,.08);const K=a(new $t(1.3,2,.26)),it=new Z(K,r(15224902));it.position.set(-1.6,-1.9,0),it.rotation.z=-.32;const ot=new Z(K,r(15224902));ot.position.set(1.6,-1.9,0),ot.rotation.z=.32;const At=new Z(a(new We(1.15,2.8,4)),r(16763197));At.rotation.set(0,Zt/4,Zt),At.scale.set(.9,1,.22),At.position.set(0,-3.9,-.02),gt.add(dt,G,tt,it,ot,At),k.add(gt);const yt=new Z(a(new Ee(1.5,1.5,.26,20)),r(16752474));yt.rotation.x=Zt/2,yt.position.set($*.28,et*.2,.48);const Wt=new Z(a(new gi(1.9,2.45,24)),r(16769126));Wt.position.set($*.28,et*.2,.54),Wt.scale.set(1.15,.4,1),Wt.rotation.z=.32,k.add(yt,Wt);for(const[ee,oe,B]of[[-.35,.32,.9],[-.28,-.25,.65],[.16,-.28,.8],[.36,-.1,.6]]){const Se=new Z(g,r(16769372));Se.position.set($*ee,et*oe,.39),Se.scale.setScalar(B),k.add(Se)}}else if(y==="mountains"){const gt=new Z(a(new Ee(2.1,2.1,.24,20)),r(16765503));gt.rotation.x=Zt/2,gt.position.set($*.25,et*.22,.48),k.add(gt);const dt=(G,tt,K,it,ot,At)=>{const yt=new mn;yt.moveTo(-tt*.5,0),yt.lineTo(0,K),yt.lineTo(tt*.5,0),yt.closePath();const Wt=new Z(a(new Mn(yt,{depth:.2,bevelEnabled:!1})),r(it));if(Wt.position.set(G,-et*.48,ot),k.add(Wt),At){const ee=K*.32,oe=tt*.32,B=new mn;B.moveTo(-oe*.5,K-ee),B.lineTo(0,K+.05),B.lineTo(oe*.5,K-ee),B.closePath();const Se=new Z(a(new Mn(B,{depth:.22,bevelEnabled:!1})),r(16777215));Se.position.set(G,-et*.48,ot+.04),k.add(Se)}};dt(-$*.24,$*.58,et*.72,5023400,.42,!0),dt($*.22,$*.55,et*.62,15891811,.46,!0),dt(0,$*.64,et*.52,7586445,.5,!1)}else if(y==="stars"){const gt=[16765503,16743324,6079999,7788172,16752461];[[-.28,.2,2,.15],[.06,.24,1.5,-.2],[.3,.08,1.85,.25],[-.12,-.15,2.25,-.1],[.2,-.24,1.4,.35],[-.34,-.24,1.25,-.25]].forEach(([G,tt,K,it],ot)=>{const At=new Z(g,r(gt[ot%gt.length]));At.position.set($*G,et*tt,.39),At.scale.set(K,K,1),At.rotation.z=it,k.add(At)});for(const[G,tt,K]of[[-.08,.08,6079999],[.16,.02,16743324],[-.24,0,16765503],[.34,.3,7788172]]){const it=new Z(S,r(K));it.position.set($*G,et*tt,.45),it.scale.set(.65,.65,.6),k.add(it)}}else{const gt=new Z(a(new Ee(1.9,1.9,.22,18)),r(16763197));gt.rotation.x=Zt/2,gt.position.set(-$*.26,et*.22,.46),k.add(gt);const dt=new Z(a(new $t($,et*.28,.18)),r(5027302));dt.position.set(0,-et*.36,.46);const G=new Z(a(new $t($,et*.08,.2)),r(9167095));G.position.set(0,-et*.24,.48),k.add(dt,G);const tt=new mn;tt.moveTo(-4.2,0),tt.lineTo(4.2,0),tt.lineTo(3,-1.9),tt.lineTo(-3,-1.9),tt.closePath();const K=new Z(a(new Mn(tt,{depth:.28,bevelEnabled:!1})),r(15224902));K.position.set(.4,-et*.09,.5);const it=new Z(a(new $t(.35,6.2,.26)),r(9067317));it.position.set(.4,-et*.09+3,.52);const ot=new mn;ot.moveTo(0,0),ot.lineTo(3.4,0),ot.lineTo(0,5.2),ot.closePath();const At=new Z(a(new Mn(ot,{depth:.2,bevelEnabled:!1})),r(16777215));At.position.set(.65,-et*.09+.45,.56);const yt=new mn;yt.moveTo(0,0),yt.lineTo(-2.5,0),yt.lineTo(0,4.1),yt.closePath();const Wt=new Z(a(new Mn(yt,{depth:.2,bevelEnabled:!1})),r(16769126));Wt.position.set(.15,-et*.09+.45,.56),k.add(K,it,At,Wt)}k.position.set(I,U,P),k.rotation.y=D,i.add(k)};M("rainbow",24,18,15888225,-76,26,t,0),M("rocket",22,18,16041038,-42,26,t,0),M("mountains",22,18,6997146,92,26,t,0),M("stars",24,18,15888225,n,27,-56,Zt/2),M("mountains",22,17,5683701,n,25,-18,Zt/2),M("sail",22,17,16041038,n,25,24,Zt/2),M("rainbow",22,17,6997146,n,25,62,Zt/2),M("rocket",24,18,15888225,s,26,-52,-Zt/2),M("rainbow",22,17,16041038,s,28,-4,-Zt/2),M("stars",22,17,5683701,s,25,44,-Zt/2),M("mountains",24,18,16041038,-68,26,e,Zt),M("sail",24,18,15888225,-18,26,e,Zt),M("rainbow",24,18,6997146,32,26,e,Zt),M("rocket",22,18,5683701,78,26,e,Zt);const b=(y,T,A,C,I,U)=>{const P=new ue,D=3.6,k=.72,N=new Z(a(new $t(y,k,D)),r(U));N.position.set(0,0,D*.5-.12),P.add(N);const X=new mn;X.moveTo(0,0),X.lineTo(D-.5,0),X.lineTo(0,-2.5),X.closePath();const F=a(new Mn(X,{depth:.65,bevelEnabled:!1}));F.rotateY(-Zt/2);for(const st of[-y*.34,y*.34]){const _t=new Z(F,r(16314850));_t.position.set(st+.325,-k*.5,0),P.add(_t)}const V=k*.5,W=new Z(a(new $t(2.1,2.1,2.1)),r(15226956));W.position.set(-y*.28,V+1.05,1.75),W.rotation.y=.18;const J=new Z(a(new $t(1.75,1.75,1.75)),r(5683701));J.position.set(-y*.28,V+2.1+.875,1.75),J.rotation.y=-.22;const mt=new Z(a(new Xe(1.15,14,12)),r(16765503));mt.position.set(.5,V+1.15,1.8);const q=new Z(a(new We(1.35,2.5,4)),r(7197064));q.position.set(y*.26,V+1.25,1.75),q.rotation.y=Zt/4;const ut=new Z(a(new $t(1.6,2.8,1.5)),r(16551592));ut.position.set(y*.11,V+1.4,1.85),P.add(W,J,mt,q,ut),P.position.set(T,A,C),P.rotation.y=I,i.add(P)};b(20,-42,11.8,t,0,16774628),b(20,92,11.8,t,0,16774628),b(22,n,12.2,4,Zt/2,16774628),b(20,s,12.2,26,-Zt/2,16774628);const w=[16767050,16748200,7261183,8118410,16757575];[[-98,34,t,0,0,!0],[-60,38,t,0,1,!1],[-25,36,t,0,2,!0],[35,36,t,0,3,!0],[56,37,t,0,4,!1],[76,35,t,0,0,!0],[n,38,-74,Zt/2,2,!0],[n,38,-36,Zt/2,0,!1],[n,37,4,Zt/2,1,!0],[n,37,44,Zt/2,3,!1],[s,37,-72,-Zt/2,0,!0],[s,37,-28,-Zt/2,3,!1],[s,37,22,-Zt/2,1,!0],[s,37,68,-Zt/2,2,!1],[-94,34,e,Zt,1,!0],[-44,37,e,Zt,0,!1],[8,37,e,Zt,2,!0],[56,37,e,Zt,3,!1],[98,34,e,Zt,4,!0]].forEach(([y,T,A,C,I,U],P)=>{const D=new Z(U?v:S,r(w[I%w.length]));D.position.set(y,T,A),D.rotation.y=C,U&&(D.rotation.z=P*.25),i.add(D)})}const gn=[X1,Z1,t2,o2,a2,h2],Ms=i=>i.name[Sn],le=440,Rc=["giftRed","giftBlue","giftGreen","giftPink"],_2=new z(0,1,0);function Dr(i){const t=i.right.clone().negate(),e=new ge().makeBasis(t,i.up,i.tan);return new xi().setFromRotationMatrix(e)}function kn(i){return"#"+i.toString(16).padStart(6,"0")}function v2(i,t,e,n,s){const o=document.createElement("canvas");o.width=512,o.height=256;const r=o.getContext("2d");if(r.fillStyle=kn(t),r.fillRect(0,0,512,256),i==="boardwalk"){for(let l=0;l<256;l+=32)r.fillStyle=l%64===0?kn(e):kn(t),r.fillRect(46,l,420,29),r.fillStyle="rgba(110, 76, 46, 0.22)",r.fillRect(46,l+29,420,3);r.fillStyle="rgba(255, 250, 240, 0.8)",r.fillRect(48,0,10,256),r.fillRect(454,0,10,256)}else if(i==="cobble"){for(let l=0;l<8;l++){const c=l*32,h=l%2*24;for(let u=44;u<468;u+=48)r.fillStyle=(u+l*17)%3===0?kn(e):kn(t),r.fillRect(u+h%48-20,c+2,43,27)}r.fillStyle="rgba(255, 246, 230, 0.72)",r.fillRect(48,0,10,256),r.fillRect(454,0,10,256)}else if(i==="dirt"){r.fillStyle=kn(e),r.fillRect(108,0,72,256),r.fillRect(332,0,72,256),r.fillStyle="rgba(255, 240, 210, 0.25)";for(let l=0;l<42;l++)r.beginPath(),r.arc(60+l*89%390,l*53%256,3+l%4,0,Math.PI*2),r.fill()}else if(i==="snow")r.fillStyle=kn(e),r.fillRect(92,0,80,256),r.fillRect(340,0,80,256),r.fillStyle="rgba(255, 255, 255, 0.55)",r.fillRect(50,0,16,256),r.fillRect(446,0,16,256);else if(i==="ice"){r.fillStyle=kn(e),r.fillRect(52,0,408,128),r.strokeStyle="rgba(255, 255, 255, 0.32)",r.lineWidth=14;for(let l=-256;l<512;l+=96)r.beginPath(),r.moveTo(l,0),r.lineTo(l+140,256),r.stroke();r.fillStyle="rgba(220, 68, 82, 0.72)",r.fillRect(62,0,10,256),r.fillRect(440,0,10,256)}else r.fillStyle=kn(e),r.fillRect(54,0,404,128),r.fillStyle="#fffaf0",r.fillRect(52,0,10,256),r.fillRect(450,0,10,256);r.fillStyle=i==="ice"?"rgba(63, 127, 184, 0.7)":"rgba(255, 250, 240, 0.78)",r.fillRect(249,20,14,82),r.fillRect(249,148,14,82);for(let l=0;l<4;l++)r.fillStyle=kn(l%2===0?n:s),r.fillRect(0,l*64,48,64),r.fillRect(464,l*64,48,64);const a=new zs(o);return a.wrapS=Fn,a.wrapT=Is,a.colorSpace=sn,a.anisotropy=4,a}function M2(){const i=document.createElement("canvas");i.width=256,i.height=64;const t=i.getContext("2d"),e=16;for(let s=0;s<4;s++)for(let o=0;o<16;o++)t.fillStyle=(o+s)%2===0?"#fffaf0":"#2d2b35",t.fillRect(o*e,s*e,e,e);const n=new zs(i);return n.colorSpace=sn,n}function y2(){const i=document.createElement("canvas");i.width=128,i.height=128;const t=i.getContext("2d");t.fillStyle="#14213d",t.fillRect(0,0,128,128);const e=["#ff595e","#ffd23f","#35e6c8"];for(let s=0;s<3;s++){t.strokeStyle=e[s],t.lineWidth=14,t.lineCap="round",t.lineJoin="round";const o=30+s*36;t.beginPath(),t.moveTo(20,o+20),t.lineTo(64,o-10),t.lineTo(108,o+20),t.stroke()}const n=new zs(i);return n.wrapS=n.wrapT=Is,n.colorSpace=sn,n}function S2(){const i=document.createElement("canvas");i.width=128,i.height=256;const t=i.getContext("2d"),e=t.createLinearGradient(0,0,0,256);e.addColorStop(0,"#ff6b2b"),e.addColorStop(.5,"#ffb703"),e.addColorStop(1,"#ffe066"),t.fillStyle=e,t.fillRect(0,0,128,256);for(let s=0;s<4;s++){const o=36+s*58;t.strokeStyle=s%2===0?"#fffaf0":"#ff4d4d",t.lineWidth=12,t.lineCap="round",t.lineJoin="round",t.beginPath(),t.moveTo(20,o+26),t.lineTo(64,o-12),t.lineTo(108,o+26),t.stroke()}t.fillStyle="#fffaf0",t.fillRect(0,0,10,256),t.fillRect(118,0,10,256);const n=new zs(i);return n.colorSpace=sn,n}function Cc(i,t,e){const n=(i%1+1)%1,s=(t%1+1)%1,o=(e%1+1)%1;return s<=o?n>=s&&n<=o:n>=s||n<=o}function b2(i,t,e){const n=(i%1+1)%1,s=(t%1+1)%1,r=((e%1+1)%1-s+1)%1||1,a=(n-s+1)%1;return a>r?-1:Math.min(a,r-a)}function Ei(i,t,e){const n=Bt((e-i)/(t-i),0,1);return n*n*(3-2*n)}const w2=new $t(1,1,1);class Pc{constructor(t){this.def=t;const e=t.points.map(r=>new z(r[0],r[1],r[2])),n=t.points.map(r=>r[3]??0),s=new Go(e,!0,"centripetal",.5);s.arcLengthDivisions=800,this.length=s.getLength();const o=r=>{const a=(r%1+1)%1*n.length,l=Math.floor(a)%n.length,c=(l+1)%n.length,h=a-Math.floor(a),u=h*h*(3-2*h);return n[l]+(n[c]-n[l])*u};for(let r=0;r<le;r++){const a=r/le,l=s.getPointAt(a),c=s.getTangentAt(a).normalize(),h=new z().crossVectors(_2,c).normalize().negate(),u=o(a),p=h.clone().applyAxisAngle(c,u).normalize(),d=new z().crossVectors(p,c).normalize(),f=Math.atan2(c.x,c.z);this.samples.push({s:a*this.length,p:l,tan:c,right:p,up:d,yaw:f,bank:u}),this.bounds.minX=Math.min(this.bounds.minX,l.x),this.bounds.maxX=Math.max(this.bounds.maxX,l.x),this.bounds.minZ=Math.min(this.bounds.minZ,l.z),this.bounds.maxZ=Math.max(this.bounds.maxZ,l.z)}this.bounds.cx=(this.bounds.minX+this.bounds.maxX)*.5,this.bounds.cz=(this.bounds.minZ+this.bounds.maxZ)*.5,this.bridgeMask=this.samples.map((r,a)=>{const l=a/le;if(t.bridges?.some(([h,u])=>h<=u?l>=h&&l<=u:l>=h||l<=u))return!0;const c=t.terrain(r.p.x,r.p.z,this.bounds.cx,this.bounds.cz).y;return r.p.y-c>2.2}),this.boostTex=y2(),this.disposed.push(this.boostTex),this.buildSkyDome(),this.buildSculptedTerrain(),this.buildRibbonAndBridges(),this.buildShortcuts(),this.buildStartGantry(),this.buildBoostsAndRamps(),this.buildItemBoxes(),t.snow&&this.buildSnow(),t.build(this.makeCtx())}group=new ue;samples=[];length;boosts=[];ramps=[];items=[];anims=[];bounds={minX:1e9,maxX:-1e9,minZ:1e9,maxZ:-1e9,cx:0,cz:0};boostTex;disposed=[];spectators=[];specAcc=0;bridgeMask=[];tunnels=[];shortcutExtraAt(t,e){const n=this.def.shortcuts;if(!n?.length)return 0;let s=0;for(const o of n){if(o.side!==e)continue;const r=b2(t,o.uStart,o.uEnd);if(r<0)continue;const a=Ei(0,.016,r);s=Math.max(s,o.extraWidth*a)}return s}inShortcut(t,e,n=0){return!!this.def.shortcuts?.some(s=>{if(s.side!==e)return!1;const o=((s.uStart-n)%1+1)%1,r=((s.uEnd+n)%1+1)%1;return Cc(t,o,r)})}isInTunnel(t,e=.03){return this.tunnels.some(([n,s])=>{const o=((n-e)%1+1)%1,r=((s+e)%1+1)%1;return Cc(t,o,r)})}buildSkyDome(){const t=this.def.sky,e=(t.night??0)>=.6,n=new Xe(295,24,14),s=n.attributes.position,o=new Float32Array(s.count*3),r=new Gt(t.fog),a=new Gt(t.up),l=a.clone().multiplyScalar(e?.55:.88).lerp(new Gt(e?792120:3836904),e?.5:.25),c=new Gt;for(let p=0;p<s.count;p++){const d=Bt(s.getY(p)/295,0,1);d<.45?c.copy(r).lerp(a,Ei(0,.45,d)):c.copy(a).lerp(l,Ei(.45,1,d)),o[p*3]=c.r,o[p*3+1]=c.g,o[p*3+2]=c.b}n.setAttribute("color",new Re(o,3));const h=new ce({vertexColors:!0,side:hn,fog:!1,depthWrite:!1});this.disposed.push(n,h);const u=new Z(n,h);if(u.position.set(this.bounds.cx,0,this.bounds.cz),u.renderOrder=-10,this.group.add(u),e){const d=new Float32Array(780);for(let g=0;g<260;g++){const v=Math.random()*Math.PI*2,S=.25+Math.random()*1.15,M=245+Math.random()*25;d[g*3]=this.bounds.cx+Math.cos(v)*Math.cos(S)*M,d[g*3+1]=Math.sin(S)*M,d[g*3+2]=this.bounds.cz+Math.sin(v)*Math.cos(S)*M}const f=new pe;f.setAttribute("position",new Re(d,3));const _=new mi({color:16775382,size:1.9,sizeAttenuation:!0,fog:!1,transparent:!0,opacity:.9});this.disposed.push(f,_);const m=new Ii(f,_);this.group.add(m),this.anims.push(g=>{_.opacity=.72+Math.sin(g*2.2)*.22})}else if(this.def.id!=="toys"){const p=new ce({color:16777215,fog:!0,transparent:!0,opacity:.92}),d=new Xe(1,10,8);this.disposed.push(p,d);const f=[];for(let _=0;_<14;_++){const m=new ue,g=4.2+_%4*1.9,v=[[0,0,0,1],[-1.05,-.22,.1,.76],[1.05,-.18,-.08,.8],[-.4,.42,.2,.72],[.55,.34,-.1,.68]];for(const[w,x,y,T]of v){const A=new Z(d,p);A.position.set(w*g,x*g*.62,y*g),A.scale.set(T*g*1.15,T*g*.68,T*g*.85),m.add(A)}const S=this.bounds.cx+_*61%340-170,M=52+_%5*6.5,b=this.bounds.cz+_*89%280-140;m.position.set(S,M,b),this.group.add(m),f.push({grp:m,baseX:S,speed:1.4+_%4*.55,span:190})}this.anims.push((_,m)=>{for(const g of f)g.grp.position.x+=g.speed*m,g.grp.position.x>this.bounds.cx+g.span&&(g.grp.position.x=this.bounds.cx-g.span)})}}nearestSample(t,e,n=2){let s=0,o=1/0;for(let r=0;r<le;r+=n){const a=this.samples[r].p,l=t-a.x,c=e-a.z,h=l*l+c*c;h<o&&(o=h,s=r)}return{idx:s,dist:Math.sqrt(o)}}terrainY(t,e){const n=this.def.terrain(t,e,this.bounds.cx,this.bounds.cz).y,{idx:s,dist:o}=this.nearestSample(t,e,2),r=this.def.halfWidth;if(o>r+13)return n;if(this.bridgeMask[s]){const u=this.samples[s].p.y;if(o<r+5&&n>u-3.2){const p=1-Ei(r,r+5,o);return n*(1-p)+Math.min(n,u-3.6)*p}return n}const a=this.samples[s],l=(t-a.p.x)*a.right.x+(e-a.p.z)*a.right.z,c=a.p.y+a.right.y*Bt(l,-r-1.8,r+1.8)-.65,h=Ei(r+2.4,r+14.5,o);return c*(1-h)+n*h}buildSculptedTerrain(){const e=this.bounds.minX-115,n=this.bounds.maxX+115,s=this.bounds.minZ-115,o=this.bounds.maxZ+115,r=104,a=104,l=(r+1)*(a+1),c=new Float32Array(l*3),h=new Float32Array(l*3),u=[],p=new Float32Array(l),d=new Array(l),f=new Array(l);for(let b=0;b<=a;b++){const w=b/a,x=s+w*(o-s);for(let y=0;y<=r;y++){const T=y/r,A=e+T*(n-e),C=b*(r+1)+y,I=this.terrainY(A,x);p[C]=I,c[C*3]=A,c[C*3+1]=I,c[C*3+2]=x;const U=this.def.terrain(A,x,this.bounds.cx,this.bounds.cz);d[C]=new Gt(U.color),f[C]=U.slopeColor!==void 0?new Gt(U.slopeColor):null}}const _=(n-e)/r,m=(o-s)/a,g=new Gt;for(let b=0;b<=a;b++)for(let w=0;w<=r;w++){const x=b*(r+1)+w,y=p[b*(r+1)+Math.max(0,w-1)],T=p[b*(r+1)+Math.min(r,w+1)],A=p[Math.max(0,b-1)*(r+1)+w],C=p[Math.min(a,b+1)*(r+1)+w],I=Math.hypot((T-y)/(2*_),(C-A)/(2*m));g.copy(d[x]);const U=(Math.floor(w/3)+Math.floor(b/3))%2?.96:1.03;g.multiplyScalar(U),f[x]&&I>.24?g.lerp(f[x],Ei(.24,.72,I)):I>.35&&g.multiplyScalar(.86),h[x*3]=g.r,h[x*3+1]=g.g,h[x*3+2]=g.b}for(let b=0;b<a;b++)for(let w=0;w<r;w++){const x=b*(r+1)+w,y=x+1,T=x+(r+1),A=T+1;u.push(x,T,y,y,T,A)}const v=new pe;v.setAttribute("position",new Re(c,3)),v.setAttribute("color",new Re(h,3)),v.setIndex(u),v.computeVertexNormals();const S=Ut({vertexColors:!0});this.disposed.push(v,S);const M=new Z(v,S);M.receiveShadow=!0,this.group.add(M)}buildRibbonAndBridges(){const t=this.def.halfWidth+1.15,e=[],n=[],s=[],o=[],r=[],a=11;for(let S=0;S<=le;S++){const M=this.samples[S%le],b=S/le*(this.length/a),w=M.p.x-M.right.x*t,x=M.p.y-M.right.y*t+.06,y=M.p.z-M.right.z*t,T=M.p.x+M.right.x*t,A=M.p.y+M.right.y*t+.06,C=M.p.z+M.right.z*t;e.push(w,x,y,T,A,C),n.push(0,b,1,b);const I=this.bridgeMask[S%le]?1.15:.7;if(o.push(w,x-.02,y,w,x-I,y,T,A-.02,C,T,A-I,C),S<le){const U=S*2,P=U+1,D=U+2,k=U+3;s.push(U,P,D,P,k,D);const N=S*4;r.push(N,N+1,N+4,N+1,N+5,N+4),r.push(N+2,N+6,N+3,N+3,N+6,N+7),this.bridgeMask[S]&&r.push(N+1,N+3,N+5,N+3,N+7,N+5)}}const l=new pe;l.setAttribute("position",new jt(e,3)),l.setAttribute("uv",new jt(n,2)),l.setIndex(s),l.computeVertexNormals();const c=v2(this.def.roadStyle,this.def.road,this.def.roadAlt,this.def.curbA,this.def.curbB),h=Ut({map:c,side:Me});this.disposed.push(l,c,h);const u=new Z(l,h);u.receiveShadow=!0,this.group.add(u);const p=new pe;p.setAttribute("position",new jt(o,3)),p.setIndex(r),p.computeVertexNormals();const d=Ut({color:this.def.bridgeColor??8090992,side:Me});this.disposed.push(p,d);const f=new Z(p,d);f.castShadow=f.receiveShadow=!0,this.group.add(f);const _=Ut({color:this.def.pierColor??10063490}),m=Ut({color:this.def.curbA}),g=Ut({color:this.def.curbB}),v=new $t(.32,1.18,.32);this.disposed.push(_,m,g,v);for(const S of[-1,1]){let M=-1;const b=(w,x)=>{if(!(x-w<2))for(const[y,T,A]of[[.84,1.08,m],[.42,.62,g]]){const C=[],I=[];for(let N=w;N<=x;N++){const X=this.samples[N%le],F=(t-.14)*S,V=(t+.24-.14)*S,W=X.p.x+X.right.x*F,J=X.p.y+X.right.y*F,mt=X.p.z+X.right.z*F,q=X.p.x+X.right.x*V,ut=X.p.y+X.right.y*V,st=X.p.z+X.right.z*V;if(C.push(W,J+y,mt,W,J+T,mt,q,ut+T,st,q,ut+y,st),N<x){const _t=(N-w)*4,$=_t+4;I.push(_t,$,_t+1,_t+1,$,$+1),I.push(_t+1,$+1,_t+2,_t+2,$+1,$+2),I.push(_t+2,$+2,_t+3,_t+3,$+2,$+3)}}const P=new pe;P.setAttribute("position",new jt(C,3)),P.setIndex(I),P.computeVertexNormals();const D=Ut({color:A.color.getHex(),side:Me});this.disposed.push(P,D);const k=new Z(P,D);k.castShadow=!0,this.group.add(k)}};for(let w=0;w<=le;w++){const x=w<le&&this.bridgeMask[w]&&!this.inShortcut(w/le,S,.018);x&&M<0?M=w:!x&&M>=0&&(b(M,w-1),M=-1)}}for(let S=0;S<le;S+=6){if(!this.bridgeMask[S])continue;const M=this.samples[S];for(const b of[-1,1]){if(this.inShortcut(S/le,b,.018))continue;const w=M.p.x+M.right.x*(t-.04)*b,x=M.p.z+M.right.z*(t-.04)*b,y=M.p.y+M.right.y*(t-.04)*b,T=new Z(v,m);T.position.set(w,y+.52,x),T.rotation.y=M.yaw,T.castShadow=!0,this.group.add(T)}if(S%18===0){const b=Math.min(this.terrainY(M.p.x,M.p.z),M.p.y-3),w=Math.max(2,M.p.y-b+2.2),x=new $t(t*1.45,w,1.4);this.disposed.push(x);const y=new Z(x,_);y.position.set(M.p.x,M.p.y-w*.5-.9,M.p.z),y.rotation.y=M.yaw,y.castShadow=y.receiveShadow=!0,this.group.add(y)}}}buildShortcuts(){const t=this.def.shortcuts;if(!t?.length)return;const e=this.def.halfWidth+.45,n=new ce({map:this.boostTex,polygonOffset:!0,polygonOffsetFactor:-4,side:Me}),s=new dn(2.6,4.4);s.rotateX(-Math.PI/2),s.rotateY(Math.PI),this.disposed.push(n,s);for(const o of t){const r=Math.floor((o.uStart%1+1)%1*le),l=(Math.floor((o.uEnd%1+1)%1*le)-r+le)%le||1,c=[],h=[],u=[],p=[];for(let v=0;v<=l;v++){const S=(r+v)%le,M=this.samples[S],b=Math.min(v/l,1-v/l),w=o.extraWidth*Ei(0,.22,b),x=(e-.2)*o.side,y=(e+w)*o.side,T=M.p.x+M.right.x*x,A=M.p.y+M.right.y*x+.08,C=M.p.z+M.right.z*x,I=M.p.x+M.right.x*y,U=M.p.y+M.right.y*y+.08,P=M.p.z+M.right.z*y;if(c.push(T,A,C,I,U,P),b>.14?u.push(I,U+.36,P,I,U-.85,P):u.push(I,U-.85,P,I,U-.85,P),v<l){const D=v*2;o.side>0?(h.push(D,D+1,D+2,D+1,D+3,D+2),p.push(D,D+1,D+2,D+1,D+3,D+2)):(h.push(D,D+2,D+1,D+1,D+2,D+3),p.push(D,D+2,D+1,D+1,D+2,D+3))}}const d=new pe;d.setAttribute("position",new jt(c,3)),d.setIndex(h),d.computeVertexNormals();const f=Ut({color:o.color??16769126,side:Me}),_=new pe;_.setAttribute("position",new jt(u,3)),_.setIndex(p),_.computeVertexNormals();const m=Ut({color:3532488,side:Me});this.disposed.push(d,f,_,m);const g=new Z(d,f);g.receiveShadow=!0,this.group.add(g),this.group.add(new Z(_,m));for(const v of[.16,.5,.82]){const S=this.sampleAt(((o.uStart+(o.uEnd-o.uStart+1)%1*v)%1+1)%1*this.length),M=new Z(s,n),b=(e+o.extraWidth*.45)*o.side;M.quaternion.copy(Dr(S)),M.position.copy(S.p).addScaledVector(S.right,b).addScaledVector(S.up,.19),this.group.add(M)}}}buildStartGantry(){const t=this.samples[0],e=this.def.halfWidth+.9,n=new ue;n.position.copy(t.p),n.rotation.y=t.yaw;const s=M2(),o=new dn(e*2.04,3.2),r=new ce({map:s,polygonOffset:!0,polygonOffsetFactor:-2,side:Me});this.disposed.push(s,o,r);const a=new Z(o,r);a.rotation.x=-Math.PI/2,a.position.set(0,.1,0),n.add(a);const l=new Ee(.38,.48,7.6,10),c=Ut({color:this.def.curbA}),h=new $t(e*2+2.5,1.35,.72),u=Ut({map:s});this.disposed.push(l,c,h,u);for(const d of[-1,1]){const f=new Z(l,c);f.position.set(d*(e+1.25),3.6,0),f.castShadow=!0,n.add(f);const _=Ve("star_big");_.scale.setScalar(.85),_.position.set(d*(e+1.25),7.9,0),n.add(_),this.anims.push(m=>{_.rotation.y=m*1.4+(d>0?1.5:0),_.position.y=7.9+Math.sin(m*2.4+d)*.16})}const p=new Z(h,u);p.position.set(0,6.95,0),p.castShadow=!0,n.add(p),this.group.add(n)}buildBoostsAndRamps(){const t=new dn(3.4,5.4);t.rotateX(-Math.PI/2),t.rotateY(Math.PI);const e=new ce({map:this.boostTex,polygonOffset:!0,polygonOffsetFactor:-3,side:Me}),n=new dn(3.85,5.85);n.rotateX(-Math.PI/2);const s=new ce({color:3532488,transparent:!0,opacity:.45,polygonOffset:!0,polygonOffsetFactor:-2,side:Me});this.disposed.push(t,e,n,s);for(const[f,_]of this.def.boosts){const m=f*this.length,g=this.sampleAt(m),v=Dr(g),S=new Z(n,s);S.quaternion.copy(v),S.position.copy(g.p).addScaledVector(g.right,_).addScaledVector(g.up,.13),this.group.add(S);const M=new Z(t,e);M.quaternion.copy(v),M.position.copy(g.p).addScaledVector(g.right,_).addScaledVector(g.up,.16),this.group.add(M),this.boosts.push({s:m,lat:_,len:5.5,w:3.5,mesh:M})}this.anims.push(f=>{s.opacity=.28+Math.sin(f*5.2)*.18});const o=S2(),r=new mn;r.moveTo(0,-.14),r.lineTo(4.7,-.14),r.lineTo(4.7,1.18),r.closePath();const a=new Mn(r,{depth:3.8,bevelEnabled:!1});a.translate(-2.35,0,-1.9),a.rotateY(-Math.PI/2);const l=Ut({color:16758311}),c=new dn(3.6,4.88),h=new ce({map:o,side:Me,polygonOffset:!0,polygonOffsetFactor:-2}),u=new $t(.18,.26,4.9),p=Ut({color:15224134});this.disposed.push(o,a,l,c,h,u,p);const d=Math.atan2(1.18,4.7);for(const f of this.def.ramps){const[_,m,g=10.2]=f,v=_*this.length,S=this.sampleAt(v),M=new ue;M.position.copy(S.p).addScaledVector(S.right,m).addScaledVector(S.up,.04),M.quaternion.copy(Dr(S));const b=new Z(a,l);b.castShadow=b.receiveShadow=!0,M.add(b);const w=new Z(c,h);w.rotation.x=-Math.PI/2-d,w.position.set(0,.59+.04,0),M.add(w);for(const x of[-1.92,1.92]){const y=new Z(u,p);y.position.set(x,.62,0),y.rotation.x=-d,M.add(y)}this.group.add(M),this.ramps.push({s:v,lat:m,len:4.8,w:4,power:g,mesh:M})}}buildItemBoxes(){let t=0;for(const e of this.def.itemRows){const n=e*this.length,s=this.sampleAt(n);for(const o of[-3.2,0,3.2]){const r=new ue,a=Ve(Rc[t++%Rc.length]);a.scale.setScalar(2.4),a.position.y=-.35,r.add(a);const l=s.p.clone().addScaledVector(s.right,o);l.y+=1.1,r.position.copy(l),this.group.add(r),this.items.push({s:n,lat:o,pos:l,mesh:r,cooldown:0,phase:t*1.1})}}}buildSnow(){const e=new Float32Array(1440);for(let r=0;r<480;r++)e[r*3]=this.bounds.cx+(Math.random()-.5)*230,e[r*3+1]=Math.random()*38,e[r*3+2]=this.bounds.cz+(Math.random()-.5)*230;const n=new pe;n.setAttribute("position",new Re(e,3));const s=new mi({color:16777215,size:.48,transparent:!0,opacity:.88});this.disposed.push(n,s);const o=new Ii(n,s);this.group.add(o),this.anims.push((r,a)=>{const l=n.attributes.position;for(let c=0;c<480;c++){let h=l.getY(c)-a*(3.4+c%5*.45);h<0&&(h=38),l.setY(c,h),l.setX(c,l.getX(c)+Math.sin(r+c)*a*.55)}l.needsUpdate=!0})}makeCtx(){const t=this,e=(d,f,_,m,g=0,v=1)=>{const S=Ve(d);return S.position.set(f,_,m),S.rotation.y=g,S.scale.setScalar(v),t.group.add(S),S},n=(d,f=0,_=0)=>{const m=t.sampleAt((d%1+1)%1*t.length),g=m.p.x+m.right.x*f,v=m.p.y+m.right.y*f+_,S=m.p.z+m.right.z*f;return{x:g,y:v,z:S,yaw:m.yaw,bank:m.bank,tan:m.tan,right:m.right,p:new z(g,v,S)}},s=(d,f,_,m,g,v,S=0,M)=>{const b=Math.cos(S),w=Math.sin(S),x=_*.5,y=m*.5;let T=t.terrainY(d,f);for(const[D,k]of[[-x,-y],[x,-y],[-x,y],[x,y]]){const N=d+D*b+k*w,X=f-D*w+k*b;T=Math.min(T,t.terrainY(N,X))}const A=M!==void 0?Math.min(M,T-2.5):T-3.6,C=Math.max(1.2,g-A),I=new $t(_,C,m),U=Ut({color:v});t.disposed.push(I,U);const P=new Z(I,U);return P.position.set(d,g-C*.5,f),P.rotation.y=S,P.castShadow=P.receiveShadow=!0,t.group.add(P),P},o=(d,f,_,m={})=>{const g=m.minExtra??2.6;if(t.minClearance(f,_)<t.def.halfWidth+g)return null;const v=m.scale??1,S=m.ry??0,M=Ve(d),b=M.geometry;b.boundingBox||b.computeBoundingBox();const w=b.boundingBox,x=(w.max.x-w.min.x)*v,y=(w.max.z-w.min.z)*v,T=m.centerXZ?(w.min.x+w.max.x)*.5:0,A=m.centerXZ?(w.min.z+w.max.z)*.5:0,C=Math.cos(S),I=Math.sin(S),U=x*.45,P=y*.45,D=t.terrainY(f,_);let k=D,N=D;for(const[W,J]of[[-U,-P],[U,-P],[-U,P],[U,P]]){const mt=t.terrainY(f+W*C+J*I,_-W*I+J*C);mt<k&&(k=mt),mt>N&&(N=mt)}const X=Math.max(.8,Math.hypot(x,y)),F=(N-k)/X;if(m.maxSlope!==void 0&&F>m.maxSlope)return null;M.position.set(-T,-w.min.y,-A);const V=new ue;if(V.rotation.y=S,V.scale.setScalar(v),V.add(M),m.plinthColor!==void 0){const W=(m.baseY!==void 0?m.baseY:Math.max(D,N-.35))+(m.yOff??0);V.position.set(f,W,_),t.group.add(V),s(f,_,Math.max(.8,x*.98),Math.max(.8,y*.98),W+.25,m.plinthColor,S,k-3.6)}else{const W=m.sink??.18,J=(m.baseY!==void 0?m.baseY:Math.min(D,k)-W)+(m.yOff??0);V.position.set(f,J,_),t.group.add(V)}return V},r=(d,f,_,m=0,g=1,v=2.6,S=0)=>t.minClearance(f,_)<t.def.halfWidth+v?null:o(d,f,_,{ry:m,scale:g,minExtra:v,yOff:S,sink:.14}),a=(d,f,_,m={})=>{const g=n(f,_,0),v=m.minExtra??2;if(Math.abs(_)>t.def.halfWidth&&t.minClearance(g.x,g.z)<t.def.halfWidth+v)return null;const S=(m.onTerrain!==!1?t.terrainY(g.x,g.z):g.y)+(m.yOff??0);return e(d,g.x,S,g.z,g.yaw+(m.ryOff??0),m.scale??1)},l=(d,f={})=>{const _=n(d,0,0),m=t.def.halfWidth+1.45,g=f.height??6.2,v=f.thickness??.9,S=f.style??"stone",M=new ue;M.position.set(_.x,_.y,_.z),M.rotation.y=_.yaw;const b=Ut({color:f.color??t.def.curbA}),w=Ut({color:f.accent??t.def.curbB});if(t.disposed.push(b,w),S==="garland"){const x=new Ee(.14,.18,g,8);t.disposed.push(x);for(const C of[-1,1]){const I=new Z(x,b);I.position.set(C*m,g*.5,0),I.castShadow=!0,M.add(I)}const y=[15490726,15646533,3519915,15765301,7252222],T=new We(.36,.65,3);T.rotateX(Math.PI),t.disposed.push(T);const A=13;for(let C=0;C<A;C++){const I=C/(A-1),U=-m+I*m*2,P=Math.sin(I*Math.PI)*1.15,D=Ut({color:y[C%y.length]});t.disposed.push(D);const k=new Z(T,D);k.position.set(U,g-.35-P,0),M.add(k)}}else{const x=new $t(v*1.25,g,v*1.25),y=new $t(m*2+v*1.6,v*1.25,v*1.35);t.disposed.push(x,y);for(const A of[-1,1]){const C=new Z(x,b);if(C.position.set(A*m,g*.5,0),C.castShadow=C.receiveShadow=!0,M.add(C),S==="blocks"){const I=new Z(new We(v*.9,1.5,4),w);I.position.set(A*m,g+1.2,0),I.rotation.y=Math.PI/4,M.add(I)}}const T=new Z(y,S==="blocks"?w:b);if(T.position.set(0,g,0),T.castShadow=!0,M.add(T),f.bannerColor!==void 0){const A=new $t(m*1.6,.8,.16),C=Ut({color:f.bannerColor});t.disposed.push(A,C);const I=new Z(A,C);I.position.set(0,g-.8,0),M.add(I)}}t.group.add(M)},c=(d,f,_={})=>{t.tunnels.push([d,f]);const m=Math.floor((d%1+1)%1*le),v=(Math.floor((f%1+1)%1*le)-m+le)%le||1,S=t.def.halfWidth+1.85,M=.85,b=S+M,w=_.height??6.2,x=w+M,y=12,T=[],A=[],C=(y+1)*2;for(let V=0;V<=v;V++){const W=t.samples[(m+V)%le];for(let J=0;J<=y;J++){const mt=J/y*Math.PI,q=Math.cos(mt),ut=Math.sin(mt),st=q*S,_t=ut*w-.55,$=q*b,et=ut*x-.95;T.push(W.p.x+W.right.x*st,W.p.y+_t,W.p.z+W.right.z*st,W.p.x+W.right.x*$,W.p.y+et,W.p.z+W.right.z*$)}if(V<v)for(let J=0;J<y;J++){const mt=V*C+J*2,q=mt+1,ut=(V+1)*C+J*2,st=ut+1;A.push(mt,mt+2,ut,ut,mt+2,ut+2),A.push(q,st,q+2,q+2,st,st+2)}}for(const V of[0,v])for(let W=0;W<y;W++){const J=V*C+W*2,mt=J+1;V===0?A.push(J,mt,J+2,J+2,mt,mt+2):A.push(J,J+2,mt,J+2,mt+2,mt)}const I=new pe;I.setAttribute("position",new jt(T,3)),I.setIndex(A),I.computeVertexNormals();const U=Ut({color:_.color??9337963,side:Me});t.disposed.push(I,U);const P=new Z(I,U);P.castShadow=P.receiveShadow=!0,t.group.add(P);const D=Ut({color:_.innerColor??6047544}),k=new Xe(.26,10,8),N=new ce({color:16770191}),X=new Ee(.24,.18,.16,8),F=new Ee(.065,.065,.44,6);t.disposed.push(D,k,N,X,F);for(let V=0;V<=v;V++){const W=V===0||V===v;if(!W&&V%5!==0)continue;const J=t.samples[(m+V)%le],mt=W?S+.18:S-.08,q=W?w+.2:w-.06,ut=new Gs(mt,W?.56:.24,6,18,Math.PI);t.disposed.push(ut);const st=new ue;st.position.set(J.p.x,J.p.y-.55,J.p.z),st.rotation.y=J.yaw;const _t=new Z(ut,D);if(_t.scale.set(1,q/mt,1),_t.castShadow=!0,st.add(_t),_.lanterns!==!1&&!W){const $=q-.18,et=new Z(F,D);et.position.set(0,$-.22,0);const ht=new Z(X,D);ht.position.set(0,$-.44,0);const lt=new Z(k,N);lt.position.set(0,$-.64,0),st.add(et,ht,lt)}t.group.add(st)}},h=(d,f,_,m={})=>{const g=Math.floor((d%1+1)%1*le),S=(Math.floor((f%1+1)%1*le)-g+le)%le||le,M=_===0?[-1,1]:[_],b=t.def.halfWidth+1.2,w=.42,x=m.height??1.05,y=-.45,T=Ut({color:m.color??t.def.curbA,side:Me}),A=Ut({color:m.accent??t.def.curbB,side:Me}),C=new $t(.34,x+.65,.34);t.disposed.push(T,A,C);for(const I of M){let U=-1;const P=(D,k)=>{if(k-D<1)return;const N=[],X=[];for(let W=D;W<=k;W++){const J=t.samples[(g+W)%le],mt=b*I,q=(b+w)*I,ut=J.p.x+J.right.x*mt,st=J.p.y+J.right.y*mt,_t=J.p.z+J.right.z*mt,$=J.p.x+J.right.x*q,et=J.p.y+J.right.y*q,ht=J.p.z+J.right.z*q;if(N.push(ut,st+y,_t,ut,st+x,_t,$,et+x,ht,$,et+y,ht),W<k){const lt=(W-D)*4,gt=lt+4;X.push(lt,gt,lt+1,lt+1,gt,gt+1),X.push(lt+1,gt+1,lt+2,lt+2,gt+1,gt+2),X.push(lt+2,gt+2,lt+3,lt+3,gt+2,gt+3)}}const F=new pe;F.setAttribute("position",new jt(N,3)),F.setIndex(X),F.computeVertexNormals(),t.disposed.push(F);const V=new Z(F,T);V.castShadow=V.receiveShadow=!0,t.group.add(V);for(let W=D;W<=k;W+=5){const J=t.samples[(g+W)%le],mt=(b+w*.5)*I,q=J.p.x+J.right.x*mt,ut=J.p.z+J.right.z*mt,st=J.p.y+J.right.y*mt,_t=new Z(C,(W-D)/5%2===0?A:T);_t.position.set(q,st+(x+.15)*.5-.12,ut),_t.rotation.y=J.yaw,t.group.add(_t)}};for(let D=0;D<=S;D++){const k=(g+D)%le/le,N=D<S&&!t.inShortcut(k,I,.018);N&&U<0?U=D:!N&&U>=0&&(P(U,D-1),U=-1)}}},u=(d,f,_,m,g,v="cheer")=>{try{const S=new Zh(d);S.anim=v,S.mood="happy",S.root.position.set(f,_,m),S.root.rotation.y=g,S.snap(),t.group.add(S.root),t.spectators.push(S)}catch{}},p=(d,f,_,m)=>{const v=(Array.isArray(m.color)?m.color:[m.color]).map(C=>new ce({color:C}));t.disposed.push(...v);const S=[],M=m.rate??8,b=m.size??.3,w=m.spread??2.2,x=m.up??6.5,y=m.life??1.4,T=m.grav??9.5;let A=0;t.anims.push((C,I)=>{for(A+=I*M;A>=1&&S.length<36;){A-=1;const U=new Z(w2,v[Math.floor(Math.random()*v.length)]);U.scale.setScalar(b),U.position.set(d+Nt(-.4,.4),f,_+Nt(-.4,.4)),t.group.add(U),S.push({mesh:U,vx:Nt(-w,w),vy:x*Nt(.75,1.2),vz:Nt(-w,w),life:y,maxLife:y,grav:T})}for(let U=S.length-1;U>=0;U--){const P=S[U];if(P.life-=I,P.life<=0){t.group.remove(P.mesh),S.splice(U,1);continue}P.vy-=P.grav*I,P.mesh.position.x+=P.vx*I,P.mesh.position.y+=P.vy*I,P.mesh.position.z+=P.vz*I,P.mesh.scale.setScalar(b*Bt(P.life/P.maxLife,.1,1))}})};return{def:t.def,group:t.group,samples:t.samples,length:t.length,bounds:t.bounds,sampleAt:t.sampleAt.bind(t),atU:n,terrainY:t.terrainY.bind(t),minClearance:t.minClearance.bind(t),put:e,placeOnTerrain:r,placeGrounded:o,addPlinth:s,placeAlong:a,add:d=>(t.group.add(d),d),trackDisposable:(...d)=>{t.disposed.push(...d)},addAnim:d=>{t.anims.push(d)},addArch:l,addTunnel:c,addGuardrail:h,addSpectator:u,addEmitter:p}}sampleAt(t,e,n,s){const o=this.length,r=(t%o+o)%o,a=r/o*le,l=Math.floor(a)%le,c=(l+1)%le,h=a-Math.floor(a),u=this.samples[l],p=this.samples[c],d=(e??new z).lerpVectors(u.p,p.p,h),f=(n??new z).lerpVectors(u.tan,p.tan,h).normalize(),_=(s??new z).lerpVectors(u.right,p.right,h).normalize(),m=new z().lerpVectors(u.up,p.up,h).normalize(),g=u.bank+(p.bank-u.bank)*h,v=Math.atan2(f.x,f.z);return{p:d,tan:f,right:_,up:m,yaw:v,bank:g,s:r,idx:l}}project(t,e,n=-1){let s=0,o=1/0;const r=m=>{const g=this.samples[m].p,v=t-g.x,S=e-g.z,M=v*v+S*S;M<o&&(o=M,s=m)};if(n>=0)for(let m=-28;m<=28;m++)r(((n+m)%le+le)%le);if(n<0||o>784)for(let m=0;m<le;m++)r(m);const a=this.samples[s],l=t-a.p.x,c=e-a.p.z,h=l*a.tan.x+c*a.tan.z,u=((a.s+h)%this.length+this.length)%this.length,p=this.sampleAt(u,new z,new z,new z),d=(t-p.p.x)*p.right.x+(e-p.p.z)*p.right.z,f=p.p.y+p.right.y*Bt(d,-this.def.halfWidth-1.5,this.def.halfWidth+1.5),_=p.tan.y;return{s:u,lat:d,y:f,slope:_,yaw:p.yaw,bank:p.bank,idx:p.idx,tan:p.tan,right:p.right,center:p.p}}minClearance(t,e){return this.nearestSample(t,e,2).dist}update(t,e){this.boostTex.offset.y=-(t*1.85)%1;for(const n of this.items)n.cooldown>0?(n.cooldown=Math.max(0,n.cooldown-e),n.mesh.visible=n.cooldown===0):(n.mesh.visible=!0,n.mesh.rotation.y=t*2.1+n.phase,n.mesh.position.y=n.pos.y+Math.sin(t*3.2+n.phase)*.22);if(this.specAcc+=e,this.specAcc>=.033){const n=this.specAcc;this.specAcc=0;for(const s of this.spectators)s.update(n)}for(const n of this.anims)n(t,e)}dispose(){for(const t of this.disposed)t.dispose();this.disposed.length=0}}const zo={banana:"🍌",shell:"💧",boost:"⚡",star:"⭐",cream:"🍰",hola:"📣"},Lc=["banana","shell","boost","star","cream","hola"];function E2(i){const t={1:[["banana",40],["boost",24],["shell",22],["cream",10],["hola",4]],2:[["shell",28],["boost",28],["banana",18],["cream",14],["hola",10],["star",2]],3:[["boost",26],["shell",22],["hola",20],["cream",16],["star",14],["banana",2]],4:[["star",30],["hola",26],["boost",24],["cream",12],["shell",8]]},e=t[Bt(i,1,4)]??t[2],n=e.reduce((o,[,r])=>o+r,0);let s=Math.random()*n;for(const[o,r]of e)if((s-=r)<=0)return o;return"boost"}const Qh={gentle:2,classic:3},Aa=3,T2=[10,6,4,2],te=1/60,A2=new $t(.11,.11,.11),R2=new Xe(.16,6,5),jh=new dn(.24,.62);jh.rotateX(-Math.PI/2);const tu=new gi(.76,1,28);tu.rotateX(-Math.PI/2);class C2{scene=new ad;root=new ue;track;racers=[];hazards=[];sparks=[];rings=[];skids=[];podiumGrp=null;phase="lobby";time=0;raceTime=0;countdown=3;lastBeep=4;pace="gentle";get gentle(){return this.pace==="gentle"}get laps(){return Qh[this.pace]}smartSteer=!0;sound=null;cupMode=!1;stageIdx=0;cupStage=0;cupScores=[0,0,0,0];onFinishRace=()=>{};onFinalLap=()=>{};onCallout=()=>{};onBoostPunch=()=>{};onOvertake=()=>{};constructor(t=0){this.stageIdx=t,this.scene.add(this.root),this.track=new Pc(gn[t]),this.root.add(this.track.group)}get stage(){return this.track.def}loadStage(t,e,n=!0){this.clearDynamic(),this.root.remove(this.track.group),this.track.dispose(),this.stageIdx=(t%gn.length+gn.length)%gn.length,this.track=new Pc(gn[this.stageIdx]),this.root.add(this.track.group),this.racers=[],this.raceTime=0,this.countdown=3,this.lastBeep=4,this.phase=n?"countdown":"lobby";const s=[[-4.6,-2.2],[-6,2.2],[-9.6,-2.2],[-11,2.2]];e.forEach((o,r)=>{const a=ke[o.driverIdx],l=Ti[o.kartIdx],c=V1(a,l);c.headGlow.visible=(this.stage.sky.night??0)>=.6,this.root.add(c.root),this.root.add(c.shadowBlob);const[h,u]=s[r],p=this.track.length+h,d=this.track.sampleAt(p),f=d.p.x+d.right.x*u,_=d.p.z+d.right.z*u,m=d.p.y,g={index:r,driver:a,kart:l,mesh:c,humanSlot:o.humanSlot,autoGas:o.autoGas,x:f,y:m,z:_,prevX:f,prevY:m,prevZ:_,visX:f,visY:m,visZ:_,groundY:m,vy:0,yaw:d.yaw,prevYaw:d.yaw,visYaw:d.yaw,curPitch:0,prevPitch:0,curBank:0,prevBank:0,speed:0,steer:0,wheelRoll:0,prevWheelRoll:0,grounded:!0,airTime:0,squashY:1,squashV:0,accelTilt:0,revAmount:0,driftDir:0,driftCharge:0,prevDriftTier:0,trackS:p,trackLat:u,trackIdx:d.idx,lap:1,checkpoint:0,progress:h,place:r+1,prevPlace:r+1,finished:!1,finishTime:0,wrongWay:!1,wrongTimer:0,stuckTimer:0,rescueFx:0,sharpTurnDir:0,giftStars:0,item:null,roulette:0,rouletteIcon:"",boostTime:0,boostPower:0,starTime:0,spinTime:0,creamTime:0,bannerText:"",bannerTime:0,honkCd:0,voiceCd:0,rampCd:0,padCd:0,aiLane:(r-1.5)*1.4,aiLaneTimer:Nt(1.5,4),aiItemDelay:Nt(1.2,2.8),aiSkill:.86+r*.022};c.root.position.set(f,m,_),c.root.rotation.y=d.yaw,c.shadowBlob.position.set(f,m+.07,_),c.shadowBlob.rotation.y=d.yaw,this.racers.push(g)});for(const o of ke)Qt.rec.prime(o.id)}setupPodium(){this.phase="podium",this.clearHazards(),this.podiumGrp&&(this.root.remove(this.podiumGrp),this.podiumGrp=null);const t=[...this.racers].sort((f,_)=>this.cupScores[ke.indexOf(_.driver)]-this.cupScores[ke.indexOf(f.driver)]),e=this.track.sampleAt(12),n=new ue;n.position.set(e.p.x,e.p.y,e.p.z),n.rotation.y=e.yaw+Math.PI;const s=Ut({color:16172101}),o=Ut({color:12767452}),r=Ut({color:14255954}),a=Ut({color:2896970}),l=[[0,1.35,3,s],[-3.1,.85,2.7,o],[3.1,.55,2.7,r]];for(const[f,_,m,g]of l){const v=new Z(new $t(m,_,3.2),g);v.position.set(f,_*.5,0),v.castShadow=v.receiveShadow=!0,n.add(v);const S=new Z(new $t(m+.16,.14,3.36),a);S.position.set(f,_-.04,0),n.add(S)}const c=new ue,h=new Z(new Ee(.56,.68,.25,12),a),u=new Z(new Ee(.15,.24,.62,10),s);u.position.y=.43;const p=new Z(new Ee(.58,.3,.74,14),s);p.position.y=1.05,c.add(h,u,p),c.position.set(0,.125,2.35),n.add(c);for(const f of[-5.2,5.2]){const _=new Z(new Ee(.24,.3,3.2,10),a);_.position.set(f,1.6,-1.6),n.add(_);const m=Ve("star_big");m.scale.setScalar(1),m.position.set(f,3.7,-1.6),n.add(m)}this.podiumGrp=n,this.root.add(n);const d=[[0,1.38,-.25],[-3.1,.88,-.25],[3.1,.58,-.25],[5.9,0,-.6]];t.forEach((f,_)=>{const[m,g,v]=d[_]??[0,0,0],S=new z(m,g,v).applyAxisAngle(new z(0,1,0),e.yaw+Math.PI);f.x=f.prevX=f.visX=e.p.x+S.x,f.z=f.prevZ=f.visZ=e.p.z+S.z,f.y=f.prevY=f.visY=f.groundY=e.p.y+S.y,f.yaw=f.prevYaw=f.visYaw=e.yaw+Math.PI,f.speed=0,f.mesh.root.position.set(f.x,f.y,f.z),f.mesh.root.rotation.set(0,f.yaw,0),f.mesh.tilt.rotation.set(0,0,0),f.mesh.tilt.scale.set(1,1,1),f.mesh.tilt.position.set(0,0,0),f.mesh.shadowBlob.position.set(f.x,f.y+.06,f.z),f.mesh.shadowBlob.scale.setScalar(.95),f.mesh.rig.anim=_===0?"cheer":_<3?"wave":"clap",f.mesh.rig.mood="happy",f.mesh.rig.speed=0,f.mesh.rig.steer=0,f.mesh.rig.look.yaw=0,f.mesh.rig.air=!1,f.mesh.rig.vy=0,f.mesh.rig.snap()}),Qt.raceMusic("tema",.5),this.sound?.finishFanfare(1),this.burstConfetti(e.p.x,e.p.y+4.4,e.p.z,55)}clearHazards(){for(const t of this.hazards)this.root.remove(t.mesh);this.hazards=[]}clearDynamic(){this.clearHazards(),this.podiumGrp&&(this.root.remove(this.podiumGrp),this.podiumGrp=null);for(const t of this.racers)this.root.remove(t.mesh.root),this.root.remove(t.mesh.shadowBlob);this.racers=[];for(const t of this.sparks)this.root.remove(t.mesh);this.sparks=[];for(const t of this.rings)this.root.remove(t.mesh);this.rings=[];for(const t of this.skids)this.root.remove(t.mesh);this.skids=[]}speak(t,e){if(t.voiceCd>0)return;t.voiceCd=1.6;const s=t.driver.id==="gaia"||t.driver.id==="elian"?e==="hoho"?"risa":e==="ay"?"uy":e:e==="yuju"?"wow":e==="mega"?"ola":e==="bien"?"hoho":e,o=t.humanSlot>=0?.95:.45;Qt.rec.say(t.driver.id,"",s,o,0)||t.humanSlot>=0&&Qt.mumble(t.driver.voicePitch[0],t.driver.voicePitch[1],e==="ay"?"ay":"ola")}surfaceParticleColor(){switch(this.stage.id){case"beach":return 16244904;case"forest":return 16054783;case"stadium":return 10281727;case"toys":return 16769126;case"plaza":return 15259838;default:return 13802606}}fixed(t){if(this.time+=te,this.phase==="lobby"||this.phase==="podium"){if(this.phase==="podium"&&Math.random()<.1&&this.racers[0]){const e=this.racers[0];this.burstConfetti(e.x+Nt(-5,5),e.y+4.5,e.z+Nt(-3,3),5)}this.updateFx(te);return}for(const e of this.racers)e.prevX=e.x,e.prevY=e.y,e.prevZ=e.z,e.prevYaw=e.yaw,e.prevPitch=e.curPitch,e.prevBank=e.curBank,e.prevWheelRoll=e.wheelRoll;if(this.phase==="countdown"){this.countdown-=te;const e=Math.ceil(this.countdown);if(e<this.lastBeep&&e>=0&&(this.lastBeep=e,Qt.beep(e===0),e===0)){this.phase="race",Qt.raceMusic(this.stage.song,.44);for(const n of this.racers)if(n.humanSlot===0||n.humanSlot===1){const s=t[n.humanSlot];(s.jump||s.ola)&&(this.giveBoost(n,1,9.5,!0),this.onCallout(n.humanSlot,"rocketStart"))}}for(const n of this.racers){const s=n.humanSlot===0||n.humanSlot===1?t[n.humanSlot]:null,o=s&&(s.jump||s.ola)?1:0;n.revAmount=Ne(n.revAmount,o,10,te),n.mesh.rig.anim=o?"cheer":"drive",n.mesh.rig.speed=Math.abs(n.speed),n.mesh.rig.steer=Bt(n.steer,-1,1),n.mesh.rig.update(te),n.mesh.tilt.rotation.x=Ne(n.mesh.tilt.rotation.x,-n.revAmount*.04,12,te),Math.random()<(o?.38:.08)&&this.spawnPuff(n.x-Math.sin(n.yaw)*1.15+Nt(-.22,.22),n.y+.3,n.z-Math.cos(n.yaw)*1.15+Nt(-.22,.22),-Math.sin(n.yaw)*(o?3.2:1.4),Nt(.5,1.4),-Math.cos(n.yaw)*(o?3.2:1.4),o?16762967:15922424,.35,.9)}this.updateFx(te);return}if(this.raceTime+=te,this.phase==="finish"&&Math.random()<.14){const e=this.racers.find(n=>n.humanSlot>=0&&n.place<=3)??this.racers[0];e&&this.burstConfetti(e.x+Nt(-4,4),e.y+3.6,e.z+Nt(-3,3),4)}for(const e of this.racers)this.stepRacer(e,e.humanSlot===0||e.humanSlot===1?t[e.humanSlot]:null);this.collideRacers(),this.stepHazards(),this.updateStandings(),this.updateFx(te)}stepRacer(t,e){if(t.revAmount=0,t.boostTime=Math.max(0,t.boostTime-te),t.starTime=Math.max(0,t.starTime-te),t.spinTime=Math.max(0,t.spinTime-te),t.creamTime=Math.max(0,t.creamTime-te),t.bannerTime=Math.max(0,t.bannerTime-te),t.honkCd=Math.max(0,t.honkCd-te),t.voiceCd=Math.max(0,t.voiceCd-te),t.rampCd=Math.max(0,t.rampCd-te),t.padCd=Math.max(0,t.padCd-te),t.rescueFx=Math.max(0,t.rescueFx-te),t.squashV+=(1-t.squashY)*145*te,t.squashV*=Math.exp(-11*te),t.squashY=Bt(t.squashY+t.squashV*te,.72,1.24),t.roulette>0){t.roulette=Math.max(0,t.roulette-te);const $=Math.floor(this.time*(this.gentle?6:16)+t.index);t.rouletteIcon=zo[Lc[$%Lc.length]],t.humanSlot>=0&&this.sound?.rouletteTick($),t.roulette===0&&(t.item=E2(t.place),t.rouletteIcon=zo[t.item],t.humanSlot>=0&&this.sound?.rouletteWin())}let n=0,s=0,o=!1,r=!1,a=!1,l=!1;const c=this.track.project(t.x,t.z,t.trackIdx);t.trackIdx=c.idx,t.trackLat=c.lat;const h=this.track.sampleAt(c.s+6),u=this.track.sampleAt(c.s+32),p=ai(h.yaw,u.yaw);if(t.sharpTurnDir=Math.abs(p)>.72&&t.speed>10?p>0?-1:1:0,e&&!t.finished)n=-Bt(e.x,-1,1),t.autoGas?(o=e.grab,s=o?0:1,r=e.jump,a=e.hit.jump,l=e.hit.ola||e.hit.throw):(s=e.jump?1:0,o=e.grab,r=e.throw,a=e.hit.throw,l=e.hit.ola);else{const $=this.computeAI(t,c);n=$.steer,s=$.gas,l=$.useItem}l&&t.spinTime<=0&&!t.finished&&(t.item&&t.roulette<=0?(this.activateItem(t,t.item),t.item=null,this.gentle&&e&&t.giftStars<Aa&&(t.giftStars++,t.giftStars===Aa&&(this.burstConfetti(t.x,t.y+2.2,t.z,16),Qt.chime()))):t.humanSlot>=0&&t.honkCd<=0&&(t.honkCd=.65,Qt.honk(1.35+t.index*.08,.7),this.speak(t,"ola")));const d=this.gentle&&this.smartSteer&&!!e&&!t.finished,f=21.8+t.kart.stats.speed*1.15,_=1.75+t.kart.stats.turn*.16,m=1+t.kart.stats.boost*.07;let g=1;if(t.humanSlot<0){const $=this.racers.filter(et=>et.humanSlot>=0).reduce((et,ht)=>Math.max(et,ht.progress),-1e9);if($>-1e8){const et=t.progress-$;et>16?g=Bt(1-(et-16)*.008,.78,1):et<-22&&(g=Bt(1+(-22-et)*.0038,1,1.05))}g*=t.aiSkill}const v=c.s/this.track.length,S=c.lat<-this.stage.halfWidth&&this.track.shortcutExtraAt(v,-1)>.2||c.lat>this.stage.halfWidth&&this.track.shortcutExtraAt(v,1)>.2,M=!S&&Math.abs(c.lat)>this.stage.halfWidth+.3,b=M&&t.starTime<=0?this.stage.offroadDrag:1,w=t.starTime>0?7.8:0,x=t.boostTime>0?t.boostPower*m:0,y=f*g*b,T=Bt((Math.abs(p)-.35)/.9,0,1),A=w+x,C=this.gentle?(y*.65+Math.min(4,A*.32))*(1-.24*T):y+A,I=t.speed;if(t.spinTime>0&&!this.gentle)t.speed=Ne(t.speed,4.5,4.5,te),t.driftDir=0,t.driftCharge=0,t.prevDriftTier=0;else{if(a&&t.grounded&&t.speed>7&&(t.vy=4.9,t.grounded=!1,t.squashV=2.6,Qt.jump(),Math.abs(n)>.22&&(t.driftDir=n>0?1:-1,t.driftCharge=0,t.prevDriftTier=0)),t.driftDir!==0)if(!r||t.speed<6.5){if(t.driftCharge>.55){const G=t.driftCharge>1.15?2:1;this.giveBoost(t,G===2?1.25:.78,G===2?11.2:8.2,G===2),(t.humanSlot===0||t.humanSlot===1)&&(this.speak(t,"yuju"),G===2&&this.onCallout(t.humanSlot,"turbo"))}t.driftDir=0,t.driftCharge=0,t.prevDriftTier=0}else{t.driftCharge+=te*(.9+Math.abs(n)*.55);const G=t.driftCharge>1.15?2:t.driftCharge>.55?1:0;if(G>t.prevDriftTier&&(t.prevDriftTier=G,t.humanSlot>=0&&this.sound?.driftTier(G)),t.grounded){const tt=G===2?16749099:G===1?3918299:16777215,K=t.x-Math.sin(t.yaw)*.85,it=t.z-Math.cos(t.yaw)*.85,ot=Math.cos(t.yaw)*.48,At=-Math.sin(t.yaw)*.48;if(Math.random()<.78&&this.spawnSpark(K+(Math.random()<.5?ot:-ot),t.y+.14,it+(Math.random()<.5?At:-At),Nt(-2,2),Nt(1.4,3.2),Nt(-2,2),tt,.28,12,1),Math.random()<.35&&(this.spawnPuff(K+ot,t.y+.12,it+At,Nt(-.4,.4),Nt(.3,.7),Nt(-.4,.4),3882826,.32,.65),this.spawnPuff(K-ot,t.y+.12,it-At,Nt(-.4,.4),Nt(.3,.7),Nt(-.4,.4),3882826,.32,.65)),Math.random()<.65){const yt=G===2?16749099:G===1?3918299:2238003;this.spawnSkid(K+ot,t.groundY+.085,it+At,t.yaw,yt),this.spawnSkid(K-ot,t.groundY+.085,it-At,t.yaw,yt)}}}if(e&&this.smartSteer&&!t.finished){const G=this.stage.halfWidth*.76,tt=c.s+(this.gentle?11:14),K=this.track.sampleAt(tt);let it;if(this.gentle){const be=this.racers.some(Mt=>Mt!==t&&Mt.humanSlot>=0)?t.humanSlot===0?-1.3:1.3:0,Ct=n>0?-1:1,ft=this.track.shortcutExtraAt(tt%this.track.length/this.track.length,Ct);it=be*(1-Math.abs(n))-n*(G+ft)}else it=S?c.lat:Bt(c.lat*.35,-this.stage.halfWidth*.55,this.stage.halfWidth*.55);const ot=K.p.x+K.right.x*it,At=K.p.z+K.right.z*it,yt=Math.atan2(ot-t.x,At-t.z),Wt=Bt(ai(t.yaw,yt)*1.65,-1,1),ee=Math.abs(ai(t.yaw,K.yaw)),oe=Math.abs(c.lat)>G,B=Math.abs(n)<.08,Se=Math.sign(n)===Math.sign(Wt);if(this.gentle)n=Wt;else if(oe&&!Se){const ie=Bt((Math.abs(c.lat)-G)/(this.stage.halfWidth*.32),0,.55);n=n*(1-ie)+Wt*ie}else if(B&&ee>.45){const ie=Bt((ee-.45)/.85,0,.55);n=n*(1-ie)+Wt*ie}}const $=this.stage.grip,et=t.driftDir!==0&&!d?t.driftDir*.82+n*.48:n,ht=Math.abs(et)<.05?16:9.5*$+2.5;if(t.steer=Ne(t.steer,et,ht,te),o)t.speed>.5||this.gentle&&t.autoGas?t.speed=Ne(t.speed,0,5.5,te):t.speed=Ne(t.speed,-6.5,4,te);else if(s>0){const G=t.boostTime>0||t.starTime>0,tt=this.gentle?G?2.4:1.45:G?7.2:2.65;t.speed=Ne(t.speed,C*s,tt,te)}else t.speed=Ne(t.speed,0,1.6,te);const lt=Bt(Math.abs(t.speed)/7.2,this.gentle?0:.3,1),gt=t.speed<-.2?-1:1,dt=this.gentle?_*.72:_;t.yaw+=t.steer*dt*lt*gt*te}const U=Bt((t.speed-I)/te,-18,22);t.accelTilt=Ne(t.accelTilt,-U*.0042,8,te);const P=d?0:t.driftDir*.22,D=t.yaw-P;t.x+=Math.sin(D)*t.speed*te,t.z+=Math.cos(D)*t.speed*te;const k=this.track.project(t.x,t.z,t.trackIdx),N=k.s/this.track.length,X=Math.min(.45,this.stage.wallMargin),F=this.stage.halfWidth+X+this.track.shortcutExtraAt(N,-1),V=this.stage.halfWidth+X+this.track.shortcutExtraAt(N,1);if(k.lat<-F||k.lat>V){const $=k.lat<-F?-F:V;t.x=k.center.x+k.right.x*$,t.z=k.center.z+k.right.z*$;let et=ai(k.yaw,t.yaw);$<0?et>-.04?et=-.04:et=Math.max(et,-.82):et<.04?et=.04:et=Math.min(et,.82),t.yaw=k.yaw+et,t.speed>5&&(t.speed=Math.max(t.speed*.88,Math.min(t.speed,14))),t.trackLat=$,t.squashV=-1.6,t.humanSlot>=0&&t.speed>4&&(this.sound?.wallBoing(),this.spawnSpark(t.x+k.right.x*Math.sign($)*.65,t.y+.35,t.z+k.right.z*Math.sign($)*.65,-k.right.x*Math.sign($)*Nt(2,4),Nt(1.5,3.2),-k.right.z*Math.sign($)*Nt(2,4),16769126,.25,11,.9))}else t.trackLat=k.lat;const W=k.y;if(t.groundY=W,t.vy-=26*te,t.y+=t.vy*te,t.y<=W){if(!t.grounded)if(t.vy<-6.2){t.squashV=-3.4,this.giveBoost(t,.5,6.2,!1),t.airTime>.65&&(t.humanSlot===0||t.humanSlot===1)&&(this.onCallout(t.humanSlot,"bigAir"),this.onBoostPunch(t.humanSlot,.65));for(let $=0;$<6;$++)this.spawnPuff(t.x+Nt(-.6,.6),W+.16,t.z+Nt(-.6,.6),Nt(-2.4,2.4),Nt(.9,2.2),Nt(-2.4,2.4),16775920,.4,1)}else t.vy<-2.5&&(t.squashV=-1.6);t.y=W,t.vy=0,t.grounded=!0,t.airTime=0}else t.grounded=!1,t.airTime+=te;this.checkTrackFeatures(t,k.s,t.trackLat);const J=k.s/this.track.length;t.checkpoint===0&&J>.2&&J<.45?t.checkpoint=1:t.checkpoint===1&&J>.45&&J<.72?t.checkpoint=2:t.checkpoint===2&&J>.72?t.checkpoint=3:t.checkpoint===3&&J<.18&&(t.checkpoint=0,t.finished||(t.lap>=this.laps?(t.finished=!0,t.finishTime=this.raceTime,t.mesh.rig.anim="cheer",t.humanSlot>=0&&(this.sound?.finishFanfare(t.place),this.speak(t,"bien"),this.burstConfetti(t.x,t.y+2.2,t.z,34)),this.checkRaceEnd()):(t.lap++,(t.humanSlot===0||t.humanSlot===1)&&(this.sound?.lapFanfare(t.lap===this.laps),t.lap===this.laps&&(this.onFinalLap(t.humanSlot),this.speak(t,"yuju")))))),Math.abs(ai(t.yaw,k.yaw))>2.05&&t.speed>2&&!t.finished?(t.wrongTimer+=te,t.wrongWay=t.wrongTimer>.65):(t.wrongTimer=0,t.wrongWay=!1),t.humanSlot>=0&&!t.finished&&!o&&t.spinTime<=0?(Math.abs(t.speed)<2.2&&(!this.gentle||s>0)?t.stuckTimer+=te:t.stuckTimer=0,(t.stuckTimer>1.8||t.wrongTimer>2.6)&&this.rescueRacer(t,k)):t.stuckTimer=0,t.trackS=k.s,t.trackIdx=k.idx;const q=t.checkpoint===0&&J>.85?J-1:J;t.progress=(t.lap-1+q)*this.track.length;const ut=t.x-Math.sin(t.yaw)*1.05,st=t.z-Math.cos(t.yaw)*1.05;if(t.grounded&&t.speed>18&&Math.random()<(M?.45:.16)){const $=this.surfaceParticleColor();this.spawnPuff(ut+Nt(-.45,.45),t.y+.14,st+Nt(-.45,.45),Nt(-1.2,1.2),Nt(.6,1.5),Nt(-1.2,1.2),$,.36,.85)}if((t.boostTime>0||t.starTime>0)&&Math.random()<.7){const $=t.starTime>0?[16734558,16763450,9095462,1671876,15490726][Math.floor(Math.random()*5)]:16758531;this.spawnSpark(ut+Nt(-.25,.25),t.y+.32,st+Nt(-.25,.25),-Math.sin(t.yaw)*Nt(2,5)+Nt(-.8,.8),Nt(.5,2),-Math.cos(t.yaw)*Nt(2,5)+Nt(-.8,.8),$,.32,8,1.25)}let _t=!1;if(!t.finished&&t.grounded&&t.speed>12)for(const $ of this.racers){if($===t||$.finished)continue;const et=this.aheadDist(k.s,$.trackS);if(et>2.8&&et<10.5&&Math.abs($.trackLat-t.trackLat)<1.9){_t=!0;const ht=this.gentle?1.2:4.5;t.speed=Math.min(t.speed+ht*te,C+ht),Math.random()<.35&&this.spawnPuff(t.x+Math.sin(t.yaw)*1.6+Nt(-.6,.6),t.y+.65+Nt(-.2,.3),t.z+Math.cos(t.yaw)*1.6+Nt(-.6,.6),-Math.sin(t.yaw)*6.5,.3,-Math.cos(t.yaw)*6.5,15268351,.24,.55);break}}_t&&t.humanSlot>=0&&Math.random()<.08&&this.spawnRing(t.x,t.y+.3,t.z,2.2,15268351),t.curPitch=Ne(t.curPitch,-Bt(k.slope*.65,-.4,.4),10,te),t.curBank=Ne(t.curBank,k.bank*.85,10,te),t.wheelRoll+=t.speed*te/Math.max(.14,t.mesh.wr),t.finished?(t.mesh.rig.anim="cheer",t.mesh.rig.mood="happy"):t.spinTime>0?(t.mesh.rig.anim="startle",t.mesh.rig.mood="shock"):!t.grounded||t.boostTime>0||t.starTime>0?(t.mesh.rig.anim="cheer",t.mesh.rig.mood="happy"):(t.mesh.rig.anim="drive",t.mesh.rig.mood="calm"),t.mesh.rig.look.yaw=Bt(t.steer*.45,-.5,.5),t.mesh.rig.speed=Math.abs(t.speed),t.mesh.rig.steer=Bt(t.steer,-1,1),t.mesh.rig.update(te)}rescueRacer(t,e){t.stuckTimer=0,t.wrongTimer=0,t.wrongWay=!1,t.rescueFx=1,t.x=t.prevX=e.center.x,t.z=t.prevZ=e.center.z,t.y=t.prevY=e.y+.9,t.vy=0,t.yaw=t.prevYaw=e.yaw,t.speed=11,t.trackLat=0,t.squashV=2.2,this.spawnRing(t.x,e.y+.25,t.z,3.8,3532488),(t.humanSlot===0||t.humanSlot===1)&&(this.sound?.rescue(),this.onCallout(t.humanSlot,"rescued"))}computeAI(t,e){t.aiLaneTimer-=te,t.aiLaneTimer<=0&&(t.aiLaneTimer=Nt(1.8,4.2),t.aiLane=Nt(-this.stage.halfWidth*.52,this.stage.halfWidth*.52));let n=t.aiLane;if(!t.item&&t.roulette<=0){const p=this.track.items.find(d=>d.cooldown<=0&&this.aheadDist(e.s,d.s)>2&&this.aheadDist(e.s,d.s)<22);p&&(n=p.lat)}for(const p of this.hazards)if(p.kind==="banana"){const d=this.aheadDist(e.s,p.s);d>1&&d<14&&Math.abs(p.lat-n)<1.8&&(n=p.lat>0?p.lat-2.6:p.lat+2.6)}const s=13+t.speed*.22,o=this.track.sampleAt(e.s+s),r=o.p.x+o.right.x*Bt(n,-this.stage.halfWidth*.72,this.stage.halfWidth*.72),a=o.p.z+o.right.z*Bt(n,-this.stage.halfWidth*.72,this.stage.halfWidth*.72),l=Math.atan2(r-t.x,a-t.z),c=ai(t.yaw,l),h=Bt(c*2.1,-1,1);let u=!1;return t.item&&t.roulette<=0&&(t.aiItemDelay-=te,t.aiItemDelay<=0&&(u=!0,t.aiItemDelay=Nt(1.5,3.4))),{steer:h,gas:1,useItem:u}}aheadDist(t,e){return((e-t)%this.track.length+this.track.length)%this.track.length}wrapDiff(t,e){const n=this.track.length;let s=((t-e)%n+n)%n;return s>n/2&&(s-=n),s}checkTrackFeatures(t,e,n){if(t.padCd<=0&&t.grounded){for(const s of this.track.boosts)if(Math.abs(this.wrapDiff(e,s.s))<s.len*.5&&Math.abs(n-s.lat)<s.w*.55){t.padCd=.75,this.giveBoost(t,1.15,10.2,!0),this.spawnRing(t.x,t.y+.25,t.z,3.4,3532488),t.humanSlot>=0&&this.sound?.boostPad();break}}if(t.rampCd<=0&&t.grounded&&t.speed>8){for(const s of this.track.ramps)if(Math.abs(this.wrapDiff(e,s.s))<s.len*.45&&Math.abs(n-s.lat)<s.w*.55){t.rampCd=1.1,t.vy=s.power,t.grounded=!1,t.squashV=3.2,this.spawnRing(t.x,t.y+.25,t.z,3.8,16765503),Qt.boing(),this.speak(t,"yuju");break}}if(!t.item&&t.roulette<=0&&!t.finished){const s=this.gentle&&t.humanSlot>=0?2.2:1.68;for(const o of this.track.items)if(!(o.cooldown>0)&&Math.hypot(t.x-o.pos.x,t.z-o.pos.z)<s){o.cooldown=4.5,t.roulette=1.15,t.humanSlot>=0&&Qt.grab(),this.burstPickupSparkles(o.pos.x,o.pos.y,o.pos.z,Math.sin(t.yaw),Math.cos(t.yaw));break}}}giveBoost(t,e,n,s=!1){t.boostTime=Math.max(t.boostTime,e),t.boostPower=Math.max(t.boostPower,n),t.squashV=Math.max(t.squashV,s?2.4:1.4),(t.humanSlot===0||t.humanSlot===1)&&(this.sound?.turboBoost(s),s&&this.onBoostPunch(t.humanSlot,.8))}hitRacer(t,e=!1){if(!(t.starTime>0||t.spinTime>0||t.finished)){if(this.gentle){t.spinTime=.8,t.speed*=e?.72:.82,this.speak(t,"ay");return}t.spinTime=e?1.25:.95,t.speed*=.45,t.vy=Math.max(t.vy,3.8),t.grounded=!1,t.squashV=-2.8,this.speak(t,"ay")}}activateItem(t,e){if(e==="boost")this.giveBoost(t,1.5,11.8,!0),this.speak(t,"yuju"),(t.humanSlot===0||t.humanSlot===1)&&this.onCallout(t.humanSlot,"turbo");else if(e==="star")t.starTime=5.6,t.squashV=2.8,this.spawnRing(t.x,t.y+.35,t.z,5,16770125),Qt.chime(),this.speak(t,"yuju"),(t.humanSlot===0||t.humanSlot===1)&&this.onBoostPunch(t.humanSlot,.9);else if(e==="banana"){const n=((t.trackS-2.6)%this.track.length+this.track.length)%this.track.length,s=this.track.sampleAt(n),o=s.p.x+s.right.x*t.trackLat,r=s.p.z+s.right.z*t.trackLat,a=Ve("bananaPeel");a.scale.setScalar(2.6),a.position.set(o,s.p.y+.12,r),this.root.add(a),this.hazards.push({kind:"banana",owner:t.index,s:n,lat:t.trackLat,x:o,y:s.p.y+.12,z:r,speed:0,life:26,mesh:a}),t.humanSlot>=0&&Qt.drop()}else if(e==="shell"){const n=(t.trackS+2.4)%this.track.length,s=this.track.sampleAt(n),o=s.p.x+s.right.x*t.trackLat,r=s.p.z+s.right.z*t.trackLat,a=Ve("balloonWater");a.scale.setScalar(2.5),a.position.set(o,s.p.y+.55,r),this.root.add(a),this.hazards.push({kind:"shell",owner:t.index,s:n,lat:t.trackLat,x:o,y:s.p.y+.55,z:r,speed:Math.max(36,t.speed+18),life:6.5,mesh:a}),t.humanSlot>=0&&Qt.whoosh()}else if(e==="cream"){Qt.smash(!0),this.speak(t,"hoho");for(const n of this.racers)n===t||n.finished||n.starTime>0||(n.place<t.place||t.place===1)&&(n.creamTime=this.gentle?.8:2.8,n.humanSlot<0&&(n.speed*=.72),this.spawnPuff(n.x,n.y+1.4,n.z,Nt(-1,1),2.5,Nt(-1,1),16775403,.5,1.3))}else if(e==="hola"){Qt.boom(),this.speak(t,"mega"),this.spawnRing(t.x,t.y+.4,t.z,13.5,15646533),this.giveBoost(t,1,9.2,!0),(t.humanSlot===0||t.humanSlot===1)&&this.onBoostPunch(t.humanSlot,1);for(const n of this.racers){if(n===t||n.finished)continue;Math.hypot(n.x-t.x,n.z-t.z)<13.5&&this.hitRacer(n,!0)}}}collideRacers(){for(let t=0;t<this.racers.length;t++)for(let e=t+1;e<this.racers.length;e++){const n=this.racers[t],s=this.racers[e],o=s.x-n.x,r=s.z-n.z,a=Math.hypot(o,r),l=1.55;if(a>.001&&a<l){const c=(l-a)*.5,h=o/a,u=r/a;n.x-=h*c,n.z-=u*c,s.x+=h*c,s.z+=u*c,n.starTime>0&&s.starTime<=0?this.hitRacer(s,!0):s.starTime>0&&n.starTime<=0?this.hitRacer(n,!0):(n.humanSlot>=0||s.humanSlot>=0)&&this.sound?.wallBoing()}}}stepHazards(){for(let t=this.hazards.length-1;t>=0;t--){const e=this.hazards[t];if(e.life-=te,e.life<=0){this.root.remove(e.mesh),this.hazards.splice(t,1);continue}if(e.kind==="shell"){e.s=(e.s+e.speed*te)%this.track.length;let s=e.lat,o=28;for(const a of this.racers){if(a.index===e.owner||a.finished)continue;const l=this.aheadDist(e.s,a.trackS);l>.5&&l<o&&(o=l,s=a.trackLat)}e.lat=Ne(e.lat,s,4.2,te);const r=this.track.sampleAt(e.s);e.x=r.p.x+r.right.x*e.lat,e.y=r.p.y+.55,e.z=r.p.z+r.right.z*e.lat,e.mesh.position.set(e.x,e.y,e.z),e.mesh.rotation.x+=te*10}else e.mesh.rotation.y+=te*1.4;let n=!1;for(const s of this.racers)if(!(e.kind==="shell"&&s.index===e.owner&&e.life>6.1)&&!(e.kind==="banana"&&s.index===e.owner&&e.life>25.2)&&Math.hypot(s.x-e.x,s.z-e.z)<1.35&&Math.abs(s.y-e.y)<1.6){e.kind==="banana"?Qt.slide():Qt.splash(.8),this.hitRacer(s,e.kind==="shell");for(let o=0;o<10;o++)this.spawnSpark(e.x,e.y+.3,e.z,Nt(-3.4,3.4),Nt(2,5.2),Nt(-3.4,3.4),e.kind==="banana"?16041541:5689313,.42,12,1);n=!0;break}n&&(this.root.remove(e.mesh),this.hazards.splice(t,1))}}updateStandings(){[...this.racers].sort((e,n)=>e.finished&&n.finished?e.finishTime-n.finishTime:e.finished?-1:n.finished?1:n.progress-e.progress).forEach((e,n)=>{e.prevPlace=e.place,e.place=n+1,this.raceTime>1.2&&e.place<e.prevPlace&&(e.humanSlot===0||e.humanSlot===1)&&this.onOvertake(e.humanSlot)})}checkRaceEnd(){const t=this.racers.filter(e=>e.humanSlot>=0);if(t.length&&t.every(e=>e.finished)&&this.phase==="race"){if(this.racers.filter(n=>!n.finished).sort((n,s)=>s.progress-n.progress).forEach((n,s)=>{n.finished=!0,n.finishTime=this.raceTime+1+s*.8}),this.updateStandings(),this.cupMode)for(const n of this.racers){const s=ke.indexOf(n.driver);this.cupScores[s]+=T2[n.place-1]??2}this.phase="finish",this.onFinishRace()}}spawnSpark(t,e,n,s,o,r,a,l,c=12,h=1){if(this.sparks.length>160)return;const u=new ce({color:a}),p=new Z(A2,u);p.position.set(t,e,n),p.scale.setScalar(h),this.root.add(p),this.sparks.push({mesh:p,vx:s,vy:o,vz:r,life:l,maxLife:l,grav:c,baseScale:h,isPuff:!1})}spawnPuff(t,e,n,s,o,r,a,l,c=1){if(this.sparks.length>160)return;const h=new ce({color:a,transparent:!0,opacity:.62}),u=new Z(R2,h);u.position.set(t,e,n),u.scale.setScalar(c*.6),this.root.add(u),this.sparks.push({mesh:u,vx:s,vy:o,vz:r,life:l,maxLife:l,grav:-.8,baseScale:c,isPuff:!0})}spawnRing(t,e,n,s,o){const r=new ce({color:o,transparent:!0,opacity:.85,side:Me}),a=new Z(tu,r);a.position.set(t,e,n),this.root.add(a),this.rings.push({mesh:a,age:0,maxAge:.6,maxRadius:s})}spawnSkid(t,e,n,s,o){if(this.skids.length>96){const l=this.skids.shift();this.root.remove(l.mesh),l.mesh.material.dispose()}const r=new ce({color:o,transparent:!0,opacity:.45,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1}),a=new Z(jh,r);a.position.set(t,e,n),a.rotation.y=s,this.root.add(a),this.skids.push({mesh:a,life:1.4,maxLife:1.4})}burstPickupSparkles(t,e,n,s,o){const r=[15490726,3532488,16769126,7252222,16777215];for(let a=0;a<8;a++){const l=a/8*Math.PI*2,c=Math.cos(l)*3.8+s*2.2,h=Math.sin(l)*3.8+o*2.2;this.spawnSpark(t+s*.8+Math.cos(l)*.35,e+.1,n+o*.8+Math.sin(l)*.35,c,Nt(2.2,4.2),h,r[a%r.length],.42,10,.85)}}burstConfetti(t,e,n,s){const o=[15490726,3519915,15646533,15765301,7252222,16777215];for(let r=0;r<s;r++)this.spawnSpark(t+Nt(-1,1),e+Nt(-.3,.6),n+Nt(-1,1),Nt(-4,4),Nt(3.5,8.5),Nt(-4,4),o[r%o.length],Nt(.9,1.6),9,1.35)}updateFx(t){for(let e=this.sparks.length-1;e>=0;e--){const n=this.sparks[e];if(n.life-=t,n.life<=0){this.root.remove(n.mesh),n.mesh.material.dispose(),this.sparks.splice(e,1);continue}n.vy-=n.grav*t,n.mesh.position.x+=n.vx*t,n.mesh.position.y+=n.vy*t,n.mesh.position.z+=n.vz*t;const s=Bt(n.life/n.maxLife,.05,1);n.isPuff?(n.mesh.scale.setScalar(n.baseScale*(1.4-s*.8)),n.mesh.material.opacity=s*.56):(n.mesh.rotation.x+=t*7,n.mesh.rotation.y+=t*5,n.mesh.scale.setScalar(n.baseScale*s))}for(let e=this.rings.length-1;e>=0;e--){const n=this.rings[e];n.age+=t;const s=n.age/n.maxAge;if(s>=1){this.root.remove(n.mesh),n.mesh.material.dispose(),this.rings.splice(e,1);continue}n.mesh.scale.setScalar(.5+s*n.maxRadius),n.mesh.material.opacity=(1-s)*.85}for(let e=this.skids.length-1;e>=0;e--){const n=this.skids[e];if(n.life-=t,n.life<=0){this.root.remove(n.mesh),n.mesh.material.dispose(),this.skids.splice(e,1);continue}n.mesh.material.opacity=n.life/n.maxLife*.45}}interpolate(t){const e=Bt(t,0,1);for(const n of this.racers){if(this.phase==="lobby"||this.phase==="podium"){n.visX=n.x,n.visY=n.y,n.visZ=n.z,n.visYaw=n.yaw;continue}n.visX=n.prevX+(n.x-n.prevX)*e,n.visY=n.prevY+(n.y-n.prevY)*e,n.visZ=n.prevZ+(n.z-n.prevZ)*e,n.visYaw=n.prevYaw+ai(n.prevYaw,n.yaw)*e;const s=n.prevPitch+(n.curPitch-n.prevPitch)*e,o=n.prevBank+(n.curBank-n.prevBank)*e,r=n.prevWheelRoll+(n.wheelRoll-n.prevWheelRoll)*e;n.mesh.root.position.set(n.visX,n.visY,n.visZ);const a=this.gentle?.32*n.spinTime*Math.sin(n.spinTime*Math.PI*2.5):n.spinTime*11,l=n.driftDir*.24;n.mesh.root.rotation.set(s,n.visYaw+l+a,o,"YXZ");const c=n.squashY,h=1/Math.sqrt(Math.max(.7,c));n.mesh.tilt.scale.set(h,c,h),n.mesh.tilt.rotation.z=-n.steer*.14,n.mesh.tilt.rotation.x=n.accelTilt,n.mesh.tilt.position.y=0,n.mesh.rig.root.rotation.z=-n.steer*.16;const u=Math.max(0,n.visY-n.groundY),p=Bt(1-u*.08,.45,1);n.mesh.shadowBlob.position.set(n.visX,n.groundY+.075,n.visZ),n.mesh.shadowBlob.rotation.set(s,n.visYaw,o,"YXZ"),n.mesh.shadowBlob.scale.setScalar(p),n.mesh.shadowBlob.material.opacity=Bt(.92-u*.1,.2,.92);for(const d of n.mesh.wheels)d.rotation.x=r;for(const d of n.mesh.frontWheels)d.rotation.y=Bt(n.steer*.45,-.45,.45);if(n.mesh.propeller&&(n.mesh.propeller.rotation.z=this.time*(14+Math.abs(n.speed)*1.4)),n.mesh.flame.visible=n.boostTime>0||n.starTime>0,n.mesh.flame.visible){const d=.85+Math.sin(this.time*42)*.22;n.mesh.flame.scale.set(d,d*1.35,d)}if(n.mesh.shield.visible=n.starTime>0,n.starTime>0){n.mesh.shield.rotation.y=this.time*4.2;for(let d=0;d<n.mesh.shield.children.length;d++){const f=n.mesh.shield.children[d];f.name==="aura"?f.material.color.setHSL(this.time*2.2%1,.95,.62):(f.rotation.y=this.time*5+d,f.rotation.x=this.time*3.5,f.position.y=.05+Math.sin(this.time*5.5+d*1.25)*.22)}}}}frame(t){if(this.track.update(this.time,t),this.phase==="lobby"||this.phase==="podium")for(const e of this.racers)e.mesh.rig.update(t),e.mesh.propeller&&(e.mesh.propeller.rotation.z+=t*10)}}function P2(i){switch(i){case"eurovan":return .72;case"jeep":return .8;case"traktor":return .62;case"train":return .68;case"moped":return 1.28;case"plane":return 1.12;case"sleigh":return 1.18;case"flamingo":return 1.32;default:return 1}}class L2{ctx=null;out=null;noiseBuf=null;voices=[];wallBoingCd=0;rouletteLast=-1;_active=!1;get attached(){return this.ctx!==null}get active(){return this._active}ensureAttached(){if(this.ctx)return!0;const t=Qt.bus;if(!t)return!1;this.ctx=t.ctx,this.out=t.out;const e=this.ctx.sampleRate,n=Math.floor(e*1.5),s=this.ctx.createBuffer(1,n,e),o=s.getChannelData(0);for(let r=0;r<n;r++)o[r]=Math.random()*2-1;return this.noiseBuf=s,this.voices=[-.35,.35].map(r=>this.createVoice(r)),!0}createVoice(t){const e=this.ctx,n=e.createStereoPanner();n.pan.value=t,n.connect(this.out);const s=e.createBiquadFilter();s.type="lowpass",s.frequency.value=260,s.Q.value=2.2;const o=e.createGain();o.gain.value=0,s.connect(o).connect(n);const r=e.createOscillator();r.type="triangle",r.frequency.value=56;const a=e.createGain();a.gain.value=.72,r.connect(a).connect(s);const l=e.createOscillator();l.type="sawtooth",l.frequency.value=112;const c=e.createGain();c.gain.value=.28,l.connect(c).connect(s);const h=e.createOscillator();h.type="sine",h.frequency.value=9;const u=e.createGain();u.gain.value=2.5,h.connect(u).connect(r.frequency);const p=e.createOscillator();p.type="sine",p.frequency.value=320;const d=e.createGain();d.gain.value=0,p.connect(d).connect(n);const f=e.createBufferSource();f.buffer=this.noiseBuf,f.loop=!0;const _=e.createBiquadFilter();_.type="bandpass",_.frequency.value=1600,_.Q.value=2.6;const m=e.createGain();m.gain.value=0,f.connect(_).connect(m).connect(n);const g=e.createBufferSource();g.buffer=this.noiseBuf,g.loop=!0;const v=e.createBiquadFilter();v.type="lowpass",v.frequency.value=140;const S=e.createGain();return S.gain.value=0,g.connect(v).connect(S).connect(n),r.start(),l.start(),h.start(),p.start(),f.start(),g.start(),{pan:n,engOsc1:r,engOsc2:l,engFilter:s,engGain:o,lfo:h,lfoGain:u,driftFilter:_,driftGain:m,rumbleFilter:v,rumbleGain:S,turboOsc:p,turboGain:d}}oneShotTone(t,e,n,s,o="triangle",r=0){if(!this.ensureAttached()||Qt.muted)return;const a=this.ctx,l=r||a.currentTime,c=a.createOscillator(),h=a.createGain();c.type=o,c.frequency.setValueAtTime(Math.max(25,t),l),c.frequency.exponentialRampToValueAtTime(Math.max(25,e),l+n),h.gain.setValueAtTime(1e-4,l),h.gain.linearRampToValueAtTime(s,l+.006),h.gain.exponentialRampToValueAtTime(8e-4,l+n),c.connect(h).connect(this.out),c.start(l),c.stop(l+n+.02)}driftTier(t){if(!this.ensureAttached()||Qt.muted)return;const e=this.ctx.currentTime;t===1?(this.oneShotTone(660,880,.14,.16,"triangle",e),this.oneShotTone(990,1180,.12,.1,"sine",e+.05)):(this.oneShotTone(880,1175,.16,.19,"triangle",e),this.oneShotTone(1320,1568,.18,.12,"sine",e+.05))}rouletteTick(t){if(!this.ensureAttached()||Qt.muted||t===this.rouletteLast)return;this.rouletteLast=t;const e=520+t%5*65;this.oneShotTone(e,e*1.12,.055,.1,"square")}rouletteWin(){if(this.rouletteLast=-1,!this.ensureAttached()||Qt.muted)return;const t=this.ctx.currentTime;this.oneShotTone(784,784,.12,.16,"triangle",t),this.oneShotTone(1047,1047,.14,.16,"triangle",t+.07),this.oneShotTone(1568,1568,.28,.18,"sine",t+.14)}boostPad(){if(!this.ensureAttached()||Qt.muted)return;const t=this.ctx.currentTime;this.oneShotTone(220,880,.32,.18,"sawtooth",t),this.oneShotTone(440,1320,.28,.12,"triangle",t+.02)}turboBoost(t=!1){if(!this.ensureAttached()||Qt.muted)return;const e=this.ctx.currentTime;this.oneShotTone(t?190:250,t?760:620,t?.36:.24,t?.2:.15,"triangle",e),this.oneShotTone(t?580:520,t?1180:920,.24,.1,"sine",e+.03)}wallBoing(){if(this.wallBoingCd>0||!this.ensureAttached()||Qt.muted)return;this.wallBoingCd=.26;const t=this.ctx.currentTime;this.oneShotTone(135,290,.12,.16,"sine",t),this.oneShotTone(290,110,.16,.1,"triangle",t+.06)}rescue(){if(!this.ensureAttached()||Qt.muted)return;const t=this.ctx.currentTime;[523,659,784,1047].forEach((e,n)=>{this.oneShotTone(e,e*1.01,.18,.14,"triangle",t+n*.065)})}lapFanfare(t){if(!this.ensureAttached()||Qt.muted)return;const e=this.ctx.currentTime;(t?[523,659,784,988,1047,1319]:[523,659,784,1047]).forEach((s,o)=>{this.oneShotTone(s,s,t?.22:.16,.15,"triangle",e+o*(t?.075:.08))})}finishFanfare(t){if(!this.ensureAttached()||Qt.muted)return;const e=this.ctx.currentTime;(t===1?[523,659,784,1047,1319,1568]:[440,554,659,880]).forEach((s,o)=>{this.oneShotTone(s,s,.34,.16,"triangle",e+o*.09)})}update(t,e,n){if(this.wallBoingCd=Math.max(0,this.wallBoingCd-t),!Qt.awake||!this.ensureAttached()){this._active=!1;return}const o=this.ctx.currentTime,r=!n&&!Qt.muted&&(e.phase==="countdown"||e.phase==="race"),a=e.racers.filter(c=>c.humanSlot>=0).sort((c,h)=>c.humanSlot-h.humanSlot),l=a.length===2;this._active=r&&a.length>0;for(let c=0;c<this.voices.length;c++){const h=this.voices[c],u=a[c];if(!r||!u){h.engGain.gain.setTargetAtTime(0,o,.08),h.driftGain.gain.setTargetAtTime(0,o,.06),h.rumbleGain.gain.setTargetAtTime(0,o,.06),h.turboGain.gain.setTargetAtTime(0,o,.08);continue}h.pan.pan.setTargetAtTime(l?c===0?-.38:.38:0,o,.1);const p=P2(u.kart.id),d=Bt(Math.abs(u.speed)/28,0,1.3),f=u.boostTime>0||u.starTime>0?1:0,_=e.phase==="countdown"?u.revAmount:0,m=u.grounded?0:18,g=u.spinTime>0?Math.sin(e.time*26)*28:0,v=(56+d*124+_*85+f*44+m+g)*p;h.engOsc1.frequency.setTargetAtTime(Math.max(36,v),o,.04),h.engOsc2.frequency.setTargetAtTime(Math.max(72,v*2.01),o,.04);const S=240+d*820+_*500+f*520;h.engFilter.frequency.setTargetAtTime(Bt(S,200,1900),o,.05),h.lfoGain.gain.setTargetAtTime(Math.max(.4,3.2-d*2),o,.08);const M=(l?.068:.095)*(.42+Bt(d,0,1)*.42+_*.25+f*.16);h.engGain.gain.setTargetAtTime(u.finished?M*.45:M,o,.06);const b=f?l?.025:.036:0;h.turboOsc.frequency.setTargetAtTime(360+d*260+(u.starTime>0?180:0),o,.05),h.turboGain.gain.setTargetAtTime(b,o,.06);const x=e.phase==="race"&&u.driftDir!==0&&u.grounded&&u.speed>7?(l?.048:.066)*(.65+Bt(u.driftCharge/1.2,0,.55)):0;h.driftFilter.frequency.setTargetAtTime(1400+u.driftCharge*620,o,.05),h.driftGain.gain.setTargetAtTime(x,o,.04);const y=Math.abs(u.trackLat)>e.stage.halfWidth-.55,T=e.phase==="race"&&u.grounded&&u.speed>6&&y;h.rumbleGain.gain.setTargetAtTime(T?l?.042:.06:0,o,.05)}}}const se=i=>document.querySelector(i),Ic=i=>`<div class="k-stars" title="${Vt("giftGoal")}">${Array.from({length:Aa},(t,e)=>`<i class="${e<i?"earned":""}">★</i>`).join("")}</div>`,Dc=["🥇","🥈","🥉","4️⃣"],I2=i=>Sn==="es"?`${i}º`:Sn==="pl"?`${i}.`:`${i}${["st","nd","rd","th"][Math.min(3,i-1)]}`,kc=()=>{const i=document;return!!(i.fullscreenEnabled||i.webkitFullscreenEnabled)},Ra=()=>{const i=document;return!!(i.fullscreenElement||i.webkitFullscreenElement)},Nc=()=>{const i=document,t=document.documentElement;try{Promise.resolve(Ra()?i.exitFullscreen?i.exitFullscreen():i.webkitExitFullscreen?.():t.requestFullscreen?t.requestFullscreen():t.webkitRequestFullscreen?.()).catch(()=>{})}catch{}};function Uc(){u1()}function D2(i){switch(i){case"gaia":return`<svg viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="40" cy="40" r="38" fill="#ffd6ea"/>
        <circle cx="22" cy="34" r="12" fill="#e6a64d"/><circle cx="58" cy="34" r="12" fill="#e6a64d"/>
        <circle cx="21" cy="24" r="5" fill="#ec5ea6"/><circle cx="59" cy="24" r="5" fill="#ec5ea6"/>
        <circle cx="40" cy="44" r="22" fill="#ffdfc4"/>
        <path d="M18 40 Q40 16 62 40 Q56 26 40 26 Q24 26 18 40Z" fill="#f0b65a"/>
        <circle class="eye" cx="32" cy="44" r="3.4" fill="#2d2b35"/><circle class="eye" cx="48" cy="44" r="3.4" fill="#2d2b35"/>
        <circle cx="33.1" cy="42.7" r="1.2" fill="#fff"/><circle cx="49.1" cy="42.7" r="1.2" fill="#fff"/>
        <circle cx="26" cy="51" r="4" fill="#ff9ac4" opacity=".6"/><circle cx="54" cy="51" r="4" fill="#ff9ac4" opacity=".6"/>
        <path d="M32 54 Q40 62 48 54" stroke="#b8446c" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      </svg>`;case"elian":return`<svg viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="40" cy="40" r="38" fill="#ccf4ef"/>
        <circle cx="40" cy="44" r="22" fill="#ffe1c4"/>
        <path d="M17 42 Q20 15 41 16 Q60 15 63 42 L58 31 L48 26 L38 32 L28 26 L20 33Z" fill="#e8c36c"/>
        <circle class="eye" cx="32" cy="45" r="3.4" fill="#2d2b35"/><circle class="eye" cx="48" cy="45" r="3.4" fill="#2d2b35"/>
        <circle cx="33.1" cy="43.7" r="1.2" fill="#fff"/><circle cx="49.1" cy="43.7" r="1.2" fill="#fff"/>
        <circle cx="26" cy="52" r="3.8" fill="#ff9e9e" opacity=".45"/><circle cx="54" cy="52" r="3.8" fill="#ff9e9e" opacity=".45"/>
        <path d="M31 54 Q40 63 49 54" stroke="#237a72" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      </svg>`;case"marta":return`<svg viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="40" cy="40" r="38" fill="#ffe6c7"/>
        <path d="M15 58 Q14 18 40 16 Q66 18 65 58 L58 58 L58 38 Q40 24 22 38 L22 58Z" fill="#7a4e32"/>
        <circle cx="40" cy="44" r="21" fill="#f7d2b4"/>
        <circle class="eye" cx="32" cy="44" r="3.3" fill="#2d2b35"/><circle class="eye" cx="48" cy="44" r="3.3" fill="#2d2b35"/>
        <circle cx="33" cy="42.8" r="1.1" fill="#fff"/><circle cx="49" cy="42.8" r="1.1" fill="#fff"/>
        <circle cx="26" cy="51" r="4" fill="#f08f35" opacity=".45"/><circle cx="54" cy="51" r="4" fill="#f08f35" opacity=".45"/>
        <path d="M32 54 Q40 61 48 54" stroke="#a64f2b" stroke-width="3.1" fill="none" stroke-linecap="round"/>
      </svg>`;case"hektor":return`<svg viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="40" cy="40" r="38" fill="#d9e5ff"/>
        <circle cx="40" cy="44" r="22" fill="#f4cda9"/>
        <path d="M18 39 Q22 18 40 17 Q58 18 62 39 Q54 27 40 27 Q26 27 18 39Z" fill="#4f3d33"/>
        <rect x="24" y="39" width="14" height="10" rx="4" fill="none" stroke="#2f3e66" stroke-width="2.5"/>
        <rect x="42" y="39" width="14" height="10" rx="4" fill="none" stroke="#2f3e66" stroke-width="2.5"/>
        <line x1="38" y1="43" x2="42" y2="43" stroke="#2f3e66" stroke-width="2.5"/>
        <circle class="eye" cx="31" cy="44" r="2.8" fill="#2d2b35"/><circle class="eye" cx="49" cy="44" r="2.8" fill="#2d2b35"/>
        <path d="M33 55 Q40 61 47 55" stroke="#42589c" stroke-width="3" fill="none" stroke-linecap="round"/>
      </svg>`}}class k2{constructor(t){this.world=t,document.body.classList.add("kart-mode"),se("#ui").innerHTML=`
      <div class="k-root" data-phase="lobby" data-step="driver">
        <section id="k-lobby">
          <div class="k-top">
            <button id="k-home" class="k-pill"></button>
            <div class="k-steps" id="k-steps">
              <button data-st="driver">1</button>
              <button data-st="kart">2</button>
              <button data-st="stage">3</button>
            </div>
            <div class="k-top-r">
              <button id="k-p2-btn" class="k-pill"></button>
              <button id="k-gear" class="k-pill k-icon-btn" aria-label="Settings">⚙️</button>
            </div>
          </div>

          <div id="k-settings" class="k-popover" hidden></div>

          <div class="k-step-title" id="k-step-title"></div>

          <div id="k-dock"></div>
        </section>

        <section id="k-hud">
          <div class="k-split-line"></div>
          <div id="kh0" class="k-pane"></div>
          <div id="kh1" class="k-pane"></div>
          <div id="k-count-wrap">
            <div class="k-lights" id="k-lights"><i></i><i></i><i></i></div>
            <div id="k-count"></div>
          </div>
          <canvas id="k-mini" width="160" height="160"></canvas>
          <div id="k-touch">
            <button type="button" class="k-touch-pause" id="kt-pause" aria-label="Pause">⏸</button>
            <div class="k-touch-l" id="kt-steer">
              <button type="button" class="k-touch-btn" id="kt-left">◀</button>
              <button type="button" class="k-touch-btn" id="kt-right">▶</button>
            </div>
            <div class="k-touch-r">
              <button type="button" class="k-touch-btn" id="kt-pedal"></button>
              <button type="button" class="k-touch-btn k-touch-hop" id="kt-hop">🦘</button>
              <button type="button" class="k-touch-btn k-touch-item" id="kt-item">⚡</button>
            </div>
          </div>
        </section>

        <section id="k-end">
          <div class="k-panel">
            <h2 id="k-end-title"></h2>
            <p id="k-end-sub"></p>
            <ol id="k-end-list"></ol>
            <div id="k-end-btns" class="k-btns"></div>
          </div>
        </section>

        <section id="k-pause">
          <div class="k-panel">
            <h2 id="k-pause-title"></h2>
            <div id="k-pause-list" class="k-menu"></div>
          </div>
        </section>
      </div>
    `,this.miniCanvas=se("#k-mini"),this.miniCtx=this.miniCanvas.getContext("2d"),se("#k-home").onclick=()=>Uc(),se("#k-p2-btn").onclick=()=>{this.showTwoPlayers=!this.showTwoPlayers,this.showTwoPlayers||(Ae.slots[1]=null),Qt.grab(),this.onStepChange(),this.renderLobby(!0)},se("#k-gear").onclick=()=>{this.settingsOpen=!this.settingsOpen,this.renderSettings()},document.querySelectorAll("#k-steps button").forEach(e=>{e.onclick=()=>this.setStep(e.dataset.st)}),this.bindTouchControls(),this.renderLobby(!0)}paused=!1;settingsOpen=!1;cupMode=!1;stageIdx=0;smartSteer=!0;step="driver";showTwoPlayers=!1;picks=[{driverIdx:0,kartIdx:ke[0].defaultKart,autoGas:!0},{driverIdx:1,kartIdx:ke[1].defaultKart,autoGas:!0}];pauseRow=0;pauseActions=[];endRow=0;endActions=[];lobbySig="";miniCanvas;miniCtx;finalBanner=[0,0];calloutTimer=[0,0];calloutKey=["turbo","turbo"];rankPopTimer=[0,0];touchSteer=0;touchPedal=!1;touchHopHeld=!1;touchHopHit=!1;touchItemHit=!1;onPreviewChange=()=>{};onStepChange=()=>{};onStartRace=()=>{};onNextCupStage=()=>{};onRestartRace=()=>{};onBackLobby=()=>{};bindTouchControls(){const t=se(".k-root"),e=_=>{_.pointerType==="touch"&&t.setAttribute("data-touch","1")};addEventListener("pointerdown",e,{passive:!0});const n=se("#kt-steer"),s=se("#kt-left"),o=se("#kt-right"),r=_=>{const m=n.getBoundingClientRect(),g=m.left+m.width*.5,v=_<g?-1:1;this.touchSteer=v,s.classList.toggle("on",v<0),o.classList.toggle("on",v>0)},a=()=>{this.touchSteer=0,s.classList.remove("on"),o.classList.remove("on")};let l=null;n.addEventListener("pointerdown",_=>{e(_),_.preventDefault(),l=_.pointerId,n.setPointerCapture?.(_.pointerId),r(_.clientX)}),n.addEventListener("pointermove",_=>{l===_.pointerId&&r(_.clientX)}),n.addEventListener("pointerup",_=>{l===_.pointerId&&(l=null,a())}),n.addEventListener("pointercancel",_=>{l===_.pointerId&&(l=null,a())});const c=se("#kt-pedal");c.addEventListener("pointerdown",_=>{_.preventDefault(),c.setPointerCapture(_.pointerId),this.touchPedal=!0,c.classList.add("on")});const h=()=>{this.touchPedal=!1,c.classList.remove("on")};c.addEventListener("pointerup",h),c.addEventListener("pointercancel",h),c.addEventListener("lostpointercapture",h);const u=se("#kt-hop");u.addEventListener("pointerdown",_=>{e(_),_.preventDefault(),u.setPointerCapture?.(_.pointerId),this.touchHopHeld||(this.touchHopHit=!0),this.touchHopHeld=!0,u.classList.add("on")});const p=()=>{this.touchHopHeld=!1,u.classList.remove("on")};u.addEventListener("pointerup",p),u.addEventListener("pointercancel",p);const d=se("#kt-item");d.addEventListener("pointerdown",_=>{e(_),_.preventDefault(),this.touchItemHit=!0,d.classList.add("on")});const f=()=>d.classList.remove("on");d.addEventListener("pointerup",f),d.addEventListener("pointercancel",f),se("#kt-pause").addEventListener("pointerdown",_=>{e(_),_.preventDefault(),this.setPaused(!this.paused)})}consumeTouch(){const t={steer:this.touchSteer,pedal:this.touchPedal,hop:this.touchHopHeld,hopHit:this.touchHopHit,itemHit:this.touchItemHit};return this.touchHopHit=!1,this.touchItemHit=!1,t}enableTwoPlayers(){this.showTwoPlayers||(this.showTwoPlayers=!0,this.onStepChange(),this.world.phase==="lobby"&&this.renderLobby(!0))}setStep(t){this.step=t,this.settingsOpen=!1,se("#k-settings").hidden=!0;const e=se(".k-root");e.dataset.step=t,Qt.tock(.75),this.onStepChange(),this.renderLobby(!0)}buildConfigs(){const t=this.showTwoPlayers?[0,1]:[0];for(const o of t){const r=Ae.slots[o===0?1:0],a=r?.type==="keys"?1-r.index:o;Ae.slots[o]??={type:"keys",index:a,half:"all",id:"keys"}}const e=new Set,n=new Set,s=[];for(const o of t){const r=this.picks[o];let a=r.driverIdx;for(;e.has(a);)a=(a+1)%ke.length;r.driverIdx=a,e.add(a),n.add(r.kartIdx),s.push({driverIdx:a,kartIdx:r.kartIdx,humanSlot:o,autoGas:r.autoGas})}for(let o=0;o<ke.length;o++){if(e.has(o))continue;let r=ke[o].defaultKart;for(;n.has(r);)r=(r+1)%Ti.length;n.add(r),s.push({driverIdx:o,kartIdx:r,humanSlot:-1,autoGas:!0})}return s}buildPreviewConfigs(){const t=new Set,e=[];for(const n of[0,1]){let s=this.picks[n].driverIdx;for(;t.has(s);)s=(s+1)%ke.length;this.picks[n].driverIdx=s,t.add(s),e.push({driverIdx:s,kartIdx:this.picks[n].kartIdx,humanSlot:-1,autoGas:!0})}for(let n=0;n<ke.length;n++)t.has(n)||e.push({driverIdx:n,kartIdx:ke[n].defaultKart,humanSlot:-1,autoGas:!0});return e}setDriver(t,e){const n=this.picks[t?0:1].driverIdx;e===n&&this.showTwoPlayers&&(this.picks[t?0:1].driverIdx=this.picks[t].driverIdx),this.picks[t].driverIdx=e,Qt.grab(),Qt.rec.say(ke[e].id,"","ola",.9,0),this.renderLobby(!0),this.onPreviewChange()}cycleDriver(t,e){const n=this.picks[t?0:1].driverIdx;let s=(this.picks[t].driverIdx+e+ke.length)%ke.length;this.showTwoPlayers&&s===n&&(s=(s+e+ke.length)%ke.length),this.setDriver(t,s)}setKart(t,e){this.picks[t].kartIdx=(e%Ti.length+Ti.length)%Ti.length,Qt.tock(.75),this.renderLobby(!0),this.onPreviewChange()}cycleKart(t,e){this.setKart(t,this.picks[t].kartIdx+e)}toggleAutoGas(t){this.picks[t].autoGas=!this.picks[t].autoGas;const e=this.world.racers.find(n=>n.humanSlot===t);e&&(e.autoGas=this.picks[t].autoGas),this.paused&&this.setupHudPanes(),Qt.grab(),this.renderSettings(),this.paused&&this.renderPause()}selectStage(t){this.stageIdx=(t%gn.length+gn.length)%gn.length,Qt.tock(.75),this.renderLobby(!0),this.onPreviewChange()}flashFinalLap(t){this.finalBanner[t]=2.4}showCallout(t,e){this.calloutKey[t]=e,this.calloutTimer[t]=1.45}popRank(t){this.rankPopTimer[t]=.5}resetHudTimers(){this.calloutTimer=[0,0],this.finalBanner=[0,0],this.rankPopTimer=[0,0]}setPhase(t){const e=se(".k-root");e.dataset.phase=this.paused?"pause":t,e.dataset.step=this.step,t==="lobby"?(this.settingsOpen=!1,se("#k-settings").hidden=!0,this.renderLobby(!0)):t==="finish"||t==="podium"?this.renderEnd():(t==="countdown"||t==="race")&&this.setupHudPanes()}setPaused(t){this.paused=t,se(".k-root").dataset.phase=t?"pause":this.world.phase,t&&(this.touchSteer=0,this.touchPedal=this.touchHopHeld=this.touchHopHit=this.touchItemHit=!1,document.querySelectorAll("#k-touch .on").forEach(e=>e.classList.remove("on")),this.pauseRow=0,this.renderPause())}renderSettings(){const t=se("#k-settings");t.hidden=!this.settingsOpen,this.settingsOpen&&(t.innerHTML=`
      <div class="k-set-langs">
        ${ws.map(e=>`<button data-l="${e}" class="${e===Sn?"on":""}">${e.toUpperCase()}</button>`).join("")}
      </div>
      <button data-set="auto0" class="k-set-row">${Vt("p1")} ${Vt("auto")}: <b>${this.picks[0].autoGas?Vt("on"):Vt("off")}</b></button>
      ${this.showTwoPlayers?`<button data-set="auto1" class="k-set-row">${Vt("p2")} ${Vt("auto")}: <b>${this.picks[1].autoGas?Vt("on"):Vt("off")}</b></button>`:""}
      <button data-set="smart" class="k-set-row">${Vt("smartSteer")}: <b>${this.smartSteer?Vt("on"):Vt("off")}</b></button>
      <button data-set="mute" class="k-set-row">${Vt("sound")}: <b>${Qt.muted?"🔇":"🔊"}</b></button>
      ${kc()?`<button data-set="full" class="k-set-row">${Vt("full")} ${Ra()?"✓":"⛶"}</button>`:""}
    `,t.querySelectorAll("[data-l]").forEach(e=>{e.onclick=()=>{Ec(e.dataset.l),this.renderLobby(!0),this.renderSettings()}}),t.querySelectorAll("[data-set]").forEach(e=>{e.onclick=()=>{const n=e.dataset.set;n==="auto0"?this.toggleAutoGas(0):n==="auto1"?this.toggleAutoGas(1):n==="smart"?(this.smartSteer=!this.smartSteer,this.world.smartSteer=this.smartSteer,Qt.grab(),this.renderSettings()):n==="mute"?(Qt.toggleMute(),this.renderSettings()):n==="full"&&(Nc(),this.renderSettings())}}))}selectPace(t){this.world.pace=t,document.querySelectorAll("[data-pace]").forEach(e=>{e.setAttribute("aria-pressed",String(e.dataset.pace===t))}),Qt.grab()}renderLobby(t=!1){const e=[this.step,this.showTwoPlayers,Ae.label(0),Ae.label(1),Sn,this.cupMode,this.stageIdx,this.picks[0].driverIdx,this.picks[0].kartIdx,this.picks[1].driverIdx,this.picks[1].kartIdx].join("|");if(!t&&e===this.lobbySig)return;this.lobbySig=e,document.title=`${Vt("title1")} — ${Vt("title2")}`,se("#k-home").textContent=Vt("gameMain"),se("#k-p2-btn").textContent=this.showTwoPlayers?`👥 ${Vt("twoPlayers")}`:Vt("addP2"),se("#k-p2-btn").classList.toggle("on",this.showTwoPlayers),se(".k-root").dataset.step=this.step;const n=["driver","kart","stage"];document.querySelectorAll("#k-steps button").forEach((r,a)=>{const l=n[a];r.classList.toggle("on",l===this.step),r.classList.toggle("done",n.indexOf(l)<n.indexOf(this.step)),r.textContent=["🙂","🏎️","🏁"][a]});const s=se("#k-step-title"),o=se("#k-dock");if(this.step==="driver"){s.textContent=Vt("pickDriver");const r=this.showTwoPlayers?[0,1]:[0];o.innerHTML=`
        <div class="k-driver-row ${this.showTwoPlayers?"two":""}">
          ${r.map(a=>`
            <div class="k-driver-dock">
              ${this.showTwoPlayers?`<span class="k-pbadge" style="--accent:${ke[this.picks[a].driverIdx].color}">${Vt(a===0?"p1":"p2")}</span>`:""}
              <div class="k-avatars">
                ${ke.map((l,c)=>`
                  <button class="k-avatar ${this.picks[a].driverIdx===c?"on":""}" data-drv="${c}" data-s="${a}" style="--accent:${l.color}">
                    ${D2(l.id)}
                    <span>${l.name}</span>
                  </button>
                `).join("")}
              </div>
            </div>
          `).join("")}
        </div>
        <div class="k-nav-row">
          <button class="k-big-next" id="k-next">${Vt("nextStep")} ▶</button>
        </div>
      `,o.querySelectorAll("[data-drv]").forEach(a=>{a.onclick=()=>this.setDriver(Number(a.dataset.s),Number(a.dataset.drv))}),se("#k-next").onclick=()=>this.setStep("kart")}else if(this.step==="kart"){s.textContent=Vt("pickKart");const r=this.showTwoPlayers?[0,1]:[0];o.innerHTML=`
        <div class="k-kart-row ${this.showTwoPlayers?"two":""}">
          ${r.map(a=>{const l=this.picks[a],c=Ti[l.kartIdx],h=ke[l.driverIdx];return`
              <div class="k-kart-dock" style="--accent:${h.color}">
                ${this.showTwoPlayers?`<span class="k-pbadge">${Vt(a===0?"p1":"p2")} · ${h.name}</span>`:""}
                <div class="k-kart-pick">
                  <button class="k-chunky-arrow" data-kp="-1" data-s="${a}">◀</button>
                  <div class="k-kart-name"><b>${c.icon}</b><span>${Cr(c)}</span></div>
                  <button class="k-chunky-arrow" data-kp="1" data-s="${a}">▶</button>
                </div>
                <div class="k-kart-strip">
                  ${Ti.map((u,p)=>`
                    <button class="k-kicon ${l.kartIdx===p?"on":""}" data-ki="${p}" data-s="${a}" title="${Cr(u)}">${u.icon}</button>
                  `).join("")}
                </div>
              </div>
            `}).join("")}
        </div>
        <div class="k-nav-row">
          <button class="k-big-back" id="k-back">◀</button>
          <button class="k-big-next" id="k-next">${Vt("nextStep")} ▶</button>
        </div>
      `,o.querySelectorAll("[data-kp]").forEach(a=>{a.onclick=()=>this.cycleKart(Number(a.dataset.s),Number(a.dataset.kp))}),o.querySelectorAll("[data-ki]").forEach(a=>{a.onclick=()=>this.setKart(Number(a.dataset.s),Number(a.dataset.ki))}),se("#k-back").onclick=()=>this.setStep("driver"),se("#k-next").onclick=()=>this.setStep("stage")}else s.textContent=Vt("pickStage"),o.innerHTML=`
        <div class="k-pace" role="group" aria-label="${Vt("pace")}">
          ${["gentle","classic"].map(r=>`
            <button data-pace="${r}" aria-pressed="${this.world.pace===r}">
              ${r==="gentle"?"🐢":"🐇"} ${Vt(r)} <small>· ${Qh[r]} ${Vt("laps")}</small>
            </button>
          `).join("")}
        </div>
        <div class="k-photo-grid">
          ${gn.map((r,a)=>`
            <button class="k-photo ${!this.cupMode&&a===this.stageIdx?"on":""}" data-st="${a}" style="--st:${r.color}">
              <img src="${Ja}previews/kart-stage-${a}.jpg" alt="${Ms(r)}" loading="eager" onerror="this.style.opacity='0'">
              <div class="k-photo-lbl"><b>${r.icon}</b><span>${Ms(r)}</span></div>
            </button>
          `).join("")}
        </div>
        <div class="k-nav-row">
          <button class="k-big-back" id="k-back">◀</button>
          <button class="k-big-cup ${this.cupMode?"on":""}" id="k-cup">🏆 ${Vt("cup")}</button>
          <button class="k-big-go" id="k-go">🏁 ${Vt("ready")}</button>
        </div>
      `,o.querySelectorAll("[data-pace]").forEach(r=>{r.onclick=()=>this.selectPace(r.dataset.pace)}),o.querySelectorAll("[data-st]").forEach(r=>{r.onclick=()=>{this.cupMode=!1,this.selectStage(Number(r.dataset.st))}}),se("#k-back").onclick=()=>this.setStep("kart"),se("#k-cup").onclick=()=>{this.cupMode=!0,Qt.grab(),this.onStartRace()},se("#k-go").onclick=()=>{this.cupMode=!1,this.onStartRace()}}setupHudPanes(){const t=this.world.racers.filter(r=>r.humanSlot>=0).sort((r,a)=>r.humanSlot-a.humanSlot),e=t.length===2;se("#k-hud").classList.toggle("split",e);const s=se("#kt-pedal"),o=this.picks[0].autoGas;s.textContent=o?"🛑":"⏩",s.setAttribute("aria-label",Vt(o?"brake":"gas")),s.classList.toggle("gas",!o);for(const r of[0,1]){const a=se("#kh"+r),l=t[r];if(!l){a.innerHTML="",a.hidden=!0;continue}a.hidden=!1;const c=Ae.label(l.humanSlot),h=c==="keys1"||c==="keys2",u=h?c==="keys1"?"H":"L":c==="pad"?"Y":"▲",p=h?c==="keys1"?e?"A/D":"A/D · ←/→":"←/→":"🕹️",d=h?c==="keys1"?"G":"K":c==="pad"?"A":"▼",f=h?c==="keys1"?"T":"I":c==="pad"?"B":"▶",_=`${p} · ${u} 🎁 · ${l.autoGas?d:f} 🦘${l.autoGas?"":" · "+d+" ⏩"}`;a.innerHTML=`
        <div class="k-speedlines" data-f="lines"></div>
        <div class="k-hud-top">
          <div class="k-pos" data-f="pos">1º</div>
          <button type="button" class="k-item-slot" data-f="item" data-key="${u}" ${e?"disabled":""}>
            <span>?</span><small></small>
            ${this.world.gentle?Ic(l.giftStars):""}
          </button>
          <div class="k-lap-box" style="--accent:${l.driver.color}">
            <strong>${l.driver.name}</strong>
            <span data-f="lap">${Vt("lap")} 1/${this.world.laps}</span>
          </div>
        </div>
        <div class="k-turn-warn" data-f="turn"></div>
        <div class="k-callout" data-f="callout"></div>
        <div class="k-center-msg" data-f="msg"></div>
        <div class="k-cream" data-f="cream"></div>
        <div class="k-hud-bot">
          <div class="k-speed"><span data-f="spd">0</span><small>km/h</small></div>
          <div class="k-drift-bar"><b data-f="drift"></b></div>
          <div class="k-ctrl-tip" data-f="tip" data-controls="${_}">${_}</div>
        </div>
      `;const m=a.querySelector('[data-f="item"]');e||(m.onclick=()=>{this.touchItemHit=!0})}}renderPause(){se("#k-pause-title").textContent=`${this.world.stage.icon} ${Ms(this.world.stage)}`;const t=this.world.racers.filter(n=>n.humanSlot>=0).sort((n,s)=>n.humanSlot-s.humanSlot),e=[[Vt("resume"),()=>this.setPaused(!1)],...t.map(n=>[`${n.driver.name} — ${Vt("auto")}: ${n.autoGas?Vt("on"):Vt("off")}`,()=>this.toggleAutoGas(n.humanSlot)]),[`${Vt("smartSteer")}: ${this.smartSteer?Vt("on"):Vt("off")}`,()=>{this.smartSteer=!this.smartSteer,this.world.smartSteer=this.smartSteer,this.renderPause()}],[`${Vt("sound")} ${Qt.muted?"🔇":"🔊"}`,()=>{Qt.toggleMute(),this.renderPause()}],...kc()?[[`${Vt("full")} ${Ra()?"✓":"⛶"}`,()=>{Nc(),this.renderPause()}]]:[],[{es:"Español",pl:"Polski",en:"English"}[Sn],()=>{Ec(ws[(ws.indexOf(Sn)+1)%ws.length]),this.renderPause(),this.setupHudPanes()}],[Vt("again"),()=>{this.setPaused(!1),this.onRestartRace()}],[Vt("lobby"),()=>{this.setPaused(!1),this.onBackLobby()}],[Vt("backMain"),()=>Uc()]];this.pauseActions=e.map(n=>n[1]),se("#k-pause-list").innerHTML=e.map(([n],s)=>`<button class="${s===this.pauseRow?"on":""}">${n}</button>`).join(""),document.querySelectorAll("#k-pause-list button").forEach((n,s)=>{n.onclick=()=>{this.pauseRow=s,e[s][1]()}}),se("#k-pause-list .on").scrollIntoView({block:"nearest"})}renderEnd(){const t=this.world.phase==="podium";se("#k-end").classList.toggle("podium-mode",t),se("#k-end-title").textContent=t?`🏆 ${Vt("podium")}`:`🏁 ${Vt("results")}`,se("#k-end-sub").textContent=this.world.cupMode?`${Vt("stageOf")} ${this.world.cupStage+1}/${gn.length} — ${Ms(this.world.stage)}`:`${this.world.stage.icon} ${Ms(this.world.stage)}`;const e=t?[...this.world.racers].sort((s,o)=>this.world.cupScores[ke.indexOf(o.driver)]-this.world.cupScores[ke.indexOf(s.driver)]):[...this.world.racers].sort((s,o)=>s.place-o.place);se("#k-end-list").innerHTML=e.map((s,o)=>{const r=this.world.cupScores[ke.indexOf(s.driver)],a=Math.floor(s.finishTime/60),l=(s.finishTime%60).toFixed(1).padStart(4,"0"),c=this.world.cupMode?`<b>${r} ${Vt("pts")}</b>`:`<small>${a}:${l}</small>`;return`
        <li style="--accent:${s.driver.color}" class="${s.humanSlot>=0?"me":""}">
          <span class="k-medal">${Dc[o]}</span>
          <span class="k-rname">${s.driver.name}</span>
          <span class="k-rkart">${s.kart.icon} ${Cr(s.kart)}</span>
          ${this.world.gentle&&!t&&s.humanSlot>=0?Ic(s.giftStars):""}
          ${c}
        </li>
      `}).join("");const n=[];this.world.cupMode&&!t?n.push([this.world.cupStage+1<gn.length?`▶ ${Vt("next")}`:`🏆 ${Vt("podium")}`,()=>this.onNextCupStage()]):n.push([`🔄 ${Vt("again")}`,()=>this.onRestartRace()]),n.push([`🏎️ ${Vt("lobby")}`,()=>this.onBackLobby()]),this.endRow=0,this.endActions=n.map(s=>s[1]),this.drawEndBtns(n.map(s=>s[0]))}endLabels=[];drawEndBtns(t){t&&(this.endLabels=t),se("#k-end-btns").innerHTML=this.endLabels.map((e,n)=>`<button class="${n===this.endRow?"on":""}">${e}</button>`).join(""),document.querySelectorAll("#k-end-btns button").forEach((e,n)=>{e.onclick=()=>{this.endRow=n,this.endActions[n]?.()}}),se("#k-end-btns .on").scrollIntoView({block:"nearest"})}update(t){const e=Ae.state;if(this.paused){const n=this.pauseActions.length||1,s=e.some(o=>o.hit.down)?1:e.some(o=>o.hit.up)?n-1:0;s&&(this.pauseRow=(this.pauseRow+s)%n,this.renderPause()),e.some(o=>o.hit.menu)?this.setPaused(!1):e.some(o=>o.hit.grab||o.hit.jump)&&this.pauseActions[this.pauseRow]?.();return}if(this.world.phase==="lobby"){this.renderLobby(!1);for(const n of[0,1]){if(!Ae.slots[n])continue;const s=e[n];if(this.step==="driver"){if(s.hit.left||s.hit.up?this.cycleDriver(n,-1):(s.hit.right||s.hit.down)&&this.cycleDriver(n,1),s.hit.grab){this.setStep("kart");return}}else if(this.step==="kart"){if(s.hit.left?this.cycleKart(n,-1):s.hit.right&&this.cycleKart(n,1),s.hit.throw){this.setStep("driver");return}if(s.hit.grab){this.setStep("stage");return}}else{if(s.hit.jump){this.selectPace(this.world.gentle?"classic":"gentle");return}if(s.hit.left||s.hit.up?(this.cupMode=!1,this.selectStage(this.stageIdx-1)):(s.hit.right||s.hit.down)&&(this.cupMode=!1,this.selectStage(this.stageIdx+1)),s.hit.throw){this.setStep("kart");return}if(s.hit.grab){this.onStartRace();return}}}return}if(this.world.phase==="finish"||this.world.phase==="podium"){const n=this.endActions.length||1,s=e.some(o=>o.hit.right||o.hit.down)?1:e.some(o=>o.hit.left||o.hit.up)?n-1:0;s&&(this.endRow=(this.endRow+s)%n,this.drawEndBtns()),e.some(o=>o.hit.grab||o.hit.jump)&&this.endActions[this.endRow]?.();return}if(e.some(n=>n.hit.menu)){this.setPaused(!0);return}this.updateRaceHud(t)}updateRaceHud(t){const e=se("#k-count-wrap"),n=se("#k-count"),s=document.querySelectorAll("#k-lights i");if(this.world.phase==="countdown"){const r=Math.min(3,Math.max(0,Math.ceil(this.world.countdown)));n.textContent=r>0?String(r):Vt("go"),e.classList.add("show"),s.forEach((a,l)=>{a.className=r===0?"go":l<4-r?"lit":""})}else this.world.raceTime<.9?(n.textContent=Vt("go"),e.classList.add("show"),s.forEach(r=>{r.className="go"})):e.classList.remove("show");const o=this.world.racers.filter(r=>r.humanSlot>=0).sort((r,a)=>r.humanSlot-a.humanSlot);o.forEach((r,a)=>{const l=se("#kh"+a),c=l.querySelector('[data-f="pos"]'),h=l.querySelector('[data-f="lap"]'),u=l.querySelector('[data-f="item"]'),p=l.querySelector('[data-f="spd"]'),d=l.querySelector('[data-f="drift"]'),f=l.querySelector('[data-f="msg"]'),_=l.querySelector('[data-f="callout"]'),m=l.querySelector('[data-f="turn"]'),g=l.querySelector('[data-f="lines"]'),v=l.querySelector('[data-f="cream"]'),S=l.querySelector('[data-f="tip"]');if(this.rankPopTimer[a]>0&&(this.rankPopTimer[a]=Math.max(0,this.rankPopTimer[a]-t)),c&&(c.textContent=I2(r.place),c.dataset.p=String(r.place),c.classList.toggle("pop",this.rankPopTimer[a]>0)),h&&(h.textContent=`${Vt("lap")} ${r.lap}/${this.world.laps}`),this.world.gentle&&l.querySelectorAll(".k-stars i").forEach((M,b)=>M.classList.toggle("earned",b<r.giftStars)),o.length===1){const M=se("#kt-item"),b=r.item?zo[r.item]:"📣";M.textContent!==b&&(M.textContent=b),M.classList.toggle("ready",!!r.item)}if(u){const M=u.querySelector("span"),b=u.querySelector("small");if(r.roulette>0)M.textContent=r.rouletteIcon,b.textContent="...",u.classList.add("active","spin"),u.classList.remove("idle");else if(r.item){M.textContent=zo[r.item];const w=Vt(`item_${r.item}`),x=o.length===1&&se(".k-root").dataset.touch;b.textContent=this.world.gentle&&!x?`${u.dataset.key} · ${w}`:w,u.classList.add("active"),u.classList.remove("spin","idle")}else M.textContent=this.world.gentle?"🎁":"?",b.textContent="",u.classList.add("idle"),u.classList.remove("active","spin")}if(p&&(p.textContent=String(Math.max(0,Math.round(r.speed*3.2)))),d){const M=Math.min(100,Math.round(r.driftCharge/1.25*100));d.style.width=`${M}%`;const b=r.driftCharge>1.15?"#ff922b":r.driftCharge>.55?"#3bc9db":"#fffaf0";d.style.background=b,d.style.boxShadow=r.driftCharge>.55?`0 0 10px ${b}`:"none"}if(g){const M=r.boostTime>0||r.starTime>0?.95:Math.max(0,(r.speed-24)/14)*.45;g.style.opacity=this.world.gentle?"0":M.toFixed(2)}if(m&&(!r.finished&&r.sharpTurnDir!==0?(m.textContent=r.sharpTurnDir<0?"↩":"↪",m.classList.add("show")):m.classList.remove("show")),this.calloutTimer[a]>0&&(this.calloutTimer[a]=Math.max(0,this.calloutTimer[a]-t)),_&&(this.calloutTimer[a]>0?(_.textContent=Vt(this.calloutKey[a]),_.classList.add("show")):_.classList.remove("show")),v&&(v.style.opacity=r.creamTime>0?String(Math.min(this.world.gentle?.3:1,r.creamTime*.65)):"0",v.classList.toggle("show",r.creamTime>0)),S){const M=this.world.gentle&&r.giftStars===0&&!!r.item,b=M?Vt("giftGoal"):S.dataset.controls;S.textContent!==b&&(S.textContent=b),S.style.opacity=this.world.raceTime<6||M?"0.92":"0"}this.finalBanner[a]>0&&(this.finalBanner[a]=Math.max(0,this.finalBanner[a]-t)),f&&(r.finished?(f.textContent=`${Dc[r.place-1]} ${Vt("finish")}`,f.classList.add("show")):r.wrongWay?(f.textContent="↺",f.classList.add("show")):this.finalBanner[a]>0?(f.textContent=Vt("finalLap"),f.classList.add("show")):f.classList.remove("show"))}),this.drawMinimap()}drawMinimap(){const t=this.miniCtx,e=this.miniCanvas.width,n=this.miniCanvas.height;t.clearRect(0,0,e,n);const s=this.world.track.bounds,o=Math.max(1,s.maxX-s.minX),r=Math.max(1,s.maxZ-s.minZ),a=18,l=Math.min((e-a*2)/o,(n-a*2)/r),c=(e-o*l)*.5-s.minX*l,h=(n-r*l)*.5-s.minZ*l;t.fillStyle="rgba(28, 32, 46, 0.54)",t.beginPath(),t.roundRect(4,4,e-8,n-8,22),t.fill();const u=this.world.track.samples;t.beginPath();for(let d=0;d<u.length;d+=3){const f=u[d].p,_=f.x*l+c,m=f.z*l+h;d===0?t.moveTo(_,m):t.lineTo(_,m)}t.closePath(),t.strokeStyle="rgba(255, 250, 240, 0.85)",t.lineWidth=7,t.stroke(),t.strokeStyle=this.world.stage.color,t.lineWidth=3.5,t.stroke();const p=u[0].p;t.fillStyle="#fffaf0",t.fillRect(p.x*l+c-4,p.z*l+h-4,8,8);for(const d of this.world.racers){const f=d.x*l+c,_=d.z*l+h;t.beginPath(),t.arc(f,_,d.humanSlot>=0?6.5:4.5,0,Math.PI*2),t.fillStyle=d.driver.color,t.fill(),t.lineWidth=d.humanSlot>=0?2.5:1.5,t.strokeStyle="#fffaf0",t.stroke()}}}const Fc=()=>({yaw:0,dist:6.1,height:2.95,latShift:0,roll:0,fov:57,punch:0,fresh:!0});class N2{constructor(t,e){this.world=e,this.renderer=new n1({canvas:t,antialias:!0,powerPreference:"high-performance"}),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=Ts;const n=Math.PI;this.hemi=new Th(15000054,15785938,.78*n),this.sun=new Ch(16774106,.44*n),this.sun.castShadow=!0,this.sun.shadow.mapSize.set(1536,1536),this.sun.shadow.bias=-5e-4,this.sun.shadow.normalBias=.04;const s=this.sun.shadow.camera;s.left=s.bottom=-55,s.right=s.top=55,s.near=1,s.far=190,this.world.scene.add(this.hemi,this.sun,this.sun.target),this.world.scene.fog=new Oa(13625838,82,260),this.world.scene.background=new Gt(13625838),this.cams=[new yn(57,1,.35,420),new yn(57,1,.35,420)],this.resize(),addEventListener("resize",()=>this.resize()),this.applySky()}renderer;cams;chase=[Fc(),Fc()];hemi;sun;orbitAngle=.55;showTime=0;lobbyStep="driver";showroomPlayers=1;resize(){this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.5)),this.renderer.setSize(innerWidth,innerHeight,!1)}applySky(){const t=this.world.stage.sky,e=Math.PI;this.hemi.color.setHex(t.up),this.hemi.groundColor.setHex(t.down),this.hemi.intensity=(t.night?.56:.78)*e,this.sun.color.setHex(t.sun),this.sun.intensity=(t.night?.34:.44)*e,Gh.value=t.night??0,this.world.scene.background.setHex(t.fog),this.world.scene.fog.color.setHex(t.fog)}snap(){this.chase[0].fresh=!0,this.chase[1].fresh=!0,this.applySky()}punch(t,e){this.world.gentle||(this.chase[t].punch=Math.max(this.chase[t].punch,Bt(e,.2,1)))}updateSun(t){const e=.07161458333333333,n=Math.round(t.x/e)*e,s=Math.round(t.y/e)*e,o=Math.round(t.z/e)*e;this.sun.target.position.set(n,s,o),this.sun.position.set(n+Tr.x*78,s+Tr.y*78,o+Tr.z*78),this.sun.target.updateMatrixWorld()}aimChase(t,e,n,s,o){const r=!this.world.gentle&&(n.boostTime>0||n.starTime>0),a=Bt(Math.abs(n.speed)/26,0,1.25),c=(o?61:56)+a*6+(r?8:0)+e.punch*5;e.fov=Ne(e.fov,c,7,s),Math.abs(t.fov-e.fov)>.04&&(t.fov=e.fov,t.updateProjectionMatrix()),e.punch=Math.max(0,e.punch-s*3.8);const h=this.world.phase==="countdown"?Bt(this.world.countdown/3,0,1):0,u=h*h,p=u*(n.humanSlot===1?-.44:.44),d=this.world.track,f=n.trackS/d.length,_=d.isInTunnel(f,.036),m=(n.finished?n.visYaw+Math.PI*.78:n.visYaw)+p;if(e.fresh)e.yaw=m,e.dist=(o?6.4:6)+u*2.5,e.height=2.95+u*3.2,e.latShift=0,e.roll=0,e.fresh=!1;else{const k=ai(e.yaw,m),N=n.finished?2.8:_?13.5:9.2;e.yaw+=k*(1-Math.exp(-N*Math.max(.001,s)))}let g=n.finished?6.2:(o?6.5:6)+(n.grounded?0:.75)-(r?.35:0)-e.punch*.3+u*2.5,v=n.finished?2.5:(o?3.1:2.9)+(n.grounded?0:.35)+u*3.2,S=n.finished?0:Bt(-n.steer*.55-n.driftDir*.35,-.75,.75);const M=this.world.gentle||n.finished||_?0:Bt(-n.steer*.028,-.035,.035);_&&(g=Math.min(g,o?5.05:4.7),v=Math.min(v,2.35),S=0),e.dist=Ne(e.dist,g,_?11:8,s),e.height=Ne(e.height,v,_?11:7,s),e.latShift=Ne(e.latShift,S,8,s),e.roll=Ne(e.roll,M,7,s);const b=Math.sin(e.yaw),w=Math.cos(e.yaw),x=w,y=-b;let T=n.visX-b*e.dist+x*e.latShift,A=Math.max(n.visY+1.9,n.visY+e.height),C=n.visZ-w*e.dist+y*e.latShift;const I=d.project(T,C,n.trackIdx);if(_||d.isInTunnel(I.s/d.length,.036)){const k=d.def.halfWidth-.15;if(Math.abs(I.lat)>k){const N=Bt(I.lat,-k,k);T=I.center.x+I.right.x*N,C=I.center.z+I.right.z*N}A=Bt(A,I.y+1.55,I.y+3.55)}const U=n.visX+Math.sin(n.visYaw)*3.8,P=n.visY+1.1,D=n.visZ+Math.cos(n.visYaw)*3.8;t.position.set(T,A,C),t.lookAt(U,P,D),Math.abs(e.roll)>5e-4&&t.rotateZ(e.roll)}renderHeroTurntable(t,e,n,s){t.aspect=n,t.fov=s?42:44,t.updateProjectionMatrix();const o=Math.sin(this.showTime*(s?.55:.72))*(s?.42:.68),r=e.yaw+(s?.36:.72)+o,a=s?4.25:4.95,l=s?1.55:1.85,c=s?1:.72,h=s?.32:.42;t.position.set(e.x+Math.sin(r)*a,e.y+l,e.z+Math.cos(r)*a),t.lookAt(e.x,e.y+c-h,e.z)}render(t){const e=innerWidth,n=innerHeight;if(this.showTime+=t,this.world.phase==="lobby"){if((this.lobbyStep==="driver"||this.lobbyStep==="kart")&&this.world.racers.length>=1){const h=this.lobbyStep==="driver";if(this.showroomPlayers===2&&this.world.racers.length>=2){const u=Math.floor(e/2),p=this.world.racers[0].mesh.root.position.clone().add(this.world.racers[1].mesh.root.position).multiplyScalar(.5);this.updateSun(p),this.renderer.setScissorTest(!0);for(let d=0;d<2;d++){const f=d===0?0:u,_=d===0?u:e-u;this.renderHeroTurntable(this.cams[d],this.world.racers[d],_/n,h),this.renderer.setViewport(f,0,_,n),this.renderer.setScissor(f,0,_,n),this.renderer.render(this.world.scene,this.cams[d])}this.renderer.setScissorTest(!1);return}this.renderHeroTurntable(this.cams[0],this.world.racers[0],e/n,h),this.updateSun(this.world.racers[0].mesh.root.position),this.renderer.setScissorTest(!1),this.renderer.setViewport(0,0,e,n),this.renderer.render(this.world.scene,this.cams[0]);return}this.orbitAngle+=t*.16;const a=this.cams[0];a.aspect=e/n,a.fov=50,a.updateProjectionMatrix();const l=this.world.track.bounds,c=56;a.position.set(l.cx+Math.sin(this.orbitAngle)*c,28,l.cz+Math.cos(this.orbitAngle)*c),a.lookAt(l.cx,4.5,l.cz),this.updateSun(new z(l.cx,4,l.cz)),this.renderer.setScissorTest(!1),this.renderer.setViewport(0,0,e,n),this.renderer.render(this.world.scene,a);return}if(this.world.phase==="podium"){this.orbitAngle+=t*.2;const a=this.cams[0];a.aspect=e/n,a.fov=48,a.updateProjectionMatrix();const l=this.world.track.sampleAt(12),c=l.yaw+Math.PI+Math.sin(this.orbitAngle)*.28,h=l.right;a.position.set(l.p.x+Math.sin(c)*12.6+h.x*2.1,l.p.y+3.4,l.p.z+Math.cos(c)*12.6+h.z*2.1),a.lookAt(l.p.x+h.x*2.1,l.p.y+1.55,l.p.z+h.z*2.1),this.updateSun(l.p),this.renderer.setScissorTest(!1),this.renderer.setViewport(0,0,e,n),this.renderer.render(this.world.scene,a);return}const s=this.world.racers.filter(a=>a.humanSlot>=0).sort((a,l)=>a.humanSlot-l.humanSlot);if(s.length===0)return;if(s.length===1){const a=this.cams[0];a.aspect=e/n,a.updateProjectionMatrix(),this.aimChase(a,this.chase[0],s[0],t,!1),this.updateSun(new z(s[0].visX,s[0].visY,s[0].visZ)),this.renderer.setScissorTest(!1),this.renderer.setViewport(0,0,e,n),this.renderer.render(this.world.scene,a);return}const o=Math.floor(e/2),r=new z((s[0].visX+s[1].visX)*.5,(s[0].visY+s[1].visY)*.5,(s[0].visZ+s[1].visZ)*.5);this.updateSun(r),this.renderer.setScissorTest(!0);for(let a=0;a<2;a++){const l=this.cams[a],c=a===0?0:o,h=a===0?o:e-o;l.aspect=h/n,l.updateProjectionMatrix(),this.aimChase(l,this.chase[a],s[a],t,!0),this.renderer.setViewport(c,0,h,n),this.renderer.setScissor(c,0,h,n),this.renderer.render(this.world.scene,l)}this.renderer.setScissorTest(!1)}}const bo=1/60;async function U2(){document.documentElement.lang=Sn,Qt.rec.configure(Sn==="pl"?"voz-pl":"voz");const i=document.querySelector("#loading");i.firstChild&&(i.firstChild.textContent="🏎️");const t=document.querySelector("#loading i");document.querySelector("#loading span").textContent=Vt("loading"),await Promise.all([L1(g=>{t.style.width=`${Math.round(g*100)}%`}),Qt.rec.index(),document.fonts.load('800 40px "Baloo 2"',"Super Kart!"),document.fonts.load('24px "Patrick Hand"',"Aąñ")]),Qt.warm();const e=new L2,n=new C2(0);n.sound=e;const s=new N2(document.querySelector("canvas"),n),o=new k2(n);document.addEventListener("visibilitychange",()=>{document.hidden&&!o.paused&&(n.phase==="race"||n.phase==="countdown")&&o.setPaused(!0)});const r=()=>Qt.start();addEventListener("keydown",r),addEventListener("pointerdown",r),Ae.onJoin=g=>{r(),g===1&&o.enableTwoPlayers();const v=ke[o.picks[g]?.driverIdx??g];v&&Qt.rec.say(v.id,"","ola",.9,0)};const a=()=>{s.lobbyStep=o.step,s.showroomPlayers=o.showTwoPlayers?2:1,n.smartSteer=o.smartSteer},l=()=>{if(a(),n.phase==="lobby"&&(n.loadStage(o.stageIdx,o.buildPreviewConfigs(),!1),s.snap(),(o.step==="driver"||o.step==="kart")&&n.racers[0])){const g=n.racers[0];n.burstConfetti(g.x,g.y+1.6,g.z,10)}},c=g=>{r(),n.smartSteer=o.smartSteer,o.resetHudTimers(),n.loadStage(g,o.buildConfigs(),!0),s.snap(),o.setPaused(!1),o.setPhase("countdown")};o.onPreviewChange=l,o.onStepChange=()=>a(),o.onStartRace=()=>{n.cupMode=o.cupMode,n.cupStage=0,n.cupScores=[0,0,0,0],c(o.cupMode?0:o.stageIdx)},o.onNextCupStage=()=>{n.cupStage+1<gn.length?(n.cupStage++,c(n.cupStage)):(n.setupPodium(),s.snap(),o.setPhase("podium"))},o.onRestartRace=()=>{n.phase==="podium"?(n.cupStage=0,n.cupScores=[0,0,0,0],c(0)):c(n.stageIdx)},o.onBackLobby=()=>{Qt.raceMusic(null),n.phase="lobby",o.setPhase("lobby"),l()},n.onFinishRace=()=>{o.setPhase("finish")},n.onFinalLap=g=>{o.flashFinalLap(g),o.showCallout(g,"finalLap")},n.onCallout=(g,v)=>{o.showCallout(g,v)},n.onBoostPunch=(g,v)=>{s.punch(g,v)},n.onOvertake=g=>{o.popRank(g)},l(),o.setPhase("lobby");const h=[{},{}],u=g=>Object.fromEntries(Object.entries(Ae.state[g].hit).filter(([,v])=>v)),p=Ae.update.bind(Ae);Ae.update=g=>{p(g);for(const v of[0,1])Object.assign(Ae.state[v].hit,h[v]),h[v]={}};let d=performance.now(),f=0,_=!1;const m=g=>{requestAnimationFrame(m);const v=Math.max(0,Math.min(.1,(g-d)/1e3));d=g;const S=!o.paused&&n.phase==="lobby";if(Ae.update(S),!o.paused&&(n.phase==="race"||n.phase==="countdown")&&!o.showTwoPlayers&&Ae.slots[0]?.type==="keys"&&!Ae.slots[1]){const x=Ae.state[0],y=(Ae.down.has("ArrowRight")?1:0)-(Ae.down.has("ArrowLeft")?1:0);y!==0&&x.x===0&&(x.x=y),Ae.down.has("ArrowDown")&&(x.grab=!0);const T=Ae.down.has("ArrowUp");T&&(x.ola=!0,_||(x.hit.ola=!0)),_=T}else _=Ae.down.has("ArrowUp");const M=o.consumeTouch();if(!o.paused&&(n.phase==="race"||n.phase==="countdown")&&!o.showTwoPlayers&&!Ae.slots[1]){const x=Ae.state[0],y=o.picks[0]?.autoGas??!0;M.steer!==0&&(x.x=M.steer),M.pedal&&(y?x.grab=!0:x.jump=!0),M.hop&&(y?x.jump=!0:x.throw=!0),M.hopHit&&(y?x.hit.jump=!0:x.hit.throw=!0),M.itemHit&&(x.ola=!0,x.hit.ola=!0)}!Qt.awake&&Ae.state.some(x=>x.hit.grab||x.hit.ola||x.hit.jump)&&r();const b=o.paused,w=n.phase;if(o.update(v),a(),o.paused||b||n.phase!==w||n.phase==="lobby"||n.phase==="finish"||n.phase==="podium")for(const x of Ae.state)for(const y in x.hit)x.hit[y]=!1;if(!o.paused){f=Math.min(f+v,bo*5);let x=!0;for(;f>=bo;)if(n.fixed(Ae.state),f-=bo,x){x=!1;for(const y of Ae.state)for(const T in y.hit)y.hit[T]=!1}if(x)for(const y of[0,1])h[y]={...h[y],...u(y)};n.interpolate(f/bo),n.frame(v)}e.update(v,n,o.paused),s.render(o.paused?0:v)};requestAnimationFrame(m),Object.assign(window,{kart:{world:n,view:s,ui:o,input:Ae,audio:Qt,kartSound:e,STAGES:gn,DRIVERS:ke}}),document.body.classList.add("ready"),setTimeout(()=>{i.style.display="none"},420)}U2().catch(i=>{console.error(i),document.querySelector("#loading span").textContent="Uy… "+(i?.message??i)});
