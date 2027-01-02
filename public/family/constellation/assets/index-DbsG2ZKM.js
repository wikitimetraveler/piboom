(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const l of document.querySelectorAll('link[rel="modulepreload"]'))s(l);new MutationObserver(l=>{for(const c of l)if(c.type==="childList")for(const h of c.addedNodes)h.tagName==="LINK"&&h.rel==="modulepreload"&&s(h)}).observe(document,{childList:!0,subtree:!0});function i(l){const c={};return l.integrity&&(c.integrity=l.integrity),l.referrerPolicy&&(c.referrerPolicy=l.referrerPolicy),l.crossOrigin==="use-credentials"?c.credentials="include":l.crossOrigin==="anonymous"?c.credentials="omit":c.credentials="same-origin",c}function s(l){if(l.ep)return;l.ep=!0;const c=i(l);fetch(l.href,c)}})();var Cd={exports:{}},yl={};/**
 * @license React
 * react-jsx-runtime.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Nv;function ME(){if(Nv)return yl;Nv=1;var o=Symbol.for("react.transitional.element"),e=Symbol.for("react.fragment");function i(s,l,c){var h=null;if(c!==void 0&&(h=""+c),l.key!==void 0&&(h=""+l.key),"key"in l){c={};for(var d in l)d!=="key"&&(c[d]=l[d])}else c=l;return l=c.ref,{$$typeof:o,type:s,key:h,ref:l!==void 0?l:null,props:c}}return yl.Fragment=e,yl.jsx=i,yl.jsxs=i,yl}var Lv;function EE(){return Lv||(Lv=1,Cd.exports=ME()),Cd.exports}var bt=EE(),wd={exports:{}},he={};/**
 * @license React
 * react.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Ov;function TE(){if(Ov)return he;Ov=1;var o=Symbol.for("react.transitional.element"),e=Symbol.for("react.portal"),i=Symbol.for("react.fragment"),s=Symbol.for("react.strict_mode"),l=Symbol.for("react.profiler"),c=Symbol.for("react.consumer"),h=Symbol.for("react.context"),d=Symbol.for("react.forward_ref"),p=Symbol.for("react.suspense"),g=Symbol.for("react.memo"),y=Symbol.for("react.lazy"),m=Symbol.for("react.activity"),S=Symbol.for("react.view_transition"),M=Symbol.iterator;function T(C){return C===null||typeof C!="object"?null:(C=M&&C[M]||C["@@iterator"],typeof C=="function"?C:null)}var A={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},x=Object.assign,v={};function L(C,P,lt){this.props=C,this.context=P,this.refs=v,this.updater=lt||A}L.prototype.isReactComponent={},L.prototype.setState=function(C,P){if(typeof C!="object"&&typeof C!="function"&&C!=null)throw Error("takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,C,P,"setState")},L.prototype.forceUpdate=function(C){this.updater.enqueueForceUpdate(this,C,"forceUpdate")};function U(){}U.prototype=L.prototype;function D(C,P,lt){this.props=C,this.context=P,this.refs=v,this.updater=lt||A}var J=D.prototype=new U;J.constructor=D,x(J,L.prototype),J.isPureReactComponent=!0;var B=Array.isArray;function z(){}var F={H:null,A:null,T:null,S:null},N=Object.prototype.hasOwnProperty;function w(C,P,lt){var at=lt.ref;return{$$typeof:o,type:C,key:P,ref:at!==void 0?at:null,props:lt}}function H(C,P){return w(C.type,P,C.props)}function it(C){return typeof C=="object"&&C!==null&&C.$$typeof===o}function $(C){var P={"=":"=0",":":"=2"};return"$"+C.replace(/[=:]/g,function(lt){return P[lt]})}var _t=/\/+/g;function ft(C,P){return typeof C=="object"&&C!==null&&C.key!=null?$(""+C.key):P.toString(36)}function k(C){switch(C.status){case"fulfilled":return C.value;case"rejected":throw C.reason;default:switch(typeof C.status=="string"?C.then(z,z):(C.status="pending",C.then(function(P){C.status==="pending"&&(C.status="fulfilled",C.value=P)},function(P){C.status==="pending"&&(C.status="rejected",C.reason=P)})),C.status){case"fulfilled":return C.value;case"rejected":throw C.reason}}throw C}function st(C,P,lt,at,Et){var wt=typeof C;(wt==="undefined"||wt==="boolean")&&(C=null);var Dt=!1;if(C===null)Dt=!0;else switch(wt){case"bigint":case"string":case"number":Dt=!0;break;case"object":switch(C.$$typeof){case o:case e:Dt=!0;break;case y:return Dt=C._init,st(Dt(C._payload),P,lt,at,Et)}}if(Dt)return Et=Et(C),Dt=at===""?"."+ft(C,0):at,B(Et)?(lt="",Dt!=null&&(lt=Dt.replace(_t,"$&/")+"/"),st(Et,P,lt,"",function(De){return De})):Et!=null&&(it(Et)&&(Et=H(Et,lt+(Et.key==null||C&&C.key===Et.key?"":(""+Et.key).replace(_t,"$&/")+"/")+Dt)),P.push(Et)),1;Dt=0;var At=at===""?".":at+":";if(B(C))for(var Ct=0;Ct<C.length;Ct++)at=C[Ct],wt=At+ft(at,Ct),Dt+=st(at,P,lt,wt,Et);else if(Ct=T(C),typeof Ct=="function")for(C=Ct.call(C),Ct=0;!(at=C.next()).done;)at=at.value,wt=At+ft(at,Ct++),Dt+=st(at,P,lt,wt,Et);else if(wt==="object"){if(typeof C.then=="function")return st(k(C),P,lt,at,Et);throw P=String(C),Error("Objects are not valid as a React child (found: "+(P==="[object Object]"?"object with keys {"+Object.keys(C).join(", ")+"}":P)+"). If you meant to render a collection of children, use an array instead.")}return Dt}function Y(C,P,lt){if(C==null)return C;var at=[],Et=0;return st(C,at,"","",function(wt){return P.call(lt,wt,Et++)}),at}function ht(C){if(C._status===-1){var P=C._result,lt=P();lt.then(function(at){(C._status===0||C._status===-1)&&(C._status=1,C._result=at,lt.status===void 0&&(lt.status="fulfilled",lt.value=at))},function(at){(C._status===0||C._status===-1)&&(C._status=2,C._result=at,lt.status===void 0&&(lt.status="rejected",lt.reason=at))}),C._status===-1&&(C._status=0,C._result=lt)}if(C._status===1)return C._result.default;throw C._result}var dt=typeof reportError=="function"?reportError:function(C){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){var P=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof C=="object"&&C!==null&&typeof C.message=="string"?String(C.message):String(C),error:C});if(!window.dispatchEvent(P))return}else if(typeof process=="object"&&typeof process.emit=="function"){process.emit("uncaughtException",C);return}console.error(C)};function Pt(C){var P=F.T,lt={};lt.types=P!==null?P.types:null,F.T=lt;try{var at=C(),Et=F.S;Et!==null&&Et(lt,at),typeof at=="object"&&at!==null&&typeof at.then=="function"&&at.then(z,dt)}catch(wt){dt(wt)}finally{P!==null&&lt.types!==null&&(P.types=lt.types),F.T=P}}function Jt(C){var P=F.T;if(P!==null){var lt=P.types;lt===null?P.types=[C]:lt.indexOf(C)===-1&&lt.push(C)}else Pt(Jt.bind(null,C))}var ue={map:Y,forEach:function(C,P,lt){Y(C,function(){P.apply(this,arguments)},lt)},count:function(C){var P=0;return Y(C,function(){P++}),P},toArray:function(C){return Y(C,function(P){return P})||[]},only:function(C){if(!it(C))throw Error("React.Children.only expected to receive a single React element child.");return C}};return he.Activity=m,he.Children=ue,he.Component=L,he.Fragment=i,he.Profiler=l,he.PureComponent=D,he.StrictMode=s,he.Suspense=p,he.ViewTransition=S,he.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=F,he.__COMPILER_RUNTIME={__proto__:null,c:function(C){return F.H.useMemoCache(C)}},he.addTransitionType=Jt,he.cache=function(C){return function(){return C.apply(null,arguments)}},he.cacheSignal=function(){return null},he.cloneElement=function(C,P,lt){if(C==null)throw Error("The argument must be a React element, but you passed "+C+".");var at=x({},C.props),Et=C.key;if(P!=null)for(wt in P.key!==void 0&&(Et=""+P.key),P)!N.call(P,wt)||wt==="key"||wt==="__self"||wt==="__source"||wt==="ref"&&P.ref===void 0||(at[wt]=P[wt]);var wt=arguments.length-2;if(wt===1)at.children=lt;else if(1<wt){for(var Dt=Array(wt),At=0;At<wt;At++)Dt[At]=arguments[At+2];at.children=Dt}return w(C.type,Et,at)},he.createContext=function(C){return C={$$typeof:h,_currentValue:C,_currentValue2:C,_threadCount:0,Provider:null,Consumer:null},C.Provider=C,C.Consumer={$$typeof:c,_context:C},C},he.createElement=function(C,P,lt){var at,Et={},wt=null;if(P!=null)for(at in P.key!==void 0&&(wt=""+P.key),P)N.call(P,at)&&at!=="key"&&at!=="__self"&&at!=="__source"&&(Et[at]=P[at]);var Dt=arguments.length-2;if(Dt===1)Et.children=lt;else if(1<Dt){for(var At=Array(Dt),Ct=0;Ct<Dt;Ct++)At[Ct]=arguments[Ct+2];Et.children=At}if(C&&C.defaultProps)for(at in Dt=C.defaultProps,Dt)Et[at]===void 0&&(Et[at]=Dt[at]);return w(C,wt,Et)},he.createRef=function(){return{current:null}},he.forwardRef=function(C){return{$$typeof:d,render:C}},he.isValidElement=it,he.lazy=function(C){return{$$typeof:y,_payload:{_status:-1,_result:C},_init:ht}},he.memo=function(C,P){return{$$typeof:g,type:C,compare:P===void 0?null:P}},he.startTransition=Pt,he.unstable_useCacheRefresh=function(){return F.H.useCacheRefresh()},he.use=function(C){return F.H.use(C)},he.useActionState=function(C,P,lt){return F.H.useActionState(C,P,lt)},he.useCallback=function(C,P){return F.H.useCallback(C,P)},he.useContext=function(C){return F.H.useContext(C)},he.useDebugValue=function(){},he.useDeferredValue=function(C,P){return F.H.useDeferredValue(C,P)},he.useEffect=function(C,P){return F.H.useEffect(C,P)},he.useEffectEvent=function(C){return F.H.useEffectEvent(C)},he.useId=function(){return F.H.useId()},he.useImperativeHandle=function(C,P,lt){return F.H.useImperativeHandle(C,P,lt)},he.useInsertionEffect=function(C,P){return F.H.useInsertionEffect(C,P)},he.useLayoutEffect=function(C,P){return F.H.useLayoutEffect(C,P)},he.useMemo=function(C,P){return F.H.useMemo(C,P)},he.useOptimistic=function(C,P){return F.H.useOptimistic(C,P)},he.useReducer=function(C,P,lt){return F.H.useReducer(C,P,lt)},he.useRef=function(C){return F.H.useRef(C)},he.useState=function(C){return F.H.useState(C)},he.useSyncExternalStore=function(C,P,lt){return F.H.useSyncExternalStore(C,P,lt)},he.useTransition=function(){return F.H.useTransition()},he.version="19.3.1",he}var Pv;function cm(){return Pv||(Pv=1,wd.exports=TE()),wd.exports}var Ee=cm(),Dd={exports:{}},Sl={},Ud={exports:{}},Nd={};/**
 * @license React
 * scheduler.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var zv;function bE(){return zv||(zv=1,(function(o){function e(k,st){var Y=k.length;k.push(st);t:for(;0<Y;){var ht=Y-1>>>1,dt=k[ht];if(0<l(dt,st))k[ht]=st,k[Y]=dt,Y=ht;else break t}}function i(k){return k.length===0?null:k[0]}function s(k){if(k.length===0)return null;var st=k[0],Y=k.pop();if(Y!==st){k[0]=Y;t:for(var ht=0,dt=k.length,Pt=dt>>>1;ht<Pt;){var Jt=2*(ht+1)-1,ue=k[Jt],C=Jt+1,P=k[C];if(0>l(ue,Y))C<dt&&0>l(P,ue)?(k[ht]=P,k[C]=Y,ht=C):(k[ht]=ue,k[Jt]=Y,ht=Jt);else if(C<dt&&0>l(P,Y))k[ht]=P,k[C]=Y,ht=C;else break t}}return st}function l(k,st){var Y=k.sortIndex-st.sortIndex;return Y!==0?Y:k.id-st.id}if(o.unstable_now=void 0,typeof performance=="object"&&typeof performance.now=="function"){var c=performance;o.unstable_now=function(){return c.now()}}else{var h=Date,d=h.now();o.unstable_now=function(){return h.now()-d}}var p=[],g=[],y=1,m=null,S=3,M=!1,T=!1,A=!1,x=!1,v=typeof setTimeout=="function"?setTimeout:null,L=typeof clearTimeout=="function"?clearTimeout:null,U=typeof setImmediate<"u"?setImmediate:null;function D(k){for(var st=i(g);st!==null;){if(st.callback===null)s(g);else if(st.startTime<=k)s(g),st.sortIndex=st.expirationTime,e(p,st);else break;st=i(g)}}function J(k){if(A=!1,D(k),!T)if(i(p)!==null)T=!0,B||(B=!0,it());else{var st=i(g);st!==null&&ft(J,st.startTime-k)}}var B=!1,z=-1,F=5,N=-1;function w(){return x?!0:!(o.unstable_now()-N<F)}function H(){if(x=!1,B){var k=o.unstable_now();N=k;var st=!0;try{t:{T=!1,A&&(A=!1,L(z),z=-1),M=!0;var Y=S;try{e:{for(D(k),m=i(p);m!==null&&!(m.expirationTime>k&&w());){var ht=m.callback;if(typeof ht=="function"){m.callback=null,S=m.priorityLevel;var dt=ht(m.expirationTime<=k);if(k=o.unstable_now(),typeof dt=="function"){m.callback=dt,D(k),st=!0;break e}m===i(p)&&s(p),D(k)}else s(p);m=i(p)}if(m!==null)st=!0;else{var Pt=i(g);Pt!==null&&ft(J,Pt.startTime-k),st=!1}}break t}finally{m=null,S=Y,M=!1}st=void 0}}finally{st?it():B=!1}}}var it;if(typeof U=="function")it=function(){U(H)};else if(typeof MessageChannel<"u"){var $=new MessageChannel,_t=$.port2;$.port1.onmessage=H,it=function(){_t.postMessage(null)}}else it=function(){v(H,0)};function ft(k,st){z=v(function(){k(o.unstable_now())},st)}o.unstable_IdlePriority=5,o.unstable_ImmediatePriority=1,o.unstable_LowPriority=4,o.unstable_NormalPriority=3,o.unstable_Profiling=null,o.unstable_UserBlockingPriority=2,o.unstable_cancelCallback=function(k){k.callback=null},o.unstable_forceFrameRate=function(k){0>k||125<k?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):F=0<k?Math.floor(1e3/k):5},o.unstable_getCurrentPriorityLevel=function(){return S},o.unstable_next=function(k){switch(S){case 1:case 2:case 3:var st=3;break;default:st=S}var Y=S;S=st;try{return k()}finally{S=Y}},o.unstable_requestPaint=function(){x=!0},o.unstable_runWithPriority=function(k,st){switch(k){case 1:case 2:case 3:case 4:case 5:break;default:k=3}var Y=S;S=k;try{return st()}finally{S=Y}},o.unstable_scheduleCallback=function(k,st,Y){var ht=o.unstable_now();switch(typeof Y=="object"&&Y!==null?(Y=Y.delay,Y=typeof Y=="number"&&0<Y?ht+Y:ht):Y=ht,k){case 1:var dt=-1;break;case 2:dt=250;break;case 5:dt=1073741823;break;case 4:dt=1e4;break;default:dt=5e3}return dt=Y+dt,k={id:y++,callback:st,priorityLevel:k,startTime:Y,expirationTime:dt,sortIndex:-1},Y>ht?(k.sortIndex=Y,e(g,k),i(p)===null&&k===i(g)&&(A?(L(z),z=-1):A=!0,ft(J,Y-ht))):(k.sortIndex=dt,e(p,k),T||M||(T=!0,B||(B=!0,it()))),k},o.unstable_shouldYield=w,o.unstable_wrapCallback=function(k){var st=S;return function(){var Y=S;S=st;try{return k.apply(this,arguments)}finally{S=Y}}}})(Nd)),Nd}var Iv;function AE(){return Iv||(Iv=1,Ud.exports=bE()),Ud.exports}var Ld={exports:{}},On={};/**
 * @license React
 * react-dom.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Bv;function RE(){if(Bv)return On;Bv=1;var o=cm();function e(y){var m="https://react.dev/errors/"+y;if(1<arguments.length){m+="?args[]="+encodeURIComponent(arguments[1]);for(var S=2;S<arguments.length;S++)m+="&args[]="+encodeURIComponent(arguments[S])}return"Minified React error #"+y+"; visit "+m+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function i(){}var s={d:{f:i,r:function(){throw Error(e(522))},D:i,C:i,L:i,m:i,X:i,S:i,M:i},p:0,findDOMNode:null},l=Symbol.for("react.portal"),c=Symbol.for("react.recoverable"),h=Symbol.for("react.optimistic_key");function d(y,m,S){var M=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:l,key:M==null?null:M===h?h:""+M,children:y,containerInfo:m,implementation:S}}var p=o.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;function g(y,m){if(y==="font")return"";if(typeof m=="string")return m==="use-credentials"?m:""}return On.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=s,On.browser=function(y){return{$$typeof:c,_reason:y}},On.createPortal=function(y,m){var S=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!m||m.nodeType!==1&&m.nodeType!==9&&m.nodeType!==11)throw Error(e(299));return d(y,m,null,S)},On.flushSync=function(y){var m=p.T,S=s.p;try{if(p.T=null,s.p=2,y)return y()}finally{p.T=m,s.p=S,s.d.f()}},On.preconnect=function(y,m){typeof y=="string"&&(m?(m=m.crossOrigin,m=typeof m=="string"?m==="use-credentials"?m:"":void 0):m=null,s.d.C(y,m))},On.prefetchDNS=function(y){typeof y=="string"&&s.d.D(y)},On.preinit=function(y,m){if(typeof y=="string"&&m&&typeof m.as=="string"){var S=m.as,M=g(S,m.crossOrigin),T=typeof m.integrity=="string"?m.integrity:void 0,A=typeof m.fetchPriority=="string"?m.fetchPriority:void 0;S==="style"?s.d.S(y,typeof m.precedence=="string"?m.precedence:void 0,{crossOrigin:M,integrity:T,fetchPriority:A}):S==="script"&&s.d.X(y,{crossOrigin:M,integrity:T,fetchPriority:A,nonce:typeof m.nonce=="string"?m.nonce:void 0})}},On.preinitModule=function(y,m){if(typeof y=="string")if(typeof m=="object"&&m!==null){if(m.as==null||m.as==="script"){var S=g(m.as,m.crossOrigin);s.d.M(y,{crossOrigin:S,integrity:typeof m.integrity=="string"?m.integrity:void 0,nonce:typeof m.nonce=="string"?m.nonce:void 0,fetchPriority:typeof m.fetchPriority=="string"?m.fetchPriority:void 0})}}else m==null&&s.d.M(y)},On.preload=function(y,m){if(typeof y=="string"&&typeof m=="object"&&m!==null&&typeof m.as=="string"){var S=m.as,M=g(S,m.crossOrigin);s.d.L(y,S,{crossOrigin:M,integrity:typeof m.integrity=="string"?m.integrity:void 0,nonce:typeof m.nonce=="string"?m.nonce:void 0,type:typeof m.type=="string"?m.type:void 0,fetchPriority:typeof m.fetchPriority=="string"?m.fetchPriority:void 0,referrerPolicy:typeof m.referrerPolicy=="string"?m.referrerPolicy:void 0,imageSrcSet:typeof m.imageSrcSet=="string"?m.imageSrcSet:void 0,imageSizes:typeof m.imageSizes=="string"?m.imageSizes:void 0,media:typeof m.media=="string"?m.media:void 0})}},On.preloadModule=function(y,m){if(typeof y=="string")if(m){var S=g(m.as,m.crossOrigin);s.d.m(y,{as:typeof m.as=="string"&&m.as!=="script"?m.as:void 0,crossOrigin:S,integrity:typeof m.integrity=="string"?m.integrity:void 0,nonce:typeof m.nonce=="string"?m.nonce:void 0,fetchPriority:typeof m.fetchPriority=="string"?m.fetchPriority:void 0})}else s.d.m(y)},On.requestFormReset=function(y){s.d.r(y)},On.unstable_batchedUpdates=function(y,m){return y(m)},On.useFormState=function(y,m,S){return p.H.useFormState(y,m,S)},On.useFormStatus=function(){return p.H.useHostTransitionStatus()},On.version="19.3.1",On}var Fv;function CE(){if(Fv)return Ld.exports;Fv=1;function o(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(o)}catch(e){console.error(e)}}return o(),Ld.exports=RE(),Ld.exports}/**
 * @license React
 * react-dom-client.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Hv;function wE(){if(Hv)return Sl;Hv=1;var o=AE(),e=cm(),i=CE();function s(t){var n="https://react.dev/errors/"+t;if(1<arguments.length){n+="?args[]="+encodeURIComponent(arguments[1]);for(var a=2;a<arguments.length;a++)n+="&args[]="+encodeURIComponent(arguments[a])}return"Minified React error #"+t+"; visit "+n+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function l(t){return!(!t||t.nodeType!==1&&t.nodeType!==9&&t.nodeType!==11)}function c(t){for(var n=t,a=n;a&&!a.alternate;)n=a,(n.flags&4098)!==0&&(t=n.return),a=n.return;for(;n.return;)n=n.return;return n.tag===3?t:null}function h(t){if(t.tag===13){var n=t.memoizedState;if(n===null&&(t=t.alternate,t!==null&&(n=t.memoizedState)),n!==null)return n.dehydrated}return null}function d(t){if(t.tag===31){var n=t.memoizedState;if(n===null&&(t=t.alternate,t!==null&&(n=t.memoizedState)),n!==null)return n.dehydrated}return null}function p(t){if(c(t)!==t)throw Error(s(188))}function g(t){var n=t.alternate;if(!n){if(n=c(t),n===null)throw Error(s(188));return n!==t?null:t}for(var a=t,r=n;;){var u=a.return;if(u===null)break;var f=u.alternate;if(f===null){if(r=u.return,r!==null){a=r;continue}break}if(u.child===f.child){for(f=u.child;f;){if(f===a)return p(u),t;if(f===r)return p(u),n;f=f.sibling}throw Error(s(188))}if(a.return!==r.return)a=u,r=f;else{for(var _=!1,E=u.child;E;){if(E===a){_=!0,a=u,r=f;break}if(E===r){_=!0,r=u,a=f;break}E=E.sibling}if(!_){for(E=f.child;E;){if(E===a){_=!0,a=f,r=u;break}if(E===r){_=!0,r=f,a=u;break}E=E.sibling}if(!_)throw Error(s(189))}}if(a.alternate!==r)throw Error(s(190))}if(a.tag!==3)throw Error(s(188));return a.stateNode.current===a?t:n}function y(t){var n=t.tag;if(n===5||n===26||n===27||n===6)return t;for(t=t.child;t!==null;){if(n=y(t),n!==null)return n;t=t.sibling}return null}function m(t,n,a,r,u,f){for(;t!==null;){if((t.tag===5||t.tag===27||t.tag===6)&&a(t,r,u,f)||(t.tag!==22||t.memoizedState===null)&&(n||t.tag!==5&&t.tag!==27)&&m(t.child,n,a,r,u,f))return!0;t=t.sibling}return!1}function S(t){for(t=t.return;t!==null;){if(t.tag===3||t.tag===5||t.tag===27)return t;t=t.return}return null}function M(t){var n=!1;for(t=t.return;t!==null&&(t.tag===4&&(n=!0),!(t.tag===3||t.tag===5||t.tag===27));)t=t.return;return n}function T(t){var n=[null,null],a=S(t);return a===null||A(n,t,a.child,{foundSelf:!1}),n}function A(t,n,a,r){for(;a!==null;){if(a===n)r.foundSelf=!0;else if(a.tag===5||a.tag===27||a.tag===6){if(r.foundSelf)return t[1]=a,!0;t[0]=a}else if((a.tag!==22||a.memoizedState===null)&&A(t,n,a.child,r))return!0;a=a.sibling}return!1}function x(t){switch(t.tag){case 5:case 27:case 6:return t.stateNode;case 3:return t.stateNode.containerInfo;default:throw Error(s(559))}}var v=null,L=null;function U(t,n,a){return t===a?!0:t===n?(v=t,!0):!1}function D(t,n,a){return t===a?(L=t,!1):t===n?(L!==null&&(v=t),!0):!1}function J(t){if(t===null)return null;do t=t===null?null:t.return;while(t&&t.tag!==5&&t.tag!==27&&t.tag!==3);return t||null}function B(t,n,a){for(var r=0,u=t;u;u=a(u))r++;u=0;for(var f=n;f;f=a(f))u++;for(;0<r-u;)t=a(t),r--;for(;0<u-r;)n=a(n),u--;for(;r--;){if(t===n||n!==null&&t===n.alternate)return t;t=a(t),n=a(n)}return null}var z=Object.assign,F=Symbol.for("react.element"),N=Symbol.for("react.transitional.element"),w=Symbol.for("react.portal"),H=Symbol.for("react.fragment"),it=Symbol.for("react.strict_mode"),$=Symbol.for("react.profiler"),_t=Symbol.for("react.consumer"),ft=Symbol.for("react.context"),k=Symbol.for("react.forward_ref"),st=Symbol.for("react.suspense"),Y=Symbol.for("react.suspense_list"),ht=Symbol.for("react.memo"),dt=Symbol.for("react.lazy"),Pt=Symbol.for("react.activity"),Jt=Symbol.for("react.legacy_hidden"),ue=Symbol.for("react.memo_cache_sentinel"),C=Symbol.for("react.view_transition"),P=Symbol.for("react.recoverable"),lt=Symbol.iterator;function at(t){return t===null||typeof t!="object"?null:(t=lt&&t[lt]||t["@@iterator"],typeof t=="function"?t:null)}var Et=Symbol.for("react.client.reference");function wt(t){if(t==null)return null;if(typeof t=="function")return t.$$typeof===Et?null:t.displayName||t.name||null;if(typeof t=="string")return t;switch(t){case H:return"Fragment";case $:return"Profiler";case it:return"StrictMode";case st:return"Suspense";case Y:return"SuspenseList";case Pt:return"Activity";case C:return"ViewTransition"}if(typeof t=="object")switch(t.$$typeof){case w:return"Portal";case ft:return t.displayName||"Context";case _t:return(t._context.displayName||"Context")+".Consumer";case k:var n=t.render;return t=t.displayName,t||(t=n.displayName||n.name||"",t=t!==""?"ForwardRef("+t+")":"ForwardRef"),t;case ht:return n=t.displayName||null,n!==null?n:wt(t.type)||"Memo";case dt:n=t._payload,t=t._init;try{return wt(t(n))}catch{}}return null}var Dt=Array.isArray,At=e.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,Ct=i.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,De={pending:!1,data:null,method:null,action:null},K=[],an=-1;function oe(t){return{current:t}}function ae(t){0>an||(t.current=K[an],K[an]=null,an--)}function Nt(t,n){an++,K[an]=t.current,t.current=n}var Se=oe(null),qt=oe(null),O=oe(null),b=oe(null);function nt(t,n){switch(Nt(O,n),Nt(qt,t),Nt(Se,null),n.nodeType){case 9:case 11:t=(t=n.documentElement)&&(t=t.namespaceURI)?G0(t):0;break;default:if(t=n.tagName,n=n.namespaceURI)n=G0(n),t=V0(n,t);else switch(t){case"svg":t=1;break;case"math":t=2;break;default:t=0}}ae(Se),Nt(Se,t)}function vt(){ae(Se),ae(qt),ae(O)}function xt(t){var n=t.memoizedState;n!==null&&(Wr._currentValue=n.memoizedState,Nt(b,t)),n=Se.current;var a=V0(n,t.type);n!==a&&(Nt(qt,t),Nt(Se,a))}function mt(t){qt.current===t&&(ae(Se),ae(qt)),b.current===t&&(ae(b),Wr._currentValue=De)}var Wt,zt;function It(t){if(Wt===void 0)try{throw Error()}catch(a){var n=a.stack.trim().match(/\n( *(at )?)/);Wt=n&&n[1]||"",zt=-1<a.stack.indexOf(`
    at`)?" (<anonymous>)":-1<a.stack.indexOf("@")?"@unknown:0:0":""}return`
`+Wt+t+zt}var fe=!1;function Tt(t,n){if(!t||fe)return"";fe=!0;var a=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{var r={DetermineComponentFrameRoot:function(){try{if(n){var gt=function(){throw Error()};if(Object.defineProperty(gt.prototype,"props",{set:function(){throw Error()}}),typeof Reflect=="object"&&Reflect.construct){try{Reflect.construct(gt,[])}catch(Ut){var q=Ut}Reflect.construct(t,[],gt)}else{try{gt.call()}catch(Ut){q=Ut}gt=!1;try{var et=Object.getOwnPropertyDescriptor(t.prototype,"props");Object.defineProperty(t.prototype,"props",{configurable:!0,set:function(){throw Error()}}),gt=!0,new t}finally{gt&&(et!==void 0?Object.defineProperty(t.prototype,"props",et):delete t.prototype.props)}}}else{try{throw Error()}catch(Ut){q=Ut}(gt=t())&&typeof gt.catch=="function"&&gt.catch(function(){})}}catch(Ut){if(Ut&&q&&typeof Ut.stack=="string")return[Ut.stack,q.stack]}return[null,null]}};r.DetermineComponentFrameRoot.displayName="DetermineComponentFrameRoot";var u=Object.getOwnPropertyDescriptor(r.DetermineComponentFrameRoot,"name");u&&u.configurable&&Object.defineProperty(r.DetermineComponentFrameRoot,"name",{value:"DetermineComponentFrameRoot"});var f=r.DetermineComponentFrameRoot(),_=f[0],E=f[1];if(_&&E){var I=_.split(`
`),Z=E.split(`
`);for(u=r=0;r<I.length&&!I[r].includes("DetermineComponentFrameRoot");)r++;for(;u<Z.length&&!Z[u].includes("DetermineComponentFrameRoot");)u++;if(r===I.length||u===Z.length)for(r=I.length-1,u=Z.length-1;1<=r&&0<=u&&I[r]!==Z[u];)u--;for(;1<=r&&0<=u;r--,u--)if(I[r]!==Z[u]){if(r!==1||u!==1)do if(r--,u--,0>u||I[r]!==Z[u]){var rt=`
`+I[r].replace(" at new "," at ");return t.displayName&&rt.includes("<anonymous>")&&(rt=rt.replace("<anonymous>",t.displayName)),rt}while(1<=r&&0<=u);break}}}finally{fe=!1,Error.prepareStackTrace=a}return(a=t?t.displayName||t.name:"")?It(a):""}function Vt(t,n){switch(t.tag){case 26:case 27:case 5:return It(t.type);case 16:return It("Lazy");case 13:return t.child!==n&&n!==null?It("Suspense Fallback"):It("Suspense");case 19:return It("SuspenseList");case 0:case 15:return Tt(t.type,!1);case 11:return Tt(t.type.render,!1);case 1:return Tt(t.type,!0);case 31:return It("Activity");case 30:return It("ViewTransition");default:return""}}function ne(t){try{var n="",a=null;do n+=Vt(t,a),a=t,t=t.return;while(t);return n}catch(r){return`
Error generating stack: `+r.message+`
`+r.stack}}var re=Object.prototype.hasOwnProperty,Xt=o.unstable_scheduleCallback,me=o.unstable_cancelCallback,de=o.unstable_shouldYield,Be=o.unstable_requestPaint,V=o.unstable_now,Lt=o.unstable_getCurrentPriorityLevel,ct=o.unstable_ImmediatePriority,yt=o.unstable_UserBlockingPriority,Ot=o.unstable_NormalPriority,Bt=o.unstable_LowPriority,ce=o.unstable_IdlePriority,Ze=o.log,on=o.unstable_setDisableYieldValue,Te=null,ke=null;function ln(t){if(typeof Ze=="function"&&on(t),ke&&typeof ke.setStrictMode=="function")try{ke.setStrictMode(Te,t)}catch{}}var hn=Math.clz32?Math.clz32:St,Rs=Math.log,Ei=Math.LN2;function St(t){return t>>>=0,t===0?32:31-(Rs(t)/Ei|0)|0}var Mt=256,kt=262144,jt=4194304;function Ue(t){var n=t&42;if(n!==0)return n;switch(t&-t){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:return 64;case 128:return 128;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:return t&-t;case 262144:case 524288:case 1048576:case 2097152:return t&3932160;case 4194304:case 8388608:case 16777216:case 33554432:return t&62914560;case 67108864:return 67108864;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 0;default:return t}}function un(t,n,a){var r=t.pendingLanes;if(r===0)return 0;var u=0,f=t.suspendedLanes,_=t.pingedLanes;t=t.warmLanes;var E=r&134217727;return E!==0?(r=E&~f,r!==0?u=Ue(r):(_&=E,_!==0?u=Ue(_):a||(a=E&~t,a!==0&&(u=Ue(a))))):(E=r&~f,E!==0?u=Ue(E):_!==0?u=Ue(_):a||(a=r&~t,a!==0&&(u=Ue(a)))),u===0?0:n!==0&&n!==u&&(n&f)===0&&(f=u&-u,a=n&-n,f>=a||f===32&&(a&4194048)!==0)?n:u}function zn(t,n){return(t.pendingLanes&~(t.suspendedLanes&~t.pingedLanes)&n)===0}function ei(t,n){(n&8)!==0&&(n|=n&32);var a=t.entangledLanes;if(a!==0)for(t=t.entanglements,a&=n;0<a;){var r=31-hn(a),u=1<<r;n|=t[r],a&=~u}return n}function Ki(t,n){switch(t){case 1:case 2:case 4:case 8:case 64:return n+250;case 16:case 32:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return n+5e3;case 4194304:case 8388608:case 16777216:case 33554432:return-1;case 67108864:case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function Ti(){var t=jt;return jt<<=1,(jt&62914560)===0&&(jt=4194304),t}function Fa(t){for(var n=[],a=0;31>a;a++)n.push(t);return n}function R(t,n){t.pendingLanes|=n,n!==268435456&&(t.suspendedLanes=0,t.pingedLanes=0,t.warmLanes=0)}function W(t,n,a,r,u,f){var _=t.pendingLanes;t.pendingLanes=a,t.suspendedLanes=0,t.pingedLanes=0,t.warmLanes=0,t.expiredLanes&=a,t.entangledLanes&=a,t.errorRecoveryDisabledLanes&=a,t.shellSuspendCounter=0;var E=t.entanglements,I=t.expirationTimes,Z=t.hiddenUpdates;for(a=_&~a;0<a;){var rt=31-hn(a),gt=1<<rt;E[rt]=0,I[rt]=-1;var q=Z[rt];if(q!==null)for(Z[rt]=null,rt=0;rt<q.length;rt++){var et=q[rt];et!==null&&(et.lane&=-536870913)}a&=~gt}r!==0&&ot(t,r,0),f!==0&&u===0&&t.tag!==0&&(t.suspendedLanes|=f&~(_&~n))}function ot(t,n,a){t.pendingLanes|=n,t.suspendedLanes&=~n;var r=31-hn(n);t.entangledLanes|=n,t.entanglements[r]=t.entanglements[r]|1073741824|a&261930}function ut(t,n){var a=t.entangledLanes|=n;for(t=t.entanglements;a;){var r=31-hn(a),u=1<<r;u&n|t[r]&n&&(t[r]|=n),a&=~u}}function Q(t,n){var a=n&-n;return a=(a&42)!==0?1:Rt(a),(a&(t.suspendedLanes|n))!==0?0:a}function Rt(t){switch(t){case 2:t=1;break;case 8:t=4;break;case 32:t=16;break;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:t=128;break;case 268435456:t=134217728;break;default:t=0}return t}function Ht(t){return t&=-t,2<t?8<t?(t&134217727)!==0?32:268435456:8:2}function $t(){var t=Ct.p;return t!==0?t:(t=window.event,t===void 0?32:bv(t.type))}function te(t,n){var a=Ct.p;try{return Ct.p=t,n()}finally{Ct.p=a}}var se=Math.random().toString(36).slice(2),ee="__reactFiber$"+se,Gt="__reactProps$"+se,xe="__reactContainer$"+se,He="__reactEvents$"+se,Ke="__reactListeners$"+se,In="__reactHandles$"+se,Le="__reactResources$"+se,Qt="__reactMarker$"+se,ni="__reactLoad$"+se;function we(t){delete t[ee],delete t[Gt],delete t[Ke],delete t[In]}function vn(t){var n;if(n=t[ee])return n;for(var a=t.parentNode;a;){if(n=a[xe]||a[ee]){if(a=n.alternate,n.child!==null||a!==null&&a.child!==null)for(t=sv(t);t!==null;){if(a=t[ee])return a;t=sv(t)}return n}t=a,a=t.parentNode}return null}function fi(t){if(t=t[ee]||t[xe]){var n=t.tag;if(n===5||n===6||n===13||n===31||n===26||n===27||n===3)return t}return null}function yn(t){var n=t.tag;if(n===5||n===26||n===27||n===6)return t.stateNode;throw Error(s(33))}function bi(t){var n=t[Le];return n||(n=t[Le]={hoistableStyles:new Map,hoistableScripts:new Map}),n}function pe(t){t[Qt]=!0}function hi(t){t[ni]=void 0}var Ha=new Set,Yn={};function Bn(t,n){qn(t,n),qn(t+"Capture",n)}function qn(t,n){for(Yn[t]=n,t=0;t<n.length;t++)Ha.add(n[t])}var Gl=RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"),bm={},Am={};function GS(t){return re.call(Am,t)?!0:re.call(bm,t)?!1:Gl.test(t)?Am[t]=!0:(bm[t]=!0,!1)}var Pe=!1;function Rm(){var t=Pe;return Pe=!1,t}function Vl(t,n,a){if(GS(n))if(a===null)t.removeAttribute(n);else{switch(typeof a){case"undefined":case"function":case"symbol":t.removeAttribute(n);return;case"boolean":var r=n.toLowerCase().slice(0,5);if(r!=="data-"&&r!=="aria-"){t.removeAttribute(n);return}}t.setAttribute(n,a)}}function Xl(t,n,a){if(a===null)t.removeAttribute(n);else{switch(typeof a){case"undefined":case"function":case"symbol":case"boolean":t.removeAttribute(n);return}t.setAttribute(n,a)}}function fa(t,n,a,r){if(r===null)t.removeAttribute(a);else{switch(typeof r){case"undefined":case"function":case"symbol":case"boolean":t.removeAttribute(a);return}t.setAttributeNS(n,a,r)}}function di(t){switch(typeof t){case"bigint":case"boolean":case"number":case"string":case"undefined":return t;case"object":return t;default:return""}}function Cm(t){var n=t.type;return(t=t.nodeName)&&t.toLowerCase()==="input"&&(n==="checkbox"||n==="radio")}function VS(t,n,a){var r=Object.getOwnPropertyDescriptor(t.constructor.prototype,n);if(!t.hasOwnProperty(n)&&typeof r<"u"&&typeof r.get=="function"&&typeof r.set=="function"){var u=r.get,f=r.set;return Object.defineProperty(t,n,{configurable:!0,get:function(){return u.call(this)},set:function(_){a=""+_,f.call(this,_)}}),Object.defineProperty(t,n,{enumerable:r.enumerable}),{getValue:function(){return a},setValue:function(_){a=""+_},stopTracking:function(){t._valueTracker=null,delete t[n]}}}}function af(t){if(!t._valueTracker){var n=Cm(t)?"checked":"value";t._valueTracker=VS(t,n,""+t[n])}}function wm(t){if(!t)return!1;var n=t._valueTracker;if(!n)return!0;var a=n.getValue(),r="";return t&&(r=Cm(t)?t.checked?"true":"false":t.value),t=r,t!==a?(n.setValue(t),!0):!1}var XS=/[\n"\\]/g;function Ai(t){return t.replace(XS,function(n){return"\\"+n.charCodeAt(0).toString(16)+" "})}function sf(t,n,a,r,u,f,_,E){t.name="",_!=null&&typeof _!="function"&&typeof _!="symbol"&&typeof _!="boolean"?t.type=_:t.removeAttribute("type"),n!=null?_==="number"?(n===0&&t.value===""||t.value!=n)&&(t.value=""+di(n)):t.value!==""+di(n)&&(t.value=""+di(n)):_!=="submit"&&_!=="reset"||t.removeAttribute("value"),n!=null?_==="number"&&t.value==n?rf(t,di(t.value)):rf(t,di(n)):a!=null?rf(t,di(a)):r!=null&&t.removeAttribute("value"),u==null&&f!=null&&(t.defaultChecked=!!f),u!=null&&(t.checked=u&&typeof u!="function"&&typeof u!="symbol"),E!=null&&typeof E!="function"&&typeof E!="symbol"&&typeof E!="boolean"?t.name=""+di(E):t.removeAttribute("name")}function Dm(t,n,a,r,u,f,_,E){if(f!=null&&typeof f!="function"&&typeof f!="symbol"&&typeof f!="boolean"&&(t.type=f),n!=null||a!=null){if(!(f!=="submit"&&f!=="reset"||n!=null)){af(t);return}a=a!=null?""+di(a):"",n=n!=null?""+di(n):a,E||n===t.value||(t.value=n),t.defaultValue=n}r=r??u,r=typeof r!="function"&&typeof r!="symbol"&&!!r,t.checked=E?t.checked:!!r,t.defaultChecked=!!r,_!=null&&typeof _!="function"&&typeof _!="symbol"&&typeof _!="boolean"&&(t.name=_),af(t)}function rf(t,n){t.defaultValue!==""+n&&(t.defaultValue=""+n)}function fr(t,n,a,r){if(t=t.options,n){n={};for(var u=0;u<a.length;u++)n["$"+a[u]]=!0;for(a=0;a<t.length;a++)u=n.hasOwnProperty("$"+t[a].value),t[a].selected!==u&&(t[a].selected=u),u&&r&&(t[a].defaultSelected=!0)}else{for(a=""+di(a),n=null,u=0;u<t.length;u++){if(t[u].value===a){t[u].selected=!0,r&&(t[u].defaultSelected=!0);return}n!==null||t[u].disabled||(n=t[u])}n!==null&&(n.selected=!0)}}function Um(t,n,a){if(n!=null&&(n=""+di(n),n!==t.value&&(t.value=n),a==null)){t.defaultValue!==n&&(t.defaultValue=n);return}t.defaultValue=a!=null?""+di(a):""}function Nm(t,n,a,r){if(n==null){if(r!=null){if(a!=null)throw Error(s(92));if(Dt(r)){if(1<r.length)throw Error(s(93));r=r[0]}a=r}a==null&&(a=""),n=a}a=di(n),t.defaultValue=a,r=t.textContent,r===a&&r!==""&&r!==null&&(t.value=r),af(t)}function hr(t,n){if(n){var a=t.firstChild;if(a&&a===t.lastChild&&a.nodeType===3){a.nodeValue=n;return}}t.textContent=n}var kS=new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));function Lm(t,n,a){var r=n.indexOf("--")===0;a==null||typeof a=="boolean"||a===""?r?t.setProperty(n,""):n==="float"?t.cssFloat="":t[n]="":r?t.setProperty(n,a):typeof a!="number"||a===0||kS.has(n)?n==="float"?t.cssFloat=a:t[n]=(""+a).trim():t[n]=a+"px"}function Om(t,n,a){if(n!=null&&typeof n!="object")throw Error(s(62));if(t=t.style,a!=null){for(var r in a)!a.hasOwnProperty(r)||n!=null&&n.hasOwnProperty(r)||(r.indexOf("--")===0?t.setProperty(r,""):r==="float"?t.cssFloat="":t[r]="",Pe=!0);for(var u in n)r=n[u],n.hasOwnProperty(u)&&a[u]!==r&&(Lm(t,u,r),Pe=!0)}else for(var f in n)n.hasOwnProperty(f)&&Lm(t,f,n[f])}function of(t){if(t.indexOf("-")===-1)return!1;switch(t){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}var YS=new Map([["acceptCharset","accept-charset"],["htmlFor","for"],["httpEquiv","http-equiv"],["crossOrigin","crossorigin"],["accentHeight","accent-height"],["alignmentBaseline","alignment-baseline"],["arabicForm","arabic-form"],["baselineShift","baseline-shift"],["capHeight","cap-height"],["clipPath","clip-path"],["clipRule","clip-rule"],["colorInterpolation","color-interpolation"],["colorInterpolationFilters","color-interpolation-filters"],["colorProfile","color-profile"],["colorRendering","color-rendering"],["dominantBaseline","dominant-baseline"],["enableBackground","enable-background"],["fillOpacity","fill-opacity"],["fillRule","fill-rule"],["floodColor","flood-color"],["floodOpacity","flood-opacity"],["fontFamily","font-family"],["fontSize","font-size"],["fontSizeAdjust","font-size-adjust"],["fontStretch","font-stretch"],["fontStyle","font-style"],["fontVariant","font-variant"],["fontWeight","font-weight"],["glyphName","glyph-name"],["glyphOrientationHorizontal","glyph-orientation-horizontal"],["glyphOrientationVertical","glyph-orientation-vertical"],["horizAdvX","horiz-adv-x"],["horizOriginX","horiz-origin-x"],["imageRendering","image-rendering"],["letterSpacing","letter-spacing"],["lightingColor","lighting-color"],["markerEnd","marker-end"],["markerMid","marker-mid"],["markerStart","marker-start"],["maskType","mask-type"],["overlinePosition","overline-position"],["overlineThickness","overline-thickness"],["paintOrder","paint-order"],["panose-1","panose-1"],["pointerEvents","pointer-events"],["renderingIntent","rendering-intent"],["shapeRendering","shape-rendering"],["stopColor","stop-color"],["stopOpacity","stop-opacity"],["strikethroughPosition","strikethrough-position"],["strikethroughThickness","strikethrough-thickness"],["strokeDasharray","stroke-dasharray"],["strokeDashoffset","stroke-dashoffset"],["strokeLinecap","stroke-linecap"],["strokeLinejoin","stroke-linejoin"],["strokeMiterlimit","stroke-miterlimit"],["strokeOpacity","stroke-opacity"],["strokeWidth","stroke-width"],["textAnchor","text-anchor"],["textDecoration","text-decoration"],["textRendering","text-rendering"],["transformOrigin","transform-origin"],["underlinePosition","underline-position"],["underlineThickness","underline-thickness"],["unicodeBidi","unicode-bidi"],["unicodeRange","unicode-range"],["unitsPerEm","units-per-em"],["vAlphabetic","v-alphabetic"],["vHanging","v-hanging"],["vIdeographic","v-ideographic"],["vMathematical","v-mathematical"],["vectorEffect","vector-effect"],["vertAdvY","vert-adv-y"],["vertOriginX","vert-origin-x"],["vertOriginY","vert-origin-y"],["wordSpacing","word-spacing"],["writingMode","writing-mode"],["xmlnsXlink","xmlns:xlink"],["xHeight","x-height"]]),qS=/^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;function kl(t){return qS.test(""+t)?"javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')":t}function Qi(){}var lf=null;function uf(t){return t=t.target||t.srcElement||window,t.correspondingUseElement&&(t=t.correspondingUseElement),t.nodeType===3?t.parentNode:t}var dr=null,pr=null;function Pm(t){var n=fi(t);if(n&&(t=n.stateNode)){var a=t[Gt]||null;t:switch(t=n.stateNode,n.type){case"input":if(sf(t,a.value,a.defaultValue,a.defaultValue,a.checked,a.defaultChecked,a.type,a.name),n=a.name,a.type==="radio"&&n!=null){for(a=t;a.parentNode;)a=a.parentNode;for(a=a.querySelectorAll('input[name="'+Ai(""+n)+'"][type="radio"]'),n=0;n<a.length;n++){var r=a[n];if(r!==t&&r.form===t.form){var u=r[Gt]||null;if(!u)throw Error(s(90));sf(r,u.value,u.defaultValue,u.defaultValue,u.checked,u.defaultChecked,u.type,u.name)}}for(n=0;n<a.length;n++)r=a[n],r.form===t.form&&wm(r)}break t;case"textarea":Um(t,a.value,a.defaultValue);break t;case"select":n=a.value,n!=null&&fr(t,!!a.multiple,n,!1)}}}var cf=!1;function zm(t,n,a){if(cf)return t(n,a);cf=!0;try{var r=t(n);return r}finally{if(cf=!1,(dr!==null||pr!==null)&&(ku(),dr&&(n=dr,t=pr,pr=dr=null,Pm(n),t)))for(n=0;n<t.length;n++)Pm(t[n])}}function Uo(t,n){var a=t.stateNode;if(a===null)return null;var r=a[Gt]||null;if(r===null)return null;a=r[n];t:switch(n){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(r=!r.disabled)||(t=t.type,r=!(t==="button"||t==="input"||t==="select"||t==="textarea")),t=!r;break t;default:t=!1}if(t)return null;if(a&&typeof a!="function")throw Error(s(231,n,typeof a));return a}var ha=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),ff=!1;if(ha)try{var No={};Object.defineProperty(No,"passive",{get:function(){ff=!0}}),window.addEventListener("test",No,No),window.removeEventListener("test",No,No)}catch{ff=!1}var Ga=null,hf=null,Yl=null;function Im(){if(Yl)return Yl;var t,n=hf,a=n.length,r,u="value"in Ga?Ga.value:Ga.textContent,f=u.length;for(t=0;t<a&&n[t]===u[t];t++);var _=a-t;for(r=1;r<=_&&n[a-r]===u[f-r];r++);return Yl=u.slice(t,1<r?1-r:void 0)}function ql(t){var n=t.keyCode;return"charCode"in t?(t=t.charCode,t===0&&n===13&&(t=13)):t=n,t===10&&(t=13),32<=t||t===13?t:0}function Wl(){return!0}function Bm(){return!1}function Wn(t){function n(a,r,u,f,_){this._reactName=a,this._targetInst=u,this.type=r,this.nativeEvent=f,this.target=_,this.currentTarget=null;for(var E in t)t.hasOwnProperty(E)&&(a=t[E],this[E]=a?a(f):f[E]);return this.isDefaultPrevented=(f.defaultPrevented!=null?f.defaultPrevented:f.returnValue===!1)?Wl:Bm,this.isPropagationStopped=Bm,this}return z(n.prototype,{preventDefault:function(){this.defaultPrevented=!0;var a=this.nativeEvent;a&&(a.preventDefault?a.preventDefault():typeof a.returnValue!="unknown"&&(a.returnValue=!1),this.isDefaultPrevented=Wl)},stopPropagation:function(){var a=this.nativeEvent;a&&(a.stopPropagation?a.stopPropagation():typeof a.cancelBubble!="unknown"&&(a.cancelBubble=!0),this.isPropagationStopped=Wl)},persist:function(){},isPersistent:Wl}),n}var Va={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(t){return t.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},jl=Wn(Va),Lo=z({},Va,{view:0,detail:0}),WS=Wn(Lo),df,pf,Oo,Zl=z({},Lo,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:gf,button:0,buttons:0,relatedTarget:function(t){return t.relatedTarget===void 0?t.fromElement===t.srcElement?t.toElement:t.fromElement:t.relatedTarget},movementX:function(t){return"movementX"in t?t.movementX:(t!==Oo&&(Oo&&t.type==="mousemove"?(df=t.screenX-Oo.screenX,pf=t.screenY-Oo.screenY):pf=df=0,Oo=t),df)},movementY:function(t){return"movementY"in t?t.movementY:pf}}),Fm=Wn(Zl),jS=z({},Zl,{dataTransfer:0}),ZS=Wn(jS),KS=z({},Lo,{relatedTarget:0}),mf=Wn(KS),QS=z({},Va,{animationName:0,elapsedTime:0,pseudoElement:0}),JS=Wn(QS),$S=z({},Va,{clipboardData:function(t){return"clipboardData"in t?t.clipboardData:window.clipboardData}}),tx=Wn($S),ex=z({},Va,{data:0}),Hm=Wn(ex),nx={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},ix={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},ax={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};function sx(t){var n=this.nativeEvent;return n.getModifierState?n.getModifierState(t):(t=ax[t])?!!n[t]:!1}function gf(){return sx}var rx=z({},Lo,{key:function(t){if(t.key){var n=nx[t.key]||t.key;if(n!=="Unidentified")return n}return t.type==="keypress"?(t=ql(t),t===13?"Enter":String.fromCharCode(t)):t.type==="keydown"||t.type==="keyup"?ix[t.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:gf,charCode:function(t){return t.type==="keypress"?ql(t):0},keyCode:function(t){return t.type==="keydown"||t.type==="keyup"?t.keyCode:0},which:function(t){return t.type==="keypress"?ql(t):t.type==="keydown"||t.type==="keyup"?t.keyCode:0}}),ox=Wn(rx),lx=z({},Zl,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),Gm=Wn(lx),ux=z({},Va,{submitter:0}),cx=Wn(ux),fx=z({},Lo,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:gf}),hx=Wn(fx),dx=z({},Va,{propertyName:0,elapsedTime:0,pseudoElement:0}),px=Wn(dx),mx=z({},Zl,{deltaX:function(t){return"deltaX"in t?t.deltaX:"wheelDeltaX"in t?-t.wheelDeltaX:0},deltaY:function(t){return"deltaY"in t?t.deltaY:"wheelDeltaY"in t?-t.wheelDeltaY:"wheelDelta"in t?-t.wheelDelta:0},deltaZ:0,deltaMode:0}),gx=Wn(mx),_x=z({},Va,{newState:0,oldState:0,source:0}),vx=Wn(_x),yx=[9,13,27,32],_f=ha&&"CompositionEvent"in window,Po=null;ha&&"documentMode"in document&&(Po=document.documentMode);var Sx=ha&&"TextEvent"in window&&!Po,Vm=ha&&(!_f||Po&&8<Po&&11>=Po),Xm=" ",km=!1;function Ym(t,n){switch(t){case"keyup":return yx.indexOf(n.keyCode)!==-1;case"keydown":return n.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function qm(t){return t=t.detail,typeof t=="object"&&"data"in t?t.data:null}var mr=!1;function xx(t,n){switch(t){case"compositionend":return qm(n);case"keypress":return n.which!==32?null:(km=!0,Xm);case"textInput":return t=n.data,t===Xm&&km?null:t;default:return null}}function Mx(t,n){if(mr)return t==="compositionend"||!_f&&Ym(t,n)?(t=Im(),Yl=hf=Ga=null,mr=!1,t):null;switch(t){case"paste":return null;case"keypress":if(!(n.ctrlKey||n.altKey||n.metaKey)||n.ctrlKey&&n.altKey){if(n.char&&1<n.char.length)return n.char;if(n.which)return String.fromCharCode(n.which)}return null;case"compositionend":return Vm&&n.locale!=="ko"?null:n.data;default:return null}}var Ex={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function Wm(t){var n=t&&t.nodeName&&t.nodeName.toLowerCase();return n==="input"?!!Ex[t.type]:n==="textarea"}function jm(t,n,a,r){dr?pr?pr.push(r):pr=[r]:dr=r,n=Ku(n,"onChange"),0<n.length&&(a=new jl("onChange","change",null,a,r),t.push({event:a,listeners:n}))}var zo=null,Io=null;function Tx(t){P0(t,0)}function Kl(t){var n=yn(t);if(wm(n))return t}function Zm(t,n){if(t==="change")return n}var Km=!1;if(ha){var vf;if(ha){var yf="oninput"in document;if(!yf){var Qm=document.createElement("div");Qm.setAttribute("oninput","return;"),yf=typeof Qm.oninput=="function"}vf=yf}else vf=!1;Km=vf&&(!document.documentMode||9<document.documentMode)}function Jm(){zo&&(zo.detachEvent("onpropertychange",$m),Io=zo=null)}function $m(t){if(t.propertyName==="value"&&Kl(Io)){var n=[];jm(n,Io,t,uf(t)),zm(Tx,n)}}function bx(t,n,a){t==="focusin"?(Jm(),zo=n,Io=a,zo.attachEvent("onpropertychange",$m)):t==="focusout"&&Jm()}function Ax(t){if(t==="selectionchange"||t==="keyup"||t==="keydown")return Kl(Io)}function Rx(t,n){if(t==="click")return Kl(n)}function Cx(t,n){if(t==="input"||t==="change")return Kl(n)}function wx(t,n){return t===n&&(t!==0||1/t===1/n)||t!==t&&n!==n}var pi=typeof Object.is=="function"?Object.is:wx;function Bo(t,n){if(pi(t,n))return!0;if(typeof t!="object"||t===null||typeof n!="object"||n===null)return!1;var a=Object.keys(t),r=Object.keys(n);if(a.length!==r.length)return!1;for(r=0;r<a.length;r++){var u=a[r];if(!re.call(n,u)||!pi(t[u],n[u]))return!1}return!0}function Sf(t){if(t=t||(typeof document<"u"?document:void 0),typeof t>"u")return null;try{return t.activeElement||t.body}catch{return t.body}}function tg(t){for(;t&&t.firstChild;)t=t.firstChild;return t}function eg(t,n){var a=tg(t);t=0;for(var r;a;){if(a.nodeType===3){if(r=t+a.textContent.length,t<=n&&r>=n)return{node:a,offset:n-t};t=r}t:{for(;a;){if(a.nextSibling){a=a.nextSibling;break t}a=a.parentNode}a=void 0}a=tg(a)}}function ng(t,n){return t&&n?t===n?!0:t&&t.nodeType===3?!1:n&&n.nodeType===3?ng(t,n.parentNode):"contains"in t?t.contains(n):t.compareDocumentPosition?!!(t.compareDocumentPosition(n)&16):!1:!1}function ig(t){t=t!=null&&t.ownerDocument!=null&&t.ownerDocument.defaultView!=null?t.ownerDocument.defaultView:window;for(var n=Sf(t.document);n instanceof t.HTMLIFrameElement;){try{var a=typeof n.contentWindow.location.href=="string"}catch{a=!1}if(a)t=n.contentWindow;else break;n=Sf(t.document)}return n}function xf(t){var n=t&&t.nodeName&&t.nodeName.toLowerCase();return n&&(n==="input"&&(t.type==="text"||t.type==="search"||t.type==="tel"||t.type==="url"||t.type==="password")||n==="textarea"||t.contentEditable==="true")}var Dx=ha&&"documentMode"in document&&11>=document.documentMode,gr=null,Mf=null,Fo=null,Ef=!1;function ag(t,n,a){var r=a.window===a?a.document:a.nodeType===9?a:a.ownerDocument;Ef||gr==null||gr!==Sf(r)||(r=gr,"selectionStart"in r&&xf(r)?r={start:r.selectionStart,end:r.selectionEnd}:(r=(r.ownerDocument&&r.ownerDocument.defaultView||window).getSelection(),r={anchorNode:r.anchorNode,anchorOffset:r.anchorOffset,focusNode:r.focusNode,focusOffset:r.focusOffset}),Fo&&Bo(Fo,r)||(Fo=r,r=Ku(Mf,"onSelect"),0<r.length&&(n=new jl("onSelect","select",null,n,a),t.push({event:n,listeners:r}),n.target=gr)))}function Cs(t,n){var a={};return a[t.toLowerCase()]=n.toLowerCase(),a["Webkit"+t]="webkit"+n,a["Moz"+t]="moz"+n,a}var _r={animationend:Cs("Animation","AnimationEnd"),animationiteration:Cs("Animation","AnimationIteration"),animationstart:Cs("Animation","AnimationStart"),transitionrun:Cs("Transition","TransitionRun"),transitionstart:Cs("Transition","TransitionStart"),transitioncancel:Cs("Transition","TransitionCancel"),transitionend:Cs("Transition","TransitionEnd")},Tf={},sg={};ha&&(sg=document.createElement("div").style,"AnimationEvent"in window||(delete _r.animationend.animation,delete _r.animationiteration.animation,delete _r.animationstart.animation),"TransitionEvent"in window||delete _r.transitionend.transition);function ws(t){if(Tf[t])return Tf[t];if(!_r[t])return t;var n=_r[t],a;for(a in n)if(n.hasOwnProperty(a)&&a in sg)return Tf[t]=n[a];return t}var rg=ws("animationend"),og=ws("animationiteration"),lg=ws("animationstart"),Ux=ws("transitionrun"),Nx=ws("transitionstart"),Lx=ws("transitioncancel"),ug=ws("transitionend"),cg=new Map,bf="abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");bf.push("scrollEnd");function Fi(t,n){cg.set(t,n),Bn(n,[t])}var Ox=0;function da(t,n){if(t.name!=null&&t.name!=="auto")return t.name;if(n.autoName!==null)return n.autoName;t=Xi.identifierPrefix;var a=Ox++;return t="_"+t+"t_"+a.toString(32)+"_",n.autoName=t}function fg(t){if(t==null||typeof t=="string")return t;var n=null,a=Ir;if(a!==null)for(var r=0;r<a.length;r++){var u=t[a[r]];if(u!=null){if(u==="none")return"none";n=n==null?u:n+(" "+u)}}return n??t.default}function pa(t,n){return t=fg(t),n=fg(n),n==null?t==="auto"?null:t:n==="auto"?null:n}var Ql=typeof reportError=="function"?reportError:function(t){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){var n=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof t=="object"&&t!==null&&typeof t.message=="string"?String(t.message):String(t),error:t});if(!window.dispatchEvent(n))return}else if(typeof process=="object"&&typeof process.emit=="function"){process.emit("uncaughtException",t);return}console.error(t)},Ri=[],vr=0,Af=0;function Jl(){for(var t=vr,n=Af=vr=0;n<t;){var a=Ri[n];Ri[n++]=null;var r=Ri[n];Ri[n++]=null;var u=Ri[n];Ri[n++]=null;var f=Ri[n];if(Ri[n++]=null,r!==null&&u!==null){var _=r.pending;_===null?u.next=u:(u.next=_.next,_.next=u),r.pending=u}f!==0&&hg(a,u,f)}}function $l(t,n,a,r){Ri[vr++]=t,Ri[vr++]=n,Ri[vr++]=a,Ri[vr++]=r,Af|=r,t.lanes|=r,t=t.alternate,t!==null&&(t.lanes|=r)}function Rf(t,n,a,r){return $l(t,n,a,r),tu(t)}function Ds(t,n){return $l(t,null,null,n),tu(t)}function hg(t,n,a){t.lanes|=a;var r=t.alternate;r!==null&&(r.lanes|=a);for(var u=!1,f=t.return;f!==null;)f.childLanes|=a,r=f.alternate,r!==null&&(r.childLanes|=a),f.tag===22&&(t=f.stateNode,t===null||t._visibility&1||(u=!0)),t=f,f=f.return;return t.tag===3?(f=t.stateNode,u&&n!==null&&(u=31-hn(a),t=f.hiddenUpdates,r=t[u],r===null?t[u]=[n]:r.push(n),n.lane=a|536870912),f):null}function tu(t){if(50<ol)throw ol=0,Xu=null,Error(s(185));for(var n=t.return;n!==null;)t=n,n=t.return;return t.tag===3?t.stateNode:null}var yr={};function Px(t,n,a,r){this.tag=t,this.key=a,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.refCleanup=this.ref=null,this.pendingProps=n,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=r,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function ii(t,n,a,r){return new Px(t,n,a,r)}function Cf(t){return t=t.prototype,!(!t||!t.isReactComponent)}function ma(t,n){var a=t.alternate;return a===null?(a=ii(t.tag,n,t.key,t.mode),a.elementType=t.elementType,a.type=t.type,a.stateNode=t.stateNode,a.alternate=t,t.alternate=a):(a.pendingProps=n,a.type=t.type,a.flags=0,a.subtreeFlags=0,a.deletions=null),a.flags=t.flags&1206910976,a.childLanes=t.childLanes,a.lanes=t.lanes,a.child=t.child,a.memoizedProps=t.memoizedProps,a.memoizedState=t.memoizedState,a.updateQueue=t.updateQueue,n=t.dependencies,a.dependencies=n===null?null:{lanes:n.lanes,firstContext:n.firstContext},a.sibling=t.sibling,a.index=t.index,a.ref=t.ref,a.refCleanup=t.refCleanup,a}function dg(t,n){t.flags&=1206910978;var a=t.alternate;return a===null?(t.childLanes=0,t.lanes=n,t.child=null,t.subtreeFlags=0,t.memoizedProps=null,t.memoizedState=null,t.updateQueue=null,t.dependencies=null,t.stateNode=null):(t.childLanes=a.childLanes,t.lanes=a.lanes,t.child=a.child,t.subtreeFlags=0,t.deletions=null,t.memoizedProps=a.memoizedProps,t.memoizedState=a.memoizedState,t.updateQueue=a.updateQueue,t.type=a.type,n=a.dependencies,t.dependencies=n===null?null:{lanes:n.lanes,firstContext:n.firstContext}),t}function eu(t,n,a,r,u,f){var _=0;if(r=t,typeof r=="function")Cf(r)&&(_=1);else if(typeof r=="string")_=uE(t,a,Se.current)?26:t==="html"||t==="head"||t==="body"?27:5;else t:switch(r){case Pt:return t=ii(31,a,n,u),t.elementType=Pt,t.lanes=f,t;case H:return Us(a.children,u,f,n);case it:_=8,u|=24;break;case $:return t=ii(12,a,n,u|2),t.elementType=$,t.lanes=f,t;case st:return t=ii(13,a,n,u),t.elementType=st,t.lanes=f,t;case Y:return t=ii(19,a,n,u),t.elementType=Y,t.lanes=f,t;case Jt:case C:return t=u|32,t=ii(30,a,n,t),t.elementType=C,t.lanes=f,t.stateNode={autoName:null,paired:null,clones:null,ref:null},t;default:if(typeof r=="object"&&r!==null)switch(r.$$typeof){case ft:_=10;break t;case _t:_=9;break t;case k:_=11;break t;case ht:_=14;break t;case dt:_=16,r=null;break t}_=29,a=Error(s(130,t===null?"null":typeof t,"")),r=null}return n=ii(_,a,n,u),n.elementType=t,n.type=r,n.lanes=f,n}function Us(t,n,a,r){return t=ii(7,t,r,n),t.lanes=a,t}function wf(t,n,a){return t=ii(6,t,null,n),t.lanes=a,t}function pg(t){var n=ii(18,null,null,0);return n.stateNode=t,n}function Df(t,n,a){return n=ii(4,t.children!==null?t.children:[],t.key,n),n.lanes=a,n.stateNode={containerInfo:t.containerInfo,pendingChildren:null,implementation:t.implementation},n}var mg=new WeakMap;function Ci(t,n){if(typeof t=="object"&&t!==null){var a=mg.get(t);return a!==void 0?a:(n={value:t,source:n,stack:ne(n)},mg.set(t,n),n)}return{value:t,source:n,stack:ne(n)}}var Sr=[],xr=0,nu=null,Ho=0,wi=[],Di=0,Xa=null,Ji=1,$i="";function ga(t,n){Sr[xr++]=Ho,Sr[xr++]=nu,nu=t,Ho=n}function gg(t,n,a){wi[Di++]=Ji,wi[Di++]=$i,wi[Di++]=Xa,Xa=t;var r=Ji;t=$i;var u=32-hn(r)-1;r&=~(1<<u),a+=1;var f=32-hn(n)+u;if(30<f){var _=u-u%5;f=(r&(1<<_)-1).toString(32),r>>=_,u-=_,Ji=1<<32-hn(n)+u|a<<u|r,$i=f+t}else Ji=1<<f|a<<u|r,$i=t}function iu(t){t.return!==null&&(ga(t,1),gg(t,1,0))}function Uf(t){for(;t===nu;)nu=Sr[--xr],Sr[xr]=null,Ho=Sr[--xr],Sr[xr]=null;for(;t===Xa;)Xa=wi[--Di],wi[Di]=null,$i=wi[--Di],wi[Di]=null,Ji=wi[--Di],wi[Di]=null}function _g(t,n){wi[Di++]=Ji,wi[Di++]=$i,wi[Di++]=Xa,Ji=n.id,$i=n.overflow,Xa=t}var bn=null,Je=null,Me=!1,ka=null,Ui=!1,Nf=Error(s(519));function Ya(t){var n=Error(s(418,1<arguments.length&&arguments[1]!==void 0&&arguments[1]?"text":"HTML",""));throw Go(Ci(n,t)),Nf}function vg(t){var n=t.stateNode,a=t.type,r=t.memoizedProps;switch(n[ee]=t,n[Gt]=r,a){case"dialog":Ae("cancel",n),Ae("close",n);break;case"iframe":case"object":case"embed":Ae("load",n);break;case"video":case"audio":for(a=0;a<ul.length;a++)Ae(ul[a],n);break;case"source":Ae("error",n);break;case"img":case"image":case"link":Ae("error",n),Ae("load",n);break;case"details":Ae("toggle",n);break;case"input":Ae("invalid",n),Dm(n,r.value,r.defaultValue,r.checked,r.defaultChecked,r.type,r.name,!0);break;case"select":Ae("invalid",n);break;case"textarea":Ae("invalid",n),Nm(n,r.value,r.defaultValue,r.children)}a=r.children,typeof a!="string"&&typeof a!="number"&&typeof a!="bigint"||n.textContent===""+a||r.suppressHydrationWarning===!0||F0(n.textContent,a)?(r.popover!=null&&(Ae("beforetoggle",n),Ae("toggle",n)),r.onScroll!=null&&Ae("scroll",n),r.onScrollEnd!=null&&Ae("scrollend",n),r.onClick!=null&&(n.onclick=Qi),n=!0):n=!1,n||Ya(t,!0)}function au(t){for(bn=t.return;bn;)switch(bn.tag){case 5:case 31:case 13:Ui=!1;return;case 27:case 3:Ui=!0;return;default:bn=bn.return}}function Mr(t){if(t!==bn)return!1;if(!Me)return au(t),Me=!0,!1;var n=t.tag,a;if((a=n!==3&&n!==27)&&((a=n===5)&&(a=t.type,a=!(a!=="form"&&a!=="button")||ld(t.type,t.memoizedProps)),a=!a),a&&Je&&Ya(t),au(t),n===13){if(t=t.memoizedState,t=t!==null?t.dehydrated:null,!t)throw Error(s(317));Je=av(t)}else if(n===31){if(t=t.memoizedState,t=t!==null?t.dehydrated:null,!t)throw Error(s(317));Je=av(t)}else n===27?(n=Je,os(t.type)?(t=_d,_d=null,Je=t):Je=n):Je=bn?Li(t.stateNode.nextSibling):null;return!0}function Ns(){Je=bn=null,Me=!1}function Lf(){var t=ka;return t!==null&&(ri===null?ri=t:ri.push.apply(ri,t),ka=null),t}function Go(t){ka===null?ka=[t]:ka.push(t)}var Of=oe(null),Ls=null,_a=null;function qa(t,n,a){Nt(Of,n._currentValue),n._currentValue=a}function va(t){t._currentValue=Of.current,ae(Of)}function su(t,n,a){for(;t!==null;){var r=t.alternate;if((t.childLanes&n)!==n?(t.childLanes|=n,r!==null&&(r.childLanes|=n)):r!==null&&(r.childLanes&n)!==n&&(r.childLanes|=n),t===a)break;t=t.return}}function Pf(t,n,a,r){var u=t.child;for(u!==null&&(u.return=t);u!==null;){var f=u.dependencies;if(f!==null){var _=u.child;f=f.firstContext;t:for(;f!==null;){var E=f;f=u;for(var I=0;I<n.length;I++)if(E.context===n[I]){f.lanes|=a,E=f.alternate,E!==null&&(E.lanes|=a),su(f.return,a,t),r||(_=null);break t}f=E.next}}else if(u.tag===18){if(_=u.return,_===null)throw Error(s(341));_.lanes|=a,f=_.alternate,f!==null&&(f.lanes|=a),su(_,a,t),_=null}else u.tag===13&&u.memoizedState!==null&&u.memoizedState.dehydrated===null?(u.lanes|=a,_=u.alternate,_!==null&&(_.lanes|=a),su(u.return,a,t),_=u.child,_=_!==null?_.sibling:null):_=u.child;if(_!==null)_.return=u;else for(_=u;_!==null;){if(_===t){_=null;break}if(u=_.sibling,u!==null){u.return=_.return,_=u;break}_=_.return}u=_}}function Os(t,n,a,r){t=null;for(var u=n,f=!1;u!==null;){if(!f){if((u.flags&524288)!==0)f=!0;else if((u.flags&262144)!==0)break}if(u.tag===10){var _=u.alternate;if(_===null)throw Error(s(387));if(_=_.memoizedProps,_!==null){var E=u.type;pi(u.pendingProps.value,_.value)||(t!==null?t.push(E):t=[E])}}else if(u===b.current){if(_=u.alternate,_===null)throw Error(s(387));_.memoizedState.memoizedState!==u.memoizedState.memoizedState&&(t!==null?t.push(Wr):t=[Wr])}u=u.return}return t!==null&&Pf(n,t,a,r),n.flags|=262144,t!==null}function ru(t){for(t=t.firstContext;t!==null;){if(!pi(t.context._currentValue,t.memoizedValue))return!0;t=t.next}return!1}function Ps(t){Ls=t,_a=null,t=t.dependencies,t!==null&&(t.firstContext=null)}function wn(t){return yg(Ls,t)}function ou(t,n){return Ls===null&&Ps(t),yg(t,n)}function yg(t,n){var a=n._currentValue;if(n={context:n,memoizedValue:a,next:null},_a===null){if(t===null)throw Error(s(308));_a=n,t.dependencies={lanes:0,firstContext:n},t.flags|=524288}else _a=_a.next=n;return a}var zx=typeof AbortController<"u"?AbortController:function(){var t=[],n=this.signal={aborted:!1,addEventListener:function(a,r){t.push(r)}};this.abort=function(){n.aborted=!0,t.forEach(function(a){return a()})}},Ix=o.unstable_scheduleCallback,Bx=o.unstable_NormalPriority,dn={$$typeof:ft,Consumer:null,Provider:null,_currentValue:null,_currentValue2:null,_threadCount:0};function zf(){return{controller:new zx,data:new Map,refCount:0}}function Vo(t){t.refCount--,t.refCount===0&&Ix(Bx,function(){t.controller.abort()})}function Sg(t,n){if((t.pendingLanes&4194048)!==0){var a=t.transitionTypes;for(a===null&&(a=t.transitionTypes=[]),t=0;t<n.length;t++){var r=n[t];a.indexOf(r)===-1&&a.push(r)}}}var Xo=null;function Fx(t){var n=t.transitionTypes;return t.transitionTypes=null,n}var ko=null,If=0,zs=0,Er=null;function Hx(t,n){if(ko===null){var a=ko=[];If=0,zs=$h(),Er={status:"pending",value:void 0,then:function(r){a.push(r)}}}return If++,n.then(xg,xg),n}function xg(){if(--If===0&&(Xo=null,ko!==null)){Er!==null&&(Er.status="fulfilled");var t=ko;ko=null,zs=0,Er=null;for(var n=0;n<t.length;n++)(0,t[n])()}}function Gx(t,n){var a=[],r={status:"pending",value:null,reason:null,then:function(u){a.push(u)}};return t.then(function(){r.status="fulfilled",r.value=n;for(var u=0;u<a.length;u++)(0,a[u])(n)},function(u){for(r.status="rejected",r.reason=u,u=0;u<a.length;u++)(0,a[u])(void 0)}),r}var Mg=At.S;At.S=function(t,n){if(p0=V(),typeof n=="object"&&n!==null&&typeof n.then=="function"&&Hx(t,n),Xo!==null)for(var a=Gr;a!==null;)Sg(a,Xo),a=a.next;if(a=t.types,a!==null){for(var r=Gr;r!==null;)Sg(r,a),r=r.next;if(zs!==0){r=Xo,r===null&&(r=Xo=[]);for(var u=0;u<a.length;u++){var f=a[u];r.indexOf(f)===-1&&r.push(f)}}}Mg!==null&&Mg(t,n)};var Is=oe(null);function Bf(){var t=Is.current;return t!==null?t:Qe.pooledCache}function lu(t,n){n===null?Nt(Is,Is.current):Nt(Is,n.pool)}function Eg(){var t=Bf();return t===null?null:{parent:dn._currentValue,pool:t}}var Tr=Error(s(460)),Ff=Error(s(474)),uu=Error(s(542)),cu={then:function(){}};function Tg(t){return t=t.status,t==="fulfilled"||t==="rejected"}function bg(t,n,a){switch(a=t[a],a===void 0?t.push(n):a!==n&&(n.then(Qi,Qi),n=a),n.status){case"fulfilled":return n.value;case"rejected":throw t=n.reason,Rg(t),t===void 0&&!("reason"in n)?Error(s(600)):t;default:if(typeof n.status=="string")n.then(Qi,Qi);else{if(t=Qe,t!==null&&100<t.shellSuspendCounter)throw Error(s(482));t=n,t.status="pending",t.then(function(r){if(n.status==="pending"){var u=n;u.status="fulfilled",u.value=r}},function(r){if(n.status==="pending"){var u=n;u.status="rejected",u.reason=r}})}switch(n.status){case"fulfilled":return n.value;case"rejected":throw t=n.reason,Rg(t),t}throw Fs=n,Tr}}function Bs(t){try{var n=t._init;return n(t._payload)}catch(a){throw a!==null&&typeof a=="object"&&typeof a.then=="function"?(Fs=a,Tr):a}}var Fs=null;function Ag(){if(Fs===null)throw Error(s(459));var t=Fs;return Fs=null,t}function Rg(t){if(t===Tr||t===uu)throw Error(s(483))}var br=null,Yo=0;function fu(t){var n=Yo;return Yo+=1,br===null&&(br=[]),bg(br,t,n)}function Wa(t,n){n=n.props.ref,t.ref=n!==void 0?n:null}function hu(t,n){throw n.$$typeof===F?Error(s(525)):(t=Object.prototype.toString.call(n),Error(s(31,t==="[object Object]"?"object with keys {"+Object.keys(n).join(", ")+"}":t)))}function Cg(t){function n(j,G){if(t){var tt=j.deletions;tt===null?(j.deletions=[G],j.flags|=16):tt.push(G)}}function a(j,G){if(!t)return null;for(;G!==null;)n(j,G),G=G.sibling;return null}function r(j){for(var G=new Map;j!==null;)j.key===null?G.set(j.index,j):G.set(j.key,j),j=j.sibling;return G}function u(j,G){return j=ma(j,G),j.index=0,j.sibling=null,j}function f(j,G,tt){return j.index=tt,t?(tt=j.alternate,tt!==null?(tt=tt.index,tt<G?(j.flags|=2,G):tt):(j.flags|=134217730,G)):(j.flags|=1048576,G)}function _(j){return t&&j.alternate===null&&(j.flags|=134217730),j}function E(j,G,tt,pt){return G===null||G.tag!==6?(G=wf(tt,j.mode,pt),G.return=j,G):(G=u(G,tt),G.return=j,G)}function I(j,G,tt,pt){var Yt=tt.type;return Yt===H?(j=rt(j,G,tt.props.children,pt,tt.key),Wa(j,tt),j):G!==null&&(G.elementType===Yt||typeof Yt=="object"&&Yt!==null&&Yt.$$typeof===dt&&Bs(Yt)===G.type)?(G=u(G,tt.props),Wa(G,tt),G.return=j,G):(G=eu(tt.type,tt.key,tt.props,null,j.mode,pt),Wa(G,tt),G.return=j,G)}function Z(j,G,tt,pt){return G===null||G.tag!==4||G.stateNode.containerInfo!==tt.containerInfo||G.stateNode.implementation!==tt.implementation?(G=Df(tt,j.mode,pt),G.return=j,G):(G=u(G,tt.children||[]),G.return=j,G)}function rt(j,G,tt,pt,Yt){return G===null||G.tag!==7?(G=Us(tt,j.mode,pt,Yt),G.return=j,G):(G=u(G,tt),G.return=j,G)}function gt(j,G,tt){if(typeof G=="string"&&G!==""||typeof G=="number"||typeof G=="bigint")return G=wf(""+G,j.mode,tt),G.return=j,G;if(typeof G=="object"&&G!==null){switch(G.$$typeof){case N:return tt=eu(G.type,G.key,G.props,null,j.mode,tt),Wa(tt,G),tt.return=j,tt;case w:return G=Df(G,j.mode,tt),G.return=j,G;case dt:return G=Bs(G),gt(j,G,tt)}if(Dt(G)||at(G))return G=Us(G,j.mode,tt,null),G.return=j,G;if(typeof G.then=="function")return gt(j,fu(G),tt);if(G.$$typeof===ft)return gt(j,ou(j,G),tt);hu(j,G)}return null}function q(j,G,tt,pt){var Yt=G!==null?G.key:null;if(typeof tt=="string"&&tt!==""||typeof tt=="number"||typeof tt=="bigint")return Yt!==null?null:E(j,G,""+tt,pt);if(typeof tt=="object"&&tt!==null){switch(tt.$$typeof){case N:return tt.key===Yt?I(j,G,tt,pt):null;case w:return tt.key===Yt?Z(j,G,tt,pt):null;case dt:return tt=Bs(tt),q(j,G,tt,pt)}if(Dt(tt)||at(tt))return Yt!==null?null:rt(j,G,tt,pt,null);if(typeof tt.then=="function")return q(j,G,fu(tt),pt);if(tt.$$typeof===ft)return q(j,G,ou(j,tt),pt);hu(j,tt)}return null}function et(j,G,tt,pt,Yt){if(typeof pt=="string"&&pt!==""||typeof pt=="number"||typeof pt=="bigint")return j=j.get(tt)||null,E(G,j,""+pt,Yt);if(typeof pt=="object"&&pt!==null){switch(pt.$$typeof){case N:return j=j.get(pt.key===null?tt:pt.key)||null,I(G,j,pt,Yt);case w:return j=j.get(pt.key===null?tt:pt.key)||null,Z(G,j,pt,Yt);case dt:return pt=Bs(pt),et(j,G,tt,pt,Yt)}if(Dt(pt)||at(pt))return j=j.get(tt)||null,rt(G,j,pt,Yt,null);if(typeof pt.then=="function")return et(j,G,tt,fu(pt),Yt);if(pt.$$typeof===ft)return et(j,G,tt,ou(G,pt),Yt);hu(G,pt)}return null}function Ut(j,G,tt,pt){for(var Yt=null,Ce=null,ie=G,le=G=0,gn=null;ie!==null&&le<tt.length;le++){ie.index>le?(gn=ie,ie=null):gn=ie.sibling;var Ne=q(j,ie,tt[le],pt);if(Ne===null){ie===null&&(ie=gn);break}t&&ie&&Ne.alternate===null&&n(j,ie),G=f(Ne,G,le),Ce===null?Yt=Ne:Ce.sibling=Ne,Ce=Ne,ie=gn}if(le===tt.length)return a(j,ie),Me&&ga(j,le),Yt;if(ie===null){for(;le<tt.length;le++)ie=gt(j,tt[le],pt),ie!==null&&(G=f(ie,G,le),Ce===null?Yt=ie:Ce.sibling=ie,Ce=ie);return Me&&ga(j,le),Yt}for(ie=r(ie);le<tt.length;le++)gn=et(ie,j,le,tt[le],pt),gn!==null&&(t&&(Ne=gn.alternate,Ne!==null&&ie.delete(Ne.key===null?le:Ne.key)),G=f(gn,G,le),Ce===null?Yt=gn:Ce.sibling=gn,Ce=gn);return t&&ie.forEach(function(hs){return n(j,hs)}),Me&&ga(j,le),Yt}function Zt(j,G,tt,pt){if(tt==null)throw Error(s(151));for(var Yt=null,Ce=null,ie=G,le=G=0,gn=null,Ne=tt.next();ie!==null&&!Ne.done;le++,Ne=tt.next()){ie.index>le?(gn=ie,ie=null):gn=ie.sibling;var hs=q(j,ie,Ne.value,pt);if(hs===null){ie===null&&(ie=gn);break}t&&ie&&hs.alternate===null&&n(j,ie),G=f(hs,G,le),Ce===null?Yt=hs:Ce.sibling=hs,Ce=hs,ie=gn}if(Ne.done)return a(j,ie),Me&&ga(j,le),Yt;if(ie===null){for(;!Ne.done;le++,Ne=tt.next())Ne=gt(j,Ne.value,pt),Ne!==null&&(G=f(Ne,G,le),Ce===null?Yt=Ne:Ce.sibling=Ne,Ce=Ne);return Me&&ga(j,le),Yt}for(ie=r(ie);!Ne.done;le++,Ne=tt.next())Ne=et(ie,j,le,Ne.value,pt),Ne!==null&&(t&&(gn=Ne.alternate,gn!==null&&ie.delete(gn.key===null?le:gn.key)),G=f(Ne,G,le),Ce===null?Yt=Ne:Ce.sibling=Ne,Ce=Ne);return t&&ie.forEach(function(xE){return n(j,xE)}),Me&&ga(j,le),Yt}function _e(j,G,tt,pt){if(typeof tt=="object"&&tt!==null&&tt.type===H&&tt.key===null&&tt.props.ref===void 0&&(tt=tt.props.children),typeof tt=="object"&&tt!==null){switch(tt.$$typeof){case N:t:{for(var Yt=tt.key;G!==null;){if(G.key===Yt){if(Yt=tt.type,Yt===H){if(G.tag===7){a(j,G.sibling),pt=u(G,tt.props.children),Wa(pt,tt),pt.return=j,j=pt;break t}}else if(G.elementType===Yt||typeof Yt=="object"&&Yt!==null&&Yt.$$typeof===dt&&Bs(Yt)===G.type){a(j,G.sibling),pt=u(G,tt.props),Wa(pt,tt),pt.return=j,j=pt;break t}a(j,G);break}else n(j,G);G=G.sibling}tt.type===H?(pt=Us(tt.props.children,j.mode,pt,tt.key),Wa(pt,tt),pt.return=j,j=pt):(pt=eu(tt.type,tt.key,tt.props,null,j.mode,pt),Wa(pt,tt),pt.return=j,j=pt)}return _(j);case w:t:{for(Yt=tt.key;G!==null;){if(G.key===Yt)if(G.tag===4&&G.stateNode.containerInfo===tt.containerInfo&&G.stateNode.implementation===tt.implementation){a(j,G.sibling),pt=u(G,tt.children||[]),pt.return=j,j=pt;break t}else{a(j,G);break}else n(j,G);G=G.sibling}pt=Df(tt,j.mode,pt),pt.return=j,j=pt}return _(j);case dt:return tt=Bs(tt),_e(j,G,tt,pt)}if(Dt(tt))return Ut(j,G,tt,pt);if(at(tt)){if(Yt=at(tt),typeof Yt!="function")throw Error(s(150));return tt=Yt.call(tt),Zt(j,G,tt,pt)}if(typeof tt.then=="function")return _e(j,G,fu(tt),pt);if(tt.$$typeof===ft)return _e(j,G,ou(j,tt),pt);hu(j,tt)}return typeof tt=="string"&&tt!==""||typeof tt=="number"||typeof tt=="bigint"?(tt=""+tt,G!==null&&G.tag===6?(a(j,G.sibling),pt=u(G,tt),pt.return=j,j=pt):(a(j,G),pt=wf(tt,j.mode,pt),pt.return=j,j=pt),_(j)):a(j,G)}return function(j,G,tt,pt){try{Yo=0;var Yt=_e(j,G,tt,pt);return br=null,Yt}catch(ie){if(ie===Tr||ie===uu)throw ie;var Ce=ii(29,ie,null,j.mode);return Ce.lanes=pt,Ce.return=j,Ce}finally{}}}var Hs=Cg(!0),wg=Cg(!1),ja=!1;function Hf(t){t.updateQueue={baseState:t.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,lanes:0,hiddenCallbacks:null},callbacks:null}}function Gf(t,n){t=t.updateQueue,n.updateQueue===t&&(n.updateQueue={baseState:t.baseState,firstBaseUpdate:t.firstBaseUpdate,lastBaseUpdate:t.lastBaseUpdate,shared:t.shared,callbacks:null})}function Za(t){return{lane:t,tag:0,payload:null,callback:null,next:null}}function Ka(t,n,a){var r=t.updateQueue;if(r===null)return null;if(r=r.shared,(Ie&2)!==0){var u=r.pending;return u===null?n.next=n:(n.next=u.next,u.next=n),r.pending=n,n=tu(t),hg(t,null,a),n}return $l(t,r,n,a),tu(t)}function qo(t,n,a){if(n=n.updateQueue,n!==null&&(n=n.shared,(a&4194048)!==0)){var r=n.lanes;r&=t.pendingLanes,a|=r,n.lanes=a,ut(t,a)}}function Vf(t,n){var a=t.updateQueue,r=t.alternate;if(r!==null&&(r=r.updateQueue,a===r)){var u=null,f=null;if(a=a.firstBaseUpdate,a!==null){do{var _={lane:a.lane,tag:a.tag,payload:a.payload,callback:null,next:null};f===null?u=f=_:f=f.next=_,a=a.next}while(a!==null);f===null?u=f=n:f=f.next=n}else u=f=n;a={baseState:r.baseState,firstBaseUpdate:u,lastBaseUpdate:f,shared:r.shared,callbacks:r.callbacks},t.updateQueue=a;return}t=a.lastBaseUpdate,t===null?a.firstBaseUpdate=n:t.next=n,a.lastBaseUpdate=n}var Xf=!1;function Wo(){if(Xf){var t=Er;if(t!==null)throw t}}function jo(t,n,a,r){Xf=!1;var u=t.updateQueue;ja=!1;var f=u.firstBaseUpdate,_=u.lastBaseUpdate,E=u.shared.pending;if(E!==null){u.shared.pending=null;var I=E,Z=I.next;I.next=null,_===null?f=Z:_.next=Z,_=I;var rt=t.alternate;rt!==null&&(rt=rt.updateQueue,E=rt.lastBaseUpdate,E!==_&&(E===null?rt.firstBaseUpdate=Z:E.next=Z,rt.lastBaseUpdate=I))}if(f!==null){var gt=u.baseState;_=0,rt=Z=I=null,E=f;do{var q=E.lane&-536870913,et=q!==E.lane;if(et?(Re&q)===q:(r&q)===q){q!==0&&q===zs&&(Xf=!0),rt!==null&&(rt=rt.next={lane:0,tag:E.tag,payload:E.payload,callback:null,next:null});t:{var Ut=t,Zt=E;q=n;var _e=a;switch(Zt.tag){case 1:if(Ut=Zt.payload,typeof Ut=="function"){gt=Ut.call(_e,gt,q);break t}gt=Ut;break t;case 3:Ut.flags=Ut.flags&-65537|128;case 0:if(Ut=Zt.payload,q=typeof Ut=="function"?Ut.call(_e,gt,q):Ut,q==null)break t;gt=z({},gt,q);break t;case 2:ja=!0}}q=E.callback,q!==null&&(t.flags|=64,et&&(t.flags|=8192),et=u.callbacks,et===null?u.callbacks=[q]:et.push(q))}else et={lane:q,tag:E.tag,payload:E.payload,callback:E.callback,next:null},rt===null?(Z=rt=et,I=gt):rt=rt.next=et,_|=q;if(E=E.next,E===null){if(E=u.shared.pending,E===null)break;et=E,E=et.next,et.next=null,u.lastBaseUpdate=et,u.shared.pending=null}}while(!0);rt===null&&(I=gt),u.baseState=I,u.firstBaseUpdate=Z,u.lastBaseUpdate=rt,f===null&&(u.shared.lanes=0),is|=_,t.lanes=_,t.memoizedState=gt}}function Dg(t,n){if(typeof t!="function")throw Error(s(191,t));t.call(n)}function Ug(t,n){var a=t.callbacks;if(a!==null)for(t.callbacks=null,t=0;t<a.length;t++)Dg(a[t],n)}var Qa=oe(null),du=oe(0);function Ng(t,n){t=Ea,Nt(du,t),Nt(Qa,n),Ea=t|n.baseLanes}function kf(){Nt(du,Ea),Nt(Qa,Qa.current)}function Yf(){Ea=du.current,ae(Qa),ae(du)}var Dn=oe(null),Fn=null;function Ja(t){var n=t.alternate;Nt(Un,Un.current&1),Nt(Dn,t),Fn===null&&(n===null||Qa.current!==null||n.memoizedState!==null)&&(Fn=t)}function qf(t){Nt(Un,Un.current),Nt(Dn,t),Fn===null&&(Fn=t)}function Lg(t){t.tag===22?(Nt(Un,Un.current),Nt(Dn,t),Fn===null&&(Fn=t)):$a()}function $a(){Nt(Un,Un.current),Nt(Dn,Dn.current)}function mi(t){ae(Dn),Fn===t&&(Fn=null),ae(Un)}var Un=oe(0);function Zo(t,n){Nt(Dn,Dn.current),Nt(Un,n)}function Wf(t){ae(Un),ae(Dn),Fn===t&&(Fn=null)}function pu(t){for(var n=t;n!==null;){if(n.tag===13){var a=n.memoizedState;if(a!==null&&(a=a.dehydrated,a===null||md(a)||gd(a)))return n}else if(n.tag===19&&n.memoizedProps.revealOrder!=="independent"){if((n.flags&128)!==0)return n}else if(n.child!==null){n.child.return=n,n=n.child;continue}if(n===t)break;for(;n.sibling===null;){if(n.return===null||n.return===t)return null;n=n.return}n.sibling.return=n.return,n=n.sibling}return null}var ya=0,ge=null,Ye=null,pn=null,mu=!1,Ar=!1,Gs=!1,gu=0,Ko=0,Rr=null,Vx=0;function sn(){throw Error(s(321))}function jf(t,n){if(n===null)return!1;for(var a=0;a<n.length&&a<t.length;a++)if(!pi(t[a],n[a]))return!1;return!0}function Zf(t,n,a,r,u,f){return ya=f,ge=n,n.memoizedState=null,n.updateQueue=null,n.lanes=0,At.H=t===null||t.memoizedState===null?g_:__,Gs=!1,f=a(r,u),Gs=!1,Ar&&(f=Pg(n,a,r,u)),Og(t),f}function Og(t){At.H=Eu;var n=Ye!==null&&Ye.next!==null;if(ya=0,pn=Ye=ge=null,mu=!1,Ko=0,Rr=null,n)throw Error(s(300));t===null||mn||(t=t.dependencies,t!==null&&ru(t)&&(mn=!0))}function Pg(t,n,a,r){ge=t;var u=0;do{if(Ar&&(Rr=null),Ko=0,Ar=!1,25<=u)throw Error(s(301));if(u+=1,pn=Ye=null,t.updateQueue!=null){var f=t.updateQueue;f.lastEffect=null,f.events=null,f.stores=null,f.memoCache!=null&&(f.memoCache.index=0)}At.H=Kx,f=n(a,r)}while(Ar);return f}function Xx(){var t=At.H,n=t.useState()[0];return n=typeof n.then=="function"?Qo(n):n,t=t.useState()[0],(Ye!==null?Ye.memoizedState:null)!==t&&(ge.flags|=1024),n}function Kf(){var t=gu!==0;return gu=0,t}function Qf(t,n,a){n.updateQueue=t.updateQueue,n.flags&=-2053,t.lanes&=~a}function Jf(t){if(mu){for(t=t.memoizedState;t!==null;){var n=t.queue;n!==null&&(n.pending=null),t=t.next}mu=!1}ya=0,pn=Ye=ge=null,Ar=!1,Ko=gu=0,Rr=null}function jn(){var t={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return pn===null?ge.memoizedState=pn=t:pn=pn.next=t,pn}function cn(){if(Ye===null){var t=ge.alternate;t=t!==null?t.memoizedState:null}else t=Ye.next;var n=pn===null?ge.memoizedState:pn.next;if(n!==null)pn=n,Ye=t;else{if(t===null)throw ge.alternate===null?Error(s(467)):Error(s(310));Ye=t,t={memoizedState:Ye.memoizedState,baseState:Ye.baseState,baseQueue:Ye.baseQueue,queue:Ye.queue,next:null},pn===null?ge.memoizedState=pn=t:pn=pn.next=t}return pn}function _u(){return{lastEffect:null,events:null,stores:null,memoCache:null}}function Qo(t){var n=Ko;return Ko+=1,Rr===null&&(Rr=[]),t=bg(Rr,t,n),n=ge,(pn===null?n.memoizedState:pn.next)===null&&(n=n.alternate,At.H=n===null||n.memoizedState===null?g_:__),t}function vu(t){if(t!==null&&typeof t=="object"){if(typeof t.then=="function")return Qo(t);if(t.$$typeof===P)return;if(t.$$typeof===ft)return wn(t)}throw Error(s(438,String(t)))}function $f(t){var n=null,a=ge.updateQueue;if(a!==null&&(n=a.memoCache),n==null){var r=ge.alternate;r!==null&&(r=r.updateQueue,r!==null&&(r=r.memoCache,r!=null&&(n={data:r.data.map(function(u){return u.slice()}),index:0})))}if(n==null&&(n={data:[],index:0}),a===null&&(a=_u(),ge.updateQueue=a),a.memoCache=n,a=n.data[n.index],a===void 0)for(a=n.data[n.index]=Array(t),r=0;r<t;r++)a[r]=ue;return n.index++,a}function Sa(t,n){return typeof n=="function"?n(t):n}function yu(t){var n=cn();return th(n,Ye,t)}function th(t,n,a){var r=t.queue;if(r===null)throw Error(s(311));r.lastRenderedReducer=a;var u=t.baseQueue,f=r.pending;if(f!==null){if(u!==null){var _=u.next;u.next=f.next,f.next=_}n.baseQueue=u=f,r.pending=null}if(f=t.baseState,u===null)t.memoizedState=f;else{n=u.next;var E=_=null,I=null,Z=n,rt=!1;do{var gt=Z.lane&-536870913;if(gt!==Z.lane?(Re&gt)===gt:(ya&gt)===gt){var q=Z.revertLane;if(q===0)I!==null&&(I=I.next={lane:0,revertLane:0,gesture:null,action:Z.action,hasEagerState:Z.hasEagerState,eagerState:Z.eagerState,next:null}),gt===zs&&(rt=!0);else if((ya&q)===q){Z=Z.next,q===zs&&(rt=!0);continue}else gt={lane:0,revertLane:Z.revertLane,gesture:null,action:Z.action,hasEagerState:Z.hasEagerState,eagerState:Z.eagerState,next:null},I===null?(E=I=gt,_=f):I=I.next=gt,ge.lanes|=q,is|=q;gt=Z.action,Gs&&a(f,gt),f=Z.hasEagerState?Z.eagerState:a(f,gt)}else q={lane:gt,revertLane:Z.revertLane,gesture:Z.gesture,action:Z.action,hasEagerState:Z.hasEagerState,eagerState:Z.eagerState,next:null},I===null?(E=I=q,_=f):I=I.next=q,ge.lanes|=gt,is|=gt;Z=Z.next}while(Z!==null&&Z!==n);if(I===null?_=f:I.next=E,!pi(f,t.memoizedState)&&(mn=!0,rt&&(a=Er,a!==null)))throw a;t.memoizedState=f,t.baseState=_,t.baseQueue=I,r.lastRenderedState=f}return u===null&&(r.lanes=0),[t.memoizedState,r.dispatch]}function eh(t){var n=cn(),a=n.queue;if(a===null)throw Error(s(311));a.lastRenderedReducer=t;var r=a.dispatch,u=a.pending,f=n.memoizedState;if(u!==null){a.pending=null;var _=u=u.next;do f=t(f,_.action),_=_.next;while(_!==u);pi(f,n.memoizedState)||(mn=!0),n.memoizedState=f,n.baseQueue===null&&(n.baseState=f),a.lastRenderedState=f}return[f,r]}function zg(t,n,a){var r=ge,u=cn(),f=Me;if(f){if(a===void 0)throw Error(s(407));a=a()}else a=n();var _=!pi((Ye||u).memoizedState,a);if(_&&(u.memoizedState=a,mn=!0),u=u.queue,ah(Fg.bind(null,r,u,t),[t]),t=u.getSnapshot!==n||_||pn!==null&&(pn.memoizedState.tag&1)!==0,Cr(t?9:8,{destroy:void 0},Bg.bind(null,r,u,a,n),null),t){if(r.flags|=2048,Qe===null)throw Error(s(349));f||(ya&127)!==0||Ig(r,n,a)}return a}function Ig(t,n,a){t.flags|=16384,t={getSnapshot:n,value:a},n=ge.updateQueue,n===null?(n=_u(),ge.updateQueue=n,n.stores=[t]):(a=n.stores,a===null?n.stores=[t]:a.push(t))}function Bg(t,n,a,r){n.value=a,n.getSnapshot=r,Hg(n)&&Gg(t)}function Fg(t,n,a){return a(function(){Hg(n)&&Gg(t)})}function Hg(t){var n=t.getSnapshot;t=t.value;try{var a=n();return!pi(t,a)}catch{return!0}}function Gg(t){var n=Ds(t,2);n!==null&&oi(n,t,2)}function nh(t){var n=jn();if(typeof t=="function"){var a=t;if(t=a(),Gs){ln(!0);try{a()}finally{ln(!1)}}}return n.memoizedState=n.baseState=t,n.queue={pending:null,lanes:0,dispatch:null,lastRenderedReducer:Sa,lastRenderedState:t},n}function Vg(t,n,a,r){return t.baseState=a,th(t,Ye,typeof r=="function"?r:Sa)}function kx(t,n,a,r,u){if(Mu(t))throw Error(s(485));if(t=n.action,t!==null){var f={payload:u,action:t,next:null,isTransition:!0,status:"pending",value:null,reason:null,listeners:[],then:function(_){f.listeners.push(_)}};At.T!==null?a(!0):f.isTransition=!1,r(f),a=n.pending,a===null?(f.next=n.pending=f,Xg(n,f)):(f.next=a.next,n.pending=a.next=f)}}function Xg(t,n){var a=n.action,r=n.payload,u=t.state;if(n.isTransition){var f=At.T,_={};_.types=f!==null?f.types:null,At.T=_;try{var E=a(u,r),I=At.S;I!==null&&I(_,E),kg(t,n,E)}catch(Z){ih(t,n,Z)}finally{f!==null&&_.types!==null&&(f.types=_.types),At.T=f}}else try{f=a(u,r),kg(t,n,f)}catch(Z){ih(t,n,Z)}}function kg(t,n,a){a!==null&&typeof a=="object"&&typeof a.then=="function"?a.then(function(r){Yg(t,n,r)},function(r){return ih(t,n,r)}):Yg(t,n,a)}function Yg(t,n,a){n.status="fulfilled",n.value=a,qg(n),t.state=a,n=t.pending,n!==null&&(a=n.next,a===n?t.pending=null:(a=a.next,n.next=a,Xg(t,a)))}function ih(t,n,a){var r=t.pending;if(t.pending=null,r!==null){r=r.next;do n.status="rejected",n.reason=a,qg(n),n=n.next;while(n!==r)}t.action=null}function qg(t){t=t.listeners;for(var n=0;n<t.length;n++)(0,t[n])()}function Wg(t,n){return n}function jg(t,n){if(Me){var a=Qe.formState;if(a!==null){t:{var r=ge;if(Me){if(Je){e:{for(var u=Je,f=Ui;u.nodeType!==8;){if(!f){u=null;break e}if(u=Li(u.nextSibling),u===null){u=null;break e}}f=u.data,u=f==="F!"||f==="F"?u:null}if(u){Je=Li(u.nextSibling),r=u.data==="F!";break t}}Ya(r)}r=!1}r&&(n=a[0])}}return a=jn(),a.memoizedState=a.baseState=n,r={pending:null,lanes:0,dispatch:null,lastRenderedReducer:Wg,lastRenderedState:n},a.queue=r,a=d_.bind(null,ge,r),r.dispatch=a,r=nh(!1),f=uh.bind(null,ge,!1,r.queue),r=jn(),u={state:n,dispatch:null,action:t,pending:null},r.queue=u,a=kx.bind(null,ge,u,f,a),u.dispatch=a,r.memoizedState=t,[n,a,!1]}function Zg(t){var n=cn();return Kg(n,Ye,t)}function Kg(t,n,a){if(n=th(t,n,Wg)[0],t=yu(Sa)[0],typeof n=="object"&&n!==null&&typeof n.then=="function")try{var r=Qo(n)}catch(_){throw _===Tr?uu:_}else r=n;n=cn();var u=n.queue,f=u.dispatch;return a!==n.memoizedState&&(ge.flags|=2048,Cr(9,{destroy:void 0},Yx.bind(null,u,a),null)),[r,f,t]}function Yx(t,n){t.action=n}function Qg(t){var n=cn(),a=Ye;if(a!==null)return Kg(n,a,t);cn(),n=n.memoizedState,a=cn();var r=a.queue.dispatch;return a.memoizedState=t,[n,r,!1]}function Cr(t,n,a,r){return t={tag:t,create:a,deps:r,inst:n,next:null},n=ge.updateQueue,n===null&&(n=_u(),ge.updateQueue=n),a=n.lastEffect,a===null?n.lastEffect=t.next=t:(r=a.next,a.next=t,t.next=r,n.lastEffect=t),t}function Jg(){return cn().memoizedState}function Su(t,n,a,r){var u=jn();ge.flags|=t,u.memoizedState=Cr(1|n,{destroy:void 0},a,r===void 0?null:r)}function xu(t,n,a,r){var u=cn();r=r===void 0?null:r;var f=u.memoizedState.inst;Ye!==null&&r!==null&&jf(r,Ye.memoizedState.deps)?u.memoizedState=Cr(n,f,a,r):(ge.flags|=t,u.memoizedState=Cr(1|n,f,a,r))}function $g(t,n){Su(8390656,8,t,n)}function ah(t,n){xu(2048,8,t,n)}function qx(t){ge.flags|=4;var n=ge.updateQueue;if(n===null)n=_u(),ge.updateQueue=n,n.events=[t];else{var a=n.events;a===null?n.events=[t]:a.push(t)}}function t_(t){var n=cn().memoizedState;return qx({ref:n,nextImpl:t}),function(){if((Ie&2)!==0)throw Error(s(440));return n.impl.apply(void 0,arguments)}}function e_(t,n){return xu(4,2,t,n)}function n_(t,n){return xu(4,4,t,n)}function i_(t,n){if(typeof n=="function"){t=t();var a=n(t);return function(){typeof a=="function"?a():n(null)}}if(n!=null)return t=t(),n.current=t,function(){n.current=null}}function a_(t,n,a){a=a!=null?a.concat([t]):null,xu(4,4,i_.bind(null,n,t),a)}function sh(){}function s_(t,n){var a=cn();n=n===void 0?null:n;var r=a.memoizedState;return n!==null&&jf(n,r[1])?r[0]:(a.memoizedState=[t,n],t)}function r_(t,n){var a=cn();n=n===void 0?null:n;var r=a.memoizedState;if(n!==null&&jf(n,r[1]))return r[0];if(r=t(),Gs){ln(!0);try{t()}finally{ln(!1)}}return a.memoizedState=[r,n],r}function rh(t,n,a){return a===void 0||(ya&1073741824)!==0&&(Re&261930)===0?t.memoizedState=n:(t.memoizedState=a,t=g0(),ge.lanes|=t,is|=t,a)}function o_(t,n,a,r){return pi(a,n)?a:Qa.current!==null?(t=rh(t,a,r),pi(t,n)||(mn=!0),t):(ya&106)===0||(ya&1073741824)!==0&&(Re&261930)===0?(mn=!0,t.memoizedState=a):(t=g0(),ge.lanes|=t,is|=t,n)}function l_(t,n,a,r,u){var f=Ct.p;Ct.p=f!==0&&8>f?f:8;var _=At.T,E={};E.types=_!==null?_.types:null,At.T=E,uh(t,!1,n,a);try{var I=u(),Z=At.S;if(Z!==null&&Z(E,I),I!==null&&typeof I=="object"&&typeof I.then=="function"){var rt=Gx(I,r);Jo(t,n,rt,yi(t))}else Jo(t,n,r,yi(t))}catch(gt){Jo(t,n,{then:function(){},status:"rejected",reason:gt},yi())}finally{Ct.p=f,_!==null&&E.types!==null&&(_.types=E.types),At.T=_}}function Wx(){}function oh(t,n,a,r){if(t.tag!==5)throw Error(s(476));var u=u_(t).queue;l_(t,u,n,De,a===null?Wx:function(){return c_(t),a(r)})}function u_(t){var n=t.memoizedState;if(n!==null)return n;n={memoizedState:De,baseState:De,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:Sa,lastRenderedState:De},next:null};var a={};return n.next={memoizedState:a,baseState:a,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:Sa,lastRenderedState:a},next:null},t.memoizedState=n,t=t.alternate,t!==null&&(t.memoizedState=n),n}function c_(t){var n=u_(t);n.next===null&&(n=t.alternate.memoizedState),Jo(t,n.next.queue,{},yi())}function lh(){return wn(Wr)}function f_(){return cn().memoizedState}function h_(){return cn().memoizedState}function jx(t){for(var n=t.return;n!==null;){switch(n.tag){case 24:case 3:var a=yi();t=Za(a);var r=Ka(n,t,a);r!==null&&(oi(r,n,a),qo(r,n,a)),n={cache:zf()},t.payload=n;return}n=n.return}}function Zx(t,n,a){var r=yi();a={lane:r,revertLane:0,gesture:null,action:a,hasEagerState:!1,eagerState:null,next:null},Mu(t)?p_(n,a):(a=Rf(t,n,a,r),a!==null&&(oi(a,t,r),m_(a,n,r)))}function d_(t,n,a){var r=yi();Jo(t,n,a,r)}function Jo(t,n,a,r){var u={lane:r,revertLane:0,gesture:null,action:a,hasEagerState:!1,eagerState:null,next:null};if(Mu(t))p_(n,u);else{var f=t.alternate;if(t.lanes===0&&(f===null||f.lanes===0)&&(f=n.lastRenderedReducer,f!==null))try{var _=n.lastRenderedState,E=f(_,a);if(u.hasEagerState=!0,u.eagerState=E,pi(E,_))return $l(t,n,u,0),Qe===null&&Jl(),!1}catch{}finally{}if(a=Rf(t,n,u,r),a!==null)return oi(a,t,r),m_(a,n,r),!0}return!1}function uh(t,n,a,r){if(r={lane:2,revertLane:$h(),gesture:null,action:r,hasEagerState:!1,eagerState:null,next:null},Mu(t)){if(n)throw Error(s(479))}else n=Rf(t,a,r,2),n!==null&&oi(n,t,2)}function Mu(t){var n=t.alternate;return t===ge||n!==null&&n===ge}function p_(t,n){Ar=mu=!0;var a=t.pending;a===null?n.next=n:(n.next=a.next,a.next=n),t.pending=n}function m_(t,n,a){if((a&4194048)!==0){var r=n.lanes;r&=t.pendingLanes,a|=r,n.lanes=a,ut(t,a)}}var Eu={readContext:wn,use:vu,useCallback:sn,useContext:sn,useEffect:sn,useImperativeHandle:sn,useLayoutEffect:sn,useInsertionEffect:sn,useMemo:sn,useReducer:sn,useRef:sn,useState:sn,useDebugValue:sn,useDeferredValue:sn,useTransition:sn,useSyncExternalStore:sn,useId:sn,useHostTransitionStatus:sn,useFormState:sn,useActionState:sn,useOptimistic:sn,useMemoCache:sn,useCacheRefresh:sn,useEffectEvent:sn},g_={readContext:wn,use:vu,useCallback:function(t,n){return jn().memoizedState=[t,n===void 0?null:n],t},useContext:wn,useEffect:$g,useImperativeHandle:function(t,n,a){a=a!=null?a.concat([t]):null,Su(4194308,4,i_.bind(null,n,t),a)},useLayoutEffect:function(t,n){return Su(4194308,4,t,n)},useInsertionEffect:function(t,n){Su(4,2,t,n)},useMemo:function(t,n){var a=jn();n=n===void 0?null:n;var r=t();if(Gs){ln(!0);try{t()}finally{ln(!1)}}return a.memoizedState=[r,n],r},useReducer:function(t,n,a){var r=jn();if(a!==void 0){var u=a(n);if(Gs){ln(!0);try{a(n)}finally{ln(!1)}}}else u=n;return r.memoizedState=r.baseState=u,t={pending:null,lanes:0,dispatch:null,lastRenderedReducer:t,lastRenderedState:u},r.queue=t,t=t.dispatch=Zx.bind(null,ge,t),[r.memoizedState,t]},useRef:function(t){var n=jn();return t={current:t},n.memoizedState=t},useState:function(t){t=nh(t);var n=t.queue,a=d_.bind(null,ge,n);return n.dispatch=a,[t.memoizedState,a]},useDebugValue:sh,useDeferredValue:function(t,n){var a=jn();return rh(a,t,n)},useTransition:function(){var t=nh(!1);return t=l_.bind(null,ge,t.queue,!0,!1),jn().memoizedState=t,[!1,t]},useSyncExternalStore:function(t,n,a){var r=ge,u=jn();if(Me){if(a===void 0)throw Error(s(407));a=a()}else{if(a=n(),Qe===null)throw Error(s(349));(Re&127)!==0||Ig(r,n,a)}u.memoizedState=a;var f={value:a,getSnapshot:n};return u.queue=f,$g(Fg.bind(null,r,f,t),[t]),r.flags|=2048,Cr(9,{destroy:void 0},Bg.bind(null,r,f,a,n),null),a},useId:function(){var t=jn(),n=Qe.identifierPrefix;if(Me){var a=$i,r=Ji;a=(r&~(1<<32-hn(r)-1)).toString(32)+a,n="_"+n+"R_"+a,a=gu++,0<a&&(n+="H"+a.toString(32)),n+="_"}else a=Vx++,n="_"+n+"r_"+a.toString(32)+"_";return t.memoizedState=n},useHostTransitionStatus:lh,useFormState:jg,useActionState:jg,useOptimistic:function(t){var n=jn();n.memoizedState=n.baseState=t;var a={pending:null,lanes:0,dispatch:null,lastRenderedReducer:null,lastRenderedState:null};return n.queue=a,n=uh.bind(null,ge,!0,a),a.dispatch=n,[t,n]},useMemoCache:$f,useCacheRefresh:function(){return jn().memoizedState=jx.bind(null,ge)},useEffectEvent:function(t){var n=jn(),a={impl:t};return n.memoizedState=a,function(){if((Ie&2)!==0)throw Error(s(440));return a.impl.apply(void 0,arguments)}}},__={readContext:wn,use:vu,useCallback:s_,useContext:wn,useEffect:ah,useImperativeHandle:a_,useInsertionEffect:e_,useLayoutEffect:n_,useMemo:r_,useReducer:yu,useRef:Jg,useState:function(){return yu(Sa)},useDebugValue:sh,useDeferredValue:function(t,n){var a=cn();return o_(a,Ye.memoizedState,t,n)},useTransition:function(){var t=yu(Sa)[0],n=cn().memoizedState;return[typeof t=="boolean"?t:Qo(t),n]},useSyncExternalStore:zg,useId:f_,useHostTransitionStatus:lh,useFormState:Zg,useActionState:Zg,useOptimistic:function(t,n){var a=cn();return Vg(a,Ye,t,n)},useMemoCache:$f,useCacheRefresh:h_,useEffectEvent:t_},Kx={readContext:wn,use:vu,useCallback:s_,useContext:wn,useEffect:ah,useImperativeHandle:a_,useInsertionEffect:e_,useLayoutEffect:n_,useMemo:r_,useReducer:eh,useRef:Jg,useState:function(){return eh(Sa)},useDebugValue:sh,useDeferredValue:function(t,n){var a=cn();return Ye===null?rh(a,t,n):o_(a,Ye.memoizedState,t,n)},useTransition:function(){var t=eh(Sa)[0],n=cn().memoizedState;return[typeof t=="boolean"?t:Qo(t),n]},useSyncExternalStore:zg,useId:f_,useHostTransitionStatus:lh,useFormState:Qg,useActionState:Qg,useOptimistic:function(t,n){var a=cn();return Ye!==null?Vg(a,Ye,t,n):(a.baseState=t,[t,a.queue.dispatch])},useMemoCache:$f,useCacheRefresh:h_,useEffectEvent:t_};function ch(t,n,a,r){n=t.memoizedState,a=a(r,n),a=a==null?n:z({},n,a),t.memoizedState=a,t.lanes===0&&(t.updateQueue.baseState=a)}var fh={enqueueSetState:function(t,n,a){t=t._reactInternals;var r=yi(),u=Za(r);u.payload=n,a!=null&&(u.callback=a),n=Ka(t,u,r),n!==null&&(oi(n,t,r),qo(n,t,r))},enqueueReplaceState:function(t,n,a){t=t._reactInternals;var r=yi(),u=Za(r);u.tag=1,u.payload=n,a!=null&&(u.callback=a),n=Ka(t,u,r),n!==null&&(oi(n,t,r),qo(n,t,r))},enqueueForceUpdate:function(t,n){t=t._reactInternals;var a=yi(),r=Za(a);r.tag=2,n!=null&&(r.callback=n),n=Ka(t,r,a),n!==null&&(oi(n,t,a),qo(n,t,a))}};function v_(t,n,a,r,u,f,_){return t=t.stateNode,typeof t.shouldComponentUpdate=="function"?t.shouldComponentUpdate(r,f,_):n.prototype&&n.prototype.isPureReactComponent?!Bo(a,r)||!Bo(u,f):!0}function y_(t,n,a,r){t=n.state,typeof n.componentWillReceiveProps=="function"&&n.componentWillReceiveProps(a,r),typeof n.UNSAFE_componentWillReceiveProps=="function"&&n.UNSAFE_componentWillReceiveProps(a,r),n.state!==t&&fh.enqueueReplaceState(n,n.state,null)}function Vs(t,n){var a=n;if("ref"in n){a={};for(var r in n)r!=="ref"&&(a[r]=n[r])}if(t=t.defaultProps){a===n&&(a=z({},a));for(var u in t)a[u]===void 0&&(a[u]=t[u])}return a}function S_(t){Ql(t)}function x_(t){console.error(t)}function M_(t){Ql(t)}function Tu(t,n){try{var a=t.onUncaughtError;a(n.value,{componentStack:n.stack})}catch(r){setTimeout(function(){throw r})}}function E_(t,n,a){try{var r=t.onCaughtError;r(a.value,{componentStack:a.stack,errorBoundary:n.tag===1?n.stateNode:null})}catch(u){setTimeout(function(){throw u})}}function hh(t,n,a){return a=Za(a),a.tag=3,a.payload={element:null},a.callback=function(){Tu(t,n)},a}function T_(t){return t=Za(t),t.tag=3,t}function b_(t,n,a,r){var u=a.type.getDerivedStateFromError;if(typeof u=="function"){var f=r.value;t.payload=function(){return u(f)},t.callback=function(){E_(n,a,r)}}var _=a.stateNode;_!==null&&typeof _.componentDidCatch=="function"&&(t.callback=function(){E_(n,a,r),typeof u!="function"&&(as===null?as=new Set([this]):as.add(this));var E=r.stack;this.componentDidCatch(r.value,{componentStack:E!==null?E:""})})}function Qx(t,n,a,r,u){if(a.flags|=32768,r!==null&&typeof r=="object"&&typeof r.then=="function"){if(n=a.alternate,n!==null&&Os(n,a,u,!0),a=Dn.current,a!==null){switch(a.tag){case 31:case 13:case 19:return Fn===null?Yu():a.alternate===null&&rn===0&&(rn=3),a.flags&=-257,a.flags|=65536,a.lanes=u,r===cu?a.flags|=16384:(n=a.updateQueue,n===null?a.updateQueue=new Set([r]):n.add(r),Kh(t,r,u)),!1;case 22:return a.flags|=65536,r===cu?a.flags|=16384:(n=a.updateQueue,n===null?(n={transitions:null,markerInstances:null,retryQueue:new Set([r])},a.updateQueue=n):(a=n.retryQueue,a===null?n.retryQueue=new Set([r]):a.add(r)),Kh(t,r,u)),!1}throw Error(s(435,a.tag))}return Kh(t,r,u),Yu(),!1}if(Me)return n=Dn.current,n!==null?((n.flags&65536)===0&&(n.flags|=256),n.flags|=65536,n.lanes=u,r!==Nf&&(t=Error(s(422),{cause:r}),Go(Ci(t,a)))):(r!==Nf&&(n=Error(s(423),{cause:r}),Go(Ci(n,a))),t=t.current.alternate,t.flags|=65536,u&=-u,t.lanes|=u,r=Ci(r,a),u=hh(t.stateNode,r,u),Vf(t,u),rn!==4&&(rn=2)),!1;var f=Error(s(520),{cause:r});if(f=Ci(f,a),rl===null?rl=[f]:rl.push(f),rn!==4&&(rn=2),n===null)return!0;r=Ci(r,a),a=n;do{switch(a.tag){case 3:return a.flags|=65536,t=u&-u,a.lanes|=t,t=hh(a.stateNode,r,t),Vf(a,t),!1;case 1:if(n=a.type,f=a.stateNode,(a.flags&128)===0&&(typeof n.getDerivedStateFromError=="function"||f!==null&&typeof f.componentDidCatch=="function"&&(as===null||!as.has(f))))return a.flags|=65536,u&=-u,a.lanes|=u,u=T_(u),b_(u,t,a,r),Vf(a,u),!1;break;case 22:if(a.memoizedState!==null)return a.flags|=65536,!1}a=a.return}while(a!==null);return!1}var dh=Error(s(461)),mn=!1;function Sn(t,n,a,r){n.child=t===null?wg(n,null,a,r):Hs(n,t.child,a,r)}function A_(t,n,a,r,u){a=a.render;var f=n.ref;if("ref"in r){var _={};for(var E in r)E!=="ref"&&(_[E]=r[E])}else _=r;return Ps(n),r=Zf(t,n,a,_,f,u),E=Kf(),t!==null&&!mn?(Qf(t,n,u),xa(t,n,u)):(Me&&E&&iu(n),n.flags|=1,Sn(t,n,r,u),n.child)}function R_(t,n,a,r,u){if(t===null){var f=a.type;return typeof f=="function"&&!Cf(f)&&f.defaultProps===void 0&&a.compare===null?(n.tag=15,n.type=f,C_(t,n,f,r,u)):(t=eu(a.type,null,r,n,n.mode,u),t.ref=n.ref,t.return=n,n.child=t)}if(f=t.child,!xh(t,u)){var _=f.memoizedProps;if(a=a.compare,a=a!==null?a:Bo,a(_,r)&&t.ref===n.ref)return xa(t,n,u)}return n.flags|=1,t=ma(f,r),t.ref=n.ref,t.return=n,n.child=t}function C_(t,n,a,r,u){if(t!==null){var f=t.memoizedProps;if(Bo(f,r)&&t.ref===n.ref)if(mn=!1,n.pendingProps=r=f,xh(t,u))(t.flags&131072)!==0&&(mn=!0);else return n.lanes=t.lanes,xa(t,n,u)}return ph(t,n,a,r,u)}function w_(t,n,a,r){var u=r.children,f=t!==null?t.memoizedState:null;if(t===null&&n.stateNode===null&&(n.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),r.mode==="hidden"){if((n.flags&128)!==0){if(f=f!==null?f.baseLanes|a:a,t!==null){for(r=n.child=t.child,u=0;r!==null;)u=u|r.lanes|r.childLanes,r=r.sibling;r=u&~f}else r=0,n.child=null;return D_(t,n,f,a,r)}if((a&536870912)!==0)n.memoizedState={baseLanes:0,cachePool:null},t!==null&&lu(n,f!==null?f.cachePool:null),f!==null?Ng(n,f):kf(),Lg(n);else return r=n.lanes=536870912,D_(t,n,f!==null?f.baseLanes|a:a,a,r)}else f!==null?(lu(n,f.cachePool),Ng(n,f),$a(),n.memoizedState=null):(t!==null&&lu(n,null),kf(),$a());return Sn(t,n,u,a),n.child}function $o(t,n){return t!==null&&t.tag===22||n.stateNode!==null||(n.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),n.sibling}function D_(t,n,a,r,u){var f=Bf();return f=f===null?null:{parent:dn._currentValue,pool:f},n.memoizedState={baseLanes:a,cachePool:f},t!==null&&lu(n,null),kf(),Lg(n),t!==null&&Os(t,n,r,!0),n.childLanes=u,null}function bu(t,n){return n=Au({mode:n.mode,children:n.children},t.mode),n.ref=t.ref,t.child=n,n.return=t,n}function U_(t,n,a){return Hs(n,t.child,null,a),t=bu(n,n.pendingProps),t.flags|=2,mi(n),n.memoizedState=null,t}function Jx(t,n,a){var r=n.pendingProps,u=(n.flags&128)!==0;if(n.flags&=-129,t===null){if(Me){if(r.mode==="hidden")return t=bu(n,r),n.lanes=536870912,t.memoizedState={baseLanes:0,cachePool:null},$o(null,t);if(qf(n),(t=Je)?(t=iv(t,Ui),t=t!==null&&t.data==="&"?t:null,t!==null&&(n.memoizedState={dehydrated:t,treeContext:Xa!==null?{id:Ji,overflow:$i}:null,retryLane:536870912,hydrationErrors:null},a=pg(t),a.return=n,n.child=a,bn=n,Je=null)):t=null,t===null)throw Ya(n);return n.lanes=536870912,null}return bu(n,r)}var f=t.memoizedState;if(f!==null){var _=f.dehydrated;if(qf(n),u)if(n.flags&256)n.flags&=-257,n=U_(t,n,a);else if(n.memoizedState!==null)n.child=t.child,n.flags|=128,n=null;else throw Error(s(558));else if(mn||Os(t,n,a,!1),u=(a&t.childLanes)!==0,mn||u){if(Qa.current===null){if(r=Qe,r!==null&&(_=Q(r,a),_!==0&&_!==f.retryLane))throw f.retryLane=_,Ds(t,_),oi(r,t,_),dh;Yu()}n=U_(t,n,a)}else t=f.treeContext,Je=Li(_.nextSibling),bn=n,Me=!0,ka=null,Ui=!1,t!==null&&_g(n,t),n=bu(n,r),n.flags|=134221824;return n}return t=ma(t.child,{mode:r.mode,children:r.children}),t.ref=n.ref,n.child=t,t.return=n,t}function wr(t,n){var a=n.ref;if(a===null)t!==null&&t.ref!==null&&(n.flags|=4194816);else{if(typeof a!="function"&&typeof a!="object")throw Error(s(284));(t===null||t.ref!==a)&&(n.flags|=4194816)}}function ph(t,n,a,r,u){return Ps(n),a=Zf(t,n,a,r,void 0,u),r=Kf(),t!==null&&!mn?(Qf(t,n,u),xa(t,n,u)):(Me&&r&&iu(n),n.flags|=1,Sn(t,n,a,u),n.child)}function N_(t,n,a,r,u,f){return Ps(n),n.updateQueue=null,a=Pg(n,r,a,u),Og(t),r=Kf(),t!==null&&!mn?(Qf(t,n,f),xa(t,n,f)):(Me&&r&&iu(n),n.flags|=1,Sn(t,n,a,f),n.child)}function L_(t,n,a,r,u){if(Ps(n),n.stateNode===null){var f=yr,_=a.contextType;typeof _=="object"&&_!==null&&(f=wn(_)),f=new a(r,f),n.memoizedState=f.state!==null&&f.state!==void 0?f.state:null,f.updater=fh,n.stateNode=f,f._reactInternals=n,f=n.stateNode,f.props=r,f.state=n.memoizedState,f.refs={},Hf(n),_=a.contextType,f.context=typeof _=="object"&&_!==null?wn(_):yr,f.state=n.memoizedState,_=a.getDerivedStateFromProps,typeof _=="function"&&(ch(n,a,_,r),f.state=n.memoizedState),typeof a.getDerivedStateFromProps=="function"||typeof f.getSnapshotBeforeUpdate=="function"||typeof f.UNSAFE_componentWillMount!="function"&&typeof f.componentWillMount!="function"||(_=f.state,typeof f.componentWillMount=="function"&&f.componentWillMount(),typeof f.UNSAFE_componentWillMount=="function"&&f.UNSAFE_componentWillMount(),_!==f.state&&fh.enqueueReplaceState(f,f.state,null),jo(n,r,f,u),Wo(),f.state=n.memoizedState),typeof f.componentDidMount=="function"&&(n.flags|=4194308),r=!0}else if(t===null){f=n.stateNode;var E=n.memoizedProps,I=Vs(a,E);f.props=I;var Z=f.context,rt=a.contextType;_=yr,typeof rt=="object"&&rt!==null&&(_=wn(rt));var gt=a.getDerivedStateFromProps;rt=typeof gt=="function"||typeof f.getSnapshotBeforeUpdate=="function",E=n.pendingProps!==E,rt||typeof f.UNSAFE_componentWillReceiveProps!="function"&&typeof f.componentWillReceiveProps!="function"||(E||Z!==_)&&y_(n,f,r,_),ja=!1;var q=n.memoizedState;f.state=q,jo(n,r,f,u),Wo(),Z=n.memoizedState,E||q!==Z||ja?(typeof gt=="function"&&(ch(n,a,gt,r),Z=n.memoizedState),(I=ja||v_(n,a,I,r,q,Z,_))?(rt||typeof f.UNSAFE_componentWillMount!="function"&&typeof f.componentWillMount!="function"||(typeof f.componentWillMount=="function"&&f.componentWillMount(),typeof f.UNSAFE_componentWillMount=="function"&&f.UNSAFE_componentWillMount()),typeof f.componentDidMount=="function"&&(n.flags|=4194308)):(typeof f.componentDidMount=="function"&&(n.flags|=4194308),n.memoizedProps=r,n.memoizedState=Z),f.props=r,f.state=Z,f.context=_,r=I):(typeof f.componentDidMount=="function"&&(n.flags|=4194308),r=!1)}else{f=n.stateNode,Gf(t,n),_=n.memoizedProps,rt=Vs(a,_),f.props=rt,gt=n.pendingProps,q=f.context,Z=a.contextType,I=yr,typeof Z=="object"&&Z!==null&&(I=wn(Z)),E=a.getDerivedStateFromProps,(Z=typeof E=="function"||typeof f.getSnapshotBeforeUpdate=="function")||typeof f.UNSAFE_componentWillReceiveProps!="function"&&typeof f.componentWillReceiveProps!="function"||(_!==gt||q!==I)&&y_(n,f,r,I),ja=!1,q=n.memoizedState,f.state=q,jo(n,r,f,u),Wo();var et=n.memoizedState;_!==gt||q!==et||ja||t!==null&&t.dependencies!==null&&ru(t.dependencies)?(typeof E=="function"&&(ch(n,a,E,r),et=n.memoizedState),(rt=ja||v_(n,a,rt,r,q,et,I)||t!==null&&t.dependencies!==null&&ru(t.dependencies))?(Z||typeof f.UNSAFE_componentWillUpdate!="function"&&typeof f.componentWillUpdate!="function"||(typeof f.componentWillUpdate=="function"&&f.componentWillUpdate(r,et,I),typeof f.UNSAFE_componentWillUpdate=="function"&&f.UNSAFE_componentWillUpdate(r,et,I)),typeof f.componentDidUpdate=="function"&&(n.flags|=4),typeof f.getSnapshotBeforeUpdate=="function"&&(n.flags|=1024)):(typeof f.componentDidUpdate!="function"||_===t.memoizedProps&&q===t.memoizedState||(n.flags|=4),typeof f.getSnapshotBeforeUpdate!="function"||_===t.memoizedProps&&q===t.memoizedState||(n.flags|=1024),n.memoizedProps=r,n.memoizedState=et),f.props=r,f.state=et,f.context=I,r=rt):(typeof f.componentDidUpdate!="function"||_===t.memoizedProps&&q===t.memoizedState||(n.flags|=4),typeof f.getSnapshotBeforeUpdate!="function"||_===t.memoizedProps&&q===t.memoizedState||(n.flags|=1024),r=!1)}return f=r,wr(t,n),r=(n.flags&128)!==0,f||r?(f=n.stateNode,a=r&&typeof a.getDerivedStateFromError!="function"?null:f.render(),n.flags|=1,t!==null&&r?(n.child=Hs(n,t.child,null,u),n.child=Hs(n,null,a,u)):Sn(t,n,a,u),n.memoizedState=f.state,t=n.child):t=xa(t,n,u),t}function O_(t,n,a,r){return Ns(),n.flags|=256,Sn(t,n,a,r),n.child}var mh={dehydrated:null,treeContext:null,retryLane:0,hydrationErrors:null};function gh(t){return{baseLanes:t,cachePool:Eg()}}function _h(t,n,a){return t=t!==null?t.childLanes&~a:0,n&&(t|=vi),t}function P_(t,n,a){var r=n.pendingProps,u=!1,f=(n.flags&128)!==0,_;if((_=f)||(_=t!==null&&t.memoizedState===null?!1:(Un.current&2)!==0),_&&(u=!0,n.flags&=-129),_=(n.flags&32)!==0,n.flags&=-33,t===null){if(Me){if(u?Ja(n):$a(),(t=Je)?(t=iv(t,Ui),t=t!==null&&t.data!=="&"?t:null,t!==null&&(n.memoizedState={dehydrated:t,treeContext:Xa!==null?{id:Ji,overflow:$i}:null,retryLane:536870912,hydrationErrors:null},a=pg(t),a.return=n,n.child=a,bn=n,Je=null)):t=null,t===null)throw Ya(n);return gd(t)?n.lanes=32:n.lanes=536870912,null}return f=r.children,r=r.fallback,u?($a(),u=n.mode,f=Au({mode:"hidden",children:f},u),r=Us(r,u,a,null),f.return=n,r.return=n,f.sibling=r,n.child=f,r=n.child,r.memoizedState=gh(a),r.childLanes=_h(t,_,a),n.memoizedState=mh,$o(null,r)):(Ja(n),vh(n,f))}var E=t.memoizedState;if(E!==null){var I=E.dehydrated;if(I!==null)return $x(t,n,f,_,r,I,E,a)}return u?($a(),u=r.fallback,f=n.mode,E=t.child,I=E.sibling,r=ma(E,{mode:"hidden",children:r.children}),r.subtreeFlags=E.subtreeFlags&1206910976,I!==null?u=ma(I,u):(u=Us(u,f,a,null),u.flags|=2),u.return=n,r.return=n,r.sibling=u,n.child=r,$o(null,r),r=n.child,u=t.child.memoizedState,u===null?u=gh(a):(f=u.cachePool,f!==null?(E=dn._currentValue,f=f.parent!==E?{parent:E,pool:E}:f):f=Eg(),u={baseLanes:u.baseLanes|a,cachePool:f}),r.memoizedState=u,r.childLanes=_h(t,_,a),n.memoizedState=mh,$o(t.child,r)):(Ja(n),a=t.child,t=a.sibling,a=ma(a,{mode:"visible",children:r.children}),a.return=n,a.sibling=null,t!==null&&(_=n.deletions,_===null?(n.deletions=[t],n.flags|=16):_.push(t)),n.child=a,n.memoizedState=null,a)}function vh(t,n){return n=Au({mode:"visible",children:n},t.mode),n.return=t,t.child=n}function Au(t,n){return t=ii(22,t,null,n),t.lanes=0,t}function Ru(t,n,a){return Hs(n,t.child,null,a),t=vh(n,n.pendingProps.children),t.flags|=2,n.memoizedState=null,t}function $x(t,n,a,r,u,f,_,E){if(a)return n.flags&256?(Ja(n),n.flags&=-257,Ru(t,n,E)):n.memoizedState!==null?($a(),n.child=t.child,n.flags|=128,null):($a(),f=u.fallback,_=n.mode,u=Au({mode:"visible",children:u.children},_),f=Us(f,_,E,null),f.flags|=2,u.return=n,f.return=n,u.sibling=f,n.child=u,Hs(n,t.child,null,E),u=n.child,u.memoizedState=gh(E),u.childLanes=_h(t,r,E),n.memoizedState=mh,$o(null,u));if(Ja(n),gd(f)){if(r=f.nextSibling&&f.nextSibling.dataset,r)var I=r.dgst;return r=I,r!==""&&(u=Error(s(419)),u.stack="",u.digest=r,Go({value:u,source:null,stack:null})),Ru(t,n,E)}if(mn||Os(t,n,E,!1),r=(E&t.childLanes)!==0,mn||r){if(Qa.current!==null)return Ru(t,n,E);if(r=Qe,r!==null&&(u=Q(r,E),u!==0&&u!==_.retryLane))throw _.retryLane=u,Ds(t,u),oi(r,t,u),dh;return md(f)||Yu(),Ru(t,n,E)}return md(f)?(n.flags|=192,n.child=t.child,null):(t=_.treeContext,Je=Li(f.nextSibling),bn=n,Me=!0,ka=null,Ui=!1,t!==null&&_g(n,t),n=vh(n,u.children),n.flags|=134221824,n)}function z_(t,n,a){t.lanes|=n;var r=t.alternate;r!==null&&(r.lanes|=n),su(t.return,n,a)}function I_(t){for(var n=null;t!==null;){var a=t.alternate;a!==null&&pu(a)===null&&(n=t),t=t.sibling}return n}function Cu(t,n,a,r,u,f){var _=t.memoizedState;_===null?t.memoizedState={isBackwards:n,rendering:null,renderingStartTime:0,last:r,tail:a,tailMode:u,treeForkCount:f}:(_.isBackwards=n,_.rendering=null,_.renderingStartTime=0,_.last=r,_.tail=a,_.tailMode=u,_.treeForkCount=f)}function yh(t){var n=t.child;for(t.child=null;n!==null;){var a=n.sibling;n.sibling=t.child,t.child=n,n=a}}function Sh(t,n,a){var r=n.pendingProps,u=r.revealOrder,f=r.tail;r=r.children;var _=Un.current;if(n.flags&128)return Zo(n,_),null;var E=(_&2)!==0;if(E?(_=_&1|2,n.flags|=128):_&=1,Zo(n,_),u==="backwards"&&t!==null?(yh(t),Sn(t,n,r,a),yh(t)):Sn(t,n,r,a),r=Me?Ho:0,!E&&t!==null&&(t.flags&128)!==0)t:for(t=n.child;t!==null;){if(t.tag===13)t.memoizedState!==null&&z_(t,a,n);else if(t.tag===19)z_(t,a,n);else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===n)break t;for(;t.sibling===null;){if(t.return===null||t.return===n)break t;t=t.return}t.sibling.return=t.return,t=t.sibling}switch(u){case"backwards":a=I_(n.child),a===null?(u=n.child,n.child=null):(u=a.sibling,a.sibling=null,yh(n)),Cu(n,!0,u,null,f,r);break;case"unstable_legacy-backwards":for(a=null,u=n.child,n.child=null;u!==null;){if(t=u.alternate,t!==null&&pu(t)===null){n.child=u;break}t=u.sibling,u.sibling=a,a=u,u=t}Cu(n,!0,a,null,f,r);break;case"together":Cu(n,!1,null,null,void 0,r);break;case"independent":n.memoizedState=null;break;default:a=I_(n.child),a===null?(u=n.child,n.child=null):(u=a.sibling,a.sibling=null),Cu(n,!1,u,a,f,r)}return n.child}function B_(t,n,a){var r=n.pendingProps;return qa(n,n.type,r.value),Sn(t,n,r.children,a),n.child}function xa(t,n,a){if(t!==null&&(n.dependencies=t.dependencies),is|=n.lanes,(a&n.childLanes)===0)if(t!==null){if(Os(t,n,a,!1),(a&n.childLanes)===0)return null}else return null;if(t!==null&&n.child!==t.child)throw Error(s(153));if(n.child!==null){for(t=n.child,a=ma(t,t.pendingProps),n.child=a,a.return=n;t.sibling!==null;)t=t.sibling,a=a.sibling=ma(t,t.pendingProps),a.return=n;a.sibling=null}return n.child}function xh(t,n){return(t.lanes&n)!==0?!0:(t=t.dependencies,!!(t!==null&&ru(t)))}function tM(t,n,a){switch(n.tag){case 3:nt(n,n.stateNode.containerInfo),qa(n,dn,t.memoizedState.cache),Ns();break;case 27:case 5:xt(n);break;case 4:nt(n,n.stateNode.containerInfo);break;case 10:qa(n,n.type,n.memoizedProps.value);break;case 31:if(n.memoizedState!==null)return n.flags|=128,qf(n),null;break;case 13:var r=n.memoizedState;if(r!==null){if(r.dehydrated!==null)return Ja(n),n.flags|=128,null;r=Os(t,n,a,!1);var u=n.child.childLanes;return r||(a&u)!==0?P_(t,n,a):(Ja(n),t=xa(t,n,a),t!==null?t.sibling:null)}Ja(n);break;case 19:if(n.flags&128)return Sh(t,n,a);if(u=(t.flags&128)!==0,r=(a&n.childLanes)!==0,r||(Os(t,n,a,!1),r=(a&n.childLanes)!==0),u){if(r)return Sh(t,n,a);n.flags|=128}if(u=n.memoizedState,u!==null&&(u.rendering=null,u.tail=null,u.lastEffect=null),Zo(n,Un.current),r)break;return null;case 22:return n.lanes=0,w_(t,n,a,n.pendingProps);case 24:qa(n,dn,t.memoizedState.cache)}return xa(t,n,a)}function F_(t,n,a){if(t!==null)if(t.memoizedProps!==n.pendingProps)mn=!0;else{if(!xh(t,a)&&(n.flags&128)===0)return mn=!1,tM(t,n,a);mn=(t.flags&131072)!==0}else mn=!1,Me&&(n.flags&1048576)!==0&&gg(n,Ho,n.index);switch(n.lanes=0,n.tag){case 16:t:{var r=n.pendingProps;if(t=Bs(n.elementType),n.type=t,typeof t=="function")Cf(t)?(r=Vs(t,r),n.tag=1,n=L_(null,n,t,r,a)):(n.tag=0,n=ph(null,n,t,r,a));else{if(t!=null){var u=t.$$typeof;if(u===k){n.tag=11,n=A_(null,n,t,r,a);break t}else if(u===ht){n.tag=14,n=R_(null,n,t,r,a);break t}else if(u===ft){n.tag=10,n.type=t,n=B_(null,n,a);break t}}throw n=wt(t)||t,Error(s(306,n,""))}}return n;case 0:return ph(t,n,n.type,n.pendingProps,a);case 1:return r=n.type,u=Vs(r,n.pendingProps),L_(t,n,r,u,a);case 3:t:{if(nt(n,n.stateNode.containerInfo),t===null)throw Error(s(387));r=n.pendingProps;var f=n.memoizedState;u=f.element,Gf(t,n),jo(n,r,null,a);var _=n.memoizedState;if(r=_.cache,qa(n,dn,r),r!==f.cache&&Pf(n,[dn],a,!0),Wo(),r=_.element,f.isDehydrated)if(f={element:r,isDehydrated:!1,cache:_.cache},n.updateQueue.baseState=f,n.memoizedState=f,n.flags&256){n=O_(t,n,r,a);break t}else if(r!==u){u=Ci(Error(s(424)),n),Go(u),n=O_(t,n,r,a);break t}else{switch(t=n.stateNode.containerInfo,t.nodeType){case 9:t=t.body;break;default:t=t.nodeName==="HTML"?t.ownerDocument.body:t}for(Je=Li(t.firstChild),bn=n,Me=!0,ka=null,Ui=!0,a=wg(n,null,r,a),n.child=a;a;)a.flags=a.flags&-3|134221824,a=a.sibling}else{if(Ns(),r===u){n=xa(t,n,a);break t}Sn(t,n,r,a)}n=n.child}return n;case 26:return wr(t,n),t===null?(a=cv(n.type,null,n.pendingProps,null))?n.memoizedState=a:Me||(n.stateNode=X0(n.type,n.pendingProps,O.current,n)):n.memoizedState=cv(n.type,t.memoizedProps,n.pendingProps,t.memoizedState),null;case 27:return xt(n),t===null&&Me&&(r=n.stateNode=rv(n.type,n.pendingProps,O.current),bn=n,Ui=!0,u=Je,os(n.type)?(_d=u,Je=Li(r.firstChild)):Je=u),Sn(t,n,n.pendingProps.children,a),wr(t,n),t===null&&(n.flags|=4194304),n.child;case 5:return t===null&&Me&&((u=r=Je)&&(r=jM(r,n.type,n.pendingProps,Ui),r!==null?(n.stateNode=r,bn=n,Je=Li(r.firstChild),Ui=!1,u=!0):u=!1),u||Ya(n)),xt(n),u=n.type,f=n.pendingProps,_=t!==null?t.memoizedProps:null,r=f.children,ld(u,f)?r=null:_!==null&&ld(u,_)&&(n.flags|=32),n.memoizedState!==null&&(u=Zf(t,n,Xx,null,null,a),Wr._currentValue=u),wr(t,n),Sn(t,n,r,a),n.child;case 6:return t===null&&Me&&((t=a=Je)&&(a=ZM(a,n.pendingProps,Ui),a!==null?(n.stateNode=a,bn=n,Je=null,t=!0):t=!1),t||Ya(n)),null;case 13:return P_(t,n,a);case 4:return nt(n,n.stateNode.containerInfo),r=n.pendingProps,t===null?n.child=Hs(n,null,r,a):Sn(t,n,r,a),n.child;case 11:return A_(t,n,n.type,n.pendingProps,a);case 7:return r=n.pendingProps,wr(t,n),Sn(t,n,r,a),n.child;case 8:return Sn(t,n,n.pendingProps.children,a),n.child;case 12:return Sn(t,n,n.pendingProps.children,a),n.child;case 10:return B_(t,n,a);case 9:return u=n.type._context,r=n.pendingProps.children,Ps(n),u=wn(u),r=r(u),n.flags|=1,Sn(t,n,r,a),n.child;case 14:return R_(t,n,n.type,n.pendingProps,a);case 15:return C_(t,n,n.type,n.pendingProps,a);case 19:return Sh(t,n,a);case 31:return Jx(t,n,a);case 22:return w_(t,n,a,n.pendingProps);case 24:return Ps(n),r=wn(dn),t===null?(u=Bf(),u===null&&(u=Qe,f=zf(),u.pooledCache=f,f.refCount++,f!==null&&(u.pooledCacheLanes|=a),u=f),n.memoizedState={parent:r,cache:u},Hf(n),qa(n,dn,u)):((t.lanes&a)!==0&&(Gf(t,n),jo(n,null,null,a),Wo()),u=t.memoizedState,f=n.memoizedState,u.parent!==r?(u={parent:r,cache:r},n.memoizedState=u,n.lanes===0&&(n.memoizedState=n.updateQueue.baseState=u),qa(n,dn,r)):(r=f.cache,qa(n,dn,r),r!==u.cache&&Pf(n,[dn],a,!0))),Sn(t,n,n.pendingProps.children,a),n.child;case 30:return n.stateNode===null&&(n.stateNode={autoName:null,paired:null,clones:null,ref:null}),r=n.pendingProps,r.name!=null&&r.name!=="auto"?n.flags|=t===null?18882560:18874368:Me&&iu(n),t!==null&&t.memoizedProps.name!==r.name?n.flags|=4194816:wr(t,n),Sn(t,n,r.children,a),n.child;case 29:throw n.pendingProps}throw Error(s(156,n.tag))}function Ma(t){t.flags|=4}function Mh(t,n,a,r,u){var f;if((f=(t.mode&32)!==0)&&(f=a===null?pv(n,r):pv(n,r)&&(r.src!==a.src||r.srcSet!==a.srcSet)),f){if(t.flags|=16777216,(u&335544128)===u)if(t.stateNode.complete)t.flags|=8192;else if(S0())t.flags|=8192;else throw Fs=cu,Ff}else t.flags&=-16777217}function H_(t,n){if(n.type!=="stylesheet"||(n.state.loading&4)!==0)t.flags&=-16777217;else if(t.flags|=16777216,!mv(n))if(S0())t.flags|=8192;else throw Fs=cu,Ff}function wu(t,n){n!==null&&(t.flags|=4),t.flags&16384&&(n=t.tag!==22?Ti():536870912,t.lanes|=n,Or|=n)}function tl(t,n){if(!Me)switch(t.tailMode){case"visible":break;case"collapsed":for(var a=t.tail,r=null;a!==null;)a.alternate!==null&&(r=a),a=a.sibling;r===null?n||t.tail===null?t.tail=null:t.tail.sibling=null:r.sibling=null;break;default:for(n=t.tail,a=null;n!==null;)n.alternate!==null&&(a=n),n=n.sibling;a===null?t.tail=null:a.sibling=null}}function $e(t){var n=t.alternate!==null&&t.alternate.child===t.child,a=0,r=0;if(n)for(var u=t.child;u!==null;)a|=u.lanes|u.childLanes,r|=u.subtreeFlags&1206910976,r|=u.flags&1206910976,u.return=t,u=u.sibling;else for(u=t.child;u!==null;)a|=u.lanes|u.childLanes,r|=u.subtreeFlags,r|=u.flags,u.return=t,u=u.sibling;return t.subtreeFlags|=r,t.childLanes=a,n}function eM(t,n,a){var r=n.pendingProps;switch(Uf(n),n.tag){case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return $e(n),null;case 1:return $e(n),null;case 3:return a=n.stateNode,r=null,t!==null&&(r=t.memoizedState.cache),n.memoizedState.cache!==r&&(n.flags|=2048),va(dn),vt(),a.pendingContext&&(a.context=a.pendingContext,a.pendingContext=null),(t===null||t.child===null)&&(Mr(n)?Ma(n):t===null||t.memoizedState.isDehydrated&&(n.flags&256)===0||(n.flags|=1024,Lf())),$e(n),null;case 26:var u=n.type,f=n.memoizedState;return t===null?(Ma(n),f!==null?($e(n),H_(n,f)):($e(n),Mh(n,u,null,r,a))):f?f!==t.memoizedState?(Ma(n),$e(n),H_(n,f)):($e(n),n.flags&=-16777217):(t=t.memoizedProps,t!==r&&Ma(n),$e(n),Mh(n,u,t,r,a)),null;case 27:if(mt(n),a=O.current,u=n.type,t!==null&&n.stateNode!=null)t.memoizedProps!==r&&Ma(n);else{if(!r){if(n.stateNode===null)throw Error(s(166));return $e(n),n.subtreeFlags&=-33554433,null}t=Se.current,Mr(n)?vg(n):(t=rv(u,r,a),n.stateNode=t,Ma(n))}return $e(n),n.subtreeFlags&=-33554433,null;case 5:if(mt(n),u=n.type,t!==null&&n.stateNode!=null)t.memoizedProps!==r&&Ma(n);else{if(!r){if(n.stateNode===null)throw Error(s(166));return $e(n),n.subtreeFlags&=-33554433,null}if(f=Se.current,Mr(n))vg(n);else{var _=fl(O.current);switch(f){case 1:f=_.createElementNS("http://www.w3.org/2000/svg",u);break;case 2:f=_.createElementNS("http://www.w3.org/1998/Math/MathML",u);break;default:switch(u){case"svg":f=_.createElementNS("http://www.w3.org/2000/svg",u);break;case"math":f=_.createElementNS("http://www.w3.org/1998/Math/MathML",u);break;case"script":f=_.createElement("div"),f.innerHTML="<script><\/script>",f=f.removeChild(f.firstChild);break;case"select":f=typeof r.is=="string"?_.createElement("select",{is:r.is}):_.createElement("select"),r.multiple?f.multiple=!0:r.size&&(f.size=r.size);break;default:f=typeof r.is=="string"?_.createElement(u,{is:r.is}):_.createElement(u)}}f[ee]=n,f[Gt]=r;t:for(_=n.child;_!==null;){if(_.tag===5||_.tag===6)f.appendChild(_.stateNode);else if(_.tag!==4&&_.tag!==27&&_.child!==null){_.child.return=_,_=_.child;continue}if(_===n)break t;for(;_.sibling===null;){if(_.return===null||_.return===n)break t;_=_.return}_.sibling.return=_.return,_=_.sibling}n.stateNode=f;t:switch(Ln(f,u,r),u){case"button":case"input":case"select":case"textarea":r=!!r.autoFocus;break t;case"img":r=!0;break t;default:r=!1}r&&Ma(n)}}return $e(n),n.subtreeFlags&=-33554433,Mh(n,n.type,t===null?null:t.memoizedProps,n.pendingProps,a),null;case 6:if(t&&n.stateNode!=null)t.memoizedProps!==r&&Ma(n);else{if(typeof r!="string"&&n.stateNode===null)throw Error(s(166));if(t=O.current,Mr(n)){if(t=n.stateNode,a=n.memoizedProps,r=null,u=bn,u!==null)switch(u.tag){case 27:case 5:r=u.memoizedProps}t[ee]=n,t=!!(t.nodeValue===a||r!==null&&r.suppressHydrationWarning===!0||F0(t.nodeValue,a)),t||Ya(n,!0)}else t=fl(t).createTextNode(r),t[ee]=n,n.stateNode=t}return $e(n),null;case 31:if(a=n.memoizedState,t===null||t.memoizedState!==null){if(r=Mr(n),a!==null){if(t===null){if(!r)throw Error(s(318));if(t=n.memoizedState,t=t!==null?t.dehydrated:null,!t)throw Error(s(557));t[ee]=n}else Ns(),(n.flags&128)===0&&(n.memoizedState=null),n.flags|=4;$e(n),t=!1}else a=Lf(),t!==null&&t.memoizedState!==null&&(t.memoizedState.hydrationErrors=a),t=!0;if(!t)return n.flags&256?(mi(n),n):(mi(n),null);if((n.flags&128)!==0)throw Error(s(558))}return $e(n),null;case 13:if(r=n.memoizedState,t===null||t.memoizedState!==null&&t.memoizedState.dehydrated!==null){if(u=Mr(n),r!==null&&r.dehydrated!==null){if(t===null){if(!u)throw Error(s(318));if(u=n.memoizedState,u=u!==null?u.dehydrated:null,!u)throw Error(s(317));u[ee]=n}else Ns(),(n.flags&128)===0&&(n.memoizedState=null),n.flags|=4;$e(n),u=!1}else u=Lf(),t!==null&&t.memoizedState!==null&&(t.memoizedState.hydrationErrors=u),u=!0;if(!u)return n.flags&256?(mi(n),n):(mi(n),null)}return mi(n),(n.flags&128)!==0?(n.lanes=a,n):(a=r!==null,t=t!==null&&t.memoizedState!==null,a&&(r=n.child,u=null,r.alternate!==null&&r.alternate.memoizedState!==null&&r.alternate.memoizedState.cachePool!==null&&(u=r.alternate.memoizedState.cachePool.pool),f=null,r.memoizedState!==null&&r.memoizedState.cachePool!==null&&(f=r.memoizedState.cachePool.pool),f!==u&&(r.flags|=2048)),a!==t&&a&&(n.child.flags|=8192),wu(n,n.updateQueue),$e(n),null);case 4:return vt(),t===null&&id(n.stateNode.containerInfo),n.flags|=67108864,$e(n),null;case 10:return va(n.type),$e(n),null;case 19:if(Wf(n),r=n.memoizedState,r===null)return $e(n),null;if(u=(n.flags&128)!==0,f=r.rendering,f===null)if(u)tl(r,!1);else{if(rn!==0||t!==null&&(t.flags&128)!==0)for(t=n.child;t!==null;){if(f=pu(t),f!==null){for(n.flags|=128,tl(r,!1),t=f.updateQueue,n.updateQueue=t,wu(n,t),n.subtreeFlags=0,t=a,a=n.child;a!==null;)dg(a,t),a=a.sibling;return Zo(n,Un.current&1|2),Me&&ga(n,r.treeForkCount),n.child}t=t.sibling}r.tail!==null&&V()>Gu&&(n.flags|=128,u=!0,tl(r,!1),n.lanes=4194304)}else{if(!u)if(t=pu(f),t!==null){if(n.flags|=128,u=!0,t=t.updateQueue,n.updateQueue=t,wu(n,t),tl(r,!0),r.tail===null&&r.tailMode!=="collapsed"&&r.tailMode!=="visible"&&!f.alternate&&!Me)return $e(n),null}else 2*V()-r.renderingStartTime>Gu&&a!==536870912&&(n.flags|=128,u=!0,tl(r,!1),n.lanes=4194304);r.isBackwards?(f.sibling=n.child,n.child=f):(t=r.last,t!==null?t.sibling=f:n.child=f,r.last=f)}if(r.tail!==null){t=r.tail;t:{for(a=t;a!==null;){if(a.alternate!==null){a=!1;break t}a=a.sibling}a=!0}return r.rendering=t,r.tail=t.sibling,r.renderingStartTime=V(),t.sibling=null,f=Un.current,f=u?f&1|2:f&1,r.tailMode==="visible"||r.tailMode==="collapsed"||!a||Me?Zo(n,f):(a=f,Nt(Dn,n),Nt(Un,a),Fn===null&&(Fn=n)),Me&&ga(n,r.treeForkCount),t}return $e(n),null;case 22:case 23:return mi(n),Yf(),r=n.memoizedState!==null,t!==null?t.memoizedState!==null!==r&&(n.flags|=8192):r&&(n.flags|=8192),r?(a&536870912)!==0&&(n.flags&128)===0&&($e(n),n.subtreeFlags&6&&(n.flags|=8192)):$e(n),a=n.updateQueue,a!==null&&wu(n,a.retryQueue),a=null,t!==null&&t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(a=t.memoizedState.cachePool.pool),r=null,n.memoizedState!==null&&n.memoizedState.cachePool!==null&&(r=n.memoizedState.cachePool.pool),r!==a&&(n.flags|=2048),t!==null&&ae(Is),null;case 24:return a=null,t!==null&&(a=t.memoizedState.cache),n.memoizedState.cache!==a&&(n.flags|=2048),va(dn),$e(n),null;case 25:return null;case 30:return n.flags|=33554432,$e(n),null}throw Error(s(156,n.tag))}function nM(t,n){switch(Uf(n),n.tag){case 1:return t=n.flags,t&65536?(n.flags=t&-65537|128,n):null;case 3:return va(dn),vt(),t=n.flags,(t&65536)!==0&&(t&128)===0?(n.flags=t&-65537|128,n):null;case 26:case 27:case 5:return mt(n),null;case 31:if(n.memoizedState!==null){if(mi(n),n.alternate===null)throw Error(s(340));Ns()}return t=n.flags,t&65536?(n.flags=t&-65537|128,n):null;case 13:if(mi(n),t=n.memoizedState,t!==null&&t.dehydrated!==null){if(n.alternate===null)throw Error(s(340));Ns()}return t=n.flags,t&65536?(n.flags=t&-65537|128,n):null;case 19:return Wf(n),t=n.flags,t&65536?(n.flags=t&-65537|128,t=n.memoizedState,t!==null&&(t.rendering=null,t.tail=null),n.flags|=4,n):null;case 4:return vt(),null;case 10:return va(n.type),null;case 22:case 23:return mi(n),Yf(),t!==null&&ae(Is),t=n.flags,t&65536?(n.flags=t&-65537|128,n):null;case 24:return va(dn),null;case 25:return null;default:return null}}function G_(t,n){switch(Uf(n),n.tag){case 3:va(dn),vt();break;case 26:case 27:case 5:mt(n);break;case 4:vt();break;case 31:n.memoizedState!==null&&mi(n);break;case 13:mi(n);break;case 19:Wf(n);break;case 10:va(n.type);break;case 22:case 23:mi(n),Yf(),t!==null&&ae(Is);break;case 24:va(dn)}}function el(t,n){try{var a=n.updateQueue,r=a!==null?a.lastEffect:null;if(r!==null){var u=r.next;a=u;do{if((a.tag&t)===t){r=void 0;var f=a.create,_=a.inst;r=f(),_.destroy=r}a=a.next}while(a!==u)}}catch(E){Ve(n,n.return,E)}}function ts(t,n,a){try{var r=n.updateQueue,u=r!==null?r.lastEffect:null;if(u!==null){var f=u.next;r=f;do{if((r.tag&t)===t){var _=r.inst,E=_.destroy;if(E!==void 0){_.destroy=void 0,u=n;var I=a,Z=E;try{Z()}catch(rt){Ve(u,I,rt)}}}r=r.next}while(r!==f)}}catch(rt){Ve(n,n.return,rt)}}function V_(t){var n=t.updateQueue;if(n!==null){var a=t.stateNode;try{Ug(n,a)}catch(r){Ve(t,t.return,r)}}}function X_(t,n,a){a.props=Vs(t.type,t.memoizedProps),a.state=t.memoizedState;try{a.componentWillUnmount()}catch(r){Ve(t,n,r)}}function ta(t,n){try{var a=t.ref;if(a!==null){switch(t.tag){case 26:case 27:case 5:var r=t.stateNode;break;case 30:var u=t.stateNode,f=da(t.memoizedProps,u);(u.ref===null||u.ref.name!==f)&&(u.ref=K0(f)),r=u.ref;break;case 7:if(t.stateNode===null){var _=new Si(t);m(t.child,!1,qM,_,void 0,void 0),t.stateNode=_}r=t.stateNode;break;default:r=t.stateNode}typeof a=="function"?t.refCleanup=a(r):a.current=r}}catch(E){Ve(t,n,E)}}function Nn(t,n){var a=t.ref,r=t.refCleanup;if(a!==null)if(typeof r=="function")try{r()}catch(u){Ve(t,n,u)}finally{t.refCleanup=null,t=t.alternate,t!=null&&(t.refCleanup=null)}else if(typeof a=="function")try{a(null)}catch(u){Ve(t,n,u)}else a.current=null}function Du(t,n){if((t.tag===5||t.tag===27||t.tag===6)&&t.alternate===null&&n!==null)for(var a=0;a<n.length;a++)nv(t.stateNode,n[a])}function k_(t){for(var n=t.return;n!==null&&(Th(n)&&nv(t.stateNode,n.stateNode),!Eh(n));)n=n.return}function nl(t){for(var n=t.return;n!==null&&(Th(n)&&WM(t.stateNode,n.stateNode),!Eh(n));)n=n.return}function Eh(t){return t.tag===5||t.tag===3||t.tag===27}function Th(t){return t&&t.tag===7&&t.stateNode!==null}function bh(t){var n=t.type,a=t.memoizedProps,r=t.stateNode;try{t:switch(n){case"button":case"input":case"select":case"textarea":a.autoFocus&&r.focus();break t;case"img":a.src?r.src=a.src:a.srcSet&&(r.srcset=a.srcSet)}}catch(u){Ve(t,t.return,u)}}function Ah(t,n,a){try{var r=t.stateNode;CM(r,t.type,a,n),r[Gt]=n}catch(u){Ve(t,t.return,u)}}function Y_(t){return t.tag===5||t.tag===3||t.tag===26||t.tag===27&&os(t.type)||t.tag===4}function Rh(t){t:for(;;){for(;t.sibling===null;){if(t.return===null||Y_(t.return))return null;t=t.return}for(t.sibling.return=t.return,t=t.sibling;t.tag!==5&&t.tag!==6&&t.tag!==18;){if(t.tag===27&&os(t.type)||t.flags&2||t.child===null||t.tag===4)continue t;t.child.return=t,t=t.child}if(!(t.flags&2))return t.stateNode}}function Ch(t,n,a,r){var u=t.tag;if(u===5||u===6)u=t.stateNode,n?(a.nodeType===9?a.body:a.nodeName==="HTML"?a.ownerDocument.body:a).insertBefore(u,n):(n=a.nodeType===9?a.body:a.nodeName==="HTML"?a.ownerDocument.body:a,n.appendChild(u),a=a._reactRootContainer,a!=null||n.onclick!==null||(n.onclick=Qi)),Du(t,r),Pe=!0;else if(u!==4&&(u===27&&(Du(t,r),r=null,os(t.type)&&(a=t.stateNode,n=null)),t=t.child,t!==null))for(Ch(t,n,a,r),t=t.sibling;t!==null;)Ch(t,n,a,r),t=t.sibling}function Uu(t,n,a,r){var u=t.tag;if(u===5||u===6)u=t.stateNode,n?a.insertBefore(u,n):a.appendChild(u),Du(t,r),Pe=!0;else if(u!==4&&(u===27&&(Du(t,r),r=null,os(t.type)&&(a=t.stateNode)),t=t.child,t!==null))for(Uu(t,n,a,r),t=t.sibling;t!==null;)Uu(t,n,a,r),t=t.sibling}function q_(t){var n=t.stateNode,a=t.memoizedProps;try{for(var r=t.type,u=n.attributes;u.length;)n.removeAttributeNode(u[0]);Ln(n,r,a),n[ee]=t,n[Gt]=a}catch(f){Ve(t,t.return,f)}}var Nu=!1,gi=null;function W_(t){(t.tag===30||(t.subtreeFlags&33554432)!==0)&&(Nu=!0)}var ea=null;function j_(){var t=ea;return ea=null,t}var ai=0;function Dr(t,n,a,r,u){return ai=0,Z_(t.child,n,a,r,u)}function Z_(t,n,a,r,u){for(var f=!1;t!==null;){if(t.tag===5){var _=t.stateNode;if(r!==null){var E=fd(_);r.push(E),E.view&&(f=!0)}else f||fd(_).view&&(f=!0);Nu=!0,j0(_,ai===0?n:n+"_"+ai,a),ai++}else(t.tag!==22||t.memoizedState===null)&&(t.tag===30&&u||Z_(t.child,n,a,r,u)&&(f=!0));t=t.sibling}return f}function na(t,n){for(;t!==null;)t.tag===5?Z0(t.stateNode,t.memoizedProps):(t.tag!==22||t.memoizedState===null)&&(t.tag===30&&n||na(t.child,n)),t=t.sibling}function Lu(t){if((t.subtreeFlags&18874368)!==0)for(t=t.child;t!==null;){if((t.tag!==22||t.memoizedState===null)&&(Lu(t),t.tag===30&&(t.flags&18874368)!==0&&t.stateNode.paired)){var n=t.memoizedProps;if(n.name==null||n.name==="auto")throw Error(s(544));var a=n.name;n=pa(n.default,n.share),n!=="none"&&(Dr(t,a,n,null,!1)||na(t.child,!1))}t=t.sibling}}function wh(t,n){if(t.tag===30){var a=t.stateNode,r=t.memoizedProps,u=da(r,a),f=pa(r.default,a.paired?r.share:r.enter);f!=="none"?Dr(t,u,f,null,!1)?(Lu(t),a.paired||n||Br(t,r.onEnter)):na(t.child,!1):Lu(t)}else if((t.subtreeFlags&33554432)!==0)for(t=t.child;t!==null;)wh(t,n),t=t.sibling;else Lu(t)}function Dh(t){if(gi!==null&&gi.size!==0){var n=gi;if((t.subtreeFlags&18874368)!==0)for(t=t.child;t!==null;){if(t.tag!==22||t.memoizedState===null){if(t.tag===30&&(t.flags&18874368)!==0){var a=t.memoizedProps,r=a.name;if(r!=null&&r!=="auto"){var u=n.get(r);if(u!==void 0){var f=pa(a.default,a.share);if(f!=="none"&&(Dr(t,r,f,null,!1)?(f=t.stateNode,u.paired=f,f.paired=u,Br(t,a.onShare)):na(t.child,!1)),n.delete(r),n.size===0)break}}}Dh(t)}t=t.sibling}}}function Uh(t){if(t.tag===30){var n=t.memoizedProps,a=da(n,t.stateNode),r=gi!==null?gi.get(a):void 0,u=pa(n.default,r!==void 0?n.share:n.exit);u!=="none"&&(Dr(t,a,u,null,!1)?r!==void 0?(u=t.stateNode,r.paired=u,u.paired=r,gi.delete(a),Br(t,n.onShare)):Br(t,n.onExit):na(t.child,!1)),gi!==null&&Dh(t)}else if((t.subtreeFlags&33554432)!==0)for(t=t.child;t!==null;)Uh(t),t=t.sibling;else gi!==null&&Dh(t)}function K_(t){for(t=t.child;t!==null;){if(t.tag===30){var n=t.memoizedProps,a=da(n,t.stateNode);n=pa(n.default,n.update),t.flags&=-5,n!=="none"&&Dr(t,a,n,t.memoizedState=[],!1)}else(t.subtreeFlags&33554432)!==0&&K_(t);t=t.sibling}}function Nh(t){if((t.subtreeFlags&18874368)!==0)for(t=t.child;t!==null;){if(t.tag!==22||t.memoizedState===null){if(t.tag===30&&(t.flags&18874368)!==0){var n=t.stateNode;n.paired!==null&&(n.paired=null,na(t.child,!1))}Nh(t)}t=t.sibling}}function Ou(t){if(t.tag===30)t.stateNode.paired=null,na(t.child,!1),Nh(t);else if((t.subtreeFlags&33554432)!==0)for(t=t.child;t!==null;)Ou(t),t=t.sibling;else Nh(t)}function Q_(t){for(t=t.child;t!==null;)t.tag===30?na(t.child,!1):(t.subtreeFlags&33554432)!==0&&Q_(t),t=t.sibling}function Lh(t,n,a,r,u,f,_){for(var E=!1;n!==null;){if(n.tag===5){var I=n.stateNode;if(f!==null&&ai<f.length){var Z=f[ai],rt=fd(I);(Z.view||rt.view)&&(E=!0);var gt;if(gt=(t.flags&4)===0)if(rt.clip)gt=!0;else{gt=Z.rect;var q=rt.rect;gt=gt.y!==q.y||gt.x!==q.x||gt.height!==q.height||gt.width!==q.width}gt&&(t.flags|=4),rt.abs?rt=!Z.abs:(Z=Z.rect,rt=rt.rect,rt=Z.height!==rt.height||Z.width!==rt.width),rt&&(t.flags|=32)}else t.flags|=32;(t.flags&4)!==0&&j0(I,ai===0?a:a+"_"+ai,u),E&&(t.flags&4)!==0||(ea===null&&(ea=[]),ea.push(I,ai===0?r:r+"_"+ai,n.memoizedProps)),ai++}else(n.tag!==22||n.memoizedState===null)&&(n.tag===30&&_?t.flags|=n.flags&32:Lh(t,n.child,a,r,u,f,_)&&(E=!0));n=n.sibling}return E}function J_(t,n){for(t=t.child;t!==null;){if(t.tag===30){var a=t.memoizedProps,r=t.stateNode,u=da(a,r),f=pa(a.default,a.update),_;_=t.memoizedState,t.memoizedState=null,r=t;var E=t.child;ai=0,u=Lh(r,E,u,u,f,_,!1),(t.flags&4)!==0&&u&&Br(t,a.onUpdate)}else(t.subtreeFlags&33554432)!==0&&J_(t);t=t.sibling}}var An=!1,Fe=!1,ia=!1,Oh=!1,$_=typeof WeakSet=="function"?WeakSet:Set,Rn=null,aa=!1,il=!1,Pu=!1,Ph=!1;function iM(t,n,a){if(t=t.containerInfo,rd=jr,t=ig(t),xf(t)){if("selectionStart"in t)var r={start:t.selectionStart,end:t.selectionEnd};else t:{r=(r=t.ownerDocument)&&r.defaultView||window;var u=r.getSelection&&r.getSelection();if(u&&u.rangeCount!==0){r=u.anchorNode;var f=u.anchorOffset,_=u.focusNode;u=u.focusOffset;try{r.nodeType,_.nodeType}catch{r=null;break t}var E=0,I=-1,Z=-1,rt=0,gt=0,q=t,et=null;e:for(;;){for(var Ut;q!==r||f!==0&&q.nodeType!==3||(I=E+f),q!==_||u!==0&&q.nodeType!==3||(Z=E+u),q.nodeType===3&&(E+=q.nodeValue.length),(Ut=q.firstChild)!==null;)et=q,q=Ut;for(;;){if(q===t)break e;if(et===r&&++rt===f&&(I=E),et===_&&++gt===u&&(Z=E),(Ut=q.nextSibling)!==null)break;q=et,et=q.parentNode}q=Ut}r=I===-1||Z===-1?null:{start:I,end:Z}}else r=null}r=r||{start:0,end:0}}else r=null;for(od={focusedElem:t,selectionRange:r},jr=!1,a=(a&335544064)===a,Rn=n,n=a?9270:1024;Rn!==null;){if(t=Rn,a&&(r=t.deletions,r!==null))for(f=0;f<r.length;f++)a&&Uh(r[f]);if(t.alternate===null&&(t.flags&2)!==0)a&&W_(t),zu(a);else{if(t.tag===22){if(r=t.alternate,t.memoizedState!==null){r!==null&&r.memoizedState===null&&a&&Uh(r),zu(a);continue}else if(r!==null&&r.memoizedState!==null){a&&W_(t),zu(a);continue}}r=t.child,(t.subtreeFlags&n)!==0&&r!==null?(r.return=t,Rn=r):(a&&K_(t),zu(a))}}gi=null}function zu(t){for(;Rn!==null;){var n=Rn,a=t,r=n.alternate,u=n.flags;switch(n.tag){case 0:case 11:case 15:break;case 1:if((u&1024)!==0&&r!==null){a=void 0,u=r.memoizedProps,r=r.memoizedState;var f=n.stateNode;try{var _=Vs(n.type,u);a=f.getSnapshotBeforeUpdate(_,r),f.__reactInternalSnapshotBeforeUpdate=a}catch(E){Ve(n,n.return,E)}}break;case 3:if((u&1024)!==0){if(r=n.stateNode.containerInfo,a=r.nodeType,a===9)pd(r);else if(a===1)switch(r.nodeName){case"HEAD":case"HTML":case"BODY":pd(r);break;default:r.textContent=""}}break;case 5:case 26:case 27:case 6:case 4:case 17:break;case 30:a&&r!==null&&(a=da(r.memoizedProps,r.stateNode),u=n.memoizedProps,u=pa(u.default,u.update),u!=="none"&&Dr(r,a,u,r.memoizedState=[],!0));break;default:if((u&1024)!==0)throw Error(s(163))}if(r=n.sibling,r!==null){r.return=n.return,Rn=r;break}Rn=n.return}}function t0(t,n,a){var r=a.flags;switch(a.tag){case 0:case 11:case 15:sa(t,a),r&4&&el(5,a);break;case 1:if(sa(t,a),r&4)if(t=a.stateNode,n===null)try{t.componentDidMount()}catch(_){Ve(a,a.return,_)}else{var u=Vs(a.type,n.memoizedProps);n=n.memoizedState;try{t.componentDidUpdate(u,n,t.__reactInternalSnapshotBeforeUpdate)}catch(_){Ve(a,a.return,_)}}r&64&&V_(a),r&512&&ta(a,a.return);break;case 3:if(sa(t,a),r&64&&(t=a.updateQueue,t!==null)){if(n=null,a.child!==null)switch(a.child.tag){case 27:case 5:n=a.child.stateNode;break;case 1:n=a.child.stateNode}try{Ug(t,n)}catch(_){Ve(a,a.return,_)}}break;case 27:n===null&&r&4&&q_(a);case 26:case 5:sa(t,a),n===null&&r&4&&bh(a),r&512&&ta(a,a.return);break;case 12:sa(t,a);break;case 31:sa(t,a),r&4&&a0(t,a);break;case 13:sa(t,a),r&4&&s0(t,a),r&64&&(t=a.memoizedState,t!==null&&(t=t.dehydrated,t!==null&&(a=mM.bind(null,a),KM(t,a))));break;case 22:if(r=a.memoizedState!==null||An,!r){var f=n!==null&&n.memoizedState!==null||Fe;n=An,u=Fe,An=r,(Fe=f)&&!u?(r=2,(a.subtreeFlags&8772)!==0&&(r|=1),Vi(t,a,r)):sa(t,a),An=n,Fe=u}break;case 30:sa(t,a),r&512&&ta(a,a.return);break;case 7:r&512&&ta(a,a.return);default:sa(t,a)}}function zh(t,n){for(t=t.child;t!==null;)e0(t,n),t=t.sibling}function e0(t,n){switch(t.tag){case 5:case 26:try{var a=t.stateNode;if(n){var r=a.style;typeof r.setProperty=="function"?r.setProperty("display","none","important"):r.display="none"}else{var u=t.stateNode,f=t.memoizedProps.style,_=f!=null&&f.hasOwnProperty("display")?f.display:null;u.style.display=_==null||typeof _=="boolean"?"":(""+_).trim()}}catch(I){Ve(t,t.return,I)}Ih(t,n);break;case 6:try{t.stateNode.nodeValue=n?"":t.memoizedProps,Pe=!0}catch(I){Ve(t,t.return,I)}break;case 18:try{var E=t.stateNode;n?W0(E,!0):W0(t.stateNode,!1)}catch(I){Ve(t,t.return,I)}break;case 22:case 23:t.memoizedState===null&&zh(t,n);break;default:zh(t,n)}}function Ih(t,n){if(t.subtreeFlags&67108864)for(t=t.child;t!==null;){t:{var a=t,r=n;switch(a.tag){case 4:e0(a,r);break t;case 22:a.memoizedState===null&&Ih(a,r);break t;default:Ih(a,r)}}t=t.sibling}}function n0(t){var n=t.alternate;n!==null&&(t.alternate=null,n0(n)),t.child=null,t.deletions=null,t.sibling=null,t.tag===5&&(n=t.stateNode,n!==null&&we(n)),t.stateNode=null,t.return=null,t.dependencies=null,t.memoizedProps=null,t.memoizedState=null,t.pendingProps=null,t.stateNode=null,t.updateQueue=null}var en=null,si=!1;function Hi(t,n,a){for(a=a.child;a!==null;)i0(t,n,a),a=a.sibling}function i0(t,n,a){if(ke&&typeof ke.onCommitFiberUnmount=="function")try{ke.onCommitFiberUnmount(Te,a)}catch{}switch(a.tag){case 26:Fe||Nn(a,n),Hi(t,n,a),a.memoizedState?a.memoizedState.count--:a.stateNode&&!Fe&&(a=a.stateNode,a.parentNode.removeChild(a));break;case 27:Fe||Nn(a,n),nl(a);var r=en,u=si;os(a.type)&&(en=a.stateNode,si=!1),Hi(t,n,a),ov(a.stateNode,a.type,a.memoizedProps),en=r,si=u;break;case 5:Fe||Nn(a,n),nl(a);case 6:if(a.tag===6&&nl(a),r=en,u=si,en=null,Hi(t,n,a),en=r,si=u,en!==null)if(si)try{(en.nodeType===9?en.body:en.nodeName==="HTML"?en.ownerDocument.body:en).removeChild(a.stateNode),Pe=!0}catch(f){Ve(a,n,f)}else try{en.removeChild(a.stateNode),Pe=!0}catch(f){Ve(a,n,f)}break;case 18:en!==null&&(si?(t=en,q0(t.nodeType===9?t.body:t.nodeName==="HTML"?t.ownerDocument.body:t,a.stateNode),Zr(t)):q0(en,a.stateNode));break;case 4:r=en,u=si,en=a.stateNode.containerInfo,si=!0,Hi(t,n,a),en=r,si=u;break;case 0:case 11:case 14:case 15:ts(2,a,n),Fe||ts(4,a,n),Hi(t,n,a);break;case 1:Fe||(Nn(a,n),r=a.stateNode,typeof r.componentWillUnmount=="function"&&X_(a,n,r)),Hi(t,n,a);break;case 21:Hi(t,n,a);break;case 22:Fe=(r=Fe)||a.memoizedState!==null,Hi(t,n,a),Fe=r;break;case 30:Nn(a,n),Hi(t,n,a);break;case 7:Fe||Nn(a,n),Hi(t,n,a);break;default:Hi(t,n,a)}}function a0(t,n){if(n.memoizedState===null&&(t=n.alternate,t!==null&&(t=t.memoizedState,t!==null))){t=t.dehydrated;try{Zr(t)}catch(a){Ve(n,n.return,a)}}}function s0(t,n){if(n.memoizedState===null&&(t=n.alternate,t!==null&&(t=t.memoizedState,t!==null&&(t=t.dehydrated,t!==null))))try{Zr(t)}catch(a){Ve(n,n.return,a)}}function aM(t){switch(t.tag){case 31:case 13:case 19:var n=t.stateNode;return n===null&&(n=t.stateNode=new $_),n;case 22:return t=t.stateNode,n=t._retryCache,n===null&&(n=t._retryCache=new $_),n;default:throw Error(s(435,t.tag))}}function Iu(t,n){var a=aM(t);n.forEach(function(r){if(!a.has(r)){a.add(r);var u=gM.bind(null,t,r);r.then(u,u)}})}function Zn(t,n,a){var r=n.deletions;if(r!==null)for(var u=0;u<r.length;u++){var f=r[u],_=t,E=n,I=E;t:for(;I!==null;){switch(I.tag){case 27:if(os(I.type)){en=I.stateNode,si=!1;break t}break;case 5:en=I.stateNode,si=!1;break t;case 3:case 4:en=I.stateNode.containerInfo,si=!0;break t}I=I.return}if(en===null)throw Error(s(160));i0(_,E,f),en=null,si=!1,_=f.alternate,_!==null&&(_.return=null),f.return=null}if(n.subtreeFlags&13886)for(n=n.child;n!==null;)r0(n,t,a),n=n.sibling}var Gi=null;function r0(t,n,a){var r=t.alternate,u=t.flags;switch(t.tag){case 0:case 11:case 14:case 15:if(u&4&&(r=t.updateQueue,r=r!==null?r.events:null,r!==null))for(var f=0;f<r.length;f++){var _=r[f];_.ref.impl=_.nextImpl}Zn(n,t,a),Kn(t),u&4&&(ts(3,t,t.return),el(3,t),ts(5,t,t.return));break;case 1:Zn(n,t,a),Kn(t),u&512&&(Fe||r===null||Nn(r,r.return)),u&64&&An&&(t=t.updateQueue,t!==null&&(n=t.callbacks,n!==null&&(a=t.shared.hiddenCallbacks,t.shared.hiddenCallbacks=a===null?n:a.concat(n))));break;case 26:if(f=Gi,Zn(n,t,a),Kn(t),u&512&&(Fe||r===null||Nn(r,r.return)),u&4)if(u=r!==null?r.memoizedState:null,a=t.memoizedState,r===null)if(a===null)if(t.stateNode===null)if(An)t.stateNode=X0(t.type,t.memoizedProps,n.containerInfo,t);else{t:{n=t.type,a=t.memoizedProps,u=f.ownerDocument||f;e:switch(n){case"title":r=u.getElementsByTagName("title")[0],(!r||r[Qt]||r[ee]||r.namespaceURI==="http://www.w3.org/2000/svg"||r.hasAttribute("itemprop"))&&(r=u.createElement(n),u.head.insertBefore(r,u.querySelector("head > title"))),Ln(r,n,a),r[ee]=t,pe(r),n=r;break t;case"link":if(f=dv("link","href",u).get(n+(a.href||""))){for(_=0;_<f.length;_++)if(r=f[_],r.getAttribute("href")===(a.href==null||a.href===""?null:a.href)&&r.getAttribute("rel")===(a.rel==null?null:a.rel)&&r.getAttribute("title")===(a.title==null?null:a.title)&&r.getAttribute("crossorigin")===(a.crossOrigin==null?null:a.crossOrigin)){f.splice(_,1);break e}}r=u.createElement(n),Ln(r,n,a),u.head.appendChild(r);break;case"meta":if(f=dv("meta","content",u).get(n+(a.content||""))){for(_=0;_<f.length;_++)if(r=f[_],r.getAttribute("content")===(a.content==null?null:""+a.content)&&r.getAttribute("name")===(a.name==null?null:a.name)&&r.getAttribute("property")===(a.property==null?null:a.property)&&r.getAttribute("http-equiv")===(a.httpEquiv==null?null:a.httpEquiv)&&r.getAttribute("charset")===(a.charSet==null?null:a.charSet)){f.splice(_,1);break e}}r=u.createElement(n),Ln(r,n,a),u.head.appendChild(r);break;default:throw Error(s(468,n))}r[ee]=t,pe(r),n=r}t.stateNode=n}else An||xd(f,t.type,t.stateNode);else t.stateNode=hv(f,a,t.memoizedProps);else u!==a?(u===null?(n=r.stateNode,n===null||Fe||n.parentNode.removeChild(n)):u.count--,a===null?An||xd(f,t.type,t.stateNode):hv(f,a,t.memoizedProps)):a===null&&t.stateNode!==null&&Ah(t,t.memoizedProps,r.memoizedProps);break;case 27:Zn(n,t,a),Kn(t),u&512&&(Fe||r===null||Nn(r,r.return)),r!==null&&u&4&&Ah(t,t.memoizedProps,r.memoizedProps);break;case 5:if(f=ia,ia=!1,Zn(n,t,a),ia=f,Kn(t),u&512&&(Fe||r===null||Nn(r,r.return)),t.flags&32){n=t.stateNode;try{hr(n,""),Pe=!0}catch(rt){Ve(t,t.return,rt)}}u&4&&t.stateNode!=null&&(n=t.memoizedProps,Ah(t,n,r!==null?r.memoizedProps:n)),u&1024&&(Oh=!0);break;case 6:if(Zn(n,t,a),Kn(t),u&4){if(t.stateNode===null)throw Error(s(162));n=t.memoizedProps,a=t.stateNode;try{a.nodeValue=n,Pe=!0}catch(rt){Ve(t,t.return,rt)}}break;case 3:if(Pe=!1,Ju=null,f=Gi,Gi=hl(n.containerInfo),Zn(n,t,a),Gi=f,Kn(t),u&4&&r!==null&&r.memoizedState.isDehydrated)try{Zr(n.containerInfo)}catch(rt){Ve(t,t.return,rt)}Oh&&(Oh=!1,o0(t)),Pe=!1;break;case 4:u=ia,ia=An,r=Rm(),f=Gi,Gi=hl(t.stateNode.containerInfo),Zn(n,t,a),Kn(t),Gi=f,Pe&&il&&(Pu=!0),Pe=r,ia=u;break;case 12:Zn(n,t,a),Kn(t);break;case 31:Zn(n,t,a),Kn(t),u&4&&(n=t.updateQueue,n!==null&&(t.updateQueue=null,Iu(t,n)));break;case 13:Zn(n,t,a),Kn(t),t.child.flags&8192&&t.memoizedState!==null!=(r!==null&&r.memoizedState!==null)&&(Hu=V()),u&4&&(n=t.updateQueue,n!==null&&(t.updateQueue=null,Iu(t,n)));break;case 22:f=t.memoizedState!==null,_=r!==null&&r.memoizedState!==null;var E=An,I=Fe,Z=ia;An=E||f,ia=Z||f,Fe=I||_,Zn(n,t,a),Fe=I,ia=Z,An=E,Kn(t),u&8192&&(n=t.stateNode,n._visibility=f?n._visibility&-2:n._visibility|1,!f||r===null||_||An||Fe||(n=_||Fe,a=An,r=Fe,An=f||An,Fe=n,es(t,2),An=a,Fe=r),!f&&ia||zh(t,f)),u&4&&(n=t.updateQueue,n!==null&&(a=n.retryQueue,a!==null&&(n.retryQueue=null,Iu(t,a))));break;case 19:Zn(n,t,a),Kn(t),u&4&&(n=t.updateQueue,n!==null&&(t.updateQueue=null,Iu(t,n)));break;case 30:u&512&&(Fe||r===null||Nn(r,r.return)),u=Rm(),f=il,_=(a&335544064)===a,E=t.memoizedProps,il=_&&pa(E.default,E.update)!=="none",Zn(n,t,a),Kn(t),_&&r!==null&&Pe&&(t.flags|=4),il=f,Pe=u;break;case 21:break;case 7:u&512&&(Fe||r===null||Nn(r,r.return)),r&&r.stateNode!==null&&(r.stateNode._fragmentFiber=t);default:Zn(n,t,a),Kn(t)}}function Kn(t){var n=t.flags;if(n&2){try{for(var a,r=t.return;r!==null;){if(Y_(r)){a=r;break}r=r.return}r=null;for(var u=t.return;u!==null;){if(Th(u)){var f=u.stateNode;r===null?r=[f]:r.push(f)}if(Eh(u))break;u=u.return}var _=r;if(a==null)throw Error(s(160));switch(a.tag){case 27:var E=a.stateNode,I=Rh(t);Uu(t,I,E,_);break;case 5:var Z=a.stateNode;a.flags&32&&(hr(Z,""),a.flags&=-33);var rt=Rh(t);Uu(t,rt,Z,_);break;case 3:case 4:var gt=a.stateNode.containerInfo,q=Rh(t);Ch(t,q,gt,_);break;default:throw Error(s(161))}}catch(et){Ve(t,t.return,et)}t.flags&=-3}n&4096&&(t.flags&=-4097)}function o0(t){if(t.subtreeFlags&1024)for(t=t.child;t!==null;){var n=t;o0(n),n.tag===5&&n.flags&1024&&(n=n.stateNode,jr=!0,n.reset(),jr=!1),t=t.sibling}}function Ur(t,n){if(n.subtreeFlags&9270)for(n=n.child;n!==null;)l0(n,t),n=n.sibling;else J_(n)}function l0(t,n){var a=t.alternate;if(a===null)wh(t,!1);else switch(t.tag){case 3:if(Ph=aa=!1,j_(),Ur(n,t),!aa&&!Pu){if(t=ea,t!==null)for(var r=0;r<t.length;r+=3){a=t[r];var u=t[r+1];Z0(a,t[r+2]),a=a.ownerDocument.documentElement,a!==null&&a.animate({opacity:[0,0],pointerEvents:["none","none"]},{duration:0,fill:"forwards",pseudoElement:"::view-transition-group("+u+")"})}t=n.containerInfo,t=t.nodeType===9?t.documentElement:t.ownerDocument.documentElement,t!==null&&t.style.viewTransitionName===""&&(t.style.viewTransitionName="none",t.animate({opacity:[0,0],pointerEvents:["none","none"]},{duration:0,fill:"forwards",pseudoElement:"::view-transition-group(root)"}),t.animate({width:[0,0],height:[0,0]},{duration:0,fill:"forwards",pseudoElement:"::view-transition"})),Ph=!0}ea=null;break;case 5:Ur(n,t);break;case 4:r=aa,aa=!1,Ur(n,t),aa&&(Pu=!0),aa=r;break;case 22:t.memoizedState===null&&(a.memoizedState!==null?wh(t,!1):Ur(n,t));break;case 30:r=aa,u=j_(),aa=!1,Ur(n,t),aa&&(t.flags|=4);var f=t.memoizedProps,_=t.stateNode;n=da(f,_),_=da(a.memoizedProps,_);var E=pa(f.default,f.update);E==="none"?n=!1:(f=a.memoizedState,a.memoizedState=null,a=t.child,ai=0,n=Lh(t,a,n,_,E,f,!0),ai!==(f===null?0:f.length)&&(t.flags|=32)),(t.flags&4)!==0&&n?(Br(t,t.memoizedProps.onUpdate),ea=u):u!==null&&(u.push.apply(u,ea),ea=u),aa=(t.flags&32)!==0?!0:r;break;default:Ur(n,t)}}function sa(t,n){if(n.subtreeFlags&8772)for(n=n.child;n!==null;)t0(t,n.alternate,n),n=n.sibling}function es(t,n){for(t=t.child;t!==null;){var a=t,r=n;switch(a.tag){case 0:case 11:case 14:case 15:ts(4,a,a.return),es(a,r);break;case 1:Nn(a,a.return);var u=a.stateNode;typeof u.componentWillUnmount=="function"&&X_(a,a.return,u),es(a,r);break;case 27:(r&2)!==0&&ov(a.stateNode,a.type,a.memoizedProps);case 5:Nn(a,a.return),a.tag!==5&&a.tag!==27||nl(a),es(a,r);break;case 6:nl(a);break;case 26:Nn(a,a.return),u=a.stateNode,a.memoizedState!==null||u===null||Fe||u.parentNode.removeChild(u),es(a,r);break;case 22:a.memoizedState===null&&es(a,r);break;case 30:Nn(a,a.return),es(a,r);break;case 7:Nn(a,a.return);default:es(a,r)}t=t.sibling}}function Vi(t,n,a){for(a=(n.subtreeFlags&8772)!==0?a:a&-2,n=n.child;n!==null;){var r=n.alternate,u=t,f=n,_=f.flags,E=(a&1)!==0;switch(f.tag){case 0:case 11:case 15:Vi(u,f,a),el(4,f);break;case 1:if(Vi(u,f,a),r=f,u=r.stateNode,typeof u.componentDidMount=="function")try{u.componentDidMount()}catch(rt){Ve(r,r.return,rt)}if(r=f,u=r.updateQueue,u!==null){var I=r.stateNode;try{var Z=u.shared.hiddenCallbacks;if(Z!==null)for(u.shared.hiddenCallbacks=null,u=0;u<Z.length;u++)Dg(Z[u],I)}catch(rt){Ve(r,r.return,rt)}}E&&_&64&&V_(f),ta(f,f.return);break;case 27:(a&2)!==0&&q_(f);case 5:f.tag!==5&&f.tag!==27||k_(f),Vi(u,f,a),E&&r===null&&_&4&&bh(f),ta(f,f.return);break;case 6:k_(f);break;case 26:I=f.stateNode,f.memoizedState!==null||I===null||An||xd(hl(I.ownerDocument),f.type,I),Vi(u,f,a),E&&r===null&&_&4&&bh(f),ta(f,f.return);break;case 12:Vi(u,f,a);break;case 31:Vi(u,f,a),E&&_&4&&a0(u,f);break;case 13:Vi(u,f,a),E&&_&4&&s0(u,f);break;case 22:f.memoizedState===null&&Vi(u,f,a),ta(f,f.return);break;case 30:Vi(u,f,a),ta(f,f.return);break;case 7:ta(f,f.return);default:Vi(u,f,a)}n=n.sibling}}function Bh(t,n){var a=null;t!==null&&t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(a=t.memoizedState.cachePool.pool),t=null,n.memoizedState!==null&&n.memoizedState.cachePool!==null&&(t=n.memoizedState.cachePool.pool),t!==a&&(t!=null&&t.refCount++,a!=null&&Vo(a))}function Fh(t,n){t=null,n.alternate!==null&&(t=n.alternate.memoizedState.cache),n=n.memoizedState.cache,n!==t&&(n.refCount++,t!=null&&Vo(t))}function Ni(t,n,a,r){var u=(a&335544064)===a;if(n.subtreeFlags&(u?10262:10256))for(n=n.child;n!==null;)u0(t,n,a,r),n=n.sibling;else u&&Q_(n)}function u0(t,n,a,r){var u=(a&335544064)===a;u&&n.alternate===null&&n.return!==null&&n.return.alternate!==null&&Ou(n);var f=n.flags;switch(n.tag){case 0:case 11:case 15:Ni(t,n,a,r),f&2048&&el(9,n);break;case 1:Ni(t,n,a,r);break;case 3:Ni(t,n,a,r),u&&Ph&&(t=t.containerInfo,t=t.nodeType===9?t.body:t.nodeName==="HTML"?t.ownerDocument.body:t,t.style.viewTransitionName==="root"&&(t.style.viewTransitionName=""),t=t.ownerDocument.documentElement,t!==null&&t.style.viewTransitionName==="none"&&(t.style.viewTransitionName="")),f&2048&&(f=null,n.alternate!==null&&(f=n.alternate.memoizedState.cache),n=n.memoizedState.cache,n!==f&&(n.refCount++,f!=null&&Vo(f)));break;case 12:if(f&2048){Ni(t,n,a,r),f=n.stateNode;try{var _=n.memoizedProps,E=_.id,I=_.onPostCommit;typeof I=="function"&&I(E,n.alternate===null?"mount":"update",f.passiveEffectDuration,-0)}catch(Z){Ve(n,n.return,Z)}}else Ni(t,n,a,r);break;case 31:Ni(t,n,a,r);break;case 13:Ni(t,n,a,r);break;case 23:break;case 22:_=n.stateNode,E=n.alternate,n.memoizedState!==null?(u&&E!==null&&E.memoizedState===null&&Ou(E),_._visibility&2?Ni(t,n,a,r):al(t,n)):(u&&E!==null&&E.memoizedState!==null&&Ou(n),_._visibility&2?Ni(t,n,a,r):(_._visibility|=2,Nr(t,n,a,r,(n.subtreeFlags&10256)!==0||!1))),f&2048&&Bh(E,n);break;case 24:Ni(t,n,a,r),f&2048&&Fh(n.alternate,n);break;case 30:u&&(f=n.alternate,f!==null&&(na(f.child,!0),na(n.child,!0))),Ni(t,n,a,r);break;default:Ni(t,n,a,r)}}function Nr(t,n,a,r,u){for(u=u&&((n.subtreeFlags&10256)!==0||!1),n=n.child;n!==null;){var f=t,_=n,E=a,I=r,Z=_.flags;switch(_.tag){case 0:case 11:case 15:Nr(f,_,E,I,u),el(8,_);break;case 23:break;case 22:var rt=_.stateNode;_.memoizedState!==null?rt._visibility&2?Nr(f,_,E,I,u):al(f,_):(rt._visibility|=2,Nr(f,_,E,I,u)),u&&Z&2048&&Bh(_.alternate,_);break;case 24:Nr(f,_,E,I,u),u&&Z&2048&&Fh(_.alternate,_);break;default:Nr(f,_,E,I,u)}n=n.sibling}}function al(t,n){if(n.subtreeFlags&10256)for(n=n.child;n!==null;){var a=t,r=n,u=r.flags;switch(r.tag){case 22:al(a,r),u&2048&&Bh(r.alternate,r);break;case 24:al(a,r),u&2048&&Fh(r.alternate,r);break;default:al(a,r)}n=n.sibling}}var Xs=8192;function ks(t,n,a){if(t.subtreeFlags&Xs)for(t=t.child;t!==null;)c0(t,n,a),t=t.sibling}function c0(t,n,a){switch(t.tag){case 26:ks(t,n,a),t.flags&Xs&&(t.memoizedState!==null?cE(a,Gi,t.memoizedState,t.memoizedProps):(t=t.stateNode,(n&335544128)===n&&_v(a,t)));break;case 5:ks(t,n,a),t.flags&Xs&&(t=t.stateNode,(n&335544128)===n&&_v(a,t));break;case 3:case 4:var r=Gi;Gi=hl(t.stateNode.containerInfo),ks(t,n,a),Gi=r;break;case 22:t.memoizedState===null&&(r=t.alternate,r!==null&&r.memoizedState!==null?(r=Xs,Xs=16777216,ks(t,n,a),Xs=r):ks(t,n,a));break;case 30:if((t.flags&Xs)!==0&&(r=t.memoizedProps.name,r!=null&&r!=="auto")){var u=t.stateNode;u.paired=null,gi===null&&(gi=new Map),gi.set(r,u)}ks(t,n,a);break;default:ks(t,n,a)}}function f0(t){var n=t.alternate;if(n!==null&&(t=n.child,t!==null)){n.child=null;do n=t.sibling,t.sibling=null,t=n;while(t!==null)}}function sl(t){var n=t.deletions;if((t.flags&16)!==0){if(n!==null)for(var a=0;a<n.length;a++){var r=n[a];Rn=r,d0(r,t)}f0(t)}if(t.subtreeFlags&10256)for(t=t.child;t!==null;)h0(t),t=t.sibling}function h0(t){switch(t.tag){case 0:case 11:case 15:sl(t),t.flags&2048&&ts(9,t,t.return);break;case 3:sl(t);break;case 12:sl(t);break;case 22:var n=t.stateNode;t.memoizedState!==null&&n._visibility&2&&(t.return===null||t.return.tag!==13)?(n._visibility&=-3,Bu(t)):sl(t);break;default:sl(t)}}function Bu(t){var n=t.deletions;if((t.flags&16)!==0){if(n!==null)for(var a=0;a<n.length;a++){var r=n[a];Rn=r,d0(r,t)}f0(t)}for(t=t.child;t!==null;){switch(n=t,n.tag){case 0:case 11:case 15:ts(8,n,n.return),Bu(n);break;case 22:a=n.stateNode,a._visibility&2&&(a._visibility&=-3,Bu(n));break;default:Bu(n)}t=t.sibling}}function d0(t,n){for(;Rn!==null;){var a=Rn;switch(a.tag){case 0:case 11:case 15:ts(8,a,n);break;case 23:case 22:if(a.memoizedState!==null&&a.memoizedState.cachePool!==null){var r=a.memoizedState.cachePool.pool;r!=null&&r.refCount++}break;case 24:Vo(a.memoizedState.cache)}if(r=a.child,r!==null)r.return=a,Rn=r;else t:for(a=t;Rn!==null;){r=Rn;var u=r.sibling,f=r.return;if(n0(r),r===a){Rn=null;break t}if(u!==null){u.return=f,Rn=u;break t}Rn=f}}}var sM={getCacheForType:function(t){var n=wn(dn),a=n.data.get(t);return a===void 0&&(a=t(),n.data.set(t,a)),a},cacheSignal:function(){return wn(dn).controller.signal}},rM=typeof WeakMap=="function"?WeakMap:Map,Ie=0,Qe=null,be=null,Re=0,Ge=0,_i=null,ns=!1,Lr=!1,Hh=!1,Ea=0,rn=0,is=0,Ys=0,Fu=0,vi=0,Or=0,rl=null,ri=null,Gh=!1,Hu=0,p0=0,Gu=1/0,Vu=null,as=null,nn=0,Xi=null,qs=null,ra=0,Vh=0,Xh=null,m0=null,Pr=null,zr=null,Ir=null,ol=0,Xu=null;function yi(){return(Ie&2)!==0&&Re!==0?Re&-Re:At.T!==null?$h():$t()}function g0(){if(vi===0)if((Re&536870912)===0||Me){var t=kt;kt<<=1,(kt&3932160)===0&&(kt=262144),vi=t}else vi=536870912;return t=Dn.current,t!==null&&(t.flags|=32),vi}function Br(t,n){if(n!=null){var a=t.stateNode,r=a.ref;r===null&&(r=a.ref=K0(da(t.memoizedProps,a))),zr===null&&(zr=[]),zr.push(n.bind(null,r))}}function oi(t,n,a){(t===Qe&&(Ge===2||Ge===9)||t.cancelPendingCommit!==null)&&(Fr(t,0),ss(t,Re,vi,!1)),R(t,a),((Ie&2)===0||t!==Qe)&&(t===Qe&&((Ie&2)===0&&(Ys|=a),rn===4&&ss(t,Re,vi,!1)),oa(t))}function _0(t,n,a){if((Ie&6)!==0)throw Error(s(327));var r=!a&&(n&127)===0&&(n&t.expiredLanes)===0||zn(t,n),u=r?uM(t,n):Yh(t,n,!0),f=r;do{if(u===0){Lr&&!r&&ss(t,n,0,!1);break}else{if(a=t.current.alternate,f&&!oM(a)){u=Yh(t,n,!1),f=!1;continue}if(u===2){if(f=n,t.errorRecoveryDisabledLanes&f)var _=0;else _=t.pendingLanes&-536870913,_=_!==0?_:_&536870912?536870912:0;if(_!==0){n=_;t:{var E=t;u=rl;var I=E.current.memoizedState.isDehydrated;if(I&&(Fr(E,_).flags|=256),_=Yh(E,_,!1),_!==2&&_!==6){if(Hh&&!I){E.errorRecoveryDisabledLanes|=f,Ys|=f,u=4;break t}f=ri,ri=u,f!==null&&(ri===null?ri=f:ri.push.apply(ri,f))}u=_}if(f=!1,u!==2)continue}}if(u===1){Fr(t,0),ss(t,n,0,!0);break}t:{switch(r=t,f=u,f){case 0:case 1:throw Error(s(345));case 4:if((n&4194048)!==n&&(n&62914560)!==n)break;case 6:ss(r,n,vi,!ns);break t;case 2:ri=null;break;case 3:case 5:break;default:throw Error(s(329))}if((n&62914560)===n&&(u=Hu+300-V(),10<u)){if(ss(r,n,vi,!ns),un(r,0,!0)!==0)break t;ra=n,r.timeoutHandle=cd(v0.bind(null,r,a,ri,Vu,Gh,n,vi,Ys,Or,ns,f,"Throttled",-0,0),u);break t}v0(r,a,ri,Vu,Gh,n,vi,Ys,Or,ns,f,null,-0,0)}}break}while(!0);oa(t)}function v0(t,n,a,r,u,f,_,E,I,Z,rt,gt,q,et){t.timeoutHandle=-1;var Ut=n.subtreeFlags,Zt=(f&335544064)===f;if(gt=null,(Zt||Ut&8192||(Ut&16785408)===16785408)&&(gt={stylesheets:null,count:0,imgCount:0,imgBytes:0,suspenseyImages:[],waitingForImages:!0,waitingForViewTransition:!1,unsuspend:Qi},gi=null,c0(n,f,gt),Zt&&(Ut=gt,Zt=t.containerInfo,Zt=(Zt.nodeType===9?Zt:Zt.ownerDocument).__reactViewTransition,Zt!=null&&(Ut.count++,Ut.waitingForViewTransition=!0,Ut=ml.bind(Ut),Zt.finished.then(Ut,Ut))),Ut=(f&62914560)===f?Hu-V():(f&4194048)===f?p0-V():0,Ut=fE(gt,Ut),Ut!==null)){ra=f,t.cancelPendingCommit=Ut(A0.bind(null,t,n,f,a,r,u,_,E,I,Z,rt,gt,null,q,et)),ss(t,f,_,!Z);return}A0(t,n,f,a,r,u,_,E,I,Z,rt,gt)}function oM(t){for(var n=t;;){var a=n.tag;if((a===0||a===11||a===15)&&n.flags&16384&&(a=n.updateQueue,a!==null&&(a=a.stores,a!==null)))for(var r=0;r<a.length;r++){var u=a[r],f=u.getSnapshot;u=u.value;try{if(!pi(f(),u))return!1}catch{return!1}}if(a=n.child,n.subtreeFlags&16384&&a!==null)a.return=n,n=a;else{if(n===t)break;for(;n.sibling===null;){if(n.return===null||n.return===t)return!0;n=n.return}n.sibling.return=n.return,n=n.sibling}}return!0}function ss(t,n,a,r){n=ei(t,n),n&=~Fu,n&=~Ys,t.suspendedLanes|=n,t.pingedLanes&=~n,r&&(t.warmLanes|=n),r=t.expirationTimes;for(var u=n;0<u;){var f=31-hn(u),_=1<<f;r[f]=-1,u&=~_}a!==0&&ot(t,a,n)}function ku(){return(Ie&6)===0?(ll(0),!1):!0}function kh(){if(be!==null){if(Ge===0)var t=be.return;else t=be,_a=Ls=null,Jf(t),br=null,Yo=0,t=be;for(;t!==null;)G_(t.alternate,t),t=t.return;be=null}}function Fr(t,n){var a=t.timeoutHandle;return a!==-1&&(t.timeoutHandle=-1,UM(a)),a=t.cancelPendingCommit,a!==null&&(t.cancelPendingCommit=null,a()),ra=0,kh(),Qe=t,be=a=ma(t.current,null),Re=n,Ge=0,_i=null,ns=!1,Lr=zn(t,n),Hh=!1,Or=vi=Fu=Ys=is=rn=0,ri=rl=null,Gh=!1,Ea=ei(t,n),Jl(),a}function y0(t,n){ge=null,At.H=Eu,n===Tr||n===uu?(n=Ag(),Ge=3):n===Ff?(n=Ag(),Ge=4):Ge=n===dh?8:n!==null&&typeof n=="object"&&typeof n.then=="function"?6:1,_i=n,be===null&&(rn=1,Tu(t,Ci(n,t.current)))}function S0(){var t=Dn.current;return t===null?!0:(Re&4194048)===Re?Fn===null:(Re&62914560)===Re||(Re&536870912)!==0?t===Fn:!1}function x0(){var t=At.H;return At.H=Eu,t===null?Eu:t}function M0(){var t=At.A;return At.A=sM,t}function Yu(){rn=4,ns||(Re&4194048)!==Re&&Dn.current!==null||(Lr=!0),(is&134217727)===0&&(Ys&134217727)===0||Qe===null||ss(Qe,Re,vi,!1)}function Yh(t,n,a){var r=Ie;Ie|=2;var u=x0(),f=M0();(Qe!==t||Re!==n)&&(Vu=null,Fr(t,n)),n=!1;var _=rn;t:do try{if(Ge!==0&&be!==null){var E=be,I=_i;switch(Ge){case 8:kh(),_=6;break t;case 3:case 2:case 9:case 6:Dn.current===null&&(n=!0);var Z=Ge;if(Ge=0,_i=null,Hr(t,E,I,Z),a&&Lr){_=0;break t}break;default:Z=Ge,Ge=0,_i=null,Hr(t,E,I,Z)}}lM(),_=rn;break}catch(rt){y0(t,rt)}while(!0);return n&&t.shellSuspendCounter++,_a=Ls=null,Ie=r,At.H=u,At.A=f,be===null&&(Qe=null,Re=0,Jl()),_}function lM(){for(;be!==null;)E0(be)}function uM(t,n){var a=Ie;Ie|=2;var r=x0(),u=M0();Qe!==t||Re!==n?(Vu=null,Gu=V()+500,Fr(t,n)):Lr=zn(t,n);t:do try{if(Ge!==0&&be!==null){n=be;var f=_i;e:switch(Ge){case 1:Ge=0,_i=null,Hr(t,n,f,1);break;case 2:case 9:if(Tg(f)){Ge=0,_i=null,T0(n);break}n=function(){Ge!==2&&Ge!==9||Qe!==t||(Ge=7),oa(t)},f.then(n,n);break t;case 3:Ge=7;break t;case 4:Ge=5;break t;case 7:Tg(f)?(Ge=0,_i=null,T0(n)):(Ge=0,_i=null,Hr(t,n,f,7));break;case 5:var _=null;switch(be.tag){case 26:_=be.memoizedState;case 5:case 27:var E=be;if(_?mv(_):E.stateNode.complete){Ge=0,_i=null;var I=E.sibling;if(I!==null)be=I;else{var Z=E.return;Z!==null?(be=Z,qu(Z)):be=null}break e}}Ge=0,_i=null,Hr(t,n,f,5);break;case 6:Ge=0,_i=null,Hr(t,n,f,6);break;case 8:kh(),rn=6;break t;default:throw Error(s(462))}}cM();break}catch(rt){y0(t,rt)}while(!0);return _a=Ls=null,At.H=r,At.A=u,Ie=a,be!==null?0:(Qe=null,Re=0,Jl(),rn)}function cM(){for(;be!==null&&!de();)E0(be)}function E0(t){var n=F_(t.alternate,t,Ea);t.memoizedProps=t.pendingProps,n===null?qu(t):be=n}function T0(t){var n=t,a=n.alternate;switch(n.tag){case 15:case 0:n=N_(a,n,n.pendingProps,n.type,void 0,Re);break;case 11:n=N_(a,n,n.pendingProps,n.type.render,n.ref,Re);break;case 5:Jf(n);var r=n;r===bn&&(Me?(au(r),r.tag===5&&r.stateNode!=null&&(Je=r.stateNode)):(au(r),Me=!0));default:G_(a,n),n=be=dg(n,Ea),n=F_(a,n,Ea)}t.memoizedProps=t.pendingProps,n===null?qu(t):be=n}function Hr(t,n,a,r){_a=Ls=null,Jf(n),br=null,Yo=0;var u=n.return;try{if(Qx(t,u,n,a,Re)){rn=1,Tu(t,Ci(a,t.current)),be=null;return}}catch(f){if(u!==null)throw be=u,f;rn=1,Tu(t,Ci(a,t.current)),be=null;return}n.flags&32768?(Me||r===1?t=!0:Lr||(Re&536870912)!==0?t=!1:(ns=t=!0,(r===2||r===9||r===3||r===6)&&(r=Dn.current,r!==null&&r.tag===13&&(r.flags|=16384))),b0(n,t)):qu(n)}function qu(t){var n=t;do{if((n.flags&32768)!==0){b0(n,ns);return}t=n.return;var a=eM(n.alternate,n,Ea);if(a!==null){be=a;return}if(n=n.sibling,n!==null){be=n;return}be=n=t}while(n!==null);rn===0&&(rn=5)}function b0(t,n){do{var a=nM(t.alternate,t);if(a!==null){a.flags&=32767,be=a;return}if(a=t.return,a!==null&&(a.flags|=32768,a.subtreeFlags=0,a.deletions=null),!n&&(t=t.sibling,t!==null)){be=t;return}be=t=a}while(t!==null);rn=6,be=null}function A0(t,n,a,r,u,f,_,E,I,Z,rt,gt){t.cancelPendingCommit=null;do Wu();while(nn!==0);if((Ie&6)!==0)throw Error(s(327));if(n!==null){if(n===t.current)throw Error(s(177));t===Qe&&(be=Qe=null,Re=0),qs=n,Xi=t,ra=a,Xh=u,m0=r,fM(t,n,a,_,E,I,gt)}}function fM(t,n,a,r,u,f,_){var E=n.lanes|n.childLanes;if(Vh=E,E|=Af,W(t,a,E,r,u,f),zr=null,(a&335544064)===a?(Ir=Fx(t),r=10262):(Ir=null,r=10256),(n.subtreeFlags&r)!==0||(n.flags&r)!==0?(t.callbackNode=null,t.callbackPriority=0,_M(Ot,function(){return Zh(),null})):(t.callbackNode=null,t.callbackPriority=0),Nu=!1,r=(n.flags&13878)!==0,(n.subtreeFlags&13878)!==0||r){r=At.T,At.T=null,u=Ct.p,Ct.p=2,f=Ie,Ie|=4;try{iM(t,n,a)}finally{Ie=f,Ct.p=u,At.T=r}}nn=1,Nu?Pr=IM(_,t.containerInfo,Ir,qh,Wh,dM,jh,Zh,hM):(qh(),Wh(),jh())}function hM(t){if(nn!==0){var n=Xi.onRecoverableError;n(t,{componentStack:null})}}function dM(){nn===3&&(nn=0,l0(qs,Xi),nn=4)}function qh(){if(nn===1){nn=0;var t=Xi,n=qs,a=ra,r=(n.flags&13878)!==0;if((n.subtreeFlags&13878)!==0||r){r=At.T,At.T=null;var u=Ct.p;Ct.p=2;var f=Ie;Ie|=4;try{il=Pu=!1,r0(n,t,a),a=od;var _=ig(t.containerInfo),E=a.focusedElem,I=a.selectionRange;if(_!==E&&E&&E.ownerDocument&&ng(E.ownerDocument.documentElement,E)){if(I!==null&&xf(E)){var Z=I.start,rt=I.end;if(rt===void 0&&(rt=Z),"selectionStart"in E)E.selectionStart=Z,E.selectionEnd=Math.min(rt,E.value.length);else{var gt=E.ownerDocument||document,q=gt&&gt.defaultView||window;if(q.getSelection){var et=q.getSelection(),Ut=E.textContent.length,Zt=Math.min(I.start,Ut),_e=I.end===void 0?Zt:Math.min(I.end,Ut);!et.extend&&Zt>_e&&(_=_e,_e=Zt,Zt=_);var j=eg(E,Zt),G=eg(E,_e);if(j&&G&&(et.rangeCount!==1||et.anchorNode!==j.node||et.anchorOffset!==j.offset||et.focusNode!==G.node||et.focusOffset!==G.offset)){var tt=gt.createRange();tt.setStart(j.node,j.offset),et.removeAllRanges(),Zt>_e?(et.addRange(tt),et.extend(G.node,G.offset)):(tt.setEnd(G.node,G.offset),et.addRange(tt))}}}}for(gt=[],et=E;et=et.parentNode;)et.nodeType===1&&gt.push({element:et,left:et.scrollLeft,top:et.scrollTop});for(typeof E.focus=="function"&&E.focus(),E=0;E<gt.length;E++){var pt=gt[E];pt.element.scrollLeft=pt.left,pt.element.scrollTop=pt.top}}jr=!!rd,od=rd=null}finally{Ie=f,Ct.p=u,At.T=r}}t.current=n,nn=2}}function Wh(){if(nn===2){nn=0;var t=Xi,n=qs,a=(n.flags&8772)!==0;if((n.subtreeFlags&8772)!==0||a){a=At.T,At.T=null;var r=Ct.p;Ct.p=2;var u=Ie;Ie|=4;try{t0(t,n.alternate,n)}finally{Ie=u,Ct.p=r,At.T=a}}nn=3}}function jh(){if(nn===4||nn===3){nn=0;var t=Pr;Pr=null,Be();var n=Xi,a=qs,r=ra,u=m0,f=(r&335544064)===r?10262:10256;if((a.subtreeFlags&f)!==0||(a.flags&f)!==0?nn=5:(nn=0,qs=Xi=null,R0(n,n.pendingLanes)),f=n.pendingLanes,f===0&&(as=null),Ht(r),a=a.stateNode,ke&&typeof ke.onCommitFiberRoot=="function")try{ke.onCommitFiberRoot(Te,a,void 0,(a.current.flags&128)===128)}catch{}if(u!==null){a=At.T,f=Ct.p,Ct.p=2,At.T=null;try{for(var _=n.onRecoverableError,E=0;E<u.length;E++){var I=u[E];_(I.value,{componentStack:I.stack})}}finally{At.T=a,Ct.p=f}}if(u=zr,_=Ir,Ir=null,u!==null&&(zr=null,_===null&&(_=[]),t!==null))for(I=0;I<u.length;I++)a=(0,u[I])(_),a!==void 0&&t.finished.finally(a);(ra&3)!==0&&Wu(),oa(n),f=n.pendingLanes,(r&261930)!==0&&(f&42)!==0?n===Xu?ol++:(ol=0,Xu=n):(ol=0,Xu=null),ll(0)}}function R0(t,n){(t.pooledCacheLanes&=n)===0&&(n=t.pooledCache,n!=null&&(t.pooledCache=null,Vo(n)))}function Wu(){return Pr!==null&&(Pr.skipTransition(),Pr=null),qh(),Wh(),jh(),Zh()}function Zh(){if(nn!==5)return!1;var t=Xi,n=Vh;Vh=0;var a=Ht(ra),r=At.T,u=Ct.p;try{Ct.p=32>a?32:a,At.T=null,a=Xh,Xh=null;var f=Xi,_=ra;if(nn=0,qs=Xi=null,ra=0,(Ie&6)!==0)throw Error(s(331));var E=Ie;if(Ie|=4,h0(f.current),u0(f,f.current,_,a),Ie=E,ll(0,!1),ke&&typeof ke.onPostCommitFiberRoot=="function")try{ke.onPostCommitFiberRoot(Te,f)}catch{}return!0}finally{Ct.p=u,At.T=r,R0(t,n)}}function C0(t,n,a){n=Ci(a,n),n=hh(t.stateNode,n,2),t=Ka(t,n,2),t!==null&&(R(t,2),oa(t))}function Ve(t,n,a){if(t.tag===3)C0(t,t,a);else for(;n!==null;){if(n.tag===3){C0(n,t,a);break}else if(n.tag===1){var r=n.stateNode;if(typeof n.type.getDerivedStateFromError=="function"||typeof r.componentDidCatch=="function"&&(as===null||!as.has(r))){t=Ci(a,t),a=T_(2),r=Ka(n,a,2),r!==null&&(b_(a,r,n,t),R(r,2),oa(r));break}}n=n.return}}function Kh(t,n,a){var r=t.pingCache;if(r===null){r=t.pingCache=new rM;var u=new Set;r.set(n,u)}else u=r.get(n),u===void 0&&(u=new Set,r.set(n,u));u.has(a)||(Hh=!0,u.add(a),t=pM.bind(null,t,n,a),n.then(t,t))}function pM(t,n,a){var r=t.pingCache;r!==null&&r.delete(n),t.pingedLanes|=t.suspendedLanes&a,t.warmLanes&=~a,Qe===t&&(Re&a)===a&&((rn===4||rn===3&&(Re&62914560)===Re&&300>V()-Hu)&&(Ie&2)===0?Fr(t,0):Fu|=a,Or===Re&&(Or=0)),oa(t)}function w0(t,n){n===0&&(n=Ti()),t=Ds(t,n),t!==null&&(R(t,n),oa(t))}function mM(t){var n=t.memoizedState,a=0;n!==null&&(a=n.retryLane),w0(t,a)}function gM(t,n){var a=0;switch(t.tag){case 31:case 13:var r=t.stateNode,u=t.memoizedState;u!==null&&(a=u.retryLane);break;case 19:r=t.stateNode;break;case 22:r=t.stateNode._retryCache;break;default:throw Error(s(314))}r!==null&&r.delete(n),w0(t,a)}function _M(t,n){return Xt(t,n)}var Gr=null,Vr=null,Qh=!1,ju=!1,Jh=!1,rs=0;function oa(t){t!==Vr&&t.next===null&&(Vr===null?Gr=Vr=t:Vr=Vr.next=t),ju=!0,Qh||(Qh=!0,yM())}function ll(t,n){if(!Jh&&ju){Jh=!0;do for(var a=!1,r=Gr;r!==null;){if(t!==0){var u=r.pendingLanes;if(u===0)var f=0;else{var _=r.suspendedLanes,E=r.pingedLanes;f=(1<<31-hn(42|t)+1)-1,f&=u&~(_&~E),f=f&201326741?f&201326741|1:f?f|2:0}f!==0&&(a=!0,L0(r,f))}else f=Re,f=un(r,r===Qe?f:0,r.cancelPendingCommit!==null||r.timeoutHandle!==-1),(f&3)===0||zn(r,f)||(a=!0,L0(r,f));r=r.next}while(a);Jh=!1}}function vM(){D0()}function D0(){ju=Qh=!1;var t=0;rs!==0&&DM()&&(t=rs);for(var n=V(),a=null,r=Gr;r!==null;){var u=r.next,f=U0(r,n);f===0?(r.next=null,a===null?Gr=u:a.next=u,u===null&&(Vr=a)):(a=r,(t!==0||(f&3)!==0)&&(ju=!0)),r=u}nn!==0&&nn!==5||ll(t),rs!==0&&(rs=0)}function U0(t,n){for(var a=t.suspendedLanes,r=t.pingedLanes,u=t.expirationTimes,f=t.pendingLanes&-62914561;0<f;){var _=31-hn(f),E=1<<_,I=u[_];I===-1?((E&a)===0||(E&r)!==0)&&(u[_]=Ki(E,n)):I<=n&&(t.expiredLanes|=E),f&=~E}if(n=Qe,a=Re,a=un(t,t===n?a:0,t.cancelPendingCommit!==null||t.timeoutHandle!==-1),r=t.callbackNode,a===0||t===n&&(Ge===2||Ge===9)||t.cancelPendingCommit!==null)return r!==null&&r!==null&&me(r),t.callbackNode=null,t.callbackPriority=0;if((a&3)===0||zn(t,a)){if(n=a&-a,n===t.callbackPriority)return n;switch(r!==null&&me(r),Ht(a)){case 2:case 8:a=yt;break;case 32:a=Ot;break;case 268435456:a=ce;break;default:a=Ot}return r=N0.bind(null,t),a=Xt(a,r),t.callbackPriority=n,t.callbackNode=a,n}return r!==null&&r!==null&&me(r),t.callbackPriority=2,t.callbackNode=null,2}function N0(t,n){if(nn!==0&&nn!==5)return t.callbackNode=null,t.callbackPriority=0,null;var a=t.callbackNode;if(Wu()&&t.callbackNode!==a)return null;var r=Re;return r=un(t,t===Qe?r:0,t.cancelPendingCommit!==null||t.timeoutHandle!==-1),r===0?null:(_0(t,r,n),U0(t,V()),t.callbackNode!=null&&t.callbackNode===a?N0.bind(null,t):null)}function L0(t,n){if(Wu())return null;_0(t,n,!0)}function yM(){NM(function(){(Ie&6)!==0?Xt(ct,vM):D0()})}function $h(){if(rs===0){var t=zs;t===0&&(t=Mt,Mt<<=1,(Mt&261888)===0&&(Mt=256)),rs=t}return rs}function O0(t){return t==null||typeof t=="symbol"||typeof t=="boolean"?null:typeof t=="function"?t:kl(t)}function SM(t,n,a,r,u){if(n==="submit"&&a&&a.stateNode===u){var f=O0((u[Gt]||null).action),_=r.submitter;_&&(n=(n=_[Gt]||null)?O0(n.formAction):_.getAttribute("formAction"),n!==null&&(f=n,_=null));var E=new jl("action","action",null,r,u);t.push({event:E,listeners:[{instance:null,listener:function(){if(r.defaultPrevented){if(rs!==0){var I=new FormData(u,_);oh(a,{pending:!0,data:I,method:u.method,action:f},null,I)}}else typeof f=="function"&&(E.preventDefault(),I=new FormData(u,_),oh(a,{pending:!0,data:I,method:u.method,action:f},f,I))},currentTarget:u}]})}}for(var td=0;td<bf.length;td++){var ed=bf[td],xM=ed.toLowerCase(),MM=ed[0].toUpperCase()+ed.slice(1);Fi(xM,"on"+MM)}Fi(rg,"onAnimationEnd"),Fi(og,"onAnimationIteration"),Fi(lg,"onAnimationStart"),Fi("dblclick","onDoubleClick"),Fi("focusin","onFocus"),Fi("focusout","onBlur"),Fi(Ux,"onTransitionRun"),Fi(Nx,"onTransitionStart"),Fi(Lx,"onTransitionCancel"),Fi(ug,"onTransitionEnd"),qn("onMouseEnter",["mouseout","mouseover"]),qn("onMouseLeave",["mouseout","mouseover"]),qn("onPointerEnter",["pointerout","pointerover"]),qn("onPointerLeave",["pointerout","pointerover"]),Bn("onChange","change click focusin focusout input keydown keyup selectionchange".split(" ")),Bn("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")),Bn("onBeforeInput",["compositionend","keypress","textInput","paste"]),Bn("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" ")),Bn("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" ")),Bn("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));var ul="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),EM=new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(ul));function P0(t,n){n=(n&4)!==0;for(var a=0;a<t.length;a++){var r=t[a],u=r.event;r=r.listeners;t:{var f=void 0;if(n)for(var _=r.length-1;0<=_;_--){var E=r[_],I=E.instance,Z=E.currentTarget;if(E=E.listener,I!==f&&u.isPropagationStopped())break t;f=E,u.currentTarget=Z;try{f(u)}catch(rt){Ql(rt)}u.currentTarget=null,f=I}else for(_=0;_<r.length;_++){if(E=r[_],I=E.instance,Z=E.currentTarget,E=E.listener,I!==f&&u.isPropagationStopped())break t;f=E,u.currentTarget=Z;try{f(u)}catch(rt){Ql(rt)}u.currentTarget=null,f=I}}}}function Ae(t,n){var a=n[He];a===void 0&&(a=n[He]=new Set);var r=t+"__bubble";a.has(r)||(z0(n,t,2,!1),a.add(r))}function nd(t,n,a){var r=0;n&&(r|=4),z0(a,t,r,n)}var Zu="_reactListening"+Math.random().toString(36).slice(2);function id(t){if(!t[Zu]){t[Zu]=!0,Ha.forEach(function(a){a!=="selectionchange"&&(EM.has(a)||nd(a,!1,t),nd(a,!0,t))});var n=t.nodeType===9?t:t.ownerDocument;n===null||n[Zu]||(n[Zu]=!0,nd("selectionchange",!1,n))}}function z0(t,n,a,r){switch(bv(n)){case 2:var u=mE;break;case 8:u=gE;break;default:u=Ed}a=u.bind(null,n,a,t),u=void 0,!ff||n!=="touchstart"&&n!=="touchmove"&&n!=="wheel"||(u=!0),r?u!==void 0?t.addEventListener(n,a,{capture:!0,passive:u}):t.addEventListener(n,a,!0):u!==void 0?t.addEventListener(n,a,{passive:u}):t.addEventListener(n,a,!1)}function ad(t,n,a,r,u){var f=r;if((n&1)===0&&(n&2)===0&&r!==null)t:for(;;){if(r===null)return;var _=r.tag;if(_===3||_===4){var E=r.stateNode.containerInfo;if(E===u)break;if(_===4)for(_=r.return;_!==null;){var I=_.tag;if((I===3||I===4)&&_.stateNode.containerInfo===u)return;_=_.return}for(;E!==null;){if(_=vn(E),_===null)return;if(I=_.tag,I===5||I===6||I===26||I===27){r=f=_;continue t}E=E.parentNode}}r=r.return}zm(function(){var Z=f,rt=uf(a),gt=[];t:{var q=cg.get(t);if(q!==void 0){var et=jl,Ut=t;switch(t){case"keypress":if(ql(a)===0)break t;case"keydown":case"keyup":et=ox;break;case"focusin":Ut="focus",et=mf;break;case"focusout":Ut="blur",et=mf;break;case"beforeblur":case"afterblur":et=mf;break;case"click":if(a.button===2)break t;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":et=Fm;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":et=ZS;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":et=hx;break;case rg:case og:case lg:et=JS;break;case ug:et=px;break;case"scroll":case"scrollend":et=WS;break;case"wheel":et=gx;break;case"copy":case"cut":case"paste":et=tx;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":et=Gm;break;case"submit":et=cx;break;case"toggle":case"beforetoggle":et=vx}var Zt=(n&4)!==0,_e=!Zt&&(t==="scroll"||t==="scrollend"),j=Zt?q!==null?q+"Capture":null:q;Zt=[];for(var G=Z,tt;G!==null;){var pt=G;if(tt=pt.stateNode,pt=pt.tag,pt!==5&&pt!==26&&pt!==27||tt===null||j===null||(pt=Uo(G,j),pt!=null&&Zt.push(cl(G,pt,tt))),_e)break;G=G.return}0<Zt.length&&(q=new et(q,Ut,null,a,rt),gt.push({event:q,listeners:Zt}))}}if((n&7)===0){t:{if(et=t==="mouseover"||t==="pointerover",q=t==="mouseout"||t==="pointerout",et&&a!==lf&&(Ut=a.relatedTarget||a.fromElement)&&(vn(Ut)||Ut[xe]))break t;(q||et)&&(Ut=rt.window===rt?rt:(et=rt.ownerDocument)?et.defaultView||et.parentWindow:window,q?(et=a.relatedTarget||a.toElement,q=Z,et=et?vn(et):null,et!==null&&(_e=c(et),Zt=et.tag,et!==_e||Zt!==5&&Zt!==27&&Zt!==6)&&(et=null)):(q=null,et=Z),q!==et&&(Zt=Fm,pt="onMouseLeave",j="onMouseEnter",G="mouse",(t==="pointerout"||t==="pointerover")&&(Zt=Gm,pt="onPointerLeave",j="onPointerEnter",G="pointer"),_e=q==null?Ut:yn(q),tt=et==null?Ut:yn(et),Ut=new Zt(pt,G+"leave",q,a,rt),Ut.target=_e,Ut.relatedTarget=tt,pt=null,vn(rt)===Z&&(Zt=new Zt(j,G+"enter",et,a,rt),Zt.target=tt,Zt.relatedTarget=_e,pt=Zt),_e=pt,Zt=q&&et?B(q,et,TM):null,q!==null&&I0(gt,Ut,q,Zt,!1),et!==null&&_e!==null&&I0(gt,_e,et,Zt,!0)))}t:{if(q=Z?yn(Z):window,et=q.nodeName&&q.nodeName.toLowerCase(),et==="select"||et==="input"&&q.type==="file")var Yt=Zm;else if(Wm(q))if(Km)Yt=Cx;else{Yt=Ax;var Ce=bx}else et=q.nodeName,!et||et.toLowerCase()!=="input"||q.type!=="checkbox"&&q.type!=="radio"?Z&&of(Z.elementType)&&(Yt=Zm):Yt=Rx;if(Yt&&(Yt=Yt(t,Z))){jm(gt,Yt,a,rt);break t}Ce&&Ce(t,q,Z)}switch(Ce=Z?yn(Z):window,t){case"focusin":(Wm(Ce)||Ce.contentEditable==="true")&&(gr=Ce,Mf=Z,Fo=null);break;case"focusout":Fo=Mf=gr=null;break;case"mousedown":Ef=!0;break;case"contextmenu":case"mouseup":case"dragend":Ef=!1,ag(gt,a,rt);break;case"selectionchange":if(Dx)break;case"keydown":case"keyup":ag(gt,a,rt)}var ie;if(_f)t:{switch(t){case"compositionstart":var le="onCompositionStart";break t;case"compositionend":le="onCompositionEnd";break t;case"compositionupdate":le="onCompositionUpdate";break t}le=void 0}else mr?Ym(t,a)&&(le="onCompositionEnd"):t==="keydown"&&a.keyCode===229&&(le="onCompositionStart");le&&(Vm&&a.locale!=="ko"&&(mr||le!=="onCompositionStart"?le==="onCompositionEnd"&&mr&&(ie=Im()):(Ga=rt,hf="value"in Ga?Ga.value:Ga.textContent,mr=!0)),Ce=Ku(Z,le),0<Ce.length&&(le=new Hm(le,t,null,a,rt),gt.push({event:le,listeners:Ce}),ie?le.data=ie:(ie=qm(a),ie!==null&&(le.data=ie)))),(ie=Sx?xx(t,a):Mx(t,a))&&(le=Ku(Z,"onBeforeInput"),0<le.length&&(Ce=new Hm("onBeforeInput","beforeinput",null,a,rt),gt.push({event:Ce,listeners:le}),Ce.data=ie)),SM(gt,t,Z,a,rt)}P0(gt,n)})}function cl(t,n,a){return{instance:t,listener:n,currentTarget:a}}function Ku(t,n){for(var a=n+"Capture",r=[];t!==null;){var u=t,f=u.stateNode;if(u=u.tag,u!==5&&u!==26&&u!==27||f===null||(u=Uo(t,a),u!=null&&r.unshift(cl(t,u,f)),u=Uo(t,n),u!=null&&r.push(cl(t,u,f))),t.tag===3)return r;t=t.return}return[]}function TM(t){if(t===null)return null;do t=t.return;while(t&&t.tag!==5&&t.tag!==27);return t||null}function I0(t,n,a,r,u){for(var f=n._reactName,_=[];a!==null&&a!==r;){var E=a,I=E.alternate,Z=E.stateNode;if(E=E.tag,I!==null&&I===r)break;E!==5&&E!==26&&E!==27||Z===null||(I=Z,u?(Z=Uo(a,f),Z!=null&&_.unshift(cl(a,Z,I))):u||(Z=Uo(a,f),Z!=null&&_.push(cl(a,Z,I)))),a=a.return}_.length!==0&&t.push({event:n,listeners:_})}var bM=/\r\n?/g,AM=/\u0000|\uFFFD/g;function B0(t){return(typeof t=="string"?t:""+t).replace(bM,`
`).replace(AM,"")}function F0(t,n){return n=B0(n),B0(t)===n}function Xe(t,n,a,r,u,f){switch(a){case"children":if(typeof r=="string")n==="body"||n==="textarea"&&r===""||hr(t,r);else if(typeof r=="number"||typeof r=="bigint")n!=="body"&&hr(t,""+r);else return;break;case"className":Xl(t,"class",r);break;case"tabIndex":Xl(t,"tabindex",r);break;case"dir":case"role":case"viewBox":case"width":case"height":Xl(t,a,r);break;case"style":Om(t,r,f);return;case"data":if(n!=="object"){Xl(t,"data",r);break}case"src":case"href":if(r===""&&(n!=="a"||a!=="href")){t.removeAttribute(a);break}if(r==null||typeof r=="function"||typeof r=="symbol"||typeof r=="boolean"){t.removeAttribute(a);break}r=kl(r),t.setAttribute(a,r);break;case"action":case"formAction":if(typeof r=="function"){t.setAttribute(a,"javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");break}else typeof f=="function"&&(a==="formAction"?(n!=="input"&&Xe(t,n,"name",u.name,u,null),Xe(t,n,"formEncType",u.formEncType,u,null),Xe(t,n,"formMethod",u.formMethod,u,null),Xe(t,n,"formTarget",u.formTarget,u,null)):(Xe(t,n,"encType",u.encType,u,null),Xe(t,n,"method",u.method,u,null),Xe(t,n,"target",u.target,u,null)));if(r==null||typeof r=="symbol"||typeof r=="boolean"){t.removeAttribute(a);break}r=kl(r),t.setAttribute(a,r);break;case"onClick":r!=null&&(t.onclick=Qi);return;case"onScroll":r!=null&&Ae("scroll",t);return;case"onScrollEnd":r!=null&&Ae("scrollend",t);return;case"dangerouslySetInnerHTML":if(r!=null){if(typeof r!="object"||!("__html"in r))throw Error(s(61));if(a=r.__html,a!=null){if(u.children!=null)throw Error(s(60));(f!=null?f.__html:void 0)!==a&&(t.innerHTML=a)}}break;case"multiple":t.multiple=r&&typeof r!="function"&&typeof r!="symbol";break;case"muted":t.muted=r&&typeof r!="function"&&typeof r!="symbol";break;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"defaultValue":case"defaultChecked":case"innerHTML":case"ref":break;case"autoFocus":break;case"xlinkHref":if(r==null||typeof r=="function"||typeof r=="boolean"||typeof r=="symbol"){t.removeAttribute("xlink:href");break}a=kl(r),t.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",a);break;case"contentEditable":case"spellCheck":case"draggable":case"value":case"autoReverse":case"externalResourcesRequired":case"focusable":case"preserveAlpha":r!=null&&typeof r!="function"&&typeof r!="symbol"?t.setAttribute(a,r):t.removeAttribute(a);break;case"inert":case"allowFullScreen":case"async":case"autoPlay":case"controls":case"credentialless":case"default":case"defer":case"disabled":case"disablePictureInPicture":case"disableRemotePlayback":case"formNoValidate":case"hidden":case"loop":case"noModule":case"noValidate":case"open":case"playsInline":case"readOnly":case"required":case"reversed":case"scoped":case"seamless":case"itemScope":r&&typeof r!="function"&&typeof r!="symbol"?t.setAttribute(a,""):t.removeAttribute(a);break;case"capture":case"download":r===!0?t.setAttribute(a,""):r!==!1&&r!=null&&typeof r!="function"&&typeof r!="symbol"?t.setAttribute(a,r):t.removeAttribute(a);break;case"cols":case"rows":case"size":case"span":r!=null&&typeof r!="function"&&typeof r!="symbol"&&!isNaN(r)&&1<=r?t.setAttribute(a,r):t.removeAttribute(a);break;case"rowSpan":case"start":r==null||typeof r=="function"||typeof r=="symbol"||isNaN(r)?t.removeAttribute(a):t.setAttribute(a,r);break;case"popover":Ae("beforetoggle",t),Ae("toggle",t),Vl(t,"popover",r);break;case"xlinkActuate":fa(t,"http://www.w3.org/1999/xlink","xlink:actuate",r);break;case"xlinkArcrole":fa(t,"http://www.w3.org/1999/xlink","xlink:arcrole",r);break;case"xlinkRole":fa(t,"http://www.w3.org/1999/xlink","xlink:role",r);break;case"xlinkShow":fa(t,"http://www.w3.org/1999/xlink","xlink:show",r);break;case"xlinkTitle":fa(t,"http://www.w3.org/1999/xlink","xlink:title",r);break;case"xlinkType":fa(t,"http://www.w3.org/1999/xlink","xlink:type",r);break;case"xmlBase":fa(t,"http://www.w3.org/XML/1998/namespace","xml:base",r);break;case"xmlLang":fa(t,"http://www.w3.org/XML/1998/namespace","xml:lang",r);break;case"xmlSpace":fa(t,"http://www.w3.org/XML/1998/namespace","xml:space",r);break;case"is":Vl(t,"is",r);break;case"innerText":case"textContent":return;default:if(!(2<a.length)||a[0]!=="o"&&a[0]!=="O"||a[1]!=="n"&&a[1]!=="N")a=YS.get(a)||a,Vl(t,a,r);else return}Pe=!0}function sd(t,n,a,r,u,f){switch(a){case"style":Om(t,r,f);return;case"dangerouslySetInnerHTML":if(r!=null){if(typeof r!="object"||!("__html"in r))throw Error(s(61));if(a=r.__html,a!=null){if(u.children!=null)throw Error(s(60));(f!=null?f.__html:void 0)!==a&&(t.innerHTML=a)}}break;case"children":if(typeof r=="string")hr(t,r);else if(typeof r=="number"||typeof r=="bigint")hr(t,""+r);else return;break;case"onScroll":r!=null&&Ae("scroll",t);return;case"onScrollEnd":r!=null&&Ae("scrollend",t);return;case"onClick":r!=null&&(t.onclick=Qi);return;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"innerHTML":case"ref":return;case"innerText":case"textContent":return;default:if(!Yn.hasOwnProperty(a))t:{if(a[0]==="o"&&a[1]==="n"&&(u=a.endsWith("Capture"),f=a.slice(2,u?a.length-7:void 0),n=t[Gt]||null,n=n!=null?n[a]:null,typeof n=="function"&&t.removeEventListener(f,n,u),typeof r=="function")){typeof n!="function"&&n!==null&&(a in t?t[a]=null:t.hasAttribute(a)&&t.removeAttribute(a)),t.addEventListener(f,r,u);break t}Pe=!0,a in t?t[a]=r:r===!0?t.setAttribute(a,""):Vl(t,a,r)}return}Pe=!0}function Ln(t,n,a){switch(n){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"img":Ae("error",t),Ae("load",t);var r=!1,u=!1,f;for(f in a)if(a.hasOwnProperty(f)){var _=a[f];if(_!=null)switch(f){case"src":r=!0;break;case"srcSet":u=!0;break;case"children":case"dangerouslySetInnerHTML":throw Error(s(137,n));default:Xe(t,n,f,_,a,null)}}u&&Xe(t,n,"srcSet",a.srcSet,a,null),r&&Xe(t,n,"src",a.src,a,null);return;case"input":Ae("invalid",t);var E=f=_=u=null,I=null,Z=null;for(r in a)if(a.hasOwnProperty(r)){var rt=a[r];if(rt!=null)switch(r){case"name":u=rt;break;case"type":_=rt;break;case"checked":I=rt;break;case"defaultChecked":Z=rt;break;case"value":f=rt;break;case"defaultValue":E=rt;break;case"children":case"dangerouslySetInnerHTML":if(rt!=null)throw Error(s(137,n));break;default:Xe(t,n,r,rt,a,null)}}Dm(t,f,E,I,Z,_,u,!1);return;case"select":Ae("invalid",t),r=_=f=null;for(u in a)if(a.hasOwnProperty(u)&&(E=a[u],E!=null))switch(u){case"value":f=E;break;case"defaultValue":_=E;break;case"multiple":r=E;default:Xe(t,n,u,E,a,null)}n=f,a=_,t.multiple=!!r,n!=null?fr(t,!!r,n,!1):a!=null&&fr(t,!!r,a,!0);return;case"textarea":Ae("invalid",t),f=u=r=null;for(_ in a)if(a.hasOwnProperty(_)&&(E=a[_],E!=null))switch(_){case"value":r=E;break;case"defaultValue":u=E;break;case"children":f=E;break;case"dangerouslySetInnerHTML":if(E!=null)throw Error(s(91));break;default:Xe(t,n,_,E,a,null)}Nm(t,r,u,f);return;case"option":for(I in a)if(a.hasOwnProperty(I)&&(r=a[I],r!=null))switch(I){case"selected":t.selected=r&&typeof r!="function"&&typeof r!="symbol";break;default:Xe(t,n,I,r,a,null)}return;case"dialog":Ae("beforetoggle",t),Ae("toggle",t),Ae("cancel",t),Ae("close",t);break;case"iframe":case"object":Ae("load",t);break;case"video":case"audio":for(r=0;r<ul.length;r++)Ae(ul[r],t);break;case"image":Ae("error",t),Ae("load",t);break;case"details":Ae("toggle",t);break;case"embed":case"source":case"link":Ae("error",t),Ae("load",t);case"area":case"base":case"br":case"col":case"hr":case"keygen":case"meta":case"param":case"track":case"wbr":case"menuitem":for(Z in a)if(a.hasOwnProperty(Z)&&(r=a[Z],r!=null))switch(Z){case"children":case"dangerouslySetInnerHTML":throw Error(s(137,n));default:Xe(t,n,Z,r,a,null)}return;default:if(of(n)){for(rt in a)a.hasOwnProperty(rt)&&(r=a[rt],r!==void 0&&sd(t,n,rt,r,a,void 0));return}}for(E in a)a.hasOwnProperty(E)&&(r=a[E],r!=null&&Xe(t,n,E,r,a,null))}var RM={};function CM(t,n,a,r){switch(n){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"input":var u=null,f=null,_=null,E=null,I=null,Z=null,rt=null;for(et in a){var gt=a[et];if(a.hasOwnProperty(et)&&gt!=null)switch(et){case"checked":break;case"value":break;case"defaultValue":I=gt;default:r.hasOwnProperty(et)||Xe(t,n,et,null,r,gt)}}for(var q in r){var et=r[q];if(gt=a[q],r.hasOwnProperty(q)&&(et!=null||gt!=null))switch(q){case"type":et!==gt&&(Pe=!0),f=et;break;case"name":et!==gt&&(Pe=!0),u=et;break;case"checked":et!==gt&&(Pe=!0),Z=et;break;case"defaultChecked":et!==gt&&(Pe=!0),rt=et;break;case"value":et!==gt&&(Pe=!0),_=et;break;case"defaultValue":et!==gt&&(Pe=!0),E=et;break;case"children":case"dangerouslySetInnerHTML":if(et!=null)throw Error(s(137,n));break;default:et!==gt&&Xe(t,n,q,et,r,gt)}}sf(t,_,E,I,Z,rt,f,u);return;case"select":et=_=E=q=null;for(f in a)if(I=a[f],a.hasOwnProperty(f)&&I!=null)switch(f){case"value":break;case"multiple":et=I;default:r.hasOwnProperty(f)||Xe(t,n,f,null,r,I)}for(u in r)if(f=r[u],I=a[u],r.hasOwnProperty(u)&&(f!=null||I!=null))switch(u){case"value":f!==I&&(Pe=!0),q=f;break;case"defaultValue":f!==I&&(Pe=!0),E=f;break;case"multiple":f!==I&&(Pe=!0),_=f;default:f!==I&&Xe(t,n,u,f,r,I)}n=E,a=_,r=et,q!=null?fr(t,!!a,q,!1):!!r!=!!a&&(n!=null?fr(t,!!a,n,!0):fr(t,!!a,a?[]:"",!1));return;case"textarea":et=q=null;for(E in a)if(u=a[E],a.hasOwnProperty(E)&&u!=null&&!r.hasOwnProperty(E))switch(E){case"value":break;case"children":break;default:Xe(t,n,E,null,r,u)}for(_ in r)if(u=r[_],f=a[_],r.hasOwnProperty(_)&&(u!=null||f!=null))switch(_){case"value":u!==f&&(Pe=!0),q=u;break;case"defaultValue":u!==f&&(Pe=!0),et=u;break;case"children":break;case"dangerouslySetInnerHTML":if(u!=null)throw Error(s(91));break;default:u!==f&&Xe(t,n,_,u,r,f)}Um(t,q,et);return;case"option":for(var Ut in a)if(q=a[Ut],a.hasOwnProperty(Ut)&&q!=null&&!r.hasOwnProperty(Ut))switch(Ut){case"selected":t.selected=!1;break;default:Xe(t,n,Ut,null,r,q)}for(I in r)if(q=r[I],et=a[I],r.hasOwnProperty(I)&&q!==et&&(q!=null||et!=null))switch(I){case"selected":q!==et&&(Pe=!0),t.selected=q&&typeof q!="function"&&typeof q!="symbol";break;default:Xe(t,n,I,q,r,et)}return;case"img":case"link":case"area":case"base":case"br":case"col":case"embed":case"hr":case"keygen":case"meta":case"param":case"source":case"track":case"wbr":case"menuitem":for(var Zt in a)q=a[Zt],a.hasOwnProperty(Zt)&&q!=null&&!r.hasOwnProperty(Zt)&&Xe(t,n,Zt,null,r,q);for(Z in r)if(q=r[Z],et=a[Z],r.hasOwnProperty(Z)&&q!==et&&(q!=null||et!=null))switch(Z){case"children":case"dangerouslySetInnerHTML":if(q!=null)throw Error(s(137,n));break;default:Xe(t,n,Z,q,r,et)}return;default:if(of(n)){for(var _e in a)q=a[_e],a.hasOwnProperty(_e)&&q!==void 0&&!r.hasOwnProperty(_e)&&sd(t,n,_e,void 0,r,q);for(rt in r)q=r[rt],et=a[rt],!r.hasOwnProperty(rt)||q===et||q===void 0&&et===void 0||sd(t,n,rt,q,r,et);return}}for(var j in a)q=a[j],a.hasOwnProperty(j)&&q!=null&&!r.hasOwnProperty(j)&&Xe(t,n,j,null,r,q);for(gt in r)q=r[gt],et=a[gt],!r.hasOwnProperty(gt)||q===et||q==null&&et==null||Xe(t,n,gt,q,r,et)}function H0(t){switch(t){case"css":case"script":case"font":case"img":case"image":case"input":case"link":return!0;default:return!1}}function wM(){if(typeof performance.getEntriesByType=="function"){for(var t=0,n=0,a=performance.getEntriesByType("resource"),r=0;r<a.length;r++){var u=a[r],f=u.transferSize,_=u.initiatorType,E=u.duration;if(f&&E&&H0(_)){for(_=0,E=u.responseEnd,r+=1;r<a.length;r++){var I=a[r],Z=I.startTime;if(Z>E)break;var rt=I.transferSize,gt=I.initiatorType;rt&&H0(gt)&&(I=I.responseEnd,_+=rt*(I<E?1:(E-Z)/(I-Z)))}if(--r,n+=8*(f+_)/(u.duration/1e3),t++,10<t)break}}if(0<t)return n/t/1e6}return navigator.connection&&(t=navigator.connection.downlink,typeof t=="number")?t:5}var rd=null,od=null;function fl(t){return t.nodeType===9?t:t.ownerDocument}function G0(t){switch(t){case"http://www.w3.org/2000/svg":return 1;case"http://www.w3.org/1998/Math/MathML":return 2;default:return 0}}function V0(t,n){if(t===0)switch(n){case"svg":return 1;case"math":return 2;default:return 0}return t===1&&n==="foreignObject"?0:t}function X0(t,n,a,r){return a=fl(a).createElement(t),a[ee]=r,a[Gt]=n,Ln(a,t,n),pe(a),a}function ld(t,n){return t==="textarea"||t==="noscript"||typeof n.children=="string"||typeof n.children=="number"||typeof n.children=="bigint"||typeof n.dangerouslySetInnerHTML=="object"&&n.dangerouslySetInnerHTML!==null&&n.dangerouslySetInnerHTML.__html!=null}var ud=null;function DM(){var t=window.event;return t&&t.type==="popstate"?t===ud?!1:(ud=t,!0):(ud=null,!1)}var cd=typeof setTimeout=="function"?setTimeout:void 0,UM=typeof clearTimeout=="function"?clearTimeout:void 0,k0=typeof Promise=="function"?Promise:void 0,Y0=typeof requestAnimationFrame=="function"?requestAnimationFrame:cd,NM=typeof queueMicrotask=="function"?queueMicrotask:typeof k0<"u"?function(t){return k0.resolve(null).then(t).catch(LM)}:cd;function LM(t){setTimeout(function(){throw t})}function os(t){return t==="head"}function q0(t,n){var a=n,r=0;do{var u=a.nextSibling;if(t.removeChild(a),u&&u.nodeType===8)if(a=u.data,a==="/$"||a==="/&"){if(r===0){t.removeChild(u),Zr(n);return}r--}else if(a==="$"||a==="$?"||a==="$~"||a==="$!"||a==="&")r++;else if(a==="html")vd(t.ownerDocument.documentElement);else if(a==="head"){a=t.ownerDocument.head,vd(a);for(var f=a.firstChild;f;){var _=f.nextSibling,E=f.nodeName;f[Qt]||E==="SCRIPT"||E==="STYLE"||E==="LINK"&&f.rel.toLowerCase()==="stylesheet"||a.removeChild(f),f=_}}else a==="body"&&vd(t.ownerDocument.body);a=u}while(a);Zr(n)}function W0(t,n){var a=t;t=0;do{var r=a.nextSibling;if(a.nodeType===1?n?(a._stashedDisplay=a.style.display,a.style.display="none"):(a.style.display=a._stashedDisplay||"",a.getAttribute("style")===""&&a.removeAttribute("style")):a.nodeType===3&&(n?(a._stashedText=a.nodeValue,a.nodeValue=""):a.nodeValue=a._stashedText||""),r&&r.nodeType===8)if(a=r.data,a==="/$"){if(t===0)break;t--}else a!=="$"&&a!=="$?"&&a!=="$~"&&a!=="$!"||t++;a=r}while(a)}function j0(t,n,a){if(n=CSS.escape(n)!==n?"r-"+btoa(n).replace(/=/g,""):n,t.style.viewTransitionName=n,a!=null&&(t.style.viewTransitionClass=a),a=getComputedStyle(t),a.display==="inline"){if(n=t.getClientRects(),n.length===1)var r=1;else for(var u=r=0;u<n.length;u++){var f=n[u];0<f.width&&0<f.height&&r++}r===1&&(t=t.style,t.display=n.length===1?"inline-block":"block",t.marginTop="-"+a.paddingTop,t.marginBottom="-"+a.paddingBottom)}}function Z0(t,n){t=t.style,n=n.style;var a=n!=null?n.hasOwnProperty("viewTransitionName")?n.viewTransitionName:n.hasOwnProperty("view-transition-name")?n["view-transition-name"]:null:null;t.viewTransitionName=a==null||typeof a=="boolean"?"":(""+a).trim(),a=n!=null?n.hasOwnProperty("viewTransitionClass")?n.viewTransitionClass:n.hasOwnProperty("view-transition-class")?n["view-transition-class"]:null:null,t.viewTransitionClass=a==null||typeof a=="boolean"?"":(""+a).trim(),t.display==="inline-block"&&(n==null?t.display=t.margin="":(a=n.display,t.display=a==null||typeof a=="boolean"?"":a,a=n.margin,a!=null?t.margin=a:(a=n.hasOwnProperty("marginTop")?n.marginTop:n["margin-top"],t.marginTop=a==null||typeof a=="boolean"?"":a,n=n.hasOwnProperty("marginBottom")?n.marginBottom:n["margin-bottom"],t.marginBottom=n==null||typeof n=="boolean"?"":n)))}function OM(t,n,a){return a=a.ownerDocument.defaultView,{rect:t,abs:n.position==="absolute"||n.position==="fixed",clip:n.clipPath!=="none"||n.overflow!=="visible"||n.filter!=="none"||n.mask!=="none"||n.mask!=="none"||n.borderRadius!=="0px",view:0<=t.bottom&&0<=t.right&&t.top<=a.innerHeight&&t.left<=a.innerWidth}}function fd(t){var n=t.getBoundingClientRect(),a=getComputedStyle(t);return OM(n,a,t)}function PM(t){return t.documentElement.clientHeight}function zM(t){this.addEventListener("load",t),this.addEventListener("error",t)}function IM(t,n,a,r,u,f,_,E,I){var Z=n.nodeType===9?n:n.ownerDocument;try{var rt=Z.startViewTransition({update:function(){var q=Z.defaultView,et=q.navigation&&q.navigation.transition,Ut=Z.fonts.status;r();var Zt=[];if(Ut==="loaded"&&(PM(Z),Z.fonts.status==="loading"&&Zt.push(Z.fonts.ready)),Ut=Zt.length,t!==null)for(var _e=t.suspenseyImages,j=0,G=0;G<_e.length;G++){var tt=_e[G];if(!tt.complete){var pt=tt.getBoundingClientRect();if(0<pt.bottom&&0<pt.right&&pt.top<q.innerHeight&&pt.left<q.innerWidth){if(j+=gv(tt),j>$u){Zt.length=Ut;break}tt=new Promise(zM.bind(tt)),Zt.push(tt)}}}if(0<Zt.length)return q=Promise.race([Promise.all(Zt),new Promise(function(Yt){return setTimeout(Yt,500)})]).then(u,u),(et?Promise.allSettled([et.finished,q]):q).then(f,f);if(u(),et)return et.finished.then(f,f);f()},types:a});Z.__reactViewTransition=rt;var gt=[];return rt.ready.then(function(){for(var q=Z.documentElement.getAnimations({subtree:!0}),et=0;et<q.length;et++){var Ut=q[et],Zt=Ut.effect,_e=Zt.pseudoElement;if(_e!=null&&_e.startsWith("::view-transition")){gt.push(Ut),Ut=Zt.getKeyframes();for(var j=_e=void 0,G=!0,tt=0;tt<Ut.length;tt++){var pt=Ut[tt],Yt=pt.width;if(_e===void 0)_e=Yt;else if(_e!==Yt){G=!1;break}if(Yt=pt.height,j===void 0)j=Yt;else if(j!==Yt){G=!1;break}delete pt.width,delete pt.height,pt.transform==="none"&&delete pt.transform}G&&_e!==void 0&&j!==void 0&&(Zt.setKeyframes(Ut),G=getComputedStyle(Zt.target,Zt.pseudoElement),G.width!==_e||G.height!==j)&&(G=Ut[0],G.width=_e,G.height=j,G=Ut[Ut.length-1],G.width=_e,G.height=j,Zt.setKeyframes(Ut))}}_()},function(q){Z.__reactViewTransition===rt&&(Z.__reactViewTransition=null);try{if(typeof q=="object"&&q!==null)switch(q.name){case"InvalidStateError":(q.message==="View transition was skipped because document visibility state is hidden."||q.message==="Skipping view transition because document visibility state has become hidden."||q.message==="Skipping view transition because viewport size changed."||q.message==="Transition was aborted because of invalid state")&&(q=null)}q!==null&&I(q)}finally{r(),u(),_()}}),rt.finished.finally(function(){for(var q=0;q<gt.length;q++)gt[q].cancel();Z.__reactViewTransition===rt&&(Z.__reactViewTransition=null),E()}),rt}catch{return r(),u(),_(),null}}function Ws(t,n){this._scope=document.documentElement,this._selector="::view-transition-"+t+"("+n+")"}Ws.prototype.animate=function(t,n){return n=typeof n=="number"?{duration:n}:z({},n),n.pseudoElement=this._selector,this._scope.animate(t,n)},Ws.prototype.getAnimations=function(){for(var t=this._scope,n=this._selector,a=t.getAnimations({subtree:!0}),r=[],u=0;u<a.length;u++){var f=a[u].effect;f!==null&&f.target===t&&f.pseudoElement===n&&r.push(a[u])}return r},Ws.prototype.getComputedStyle=function(){return getComputedStyle(this._scope,this._selector)};function K0(t){return{name:t,group:new Ws("group",t),imagePair:new Ws("image-pair",t),old:new Ws("old",t),new:new Ws("new",t)}}function Si(t){this._fragmentFiber=t,this._observers=this._eventListeners=null}Si.prototype.addEventListener=function(t,n,a){var r=null,u=null;if(!(a!=null&&typeof a!="boolean"&&(r=a.signal||null,r!==null&&r.aborted))){this._eventListeners===null&&(this._eventListeners=[]);var f=this._eventListeners;if(J0(f,t,n,a)===-1){var _=this,E=n;a!=null&&typeof a!="boolean"&&a.once===!0&&(E=function(I){_.removeEventListener(t,n,a),typeof n=="function"?n.call(this,I):n.handleEvent(I)}),r!==null&&(u=_.removeEventListener.bind(_,t,n,a),r.addEventListener("abort",u,{once:!0}),u=r.removeEventListener.bind(r,"abort",u)),r=Xr(a),f.push({type:t,listener:n,optionsOrUseCapture:a,attachedListener:E,cleanup:u}),m(this._fragmentFiber.child,!1,BM,t,E,r)}this._eventListeners=f}};function BM(t,n,a,r){return x(t).addEventListener(n,a,r),!1}Si.prototype.removeEventListener=function(t,n,a){var r=this._eventListeners;if(r!==null&&(n=J0(r,t,n,a),n!==-1)){var u=r[n];a=u.attachedListener;var f=u.cleanup;u=Xr(u.optionsOrUseCapture),m(this._fragmentFiber.child,!1,FM,t,a,u),r.splice(n,1),f!==null&&f()}};function FM(t,n,a,r){return x(t).removeEventListener(n,a,r),!1}function Xr(t){return t!=null&&typeof t!="boolean"&&(t.once===!0||t.signal instanceof AbortSignal)?{capture:t.capture,passive:t.passive}:t}function Q0(t){return t==null?"c=0":typeof t=="boolean"?"c="+(t?"1":"0"):"c="+(t.capture?"1":"0")}function J0(t,n,a,r){if(t.length===0)return-1;r=Q0(r);for(var u=0;u<t.length;u++){var f=t[u];if(f.type===n&&f.listener===a&&Q0(f.optionsOrUseCapture)===r)return u}return-1}Si.prototype.dispatchEvent=function(t){var n=S(this._fragmentFiber);if(n===null)return!0;n=x(n);var a=this._eventListeners;if(a!==null&&0<a.length||!t.bubbles){var r=n.nodeType===9?n.createComment(""):document.createTextNode("");if(a)for(var u=0;u<a.length;u++){var f=a[u];r.addEventListener(f.type,f.attachedListener,Xr(f.optionsOrUseCapture))}if(n.appendChild(r),t=r.dispatchEvent(t),a)for(u=0;u<a.length;u++)f=a[u],r.removeEventListener(f.type,f.attachedListener,Xr(f.optionsOrUseCapture));return n.removeChild(r),t}return n.dispatchEvent(t)},Si.prototype.focus=function(t){m(this._fragmentFiber.child,!0,$0,t,void 0,void 0)};function $0(t,n){return t.tag===6?!1:(t=x(t),QM(t,n))}Si.prototype.focusLast=function(t){var n=[];m(this._fragmentFiber.child,!0,hd,n,void 0,void 0);for(var a=n.length-1;0<=a&&!$0(n[a],t);a--);};function hd(t,n){return n.push(t),!1}Si.prototype.blur=function(){var t=S(this._fragmentFiber);t!==null&&(t=x(t),t=fl(t).activeElement,t!==null&&m(this._fragmentFiber.child,!1,HM,t,void 0,void 0))};function HM(t,n){return t.tag===6?!1:(t=x(t),t===n||t.contains(n)?(n.blur(),!0):!1)}Si.prototype.observeUsing=function(t){this._observers===null&&(this._observers=new Set),this._observers.add(t),m(this._fragmentFiber.child,!1,GM,t,void 0,void 0)};function GM(t,n){return t.tag===6||(t=x(t),n.observe(t)),!1}Si.prototype.unobserveUsing=function(t){var n=this._observers;if(n!==null&&n.has(t)){n.delete(t),m(this._fragmentFiber.child,!1,VM,t,void 0,void 0);for(var a=n=0;a<ki.length;a++){var r=ki[a];r.fragmentInstance===this&&r.observer===t?t.unobserve(r.instance):ki[n++]=r}ki.length=n}};function VM(t,n){return t.tag===6||(t=x(t),n.unobserve(t)),!1}var ki=[],dd=!1;function XM(t,n,a){ki.push({fragmentInstance:t,observer:n,instance:a}),dd||(dd=!0,JM(function(){dd=!1;var r=ki;ki=[];for(var u=0;u<r.length;u++){var f=r[u];f.observer.unobserve(f.instance)}}))}Si.prototype.getClientRects=function(){var t=[];return m(this._fragmentFiber.child,!1,kM,t,void 0,void 0),t};function kM(t,n){if(t.tag===6){t=t.stateNode;var a=t.ownerDocument.createRange();a.selectNodeContents(t),n.push.apply(n,a.getClientRects())}else t=x(t),n.push.apply(n,t.getClientRects());return!1}Si.prototype.getRootNode=function(t){var n=S(this._fragmentFiber);return n===null?this:x(n).getRootNode(t)},Si.prototype.compareDocumentPosition=function(t){var n=S(this._fragmentFiber);if(n===null)return Node.DOCUMENT_POSITION_DISCONNECTED;var a=[];m(this._fragmentFiber.child,!1,hd,a,void 0,void 0);var r=x(n);if(a.length===0){if(a=r,M(this._fragmentFiber)){t:{for(n=this._fragmentFiber.return;n!==null;){if(n.tag===4){n=n.stateNode.containerInfo;break t}if(n.tag===3||n.tag===5||n.tag===27)break;n=n.return}n=null}n!=null&&(a=n)}n=this._fragmentFiber;var u=r=a.compareDocumentPosition(t);return a===t?u=Node.DOCUMENT_POSITION_CONTAINS:r&Node.DOCUMENT_POSITION_CONTAINED_BY&&(a=T(n)[1],a===null?u=Node.DOCUMENT_POSITION_PRECEDING:(t=x(a).compareDocumentPosition(t),u=t===0||t&Node.DOCUMENT_POSITION_FOLLOWING?Node.DOCUMENT_POSITION_FOLLOWING:Node.DOCUMENT_POSITION_PRECEDING)),u|=Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC}n=x(a[0]),u=x(a[a.length-1]);var f=M(this._fragmentFiber)?n.parentElement:r;if(f==null)return Node.DOCUMENT_POSITION_DISCONNECTED;r=f.compareDocumentPosition(n)&Node.DOCUMENT_POSITION_CONTAINED_BY,f=f.compareDocumentPosition(u)&Node.DOCUMENT_POSITION_CONTAINED_BY;var _=n.compareDocumentPosition(t),E=u.compareDocumentPosition(t),I=_&Node.DOCUMENT_POSITION_CONTAINED_BY||E&Node.DOCUMENT_POSITION_CONTAINED_BY;return E=r&&f&&_&Node.DOCUMENT_POSITION_FOLLOWING&&E&Node.DOCUMENT_POSITION_PRECEDING,n=r&&n===t||f&&u===t||I||E?Node.DOCUMENT_POSITION_CONTAINED_BY:!r&&n===t||!f&&u===t?Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC:_,n&Node.DOCUMENT_POSITION_DISCONNECTED||n&Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC||YM(n,this._fragmentFiber,a[0],a[a.length-1],t)?n:Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC};function YM(t,n,a,r,u){var f=vn(u);if(t&Node.DOCUMENT_POSITION_CONTAINED_BY){if(a=!!f)t:{for(;f!==null;){if(f.tag===7&&(f===n||f.alternate===n)){a=!0;break t}f=f.return}a=!1}return a}if(t&Node.DOCUMENT_POSITION_CONTAINS){if(f===null)return f=u.ownerDocument,u===f||u===f.documentElement||u===f.body;t:{for(f=n,n=S(n);f!==null;){if(!(f.tag!==5&&f.tag!==3&&f.tag!==27||f!==n&&f.alternate!==n)){f=!0;break t}f=f.return}f=!1}return f}return t&Node.DOCUMENT_POSITION_PRECEDING?((n=!!f)&&!(n=f===a)&&(n=B(a,f,J),n===null?n=!1:(m(n,!0,U,f,a),f=v,v=null,n=f!==null)),n):t&Node.DOCUMENT_POSITION_FOLLOWING?((n=!!f)&&!(n=f===r)&&(n=B(r,f,J),n===null?n=!1:(m(n,!0,D,f,r),f=v,L=v=null,n=f!==null)),n):!1}function tv(t,n){var a=t.ownerDocument.createRange();a.selectNodeContents(t),t=a.getBoundingClientRect(),window.scrollTo(window.scrollX+t.left,n?window.scrollY+t.top:window.scrollY+t.bottom-window.innerHeight)}Si.prototype.scrollIntoView=function(t){if(typeof t=="object")throw Error(s(566));var n=[];m(this._fragmentFiber.child,!1,hd,n,void 0,void 0);var a=t!==!1;if(n.length===0){var r=T(this._fragmentFiber);if(r=a?r[1]||r[0]||S(this._fragmentFiber):r[0]||r[1],r===null)return;if(r.tag===6){t=x(r),tv(t,a);return}if(r=x(r),r.nodeType!==9){if(r.nodeType===11){a="host"in r?r.host:null,a!==null&&a.scrollIntoView(t);return}r.scrollIntoView(t)}}for(r=a?n.length-1:0;r!==(a?-1:n.length);){var u=n[r];u.tag===6?(u=x(u),tv(u,a)):x(u).scrollIntoView(t),r+=a?-1:1}};function qM(t,n){return t=x(t),ev(t,n),!1}function ev(t,n){t.reactFragments==null&&(t.reactFragments=new Set),t.reactFragments.add(n)}function nv(t,n){var a=n._eventListeners;if(a!==null)for(var r=0;r<a.length;r++){var u=a[r];t.addEventListener(u.type,u.attachedListener,Xr(u.optionsOrUseCapture))}t.nodeType!==3&&(a=n._observers,a!==null&&a.forEach(function(f){for(var _=0,E=0;E<ki.length;E++){var I=ki[E];(I.fragmentInstance!==n||I.observer!==f||I.instance!==t)&&(ki[_++]=I)}ki.length=_,f.observe(t)}),ev(t,n))}function WM(t,n){var a=n._eventListeners;if(a!==null)for(var r=0;r<a.length;r++){var u=a[r];t.removeEventListener(u.type,u.attachedListener,Xr(u.optionsOrUseCapture))}t.nodeType!==3&&(a=n._observers,a!==null&&a.forEach(function(f){typeof f.rootMargin=="string"?XM(n,f,t):f.unobserve(t)}),t.reactFragments!=null&&t.reactFragments.delete(n))}function pd(t){var n=t.firstChild;for(n&&n.nodeType===10&&(n=n.nextSibling);n;){var a=n;switch(n=n.nextSibling,a.nodeName){case"HTML":case"HEAD":case"BODY":pd(a),we(a);continue;case"SCRIPT":case"STYLE":continue;case"LINK":if(a.rel.toLowerCase()==="stylesheet")continue}t.removeChild(a)}}function jM(t,n,a,r){for(;t.nodeType===1;){var u=a;if(t.nodeName.toLowerCase()!==n.toLowerCase()){if(!r&&(t.nodeName!=="INPUT"||t.type!=="hidden"))break}else if(r){if(!t[Qt])switch(n){case"meta":if(!t.hasAttribute("itemprop"))break;return t;case"link":if(f=t.getAttribute("rel"),f==="stylesheet"&&t.hasAttribute("data-precedence"))break;if(f!==u.rel||t.getAttribute("href")!==(u.href==null||u.href===""?null:u.href)||t.getAttribute("crossorigin")!==(u.crossOrigin==null?null:u.crossOrigin)||t.getAttribute("title")!==(u.title==null?null:u.title))break;return t;case"style":if(t.hasAttribute("data-precedence"))break;return t;case"script":if(f=t.getAttribute("src"),(f!==(u.src==null?null:u.src)||t.getAttribute("type")!==(u.type==null?null:u.type)||t.getAttribute("crossorigin")!==(u.crossOrigin==null?null:u.crossOrigin))&&f&&t.hasAttribute("async")&&!t.hasAttribute("itemprop"))break;return t;default:return t}}else if(n==="input"&&t.type==="hidden"){var f=u.name==null?null:""+u.name;if(u.type==="hidden"&&t.getAttribute("name")===f)return t}else return t;if(t=Li(t.nextSibling),t===null)break}return null}function ZM(t,n,a){if(n==="")return null;for(;t.nodeType!==3;)if((t.nodeType!==1||t.nodeName!=="INPUT"||t.type!=="hidden")&&!a||(t=Li(t.nextSibling),t===null))return null;return t}function iv(t,n){for(;t.nodeType!==8;)if((t.nodeType!==1||t.nodeName!=="INPUT"||t.type!=="hidden")&&!n||(t=Li(t.nextSibling),t===null))return null;return t}function md(t){return t.data==="$?"||t.data==="$~"}function gd(t){return t.data==="$!"||t.data==="$?"&&t.ownerDocument.readyState!=="loading"}function KM(t,n){var a=t.ownerDocument;if(t.data==="$~")t._reactRetry=n;else if(t.data!=="$?"||a.readyState!=="loading")n();else{var r=function(){n(),a.removeEventListener("DOMContentLoaded",r)};a.addEventListener("DOMContentLoaded",r),t._reactRetry=r}}function Li(t){for(;t!=null;t=t.nextSibling){var n=t.nodeType;if(n===1||n===3)break;if(n===8){if(n=t.data,n==="$"||n==="$!"||n==="$?"||n==="$~"||n==="&"||n==="F!"||n==="F")break;if(n==="/$"||n==="/&")return null}}return t}var _d=null;function av(t){t=t.nextSibling;for(var n=0;t;){if(t.nodeType===8){var a=t.data;if(a==="/$"||a==="/&"){if(n===0)return Li(t.nextSibling);n--}else a!=="$"&&a!=="$!"&&a!=="$?"&&a!=="$~"&&a!=="&"||n++}t=t.nextSibling}return null}function sv(t){t=t.previousSibling;for(var n=0;t;){if(t.nodeType===8){var a=t.data;if(a==="$"||a==="$!"||a==="$?"||a==="$~"||a==="&"){if(n===0)return t;n--}else a!=="/$"&&a!=="/&"||n++}t=t.previousSibling}return null}function QM(t,n){function a(){r=!0}if(t.ownerDocument.activeElement===t)return!0;var r=!1;try{t.ownerDocument.addEventListener("focus",a,!0),(t.focus||HTMLElement.prototype.focus).call(t,n)}finally{t.ownerDocument.removeEventListener("focus",a,!0)}return r}function JM(t){Y0(function(){Y0(function(n){return t(n)})})}function rv(t,n,a){switch(n=fl(a),t){case"html":if(t=n.documentElement,!t)throw Error(s(452));return t;case"head":if(t=n.head,!t)throw Error(s(453));return t;case"body":if(t=n.body,!t)throw Error(s(454));return t;default:throw Error(s(451))}}function ov(t,n,a){for(var r in a){var u=a[r];a.hasOwnProperty(r)&&u!=null&&Xe(t,n,r,null,RM,u)}a.dangerouslySetInnerHTML!=null&&(t.textContent=""),t.onclick===Qi&&(t.onclick=null),we(t)}function vd(t){for(var n=t.attributes;n.length;)t.removeAttributeNode(n[0]);we(t)}var Oi=new Map,lv=new Set;function hl(t){if(typeof t.getRootNode=="function"){var n=t.getRootNode();if(n.nodeType===9||n.nodeType===11)return n}return t.nodeType===9?t:t.ownerDocument}var Ta=Ct.d;Ct.d={f:$M,r:tE,D:eE,C:nE,L:iE,m:aE,X:rE,S:sE,M:oE};function $M(){var t=Ta.f(),n=ku();return t||n}function tE(t){var n=fi(t);n!==null&&n.tag===5&&n.type==="form"?c_(n):Ta.r(t)}var kr=typeof document>"u"?null:document;function uv(t,n,a){var r=kr;if(r&&typeof n=="string"&&n){var u=Ai(n);u='link[rel="'+t+'"][href="'+u+'"]',typeof a=="string"&&(u+='[crossorigin="'+a+'"]'),lv.has(u)||(lv.add(u),t={rel:t,crossOrigin:a,href:n},r.querySelector(u)===null&&(n=r.createElement("link"),Ln(n,"link",t),pe(n),r.head.appendChild(n)))}}function eE(t){Ta.D(t),uv("dns-prefetch",t,null)}function nE(t,n){Ta.C(t,n),uv("preconnect",t,n)}function iE(t,n,a){Ta.L(t,n,a);var r=kr;if(r&&t&&n){var u='link[rel="preload"][as="'+Ai(n)+'"]';n==="image"&&a&&a.imageSrcSet?(u+='[imagesrcset="'+Ai(a.imageSrcSet)+'"]',typeof a.imageSizes=="string"&&(u+='[imagesizes="'+Ai(a.imageSizes)+'"]')):u+='[href="'+Ai(t)+'"]';var f=u;switch(n){case"style":f=Yr(t);break;case"script":f=qr(t)}if(!(Oi.has(f)||(t=z({rel:"preload",href:n==="image"&&a&&a.imageSrcSet?void 0:t,as:n},a),Oi.set(f,t),r.querySelector(u)!==null||n==="style"&&r.querySelector(dl(f))||n==="script"&&r.querySelector(pl(f))))){var _=r.createElement("link");Ln(_,"link",t),n==="style"&&(_[ni]=!0,_.onload=_.onerror=function(){hi(_)}),pe(_),r.head.appendChild(_)}}}function aE(t,n){Ta.m(t,n);var a=kr;if(a&&t){var r=n&&typeof n.as=="string"?n.as:"script",u='link[rel="modulepreload"][as="'+Ai(r)+'"][href="'+Ai(t)+'"]',f=u;switch(r){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":f=qr(t)}if(!Oi.has(f)&&(t=z({rel:"modulepreload",href:t},n),Oi.set(f,t),a.querySelector(u)===null)){switch(r){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":if(a.querySelector(pl(f)))return}r=a.createElement("link"),Ln(r,"link",t),pe(r),a.head.appendChild(r)}}}function sE(t,n,a){Ta.S(t,n,a);var r=kr;if(r&&t){var u=bi(r).hoistableStyles,f=Yr(t);n=n||"default";var _=u.get(f);if(!_){var E={loading:0,preload:null};if(_=r.querySelector(dl(f)))E.loading=5;else{t=z({rel:"stylesheet",href:t,"data-precedence":n},a),(a=Oi.get(f))&&yd(t,a);var I=_=r.createElement("link");pe(I),Ln(I,"link",t),I._p=new Promise(function(Z,rt){I.onload=Z,I.onerror=rt}),I.addEventListener("load",function(){E.loading|=1}),I.addEventListener("error",function(){E.loading|=2}),E.loading|=4,Qu(_,n,r)}_={type:"stylesheet",instance:_,count:1,state:E},u.set(f,_)}}}function rE(t,n){Ta.X(t,n);var a=kr;if(a&&t){var r=bi(a).hoistableScripts,u=qr(t),f=r.get(u);f||(f=a.querySelector(pl(u)),f||(t=z({src:t,async:!0},n),(n=Oi.get(u))&&Sd(t,n),f=a.createElement("script"),pe(f),Ln(f,"link",t),a.head.appendChild(f)),f={type:"script",instance:f,count:1,state:null},r.set(u,f))}}function oE(t,n){Ta.M(t,n);var a=kr;if(a&&t){var r=bi(a).hoistableScripts,u=qr(t),f=r.get(u);f||(f=a.querySelector(pl(u)),f||(t=z({src:t,async:!0,type:"module"},n),(n=Oi.get(u))&&Sd(t,n),f=a.createElement("script"),pe(f),Ln(f,"link",t),a.head.appendChild(f)),f={type:"script",instance:f,count:1,state:null},r.set(u,f))}}function cv(t,n,a,r){var u=(u=O.current)?hl(u):null;if(!u)throw Error(s(446));switch(t){case"meta":case"title":return null;case"style":return typeof a.precedence=="string"&&typeof a.href=="string"?(a=Yr(a.href),n=bi(u).hoistableStyles,r=n.get(a),r||(r={type:"style",instance:null,count:0,state:null},n.set(a,r)),r):{type:"void",instance:null,count:0,state:null};case"link":if(a.rel==="stylesheet"&&typeof a.href=="string"&&typeof a.precedence=="string"){t=Yr(a.href);var f=bi(u).hoistableStyles,_=f.get(t);if(_||(u=u.ownerDocument||u,_={type:"stylesheet",instance:null,count:0,state:{loading:0,preload:null}},f.set(t,_),(f=u.querySelector(dl(t)))?f._p||(_.instance=f,_.state.loading=5):(f=Oi.get(t),f||(f={rel:"preload",as:"style",href:a.href,crossOrigin:a.crossOrigin,integrity:a.integrity,media:a.media,hrefLang:a.hrefLang,referrerPolicy:a.referrerPolicy},Oi.set(t,f)),lE(u,t,f,_.state))),n&&r===null)throw Error(s(528,""));return _}if(n&&r!==null)throw Error(s(529,""));return null;case"script":return n=a.async,a=a.src,typeof a=="string"&&n&&typeof n!="function"&&typeof n!="symbol"?(a=qr(a),n=bi(u).hoistableScripts,r=n.get(a),r||(r={type:"script",instance:null,count:0,state:null},n.set(a,r)),r):{type:"void",instance:null,count:0,state:null};default:throw Error(s(444,t))}}function Yr(t){return'href="'+Ai(t)+'"'}function dl(t){return'link[rel="stylesheet"]['+t+"]"}function fv(t){return z({},t,{"data-precedence":t.precedence,precedence:null})}function lE(t,n,a,r){if(n=t.querySelector('link[rel="preload"][as="style"]['+n+"]")){if(n[ni]!==!0){r.loading=1;return}}else n=t.createElement("link"),n[ni]=!0,n.onload=n.onerror=hi.bind(null,n),Ln(n,"link",a),pe(n),t.head.appendChild(n);r.preload=n,n.addEventListener("load",function(){return r.loading|=1}),n.addEventListener("error",function(){return r.loading|=2})}function qr(t){return'[src="'+Ai(t)+'"]'}function pl(t){return"script[async]"+t}function hv(t,n,a){if(n.count++,n.instance===null)switch(n.type){case"style":var r=t.querySelector('style[data-href~="'+Ai(a.href)+'"]');if(r)return n.instance=r,pe(r),r;var u=z({},a,{"data-href":a.href,"data-precedence":a.precedence,href:null,precedence:null});return r=(t.ownerDocument||t).createElement("style"),pe(r),Ln(r,"style",u),Qu(r,a.precedence,t),n.instance=r;case"stylesheet":u=Yr(a.href);var f=t.querySelector(dl(u));if(f)return n.state.loading|=4,n.instance=f,pe(f),f;r=fv(a),(u=Oi.get(u))&&yd(r,u),f=(t.ownerDocument||t).createElement("link"),pe(f);var _=f;return _._p=new Promise(function(E,I){_.onload=E,_.onerror=I}),Ln(f,"link",r),n.state.loading|=4,Qu(f,a.precedence,t),n.instance=f;case"script":return f=qr(a.src),(u=t.querySelector(pl(f)))?(n.instance=u,pe(u),u):(r=a,(u=Oi.get(f))&&(r=z({},a),Sd(r,u)),t=t.ownerDocument||t,u=t.createElement("script"),pe(u),Ln(u,"link",r),t.head.appendChild(u),n.instance=u);case"void":return null;default:throw Error(s(443,n.type))}else n.type==="stylesheet"&&(n.state.loading&4)===0&&(r=n.instance,n.state.loading|=4,Qu(r,a.precedence,t));return n.instance}function Qu(t,n,a){for(var r=a.querySelectorAll('link[rel="stylesheet"][data-precedence],style[data-precedence]'),u=r.length?r[r.length-1]:null,f=u,_=0;_<r.length;_++){var E=r[_];if(E.dataset.precedence===n)f=E;else if(f!==u)break}f?f.parentNode.insertBefore(t,f.nextSibling):(n=a.nodeType===9?a.head:a,n.insertBefore(t,n.firstChild))}function yd(t,n){t.crossOrigin==null&&(t.crossOrigin=n.crossOrigin),t.referrerPolicy==null&&(t.referrerPolicy=n.referrerPolicy),t.title==null&&(t.title=n.title)}function Sd(t,n){t.crossOrigin==null&&(t.crossOrigin=n.crossOrigin),t.referrerPolicy==null&&(t.referrerPolicy=n.referrerPolicy),t.integrity==null&&(t.integrity=n.integrity)}var Ju=null;function dv(t,n,a){if(Ju===null){var r=new Map,u=Ju=new Map;u.set(a,r)}else u=Ju,r=u.get(a),r||(r=new Map,u.set(a,r));if(r.has(t))return r;for(r.set(t,null),a=a.getElementsByTagName(t),u=0;u<a.length;u++){var f=a[u];if(!(f[Qt]||f[ee]||t==="link"&&f.getAttribute("rel")==="stylesheet")&&f.namespaceURI!=="http://www.w3.org/2000/svg"){var _=f.getAttribute(n)||"";_=t+_;var E=r.get(_);E?E.push(f):r.set(_,[f])}}return r}function xd(t,n,a){t=t.ownerDocument||t,t.head.insertBefore(a,n==="title"?t.querySelector("head > title"):null)}function uE(t,n,a){if(a===1||n.itemProp!=null)return!1;switch(t){case"meta":case"title":return!0;case"style":if(typeof n.precedence!="string"||typeof n.href!="string"||n.href==="")break;return!0;case"link":if(typeof n.rel!="string"||typeof n.href!="string"||n.href===""||n.onLoad||n.onError)break;switch(n.rel){case"stylesheet":return t=n.disabled,typeof n.precedence=="string"&&t==null;default:return!0}case"script":if(n.async&&typeof n.async!="function"&&typeof n.async!="symbol"&&!n.onLoad&&!n.onError&&n.src&&typeof n.src=="string")return!0}return!1}function pv(t,n){return t==="img"&&n.src!=null&&n.src!==""&&n.onLoad==null&&n.loading!=="lazy"}function mv(t){return!(t.type==="stylesheet"&&(t.state.loading&3)===0)}function gv(t){return(t.width||100)*(t.height||100)*(typeof devicePixelRatio=="number"?devicePixelRatio:1)*.25}function _v(t,n){typeof n.decode=="function"&&(t.imgCount++,n.complete||(t.imgBytes+=gv(n),t.suspenseyImages.push(n)),t=hE.bind(t),n.decode().then(t,t))}function cE(t,n,a,r){if(a.type==="stylesheet"&&(typeof r.media!="string"||matchMedia(r.media).matches!==!1)&&(a.state.loading&4)===0){if(a.instance===null){var u=Yr(r.href),f=n.querySelector(dl(u));if(f){n=f._p,n!==null&&typeof n=="object"&&typeof n.then=="function"&&(t.count++,t=ml.bind(t),n.then(t,t)),a.state.loading|=4,a.instance=f,pe(f);return}f=n.ownerDocument||n,r=fv(r),(u=Oi.get(u))&&yd(r,u),f=f.createElement("link"),pe(f);var _=f;_._p=new Promise(function(E,I){_.onload=E,_.onerror=I}),Ln(f,"link",r),a.instance=f}t.stylesheets===null&&(t.stylesheets=new Map),t.stylesheets.set(a,n),(n=a.state.preload)&&(a.state.loading&3)===0&&(t.count++,a=ml.bind(t),n.addEventListener("load",a),n.addEventListener("error",a))}}var $u=0;function fE(t,n){return t.stylesheets&&t.count===0&&ec(t,t.stylesheets),0<t.count||0<t.imgCount?function(a){var r=setTimeout(function(){if(t.stylesheets&&ec(t,t.stylesheets),t.unsuspend){var f=t.unsuspend;t.unsuspend=null,f()}},6e4+n);0<t.imgBytes&&$u===0&&($u=62500*wM());var u=setTimeout(function(){if(t.waitingForImages=!1,t.count===0&&(t.stylesheets&&ec(t,t.stylesheets),t.unsuspend)){var f=t.unsuspend;t.unsuspend=null,f()}},(t.imgBytes>$u?50:800)+n);return t.unsuspend=a,function(){t.unsuspend=null,clearTimeout(r),clearTimeout(u)}}:null}function vv(t){if(t.count===0&&(t.imgCount===0||!t.waitingForImages)){if(t.stylesheets)ec(t,t.stylesheets);else if(t.unsuspend){var n=t.unsuspend;t.unsuspend=null,n()}}}function ml(){this.count--,vv(this)}function hE(){this.imgCount--,vv(this)}var tc=null;function ec(t,n){t.stylesheets=null,t.unsuspend!==null&&(t.count++,tc=new Map,n.forEach(dE,t),tc=null,ml.call(t))}function dE(t,n){if(!(n.state.loading&4)){var a=tc.get(t);if(a)var r=a.get(null);else{a=new Map,tc.set(t,a);for(var u=t.querySelectorAll("link[data-precedence],style[data-precedence]"),f=0;f<u.length;f++){var _=u[f];(_.nodeName==="LINK"||_.getAttribute("media")!=="not all")&&(a.set(_.dataset.precedence,_),r=_)}r&&a.set(null,r)}u=n.instance,_=u.getAttribute("data-precedence"),f=a.get(_)||r,f===r&&a.set(null,u),a.set(_,u),this.count++,r=ml.bind(this),u.addEventListener("load",r),u.addEventListener("error",r),f?f.parentNode.insertBefore(u,f.nextSibling):(t=t.nodeType===9?t.head:t,t.insertBefore(u,t.firstChild)),n.state.loading|=4}}var Wr={$$typeof:ft,Provider:null,Consumer:null,_currentValue:De,_currentValue2:De,_threadCount:0};function pE(t,n,a,r,u,f,_,E,I){this.tag=1,this.containerInfo=t,this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.next=this.pendingContext=this.context=this.cancelPendingCommit=null,this.callbackPriority=0,this.expirationTimes=Fa(-1),this.entangledLanes=this.shellSuspendCounter=this.errorRecoveryDisabledLanes=this.expiredLanes=this.warmLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=Fa(0),this.hiddenUpdates=Fa(null),this.identifierPrefix=r,this.onUncaughtError=u,this.onCaughtError=f,this.onRecoverableError=_,this.pooledCache=null,this.pooledCacheLanes=0,this.formState=I,this.transitionTypes=null,this.incompleteTransitions=new Map}function yv(t,n,a,r,u,f,_,E,I,Z,rt,gt){return t=new pE(t,n,a,_,I,Z,rt,gt,E),n=1,f===!0&&(n|=24),f=ii(3,null,null,n),t.current=f,f.stateNode=t,n=zf(),n.refCount++,t.pooledCache=n,n.refCount++,f.memoizedState={element:r,isDehydrated:a,cache:n},Hf(f),t}function Sv(t){return t?(t=yr,t):yr}function xv(t,n,a,r,u,f){u=Sv(u),r.context===null?r.context=u:r.pendingContext=u,r=Za(n),r.payload={element:a},f=f===void 0?null:f,f!==null&&(r.callback=f),a=Ka(t,r,n),a!==null&&(oi(a,t,n),qo(a,t,n))}function Mv(t,n){if(t=t.memoizedState,t!==null&&t.dehydrated!==null){var a=t.retryLane;t.retryLane=a!==0&&a<n?a:n}}function Md(t,n){Mv(t,n),(t=t.alternate)&&Mv(t,n)}function Ev(t){if(t.tag===13||t.tag===31){var n=Ds(t,67108864);n!==null&&oi(n,t,67108864),Md(t,67108864)}}function Tv(t){if(t.tag===13||t.tag===31){var n=yi();n=Rt(n);var a=Ds(t,n);a!==null&&oi(a,t,n),Md(t,n)}}var jr=!0;function mE(t,n,a,r){var u=At.T;At.T=null;var f=Ct.p;try{Ct.p=2,Ed(t,n,a,r)}finally{Ct.p=f,At.T=u}}function gE(t,n,a,r){var u=At.T;At.T=null;var f=Ct.p;try{Ct.p=8,Ed(t,n,a,r)}finally{Ct.p=f,At.T=u}}function Ed(t,n,a,r){if(jr){var u=Td(r);if(u===null)ad(t,n,r,nc,a),Av(t,r);else if(vE(u,t,n,a,r))r.stopPropagation();else if(Av(t,r),n&4&&-1<_E.indexOf(t)){for(;u!==null;){var f=fi(u);if(f!==null)switch(f.tag){case 3:if(f=f.stateNode,f.current.memoizedState.isDehydrated){var _=Ue(f.pendingLanes);if(_!==0){var E=f;for(E.pendingLanes|=2,E.entangledLanes|=2;_;){var I=1<<31-hn(_);E.entanglements[1]|=I,_&=~I}oa(f),(Ie&6)===0&&(Gu=V()+500,ll(0))}}break;case 31:case 13:E=Ds(f,2),E!==null&&oi(E,f,2),ku(),Md(f,2)}if(f=Td(r),f===null&&ad(t,n,r,nc,a),f===u)break;u=f}u!==null&&r.stopPropagation()}else ad(t,n,r,null,a)}}function Td(t){return t=uf(t),bd(t)}var nc=null;function bd(t){if(nc=null,t=vn(t),t!==null){var n=c(t);if(n===null)t=null;else{var a=n.tag;if(a===13){if(t=h(n),t!==null)return t;t=null}else if(a===31){if(t=d(n),t!==null)return t;t=null}else if(a===3){if(n.stateNode.current.memoizedState.isDehydrated)return n.tag===3?n.stateNode.containerInfo:null;t=null}else n!==t&&(t=null)}}return nc=t,null}function bv(t){switch(t){case"beforetoggle":case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"seeked":case"submit":case"toggle":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"fullscreenerror":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 2;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"resize":case"scroll":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 8;case"message":switch(Lt()){case ct:return 2;case yt:return 8;case Ot:case Bt:return 32;case ce:return 268435456;default:return 32}default:return 32}}var Ad=!1,ls=null,us=null,cs=null,gl=new Map,_l=new Map,fs=[],_E="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");function Av(t,n){switch(t){case"focusin":case"focusout":ls=null;break;case"dragenter":case"dragleave":us=null;break;case"mouseover":case"mouseout":cs=null;break;case"pointerover":case"pointerout":gl.delete(n.pointerId);break;case"gotpointercapture":case"lostpointercapture":_l.delete(n.pointerId)}}function vl(t,n,a,r,u,f){return t===null||t.nativeEvent!==f?(t={blockedOn:n,domEventName:a,eventSystemFlags:r,nativeEvent:f,targetContainers:[u]},n!==null&&(n=fi(n),n!==null&&Ev(n)),t):(t.eventSystemFlags|=r,n=t.targetContainers,u!==null&&n.indexOf(u)===-1&&n.push(u),t)}function vE(t,n,a,r,u){switch(n){case"focusin":return ls=vl(ls,t,n,a,r,u),!0;case"dragenter":return us=vl(us,t,n,a,r,u),!0;case"mouseover":return cs=vl(cs,t,n,a,r,u),!0;case"pointerover":var f=u.pointerId;return gl.set(f,vl(gl.get(f)||null,t,n,a,r,u)),!0;case"gotpointercapture":return f=u.pointerId,_l.set(f,vl(_l.get(f)||null,t,n,a,r,u)),!0}return!1}function Rv(t){var n=vn(t.target);if(n!==null){var a=c(n);if(a!==null){if(n=a.tag,n===13){if(n=h(a),n!==null){t.blockedOn=n,te(t.priority,function(){Tv(a)});return}}else if(n===31){if(n=d(a),n!==null){t.blockedOn=n,te(t.priority,function(){Tv(a)});return}}else if(n===3&&a.stateNode.current.memoizedState.isDehydrated){t.blockedOn=a.tag===3?a.stateNode.containerInfo:null;return}}}t.blockedOn=null}function ic(t){if(t.blockedOn!==null)return!1;for(var n=t.targetContainers;0<n.length;){var a=Td(t.nativeEvent);if(a===null){a=t.nativeEvent;var r=new a.constructor(a.type,a);lf=r,a.target.dispatchEvent(r),lf=null}else return n=fi(a),n!==null&&Ev(n),t.blockedOn=a,!1;n.shift()}return!0}function Cv(t,n,a){ic(t)&&a.delete(n)}function yE(){Ad=!1,ls!==null&&ic(ls)&&(ls=null),us!==null&&ic(us)&&(us=null),cs!==null&&ic(cs)&&(cs=null),gl.forEach(Cv),_l.forEach(Cv)}function ac(t,n){t.blockedOn===n&&(t.blockedOn=null,Ad||(Ad=!0,o.unstable_scheduleCallback(o.unstable_NormalPriority,yE)))}var sc=null;function wv(t){sc!==t&&(sc=t,o.unstable_scheduleCallback(o.unstable_NormalPriority,function(){sc===t&&(sc=null);for(var n=0;n<t.length;n+=3){var a=t[n],r=t[n+1],u=t[n+2];if(typeof r!="function"){if(bd(r||a)===null)continue;break}var f=fi(a);f!==null&&(t.splice(n,3),n-=3,oh(f,{pending:!0,data:u,method:a.method,action:r},r,u))}}))}function Zr(t){function n(I){return ac(I,t)}ls!==null&&ac(ls,t),us!==null&&ac(us,t),cs!==null&&ac(cs,t),gl.forEach(n),_l.forEach(n);for(var a=0;a<fs.length;a++){var r=fs[a];r.blockedOn===t&&(r.blockedOn=null)}for(;0<fs.length&&(a=fs[0],a.blockedOn===null);)Rv(a),a.blockedOn===null&&fs.shift();if(a=(t.ownerDocument||t).$$reactFormReplay,a!=null)for(r=0;r<a.length;r+=3){var u=a[r],f=a[r+1],_=u[Gt]||null;if(typeof f=="function")_||wv(a);else if(_){var E=null;if(f&&f.hasAttribute("formAction")){if(u=f,_=f[Gt]||null)E=_.formAction;else if(bd(u)!==null)continue}else E=_.action;typeof E=="function"?a[r+1]=E:(a.splice(r,3),r-=3),wv(a)}}}function Dv(){function t(f){f.canIntercept&&f.info==="react-transition"&&f.intercept({handler:function(){return new Promise(function(_){return u=_})},focusReset:"manual",scroll:"manual"})}function n(){u!==null&&(u(),u=null),r||setTimeout(a,20)}function a(){if(!r&&!navigation.transition){var f=navigation.currentEntry;f&&f.url!=null&&navigation.navigate(f.url,{state:f.getState(),info:"react-transition",history:"replace"})}}if(typeof navigation=="object"){var r=!1,u=null;return navigation.addEventListener("navigate",t),navigation.addEventListener("navigatesuccess",n),navigation.addEventListener("navigateerror",n),setTimeout(a,100),function(){r=!0,navigation.removeEventListener("navigate",t),navigation.removeEventListener("navigatesuccess",n),navigation.removeEventListener("navigateerror",n),u!==null&&(u(),u=null)}}}function Rd(t){this._internalRoot=t}rc.prototype.render=Rd.prototype.render=function(t){var n=this._internalRoot;if(n===null)throw Error(s(409));var a=n.current,r=yi();xv(a,r,t,n,null,null)},rc.prototype.unmount=Rd.prototype.unmount=function(){var t=this._internalRoot;if(t!==null){this._internalRoot=null;var n=t.containerInfo;xv(t.current,2,null,t,null,null),ku(),n[xe]=null}};function rc(t){this._internalRoot=t}rc.prototype.unstable_scheduleHydration=function(t){if(t){var n=$t();t={blockedOn:null,target:t,priority:n};for(var a=0;a<fs.length&&n!==0&&n<fs[a].priority;a++);fs.splice(a,0,t),a===0&&Rv(t)}};var Uv=e.version;if(Uv!=="19.3.1")throw Error(s(527,Uv,"19.3.1"));Ct.findDOMNode=function(t){var n=t._reactInternals;if(n===void 0)throw typeof t.render=="function"?Error(s(188)):(t=Object.keys(t).join(","),Error(s(268,t)));return t=g(n),t=t!==null?y(t):null,t=t===null?null:t.stateNode,t};var SE={bundleType:0,version:"19.3.1",rendererPackageName:"react-dom",currentDispatcherRef:At,reconcilerVersion:"19.3.1"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"){var oc=__REACT_DEVTOOLS_GLOBAL_HOOK__;if(!oc.isDisabled&&oc.supportsFiber)try{Te=oc.inject(SE),ke=oc}catch{}}return Sl.createRoot=function(t,n){if(!l(t))throw Error(s(299));var a=!1,r="",u=S_,f=x_,_=M_;return n!=null&&(n.unstable_strictMode===!0&&(a=!0),n.identifierPrefix!==void 0&&(r=n.identifierPrefix),n.onUncaughtError!==void 0&&(u=n.onUncaughtError),n.onCaughtError!==void 0&&(f=n.onCaughtError),n.onRecoverableError!==void 0&&(_=n.onRecoverableError)),n=yv(t,1,!1,null,null,a,r,null,u,f,_,Dv),t[xe]=n.current,id(t),new Rd(n)},Sl.hydrateRoot=function(t,n,a){if(!l(t))throw Error(s(299));var r=!1,u="",f=S_,_=x_,E=M_,I=null;return a!=null&&(a.unstable_strictMode===!0&&(r=!0),a.identifierPrefix!==void 0&&(u=a.identifierPrefix),a.onUncaughtError!==void 0&&(f=a.onUncaughtError),a.onCaughtError!==void 0&&(_=a.onCaughtError),a.onRecoverableError!==void 0&&(E=a.onRecoverableError),a.formState!==void 0&&(I=a.formState)),n=yv(t,1,!0,n,a??null,r,u,I,f,_,E,Dv),n.context=Sv(null),a=n.current,r=yi(),r=Rt(r),u=Za(r),u.callback=null,Ka(a,u,r),a=r,n.current.lanes=a,R(n,a),oa(n),t[xe]=n.current,id(t),new rc(n)},Sl.version="19.3.1",Sl}var Gv;function DE(){if(Gv)return Dd.exports;Gv=1;function o(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(o)}catch(e){console.error(e)}}return o(),Dd.exports=wE(),Dd.exports}var UE=DE();/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const fm="170",_o={ROTATE:0,DOLLY:1,PAN:2},mo={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},NE=0,Vv=1,LE=2,iS=1,OE=2,Da=3,bs=0,ci=1,Ua=2,Ms=0,vo=1,Nl=2,Xv=3,kv=4,PE=5,er=100,zE=101,IE=102,BE=103,FE=104,HE=200,GE=201,VE=202,XE=203,gp=204,_p=205,kE=206,YE=207,qE=208,WE=209,jE=210,ZE=211,KE=212,QE=213,JE=214,vp=0,yp=1,Sp=2,xo=3,xp=4,Mp=5,Ep=6,Tp=7,aS=0,$E=1,tT=2,Es=0,eT=1,nT=2,iT=3,aT=4,sT=5,rT=6,oT=7,sS=300,Mo=301,Eo=302,bp=303,Ap=304,$c=306,Rp=1e3,ir=1001,Cp=1002,Zi=1003,lT=1004,lc=1005,ca=1006,Od=1007,ar=1008,za=1009,rS=1010,oS=1011,zl=1012,hm=1013,rr=1014,Na=1015,Il=1016,dm=1017,pm=1018,To=1020,lS=35902,uS=1021,cS=1022,ji=1023,fS=1024,hS=1025,yo=1026,bo=1027,dS=1028,mm=1029,pS=1030,gm=1031,_m=1033,Hc=33776,Gc=33777,Vc=33778,Xc=33779,wp=35840,Dp=35841,Up=35842,Np=35843,Lp=36196,Op=37492,Pp=37496,zp=37808,Ip=37809,Bp=37810,Fp=37811,Hp=37812,Gp=37813,Vp=37814,Xp=37815,kp=37816,Yp=37817,qp=37818,Wp=37819,jp=37820,Zp=37821,kc=36492,Kp=36494,Qp=36495,mS=36283,Jp=36284,$p=36285,tm=36286,uT=3200,cT=3201,fT=0,hT=1,xs="",zi="srgb",Co="srgb-linear",tf="linear",qe="srgb",Kr=7680,Yv=519,dT=512,pT=513,mT=514,gS=515,gT=516,_T=517,vT=518,yT=519,em=35044,qv="300 es",La=2e3,Wc=2001;class ur{addEventListener(e,i){this._listeners===void 0&&(this._listeners={});const s=this._listeners;s[e]===void 0&&(s[e]=[]),s[e].indexOf(i)===-1&&s[e].push(i)}hasEventListener(e,i){if(this._listeners===void 0)return!1;const s=this._listeners;return s[e]!==void 0&&s[e].indexOf(i)!==-1}removeEventListener(e,i){if(this._listeners===void 0)return;const l=this._listeners[e];if(l!==void 0){const c=l.indexOf(i);c!==-1&&l.splice(c,1)}}dispatchEvent(e){if(this._listeners===void 0)return;const s=this._listeners[e.type];if(s!==void 0){e.target=this;const l=s.slice(0);for(let c=0,h=l.length;c<h;c++)l[c].call(this,e);e.target=null}}}const Hn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Yc=Math.PI/180,nm=180/Math.PI;function Ts(){const o=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0,s=Math.random()*4294967295|0;return(Hn[o&255]+Hn[o>>8&255]+Hn[o>>16&255]+Hn[o>>24&255]+"-"+Hn[e&255]+Hn[e>>8&255]+"-"+Hn[e>>16&15|64]+Hn[e>>24&255]+"-"+Hn[i&63|128]+Hn[i>>8&255]+"-"+Hn[i>>16&255]+Hn[i>>24&255]+Hn[s&255]+Hn[s>>8&255]+Hn[s>>16&255]+Hn[s>>24&255]).toLowerCase()}function Pn(o,e,i){return Math.max(e,Math.min(i,o))}function ST(o,e){return(o%e+e)%e}function Pd(o,e,i){return(1-i)*o+i*e}function ua(o,e){switch(e.constructor){case Float32Array:return o;case Uint32Array:return o/4294967295;case Uint16Array:return o/65535;case Uint8Array:return o/255;case Int32Array:return Math.max(o/2147483647,-1);case Int16Array:return Math.max(o/32767,-1);case Int8Array:return Math.max(o/127,-1);default:throw new Error("Invalid component type.")}}function We(o,e){switch(e.constructor){case Float32Array:return o;case Uint32Array:return Math.round(o*4294967295);case Uint16Array:return Math.round(o*65535);case Uint8Array:return Math.round(o*255);case Int32Array:return Math.round(o*2147483647);case Int16Array:return Math.round(o*32767);case Int8Array:return Math.round(o*127);default:throw new Error("Invalid component type.")}}const xT={DEG2RAD:Yc};class Kt{constructor(e=0,i=0){Kt.prototype.isVector2=!0,this.x=e,this.y=i}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,i){return this.x=e,this.y=i,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,i){switch(e){case 0:this.x=i;break;case 1:this.y=i;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,i){return this.x=e.x+i.x,this.y=e.y+i.y,this}addScaledVector(e,i){return this.x+=e.x*i,this.y+=e.y*i,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,i){return this.x=e.x-i.x,this.y=e.y-i.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const i=this.x,s=this.y,l=e.elements;return this.x=l[0]*i+l[3]*s+l[6],this.y=l[1]*i+l[4]*s+l[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,i){return this.x=Math.max(e.x,Math.min(i.x,this.x)),this.y=Math.max(e.y,Math.min(i.y,this.y)),this}clampScalar(e,i){return this.x=Math.max(e,Math.min(i,this.x)),this.y=Math.max(e,Math.min(i,this.y)),this}clampLength(e,i){const s=this.length();return this.divideScalar(s||1).multiplyScalar(Math.max(e,Math.min(i,s)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const i=Math.sqrt(this.lengthSq()*e.lengthSq());if(i===0)return Math.PI/2;const s=this.dot(e)/i;return Math.acos(Pn(s,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const i=this.x-e.x,s=this.y-e.y;return i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,i){return this.x+=(e.x-this.x)*i,this.y+=(e.y-this.y)*i,this}lerpVectors(e,i,s){return this.x=e.x+(i.x-e.x)*s,this.y=e.y+(i.y-e.y)*s,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,i=0){return this.x=e[i],this.y=e[i+1],this}toArray(e=[],i=0){return e[i]=this.x,e[i+1]=this.y,e}fromBufferAttribute(e,i){return this.x=e.getX(i),this.y=e.getY(i),this}rotateAround(e,i){const s=Math.cos(i),l=Math.sin(i),c=this.x-e.x,h=this.y-e.y;return this.x=c*s-h*l+e.x,this.y=c*l+h*s+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class ve{constructor(e,i,s,l,c,h,d,p,g){ve.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,i,s,l,c,h,d,p,g)}set(e,i,s,l,c,h,d,p,g){const y=this.elements;return y[0]=e,y[1]=l,y[2]=d,y[3]=i,y[4]=c,y[5]=p,y[6]=s,y[7]=h,y[8]=g,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const i=this.elements,s=e.elements;return i[0]=s[0],i[1]=s[1],i[2]=s[2],i[3]=s[3],i[4]=s[4],i[5]=s[5],i[6]=s[6],i[7]=s[7],i[8]=s[8],this}extractBasis(e,i,s){return e.setFromMatrix3Column(this,0),i.setFromMatrix3Column(this,1),s.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const i=e.elements;return this.set(i[0],i[4],i[8],i[1],i[5],i[9],i[2],i[6],i[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,i){const s=e.elements,l=i.elements,c=this.elements,h=s[0],d=s[3],p=s[6],g=s[1],y=s[4],m=s[7],S=s[2],M=s[5],T=s[8],A=l[0],x=l[3],v=l[6],L=l[1],U=l[4],D=l[7],J=l[2],B=l[5],z=l[8];return c[0]=h*A+d*L+p*J,c[3]=h*x+d*U+p*B,c[6]=h*v+d*D+p*z,c[1]=g*A+y*L+m*J,c[4]=g*x+y*U+m*B,c[7]=g*v+y*D+m*z,c[2]=S*A+M*L+T*J,c[5]=S*x+M*U+T*B,c[8]=S*v+M*D+T*z,this}multiplyScalar(e){const i=this.elements;return i[0]*=e,i[3]*=e,i[6]*=e,i[1]*=e,i[4]*=e,i[7]*=e,i[2]*=e,i[5]*=e,i[8]*=e,this}determinant(){const e=this.elements,i=e[0],s=e[1],l=e[2],c=e[3],h=e[4],d=e[5],p=e[6],g=e[7],y=e[8];return i*h*y-i*d*g-s*c*y+s*d*p+l*c*g-l*h*p}invert(){const e=this.elements,i=e[0],s=e[1],l=e[2],c=e[3],h=e[4],d=e[5],p=e[6],g=e[7],y=e[8],m=y*h-d*g,S=d*p-y*c,M=g*c-h*p,T=i*m+s*S+l*M;if(T===0)return this.set(0,0,0,0,0,0,0,0,0);const A=1/T;return e[0]=m*A,e[1]=(l*g-y*s)*A,e[2]=(d*s-l*h)*A,e[3]=S*A,e[4]=(y*i-l*p)*A,e[5]=(l*c-d*i)*A,e[6]=M*A,e[7]=(s*p-g*i)*A,e[8]=(h*i-s*c)*A,this}transpose(){let e;const i=this.elements;return e=i[1],i[1]=i[3],i[3]=e,e=i[2],i[2]=i[6],i[6]=e,e=i[5],i[5]=i[7],i[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const i=this.elements;return e[0]=i[0],e[1]=i[3],e[2]=i[6],e[3]=i[1],e[4]=i[4],e[5]=i[7],e[6]=i[2],e[7]=i[5],e[8]=i[8],this}setUvTransform(e,i,s,l,c,h,d){const p=Math.cos(c),g=Math.sin(c);return this.set(s*p,s*g,-s*(p*h+g*d)+h+e,-l*g,l*p,-l*(-g*h+p*d)+d+i,0,0,1),this}scale(e,i){return this.premultiply(zd.makeScale(e,i)),this}rotate(e){return this.premultiply(zd.makeRotation(-e)),this}translate(e,i){return this.premultiply(zd.makeTranslation(e,i)),this}makeTranslation(e,i){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,i,0,0,1),this}makeRotation(e){const i=Math.cos(e),s=Math.sin(e);return this.set(i,-s,0,s,i,0,0,0,1),this}makeScale(e,i){return this.set(e,0,0,0,i,0,0,0,1),this}equals(e){const i=this.elements,s=e.elements;for(let l=0;l<9;l++)if(i[l]!==s[l])return!1;return!0}fromArray(e,i=0){for(let s=0;s<9;s++)this.elements[s]=e[s+i];return this}toArray(e=[],i=0){const s=this.elements;return e[i]=s[0],e[i+1]=s[1],e[i+2]=s[2],e[i+3]=s[3],e[i+4]=s[4],e[i+5]=s[5],e[i+6]=s[6],e[i+7]=s[7],e[i+8]=s[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const zd=new ve;function _S(o){for(let e=o.length-1;e>=0;--e)if(o[e]>=65535)return!0;return!1}function jc(o){return document.createElementNS("http://www.w3.org/1999/xhtml",o)}function MT(){const o=jc("canvas");return o.style.display="block",o}const Wv={};function Dl(o){o in Wv||(Wv[o]=!0,console.warn(o))}function ET(o,e,i){return new Promise(function(s,l){function c(){switch(o.clientWaitSync(e,o.SYNC_FLUSH_COMMANDS_BIT,0)){case o.WAIT_FAILED:l();break;case o.TIMEOUT_EXPIRED:setTimeout(c,i);break;default:s()}}setTimeout(c,i)})}function TT(o){const e=o.elements;e[2]=.5*e[2]+.5*e[3],e[6]=.5*e[6]+.5*e[7],e[10]=.5*e[10]+.5*e[11],e[14]=.5*e[14]+.5*e[15]}function bT(o){const e=o.elements;e[11]===-1?(e[10]=-e[10]-1,e[14]=-e[14]):(e[10]=-e[10],e[14]=-e[14]+1)}const Oe={enabled:!0,workingColorSpace:Co,spaces:{},convert:function(o,e,i){return this.enabled===!1||e===i||!e||!i||(this.spaces[e].transfer===qe&&(o.r=Oa(o.r),o.g=Oa(o.g),o.b=Oa(o.b)),this.spaces[e].primaries!==this.spaces[i].primaries&&(o.applyMatrix3(this.spaces[e].toXYZ),o.applyMatrix3(this.spaces[i].fromXYZ)),this.spaces[i].transfer===qe&&(o.r=So(o.r),o.g=So(o.g),o.b=So(o.b))),o},fromWorkingColorSpace:function(o,e){return this.convert(o,this.workingColorSpace,e)},toWorkingColorSpace:function(o,e){return this.convert(o,e,this.workingColorSpace)},getPrimaries:function(o){return this.spaces[o].primaries},getTransfer:function(o){return o===xs?tf:this.spaces[o].transfer},getLuminanceCoefficients:function(o,e=this.workingColorSpace){return o.fromArray(this.spaces[e].luminanceCoefficients)},define:function(o){Object.assign(this.spaces,o)},_getMatrix:function(o,e,i){return o.copy(this.spaces[e].toXYZ).multiply(this.spaces[i].fromXYZ)},_getDrawingBufferColorSpace:function(o){return this.spaces[o].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(o=this.workingColorSpace){return this.spaces[o].workingColorSpaceConfig.unpackColorSpace}};function Oa(o){return o<.04045?o*.0773993808:Math.pow(o*.9478672986+.0521327014,2.4)}function So(o){return o<.0031308?o*12.92:1.055*Math.pow(o,.41666)-.055}const jv=[.64,.33,.3,.6,.15,.06],Zv=[.2126,.7152,.0722],Kv=[.3127,.329],Qv=new ve().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Jv=new ve().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);Oe.define({[Co]:{primaries:jv,whitePoint:Kv,transfer:tf,toXYZ:Qv,fromXYZ:Jv,luminanceCoefficients:Zv,workingColorSpaceConfig:{unpackColorSpace:zi},outputColorSpaceConfig:{drawingBufferColorSpace:zi}},[zi]:{primaries:jv,whitePoint:Kv,transfer:qe,toXYZ:Qv,fromXYZ:Jv,luminanceCoefficients:Zv,outputColorSpaceConfig:{drawingBufferColorSpace:zi}}});let Qr;class AT{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{Qr===void 0&&(Qr=jc("canvas")),Qr.width=e.width,Qr.height=e.height;const s=Qr.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=Qr}return i.width>2048||i.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),i.toDataURL("image/jpeg",.6)):i.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const i=jc("canvas");i.width=e.width,i.height=e.height;const s=i.getContext("2d");s.drawImage(e,0,0,e.width,e.height);const l=s.getImageData(0,0,e.width,e.height),c=l.data;for(let h=0;h<c.length;h++)c[h]=Oa(c[h]/255)*255;return s.putImageData(l,0,0),i}else if(e.data){const i=e.data.slice(0);for(let s=0;s<i.length;s++)i instanceof Uint8Array||i instanceof Uint8ClampedArray?i[s]=Math.floor(Oa(i[s]/255)*255):i[s]=Oa(i[s]);return{data:i,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let RT=0;class vS{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:RT++}),this.uuid=Ts(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const i=e===void 0||typeof e=="string";if(!i&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const s={uuid:this.uuid,url:""},l=this.data;if(l!==null){let c;if(Array.isArray(l)){c=[];for(let h=0,d=l.length;h<d;h++)l[h].isDataTexture?c.push(Id(l[h].image)):c.push(Id(l[h]))}else c=Id(l);s.url=c}return i||(e.images[this.uuid]=s),s}}function Id(o){return typeof HTMLImageElement<"u"&&o instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&o instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&o instanceof ImageBitmap?AT.getDataURL(o):o.data?{data:Array.from(o.data),width:o.width,height:o.height,type:o.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let CT=0;class $n extends ur{constructor(e=$n.DEFAULT_IMAGE,i=$n.DEFAULT_MAPPING,s=ir,l=ir,c=ca,h=ar,d=ji,p=za,g=$n.DEFAULT_ANISOTROPY,y=xs){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:CT++}),this.uuid=Ts(),this.name="",this.source=new vS(e),this.mipmaps=[],this.mapping=i,this.channel=0,this.wrapS=s,this.wrapT=l,this.magFilter=c,this.minFilter=h,this.anisotropy=g,this.format=d,this.internalFormat=null,this.type=p,this.offset=new Kt(0,0),this.repeat=new Kt(1,1),this.center=new Kt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ve,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=y,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){const i=e===void 0||typeof e=="string";if(!i&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const s={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(s.userData=this.userData),i||(e.textures[this.uuid]=s),s}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==sS)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Rp:e.x=e.x-Math.floor(e.x);break;case ir:e.x=e.x<0?0:1;break;case Cp:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Rp:e.y=e.y-Math.floor(e.y);break;case ir:e.y=e.y<0?0:1;break;case Cp:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}$n.DEFAULT_IMAGE=null;$n.DEFAULT_MAPPING=sS;$n.DEFAULT_ANISOTROPY=1;class fn{constructor(e=0,i=0,s=0,l=1){fn.prototype.isVector4=!0,this.x=e,this.y=i,this.z=s,this.w=l}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,i,s,l){return this.x=e,this.y=i,this.z=s,this.w=l,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,i){switch(e){case 0:this.x=i;break;case 1:this.y=i;break;case 2:this.z=i;break;case 3:this.w=i;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,i){return this.x=e.x+i.x,this.y=e.y+i.y,this.z=e.z+i.z,this.w=e.w+i.w,this}addScaledVector(e,i){return this.x+=e.x*i,this.y+=e.y*i,this.z+=e.z*i,this.w+=e.w*i,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,i){return this.x=e.x-i.x,this.y=e.y-i.y,this.z=e.z-i.z,this.w=e.w-i.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const i=this.x,s=this.y,l=this.z,c=this.w,h=e.elements;return this.x=h[0]*i+h[4]*s+h[8]*l+h[12]*c,this.y=h[1]*i+h[5]*s+h[9]*l+h[13]*c,this.z=h[2]*i+h[6]*s+h[10]*l+h[14]*c,this.w=h[3]*i+h[7]*s+h[11]*l+h[15]*c,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const i=Math.sqrt(1-e.w*e.w);return i<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/i,this.y=e.y/i,this.z=e.z/i),this}setAxisAngleFromRotationMatrix(e){let i,s,l,c;const p=e.elements,g=p[0],y=p[4],m=p[8],S=p[1],M=p[5],T=p[9],A=p[2],x=p[6],v=p[10];if(Math.abs(y-S)<.01&&Math.abs(m-A)<.01&&Math.abs(T-x)<.01){if(Math.abs(y+S)<.1&&Math.abs(m+A)<.1&&Math.abs(T+x)<.1&&Math.abs(g+M+v-3)<.1)return this.set(1,0,0,0),this;i=Math.PI;const U=(g+1)/2,D=(M+1)/2,J=(v+1)/2,B=(y+S)/4,z=(m+A)/4,F=(T+x)/4;return U>D&&U>J?U<.01?(s=0,l=.707106781,c=.707106781):(s=Math.sqrt(U),l=B/s,c=z/s):D>J?D<.01?(s=.707106781,l=0,c=.707106781):(l=Math.sqrt(D),s=B/l,c=F/l):J<.01?(s=.707106781,l=.707106781,c=0):(c=Math.sqrt(J),s=z/c,l=F/c),this.set(s,l,c,i),this}let L=Math.sqrt((x-T)*(x-T)+(m-A)*(m-A)+(S-y)*(S-y));return Math.abs(L)<.001&&(L=1),this.x=(x-T)/L,this.y=(m-A)/L,this.z=(S-y)/L,this.w=Math.acos((g+M+v-1)/2),this}setFromMatrixPosition(e){const i=e.elements;return this.x=i[12],this.y=i[13],this.z=i[14],this.w=i[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,i){return this.x=Math.max(e.x,Math.min(i.x,this.x)),this.y=Math.max(e.y,Math.min(i.y,this.y)),this.z=Math.max(e.z,Math.min(i.z,this.z)),this.w=Math.max(e.w,Math.min(i.w,this.w)),this}clampScalar(e,i){return this.x=Math.max(e,Math.min(i,this.x)),this.y=Math.max(e,Math.min(i,this.y)),this.z=Math.max(e,Math.min(i,this.z)),this.w=Math.max(e,Math.min(i,this.w)),this}clampLength(e,i){const s=this.length();return this.divideScalar(s||1).multiplyScalar(Math.max(e,Math.min(i,s)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,i){return this.x+=(e.x-this.x)*i,this.y+=(e.y-this.y)*i,this.z+=(e.z-this.z)*i,this.w+=(e.w-this.w)*i,this}lerpVectors(e,i,s){return this.x=e.x+(i.x-e.x)*s,this.y=e.y+(i.y-e.y)*s,this.z=e.z+(i.z-e.z)*s,this.w=e.w+(i.w-e.w)*s,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,i=0){return this.x=e[i],this.y=e[i+1],this.z=e[i+2],this.w=e[i+3],this}toArray(e=[],i=0){return e[i]=this.x,e[i+1]=this.y,e[i+2]=this.z,e[i+3]=this.w,e}fromBufferAttribute(e,i){return this.x=e.getX(i),this.y=e.getY(i),this.z=e.getZ(i),this.w=e.getW(i),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class wT extends ur{constructor(e=1,i=1,s={}){super(),this.isRenderTarget=!0,this.width=e,this.height=i,this.depth=1,this.scissor=new fn(0,0,e,i),this.scissorTest=!1,this.viewport=new fn(0,0,e,i);const l={width:e,height:i,depth:1};s=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:ca,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},s);const c=new $n(l,s.mapping,s.wrapS,s.wrapT,s.magFilter,s.minFilter,s.format,s.type,s.anisotropy,s.colorSpace);c.flipY=!1,c.generateMipmaps=s.generateMipmaps,c.internalFormat=s.internalFormat,this.textures=[];const h=s.count;for(let d=0;d<h;d++)this.textures[d]=c.clone(),this.textures[d].isRenderTargetTexture=!0;this.depthBuffer=s.depthBuffer,this.stencilBuffer=s.stencilBuffer,this.resolveDepthBuffer=s.resolveDepthBuffer,this.resolveStencilBuffer=s.resolveStencilBuffer,this.depthTexture=s.depthTexture,this.samples=s.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}setSize(e,i,s=1){if(this.width!==e||this.height!==i||this.depth!==s){this.width=e,this.height=i,this.depth=s;for(let l=0,c=this.textures.length;l<c;l++)this.textures[l].image.width=e,this.textures[l].image.height=i,this.textures[l].image.depth=s;this.dispose()}this.viewport.set(0,0,e,i),this.scissor.set(0,0,e,i)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let s=0,l=e.textures.length;s<l;s++)this.textures[s]=e.textures[s].clone(),this.textures[s].isRenderTargetTexture=!0;const i=Object.assign({},e.texture.image);return this.texture.source=new vS(i),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class or extends wT{constructor(e=1,i=1,s={}){super(e,i,s),this.isWebGLRenderTarget=!0}}class yS extends $n{constructor(e=null,i=1,s=1,l=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:i,height:s,depth:l},this.magFilter=Zi,this.minFilter=Zi,this.wrapR=ir,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class DT extends $n{constructor(e=null,i=1,s=1,l=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:i,height:s,depth:l},this.magFilter=Zi,this.minFilter=Zi,this.wrapR=ir,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class lr{constructor(e=0,i=0,s=0,l=1){this.isQuaternion=!0,this._x=e,this._y=i,this._z=s,this._w=l}static slerpFlat(e,i,s,l,c,h,d){let p=s[l+0],g=s[l+1],y=s[l+2],m=s[l+3];const S=c[h+0],M=c[h+1],T=c[h+2],A=c[h+3];if(d===0){e[i+0]=p,e[i+1]=g,e[i+2]=y,e[i+3]=m;return}if(d===1){e[i+0]=S,e[i+1]=M,e[i+2]=T,e[i+3]=A;return}if(m!==A||p!==S||g!==M||y!==T){let x=1-d;const v=p*S+g*M+y*T+m*A,L=v>=0?1:-1,U=1-v*v;if(U>Number.EPSILON){const J=Math.sqrt(U),B=Math.atan2(J,v*L);x=Math.sin(x*B)/J,d=Math.sin(d*B)/J}const D=d*L;if(p=p*x+S*D,g=g*x+M*D,y=y*x+T*D,m=m*x+A*D,x===1-d){const J=1/Math.sqrt(p*p+g*g+y*y+m*m);p*=J,g*=J,y*=J,m*=J}}e[i]=p,e[i+1]=g,e[i+2]=y,e[i+3]=m}static multiplyQuaternionsFlat(e,i,s,l,c,h){const d=s[l],p=s[l+1],g=s[l+2],y=s[l+3],m=c[h],S=c[h+1],M=c[h+2],T=c[h+3];return e[i]=d*T+y*m+p*M-g*S,e[i+1]=p*T+y*S+g*m-d*M,e[i+2]=g*T+y*M+d*S-p*m,e[i+3]=y*T-d*m-p*S-g*M,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,i,s,l){return this._x=e,this._y=i,this._z=s,this._w=l,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,i=!0){const s=e._x,l=e._y,c=e._z,h=e._order,d=Math.cos,p=Math.sin,g=d(s/2),y=d(l/2),m=d(c/2),S=p(s/2),M=p(l/2),T=p(c/2);switch(h){case"XYZ":this._x=S*y*m+g*M*T,this._y=g*M*m-S*y*T,this._z=g*y*T+S*M*m,this._w=g*y*m-S*M*T;break;case"YXZ":this._x=S*y*m+g*M*T,this._y=g*M*m-S*y*T,this._z=g*y*T-S*M*m,this._w=g*y*m+S*M*T;break;case"ZXY":this._x=S*y*m-g*M*T,this._y=g*M*m+S*y*T,this._z=g*y*T+S*M*m,this._w=g*y*m-S*M*T;break;case"ZYX":this._x=S*y*m-g*M*T,this._y=g*M*m+S*y*T,this._z=g*y*T-S*M*m,this._w=g*y*m+S*M*T;break;case"YZX":this._x=S*y*m+g*M*T,this._y=g*M*m+S*y*T,this._z=g*y*T-S*M*m,this._w=g*y*m-S*M*T;break;case"XZY":this._x=S*y*m-g*M*T,this._y=g*M*m-S*y*T,this._z=g*y*T+S*M*m,this._w=g*y*m+S*M*T;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+h)}return i===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,i){const s=i/2,l=Math.sin(s);return this._x=e.x*l,this._y=e.y*l,this._z=e.z*l,this._w=Math.cos(s),this._onChangeCallback(),this}setFromRotationMatrix(e){const i=e.elements,s=i[0],l=i[4],c=i[8],h=i[1],d=i[5],p=i[9],g=i[2],y=i[6],m=i[10],S=s+d+m;if(S>0){const M=.5/Math.sqrt(S+1);this._w=.25/M,this._x=(y-p)*M,this._y=(c-g)*M,this._z=(h-l)*M}else if(s>d&&s>m){const M=2*Math.sqrt(1+s-d-m);this._w=(y-p)/M,this._x=.25*M,this._y=(l+h)/M,this._z=(c+g)/M}else if(d>m){const M=2*Math.sqrt(1+d-s-m);this._w=(c-g)/M,this._x=(l+h)/M,this._y=.25*M,this._z=(p+y)/M}else{const M=2*Math.sqrt(1+m-s-d);this._w=(h-l)/M,this._x=(c+g)/M,this._y=(p+y)/M,this._z=.25*M}return this._onChangeCallback(),this}setFromUnitVectors(e,i){let s=e.dot(i)+1;return s<Number.EPSILON?(s=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=s):(this._x=0,this._y=-e.z,this._z=e.y,this._w=s)):(this._x=e.y*i.z-e.z*i.y,this._y=e.z*i.x-e.x*i.z,this._z=e.x*i.y-e.y*i.x,this._w=s),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Pn(this.dot(e),-1,1)))}rotateTowards(e,i){const s=this.angleTo(e);if(s===0)return this;const l=Math.min(1,i/s);return this.slerp(e,l),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,i){const s=e._x,l=e._y,c=e._z,h=e._w,d=i._x,p=i._y,g=i._z,y=i._w;return this._x=s*y+h*d+l*g-c*p,this._y=l*y+h*p+c*d-s*g,this._z=c*y+h*g+s*p-l*d,this._w=h*y-s*d-l*p-c*g,this._onChangeCallback(),this}slerp(e,i){if(i===0)return this;if(i===1)return this.copy(e);const s=this._x,l=this._y,c=this._z,h=this._w;let d=h*e._w+s*e._x+l*e._y+c*e._z;if(d<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,d=-d):this.copy(e),d>=1)return this._w=h,this._x=s,this._y=l,this._z=c,this;const p=1-d*d;if(p<=Number.EPSILON){const M=1-i;return this._w=M*h+i*this._w,this._x=M*s+i*this._x,this._y=M*l+i*this._y,this._z=M*c+i*this._z,this.normalize(),this}const g=Math.sqrt(p),y=Math.atan2(g,d),m=Math.sin((1-i)*y)/g,S=Math.sin(i*y)/g;return this._w=h*m+this._w*S,this._x=s*m+this._x*S,this._y=l*m+this._y*S,this._z=c*m+this._z*S,this._onChangeCallback(),this}slerpQuaternions(e,i,s){return this.copy(e).slerp(i,s)}random(){const e=2*Math.PI*Math.random(),i=2*Math.PI*Math.random(),s=Math.random(),l=Math.sqrt(1-s),c=Math.sqrt(s);return this.set(l*Math.sin(e),l*Math.cos(e),c*Math.sin(i),c*Math.cos(i))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,i=0){return this._x=e[i],this._y=e[i+1],this._z=e[i+2],this._w=e[i+3],this._onChangeCallback(),this}toArray(e=[],i=0){return e[i]=this._x,e[i+1]=this._y,e[i+2]=this._z,e[i+3]=this._w,e}fromBufferAttribute(e,i){return this._x=e.getX(i),this._y=e.getY(i),this._z=e.getZ(i),this._w=e.getW(i),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class X{constructor(e=0,i=0,s=0){X.prototype.isVector3=!0,this.x=e,this.y=i,this.z=s}set(e,i,s){return s===void 0&&(s=this.z),this.x=e,this.y=i,this.z=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,i){switch(e){case 0:this.x=i;break;case 1:this.y=i;break;case 2:this.z=i;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,i){return this.x=e.x+i.x,this.y=e.y+i.y,this.z=e.z+i.z,this}addScaledVector(e,i){return this.x+=e.x*i,this.y+=e.y*i,this.z+=e.z*i,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,i){return this.x=e.x-i.x,this.y=e.y-i.y,this.z=e.z-i.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,i){return this.x=e.x*i.x,this.y=e.y*i.y,this.z=e.z*i.z,this}applyEuler(e){return this.applyQuaternion($v.setFromEuler(e))}applyAxisAngle(e,i){return this.applyQuaternion($v.setFromAxisAngle(e,i))}applyMatrix3(e){const i=this.x,s=this.y,l=this.z,c=e.elements;return this.x=c[0]*i+c[3]*s+c[6]*l,this.y=c[1]*i+c[4]*s+c[7]*l,this.z=c[2]*i+c[5]*s+c[8]*l,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const i=this.x,s=this.y,l=this.z,c=e.elements,h=1/(c[3]*i+c[7]*s+c[11]*l+c[15]);return this.x=(c[0]*i+c[4]*s+c[8]*l+c[12])*h,this.y=(c[1]*i+c[5]*s+c[9]*l+c[13])*h,this.z=(c[2]*i+c[6]*s+c[10]*l+c[14])*h,this}applyQuaternion(e){const i=this.x,s=this.y,l=this.z,c=e.x,h=e.y,d=e.z,p=e.w,g=2*(h*l-d*s),y=2*(d*i-c*l),m=2*(c*s-h*i);return this.x=i+p*g+h*m-d*y,this.y=s+p*y+d*g-c*m,this.z=l+p*m+c*y-h*g,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const i=this.x,s=this.y,l=this.z,c=e.elements;return this.x=c[0]*i+c[4]*s+c[8]*l,this.y=c[1]*i+c[5]*s+c[9]*l,this.z=c[2]*i+c[6]*s+c[10]*l,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,i){return this.x=Math.max(e.x,Math.min(i.x,this.x)),this.y=Math.max(e.y,Math.min(i.y,this.y)),this.z=Math.max(e.z,Math.min(i.z,this.z)),this}clampScalar(e,i){return this.x=Math.max(e,Math.min(i,this.x)),this.y=Math.max(e,Math.min(i,this.y)),this.z=Math.max(e,Math.min(i,this.z)),this}clampLength(e,i){const s=this.length();return this.divideScalar(s||1).multiplyScalar(Math.max(e,Math.min(i,s)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,i){return this.x+=(e.x-this.x)*i,this.y+=(e.y-this.y)*i,this.z+=(e.z-this.z)*i,this}lerpVectors(e,i,s){return this.x=e.x+(i.x-e.x)*s,this.y=e.y+(i.y-e.y)*s,this.z=e.z+(i.z-e.z)*s,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,i){const s=e.x,l=e.y,c=e.z,h=i.x,d=i.y,p=i.z;return this.x=l*p-c*d,this.y=c*h-s*p,this.z=s*d-l*h,this}projectOnVector(e){const i=e.lengthSq();if(i===0)return this.set(0,0,0);const s=e.dot(this)/i;return this.copy(e).multiplyScalar(s)}projectOnPlane(e){return Bd.copy(this).projectOnVector(e),this.sub(Bd)}reflect(e){return this.sub(Bd.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const i=Math.sqrt(this.lengthSq()*e.lengthSq());if(i===0)return Math.PI/2;const s=this.dot(e)/i;return Math.acos(Pn(s,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const i=this.x-e.x,s=this.y-e.y,l=this.z-e.z;return i*i+s*s+l*l}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,i,s){const l=Math.sin(i)*e;return this.x=l*Math.sin(s),this.y=Math.cos(i)*e,this.z=l*Math.cos(s),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,i,s){return this.x=e*Math.sin(i),this.y=s,this.z=e*Math.cos(i),this}setFromMatrixPosition(e){const i=e.elements;return this.x=i[12],this.y=i[13],this.z=i[14],this}setFromMatrixScale(e){const i=this.setFromMatrixColumn(e,0).length(),s=this.setFromMatrixColumn(e,1).length(),l=this.setFromMatrixColumn(e,2).length();return this.x=i,this.y=s,this.z=l,this}setFromMatrixColumn(e,i){return this.fromArray(e.elements,i*4)}setFromMatrix3Column(e,i){return this.fromArray(e.elements,i*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,i=0){return this.x=e[i],this.y=e[i+1],this.z=e[i+2],this}toArray(e=[],i=0){return e[i]=this.x,e[i+1]=this.y,e[i+2]=this.z,e}fromBufferAttribute(e,i){return this.x=e.getX(i),this.y=e.getY(i),this.z=e.getZ(i),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,i=Math.random()*2-1,s=Math.sqrt(1-i*i);return this.x=s*Math.cos(e),this.y=i,this.z=s*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Bd=new X,$v=new lr;class wo{constructor(e=new X(1/0,1/0,1/0),i=new X(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=i}set(e,i){return this.min.copy(e),this.max.copy(i),this}setFromArray(e){this.makeEmpty();for(let i=0,s=e.length;i<s;i+=3)this.expandByPoint(Yi.fromArray(e,i));return this}setFromBufferAttribute(e){this.makeEmpty();for(let i=0,s=e.count;i<s;i++)this.expandByPoint(Yi.fromBufferAttribute(e,i));return this}setFromPoints(e){this.makeEmpty();for(let i=0,s=e.length;i<s;i++)this.expandByPoint(e[i]);return this}setFromCenterAndSize(e,i){const s=Yi.copy(i).multiplyScalar(.5);return this.min.copy(e).sub(s),this.max.copy(e).add(s),this}setFromObject(e,i=!1){return this.makeEmpty(),this.expandByObject(e,i)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,i=!1){e.updateWorldMatrix(!1,!1);const s=e.geometry;if(s!==void 0){const c=s.getAttribute("position");if(i===!0&&c!==void 0&&e.isInstancedMesh!==!0)for(let h=0,d=c.count;h<d;h++)e.isMesh===!0?e.getVertexPosition(h,Yi):Yi.fromBufferAttribute(c,h),Yi.applyMatrix4(e.matrixWorld),this.expandByPoint(Yi);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),uc.copy(e.boundingBox)):(s.boundingBox===null&&s.computeBoundingBox(),uc.copy(s.boundingBox)),uc.applyMatrix4(e.matrixWorld),this.union(uc)}const l=e.children;for(let c=0,h=l.length;c<h;c++)this.expandByObject(l[c],i);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,i){return i.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Yi),Yi.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let i,s;return e.normal.x>0?(i=e.normal.x*this.min.x,s=e.normal.x*this.max.x):(i=e.normal.x*this.max.x,s=e.normal.x*this.min.x),e.normal.y>0?(i+=e.normal.y*this.min.y,s+=e.normal.y*this.max.y):(i+=e.normal.y*this.max.y,s+=e.normal.y*this.min.y),e.normal.z>0?(i+=e.normal.z*this.min.z,s+=e.normal.z*this.max.z):(i+=e.normal.z*this.max.z,s+=e.normal.z*this.min.z),i<=-e.constant&&s>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(xl),cc.subVectors(this.max,xl),Jr.subVectors(e.a,xl),$r.subVectors(e.b,xl),to.subVectors(e.c,xl),ds.subVectors($r,Jr),ps.subVectors(to,$r),js.subVectors(Jr,to);let i=[0,-ds.z,ds.y,0,-ps.z,ps.y,0,-js.z,js.y,ds.z,0,-ds.x,ps.z,0,-ps.x,js.z,0,-js.x,-ds.y,ds.x,0,-ps.y,ps.x,0,-js.y,js.x,0];return!Fd(i,Jr,$r,to,cc)||(i=[1,0,0,0,1,0,0,0,1],!Fd(i,Jr,$r,to,cc))?!1:(fc.crossVectors(ds,ps),i=[fc.x,fc.y,fc.z],Fd(i,Jr,$r,to,cc))}clampPoint(e,i){return i.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Yi).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Yi).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(ba[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ba[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ba[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ba[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ba[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ba[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ba[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ba[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ba),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}}const ba=[new X,new X,new X,new X,new X,new X,new X,new X],Yi=new X,uc=new wo,Jr=new X,$r=new X,to=new X,ds=new X,ps=new X,js=new X,xl=new X,cc=new X,fc=new X,Zs=new X;function Fd(o,e,i,s,l){for(let c=0,h=o.length-3;c<=h;c+=3){Zs.fromArray(o,c);const d=l.x*Math.abs(Zs.x)+l.y*Math.abs(Zs.y)+l.z*Math.abs(Zs.z),p=e.dot(Zs),g=i.dot(Zs),y=s.dot(Zs);if(Math.max(-Math.max(p,g,y),Math.min(p,g,y))>d)return!1}return!0}const UT=new wo,Ml=new X,Hd=new X;class Bl{constructor(e=new X,i=-1){this.isSphere=!0,this.center=e,this.radius=i}set(e,i){return this.center.copy(e),this.radius=i,this}setFromPoints(e,i){const s=this.center;i!==void 0?s.copy(i):UT.setFromPoints(e).getCenter(s);let l=0;for(let c=0,h=e.length;c<h;c++)l=Math.max(l,s.distanceToSquared(e[c]));return this.radius=Math.sqrt(l),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const i=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=i*i}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,i){const s=this.center.distanceToSquared(e);return i.copy(e),s>this.radius*this.radius&&(i.sub(this.center).normalize(),i.multiplyScalar(this.radius).add(this.center)),i}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Ml.subVectors(e,this.center);const i=Ml.lengthSq();if(i>this.radius*this.radius){const s=Math.sqrt(i),l=(s-this.radius)*.5;this.center.addScaledVector(Ml,l/s),this.radius+=l}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Hd.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Ml.copy(e.center).add(Hd)),this.expandByPoint(Ml.copy(e.center).sub(Hd))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}}const Aa=new X,Gd=new X,hc=new X,ms=new X,Vd=new X,dc=new X,Xd=new X;class Fl{constructor(e=new X,i=new X(0,0,-1)){this.origin=e,this.direction=i}set(e,i){return this.origin.copy(e),this.direction.copy(i),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,i){return i.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Aa)),this}closestPointToPoint(e,i){i.subVectors(e,this.origin);const s=i.dot(this.direction);return s<0?i.copy(this.origin):i.copy(this.origin).addScaledVector(this.direction,s)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const i=Aa.subVectors(e,this.origin).dot(this.direction);return i<0?this.origin.distanceToSquared(e):(Aa.copy(this.origin).addScaledVector(this.direction,i),Aa.distanceToSquared(e))}distanceSqToSegment(e,i,s,l){Gd.copy(e).add(i).multiplyScalar(.5),hc.copy(i).sub(e).normalize(),ms.copy(this.origin).sub(Gd);const c=e.distanceTo(i)*.5,h=-this.direction.dot(hc),d=ms.dot(this.direction),p=-ms.dot(hc),g=ms.lengthSq(),y=Math.abs(1-h*h);let m,S,M,T;if(y>0)if(m=h*p-d,S=h*d-p,T=c*y,m>=0)if(S>=-T)if(S<=T){const A=1/y;m*=A,S*=A,M=m*(m+h*S+2*d)+S*(h*m+S+2*p)+g}else S=c,m=Math.max(0,-(h*S+d)),M=-m*m+S*(S+2*p)+g;else S=-c,m=Math.max(0,-(h*S+d)),M=-m*m+S*(S+2*p)+g;else S<=-T?(m=Math.max(0,-(-h*c+d)),S=m>0?-c:Math.min(Math.max(-c,-p),c),M=-m*m+S*(S+2*p)+g):S<=T?(m=0,S=Math.min(Math.max(-c,-p),c),M=S*(S+2*p)+g):(m=Math.max(0,-(h*c+d)),S=m>0?c:Math.min(Math.max(-c,-p),c),M=-m*m+S*(S+2*p)+g);else S=h>0?-c:c,m=Math.max(0,-(h*S+d)),M=-m*m+S*(S+2*p)+g;return s&&s.copy(this.origin).addScaledVector(this.direction,m),l&&l.copy(Gd).addScaledVector(hc,S),M}intersectSphere(e,i){Aa.subVectors(e.center,this.origin);const s=Aa.dot(this.direction),l=Aa.dot(Aa)-s*s,c=e.radius*e.radius;if(l>c)return null;const h=Math.sqrt(c-l),d=s-h,p=s+h;return p<0?null:d<0?this.at(p,i):this.at(d,i)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const i=e.normal.dot(this.direction);if(i===0)return e.distanceToPoint(this.origin)===0?0:null;const s=-(this.origin.dot(e.normal)+e.constant)/i;return s>=0?s:null}intersectPlane(e,i){const s=this.distanceToPlane(e);return s===null?null:this.at(s,i)}intersectsPlane(e){const i=e.distanceToPoint(this.origin);return i===0||e.normal.dot(this.direction)*i<0}intersectBox(e,i){let s,l,c,h,d,p;const g=1/this.direction.x,y=1/this.direction.y,m=1/this.direction.z,S=this.origin;return g>=0?(s=(e.min.x-S.x)*g,l=(e.max.x-S.x)*g):(s=(e.max.x-S.x)*g,l=(e.min.x-S.x)*g),y>=0?(c=(e.min.y-S.y)*y,h=(e.max.y-S.y)*y):(c=(e.max.y-S.y)*y,h=(e.min.y-S.y)*y),s>h||c>l||((c>s||isNaN(s))&&(s=c),(h<l||isNaN(l))&&(l=h),m>=0?(d=(e.min.z-S.z)*m,p=(e.max.z-S.z)*m):(d=(e.max.z-S.z)*m,p=(e.min.z-S.z)*m),s>p||d>l)||((d>s||s!==s)&&(s=d),(p<l||l!==l)&&(l=p),l<0)?null:this.at(s>=0?s:l,i)}intersectsBox(e){return this.intersectBox(e,Aa)!==null}intersectTriangle(e,i,s,l,c){Vd.subVectors(i,e),dc.subVectors(s,e),Xd.crossVectors(Vd,dc);let h=this.direction.dot(Xd),d;if(h>0){if(l)return null;d=1}else if(h<0)d=-1,h=-h;else return null;ms.subVectors(this.origin,e);const p=d*this.direction.dot(dc.crossVectors(ms,dc));if(p<0)return null;const g=d*this.direction.dot(Vd.cross(ms));if(g<0||p+g>h)return null;const y=-d*ms.dot(Xd);return y<0?null:this.at(y/h,c)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class tn{constructor(e,i,s,l,c,h,d,p,g,y,m,S,M,T,A,x){tn.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,i,s,l,c,h,d,p,g,y,m,S,M,T,A,x)}set(e,i,s,l,c,h,d,p,g,y,m,S,M,T,A,x){const v=this.elements;return v[0]=e,v[4]=i,v[8]=s,v[12]=l,v[1]=c,v[5]=h,v[9]=d,v[13]=p,v[2]=g,v[6]=y,v[10]=m,v[14]=S,v[3]=M,v[7]=T,v[11]=A,v[15]=x,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new tn().fromArray(this.elements)}copy(e){const i=this.elements,s=e.elements;return i[0]=s[0],i[1]=s[1],i[2]=s[2],i[3]=s[3],i[4]=s[4],i[5]=s[5],i[6]=s[6],i[7]=s[7],i[8]=s[8],i[9]=s[9],i[10]=s[10],i[11]=s[11],i[12]=s[12],i[13]=s[13],i[14]=s[14],i[15]=s[15],this}copyPosition(e){const i=this.elements,s=e.elements;return i[12]=s[12],i[13]=s[13],i[14]=s[14],this}setFromMatrix3(e){const i=e.elements;return this.set(i[0],i[3],i[6],0,i[1],i[4],i[7],0,i[2],i[5],i[8],0,0,0,0,1),this}extractBasis(e,i,s){return e.setFromMatrixColumn(this,0),i.setFromMatrixColumn(this,1),s.setFromMatrixColumn(this,2),this}makeBasis(e,i,s){return this.set(e.x,i.x,s.x,0,e.y,i.y,s.y,0,e.z,i.z,s.z,0,0,0,0,1),this}extractRotation(e){const i=this.elements,s=e.elements,l=1/eo.setFromMatrixColumn(e,0).length(),c=1/eo.setFromMatrixColumn(e,1).length(),h=1/eo.setFromMatrixColumn(e,2).length();return i[0]=s[0]*l,i[1]=s[1]*l,i[2]=s[2]*l,i[3]=0,i[4]=s[4]*c,i[5]=s[5]*c,i[6]=s[6]*c,i[7]=0,i[8]=s[8]*h,i[9]=s[9]*h,i[10]=s[10]*h,i[11]=0,i[12]=0,i[13]=0,i[14]=0,i[15]=1,this}makeRotationFromEuler(e){const i=this.elements,s=e.x,l=e.y,c=e.z,h=Math.cos(s),d=Math.sin(s),p=Math.cos(l),g=Math.sin(l),y=Math.cos(c),m=Math.sin(c);if(e.order==="XYZ"){const S=h*y,M=h*m,T=d*y,A=d*m;i[0]=p*y,i[4]=-p*m,i[8]=g,i[1]=M+T*g,i[5]=S-A*g,i[9]=-d*p,i[2]=A-S*g,i[6]=T+M*g,i[10]=h*p}else if(e.order==="YXZ"){const S=p*y,M=p*m,T=g*y,A=g*m;i[0]=S+A*d,i[4]=T*d-M,i[8]=h*g,i[1]=h*m,i[5]=h*y,i[9]=-d,i[2]=M*d-T,i[6]=A+S*d,i[10]=h*p}else if(e.order==="ZXY"){const S=p*y,M=p*m,T=g*y,A=g*m;i[0]=S-A*d,i[4]=-h*m,i[8]=T+M*d,i[1]=M+T*d,i[5]=h*y,i[9]=A-S*d,i[2]=-h*g,i[6]=d,i[10]=h*p}else if(e.order==="ZYX"){const S=h*y,M=h*m,T=d*y,A=d*m;i[0]=p*y,i[4]=T*g-M,i[8]=S*g+A,i[1]=p*m,i[5]=A*g+S,i[9]=M*g-T,i[2]=-g,i[6]=d*p,i[10]=h*p}else if(e.order==="YZX"){const S=h*p,M=h*g,T=d*p,A=d*g;i[0]=p*y,i[4]=A-S*m,i[8]=T*m+M,i[1]=m,i[5]=h*y,i[9]=-d*y,i[2]=-g*y,i[6]=M*m+T,i[10]=S-A*m}else if(e.order==="XZY"){const S=h*p,M=h*g,T=d*p,A=d*g;i[0]=p*y,i[4]=-m,i[8]=g*y,i[1]=S*m+A,i[5]=h*y,i[9]=M*m-T,i[2]=T*m-M,i[6]=d*y,i[10]=A*m+S}return i[3]=0,i[7]=0,i[11]=0,i[12]=0,i[13]=0,i[14]=0,i[15]=1,this}makeRotationFromQuaternion(e){return this.compose(NT,e,LT)}lookAt(e,i,s){const l=this.elements;return xi.subVectors(e,i),xi.lengthSq()===0&&(xi.z=1),xi.normalize(),gs.crossVectors(s,xi),gs.lengthSq()===0&&(Math.abs(s.z)===1?xi.x+=1e-4:xi.z+=1e-4,xi.normalize(),gs.crossVectors(s,xi)),gs.normalize(),pc.crossVectors(xi,gs),l[0]=gs.x,l[4]=pc.x,l[8]=xi.x,l[1]=gs.y,l[5]=pc.y,l[9]=xi.y,l[2]=gs.z,l[6]=pc.z,l[10]=xi.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,i){const s=e.elements,l=i.elements,c=this.elements,h=s[0],d=s[4],p=s[8],g=s[12],y=s[1],m=s[5],S=s[9],M=s[13],T=s[2],A=s[6],x=s[10],v=s[14],L=s[3],U=s[7],D=s[11],J=s[15],B=l[0],z=l[4],F=l[8],N=l[12],w=l[1],H=l[5],it=l[9],$=l[13],_t=l[2],ft=l[6],k=l[10],st=l[14],Y=l[3],ht=l[7],dt=l[11],Pt=l[15];return c[0]=h*B+d*w+p*_t+g*Y,c[4]=h*z+d*H+p*ft+g*ht,c[8]=h*F+d*it+p*k+g*dt,c[12]=h*N+d*$+p*st+g*Pt,c[1]=y*B+m*w+S*_t+M*Y,c[5]=y*z+m*H+S*ft+M*ht,c[9]=y*F+m*it+S*k+M*dt,c[13]=y*N+m*$+S*st+M*Pt,c[2]=T*B+A*w+x*_t+v*Y,c[6]=T*z+A*H+x*ft+v*ht,c[10]=T*F+A*it+x*k+v*dt,c[14]=T*N+A*$+x*st+v*Pt,c[3]=L*B+U*w+D*_t+J*Y,c[7]=L*z+U*H+D*ft+J*ht,c[11]=L*F+U*it+D*k+J*dt,c[15]=L*N+U*$+D*st+J*Pt,this}multiplyScalar(e){const i=this.elements;return i[0]*=e,i[4]*=e,i[8]*=e,i[12]*=e,i[1]*=e,i[5]*=e,i[9]*=e,i[13]*=e,i[2]*=e,i[6]*=e,i[10]*=e,i[14]*=e,i[3]*=e,i[7]*=e,i[11]*=e,i[15]*=e,this}determinant(){const e=this.elements,i=e[0],s=e[4],l=e[8],c=e[12],h=e[1],d=e[5],p=e[9],g=e[13],y=e[2],m=e[6],S=e[10],M=e[14],T=e[3],A=e[7],x=e[11],v=e[15];return T*(+c*p*m-l*g*m-c*d*S+s*g*S+l*d*M-s*p*M)+A*(+i*p*M-i*g*S+c*h*S-l*h*M+l*g*y-c*p*y)+x*(+i*g*m-i*d*M-c*h*m+s*h*M+c*d*y-s*g*y)+v*(-l*d*y-i*p*m+i*d*S+l*h*m-s*h*S+s*p*y)}transpose(){const e=this.elements;let i;return i=e[1],e[1]=e[4],e[4]=i,i=e[2],e[2]=e[8],e[8]=i,i=e[6],e[6]=e[9],e[9]=i,i=e[3],e[3]=e[12],e[12]=i,i=e[7],e[7]=e[13],e[13]=i,i=e[11],e[11]=e[14],e[14]=i,this}setPosition(e,i,s){const l=this.elements;return e.isVector3?(l[12]=e.x,l[13]=e.y,l[14]=e.z):(l[12]=e,l[13]=i,l[14]=s),this}invert(){const e=this.elements,i=e[0],s=e[1],l=e[2],c=e[3],h=e[4],d=e[5],p=e[6],g=e[7],y=e[8],m=e[9],S=e[10],M=e[11],T=e[12],A=e[13],x=e[14],v=e[15],L=m*x*g-A*S*g+A*p*M-d*x*M-m*p*v+d*S*v,U=T*S*g-y*x*g-T*p*M+h*x*M+y*p*v-h*S*v,D=y*A*g-T*m*g+T*d*M-h*A*M-y*d*v+h*m*v,J=T*m*p-y*A*p-T*d*S+h*A*S+y*d*x-h*m*x,B=i*L+s*U+l*D+c*J;if(B===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const z=1/B;return e[0]=L*z,e[1]=(A*S*c-m*x*c-A*l*M+s*x*M+m*l*v-s*S*v)*z,e[2]=(d*x*c-A*p*c+A*l*g-s*x*g-d*l*v+s*p*v)*z,e[3]=(m*p*c-d*S*c-m*l*g+s*S*g+d*l*M-s*p*M)*z,e[4]=U*z,e[5]=(y*x*c-T*S*c+T*l*M-i*x*M-y*l*v+i*S*v)*z,e[6]=(T*p*c-h*x*c-T*l*g+i*x*g+h*l*v-i*p*v)*z,e[7]=(h*S*c-y*p*c+y*l*g-i*S*g-h*l*M+i*p*M)*z,e[8]=D*z,e[9]=(T*m*c-y*A*c-T*s*M+i*A*M+y*s*v-i*m*v)*z,e[10]=(h*A*c-T*d*c+T*s*g-i*A*g-h*s*v+i*d*v)*z,e[11]=(y*d*c-h*m*c-y*s*g+i*m*g+h*s*M-i*d*M)*z,e[12]=J*z,e[13]=(y*A*l-T*m*l+T*s*S-i*A*S-y*s*x+i*m*x)*z,e[14]=(T*d*l-h*A*l-T*s*p+i*A*p+h*s*x-i*d*x)*z,e[15]=(h*m*l-y*d*l+y*s*p-i*m*p-h*s*S+i*d*S)*z,this}scale(e){const i=this.elements,s=e.x,l=e.y,c=e.z;return i[0]*=s,i[4]*=l,i[8]*=c,i[1]*=s,i[5]*=l,i[9]*=c,i[2]*=s,i[6]*=l,i[10]*=c,i[3]*=s,i[7]*=l,i[11]*=c,this}getMaxScaleOnAxis(){const e=this.elements,i=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],s=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],l=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(i,s,l))}makeTranslation(e,i,s){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,i,0,0,1,s,0,0,0,1),this}makeRotationX(e){const i=Math.cos(e),s=Math.sin(e);return this.set(1,0,0,0,0,i,-s,0,0,s,i,0,0,0,0,1),this}makeRotationY(e){const i=Math.cos(e),s=Math.sin(e);return this.set(i,0,s,0,0,1,0,0,-s,0,i,0,0,0,0,1),this}makeRotationZ(e){const i=Math.cos(e),s=Math.sin(e);return this.set(i,-s,0,0,s,i,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,i){const s=Math.cos(i),l=Math.sin(i),c=1-s,h=e.x,d=e.y,p=e.z,g=c*h,y=c*d;return this.set(g*h+s,g*d-l*p,g*p+l*d,0,g*d+l*p,y*d+s,y*p-l*h,0,g*p-l*d,y*p+l*h,c*p*p+s,0,0,0,0,1),this}makeScale(e,i,s){return this.set(e,0,0,0,0,i,0,0,0,0,s,0,0,0,0,1),this}makeShear(e,i,s,l,c,h){return this.set(1,s,c,0,e,1,h,0,i,l,1,0,0,0,0,1),this}compose(e,i,s){const l=this.elements,c=i._x,h=i._y,d=i._z,p=i._w,g=c+c,y=h+h,m=d+d,S=c*g,M=c*y,T=c*m,A=h*y,x=h*m,v=d*m,L=p*g,U=p*y,D=p*m,J=s.x,B=s.y,z=s.z;return l[0]=(1-(A+v))*J,l[1]=(M+D)*J,l[2]=(T-U)*J,l[3]=0,l[4]=(M-D)*B,l[5]=(1-(S+v))*B,l[6]=(x+L)*B,l[7]=0,l[8]=(T+U)*z,l[9]=(x-L)*z,l[10]=(1-(S+A))*z,l[11]=0,l[12]=e.x,l[13]=e.y,l[14]=e.z,l[15]=1,this}decompose(e,i,s){const l=this.elements;let c=eo.set(l[0],l[1],l[2]).length();const h=eo.set(l[4],l[5],l[6]).length(),d=eo.set(l[8],l[9],l[10]).length();this.determinant()<0&&(c=-c),e.x=l[12],e.y=l[13],e.z=l[14],qi.copy(this);const g=1/c,y=1/h,m=1/d;return qi.elements[0]*=g,qi.elements[1]*=g,qi.elements[2]*=g,qi.elements[4]*=y,qi.elements[5]*=y,qi.elements[6]*=y,qi.elements[8]*=m,qi.elements[9]*=m,qi.elements[10]*=m,i.setFromRotationMatrix(qi),s.x=c,s.y=h,s.z=d,this}makePerspective(e,i,s,l,c,h,d=La){const p=this.elements,g=2*c/(i-e),y=2*c/(s-l),m=(i+e)/(i-e),S=(s+l)/(s-l);let M,T;if(d===La)M=-(h+c)/(h-c),T=-2*h*c/(h-c);else if(d===Wc)M=-h/(h-c),T=-h*c/(h-c);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+d);return p[0]=g,p[4]=0,p[8]=m,p[12]=0,p[1]=0,p[5]=y,p[9]=S,p[13]=0,p[2]=0,p[6]=0,p[10]=M,p[14]=T,p[3]=0,p[7]=0,p[11]=-1,p[15]=0,this}makeOrthographic(e,i,s,l,c,h,d=La){const p=this.elements,g=1/(i-e),y=1/(s-l),m=1/(h-c),S=(i+e)*g,M=(s+l)*y;let T,A;if(d===La)T=(h+c)*m,A=-2*m;else if(d===Wc)T=c*m,A=-1*m;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+d);return p[0]=2*g,p[4]=0,p[8]=0,p[12]=-S,p[1]=0,p[5]=2*y,p[9]=0,p[13]=-M,p[2]=0,p[6]=0,p[10]=A,p[14]=-T,p[3]=0,p[7]=0,p[11]=0,p[15]=1,this}equals(e){const i=this.elements,s=e.elements;for(let l=0;l<16;l++)if(i[l]!==s[l])return!1;return!0}fromArray(e,i=0){for(let s=0;s<16;s++)this.elements[s]=e[s+i];return this}toArray(e=[],i=0){const s=this.elements;return e[i]=s[0],e[i+1]=s[1],e[i+2]=s[2],e[i+3]=s[3],e[i+4]=s[4],e[i+5]=s[5],e[i+6]=s[6],e[i+7]=s[7],e[i+8]=s[8],e[i+9]=s[9],e[i+10]=s[10],e[i+11]=s[11],e[i+12]=s[12],e[i+13]=s[13],e[i+14]=s[14],e[i+15]=s[15],e}}const eo=new X,qi=new tn,NT=new X(0,0,0),LT=new X(1,1,1),gs=new X,pc=new X,xi=new X,ty=new tn,ey=new lr;class Ia{constructor(e=0,i=0,s=0,l=Ia.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=i,this._z=s,this._order=l}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,i,s,l=this._order){return this._x=e,this._y=i,this._z=s,this._order=l,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,i=this._order,s=!0){const l=e.elements,c=l[0],h=l[4],d=l[8],p=l[1],g=l[5],y=l[9],m=l[2],S=l[6],M=l[10];switch(i){case"XYZ":this._y=Math.asin(Pn(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(-y,M),this._z=Math.atan2(-h,c)):(this._x=Math.atan2(S,g),this._z=0);break;case"YXZ":this._x=Math.asin(-Pn(y,-1,1)),Math.abs(y)<.9999999?(this._y=Math.atan2(d,M),this._z=Math.atan2(p,g)):(this._y=Math.atan2(-m,c),this._z=0);break;case"ZXY":this._x=Math.asin(Pn(S,-1,1)),Math.abs(S)<.9999999?(this._y=Math.atan2(-m,M),this._z=Math.atan2(-h,g)):(this._y=0,this._z=Math.atan2(p,c));break;case"ZYX":this._y=Math.asin(-Pn(m,-1,1)),Math.abs(m)<.9999999?(this._x=Math.atan2(S,M),this._z=Math.atan2(p,c)):(this._x=0,this._z=Math.atan2(-h,g));break;case"YZX":this._z=Math.asin(Pn(p,-1,1)),Math.abs(p)<.9999999?(this._x=Math.atan2(-y,g),this._y=Math.atan2(-m,c)):(this._x=0,this._y=Math.atan2(d,M));break;case"XZY":this._z=Math.asin(-Pn(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(S,g),this._y=Math.atan2(d,c)):(this._x=Math.atan2(-y,M),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+i)}return this._order=i,s===!0&&this._onChangeCallback(),this}setFromQuaternion(e,i,s){return ty.makeRotationFromQuaternion(e),this.setFromRotationMatrix(ty,i,s)}setFromVector3(e,i=this._order){return this.set(e.x,e.y,e.z,i)}reorder(e){return ey.setFromEuler(this),this.setFromQuaternion(ey,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],i=0){return e[i]=this._x,e[i+1]=this._y,e[i+2]=this._z,e[i+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Ia.DEFAULT_ORDER="XYZ";class vm{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let OT=0;const ny=new X,no=new lr,Ra=new tn,mc=new X,El=new X,PT=new X,zT=new lr,iy=new X(1,0,0),ay=new X(0,1,0),sy=new X(0,0,1),ry={type:"added"},IT={type:"removed"},io={type:"childadded",child:null},kd={type:"childremoved",child:null};class kn extends ur{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:OT++}),this.uuid=Ts(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=kn.DEFAULT_UP.clone();const e=new X,i=new Ia,s=new lr,l=new X(1,1,1);function c(){s.setFromEuler(i,!1)}function h(){i.setFromQuaternion(s,void 0,!1)}i._onChange(c),s._onChange(h),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:i},quaternion:{configurable:!0,enumerable:!0,value:s},scale:{configurable:!0,enumerable:!0,value:l},modelViewMatrix:{value:new tn},normalMatrix:{value:new ve}}),this.matrix=new tn,this.matrixWorld=new tn,this.matrixAutoUpdate=kn.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=kn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new vm,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,i){this.quaternion.setFromAxisAngle(e,i)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,i){return no.setFromAxisAngle(e,i),this.quaternion.multiply(no),this}rotateOnWorldAxis(e,i){return no.setFromAxisAngle(e,i),this.quaternion.premultiply(no),this}rotateX(e){return this.rotateOnAxis(iy,e)}rotateY(e){return this.rotateOnAxis(ay,e)}rotateZ(e){return this.rotateOnAxis(sy,e)}translateOnAxis(e,i){return ny.copy(e).applyQuaternion(this.quaternion),this.position.add(ny.multiplyScalar(i)),this}translateX(e){return this.translateOnAxis(iy,e)}translateY(e){return this.translateOnAxis(ay,e)}translateZ(e){return this.translateOnAxis(sy,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Ra.copy(this.matrixWorld).invert())}lookAt(e,i,s){e.isVector3?mc.copy(e):mc.set(e,i,s);const l=this.parent;this.updateWorldMatrix(!0,!1),El.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ra.lookAt(El,mc,this.up):Ra.lookAt(mc,El,this.up),this.quaternion.setFromRotationMatrix(Ra),l&&(Ra.extractRotation(l.matrixWorld),no.setFromRotationMatrix(Ra),this.quaternion.premultiply(no.invert()))}add(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.add(arguments[i]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(ry),io.child=e,this.dispatchEvent(io),io.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let s=0;s<arguments.length;s++)this.remove(arguments[s]);return this}const i=this.children.indexOf(e);return i!==-1&&(e.parent=null,this.children.splice(i,1),e.dispatchEvent(IT),kd.child=e,this.dispatchEvent(kd),kd.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Ra.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Ra.multiply(e.parent.matrixWorld)),e.applyMatrix4(Ra),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(ry),io.child=e,this.dispatchEvent(io),io.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,i){if(this[e]===i)return this;for(let s=0,l=this.children.length;s<l;s++){const h=this.children[s].getObjectByProperty(e,i);if(h!==void 0)return h}}getObjectsByProperty(e,i,s=[]){this[e]===i&&s.push(this);const l=this.children;for(let c=0,h=l.length;c<h;c++)l[c].getObjectsByProperty(e,i,s);return s}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(El,e,PT),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(El,zT,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const i=this.matrixWorld.elements;return e.set(i[8],i[9],i[10]).normalize()}raycast(){}traverse(e){e(this);const i=this.children;for(let s=0,l=i.length;s<l;s++)i[s].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const i=this.children;for(let s=0,l=i.length;s<l;s++)i[s].traverseVisible(e)}traverseAncestors(e){const i=this.parent;i!==null&&(e(i),i.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const i=this.children;for(let s=0,l=i.length;s<l;s++)i[s].updateMatrixWorld(e)}updateWorldMatrix(e,i){const s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),i===!0){const l=this.children;for(let c=0,h=l.length;c<h;c++)l[c].updateWorldMatrix(!1,!0)}}toJSON(e){const i=e===void 0||typeof e=="string",s={};i&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},s.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const l={};l.uuid=this.uuid,l.type=this.type,this.name!==""&&(l.name=this.name),this.castShadow===!0&&(l.castShadow=!0),this.receiveShadow===!0&&(l.receiveShadow=!0),this.visible===!1&&(l.visible=!1),this.frustumCulled===!1&&(l.frustumCulled=!1),this.renderOrder!==0&&(l.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(l.userData=this.userData),l.layers=this.layers.mask,l.matrix=this.matrix.toArray(),l.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(l.matrixAutoUpdate=!1),this.isInstancedMesh&&(l.type="InstancedMesh",l.count=this.count,l.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(l.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(l.type="BatchedMesh",l.perObjectFrustumCulled=this.perObjectFrustumCulled,l.sortObjects=this.sortObjects,l.drawRanges=this._drawRanges,l.reservedRanges=this._reservedRanges,l.visibility=this._visibility,l.active=this._active,l.bounds=this._bounds.map(d=>({boxInitialized:d.boxInitialized,boxMin:d.box.min.toArray(),boxMax:d.box.max.toArray(),sphereInitialized:d.sphereInitialized,sphereRadius:d.sphere.radius,sphereCenter:d.sphere.center.toArray()})),l.maxInstanceCount=this._maxInstanceCount,l.maxVertexCount=this._maxVertexCount,l.maxIndexCount=this._maxIndexCount,l.geometryInitialized=this._geometryInitialized,l.geometryCount=this._geometryCount,l.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(l.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(l.boundingSphere={center:l.boundingSphere.center.toArray(),radius:l.boundingSphere.radius}),this.boundingBox!==null&&(l.boundingBox={min:l.boundingBox.min.toArray(),max:l.boundingBox.max.toArray()}));function c(d,p){return d[p.uuid]===void 0&&(d[p.uuid]=p.toJSON(e)),p.uuid}if(this.isScene)this.background&&(this.background.isColor?l.background=this.background.toJSON():this.background.isTexture&&(l.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(l.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){l.geometry=c(e.geometries,this.geometry);const d=this.geometry.parameters;if(d!==void 0&&d.shapes!==void 0){const p=d.shapes;if(Array.isArray(p))for(let g=0,y=p.length;g<y;g++){const m=p[g];c(e.shapes,m)}else c(e.shapes,p)}}if(this.isSkinnedMesh&&(l.bindMode=this.bindMode,l.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(c(e.skeletons,this.skeleton),l.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const d=[];for(let p=0,g=this.material.length;p<g;p++)d.push(c(e.materials,this.material[p]));l.material=d}else l.material=c(e.materials,this.material);if(this.children.length>0){l.children=[];for(let d=0;d<this.children.length;d++)l.children.push(this.children[d].toJSON(e).object)}if(this.animations.length>0){l.animations=[];for(let d=0;d<this.animations.length;d++){const p=this.animations[d];l.animations.push(c(e.animations,p))}}if(i){const d=h(e.geometries),p=h(e.materials),g=h(e.textures),y=h(e.images),m=h(e.shapes),S=h(e.skeletons),M=h(e.animations),T=h(e.nodes);d.length>0&&(s.geometries=d),p.length>0&&(s.materials=p),g.length>0&&(s.textures=g),y.length>0&&(s.images=y),m.length>0&&(s.shapes=m),S.length>0&&(s.skeletons=S),M.length>0&&(s.animations=M),T.length>0&&(s.nodes=T)}return s.object=l,s;function h(d){const p=[];for(const g in d){const y=d[g];delete y.metadata,p.push(y)}return p}}clone(e){return new this.constructor().copy(this,e)}copy(e,i=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),i===!0)for(let s=0;s<e.children.length;s++){const l=e.children[s];this.add(l.clone())}return this}}kn.DEFAULT_UP=new X(0,1,0);kn.DEFAULT_MATRIX_AUTO_UPDATE=!0;kn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const Wi=new X,Ca=new X,Yd=new X,wa=new X,ao=new X,so=new X,oy=new X,qd=new X,Wd=new X,jd=new X,Zd=new fn,Kd=new fn,Qd=new fn;class Bi{constructor(e=new X,i=new X,s=new X){this.a=e,this.b=i,this.c=s}static getNormal(e,i,s,l){l.subVectors(s,i),Wi.subVectors(e,i),l.cross(Wi);const c=l.lengthSq();return c>0?l.multiplyScalar(1/Math.sqrt(c)):l.set(0,0,0)}static getBarycoord(e,i,s,l,c){Wi.subVectors(l,i),Ca.subVectors(s,i),Yd.subVectors(e,i);const h=Wi.dot(Wi),d=Wi.dot(Ca),p=Wi.dot(Yd),g=Ca.dot(Ca),y=Ca.dot(Yd),m=h*g-d*d;if(m===0)return c.set(0,0,0),null;const S=1/m,M=(g*p-d*y)*S,T=(h*y-d*p)*S;return c.set(1-M-T,T,M)}static containsPoint(e,i,s,l){return this.getBarycoord(e,i,s,l,wa)===null?!1:wa.x>=0&&wa.y>=0&&wa.x+wa.y<=1}static getInterpolation(e,i,s,l,c,h,d,p){return this.getBarycoord(e,i,s,l,wa)===null?(p.x=0,p.y=0,"z"in p&&(p.z=0),"w"in p&&(p.w=0),null):(p.setScalar(0),p.addScaledVector(c,wa.x),p.addScaledVector(h,wa.y),p.addScaledVector(d,wa.z),p)}static getInterpolatedAttribute(e,i,s,l,c,h){return Zd.setScalar(0),Kd.setScalar(0),Qd.setScalar(0),Zd.fromBufferAttribute(e,i),Kd.fromBufferAttribute(e,s),Qd.fromBufferAttribute(e,l),h.setScalar(0),h.addScaledVector(Zd,c.x),h.addScaledVector(Kd,c.y),h.addScaledVector(Qd,c.z),h}static isFrontFacing(e,i,s,l){return Wi.subVectors(s,i),Ca.subVectors(e,i),Wi.cross(Ca).dot(l)<0}set(e,i,s){return this.a.copy(e),this.b.copy(i),this.c.copy(s),this}setFromPointsAndIndices(e,i,s,l){return this.a.copy(e[i]),this.b.copy(e[s]),this.c.copy(e[l]),this}setFromAttributeAndIndices(e,i,s,l){return this.a.fromBufferAttribute(e,i),this.b.fromBufferAttribute(e,s),this.c.fromBufferAttribute(e,l),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Wi.subVectors(this.c,this.b),Ca.subVectors(this.a,this.b),Wi.cross(Ca).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return Bi.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,i){return Bi.getBarycoord(e,this.a,this.b,this.c,i)}getInterpolation(e,i,s,l,c){return Bi.getInterpolation(e,this.a,this.b,this.c,i,s,l,c)}containsPoint(e){return Bi.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return Bi.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,i){const s=this.a,l=this.b,c=this.c;let h,d;ao.subVectors(l,s),so.subVectors(c,s),qd.subVectors(e,s);const p=ao.dot(qd),g=so.dot(qd);if(p<=0&&g<=0)return i.copy(s);Wd.subVectors(e,l);const y=ao.dot(Wd),m=so.dot(Wd);if(y>=0&&m<=y)return i.copy(l);const S=p*m-y*g;if(S<=0&&p>=0&&y<=0)return h=p/(p-y),i.copy(s).addScaledVector(ao,h);jd.subVectors(e,c);const M=ao.dot(jd),T=so.dot(jd);if(T>=0&&M<=T)return i.copy(c);const A=M*g-p*T;if(A<=0&&g>=0&&T<=0)return d=g/(g-T),i.copy(s).addScaledVector(so,d);const x=y*T-M*m;if(x<=0&&m-y>=0&&M-T>=0)return oy.subVectors(c,l),d=(m-y)/(m-y+(M-T)),i.copy(l).addScaledVector(oy,d);const v=1/(x+A+S);return h=A*v,d=S*v,i.copy(s).addScaledVector(ao,h).addScaledVector(so,d)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}const SS={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},_s={h:0,s:0,l:0},gc={h:0,s:0,l:0};function Jd(o,e,i){return i<0&&(i+=1),i>1&&(i-=1),i<1/6?o+(e-o)*6*i:i<1/2?e:i<2/3?o+(e-o)*6*(2/3-i):o}class ze{constructor(e,i,s){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,i,s)}set(e,i,s){if(i===void 0&&s===void 0){const l=e;l&&l.isColor?this.copy(l):typeof l=="number"?this.setHex(l):typeof l=="string"&&this.setStyle(l)}else this.setRGB(e,i,s);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,i=zi){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Oe.toWorkingColorSpace(this,i),this}setRGB(e,i,s,l=Oe.workingColorSpace){return this.r=e,this.g=i,this.b=s,Oe.toWorkingColorSpace(this,l),this}setHSL(e,i,s,l=Oe.workingColorSpace){if(e=ST(e,1),i=Pn(i,0,1),s=Pn(s,0,1),i===0)this.r=this.g=this.b=s;else{const c=s<=.5?s*(1+i):s+i-s*i,h=2*s-c;this.r=Jd(h,c,e+1/3),this.g=Jd(h,c,e),this.b=Jd(h,c,e-1/3)}return Oe.toWorkingColorSpace(this,l),this}setStyle(e,i=zi){function s(c){c!==void 0&&parseFloat(c)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let l;if(l=/^(\w+)\(([^\)]*)\)/.exec(e)){let c;const h=l[1],d=l[2];switch(h){case"rgb":case"rgba":if(c=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(d))return s(c[4]),this.setRGB(Math.min(255,parseInt(c[1],10))/255,Math.min(255,parseInt(c[2],10))/255,Math.min(255,parseInt(c[3],10))/255,i);if(c=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(d))return s(c[4]),this.setRGB(Math.min(100,parseInt(c[1],10))/100,Math.min(100,parseInt(c[2],10))/100,Math.min(100,parseInt(c[3],10))/100,i);break;case"hsl":case"hsla":if(c=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(d))return s(c[4]),this.setHSL(parseFloat(c[1])/360,parseFloat(c[2])/100,parseFloat(c[3])/100,i);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(l=/^\#([A-Fa-f\d]+)$/.exec(e)){const c=l[1],h=c.length;if(h===3)return this.setRGB(parseInt(c.charAt(0),16)/15,parseInt(c.charAt(1),16)/15,parseInt(c.charAt(2),16)/15,i);if(h===6)return this.setHex(parseInt(c,16),i);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,i);return this}setColorName(e,i=zi){const s=SS[e.toLowerCase()];return s!==void 0?this.setHex(s,i):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Oa(e.r),this.g=Oa(e.g),this.b=Oa(e.b),this}copyLinearToSRGB(e){return this.r=So(e.r),this.g=So(e.g),this.b=So(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=zi){return Oe.fromWorkingColorSpace(Gn.copy(this),e),Math.round(Pn(Gn.r*255,0,255))*65536+Math.round(Pn(Gn.g*255,0,255))*256+Math.round(Pn(Gn.b*255,0,255))}getHexString(e=zi){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,i=Oe.workingColorSpace){Oe.fromWorkingColorSpace(Gn.copy(this),i);const s=Gn.r,l=Gn.g,c=Gn.b,h=Math.max(s,l,c),d=Math.min(s,l,c);let p,g;const y=(d+h)/2;if(d===h)p=0,g=0;else{const m=h-d;switch(g=y<=.5?m/(h+d):m/(2-h-d),h){case s:p=(l-c)/m+(l<c?6:0);break;case l:p=(c-s)/m+2;break;case c:p=(s-l)/m+4;break}p/=6}return e.h=p,e.s=g,e.l=y,e}getRGB(e,i=Oe.workingColorSpace){return Oe.fromWorkingColorSpace(Gn.copy(this),i),e.r=Gn.r,e.g=Gn.g,e.b=Gn.b,e}getStyle(e=zi){Oe.fromWorkingColorSpace(Gn.copy(this),e);const i=Gn.r,s=Gn.g,l=Gn.b;return e!==zi?`color(${e} ${i.toFixed(3)} ${s.toFixed(3)} ${l.toFixed(3)})`:`rgb(${Math.round(i*255)},${Math.round(s*255)},${Math.round(l*255)})`}offsetHSL(e,i,s){return this.getHSL(_s),this.setHSL(_s.h+e,_s.s+i,_s.l+s)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,i){return this.r=e.r+i.r,this.g=e.g+i.g,this.b=e.b+i.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,i){return this.r+=(e.r-this.r)*i,this.g+=(e.g-this.g)*i,this.b+=(e.b-this.b)*i,this}lerpColors(e,i,s){return this.r=e.r+(i.r-e.r)*s,this.g=e.g+(i.g-e.g)*s,this.b=e.b+(i.b-e.b)*s,this}lerpHSL(e,i){this.getHSL(_s),e.getHSL(gc);const s=Pd(_s.h,gc.h,i),l=Pd(_s.s,gc.s,i),c=Pd(_s.l,gc.l,i);return this.setHSL(s,l,c),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const i=this.r,s=this.g,l=this.b,c=e.elements;return this.r=c[0]*i+c[3]*s+c[6]*l,this.g=c[1]*i+c[4]*s+c[7]*l,this.b=c[2]*i+c[5]*s+c[8]*l,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,i=0){return this.r=e[i],this.g=e[i+1],this.b=e[i+2],this}toArray(e=[],i=0){return e[i]=this.r,e[i+1]=this.g,e[i+2]=this.b,e}fromBufferAttribute(e,i){return this.r=e.getX(i),this.g=e.getY(i),this.b=e.getZ(i),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Gn=new ze;ze.NAMES=SS;let BT=0;class cr extends ur{static get type(){return"Material"}get type(){return this.constructor.type}set type(e){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:BT++}),this.uuid=Ts(),this.name="",this.blending=vo,this.side=bs,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=gp,this.blendDst=_p,this.blendEquation=er,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ze(0,0,0),this.blendAlpha=0,this.depthFunc=xo,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Yv,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Kr,this.stencilZFail=Kr,this.stencilZPass=Kr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const i in e){const s=e[i];if(s===void 0){console.warn(`THREE.Material: parameter '${i}' has value of undefined.`);continue}const l=this[i];if(l===void 0){console.warn(`THREE.Material: '${i}' is not a property of THREE.${this.type}.`);continue}l&&l.isColor?l.set(s):l&&l.isVector3&&s&&s.isVector3?l.copy(s):this[i]=s}}toJSON(e){const i=e===void 0||typeof e=="string";i&&(e={textures:{},images:{}});const s={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.color&&this.color.isColor&&(s.color=this.color.getHex()),this.roughness!==void 0&&(s.roughness=this.roughness),this.metalness!==void 0&&(s.metalness=this.metalness),this.sheen!==void 0&&(s.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(s.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(s.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(s.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(s.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(s.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(s.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(s.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(s.shininess=this.shininess),this.clearcoat!==void 0&&(s.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(s.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(s.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(s.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(s.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,s.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(s.dispersion=this.dispersion),this.iridescence!==void 0&&(s.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(s.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(s.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(s.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(s.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(s.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(s.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(s.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(s.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(s.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(s.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(s.lightMap=this.lightMap.toJSON(e).uuid,s.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(s.aoMap=this.aoMap.toJSON(e).uuid,s.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(s.bumpMap=this.bumpMap.toJSON(e).uuid,s.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(s.normalMap=this.normalMap.toJSON(e).uuid,s.normalMapType=this.normalMapType,s.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(s.displacementMap=this.displacementMap.toJSON(e).uuid,s.displacementScale=this.displacementScale,s.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(s.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(s.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(s.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(s.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(s.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(s.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(s.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(s.combine=this.combine)),this.envMapRotation!==void 0&&(s.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(s.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(s.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(s.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(s.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(s.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(s.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(s.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(s.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(s.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(s.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(s.size=this.size),this.shadowSide!==null&&(s.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(s.sizeAttenuation=this.sizeAttenuation),this.blending!==vo&&(s.blending=this.blending),this.side!==bs&&(s.side=this.side),this.vertexColors===!0&&(s.vertexColors=!0),this.opacity<1&&(s.opacity=this.opacity),this.transparent===!0&&(s.transparent=!0),this.blendSrc!==gp&&(s.blendSrc=this.blendSrc),this.blendDst!==_p&&(s.blendDst=this.blendDst),this.blendEquation!==er&&(s.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(s.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(s.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(s.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(s.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(s.blendAlpha=this.blendAlpha),this.depthFunc!==xo&&(s.depthFunc=this.depthFunc),this.depthTest===!1&&(s.depthTest=this.depthTest),this.depthWrite===!1&&(s.depthWrite=this.depthWrite),this.colorWrite===!1&&(s.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(s.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Yv&&(s.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(s.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(s.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Kr&&(s.stencilFail=this.stencilFail),this.stencilZFail!==Kr&&(s.stencilZFail=this.stencilZFail),this.stencilZPass!==Kr&&(s.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(s.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(s.rotation=this.rotation),this.polygonOffset===!0&&(s.polygonOffset=!0),this.polygonOffsetFactor!==0&&(s.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(s.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(s.linewidth=this.linewidth),this.dashSize!==void 0&&(s.dashSize=this.dashSize),this.gapSize!==void 0&&(s.gapSize=this.gapSize),this.scale!==void 0&&(s.scale=this.scale),this.dithering===!0&&(s.dithering=!0),this.alphaTest>0&&(s.alphaTest=this.alphaTest),this.alphaHash===!0&&(s.alphaHash=!0),this.alphaToCoverage===!0&&(s.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(s.premultipliedAlpha=!0),this.forceSinglePass===!0&&(s.forceSinglePass=!0),this.wireframe===!0&&(s.wireframe=!0),this.wireframeLinewidth>1&&(s.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(s.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(s.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(s.flatShading=!0),this.visible===!1&&(s.visible=!1),this.toneMapped===!1&&(s.toneMapped=!1),this.fog===!1&&(s.fog=!1),Object.keys(this.userData).length>0&&(s.userData=this.userData);function l(c){const h=[];for(const d in c){const p=c[d];delete p.metadata,h.push(p)}return h}if(i){const c=l(e.textures),h=l(e.images);c.length>0&&(s.textures=c),h.length>0&&(s.images=h)}return s}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const i=e.clippingPlanes;let s=null;if(i!==null){const l=i.length;s=new Array(l);for(let c=0;c!==l;++c)s[c]=i[c].clone()}return this.clippingPlanes=s,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class ys extends cr{static get type(){return"MeshBasicMaterial"}constructor(e){super(),this.isMeshBasicMaterial=!0,this.color=new ze(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ia,this.combine=aS,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const _n=new X,_c=new Kt;class Vn{constructor(e,i,s=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=i,this.count=e!==void 0?e.length/i:0,this.normalized=s,this.usage=em,this.updateRanges=[],this.gpuType=Na,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,i){this.updateRanges.push({start:e,count:i})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,i,s){e*=this.itemSize,s*=i.itemSize;for(let l=0,c=this.itemSize;l<c;l++)this.array[e+l]=i.array[s+l];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let i=0,s=this.count;i<s;i++)_c.fromBufferAttribute(this,i),_c.applyMatrix3(e),this.setXY(i,_c.x,_c.y);else if(this.itemSize===3)for(let i=0,s=this.count;i<s;i++)_n.fromBufferAttribute(this,i),_n.applyMatrix3(e),this.setXYZ(i,_n.x,_n.y,_n.z);return this}applyMatrix4(e){for(let i=0,s=this.count;i<s;i++)_n.fromBufferAttribute(this,i),_n.applyMatrix4(e),this.setXYZ(i,_n.x,_n.y,_n.z);return this}applyNormalMatrix(e){for(let i=0,s=this.count;i<s;i++)_n.fromBufferAttribute(this,i),_n.applyNormalMatrix(e),this.setXYZ(i,_n.x,_n.y,_n.z);return this}transformDirection(e){for(let i=0,s=this.count;i<s;i++)_n.fromBufferAttribute(this,i),_n.transformDirection(e),this.setXYZ(i,_n.x,_n.y,_n.z);return this}set(e,i=0){return this.array.set(e,i),this}getComponent(e,i){let s=this.array[e*this.itemSize+i];return this.normalized&&(s=ua(s,this.array)),s}setComponent(e,i,s){return this.normalized&&(s=We(s,this.array)),this.array[e*this.itemSize+i]=s,this}getX(e){let i=this.array[e*this.itemSize];return this.normalized&&(i=ua(i,this.array)),i}setX(e,i){return this.normalized&&(i=We(i,this.array)),this.array[e*this.itemSize]=i,this}getY(e){let i=this.array[e*this.itemSize+1];return this.normalized&&(i=ua(i,this.array)),i}setY(e,i){return this.normalized&&(i=We(i,this.array)),this.array[e*this.itemSize+1]=i,this}getZ(e){let i=this.array[e*this.itemSize+2];return this.normalized&&(i=ua(i,this.array)),i}setZ(e,i){return this.normalized&&(i=We(i,this.array)),this.array[e*this.itemSize+2]=i,this}getW(e){let i=this.array[e*this.itemSize+3];return this.normalized&&(i=ua(i,this.array)),i}setW(e,i){return this.normalized&&(i=We(i,this.array)),this.array[e*this.itemSize+3]=i,this}setXY(e,i,s){return e*=this.itemSize,this.normalized&&(i=We(i,this.array),s=We(s,this.array)),this.array[e+0]=i,this.array[e+1]=s,this}setXYZ(e,i,s,l){return e*=this.itemSize,this.normalized&&(i=We(i,this.array),s=We(s,this.array),l=We(l,this.array)),this.array[e+0]=i,this.array[e+1]=s,this.array[e+2]=l,this}setXYZW(e,i,s,l,c){return e*=this.itemSize,this.normalized&&(i=We(i,this.array),s=We(s,this.array),l=We(l,this.array),c=We(c,this.array)),this.array[e+0]=i,this.array[e+1]=s,this.array[e+2]=l,this.array[e+3]=c,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==em&&(e.usage=this.usage),e}}class xS extends Vn{constructor(e,i,s){super(new Uint16Array(e),i,s)}}class MS extends Vn{constructor(e,i,s){super(new Uint32Array(e),i,s)}}class ti extends Vn{constructor(e,i,s){super(new Float32Array(e),i,s)}}let FT=0;const Pi=new tn,$d=new kn,ro=new X,Mi=new wo,Tl=new wo,Cn=new X;class Xn extends ur{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:FT++}),this.uuid=Ts(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(_S(e)?MS:xS)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,i){return this.attributes[e]=i,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,i,s=0){this.groups.push({start:e,count:i,materialIndex:s})}clearGroups(){this.groups=[]}setDrawRange(e,i){this.drawRange.start=e,this.drawRange.count=i}applyMatrix4(e){const i=this.attributes.position;i!==void 0&&(i.applyMatrix4(e),i.needsUpdate=!0);const s=this.attributes.normal;if(s!==void 0){const c=new ve().getNormalMatrix(e);s.applyNormalMatrix(c),s.needsUpdate=!0}const l=this.attributes.tangent;return l!==void 0&&(l.transformDirection(e),l.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Pi.makeRotationFromQuaternion(e),this.applyMatrix4(Pi),this}rotateX(e){return Pi.makeRotationX(e),this.applyMatrix4(Pi),this}rotateY(e){return Pi.makeRotationY(e),this.applyMatrix4(Pi),this}rotateZ(e){return Pi.makeRotationZ(e),this.applyMatrix4(Pi),this}translate(e,i,s){return Pi.makeTranslation(e,i,s),this.applyMatrix4(Pi),this}scale(e,i,s){return Pi.makeScale(e,i,s),this.applyMatrix4(Pi),this}lookAt(e){return $d.lookAt(e),$d.updateMatrix(),this.applyMatrix4($d.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ro).negate(),this.translate(ro.x,ro.y,ro.z),this}setFromPoints(e){const i=this.getAttribute("position");if(i===void 0){const s=[];for(let l=0,c=e.length;l<c;l++){const h=e[l];s.push(h.x,h.y,h.z||0)}this.setAttribute("position",new ti(s,3))}else{for(let s=0,l=i.count;s<l;s++){const c=e[s];i.setXYZ(s,c.x,c.y,c.z||0)}e.length>i.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),i.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new wo);const e=this.attributes.position,i=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new X(-1/0,-1/0,-1/0),new X(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),i)for(let s=0,l=i.length;s<l;s++){const c=i[s];Mi.setFromBufferAttribute(c),this.morphTargetsRelative?(Cn.addVectors(this.boundingBox.min,Mi.min),this.boundingBox.expandByPoint(Cn),Cn.addVectors(this.boundingBox.max,Mi.max),this.boundingBox.expandByPoint(Cn)):(this.boundingBox.expandByPoint(Mi.min),this.boundingBox.expandByPoint(Mi.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Bl);const e=this.attributes.position,i=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new X,1/0);return}if(e){const s=this.boundingSphere.center;if(Mi.setFromBufferAttribute(e),i)for(let c=0,h=i.length;c<h;c++){const d=i[c];Tl.setFromBufferAttribute(d),this.morphTargetsRelative?(Cn.addVectors(Mi.min,Tl.min),Mi.expandByPoint(Cn),Cn.addVectors(Mi.max,Tl.max),Mi.expandByPoint(Cn)):(Mi.expandByPoint(Tl.min),Mi.expandByPoint(Tl.max))}Mi.getCenter(s);let l=0;for(let c=0,h=e.count;c<h;c++)Cn.fromBufferAttribute(e,c),l=Math.max(l,s.distanceToSquared(Cn));if(i)for(let c=0,h=i.length;c<h;c++){const d=i[c],p=this.morphTargetsRelative;for(let g=0,y=d.count;g<y;g++)Cn.fromBufferAttribute(d,g),p&&(ro.fromBufferAttribute(e,g),Cn.add(ro)),l=Math.max(l,s.distanceToSquared(Cn))}this.boundingSphere.radius=Math.sqrt(l),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,i=this.attributes;if(e===null||i.position===void 0||i.normal===void 0||i.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const s=i.position,l=i.normal,c=i.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Vn(new Float32Array(4*s.count),4));const h=this.getAttribute("tangent"),d=[],p=[];for(let F=0;F<s.count;F++)d[F]=new X,p[F]=new X;const g=new X,y=new X,m=new X,S=new Kt,M=new Kt,T=new Kt,A=new X,x=new X;function v(F,N,w){g.fromBufferAttribute(s,F),y.fromBufferAttribute(s,N),m.fromBufferAttribute(s,w),S.fromBufferAttribute(c,F),M.fromBufferAttribute(c,N),T.fromBufferAttribute(c,w),y.sub(g),m.sub(g),M.sub(S),T.sub(S);const H=1/(M.x*T.y-T.x*M.y);isFinite(H)&&(A.copy(y).multiplyScalar(T.y).addScaledVector(m,-M.y).multiplyScalar(H),x.copy(m).multiplyScalar(M.x).addScaledVector(y,-T.x).multiplyScalar(H),d[F].add(A),d[N].add(A),d[w].add(A),p[F].add(x),p[N].add(x),p[w].add(x))}let L=this.groups;L.length===0&&(L=[{start:0,count:e.count}]);for(let F=0,N=L.length;F<N;++F){const w=L[F],H=w.start,it=w.count;for(let $=H,_t=H+it;$<_t;$+=3)v(e.getX($+0),e.getX($+1),e.getX($+2))}const U=new X,D=new X,J=new X,B=new X;function z(F){J.fromBufferAttribute(l,F),B.copy(J);const N=d[F];U.copy(N),U.sub(J.multiplyScalar(J.dot(N))).normalize(),D.crossVectors(B,N);const H=D.dot(p[F])<0?-1:1;h.setXYZW(F,U.x,U.y,U.z,H)}for(let F=0,N=L.length;F<N;++F){const w=L[F],H=w.start,it=w.count;for(let $=H,_t=H+it;$<_t;$+=3)z(e.getX($+0)),z(e.getX($+1)),z(e.getX($+2))}}computeVertexNormals(){const e=this.index,i=this.getAttribute("position");if(i!==void 0){let s=this.getAttribute("normal");if(s===void 0)s=new Vn(new Float32Array(i.count*3),3),this.setAttribute("normal",s);else for(let S=0,M=s.count;S<M;S++)s.setXYZ(S,0,0,0);const l=new X,c=new X,h=new X,d=new X,p=new X,g=new X,y=new X,m=new X;if(e)for(let S=0,M=e.count;S<M;S+=3){const T=e.getX(S+0),A=e.getX(S+1),x=e.getX(S+2);l.fromBufferAttribute(i,T),c.fromBufferAttribute(i,A),h.fromBufferAttribute(i,x),y.subVectors(h,c),m.subVectors(l,c),y.cross(m),d.fromBufferAttribute(s,T),p.fromBufferAttribute(s,A),g.fromBufferAttribute(s,x),d.add(y),p.add(y),g.add(y),s.setXYZ(T,d.x,d.y,d.z),s.setXYZ(A,p.x,p.y,p.z),s.setXYZ(x,g.x,g.y,g.z)}else for(let S=0,M=i.count;S<M;S+=3)l.fromBufferAttribute(i,S+0),c.fromBufferAttribute(i,S+1),h.fromBufferAttribute(i,S+2),y.subVectors(h,c),m.subVectors(l,c),y.cross(m),s.setXYZ(S+0,y.x,y.y,y.z),s.setXYZ(S+1,y.x,y.y,y.z),s.setXYZ(S+2,y.x,y.y,y.z);this.normalizeNormals(),s.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let i=0,s=e.count;i<s;i++)Cn.fromBufferAttribute(e,i),Cn.normalize(),e.setXYZ(i,Cn.x,Cn.y,Cn.z)}toNonIndexed(){function e(d,p){const g=d.array,y=d.itemSize,m=d.normalized,S=new g.constructor(p.length*y);let M=0,T=0;for(let A=0,x=p.length;A<x;A++){d.isInterleavedBufferAttribute?M=p[A]*d.data.stride+d.offset:M=p[A]*y;for(let v=0;v<y;v++)S[T++]=g[M++]}return new Vn(S,y,m)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const i=new Xn,s=this.index.array,l=this.attributes;for(const d in l){const p=l[d],g=e(p,s);i.setAttribute(d,g)}const c=this.morphAttributes;for(const d in c){const p=[],g=c[d];for(let y=0,m=g.length;y<m;y++){const S=g[y],M=e(S,s);p.push(M)}i.morphAttributes[d]=p}i.morphTargetsRelative=this.morphTargetsRelative;const h=this.groups;for(let d=0,p=h.length;d<p;d++){const g=h[d];i.addGroup(g.start,g.count,g.materialIndex)}return i}toJSON(){const e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const p=this.parameters;for(const g in p)p[g]!==void 0&&(e[g]=p[g]);return e}e.data={attributes:{}};const i=this.index;i!==null&&(e.data.index={type:i.array.constructor.name,array:Array.prototype.slice.call(i.array)});const s=this.attributes;for(const p in s){const g=s[p];e.data.attributes[p]=g.toJSON(e.data)}const l={};let c=!1;for(const p in this.morphAttributes){const g=this.morphAttributes[p],y=[];for(let m=0,S=g.length;m<S;m++){const M=g[m];y.push(M.toJSON(e.data))}y.length>0&&(l[p]=y,c=!0)}c&&(e.data.morphAttributes=l,e.data.morphTargetsRelative=this.morphTargetsRelative);const h=this.groups;h.length>0&&(e.data.groups=JSON.parse(JSON.stringify(h)));const d=this.boundingSphere;return d!==null&&(e.data.boundingSphere={center:d.center.toArray(),radius:d.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const i={};this.name=e.name;const s=e.index;s!==null&&this.setIndex(s.clone(i));const l=e.attributes;for(const g in l){const y=l[g];this.setAttribute(g,y.clone(i))}const c=e.morphAttributes;for(const g in c){const y=[],m=c[g];for(let S=0,M=m.length;S<M;S++)y.push(m[S].clone(i));this.morphAttributes[g]=y}this.morphTargetsRelative=e.morphTargetsRelative;const h=e.groups;for(let g=0,y=h.length;g<y;g++){const m=h[g];this.addGroup(m.start,m.count,m.materialIndex)}const d=e.boundingBox;d!==null&&(this.boundingBox=d.clone());const p=e.boundingSphere;return p!==null&&(this.boundingSphere=p.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const ly=new tn,Ks=new Fl,vc=new Bl,uy=new X,yc=new X,Sc=new X,xc=new X,tp=new X,Mc=new X,cy=new X,Ec=new X;class ui extends kn{constructor(e=new Xn,i=new ys){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=i,this.updateMorphTargets()}copy(e,i){return super.copy(e,i),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const i=this.geometry.morphAttributes,s=Object.keys(i);if(s.length>0){const l=i[s[0]];if(l!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let c=0,h=l.length;c<h;c++){const d=l[c].name||String(c);this.morphTargetInfluences.push(0),this.morphTargetDictionary[d]=c}}}}getVertexPosition(e,i){const s=this.geometry,l=s.attributes.position,c=s.morphAttributes.position,h=s.morphTargetsRelative;i.fromBufferAttribute(l,e);const d=this.morphTargetInfluences;if(c&&d){Mc.set(0,0,0);for(let p=0,g=c.length;p<g;p++){const y=d[p],m=c[p];y!==0&&(tp.fromBufferAttribute(m,e),h?Mc.addScaledVector(tp,y):Mc.addScaledVector(tp.sub(i),y))}i.add(Mc)}return i}raycast(e,i){const s=this.geometry,l=this.material,c=this.matrixWorld;l!==void 0&&(s.boundingSphere===null&&s.computeBoundingSphere(),vc.copy(s.boundingSphere),vc.applyMatrix4(c),Ks.copy(e.ray).recast(e.near),!(vc.containsPoint(Ks.origin)===!1&&(Ks.intersectSphere(vc,uy)===null||Ks.origin.distanceToSquared(uy)>(e.far-e.near)**2))&&(ly.copy(c).invert(),Ks.copy(e.ray).applyMatrix4(ly),!(s.boundingBox!==null&&Ks.intersectsBox(s.boundingBox)===!1)&&this._computeIntersections(e,i,Ks)))}_computeIntersections(e,i,s){let l;const c=this.geometry,h=this.material,d=c.index,p=c.attributes.position,g=c.attributes.uv,y=c.attributes.uv1,m=c.attributes.normal,S=c.groups,M=c.drawRange;if(d!==null)if(Array.isArray(h))for(let T=0,A=S.length;T<A;T++){const x=S[T],v=h[x.materialIndex],L=Math.max(x.start,M.start),U=Math.min(d.count,Math.min(x.start+x.count,M.start+M.count));for(let D=L,J=U;D<J;D+=3){const B=d.getX(D),z=d.getX(D+1),F=d.getX(D+2);l=Tc(this,v,e,s,g,y,m,B,z,F),l&&(l.faceIndex=Math.floor(D/3),l.face.materialIndex=x.materialIndex,i.push(l))}}else{const T=Math.max(0,M.start),A=Math.min(d.count,M.start+M.count);for(let x=T,v=A;x<v;x+=3){const L=d.getX(x),U=d.getX(x+1),D=d.getX(x+2);l=Tc(this,h,e,s,g,y,m,L,U,D),l&&(l.faceIndex=Math.floor(x/3),i.push(l))}}else if(p!==void 0)if(Array.isArray(h))for(let T=0,A=S.length;T<A;T++){const x=S[T],v=h[x.materialIndex],L=Math.max(x.start,M.start),U=Math.min(p.count,Math.min(x.start+x.count,M.start+M.count));for(let D=L,J=U;D<J;D+=3){const B=D,z=D+1,F=D+2;l=Tc(this,v,e,s,g,y,m,B,z,F),l&&(l.faceIndex=Math.floor(D/3),l.face.materialIndex=x.materialIndex,i.push(l))}}else{const T=Math.max(0,M.start),A=Math.min(p.count,M.start+M.count);for(let x=T,v=A;x<v;x+=3){const L=x,U=x+1,D=x+2;l=Tc(this,h,e,s,g,y,m,L,U,D),l&&(l.faceIndex=Math.floor(x/3),i.push(l))}}}}function HT(o,e,i,s,l,c,h,d){let p;if(e.side===ci?p=s.intersectTriangle(h,c,l,!0,d):p=s.intersectTriangle(l,c,h,e.side===bs,d),p===null)return null;Ec.copy(d),Ec.applyMatrix4(o.matrixWorld);const g=i.ray.origin.distanceTo(Ec);return g<i.near||g>i.far?null:{distance:g,point:Ec.clone(),object:o}}function Tc(o,e,i,s,l,c,h,d,p,g){o.getVertexPosition(d,yc),o.getVertexPosition(p,Sc),o.getVertexPosition(g,xc);const y=HT(o,e,i,s,yc,Sc,xc,cy);if(y){const m=new X;Bi.getBarycoord(cy,yc,Sc,xc,m),l&&(y.uv=Bi.getInterpolatedAttribute(l,d,p,g,m,new Kt)),c&&(y.uv1=Bi.getInterpolatedAttribute(c,d,p,g,m,new Kt)),h&&(y.normal=Bi.getInterpolatedAttribute(h,d,p,g,m,new X),y.normal.dot(s.direction)>0&&y.normal.multiplyScalar(-1));const S={a:d,b:p,c:g,normal:new X,materialIndex:0};Bi.getNormal(yc,Sc,xc,S.normal),y.face=S,y.barycoord=m}return y}class Hl extends Xn{constructor(e=1,i=1,s=1,l=1,c=1,h=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:i,depth:s,widthSegments:l,heightSegments:c,depthSegments:h};const d=this;l=Math.floor(l),c=Math.floor(c),h=Math.floor(h);const p=[],g=[],y=[],m=[];let S=0,M=0;T("z","y","x",-1,-1,s,i,e,h,c,0),T("z","y","x",1,-1,s,i,-e,h,c,1),T("x","z","y",1,1,e,s,i,l,h,2),T("x","z","y",1,-1,e,s,-i,l,h,3),T("x","y","z",1,-1,e,i,s,l,c,4),T("x","y","z",-1,-1,e,i,-s,l,c,5),this.setIndex(p),this.setAttribute("position",new ti(g,3)),this.setAttribute("normal",new ti(y,3)),this.setAttribute("uv",new ti(m,2));function T(A,x,v,L,U,D,J,B,z,F,N){const w=D/z,H=J/F,it=D/2,$=J/2,_t=B/2,ft=z+1,k=F+1;let st=0,Y=0;const ht=new X;for(let dt=0;dt<k;dt++){const Pt=dt*H-$;for(let Jt=0;Jt<ft;Jt++){const ue=Jt*w-it;ht[A]=ue*L,ht[x]=Pt*U,ht[v]=_t,g.push(ht.x,ht.y,ht.z),ht[A]=0,ht[x]=0,ht[v]=B>0?1:-1,y.push(ht.x,ht.y,ht.z),m.push(Jt/z),m.push(1-dt/F),st+=1}}for(let dt=0;dt<F;dt++)for(let Pt=0;Pt<z;Pt++){const Jt=S+Pt+ft*dt,ue=S+Pt+ft*(dt+1),C=S+(Pt+1)+ft*(dt+1),P=S+(Pt+1)+ft*dt;p.push(Jt,ue,P),p.push(ue,C,P),Y+=6}d.addGroup(M,Y,N),M+=Y,S+=st}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Hl(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function Ao(o){const e={};for(const i in o){e[i]={};for(const s in o[i]){const l=o[i][s];l&&(l.isColor||l.isMatrix3||l.isMatrix4||l.isVector2||l.isVector3||l.isVector4||l.isTexture||l.isQuaternion)?l.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[i][s]=null):e[i][s]=l.clone():Array.isArray(l)?e[i][s]=l.slice():e[i][s]=l}}return e}function Jn(o){const e={};for(let i=0;i<o.length;i++){const s=Ao(o[i]);for(const l in s)e[l]=s[l]}return e}function GT(o){const e=[];for(let i=0;i<o.length;i++)e.push(o[i].clone());return e}function ES(o){const e=o.getRenderTarget();return e===null?o.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Oe.workingColorSpace}const VT={clone:Ao,merge:Jn};var XT=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,kT=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class As extends cr{static get type(){return"ShaderMaterial"}constructor(e){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=XT,this.fragmentShader=kT,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Ao(e.uniforms),this.uniformsGroups=GT(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const i=super.toJSON(e);i.glslVersion=this.glslVersion,i.uniforms={};for(const l in this.uniforms){const h=this.uniforms[l].value;h&&h.isTexture?i.uniforms[l]={type:"t",value:h.toJSON(e).uuid}:h&&h.isColor?i.uniforms[l]={type:"c",value:h.getHex()}:h&&h.isVector2?i.uniforms[l]={type:"v2",value:h.toArray()}:h&&h.isVector3?i.uniforms[l]={type:"v3",value:h.toArray()}:h&&h.isVector4?i.uniforms[l]={type:"v4",value:h.toArray()}:h&&h.isMatrix3?i.uniforms[l]={type:"m3",value:h.toArray()}:h&&h.isMatrix4?i.uniforms[l]={type:"m4",value:h.toArray()}:i.uniforms[l]={value:h}}Object.keys(this.defines).length>0&&(i.defines=this.defines),i.vertexShader=this.vertexShader,i.fragmentShader=this.fragmentShader,i.lights=this.lights,i.clipping=this.clipping;const s={};for(const l in this.extensions)this.extensions[l]===!0&&(s[l]=!0);return Object.keys(s).length>0&&(i.extensions=s),i}}class TS extends kn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new tn,this.projectionMatrix=new tn,this.projectionMatrixInverse=new tn,this.coordinateSystem=La}copy(e,i){return super.copy(e,i),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,i){super.updateWorldMatrix(e,i),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const vs=new X,fy=new Kt,hy=new Kt;class Ii extends TS{constructor(e=50,i=1,s=.1,l=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=s,this.far=l,this.focus=10,this.aspect=i,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,i){return super.copy(e,i),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const i=.5*this.getFilmHeight()/e;this.fov=nm*2*Math.atan(i),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(Yc*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return nm*2*Math.atan(Math.tan(Yc*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,i,s){vs.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(vs.x,vs.y).multiplyScalar(-e/vs.z),vs.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),s.set(vs.x,vs.y).multiplyScalar(-e/vs.z)}getViewSize(e,i){return this.getViewBounds(e,fy,hy),i.subVectors(hy,fy)}setViewOffset(e,i,s,l,c,h){this.aspect=e/i,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=i,this.view.offsetX=s,this.view.offsetY=l,this.view.width=c,this.view.height=h,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let i=e*Math.tan(Yc*.5*this.fov)/this.zoom,s=2*i,l=this.aspect*s,c=-.5*l;const h=this.view;if(this.view!==null&&this.view.enabled){const p=h.fullWidth,g=h.fullHeight;c+=h.offsetX*l/p,i-=h.offsetY*s/g,l*=h.width/p,s*=h.height/g}const d=this.filmOffset;d!==0&&(c+=e*d/this.getFilmWidth()),this.projectionMatrix.makePerspective(c,c+l,i,i-s,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const i=super.toJSON(e);return i.object.fov=this.fov,i.object.zoom=this.zoom,i.object.near=this.near,i.object.far=this.far,i.object.focus=this.focus,i.object.aspect=this.aspect,this.view!==null&&(i.object.view=Object.assign({},this.view)),i.object.filmGauge=this.filmGauge,i.object.filmOffset=this.filmOffset,i}}const oo=-90,lo=1;class YT extends kn{constructor(e,i,s){super(),this.type="CubeCamera",this.renderTarget=s,this.coordinateSystem=null,this.activeMipmapLevel=0;const l=new Ii(oo,lo,e,i);l.layers=this.layers,this.add(l);const c=new Ii(oo,lo,e,i);c.layers=this.layers,this.add(c);const h=new Ii(oo,lo,e,i);h.layers=this.layers,this.add(h);const d=new Ii(oo,lo,e,i);d.layers=this.layers,this.add(d);const p=new Ii(oo,lo,e,i);p.layers=this.layers,this.add(p);const g=new Ii(oo,lo,e,i);g.layers=this.layers,this.add(g)}updateCoordinateSystem(){const e=this.coordinateSystem,i=this.children.concat(),[s,l,c,h,d,p]=i;for(const g of i)this.remove(g);if(e===La)s.up.set(0,1,0),s.lookAt(1,0,0),l.up.set(0,1,0),l.lookAt(-1,0,0),c.up.set(0,0,-1),c.lookAt(0,1,0),h.up.set(0,0,1),h.lookAt(0,-1,0),d.up.set(0,1,0),d.lookAt(0,0,1),p.up.set(0,1,0),p.lookAt(0,0,-1);else if(e===Wc)s.up.set(0,-1,0),s.lookAt(-1,0,0),l.up.set(0,-1,0),l.lookAt(1,0,0),c.up.set(0,0,1),c.lookAt(0,1,0),h.up.set(0,0,-1),h.lookAt(0,-1,0),d.up.set(0,-1,0),d.lookAt(0,0,1),p.up.set(0,-1,0),p.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const g of i)this.add(g),g.updateMatrixWorld()}update(e,i){this.parent===null&&this.updateMatrixWorld();const{renderTarget:s,activeMipmapLevel:l}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[c,h,d,p,g,y]=this.children,m=e.getRenderTarget(),S=e.getActiveCubeFace(),M=e.getActiveMipmapLevel(),T=e.xr.enabled;e.xr.enabled=!1;const A=s.texture.generateMipmaps;s.texture.generateMipmaps=!1,e.setRenderTarget(s,0,l),e.render(i,c),e.setRenderTarget(s,1,l),e.render(i,h),e.setRenderTarget(s,2,l),e.render(i,d),e.setRenderTarget(s,3,l),e.render(i,p),e.setRenderTarget(s,4,l),e.render(i,g),s.texture.generateMipmaps=A,e.setRenderTarget(s,5,l),e.render(i,y),e.setRenderTarget(m,S,M),e.xr.enabled=T,s.texture.needsPMREMUpdate=!0}}class bS extends $n{constructor(e,i,s,l,c,h,d,p,g,y){e=e!==void 0?e:[],i=i!==void 0?i:Mo,super(e,i,s,l,c,h,d,p,g,y),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class qT extends or{constructor(e=1,i={}){super(e,e,i),this.isWebGLCubeRenderTarget=!0;const s={width:e,height:e,depth:1},l=[s,s,s,s,s,s];this.texture=new bS(l,i.mapping,i.wrapS,i.wrapT,i.magFilter,i.minFilter,i.format,i.type,i.anisotropy,i.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=i.generateMipmaps!==void 0?i.generateMipmaps:!1,this.texture.minFilter=i.minFilter!==void 0?i.minFilter:ca}fromEquirectangularTexture(e,i){this.texture.type=i.type,this.texture.colorSpace=i.colorSpace,this.texture.generateMipmaps=i.generateMipmaps,this.texture.minFilter=i.minFilter,this.texture.magFilter=i.magFilter;const s={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},l=new Hl(5,5,5),c=new As({name:"CubemapFromEquirect",uniforms:Ao(s.uniforms),vertexShader:s.vertexShader,fragmentShader:s.fragmentShader,side:ci,blending:Ms});c.uniforms.tEquirect.value=i;const h=new ui(l,c),d=i.minFilter;return i.minFilter===ar&&(i.minFilter=ca),new YT(1,10,this).update(e,h),i.minFilter=d,h.geometry.dispose(),h.material.dispose(),this}clear(e,i,s,l){const c=e.getRenderTarget();for(let h=0;h<6;h++)e.setRenderTarget(this,h),e.clear(i,s,l);e.setRenderTarget(c)}}const ep=new X,WT=new X,jT=new ve;class Ss{constructor(e=new X(1,0,0),i=0){this.isPlane=!0,this.normal=e,this.constant=i}set(e,i){return this.normal.copy(e),this.constant=i,this}setComponents(e,i,s,l){return this.normal.set(e,i,s),this.constant=l,this}setFromNormalAndCoplanarPoint(e,i){return this.normal.copy(e),this.constant=-i.dot(this.normal),this}setFromCoplanarPoints(e,i,s){const l=ep.subVectors(s,i).cross(WT.subVectors(e,i)).normalize();return this.setFromNormalAndCoplanarPoint(l,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,i){return i.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,i){const s=e.delta(ep),l=this.normal.dot(s);if(l===0)return this.distanceToPoint(e.start)===0?i.copy(e.start):null;const c=-(e.start.dot(this.normal)+this.constant)/l;return c<0||c>1?null:i.copy(e.start).addScaledVector(s,c)}intersectsLine(e){const i=this.distanceToPoint(e.start),s=this.distanceToPoint(e.end);return i<0&&s>0||s<0&&i>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,i){const s=i||jT.getNormalMatrix(e),l=this.coplanarPoint(ep).applyMatrix4(e),c=this.normal.applyMatrix3(s).normalize();return this.constant=-l.dot(c),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Qs=new Bl,bc=new X;class AS{constructor(e=new Ss,i=new Ss,s=new Ss,l=new Ss,c=new Ss,h=new Ss){this.planes=[e,i,s,l,c,h]}set(e,i,s,l,c,h){const d=this.planes;return d[0].copy(e),d[1].copy(i),d[2].copy(s),d[3].copy(l),d[4].copy(c),d[5].copy(h),this}copy(e){const i=this.planes;for(let s=0;s<6;s++)i[s].copy(e.planes[s]);return this}setFromProjectionMatrix(e,i=La){const s=this.planes,l=e.elements,c=l[0],h=l[1],d=l[2],p=l[3],g=l[4],y=l[5],m=l[6],S=l[7],M=l[8],T=l[9],A=l[10],x=l[11],v=l[12],L=l[13],U=l[14],D=l[15];if(s[0].setComponents(p-c,S-g,x-M,D-v).normalize(),s[1].setComponents(p+c,S+g,x+M,D+v).normalize(),s[2].setComponents(p+h,S+y,x+T,D+L).normalize(),s[3].setComponents(p-h,S-y,x-T,D-L).normalize(),s[4].setComponents(p-d,S-m,x-A,D-U).normalize(),i===La)s[5].setComponents(p+d,S+m,x+A,D+U).normalize();else if(i===Wc)s[5].setComponents(d,m,A,U).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+i);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Qs.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const i=e.geometry;i.boundingSphere===null&&i.computeBoundingSphere(),Qs.copy(i.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Qs)}intersectsSprite(e){return Qs.center.set(0,0,0),Qs.radius=.7071067811865476,Qs.applyMatrix4(e.matrixWorld),this.intersectsSphere(Qs)}intersectsSphere(e){const i=this.planes,s=e.center,l=-e.radius;for(let c=0;c<6;c++)if(i[c].distanceToPoint(s)<l)return!1;return!0}intersectsBox(e){const i=this.planes;for(let s=0;s<6;s++){const l=i[s];if(bc.x=l.normal.x>0?e.max.x:e.min.x,bc.y=l.normal.y>0?e.max.y:e.min.y,bc.z=l.normal.z>0?e.max.z:e.min.z,l.distanceToPoint(bc)<0)return!1}return!0}containsPoint(e){const i=this.planes;for(let s=0;s<6;s++)if(i[s].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function RS(){let o=null,e=!1,i=null,s=null;function l(c,h){i(c,h),s=o.requestAnimationFrame(l)}return{start:function(){e!==!0&&i!==null&&(s=o.requestAnimationFrame(l),e=!0)},stop:function(){o.cancelAnimationFrame(s),e=!1},setAnimationLoop:function(c){i=c},setContext:function(c){o=c}}}function ZT(o){const e=new WeakMap;function i(d,p){const g=d.array,y=d.usage,m=g.byteLength,S=o.createBuffer();o.bindBuffer(p,S),o.bufferData(p,g,y),d.onUploadCallback();let M;if(g instanceof Float32Array)M=o.FLOAT;else if(g instanceof Uint16Array)d.isFloat16BufferAttribute?M=o.HALF_FLOAT:M=o.UNSIGNED_SHORT;else if(g instanceof Int16Array)M=o.SHORT;else if(g instanceof Uint32Array)M=o.UNSIGNED_INT;else if(g instanceof Int32Array)M=o.INT;else if(g instanceof Int8Array)M=o.BYTE;else if(g instanceof Uint8Array)M=o.UNSIGNED_BYTE;else if(g instanceof Uint8ClampedArray)M=o.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+g);return{buffer:S,type:M,bytesPerElement:g.BYTES_PER_ELEMENT,version:d.version,size:m}}function s(d,p,g){const y=p.array,m=p.updateRanges;if(o.bindBuffer(g,d),m.length===0)o.bufferSubData(g,0,y);else{m.sort((M,T)=>M.start-T.start);let S=0;for(let M=1;M<m.length;M++){const T=m[S],A=m[M];A.start<=T.start+T.count+1?T.count=Math.max(T.count,A.start+A.count-T.start):(++S,m[S]=A)}m.length=S+1;for(let M=0,T=m.length;M<T;M++){const A=m[M];o.bufferSubData(g,A.start*y.BYTES_PER_ELEMENT,y,A.start,A.count)}p.clearUpdateRanges()}p.onUploadCallback()}function l(d){return d.isInterleavedBufferAttribute&&(d=d.data),e.get(d)}function c(d){d.isInterleavedBufferAttribute&&(d=d.data);const p=e.get(d);p&&(o.deleteBuffer(p.buffer),e.delete(d))}function h(d,p){if(d.isInterleavedBufferAttribute&&(d=d.data),d.isGLBufferAttribute){const y=e.get(d);(!y||y.version<d.version)&&e.set(d,{buffer:d.buffer,type:d.type,bytesPerElement:d.elementSize,version:d.version});return}const g=e.get(d);if(g===void 0)e.set(d,i(d,p));else if(g.version<d.version){if(g.size!==d.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");s(g.buffer,d,p),g.version=d.version}}return{get:l,remove:c,update:h}}class ef extends Xn{constructor(e=1,i=1,s=1,l=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:i,widthSegments:s,heightSegments:l};const c=e/2,h=i/2,d=Math.floor(s),p=Math.floor(l),g=d+1,y=p+1,m=e/d,S=i/p,M=[],T=[],A=[],x=[];for(let v=0;v<y;v++){const L=v*S-h;for(let U=0;U<g;U++){const D=U*m-c;T.push(D,-L,0),A.push(0,0,1),x.push(U/d),x.push(1-v/p)}}for(let v=0;v<p;v++)for(let L=0;L<d;L++){const U=L+g*v,D=L+g*(v+1),J=L+1+g*(v+1),B=L+1+g*v;M.push(U,D,B),M.push(D,J,B)}this.setIndex(M),this.setAttribute("position",new ti(T,3)),this.setAttribute("normal",new ti(A,3)),this.setAttribute("uv",new ti(x,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ef(e.width,e.height,e.widthSegments,e.heightSegments)}}var KT=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,QT=`#ifdef USE_ALPHAHASH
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
#endif`,JT=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,$T=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,tb=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,eb=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,nb=`#ifdef USE_AOMAP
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
#endif`,ib=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,ab=`#ifdef USE_BATCHING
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
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,sb=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,rb=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,ob=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,lb=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,ub=`#ifdef USE_IRIDESCENCE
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
#endif`,cb=`#ifdef USE_BUMPMAP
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
#endif`,fb=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,hb=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,db=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,pb=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,mb=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,gb=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,_b=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,vb=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,yb=`#define PI 3.141592653589793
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
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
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
} // validated`,Sb=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,xb=`vec3 transformedNormal = objectNormal;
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
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Mb=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Eb=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Tb=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,bb=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Ab="gl_FragColor = linearToOutputTexel( gl_FragColor );",Rb=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Cb=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,wb=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Db=`#ifdef USE_ENVMAP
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
#endif`,Ub=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Nb=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Lb=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Ob=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Pb=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,zb=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Ib=`#ifdef USE_GRADIENTMAP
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
}`,Bb=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Fb=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Hb=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Gb=`uniform bool receiveShadow;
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
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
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
#endif`,Vb=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Xb=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,kb=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Yb=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,qb=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Wb=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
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
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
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
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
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
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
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
#endif`,jb=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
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
		vec3 iridescenceF0;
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
		float v = 0.5 / ( gv + gl );
		return saturate(v);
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
		float roughness = material.clearcoatRoughness;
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
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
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
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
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
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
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
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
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
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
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
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Zb=`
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
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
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
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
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
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Kb=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Qb=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Jb=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,$b=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,t1=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,e1=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,n1=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,i1=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,a1=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,s1=`#if defined( USE_POINTS_UV )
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
#endif`,r1=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,o1=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,l1=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,u1=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,c1=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,f1=`#ifdef USE_MORPHTARGETS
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
#endif`,h1=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,d1=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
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
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,p1=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,m1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,g1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,_1=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,v1=`#ifdef USE_NORMALMAP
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
#endif`,y1=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,S1=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,x1=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,M1=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,E1=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,T1=`vec3 packNormalToRGB( const in vec3 normal ) {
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
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,b1=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,A1=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,R1=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,C1=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,w1=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,D1=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,U1=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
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
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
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
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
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
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,N1=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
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
#endif`,L1=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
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
#endif`,O1=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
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
	#if NUM_POINT_LIGHT_SHADOWS > 0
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
}`,P1=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,z1=`#ifdef USE_SKINNING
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
#endif`,I1=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,B1=`#ifdef USE_SKINNING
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
#endif`,F1=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,H1=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,G1=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,V1=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,X1=`#ifdef USE_TRANSMISSION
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
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,k1=`#ifdef USE_TRANSMISSION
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
#endif`,Y1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,q1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,W1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,j1=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Z1=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,K1=`uniform sampler2D t2D;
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
}`,Q1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,J1=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,$1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,tA=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,eA=`#include <common>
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
}`,nA=`#if DEPTH_PACKING == 3200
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
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,iA=`#define DISTANCE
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
}`,aA=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,sA=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,rA=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,oA=`uniform float scale;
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
}`,lA=`uniform vec3 diffuse;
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
}`,uA=`#include <common>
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
}`,cA=`uniform vec3 diffuse;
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
}`,fA=`#define LAMBERT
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
}`,hA=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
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
}`,dA=`#define MATCAP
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
}`,pA=`#define MATCAP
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
}`,mA=`#define NORMAL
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
}`,gA=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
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
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,_A=`#define PHONG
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
}`,vA=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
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
}`,yA=`#define STANDARD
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
}`,SA=`#define STANDARD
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
#ifdef USE_DISPERSION
	uniform float dispersion;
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
#include <packing>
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
#include <cube_uv_reflection_fragment>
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
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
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
}`,xA=`#define TOON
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
}`,MA=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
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
}`,EA=`uniform float size;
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
}`,TA=`uniform vec3 diffuse;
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
}`,bA=`#include <common>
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
}`,AA=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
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
}`,RA=`uniform float rotation;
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
}`,CA=`uniform vec3 diffuse;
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
}`,ye={alphahash_fragment:KT,alphahash_pars_fragment:QT,alphamap_fragment:JT,alphamap_pars_fragment:$T,alphatest_fragment:tb,alphatest_pars_fragment:eb,aomap_fragment:nb,aomap_pars_fragment:ib,batching_pars_vertex:ab,batching_vertex:sb,begin_vertex:rb,beginnormal_vertex:ob,bsdfs:lb,iridescence_fragment:ub,bumpmap_pars_fragment:cb,clipping_planes_fragment:fb,clipping_planes_pars_fragment:hb,clipping_planes_pars_vertex:db,clipping_planes_vertex:pb,color_fragment:mb,color_pars_fragment:gb,color_pars_vertex:_b,color_vertex:vb,common:yb,cube_uv_reflection_fragment:Sb,defaultnormal_vertex:xb,displacementmap_pars_vertex:Mb,displacementmap_vertex:Eb,emissivemap_fragment:Tb,emissivemap_pars_fragment:bb,colorspace_fragment:Ab,colorspace_pars_fragment:Rb,envmap_fragment:Cb,envmap_common_pars_fragment:wb,envmap_pars_fragment:Db,envmap_pars_vertex:Ub,envmap_physical_pars_fragment:Vb,envmap_vertex:Nb,fog_vertex:Lb,fog_pars_vertex:Ob,fog_fragment:Pb,fog_pars_fragment:zb,gradientmap_pars_fragment:Ib,lightmap_pars_fragment:Bb,lights_lambert_fragment:Fb,lights_lambert_pars_fragment:Hb,lights_pars_begin:Gb,lights_toon_fragment:Xb,lights_toon_pars_fragment:kb,lights_phong_fragment:Yb,lights_phong_pars_fragment:qb,lights_physical_fragment:Wb,lights_physical_pars_fragment:jb,lights_fragment_begin:Zb,lights_fragment_maps:Kb,lights_fragment_end:Qb,logdepthbuf_fragment:Jb,logdepthbuf_pars_fragment:$b,logdepthbuf_pars_vertex:t1,logdepthbuf_vertex:e1,map_fragment:n1,map_pars_fragment:i1,map_particle_fragment:a1,map_particle_pars_fragment:s1,metalnessmap_fragment:r1,metalnessmap_pars_fragment:o1,morphinstance_vertex:l1,morphcolor_vertex:u1,morphnormal_vertex:c1,morphtarget_pars_vertex:f1,morphtarget_vertex:h1,normal_fragment_begin:d1,normal_fragment_maps:p1,normal_pars_fragment:m1,normal_pars_vertex:g1,normal_vertex:_1,normalmap_pars_fragment:v1,clearcoat_normal_fragment_begin:y1,clearcoat_normal_fragment_maps:S1,clearcoat_pars_fragment:x1,iridescence_pars_fragment:M1,opaque_fragment:E1,packing:T1,premultiplied_alpha_fragment:b1,project_vertex:A1,dithering_fragment:R1,dithering_pars_fragment:C1,roughnessmap_fragment:w1,roughnessmap_pars_fragment:D1,shadowmap_pars_fragment:U1,shadowmap_pars_vertex:N1,shadowmap_vertex:L1,shadowmask_pars_fragment:O1,skinbase_vertex:P1,skinning_pars_vertex:z1,skinning_vertex:I1,skinnormal_vertex:B1,specularmap_fragment:F1,specularmap_pars_fragment:H1,tonemapping_fragment:G1,tonemapping_pars_fragment:V1,transmission_fragment:X1,transmission_pars_fragment:k1,uv_pars_fragment:Y1,uv_pars_vertex:q1,uv_vertex:W1,worldpos_vertex:j1,background_vert:Z1,background_frag:K1,backgroundCube_vert:Q1,backgroundCube_frag:J1,cube_vert:$1,cube_frag:tA,depth_vert:eA,depth_frag:nA,distanceRGBA_vert:iA,distanceRGBA_frag:aA,equirect_vert:sA,equirect_frag:rA,linedashed_vert:oA,linedashed_frag:lA,meshbasic_vert:uA,meshbasic_frag:cA,meshlambert_vert:fA,meshlambert_frag:hA,meshmatcap_vert:dA,meshmatcap_frag:pA,meshnormal_vert:mA,meshnormal_frag:gA,meshphong_vert:_A,meshphong_frag:vA,meshphysical_vert:yA,meshphysical_frag:SA,meshtoon_vert:xA,meshtoon_frag:MA,points_vert:EA,points_frag:TA,shadow_vert:bA,shadow_frag:AA,sprite_vert:RA,sprite_frag:CA},Ft={common:{diffuse:{value:new ze(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ve},alphaMap:{value:null},alphaMapTransform:{value:new ve},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ve}},envmap:{envMap:{value:null},envMapRotation:{value:new ve},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ve}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ve}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ve},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ve},normalScale:{value:new Kt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ve},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ve}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ve}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ve}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ze(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new ze(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ve},alphaTest:{value:0},uvTransform:{value:new ve}},sprite:{diffuse:{value:new ze(16777215)},opacity:{value:1},center:{value:new Kt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ve},alphaMap:{value:null},alphaMapTransform:{value:new ve},alphaTest:{value:0}}},la={basic:{uniforms:Jn([Ft.common,Ft.specularmap,Ft.envmap,Ft.aomap,Ft.lightmap,Ft.fog]),vertexShader:ye.meshbasic_vert,fragmentShader:ye.meshbasic_frag},lambert:{uniforms:Jn([Ft.common,Ft.specularmap,Ft.envmap,Ft.aomap,Ft.lightmap,Ft.emissivemap,Ft.bumpmap,Ft.normalmap,Ft.displacementmap,Ft.fog,Ft.lights,{emissive:{value:new ze(0)}}]),vertexShader:ye.meshlambert_vert,fragmentShader:ye.meshlambert_frag},phong:{uniforms:Jn([Ft.common,Ft.specularmap,Ft.envmap,Ft.aomap,Ft.lightmap,Ft.emissivemap,Ft.bumpmap,Ft.normalmap,Ft.displacementmap,Ft.fog,Ft.lights,{emissive:{value:new ze(0)},specular:{value:new ze(1118481)},shininess:{value:30}}]),vertexShader:ye.meshphong_vert,fragmentShader:ye.meshphong_frag},standard:{uniforms:Jn([Ft.common,Ft.envmap,Ft.aomap,Ft.lightmap,Ft.emissivemap,Ft.bumpmap,Ft.normalmap,Ft.displacementmap,Ft.roughnessmap,Ft.metalnessmap,Ft.fog,Ft.lights,{emissive:{value:new ze(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ye.meshphysical_vert,fragmentShader:ye.meshphysical_frag},toon:{uniforms:Jn([Ft.common,Ft.aomap,Ft.lightmap,Ft.emissivemap,Ft.bumpmap,Ft.normalmap,Ft.displacementmap,Ft.gradientmap,Ft.fog,Ft.lights,{emissive:{value:new ze(0)}}]),vertexShader:ye.meshtoon_vert,fragmentShader:ye.meshtoon_frag},matcap:{uniforms:Jn([Ft.common,Ft.bumpmap,Ft.normalmap,Ft.displacementmap,Ft.fog,{matcap:{value:null}}]),vertexShader:ye.meshmatcap_vert,fragmentShader:ye.meshmatcap_frag},points:{uniforms:Jn([Ft.points,Ft.fog]),vertexShader:ye.points_vert,fragmentShader:ye.points_frag},dashed:{uniforms:Jn([Ft.common,Ft.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ye.linedashed_vert,fragmentShader:ye.linedashed_frag},depth:{uniforms:Jn([Ft.common,Ft.displacementmap]),vertexShader:ye.depth_vert,fragmentShader:ye.depth_frag},normal:{uniforms:Jn([Ft.common,Ft.bumpmap,Ft.normalmap,Ft.displacementmap,{opacity:{value:1}}]),vertexShader:ye.meshnormal_vert,fragmentShader:ye.meshnormal_frag},sprite:{uniforms:Jn([Ft.sprite,Ft.fog]),vertexShader:ye.sprite_vert,fragmentShader:ye.sprite_frag},background:{uniforms:{uvTransform:{value:new ve},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ye.background_vert,fragmentShader:ye.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ve}},vertexShader:ye.backgroundCube_vert,fragmentShader:ye.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ye.cube_vert,fragmentShader:ye.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ye.equirect_vert,fragmentShader:ye.equirect_frag},distanceRGBA:{uniforms:Jn([Ft.common,Ft.displacementmap,{referencePosition:{value:new X},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ye.distanceRGBA_vert,fragmentShader:ye.distanceRGBA_frag},shadow:{uniforms:Jn([Ft.lights,Ft.fog,{color:{value:new ze(0)},opacity:{value:1}}]),vertexShader:ye.shadow_vert,fragmentShader:ye.shadow_frag}};la.physical={uniforms:Jn([la.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ve},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ve},clearcoatNormalScale:{value:new Kt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ve},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ve},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ve},sheen:{value:0},sheenColor:{value:new ze(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ve},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ve},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ve},transmissionSamplerSize:{value:new Kt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ve},attenuationDistance:{value:0},attenuationColor:{value:new ze(0)},specularColor:{value:new ze(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ve},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ve},anisotropyVector:{value:new Kt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ve}}]),vertexShader:ye.meshphysical_vert,fragmentShader:ye.meshphysical_frag};const Ac={r:0,b:0,g:0},Js=new Ia,wA=new tn;function DA(o,e,i,s,l,c,h){const d=new ze(0);let p=c===!0?0:1,g,y,m=null,S=0,M=null;function T(L){let U=L.isScene===!0?L.background:null;return U&&U.isTexture&&(U=(L.backgroundBlurriness>0?i:e).get(U)),U}function A(L){let U=!1;const D=T(L);D===null?v(d,p):D&&D.isColor&&(v(D,1),U=!0);const J=o.xr.getEnvironmentBlendMode();J==="additive"?s.buffers.color.setClear(0,0,0,1,h):J==="alpha-blend"&&s.buffers.color.setClear(0,0,0,0,h),(o.autoClear||U)&&(s.buffers.depth.setTest(!0),s.buffers.depth.setMask(!0),s.buffers.color.setMask(!0),o.clear(o.autoClearColor,o.autoClearDepth,o.autoClearStencil))}function x(L,U){const D=T(U);D&&(D.isCubeTexture||D.mapping===$c)?(y===void 0&&(y=new ui(new Hl(1,1,1),new As({name:"BackgroundCubeMaterial",uniforms:Ao(la.backgroundCube.uniforms),vertexShader:la.backgroundCube.vertexShader,fragmentShader:la.backgroundCube.fragmentShader,side:ci,depthTest:!1,depthWrite:!1,fog:!1})),y.geometry.deleteAttribute("normal"),y.geometry.deleteAttribute("uv"),y.onBeforeRender=function(J,B,z){this.matrixWorld.copyPosition(z.matrixWorld)},Object.defineProperty(y.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),l.update(y)),Js.copy(U.backgroundRotation),Js.x*=-1,Js.y*=-1,Js.z*=-1,D.isCubeTexture&&D.isRenderTargetTexture===!1&&(Js.y*=-1,Js.z*=-1),y.material.uniforms.envMap.value=D,y.material.uniforms.flipEnvMap.value=D.isCubeTexture&&D.isRenderTargetTexture===!1?-1:1,y.material.uniforms.backgroundBlurriness.value=U.backgroundBlurriness,y.material.uniforms.backgroundIntensity.value=U.backgroundIntensity,y.material.uniforms.backgroundRotation.value.setFromMatrix4(wA.makeRotationFromEuler(Js)),y.material.toneMapped=Oe.getTransfer(D.colorSpace)!==qe,(m!==D||S!==D.version||M!==o.toneMapping)&&(y.material.needsUpdate=!0,m=D,S=D.version,M=o.toneMapping),y.layers.enableAll(),L.unshift(y,y.geometry,y.material,0,0,null)):D&&D.isTexture&&(g===void 0&&(g=new ui(new ef(2,2),new As({name:"BackgroundMaterial",uniforms:Ao(la.background.uniforms),vertexShader:la.background.vertexShader,fragmentShader:la.background.fragmentShader,side:bs,depthTest:!1,depthWrite:!1,fog:!1})),g.geometry.deleteAttribute("normal"),Object.defineProperty(g.material,"map",{get:function(){return this.uniforms.t2D.value}}),l.update(g)),g.material.uniforms.t2D.value=D,g.material.uniforms.backgroundIntensity.value=U.backgroundIntensity,g.material.toneMapped=Oe.getTransfer(D.colorSpace)!==qe,D.matrixAutoUpdate===!0&&D.updateMatrix(),g.material.uniforms.uvTransform.value.copy(D.matrix),(m!==D||S!==D.version||M!==o.toneMapping)&&(g.material.needsUpdate=!0,m=D,S=D.version,M=o.toneMapping),g.layers.enableAll(),L.unshift(g,g.geometry,g.material,0,0,null))}function v(L,U){L.getRGB(Ac,ES(o)),s.buffers.color.setClear(Ac.r,Ac.g,Ac.b,U,h)}return{getClearColor:function(){return d},setClearColor:function(L,U=1){d.set(L),p=U,v(d,p)},getClearAlpha:function(){return p},setClearAlpha:function(L){p=L,v(d,p)},render:A,addToRenderList:x}}function UA(o,e){const i=o.getParameter(o.MAX_VERTEX_ATTRIBS),s={},l=S(null);let c=l,h=!1;function d(w,H,it,$,_t){let ft=!1;const k=m($,it,H);c!==k&&(c=k,g(c.object)),ft=M(w,$,it,_t),ft&&T(w,$,it,_t),_t!==null&&e.update(_t,o.ELEMENT_ARRAY_BUFFER),(ft||h)&&(h=!1,D(w,H,it,$),_t!==null&&o.bindBuffer(o.ELEMENT_ARRAY_BUFFER,e.get(_t).buffer))}function p(){return o.createVertexArray()}function g(w){return o.bindVertexArray(w)}function y(w){return o.deleteVertexArray(w)}function m(w,H,it){const $=it.wireframe===!0;let _t=s[w.id];_t===void 0&&(_t={},s[w.id]=_t);let ft=_t[H.id];ft===void 0&&(ft={},_t[H.id]=ft);let k=ft[$];return k===void 0&&(k=S(p()),ft[$]=k),k}function S(w){const H=[],it=[],$=[];for(let _t=0;_t<i;_t++)H[_t]=0,it[_t]=0,$[_t]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:H,enabledAttributes:it,attributeDivisors:$,object:w,attributes:{},index:null}}function M(w,H,it,$){const _t=c.attributes,ft=H.attributes;let k=0;const st=it.getAttributes();for(const Y in st)if(st[Y].location>=0){const dt=_t[Y];let Pt=ft[Y];if(Pt===void 0&&(Y==="instanceMatrix"&&w.instanceMatrix&&(Pt=w.instanceMatrix),Y==="instanceColor"&&w.instanceColor&&(Pt=w.instanceColor)),dt===void 0||dt.attribute!==Pt||Pt&&dt.data!==Pt.data)return!0;k++}return c.attributesNum!==k||c.index!==$}function T(w,H,it,$){const _t={},ft=H.attributes;let k=0;const st=it.getAttributes();for(const Y in st)if(st[Y].location>=0){let dt=ft[Y];dt===void 0&&(Y==="instanceMatrix"&&w.instanceMatrix&&(dt=w.instanceMatrix),Y==="instanceColor"&&w.instanceColor&&(dt=w.instanceColor));const Pt={};Pt.attribute=dt,dt&&dt.data&&(Pt.data=dt.data),_t[Y]=Pt,k++}c.attributes=_t,c.attributesNum=k,c.index=$}function A(){const w=c.newAttributes;for(let H=0,it=w.length;H<it;H++)w[H]=0}function x(w){v(w,0)}function v(w,H){const it=c.newAttributes,$=c.enabledAttributes,_t=c.attributeDivisors;it[w]=1,$[w]===0&&(o.enableVertexAttribArray(w),$[w]=1),_t[w]!==H&&(o.vertexAttribDivisor(w,H),_t[w]=H)}function L(){const w=c.newAttributes,H=c.enabledAttributes;for(let it=0,$=H.length;it<$;it++)H[it]!==w[it]&&(o.disableVertexAttribArray(it),H[it]=0)}function U(w,H,it,$,_t,ft,k){k===!0?o.vertexAttribIPointer(w,H,it,_t,ft):o.vertexAttribPointer(w,H,it,$,_t,ft)}function D(w,H,it,$){A();const _t=$.attributes,ft=it.getAttributes(),k=H.defaultAttributeValues;for(const st in ft){const Y=ft[st];if(Y.location>=0){let ht=_t[st];if(ht===void 0&&(st==="instanceMatrix"&&w.instanceMatrix&&(ht=w.instanceMatrix),st==="instanceColor"&&w.instanceColor&&(ht=w.instanceColor)),ht!==void 0){const dt=ht.normalized,Pt=ht.itemSize,Jt=e.get(ht);if(Jt===void 0)continue;const ue=Jt.buffer,C=Jt.type,P=Jt.bytesPerElement,lt=C===o.INT||C===o.UNSIGNED_INT||ht.gpuType===hm;if(ht.isInterleavedBufferAttribute){const at=ht.data,Et=at.stride,wt=ht.offset;if(at.isInstancedInterleavedBuffer){for(let Dt=0;Dt<Y.locationSize;Dt++)v(Y.location+Dt,at.meshPerAttribute);w.isInstancedMesh!==!0&&$._maxInstanceCount===void 0&&($._maxInstanceCount=at.meshPerAttribute*at.count)}else for(let Dt=0;Dt<Y.locationSize;Dt++)x(Y.location+Dt);o.bindBuffer(o.ARRAY_BUFFER,ue);for(let Dt=0;Dt<Y.locationSize;Dt++)U(Y.location+Dt,Pt/Y.locationSize,C,dt,Et*P,(wt+Pt/Y.locationSize*Dt)*P,lt)}else{if(ht.isInstancedBufferAttribute){for(let at=0;at<Y.locationSize;at++)v(Y.location+at,ht.meshPerAttribute);w.isInstancedMesh!==!0&&$._maxInstanceCount===void 0&&($._maxInstanceCount=ht.meshPerAttribute*ht.count)}else for(let at=0;at<Y.locationSize;at++)x(Y.location+at);o.bindBuffer(o.ARRAY_BUFFER,ue);for(let at=0;at<Y.locationSize;at++)U(Y.location+at,Pt/Y.locationSize,C,dt,Pt*P,Pt/Y.locationSize*at*P,lt)}}else if(k!==void 0){const dt=k[st];if(dt!==void 0)switch(dt.length){case 2:o.vertexAttrib2fv(Y.location,dt);break;case 3:o.vertexAttrib3fv(Y.location,dt);break;case 4:o.vertexAttrib4fv(Y.location,dt);break;default:o.vertexAttrib1fv(Y.location,dt)}}}}L()}function J(){F();for(const w in s){const H=s[w];for(const it in H){const $=H[it];for(const _t in $)y($[_t].object),delete $[_t];delete H[it]}delete s[w]}}function B(w){if(s[w.id]===void 0)return;const H=s[w.id];for(const it in H){const $=H[it];for(const _t in $)y($[_t].object),delete $[_t];delete H[it]}delete s[w.id]}function z(w){for(const H in s){const it=s[H];if(it[w.id]===void 0)continue;const $=it[w.id];for(const _t in $)y($[_t].object),delete $[_t];delete it[w.id]}}function F(){N(),h=!0,c!==l&&(c=l,g(c.object))}function N(){l.geometry=null,l.program=null,l.wireframe=!1}return{setup:d,reset:F,resetDefaultState:N,dispose:J,releaseStatesOfGeometry:B,releaseStatesOfProgram:z,initAttributes:A,enableAttribute:x,disableUnusedAttributes:L}}function NA(o,e,i){let s;function l(g){s=g}function c(g,y){o.drawArrays(s,g,y),i.update(y,s,1)}function h(g,y,m){m!==0&&(o.drawArraysInstanced(s,g,y,m),i.update(y,s,m))}function d(g,y,m){if(m===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(s,g,0,y,0,m);let M=0;for(let T=0;T<m;T++)M+=y[T];i.update(M,s,1)}function p(g,y,m,S){if(m===0)return;const M=e.get("WEBGL_multi_draw");if(M===null)for(let T=0;T<g.length;T++)h(g[T],y[T],S[T]);else{M.multiDrawArraysInstancedWEBGL(s,g,0,y,0,S,0,m);let T=0;for(let A=0;A<m;A++)T+=y[A]*S[A];i.update(T,s,1)}}this.setMode=l,this.render=c,this.renderInstances=h,this.renderMultiDraw=d,this.renderMultiDrawInstances=p}function LA(o,e,i,s){let l;function c(){if(l!==void 0)return l;if(e.has("EXT_texture_filter_anisotropic")===!0){const z=e.get("EXT_texture_filter_anisotropic");l=o.getParameter(z.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else l=0;return l}function h(z){return!(z!==ji&&s.convert(z)!==o.getParameter(o.IMPLEMENTATION_COLOR_READ_FORMAT))}function d(z){const F=z===Il&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(z!==za&&s.convert(z)!==o.getParameter(o.IMPLEMENTATION_COLOR_READ_TYPE)&&z!==Na&&!F)}function p(z){if(z==="highp"){if(o.getShaderPrecisionFormat(o.VERTEX_SHADER,o.HIGH_FLOAT).precision>0&&o.getShaderPrecisionFormat(o.FRAGMENT_SHADER,o.HIGH_FLOAT).precision>0)return"highp";z="mediump"}return z==="mediump"&&o.getShaderPrecisionFormat(o.VERTEX_SHADER,o.MEDIUM_FLOAT).precision>0&&o.getShaderPrecisionFormat(o.FRAGMENT_SHADER,o.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let g=i.precision!==void 0?i.precision:"highp";const y=p(g);y!==g&&(console.warn("THREE.WebGLRenderer:",g,"not supported, using",y,"instead."),g=y);const m=i.logarithmicDepthBuffer===!0,S=i.reverseDepthBuffer===!0&&e.has("EXT_clip_control"),M=o.getParameter(o.MAX_TEXTURE_IMAGE_UNITS),T=o.getParameter(o.MAX_VERTEX_TEXTURE_IMAGE_UNITS),A=o.getParameter(o.MAX_TEXTURE_SIZE),x=o.getParameter(o.MAX_CUBE_MAP_TEXTURE_SIZE),v=o.getParameter(o.MAX_VERTEX_ATTRIBS),L=o.getParameter(o.MAX_VERTEX_UNIFORM_VECTORS),U=o.getParameter(o.MAX_VARYING_VECTORS),D=o.getParameter(o.MAX_FRAGMENT_UNIFORM_VECTORS),J=T>0,B=o.getParameter(o.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:c,getMaxPrecision:p,textureFormatReadable:h,textureTypeReadable:d,precision:g,logarithmicDepthBuffer:m,reverseDepthBuffer:S,maxTextures:M,maxVertexTextures:T,maxTextureSize:A,maxCubemapSize:x,maxAttributes:v,maxVertexUniforms:L,maxVaryings:U,maxFragmentUniforms:D,vertexTextures:J,maxSamples:B}}function OA(o){const e=this;let i=null,s=0,l=!1,c=!1;const h=new Ss,d=new ve,p={value:null,needsUpdate:!1};this.uniform=p,this.numPlanes=0,this.numIntersection=0,this.init=function(m,S){const M=m.length!==0||S||s!==0||l;return l=S,s=m.length,M},this.beginShadows=function(){c=!0,y(null)},this.endShadows=function(){c=!1},this.setGlobalState=function(m,S){i=y(m,S,0)},this.setState=function(m,S,M){const T=m.clippingPlanes,A=m.clipIntersection,x=m.clipShadows,v=o.get(m);if(!l||T===null||T.length===0||c&&!x)c?y(null):g();else{const L=c?0:s,U=L*4;let D=v.clippingState||null;p.value=D,D=y(T,S,U,M);for(let J=0;J!==U;++J)D[J]=i[J];v.clippingState=D,this.numIntersection=A?this.numPlanes:0,this.numPlanes+=L}};function g(){p.value!==i&&(p.value=i,p.needsUpdate=s>0),e.numPlanes=s,e.numIntersection=0}function y(m,S,M,T){const A=m!==null?m.length:0;let x=null;if(A!==0){if(x=p.value,T!==!0||x===null){const v=M+A*4,L=S.matrixWorldInverse;d.getNormalMatrix(L),(x===null||x.length<v)&&(x=new Float32Array(v));for(let U=0,D=M;U!==A;++U,D+=4)h.copy(m[U]).applyMatrix4(L,d),h.normal.toArray(x,D),x[D+3]=h.constant}p.value=x,p.needsUpdate=!0}return e.numPlanes=A,e.numIntersection=0,x}}function PA(o){let e=new WeakMap;function i(h,d){return d===bp?h.mapping=Mo:d===Ap&&(h.mapping=Eo),h}function s(h){if(h&&h.isTexture){const d=h.mapping;if(d===bp||d===Ap)if(e.has(h)){const p=e.get(h).texture;return i(p,h.mapping)}else{const p=h.image;if(p&&p.height>0){const g=new qT(p.height);return g.fromEquirectangularTexture(o,h),e.set(h,g),h.addEventListener("dispose",l),i(g.texture,h.mapping)}else return null}}return h}function l(h){const d=h.target;d.removeEventListener("dispose",l);const p=e.get(d);p!==void 0&&(e.delete(d),p.dispose())}function c(){e=new WeakMap}return{get:s,dispose:c}}class zA extends TS{constructor(e=-1,i=1,s=1,l=-1,c=.1,h=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=i,this.top=s,this.bottom=l,this.near=c,this.far=h,this.updateProjectionMatrix()}copy(e,i){return super.copy(e,i),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,i,s,l,c,h){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=i,this.view.offsetX=s,this.view.offsetY=l,this.view.width=c,this.view.height=h,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),i=(this.top-this.bottom)/(2*this.zoom),s=(this.right+this.left)/2,l=(this.top+this.bottom)/2;let c=s-e,h=s+e,d=l+i,p=l-i;if(this.view!==null&&this.view.enabled){const g=(this.right-this.left)/this.view.fullWidth/this.zoom,y=(this.top-this.bottom)/this.view.fullHeight/this.zoom;c+=g*this.view.offsetX,h=c+g*this.view.width,d-=y*this.view.offsetY,p=d-y*this.view.height}this.projectionMatrix.makeOrthographic(c,h,d,p,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const i=super.toJSON(e);return i.object.zoom=this.zoom,i.object.left=this.left,i.object.right=this.right,i.object.top=this.top,i.object.bottom=this.bottom,i.object.near=this.near,i.object.far=this.far,this.view!==null&&(i.object.view=Object.assign({},this.view)),i}}const go=4,dy=[.125,.215,.35,.446,.526,.582],nr=20,np=new zA,py=new ze;let ip=null,ap=0,sp=0,rp=!1;const tr=(1+Math.sqrt(5))/2,uo=1/tr,my=[new X(-tr,uo,0),new X(tr,uo,0),new X(-uo,0,tr),new X(uo,0,tr),new X(0,tr,-uo),new X(0,tr,uo),new X(-1,1,-1),new X(1,1,-1),new X(-1,1,1),new X(1,1,1)];class gy{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,i=0,s=.1,l=100){ip=this._renderer.getRenderTarget(),ap=this._renderer.getActiveCubeFace(),sp=this._renderer.getActiveMipmapLevel(),rp=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const c=this._allocateTargets();return c.depthBuffer=!0,this._sceneToCubeUV(e,s,l,c),i>0&&this._blur(c,0,0,i),this._applyPMREM(c),this._cleanup(c),c}fromEquirectangular(e,i=null){return this._fromTexture(e,i)}fromCubemap(e,i=null){return this._fromTexture(e,i)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=yy(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=vy(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(ip,ap,sp),this._renderer.xr.enabled=rp,e.scissorTest=!1,Rc(e,0,0,e.width,e.height)}_fromTexture(e,i){e.mapping===Mo||e.mapping===Eo?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),ip=this._renderer.getRenderTarget(),ap=this._renderer.getActiveCubeFace(),sp=this._renderer.getActiveMipmapLevel(),rp=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const s=i||this._allocateTargets();return this._textureToCubeUV(e,s),this._applyPMREM(s),this._cleanup(s),s}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),i=4*this._cubeSize,s={magFilter:ca,minFilter:ca,generateMipmaps:!1,type:Il,format:ji,colorSpace:Co,depthBuffer:!1},l=_y(e,i,s);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==i){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=_y(e,i,s);const{_lodMax:c}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=IA(c)),this._blurMaterial=BA(c,e,i)}return l}_compileMaterial(e){const i=new ui(this._lodPlanes[0],e);this._renderer.compile(i,np)}_sceneToCubeUV(e,i,s,l){const d=new Ii(90,1,i,s),p=[1,-1,1,1,1,1],g=[1,1,1,-1,-1,-1],y=this._renderer,m=y.autoClear,S=y.toneMapping;y.getClearColor(py),y.toneMapping=Es,y.autoClear=!1;const M=new ys({name:"PMREM.Background",side:ci,depthWrite:!1,depthTest:!1}),T=new ui(new Hl,M);let A=!1;const x=e.background;x?x.isColor&&(M.color.copy(x),e.background=null,A=!0):(M.color.copy(py),A=!0);for(let v=0;v<6;v++){const L=v%3;L===0?(d.up.set(0,p[v],0),d.lookAt(g[v],0,0)):L===1?(d.up.set(0,0,p[v]),d.lookAt(0,g[v],0)):(d.up.set(0,p[v],0),d.lookAt(0,0,g[v]));const U=this._cubeSize;Rc(l,L*U,v>2?U:0,U,U),y.setRenderTarget(l),A&&y.render(T,d),y.render(e,d)}T.geometry.dispose(),T.material.dispose(),y.toneMapping=S,y.autoClear=m,e.background=x}_textureToCubeUV(e,i){const s=this._renderer,l=e.mapping===Mo||e.mapping===Eo;l?(this._cubemapMaterial===null&&(this._cubemapMaterial=yy()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=vy());const c=l?this._cubemapMaterial:this._equirectMaterial,h=new ui(this._lodPlanes[0],c),d=c.uniforms;d.envMap.value=e;const p=this._cubeSize;Rc(i,0,0,3*p,2*p),s.setRenderTarget(i),s.render(h,np)}_applyPMREM(e){const i=this._renderer,s=i.autoClear;i.autoClear=!1;const l=this._lodPlanes.length;for(let c=1;c<l;c++){const h=Math.sqrt(this._sigmas[c]*this._sigmas[c]-this._sigmas[c-1]*this._sigmas[c-1]),d=my[(l-c-1)%my.length];this._blur(e,c-1,c,h,d)}i.autoClear=s}_blur(e,i,s,l,c){const h=this._pingPongRenderTarget;this._halfBlur(e,h,i,s,l,"latitudinal",c),this._halfBlur(h,e,s,s,l,"longitudinal",c)}_halfBlur(e,i,s,l,c,h,d){const p=this._renderer,g=this._blurMaterial;h!=="latitudinal"&&h!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const y=3,m=new ui(this._lodPlanes[l],g),S=g.uniforms,M=this._sizeLods[s]-1,T=isFinite(c)?Math.PI/(2*M):2*Math.PI/(2*nr-1),A=c/T,x=isFinite(c)?1+Math.floor(y*A):nr;x>nr&&console.warn(`sigmaRadians, ${c}, is too large and will clip, as it requested ${x} samples when the maximum is set to ${nr}`);const v=[];let L=0;for(let z=0;z<nr;++z){const F=z/A,N=Math.exp(-F*F/2);v.push(N),z===0?L+=N:z<x&&(L+=2*N)}for(let z=0;z<v.length;z++)v[z]=v[z]/L;S.envMap.value=e.texture,S.samples.value=x,S.weights.value=v,S.latitudinal.value=h==="latitudinal",d&&(S.poleAxis.value=d);const{_lodMax:U}=this;S.dTheta.value=T,S.mipInt.value=U-s;const D=this._sizeLods[l],J=3*D*(l>U-go?l-U+go:0),B=4*(this._cubeSize-D);Rc(i,J,B,3*D,2*D),p.setRenderTarget(i),p.render(m,np)}}function IA(o){const e=[],i=[],s=[];let l=o;const c=o-go+1+dy.length;for(let h=0;h<c;h++){const d=Math.pow(2,l);i.push(d);let p=1/d;h>o-go?p=dy[h-o+go-1]:h===0&&(p=0),s.push(p);const g=1/(d-2),y=-g,m=1+g,S=[y,y,m,y,m,m,y,y,m,m,y,m],M=6,T=6,A=3,x=2,v=1,L=new Float32Array(A*T*M),U=new Float32Array(x*T*M),D=new Float32Array(v*T*M);for(let B=0;B<M;B++){const z=B%3*2/3-1,F=B>2?0:-1,N=[z,F,0,z+2/3,F,0,z+2/3,F+1,0,z,F,0,z+2/3,F+1,0,z,F+1,0];L.set(N,A*T*B),U.set(S,x*T*B);const w=[B,B,B,B,B,B];D.set(w,v*T*B)}const J=new Xn;J.setAttribute("position",new Vn(L,A)),J.setAttribute("uv",new Vn(U,x)),J.setAttribute("faceIndex",new Vn(D,v)),e.push(J),l>go&&l--}return{lodPlanes:e,sizeLods:i,sigmas:s}}function _y(o,e,i){const s=new or(o,e,i);return s.texture.mapping=$c,s.texture.name="PMREM.cubeUv",s.scissorTest=!0,s}function Rc(o,e,i,s,l){o.viewport.set(e,i,s,l),o.scissor.set(e,i,s,l)}function BA(o,e,i){const s=new Float32Array(nr),l=new X(0,1,0);return new As({name:"SphericalGaussianBlur",defines:{n:nr,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/i,CUBEUV_MAX_MIP:`${o}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:s},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:l}},vertexShader:ym(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Ms,depthTest:!1,depthWrite:!1})}function vy(){return new As({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:ym(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Ms,depthTest:!1,depthWrite:!1})}function yy(){return new As({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:ym(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Ms,depthTest:!1,depthWrite:!1})}function ym(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function FA(o){let e=new WeakMap,i=null;function s(d){if(d&&d.isTexture){const p=d.mapping,g=p===bp||p===Ap,y=p===Mo||p===Eo;if(g||y){let m=e.get(d);const S=m!==void 0?m.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==S)return i===null&&(i=new gy(o)),m=g?i.fromEquirectangular(d,m):i.fromCubemap(d,m),m.texture.pmremVersion=d.pmremVersion,e.set(d,m),m.texture;if(m!==void 0)return m.texture;{const M=d.image;return g&&M&&M.height>0||y&&M&&l(M)?(i===null&&(i=new gy(o)),m=g?i.fromEquirectangular(d):i.fromCubemap(d),m.texture.pmremVersion=d.pmremVersion,e.set(d,m),d.addEventListener("dispose",c),m.texture):null}}}return d}function l(d){let p=0;const g=6;for(let y=0;y<g;y++)d[y]!==void 0&&p++;return p===g}function c(d){const p=d.target;p.removeEventListener("dispose",c);const g=e.get(p);g!==void 0&&(e.delete(p),g.dispose())}function h(){e=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:h}}function HA(o){const e={};function i(s){if(e[s]!==void 0)return e[s];let l;switch(s){case"WEBGL_depth_texture":l=o.getExtension("WEBGL_depth_texture")||o.getExtension("MOZ_WEBGL_depth_texture")||o.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":l=o.getExtension("EXT_texture_filter_anisotropic")||o.getExtension("MOZ_EXT_texture_filter_anisotropic")||o.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":l=o.getExtension("WEBGL_compressed_texture_s3tc")||o.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||o.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":l=o.getExtension("WEBGL_compressed_texture_pvrtc")||o.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:l=o.getExtension(s)}return e[s]=l,l}return{has:function(s){return i(s)!==null},init:function(){i("EXT_color_buffer_float"),i("WEBGL_clip_cull_distance"),i("OES_texture_float_linear"),i("EXT_color_buffer_half_float"),i("WEBGL_multisampled_render_to_texture"),i("WEBGL_render_shared_exponent")},get:function(s){const l=i(s);return l===null&&Dl("THREE.WebGLRenderer: "+s+" extension not supported."),l}}}function GA(o,e,i,s){const l={},c=new WeakMap;function h(m){const S=m.target;S.index!==null&&e.remove(S.index);for(const T in S.attributes)e.remove(S.attributes[T]);for(const T in S.morphAttributes){const A=S.morphAttributes[T];for(let x=0,v=A.length;x<v;x++)e.remove(A[x])}S.removeEventListener("dispose",h),delete l[S.id];const M=c.get(S);M&&(e.remove(M),c.delete(S)),s.releaseStatesOfGeometry(S),S.isInstancedBufferGeometry===!0&&delete S._maxInstanceCount,i.memory.geometries--}function d(m,S){return l[S.id]===!0||(S.addEventListener("dispose",h),l[S.id]=!0,i.memory.geometries++),S}function p(m){const S=m.attributes;for(const T in S)e.update(S[T],o.ARRAY_BUFFER);const M=m.morphAttributes;for(const T in M){const A=M[T];for(let x=0,v=A.length;x<v;x++)e.update(A[x],o.ARRAY_BUFFER)}}function g(m){const S=[],M=m.index,T=m.attributes.position;let A=0;if(M!==null){const L=M.array;A=M.version;for(let U=0,D=L.length;U<D;U+=3){const J=L[U+0],B=L[U+1],z=L[U+2];S.push(J,B,B,z,z,J)}}else if(T!==void 0){const L=T.array;A=T.version;for(let U=0,D=L.length/3-1;U<D;U+=3){const J=U+0,B=U+1,z=U+2;S.push(J,B,B,z,z,J)}}else return;const x=new(_S(S)?MS:xS)(S,1);x.version=A;const v=c.get(m);v&&e.remove(v),c.set(m,x)}function y(m){const S=c.get(m);if(S){const M=m.index;M!==null&&S.version<M.version&&g(m)}else g(m);return c.get(m)}return{get:d,update:p,getWireframeAttribute:y}}function VA(o,e,i){let s;function l(S){s=S}let c,h;function d(S){c=S.type,h=S.bytesPerElement}function p(S,M){o.drawElements(s,M,c,S*h),i.update(M,s,1)}function g(S,M,T){T!==0&&(o.drawElementsInstanced(s,M,c,S*h,T),i.update(M,s,T))}function y(S,M,T){if(T===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(s,M,0,c,S,0,T);let x=0;for(let v=0;v<T;v++)x+=M[v];i.update(x,s,1)}function m(S,M,T,A){if(T===0)return;const x=e.get("WEBGL_multi_draw");if(x===null)for(let v=0;v<S.length;v++)g(S[v]/h,M[v],A[v]);else{x.multiDrawElementsInstancedWEBGL(s,M,0,c,S,0,A,0,T);let v=0;for(let L=0;L<T;L++)v+=M[L]*A[L];i.update(v,s,1)}}this.setMode=l,this.setIndex=d,this.render=p,this.renderInstances=g,this.renderMultiDraw=y,this.renderMultiDrawInstances=m}function XA(o){const e={geometries:0,textures:0},i={frame:0,calls:0,triangles:0,points:0,lines:0};function s(c,h,d){switch(i.calls++,h){case o.TRIANGLES:i.triangles+=d*(c/3);break;case o.LINES:i.lines+=d*(c/2);break;case o.LINE_STRIP:i.lines+=d*(c-1);break;case o.LINE_LOOP:i.lines+=d*c;break;case o.POINTS:i.points+=d*c;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",h);break}}function l(){i.calls=0,i.triangles=0,i.points=0,i.lines=0}return{memory:e,render:i,programs:null,autoReset:!0,reset:l,update:s}}function kA(o,e,i){const s=new WeakMap,l=new fn;function c(h,d,p){const g=h.morphTargetInfluences,y=d.morphAttributes.position||d.morphAttributes.normal||d.morphAttributes.color,m=y!==void 0?y.length:0;let S=s.get(d);if(S===void 0||S.count!==m){let w=function(){F.dispose(),s.delete(d),d.removeEventListener("dispose",w)};var M=w;S!==void 0&&S.texture.dispose();const T=d.morphAttributes.position!==void 0,A=d.morphAttributes.normal!==void 0,x=d.morphAttributes.color!==void 0,v=d.morphAttributes.position||[],L=d.morphAttributes.normal||[],U=d.morphAttributes.color||[];let D=0;T===!0&&(D=1),A===!0&&(D=2),x===!0&&(D=3);let J=d.attributes.position.count*D,B=1;J>e.maxTextureSize&&(B=Math.ceil(J/e.maxTextureSize),J=e.maxTextureSize);const z=new Float32Array(J*B*4*m),F=new yS(z,J,B,m);F.type=Na,F.needsUpdate=!0;const N=D*4;for(let H=0;H<m;H++){const it=v[H],$=L[H],_t=U[H],ft=J*B*4*H;for(let k=0;k<it.count;k++){const st=k*N;T===!0&&(l.fromBufferAttribute(it,k),z[ft+st+0]=l.x,z[ft+st+1]=l.y,z[ft+st+2]=l.z,z[ft+st+3]=0),A===!0&&(l.fromBufferAttribute($,k),z[ft+st+4]=l.x,z[ft+st+5]=l.y,z[ft+st+6]=l.z,z[ft+st+7]=0),x===!0&&(l.fromBufferAttribute(_t,k),z[ft+st+8]=l.x,z[ft+st+9]=l.y,z[ft+st+10]=l.z,z[ft+st+11]=_t.itemSize===4?l.w:1)}}S={count:m,texture:F,size:new Kt(J,B)},s.set(d,S),d.addEventListener("dispose",w)}if(h.isInstancedMesh===!0&&h.morphTexture!==null)p.getUniforms().setValue(o,"morphTexture",h.morphTexture,i);else{let T=0;for(let x=0;x<g.length;x++)T+=g[x];const A=d.morphTargetsRelative?1:1-T;p.getUniforms().setValue(o,"morphTargetBaseInfluence",A),p.getUniforms().setValue(o,"morphTargetInfluences",g)}p.getUniforms().setValue(o,"morphTargetsTexture",S.texture,i),p.getUniforms().setValue(o,"morphTargetsTextureSize",S.size)}return{update:c}}function YA(o,e,i,s){let l=new WeakMap;function c(p){const g=s.render.frame,y=p.geometry,m=e.get(p,y);if(l.get(m)!==g&&(e.update(m),l.set(m,g)),p.isInstancedMesh&&(p.hasEventListener("dispose",d)===!1&&p.addEventListener("dispose",d),l.get(p)!==g&&(i.update(p.instanceMatrix,o.ARRAY_BUFFER),p.instanceColor!==null&&i.update(p.instanceColor,o.ARRAY_BUFFER),l.set(p,g))),p.isSkinnedMesh){const S=p.skeleton;l.get(S)!==g&&(S.update(),l.set(S,g))}return m}function h(){l=new WeakMap}function d(p){const g=p.target;g.removeEventListener("dispose",d),i.remove(g.instanceMatrix),g.instanceColor!==null&&i.remove(g.instanceColor)}return{update:c,dispose:h}}class CS extends $n{constructor(e,i,s,l,c,h,d,p,g,y=yo){if(y!==yo&&y!==bo)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");s===void 0&&y===yo&&(s=rr),s===void 0&&y===bo&&(s=To),super(null,l,c,h,d,p,y,s,g),this.isDepthTexture=!0,this.image={width:e,height:i},this.magFilter=d!==void 0?d:Zi,this.minFilter=p!==void 0?p:Zi,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){const i=super.toJSON(e);return this.compareFunction!==null&&(i.compareFunction=this.compareFunction),i}}const wS=new $n,Sy=new CS(1,1),DS=new yS,US=new DT,NS=new bS,xy=[],My=[],Ey=new Float32Array(16),Ty=new Float32Array(9),by=new Float32Array(4);function Do(o,e,i){const s=o[0];if(s<=0||s>0)return o;const l=e*i;let c=xy[l];if(c===void 0&&(c=new Float32Array(l),xy[l]=c),e!==0){s.toArray(c,0);for(let h=1,d=0;h!==e;++h)d+=i,o[h].toArray(c,d)}return c}function En(o,e){if(o.length!==e.length)return!1;for(let i=0,s=o.length;i<s;i++)if(o[i]!==e[i])return!1;return!0}function Tn(o,e){for(let i=0,s=e.length;i<s;i++)o[i]=e[i]}function nf(o,e){let i=My[e];i===void 0&&(i=new Int32Array(e),My[e]=i);for(let s=0;s!==e;++s)i[s]=o.allocateTextureUnit();return i}function qA(o,e){const i=this.cache;i[0]!==e&&(o.uniform1f(this.addr,e),i[0]=e)}function WA(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y)&&(o.uniform2f(this.addr,e.x,e.y),i[0]=e.x,i[1]=e.y);else{if(En(i,e))return;o.uniform2fv(this.addr,e),Tn(i,e)}}function jA(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z)&&(o.uniform3f(this.addr,e.x,e.y,e.z),i[0]=e.x,i[1]=e.y,i[2]=e.z);else if(e.r!==void 0)(i[0]!==e.r||i[1]!==e.g||i[2]!==e.b)&&(o.uniform3f(this.addr,e.r,e.g,e.b),i[0]=e.r,i[1]=e.g,i[2]=e.b);else{if(En(i,e))return;o.uniform3fv(this.addr,e),Tn(i,e)}}function ZA(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z||i[3]!==e.w)&&(o.uniform4f(this.addr,e.x,e.y,e.z,e.w),i[0]=e.x,i[1]=e.y,i[2]=e.z,i[3]=e.w);else{if(En(i,e))return;o.uniform4fv(this.addr,e),Tn(i,e)}}function KA(o,e){const i=this.cache,s=e.elements;if(s===void 0){if(En(i,e))return;o.uniformMatrix2fv(this.addr,!1,e),Tn(i,e)}else{if(En(i,s))return;by.set(s),o.uniformMatrix2fv(this.addr,!1,by),Tn(i,s)}}function QA(o,e){const i=this.cache,s=e.elements;if(s===void 0){if(En(i,e))return;o.uniformMatrix3fv(this.addr,!1,e),Tn(i,e)}else{if(En(i,s))return;Ty.set(s),o.uniformMatrix3fv(this.addr,!1,Ty),Tn(i,s)}}function JA(o,e){const i=this.cache,s=e.elements;if(s===void 0){if(En(i,e))return;o.uniformMatrix4fv(this.addr,!1,e),Tn(i,e)}else{if(En(i,s))return;Ey.set(s),o.uniformMatrix4fv(this.addr,!1,Ey),Tn(i,s)}}function $A(o,e){const i=this.cache;i[0]!==e&&(o.uniform1i(this.addr,e),i[0]=e)}function tR(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y)&&(o.uniform2i(this.addr,e.x,e.y),i[0]=e.x,i[1]=e.y);else{if(En(i,e))return;o.uniform2iv(this.addr,e),Tn(i,e)}}function eR(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z)&&(o.uniform3i(this.addr,e.x,e.y,e.z),i[0]=e.x,i[1]=e.y,i[2]=e.z);else{if(En(i,e))return;o.uniform3iv(this.addr,e),Tn(i,e)}}function nR(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z||i[3]!==e.w)&&(o.uniform4i(this.addr,e.x,e.y,e.z,e.w),i[0]=e.x,i[1]=e.y,i[2]=e.z,i[3]=e.w);else{if(En(i,e))return;o.uniform4iv(this.addr,e),Tn(i,e)}}function iR(o,e){const i=this.cache;i[0]!==e&&(o.uniform1ui(this.addr,e),i[0]=e)}function aR(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y)&&(o.uniform2ui(this.addr,e.x,e.y),i[0]=e.x,i[1]=e.y);else{if(En(i,e))return;o.uniform2uiv(this.addr,e),Tn(i,e)}}function sR(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z)&&(o.uniform3ui(this.addr,e.x,e.y,e.z),i[0]=e.x,i[1]=e.y,i[2]=e.z);else{if(En(i,e))return;o.uniform3uiv(this.addr,e),Tn(i,e)}}function rR(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z||i[3]!==e.w)&&(o.uniform4ui(this.addr,e.x,e.y,e.z,e.w),i[0]=e.x,i[1]=e.y,i[2]=e.z,i[3]=e.w);else{if(En(i,e))return;o.uniform4uiv(this.addr,e),Tn(i,e)}}function oR(o,e,i){const s=this.cache,l=i.allocateTextureUnit();s[0]!==l&&(o.uniform1i(this.addr,l),s[0]=l);let c;this.type===o.SAMPLER_2D_SHADOW?(Sy.compareFunction=gS,c=Sy):c=wS,i.setTexture2D(e||c,l)}function lR(o,e,i){const s=this.cache,l=i.allocateTextureUnit();s[0]!==l&&(o.uniform1i(this.addr,l),s[0]=l),i.setTexture3D(e||US,l)}function uR(o,e,i){const s=this.cache,l=i.allocateTextureUnit();s[0]!==l&&(o.uniform1i(this.addr,l),s[0]=l),i.setTextureCube(e||NS,l)}function cR(o,e,i){const s=this.cache,l=i.allocateTextureUnit();s[0]!==l&&(o.uniform1i(this.addr,l),s[0]=l),i.setTexture2DArray(e||DS,l)}function fR(o){switch(o){case 5126:return qA;case 35664:return WA;case 35665:return jA;case 35666:return ZA;case 35674:return KA;case 35675:return QA;case 35676:return JA;case 5124:case 35670:return $A;case 35667:case 35671:return tR;case 35668:case 35672:return eR;case 35669:case 35673:return nR;case 5125:return iR;case 36294:return aR;case 36295:return sR;case 36296:return rR;case 35678:case 36198:case 36298:case 36306:case 35682:return oR;case 35679:case 36299:case 36307:return lR;case 35680:case 36300:case 36308:case 36293:return uR;case 36289:case 36303:case 36311:case 36292:return cR}}function hR(o,e){o.uniform1fv(this.addr,e)}function dR(o,e){const i=Do(e,this.size,2);o.uniform2fv(this.addr,i)}function pR(o,e){const i=Do(e,this.size,3);o.uniform3fv(this.addr,i)}function mR(o,e){const i=Do(e,this.size,4);o.uniform4fv(this.addr,i)}function gR(o,e){const i=Do(e,this.size,4);o.uniformMatrix2fv(this.addr,!1,i)}function _R(o,e){const i=Do(e,this.size,9);o.uniformMatrix3fv(this.addr,!1,i)}function vR(o,e){const i=Do(e,this.size,16);o.uniformMatrix4fv(this.addr,!1,i)}function yR(o,e){o.uniform1iv(this.addr,e)}function SR(o,e){o.uniform2iv(this.addr,e)}function xR(o,e){o.uniform3iv(this.addr,e)}function MR(o,e){o.uniform4iv(this.addr,e)}function ER(o,e){o.uniform1uiv(this.addr,e)}function TR(o,e){o.uniform2uiv(this.addr,e)}function bR(o,e){o.uniform3uiv(this.addr,e)}function AR(o,e){o.uniform4uiv(this.addr,e)}function RR(o,e,i){const s=this.cache,l=e.length,c=nf(i,l);En(s,c)||(o.uniform1iv(this.addr,c),Tn(s,c));for(let h=0;h!==l;++h)i.setTexture2D(e[h]||wS,c[h])}function CR(o,e,i){const s=this.cache,l=e.length,c=nf(i,l);En(s,c)||(o.uniform1iv(this.addr,c),Tn(s,c));for(let h=0;h!==l;++h)i.setTexture3D(e[h]||US,c[h])}function wR(o,e,i){const s=this.cache,l=e.length,c=nf(i,l);En(s,c)||(o.uniform1iv(this.addr,c),Tn(s,c));for(let h=0;h!==l;++h)i.setTextureCube(e[h]||NS,c[h])}function DR(o,e,i){const s=this.cache,l=e.length,c=nf(i,l);En(s,c)||(o.uniform1iv(this.addr,c),Tn(s,c));for(let h=0;h!==l;++h)i.setTexture2DArray(e[h]||DS,c[h])}function UR(o){switch(o){case 5126:return hR;case 35664:return dR;case 35665:return pR;case 35666:return mR;case 35674:return gR;case 35675:return _R;case 35676:return vR;case 5124:case 35670:return yR;case 35667:case 35671:return SR;case 35668:case 35672:return xR;case 35669:case 35673:return MR;case 5125:return ER;case 36294:return TR;case 36295:return bR;case 36296:return AR;case 35678:case 36198:case 36298:case 36306:case 35682:return RR;case 35679:case 36299:case 36307:return CR;case 35680:case 36300:case 36308:case 36293:return wR;case 36289:case 36303:case 36311:case 36292:return DR}}class NR{constructor(e,i,s){this.id=e,this.addr=s,this.cache=[],this.type=i.type,this.setValue=fR(i.type)}}class LR{constructor(e,i,s){this.id=e,this.addr=s,this.cache=[],this.type=i.type,this.size=i.size,this.setValue=UR(i.type)}}class OR{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,i,s){const l=this.seq;for(let c=0,h=l.length;c!==h;++c){const d=l[c];d.setValue(e,i[d.id],s)}}}const op=/(\w+)(\])?(\[|\.)?/g;function Ay(o,e){o.seq.push(e),o.map[e.id]=e}function PR(o,e,i){const s=o.name,l=s.length;for(op.lastIndex=0;;){const c=op.exec(s),h=op.lastIndex;let d=c[1];const p=c[2]==="]",g=c[3];if(p&&(d=d|0),g===void 0||g==="["&&h+2===l){Ay(i,g===void 0?new NR(d,o,e):new LR(d,o,e));break}else{let m=i.map[d];m===void 0&&(m=new OR(d),Ay(i,m)),i=m}}}class qc{constructor(e,i){this.seq=[],this.map={};const s=e.getProgramParameter(i,e.ACTIVE_UNIFORMS);for(let l=0;l<s;++l){const c=e.getActiveUniform(i,l),h=e.getUniformLocation(i,c.name);PR(c,h,this)}}setValue(e,i,s,l){const c=this.map[i];c!==void 0&&c.setValue(e,s,l)}setOptional(e,i,s){const l=i[s];l!==void 0&&this.setValue(e,s,l)}static upload(e,i,s,l){for(let c=0,h=i.length;c!==h;++c){const d=i[c],p=s[d.id];p.needsUpdate!==!1&&d.setValue(e,p.value,l)}}static seqWithValue(e,i){const s=[];for(let l=0,c=e.length;l!==c;++l){const h=e[l];h.id in i&&s.push(h)}return s}}function Ry(o,e,i){const s=o.createShader(e);return o.shaderSource(s,i),o.compileShader(s),s}const zR=37297;let IR=0;function BR(o,e){const i=o.split(`
`),s=[],l=Math.max(e-6,0),c=Math.min(e+6,i.length);for(let h=l;h<c;h++){const d=h+1;s.push(`${d===e?">":" "} ${d}: ${i[h]}`)}return s.join(`
`)}const Cy=new ve;function FR(o){Oe._getMatrix(Cy,Oe.workingColorSpace,o);const e=`mat3( ${Cy.elements.map(i=>i.toFixed(4))} )`;switch(Oe.getTransfer(o)){case tf:return[e,"LinearTransferOETF"];case qe:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",o),[e,"LinearTransferOETF"]}}function wy(o,e,i){const s=o.getShaderParameter(e,o.COMPILE_STATUS),l=o.getShaderInfoLog(e).trim();if(s&&l==="")return"";const c=/ERROR: 0:(\d+)/.exec(l);if(c){const h=parseInt(c[1]);return i.toUpperCase()+`

`+l+`

`+BR(o.getShaderSource(e),h)}else return l}function HR(o,e){const i=FR(e);return[`vec4 ${o}( vec4 value ) {`,`	return ${i[1]}( vec4( value.rgb * ${i[0]}, value.a ) );`,"}"].join(`
`)}function GR(o,e){let i;switch(e){case eT:i="Linear";break;case nT:i="Reinhard";break;case iT:i="Cineon";break;case aT:i="ACESFilmic";break;case rT:i="AgX";break;case oT:i="Neutral";break;case sT:i="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),i="Linear"}return"vec3 "+o+"( vec3 color ) { return "+i+"ToneMapping( color ); }"}const Cc=new X;function VR(){Oe.getLuminanceCoefficients(Cc);const o=Cc.x.toFixed(4),e=Cc.y.toFixed(4),i=Cc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${o}, ${e}, ${i} );`,"	return dot( weights, rgb );","}"].join(`
`)}function XR(o){return[o.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",o.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ul).join(`
`)}function kR(o){const e=[];for(const i in o){const s=o[i];s!==!1&&e.push("#define "+i+" "+s)}return e.join(`
`)}function YR(o,e){const i={},s=o.getProgramParameter(e,o.ACTIVE_ATTRIBUTES);for(let l=0;l<s;l++){const c=o.getActiveAttrib(e,l),h=c.name;let d=1;c.type===o.FLOAT_MAT2&&(d=2),c.type===o.FLOAT_MAT3&&(d=3),c.type===o.FLOAT_MAT4&&(d=4),i[h]={type:c.type,location:o.getAttribLocation(e,h),locationSize:d}}return i}function Ul(o){return o!==""}function Dy(o,e){const i=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return o.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,i).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Uy(o,e){return o.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const qR=/^[ \t]*#include +<([\w\d./]+)>/gm;function im(o){return o.replace(qR,jR)}const WR=new Map;function jR(o,e){let i=ye[e];if(i===void 0){const s=WR.get(e);if(s!==void 0)i=ye[s],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,s);else throw new Error("Can not resolve #include <"+e+">")}return im(i)}const ZR=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Ny(o){return o.replace(ZR,KR)}function KR(o,e,i,s){let l="";for(let c=parseInt(e);c<parseInt(i);c++)l+=s.replace(/\[\s*i\s*\]/g,"[ "+c+" ]").replace(/UNROLLED_LOOP_INDEX/g,c);return l}function Ly(o){let e=`precision ${o.precision} float;
	precision ${o.precision} int;
	precision ${o.precision} sampler2D;
	precision ${o.precision} samplerCube;
	precision ${o.precision} sampler3D;
	precision ${o.precision} sampler2DArray;
	precision ${o.precision} sampler2DShadow;
	precision ${o.precision} samplerCubeShadow;
	precision ${o.precision} sampler2DArrayShadow;
	precision ${o.precision} isampler2D;
	precision ${o.precision} isampler3D;
	precision ${o.precision} isamplerCube;
	precision ${o.precision} isampler2DArray;
	precision ${o.precision} usampler2D;
	precision ${o.precision} usampler3D;
	precision ${o.precision} usamplerCube;
	precision ${o.precision} usampler2DArray;
	`;return o.precision==="highp"?e+=`
#define HIGH_PRECISION`:o.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:o.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function QR(o){let e="SHADOWMAP_TYPE_BASIC";return o.shadowMapType===iS?e="SHADOWMAP_TYPE_PCF":o.shadowMapType===OE?e="SHADOWMAP_TYPE_PCF_SOFT":o.shadowMapType===Da&&(e="SHADOWMAP_TYPE_VSM"),e}function JR(o){let e="ENVMAP_TYPE_CUBE";if(o.envMap)switch(o.envMapMode){case Mo:case Eo:e="ENVMAP_TYPE_CUBE";break;case $c:e="ENVMAP_TYPE_CUBE_UV";break}return e}function $R(o){let e="ENVMAP_MODE_REFLECTION";if(o.envMap)switch(o.envMapMode){case Eo:e="ENVMAP_MODE_REFRACTION";break}return e}function tC(o){let e="ENVMAP_BLENDING_NONE";if(o.envMap)switch(o.combine){case aS:e="ENVMAP_BLENDING_MULTIPLY";break;case $E:e="ENVMAP_BLENDING_MIX";break;case tT:e="ENVMAP_BLENDING_ADD";break}return e}function eC(o){const e=o.envMapCubeUVHeight;if(e===null)return null;const i=Math.log2(e)-2,s=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,i),112)),texelHeight:s,maxMip:i}}function nC(o,e,i,s){const l=o.getContext(),c=i.defines;let h=i.vertexShader,d=i.fragmentShader;const p=QR(i),g=JR(i),y=$R(i),m=tC(i),S=eC(i),M=XR(i),T=kR(c),A=l.createProgram();let x,v,L=i.glslVersion?"#version "+i.glslVersion+`
`:"";i.isRawShaderMaterial?(x=["#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,T].filter(Ul).join(`
`),x.length>0&&(x+=`
`),v=["#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,T].filter(Ul).join(`
`),v.length>0&&(v+=`
`)):(x=[Ly(i),"#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,T,i.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",i.batching?"#define USE_BATCHING":"",i.batchingColor?"#define USE_BATCHING_COLOR":"",i.instancing?"#define USE_INSTANCING":"",i.instancingColor?"#define USE_INSTANCING_COLOR":"",i.instancingMorph?"#define USE_INSTANCING_MORPH":"",i.useFog&&i.fog?"#define USE_FOG":"",i.useFog&&i.fogExp2?"#define FOG_EXP2":"",i.map?"#define USE_MAP":"",i.envMap?"#define USE_ENVMAP":"",i.envMap?"#define "+y:"",i.lightMap?"#define USE_LIGHTMAP":"",i.aoMap?"#define USE_AOMAP":"",i.bumpMap?"#define USE_BUMPMAP":"",i.normalMap?"#define USE_NORMALMAP":"",i.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",i.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",i.displacementMap?"#define USE_DISPLACEMENTMAP":"",i.emissiveMap?"#define USE_EMISSIVEMAP":"",i.anisotropy?"#define USE_ANISOTROPY":"",i.anisotropyMap?"#define USE_ANISOTROPYMAP":"",i.clearcoatMap?"#define USE_CLEARCOATMAP":"",i.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",i.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",i.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",i.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",i.specularMap?"#define USE_SPECULARMAP":"",i.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",i.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",i.roughnessMap?"#define USE_ROUGHNESSMAP":"",i.metalnessMap?"#define USE_METALNESSMAP":"",i.alphaMap?"#define USE_ALPHAMAP":"",i.alphaHash?"#define USE_ALPHAHASH":"",i.transmission?"#define USE_TRANSMISSION":"",i.transmissionMap?"#define USE_TRANSMISSIONMAP":"",i.thicknessMap?"#define USE_THICKNESSMAP":"",i.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",i.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",i.mapUv?"#define MAP_UV "+i.mapUv:"",i.alphaMapUv?"#define ALPHAMAP_UV "+i.alphaMapUv:"",i.lightMapUv?"#define LIGHTMAP_UV "+i.lightMapUv:"",i.aoMapUv?"#define AOMAP_UV "+i.aoMapUv:"",i.emissiveMapUv?"#define EMISSIVEMAP_UV "+i.emissiveMapUv:"",i.bumpMapUv?"#define BUMPMAP_UV "+i.bumpMapUv:"",i.normalMapUv?"#define NORMALMAP_UV "+i.normalMapUv:"",i.displacementMapUv?"#define DISPLACEMENTMAP_UV "+i.displacementMapUv:"",i.metalnessMapUv?"#define METALNESSMAP_UV "+i.metalnessMapUv:"",i.roughnessMapUv?"#define ROUGHNESSMAP_UV "+i.roughnessMapUv:"",i.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+i.anisotropyMapUv:"",i.clearcoatMapUv?"#define CLEARCOATMAP_UV "+i.clearcoatMapUv:"",i.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+i.clearcoatNormalMapUv:"",i.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+i.clearcoatRoughnessMapUv:"",i.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+i.iridescenceMapUv:"",i.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+i.iridescenceThicknessMapUv:"",i.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+i.sheenColorMapUv:"",i.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+i.sheenRoughnessMapUv:"",i.specularMapUv?"#define SPECULARMAP_UV "+i.specularMapUv:"",i.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+i.specularColorMapUv:"",i.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+i.specularIntensityMapUv:"",i.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+i.transmissionMapUv:"",i.thicknessMapUv?"#define THICKNESSMAP_UV "+i.thicknessMapUv:"",i.vertexTangents&&i.flatShading===!1?"#define USE_TANGENT":"",i.vertexColors?"#define USE_COLOR":"",i.vertexAlphas?"#define USE_COLOR_ALPHA":"",i.vertexUv1s?"#define USE_UV1":"",i.vertexUv2s?"#define USE_UV2":"",i.vertexUv3s?"#define USE_UV3":"",i.pointsUvs?"#define USE_POINTS_UV":"",i.flatShading?"#define FLAT_SHADED":"",i.skinning?"#define USE_SKINNING":"",i.morphTargets?"#define USE_MORPHTARGETS":"",i.morphNormals&&i.flatShading===!1?"#define USE_MORPHNORMALS":"",i.morphColors?"#define USE_MORPHCOLORS":"",i.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+i.morphTextureStride:"",i.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+i.morphTargetsCount:"",i.doubleSided?"#define DOUBLE_SIDED":"",i.flipSided?"#define FLIP_SIDED":"",i.shadowMapEnabled?"#define USE_SHADOWMAP":"",i.shadowMapEnabled?"#define "+p:"",i.sizeAttenuation?"#define USE_SIZEATTENUATION":"",i.numLightProbes>0?"#define USE_LIGHT_PROBES":"",i.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",i.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ul).join(`
`),v=[Ly(i),"#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,T,i.useFog&&i.fog?"#define USE_FOG":"",i.useFog&&i.fogExp2?"#define FOG_EXP2":"",i.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",i.map?"#define USE_MAP":"",i.matcap?"#define USE_MATCAP":"",i.envMap?"#define USE_ENVMAP":"",i.envMap?"#define "+g:"",i.envMap?"#define "+y:"",i.envMap?"#define "+m:"",S?"#define CUBEUV_TEXEL_WIDTH "+S.texelWidth:"",S?"#define CUBEUV_TEXEL_HEIGHT "+S.texelHeight:"",S?"#define CUBEUV_MAX_MIP "+S.maxMip+".0":"",i.lightMap?"#define USE_LIGHTMAP":"",i.aoMap?"#define USE_AOMAP":"",i.bumpMap?"#define USE_BUMPMAP":"",i.normalMap?"#define USE_NORMALMAP":"",i.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",i.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",i.emissiveMap?"#define USE_EMISSIVEMAP":"",i.anisotropy?"#define USE_ANISOTROPY":"",i.anisotropyMap?"#define USE_ANISOTROPYMAP":"",i.clearcoat?"#define USE_CLEARCOAT":"",i.clearcoatMap?"#define USE_CLEARCOATMAP":"",i.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",i.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",i.dispersion?"#define USE_DISPERSION":"",i.iridescence?"#define USE_IRIDESCENCE":"",i.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",i.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",i.specularMap?"#define USE_SPECULARMAP":"",i.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",i.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",i.roughnessMap?"#define USE_ROUGHNESSMAP":"",i.metalnessMap?"#define USE_METALNESSMAP":"",i.alphaMap?"#define USE_ALPHAMAP":"",i.alphaTest?"#define USE_ALPHATEST":"",i.alphaHash?"#define USE_ALPHAHASH":"",i.sheen?"#define USE_SHEEN":"",i.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",i.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",i.transmission?"#define USE_TRANSMISSION":"",i.transmissionMap?"#define USE_TRANSMISSIONMAP":"",i.thicknessMap?"#define USE_THICKNESSMAP":"",i.vertexTangents&&i.flatShading===!1?"#define USE_TANGENT":"",i.vertexColors||i.instancingColor||i.batchingColor?"#define USE_COLOR":"",i.vertexAlphas?"#define USE_COLOR_ALPHA":"",i.vertexUv1s?"#define USE_UV1":"",i.vertexUv2s?"#define USE_UV2":"",i.vertexUv3s?"#define USE_UV3":"",i.pointsUvs?"#define USE_POINTS_UV":"",i.gradientMap?"#define USE_GRADIENTMAP":"",i.flatShading?"#define FLAT_SHADED":"",i.doubleSided?"#define DOUBLE_SIDED":"",i.flipSided?"#define FLIP_SIDED":"",i.shadowMapEnabled?"#define USE_SHADOWMAP":"",i.shadowMapEnabled?"#define "+p:"",i.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",i.numLightProbes>0?"#define USE_LIGHT_PROBES":"",i.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",i.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",i.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",i.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",i.toneMapping!==Es?"#define TONE_MAPPING":"",i.toneMapping!==Es?ye.tonemapping_pars_fragment:"",i.toneMapping!==Es?GR("toneMapping",i.toneMapping):"",i.dithering?"#define DITHERING":"",i.opaque?"#define OPAQUE":"",ye.colorspace_pars_fragment,HR("linearToOutputTexel",i.outputColorSpace),VR(),i.useDepthPacking?"#define DEPTH_PACKING "+i.depthPacking:"",`
`].filter(Ul).join(`
`)),h=im(h),h=Dy(h,i),h=Uy(h,i),d=im(d),d=Dy(d,i),d=Uy(d,i),h=Ny(h),d=Ny(d),i.isRawShaderMaterial!==!0&&(L=`#version 300 es
`,x=[M,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,v=["#define varying in",i.glslVersion===qv?"":"layout(location = 0) out highp vec4 pc_fragColor;",i.glslVersion===qv?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+v);const U=L+x+h,D=L+v+d,J=Ry(l,l.VERTEX_SHADER,U),B=Ry(l,l.FRAGMENT_SHADER,D);l.attachShader(A,J),l.attachShader(A,B),i.index0AttributeName!==void 0?l.bindAttribLocation(A,0,i.index0AttributeName):i.morphTargets===!0&&l.bindAttribLocation(A,0,"position"),l.linkProgram(A);function z(H){if(o.debug.checkShaderErrors){const it=l.getProgramInfoLog(A).trim(),$=l.getShaderInfoLog(J).trim(),_t=l.getShaderInfoLog(B).trim();let ft=!0,k=!0;if(l.getProgramParameter(A,l.LINK_STATUS)===!1)if(ft=!1,typeof o.debug.onShaderError=="function")o.debug.onShaderError(l,A,J,B);else{const st=wy(l,J,"vertex"),Y=wy(l,B,"fragment");console.error("THREE.WebGLProgram: Shader Error "+l.getError()+" - VALIDATE_STATUS "+l.getProgramParameter(A,l.VALIDATE_STATUS)+`

Material Name: `+H.name+`
Material Type: `+H.type+`

Program Info Log: `+it+`
`+st+`
`+Y)}else it!==""?console.warn("THREE.WebGLProgram: Program Info Log:",it):($===""||_t==="")&&(k=!1);k&&(H.diagnostics={runnable:ft,programLog:it,vertexShader:{log:$,prefix:x},fragmentShader:{log:_t,prefix:v}})}l.deleteShader(J),l.deleteShader(B),F=new qc(l,A),N=YR(l,A)}let F;this.getUniforms=function(){return F===void 0&&z(this),F};let N;this.getAttributes=function(){return N===void 0&&z(this),N};let w=i.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return w===!1&&(w=l.getProgramParameter(A,zR)),w},this.destroy=function(){s.releaseStatesOfProgram(this),l.deleteProgram(A),this.program=void 0},this.type=i.shaderType,this.name=i.shaderName,this.id=IR++,this.cacheKey=e,this.usedTimes=1,this.program=A,this.vertexShader=J,this.fragmentShader=B,this}let iC=0;class aC{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const i=e.vertexShader,s=e.fragmentShader,l=this._getShaderStage(i),c=this._getShaderStage(s),h=this._getShaderCacheForMaterial(e);return h.has(l)===!1&&(h.add(l),l.usedTimes++),h.has(c)===!1&&(h.add(c),c.usedTimes++),this}remove(e){const i=this.materialCache.get(e);for(const s of i)s.usedTimes--,s.usedTimes===0&&this.shaderCache.delete(s.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const i=this.materialCache;let s=i.get(e);return s===void 0&&(s=new Set,i.set(e,s)),s}_getShaderStage(e){const i=this.shaderCache;let s=i.get(e);return s===void 0&&(s=new sC(e),i.set(e,s)),s}}class sC{constructor(e){this.id=iC++,this.code=e,this.usedTimes=0}}function rC(o,e,i,s,l,c,h){const d=new vm,p=new aC,g=new Set,y=[],m=l.logarithmicDepthBuffer,S=l.vertexTextures;let M=l.precision;const T={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function A(N){return g.add(N),N===0?"uv":`uv${N}`}function x(N,w,H,it,$){const _t=it.fog,ft=$.geometry,k=N.isMeshStandardMaterial?it.environment:null,st=(N.isMeshStandardMaterial?i:e).get(N.envMap||k),Y=st&&st.mapping===$c?st.image.height:null,ht=T[N.type];N.precision!==null&&(M=l.getMaxPrecision(N.precision),M!==N.precision&&console.warn("THREE.WebGLProgram.getParameters:",N.precision,"not supported, using",M,"instead."));const dt=ft.morphAttributes.position||ft.morphAttributes.normal||ft.morphAttributes.color,Pt=dt!==void 0?dt.length:0;let Jt=0;ft.morphAttributes.position!==void 0&&(Jt=1),ft.morphAttributes.normal!==void 0&&(Jt=2),ft.morphAttributes.color!==void 0&&(Jt=3);let ue,C,P,lt;if(ht){const Te=la[ht];ue=Te.vertexShader,C=Te.fragmentShader}else ue=N.vertexShader,C=N.fragmentShader,p.update(N),P=p.getVertexShaderID(N),lt=p.getFragmentShaderID(N);const at=o.getRenderTarget(),Et=o.state.buffers.depth.getReversed(),wt=$.isInstancedMesh===!0,Dt=$.isBatchedMesh===!0,At=!!N.map,Ct=!!N.matcap,De=!!st,K=!!N.aoMap,an=!!N.lightMap,oe=!!N.bumpMap,ae=!!N.normalMap,Nt=!!N.displacementMap,Se=!!N.emissiveMap,qt=!!N.metalnessMap,O=!!N.roughnessMap,b=N.anisotropy>0,nt=N.clearcoat>0,vt=N.dispersion>0,xt=N.iridescence>0,mt=N.sheen>0,Wt=N.transmission>0,zt=b&&!!N.anisotropyMap,It=nt&&!!N.clearcoatMap,fe=nt&&!!N.clearcoatNormalMap,Tt=nt&&!!N.clearcoatRoughnessMap,Vt=xt&&!!N.iridescenceMap,ne=xt&&!!N.iridescenceThicknessMap,re=mt&&!!N.sheenColorMap,Xt=mt&&!!N.sheenRoughnessMap,me=!!N.specularMap,de=!!N.specularColorMap,Be=!!N.specularIntensityMap,V=Wt&&!!N.transmissionMap,Lt=Wt&&!!N.thicknessMap,ct=!!N.gradientMap,yt=!!N.alphaMap,Ot=N.alphaTest>0,Bt=!!N.alphaHash,ce=!!N.extensions;let Ze=Es;N.toneMapped&&(at===null||at.isXRRenderTarget===!0)&&(Ze=o.toneMapping);const on={shaderID:ht,shaderType:N.type,shaderName:N.name,vertexShader:ue,fragmentShader:C,defines:N.defines,customVertexShaderID:P,customFragmentShaderID:lt,isRawShaderMaterial:N.isRawShaderMaterial===!0,glslVersion:N.glslVersion,precision:M,batching:Dt,batchingColor:Dt&&$._colorsTexture!==null,instancing:wt,instancingColor:wt&&$.instanceColor!==null,instancingMorph:wt&&$.morphTexture!==null,supportsVertexTextures:S,outputColorSpace:at===null?o.outputColorSpace:at.isXRRenderTarget===!0?at.texture.colorSpace:Co,alphaToCoverage:!!N.alphaToCoverage,map:At,matcap:Ct,envMap:De,envMapMode:De&&st.mapping,envMapCubeUVHeight:Y,aoMap:K,lightMap:an,bumpMap:oe,normalMap:ae,displacementMap:S&&Nt,emissiveMap:Se,normalMapObjectSpace:ae&&N.normalMapType===hT,normalMapTangentSpace:ae&&N.normalMapType===fT,metalnessMap:qt,roughnessMap:O,anisotropy:b,anisotropyMap:zt,clearcoat:nt,clearcoatMap:It,clearcoatNormalMap:fe,clearcoatRoughnessMap:Tt,dispersion:vt,iridescence:xt,iridescenceMap:Vt,iridescenceThicknessMap:ne,sheen:mt,sheenColorMap:re,sheenRoughnessMap:Xt,specularMap:me,specularColorMap:de,specularIntensityMap:Be,transmission:Wt,transmissionMap:V,thicknessMap:Lt,gradientMap:ct,opaque:N.transparent===!1&&N.blending===vo&&N.alphaToCoverage===!1,alphaMap:yt,alphaTest:Ot,alphaHash:Bt,combine:N.combine,mapUv:At&&A(N.map.channel),aoMapUv:K&&A(N.aoMap.channel),lightMapUv:an&&A(N.lightMap.channel),bumpMapUv:oe&&A(N.bumpMap.channel),normalMapUv:ae&&A(N.normalMap.channel),displacementMapUv:Nt&&A(N.displacementMap.channel),emissiveMapUv:Se&&A(N.emissiveMap.channel),metalnessMapUv:qt&&A(N.metalnessMap.channel),roughnessMapUv:O&&A(N.roughnessMap.channel),anisotropyMapUv:zt&&A(N.anisotropyMap.channel),clearcoatMapUv:It&&A(N.clearcoatMap.channel),clearcoatNormalMapUv:fe&&A(N.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Tt&&A(N.clearcoatRoughnessMap.channel),iridescenceMapUv:Vt&&A(N.iridescenceMap.channel),iridescenceThicknessMapUv:ne&&A(N.iridescenceThicknessMap.channel),sheenColorMapUv:re&&A(N.sheenColorMap.channel),sheenRoughnessMapUv:Xt&&A(N.sheenRoughnessMap.channel),specularMapUv:me&&A(N.specularMap.channel),specularColorMapUv:de&&A(N.specularColorMap.channel),specularIntensityMapUv:Be&&A(N.specularIntensityMap.channel),transmissionMapUv:V&&A(N.transmissionMap.channel),thicknessMapUv:Lt&&A(N.thicknessMap.channel),alphaMapUv:yt&&A(N.alphaMap.channel),vertexTangents:!!ft.attributes.tangent&&(ae||b),vertexColors:N.vertexColors,vertexAlphas:N.vertexColors===!0&&!!ft.attributes.color&&ft.attributes.color.itemSize===4,pointsUvs:$.isPoints===!0&&!!ft.attributes.uv&&(At||yt),fog:!!_t,useFog:N.fog===!0,fogExp2:!!_t&&_t.isFogExp2,flatShading:N.flatShading===!0,sizeAttenuation:N.sizeAttenuation===!0,logarithmicDepthBuffer:m,reverseDepthBuffer:Et,skinning:$.isSkinnedMesh===!0,morphTargets:ft.morphAttributes.position!==void 0,morphNormals:ft.morphAttributes.normal!==void 0,morphColors:ft.morphAttributes.color!==void 0,morphTargetsCount:Pt,morphTextureStride:Jt,numDirLights:w.directional.length,numPointLights:w.point.length,numSpotLights:w.spot.length,numSpotLightMaps:w.spotLightMap.length,numRectAreaLights:w.rectArea.length,numHemiLights:w.hemi.length,numDirLightShadows:w.directionalShadowMap.length,numPointLightShadows:w.pointShadowMap.length,numSpotLightShadows:w.spotShadowMap.length,numSpotLightShadowsWithMaps:w.numSpotLightShadowsWithMaps,numLightProbes:w.numLightProbes,numClippingPlanes:h.numPlanes,numClipIntersection:h.numIntersection,dithering:N.dithering,shadowMapEnabled:o.shadowMap.enabled&&H.length>0,shadowMapType:o.shadowMap.type,toneMapping:Ze,decodeVideoTexture:At&&N.map.isVideoTexture===!0&&Oe.getTransfer(N.map.colorSpace)===qe,decodeVideoTextureEmissive:Se&&N.emissiveMap.isVideoTexture===!0&&Oe.getTransfer(N.emissiveMap.colorSpace)===qe,premultipliedAlpha:N.premultipliedAlpha,doubleSided:N.side===Ua,flipSided:N.side===ci,useDepthPacking:N.depthPacking>=0,depthPacking:N.depthPacking||0,index0AttributeName:N.index0AttributeName,extensionClipCullDistance:ce&&N.extensions.clipCullDistance===!0&&s.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ce&&N.extensions.multiDraw===!0||Dt)&&s.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:s.has("KHR_parallel_shader_compile"),customProgramCacheKey:N.customProgramCacheKey()};return on.vertexUv1s=g.has(1),on.vertexUv2s=g.has(2),on.vertexUv3s=g.has(3),g.clear(),on}function v(N){const w=[];if(N.shaderID?w.push(N.shaderID):(w.push(N.customVertexShaderID),w.push(N.customFragmentShaderID)),N.defines!==void 0)for(const H in N.defines)w.push(H),w.push(N.defines[H]);return N.isRawShaderMaterial===!1&&(L(w,N),U(w,N),w.push(o.outputColorSpace)),w.push(N.customProgramCacheKey),w.join()}function L(N,w){N.push(w.precision),N.push(w.outputColorSpace),N.push(w.envMapMode),N.push(w.envMapCubeUVHeight),N.push(w.mapUv),N.push(w.alphaMapUv),N.push(w.lightMapUv),N.push(w.aoMapUv),N.push(w.bumpMapUv),N.push(w.normalMapUv),N.push(w.displacementMapUv),N.push(w.emissiveMapUv),N.push(w.metalnessMapUv),N.push(w.roughnessMapUv),N.push(w.anisotropyMapUv),N.push(w.clearcoatMapUv),N.push(w.clearcoatNormalMapUv),N.push(w.clearcoatRoughnessMapUv),N.push(w.iridescenceMapUv),N.push(w.iridescenceThicknessMapUv),N.push(w.sheenColorMapUv),N.push(w.sheenRoughnessMapUv),N.push(w.specularMapUv),N.push(w.specularColorMapUv),N.push(w.specularIntensityMapUv),N.push(w.transmissionMapUv),N.push(w.thicknessMapUv),N.push(w.combine),N.push(w.fogExp2),N.push(w.sizeAttenuation),N.push(w.morphTargetsCount),N.push(w.morphAttributeCount),N.push(w.numDirLights),N.push(w.numPointLights),N.push(w.numSpotLights),N.push(w.numSpotLightMaps),N.push(w.numHemiLights),N.push(w.numRectAreaLights),N.push(w.numDirLightShadows),N.push(w.numPointLightShadows),N.push(w.numSpotLightShadows),N.push(w.numSpotLightShadowsWithMaps),N.push(w.numLightProbes),N.push(w.shadowMapType),N.push(w.toneMapping),N.push(w.numClippingPlanes),N.push(w.numClipIntersection),N.push(w.depthPacking)}function U(N,w){d.disableAll(),w.supportsVertexTextures&&d.enable(0),w.instancing&&d.enable(1),w.instancingColor&&d.enable(2),w.instancingMorph&&d.enable(3),w.matcap&&d.enable(4),w.envMap&&d.enable(5),w.normalMapObjectSpace&&d.enable(6),w.normalMapTangentSpace&&d.enable(7),w.clearcoat&&d.enable(8),w.iridescence&&d.enable(9),w.alphaTest&&d.enable(10),w.vertexColors&&d.enable(11),w.vertexAlphas&&d.enable(12),w.vertexUv1s&&d.enable(13),w.vertexUv2s&&d.enable(14),w.vertexUv3s&&d.enable(15),w.vertexTangents&&d.enable(16),w.anisotropy&&d.enable(17),w.alphaHash&&d.enable(18),w.batching&&d.enable(19),w.dispersion&&d.enable(20),w.batchingColor&&d.enable(21),N.push(d.mask),d.disableAll(),w.fog&&d.enable(0),w.useFog&&d.enable(1),w.flatShading&&d.enable(2),w.logarithmicDepthBuffer&&d.enable(3),w.reverseDepthBuffer&&d.enable(4),w.skinning&&d.enable(5),w.morphTargets&&d.enable(6),w.morphNormals&&d.enable(7),w.morphColors&&d.enable(8),w.premultipliedAlpha&&d.enable(9),w.shadowMapEnabled&&d.enable(10),w.doubleSided&&d.enable(11),w.flipSided&&d.enable(12),w.useDepthPacking&&d.enable(13),w.dithering&&d.enable(14),w.transmission&&d.enable(15),w.sheen&&d.enable(16),w.opaque&&d.enable(17),w.pointsUvs&&d.enable(18),w.decodeVideoTexture&&d.enable(19),w.decodeVideoTextureEmissive&&d.enable(20),w.alphaToCoverage&&d.enable(21),N.push(d.mask)}function D(N){const w=T[N.type];let H;if(w){const it=la[w];H=VT.clone(it.uniforms)}else H=N.uniforms;return H}function J(N,w){let H;for(let it=0,$=y.length;it<$;it++){const _t=y[it];if(_t.cacheKey===w){H=_t,++H.usedTimes;break}}return H===void 0&&(H=new nC(o,w,N,c),y.push(H)),H}function B(N){if(--N.usedTimes===0){const w=y.indexOf(N);y[w]=y[y.length-1],y.pop(),N.destroy()}}function z(N){p.remove(N)}function F(){p.dispose()}return{getParameters:x,getProgramCacheKey:v,getUniforms:D,acquireProgram:J,releaseProgram:B,releaseShaderCache:z,programs:y,dispose:F}}function oC(){let o=new WeakMap;function e(h){return o.has(h)}function i(h){let d=o.get(h);return d===void 0&&(d={},o.set(h,d)),d}function s(h){o.delete(h)}function l(h,d,p){o.get(h)[d]=p}function c(){o=new WeakMap}return{has:e,get:i,remove:s,update:l,dispose:c}}function lC(o,e){return o.groupOrder!==e.groupOrder?o.groupOrder-e.groupOrder:o.renderOrder!==e.renderOrder?o.renderOrder-e.renderOrder:o.material.id!==e.material.id?o.material.id-e.material.id:o.z!==e.z?o.z-e.z:o.id-e.id}function Oy(o,e){return o.groupOrder!==e.groupOrder?o.groupOrder-e.groupOrder:o.renderOrder!==e.renderOrder?o.renderOrder-e.renderOrder:o.z!==e.z?e.z-o.z:o.id-e.id}function Py(){const o=[];let e=0;const i=[],s=[],l=[];function c(){e=0,i.length=0,s.length=0,l.length=0}function h(m,S,M,T,A,x){let v=o[e];return v===void 0?(v={id:m.id,object:m,geometry:S,material:M,groupOrder:T,renderOrder:m.renderOrder,z:A,group:x},o[e]=v):(v.id=m.id,v.object=m,v.geometry=S,v.material=M,v.groupOrder=T,v.renderOrder=m.renderOrder,v.z=A,v.group=x),e++,v}function d(m,S,M,T,A,x){const v=h(m,S,M,T,A,x);M.transmission>0?s.push(v):M.transparent===!0?l.push(v):i.push(v)}function p(m,S,M,T,A,x){const v=h(m,S,M,T,A,x);M.transmission>0?s.unshift(v):M.transparent===!0?l.unshift(v):i.unshift(v)}function g(m,S){i.length>1&&i.sort(m||lC),s.length>1&&s.sort(S||Oy),l.length>1&&l.sort(S||Oy)}function y(){for(let m=e,S=o.length;m<S;m++){const M=o[m];if(M.id===null)break;M.id=null,M.object=null,M.geometry=null,M.material=null,M.group=null}}return{opaque:i,transmissive:s,transparent:l,init:c,push:d,unshift:p,finish:y,sort:g}}function uC(){let o=new WeakMap;function e(s,l){const c=o.get(s);let h;return c===void 0?(h=new Py,o.set(s,[h])):l>=c.length?(h=new Py,c.push(h)):h=c[l],h}function i(){o=new WeakMap}return{get:e,dispose:i}}function cC(){const o={};return{get:function(e){if(o[e.id]!==void 0)return o[e.id];let i;switch(e.type){case"DirectionalLight":i={direction:new X,color:new ze};break;case"SpotLight":i={position:new X,direction:new X,color:new ze,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":i={position:new X,color:new ze,distance:0,decay:0};break;case"HemisphereLight":i={direction:new X,skyColor:new ze,groundColor:new ze};break;case"RectAreaLight":i={color:new ze,position:new X,halfWidth:new X,halfHeight:new X};break}return o[e.id]=i,i}}}function fC(){const o={};return{get:function(e){if(o[e.id]!==void 0)return o[e.id];let i;switch(e.type){case"DirectionalLight":i={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Kt};break;case"SpotLight":i={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Kt};break;case"PointLight":i={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Kt,shadowCameraNear:1,shadowCameraFar:1e3};break}return o[e.id]=i,i}}}let hC=0;function dC(o,e){return(e.castShadow?2:0)-(o.castShadow?2:0)+(e.map?1:0)-(o.map?1:0)}function pC(o){const e=new cC,i=fC(),s={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let g=0;g<9;g++)s.probe.push(new X);const l=new X,c=new tn,h=new tn;function d(g){let y=0,m=0,S=0;for(let N=0;N<9;N++)s.probe[N].set(0,0,0);let M=0,T=0,A=0,x=0,v=0,L=0,U=0,D=0,J=0,B=0,z=0;g.sort(dC);for(let N=0,w=g.length;N<w;N++){const H=g[N],it=H.color,$=H.intensity,_t=H.distance,ft=H.shadow&&H.shadow.map?H.shadow.map.texture:null;if(H.isAmbientLight)y+=it.r*$,m+=it.g*$,S+=it.b*$;else if(H.isLightProbe){for(let k=0;k<9;k++)s.probe[k].addScaledVector(H.sh.coefficients[k],$);z++}else if(H.isDirectionalLight){const k=e.get(H);if(k.color.copy(H.color).multiplyScalar(H.intensity),H.castShadow){const st=H.shadow,Y=i.get(H);Y.shadowIntensity=st.intensity,Y.shadowBias=st.bias,Y.shadowNormalBias=st.normalBias,Y.shadowRadius=st.radius,Y.shadowMapSize=st.mapSize,s.directionalShadow[M]=Y,s.directionalShadowMap[M]=ft,s.directionalShadowMatrix[M]=H.shadow.matrix,L++}s.directional[M]=k,M++}else if(H.isSpotLight){const k=e.get(H);k.position.setFromMatrixPosition(H.matrixWorld),k.color.copy(it).multiplyScalar($),k.distance=_t,k.coneCos=Math.cos(H.angle),k.penumbraCos=Math.cos(H.angle*(1-H.penumbra)),k.decay=H.decay,s.spot[A]=k;const st=H.shadow;if(H.map&&(s.spotLightMap[J]=H.map,J++,st.updateMatrices(H),H.castShadow&&B++),s.spotLightMatrix[A]=st.matrix,H.castShadow){const Y=i.get(H);Y.shadowIntensity=st.intensity,Y.shadowBias=st.bias,Y.shadowNormalBias=st.normalBias,Y.shadowRadius=st.radius,Y.shadowMapSize=st.mapSize,s.spotShadow[A]=Y,s.spotShadowMap[A]=ft,D++}A++}else if(H.isRectAreaLight){const k=e.get(H);k.color.copy(it).multiplyScalar($),k.halfWidth.set(H.width*.5,0,0),k.halfHeight.set(0,H.height*.5,0),s.rectArea[x]=k,x++}else if(H.isPointLight){const k=e.get(H);if(k.color.copy(H.color).multiplyScalar(H.intensity),k.distance=H.distance,k.decay=H.decay,H.castShadow){const st=H.shadow,Y=i.get(H);Y.shadowIntensity=st.intensity,Y.shadowBias=st.bias,Y.shadowNormalBias=st.normalBias,Y.shadowRadius=st.radius,Y.shadowMapSize=st.mapSize,Y.shadowCameraNear=st.camera.near,Y.shadowCameraFar=st.camera.far,s.pointShadow[T]=Y,s.pointShadowMap[T]=ft,s.pointShadowMatrix[T]=H.shadow.matrix,U++}s.point[T]=k,T++}else if(H.isHemisphereLight){const k=e.get(H);k.skyColor.copy(H.color).multiplyScalar($),k.groundColor.copy(H.groundColor).multiplyScalar($),s.hemi[v]=k,v++}}x>0&&(o.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=Ft.LTC_FLOAT_1,s.rectAreaLTC2=Ft.LTC_FLOAT_2):(s.rectAreaLTC1=Ft.LTC_HALF_1,s.rectAreaLTC2=Ft.LTC_HALF_2)),s.ambient[0]=y,s.ambient[1]=m,s.ambient[2]=S;const F=s.hash;(F.directionalLength!==M||F.pointLength!==T||F.spotLength!==A||F.rectAreaLength!==x||F.hemiLength!==v||F.numDirectionalShadows!==L||F.numPointShadows!==U||F.numSpotShadows!==D||F.numSpotMaps!==J||F.numLightProbes!==z)&&(s.directional.length=M,s.spot.length=A,s.rectArea.length=x,s.point.length=T,s.hemi.length=v,s.directionalShadow.length=L,s.directionalShadowMap.length=L,s.pointShadow.length=U,s.pointShadowMap.length=U,s.spotShadow.length=D,s.spotShadowMap.length=D,s.directionalShadowMatrix.length=L,s.pointShadowMatrix.length=U,s.spotLightMatrix.length=D+J-B,s.spotLightMap.length=J,s.numSpotLightShadowsWithMaps=B,s.numLightProbes=z,F.directionalLength=M,F.pointLength=T,F.spotLength=A,F.rectAreaLength=x,F.hemiLength=v,F.numDirectionalShadows=L,F.numPointShadows=U,F.numSpotShadows=D,F.numSpotMaps=J,F.numLightProbes=z,s.version=hC++)}function p(g,y){let m=0,S=0,M=0,T=0,A=0;const x=y.matrixWorldInverse;for(let v=0,L=g.length;v<L;v++){const U=g[v];if(U.isDirectionalLight){const D=s.directional[m];D.direction.setFromMatrixPosition(U.matrixWorld),l.setFromMatrixPosition(U.target.matrixWorld),D.direction.sub(l),D.direction.transformDirection(x),m++}else if(U.isSpotLight){const D=s.spot[M];D.position.setFromMatrixPosition(U.matrixWorld),D.position.applyMatrix4(x),D.direction.setFromMatrixPosition(U.matrixWorld),l.setFromMatrixPosition(U.target.matrixWorld),D.direction.sub(l),D.direction.transformDirection(x),M++}else if(U.isRectAreaLight){const D=s.rectArea[T];D.position.setFromMatrixPosition(U.matrixWorld),D.position.applyMatrix4(x),h.identity(),c.copy(U.matrixWorld),c.premultiply(x),h.extractRotation(c),D.halfWidth.set(U.width*.5,0,0),D.halfHeight.set(0,U.height*.5,0),D.halfWidth.applyMatrix4(h),D.halfHeight.applyMatrix4(h),T++}else if(U.isPointLight){const D=s.point[S];D.position.setFromMatrixPosition(U.matrixWorld),D.position.applyMatrix4(x),S++}else if(U.isHemisphereLight){const D=s.hemi[A];D.direction.setFromMatrixPosition(U.matrixWorld),D.direction.transformDirection(x),A++}}}return{setup:d,setupView:p,state:s}}function zy(o){const e=new pC(o),i=[],s=[];function l(y){g.camera=y,i.length=0,s.length=0}function c(y){i.push(y)}function h(y){s.push(y)}function d(){e.setup(i)}function p(y){e.setupView(i,y)}const g={lightsArray:i,shadowsArray:s,camera:null,lights:e,transmissionRenderTarget:{}};return{init:l,state:g,setupLights:d,setupLightsView:p,pushLight:c,pushShadow:h}}function mC(o){let e=new WeakMap;function i(l,c=0){const h=e.get(l);let d;return h===void 0?(d=new zy(o),e.set(l,[d])):c>=h.length?(d=new zy(o),h.push(d)):d=h[c],d}function s(){e=new WeakMap}return{get:i,dispose:s}}class gC extends cr{static get type(){return"MeshDepthMaterial"}constructor(e){super(),this.isMeshDepthMaterial=!0,this.depthPacking=uT,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class _C extends cr{static get type(){return"MeshDistanceMaterial"}constructor(e){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}const vC=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,yC=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function SC(o,e,i){let s=new AS;const l=new Kt,c=new Kt,h=new fn,d=new gC({depthPacking:cT}),p=new _C,g={},y=i.maxTextureSize,m={[bs]:ci,[ci]:bs,[Ua]:Ua},S=new As({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Kt},radius:{value:4}},vertexShader:vC,fragmentShader:yC}),M=S.clone();M.defines.HORIZONTAL_PASS=1;const T=new Xn;T.setAttribute("position",new Vn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const A=new ui(T,S),x=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=iS;let v=this.type;this.render=function(B,z,F){if(x.enabled===!1||x.autoUpdate===!1&&x.needsUpdate===!1||B.length===0)return;const N=o.getRenderTarget(),w=o.getActiveCubeFace(),H=o.getActiveMipmapLevel(),it=o.state;it.setBlending(Ms),it.buffers.color.setClear(1,1,1,1),it.buffers.depth.setTest(!0),it.setScissorTest(!1);const $=v!==Da&&this.type===Da,_t=v===Da&&this.type!==Da;for(let ft=0,k=B.length;ft<k;ft++){const st=B[ft],Y=st.shadow;if(Y===void 0){console.warn("THREE.WebGLShadowMap:",st,"has no shadow.");continue}if(Y.autoUpdate===!1&&Y.needsUpdate===!1)continue;l.copy(Y.mapSize);const ht=Y.getFrameExtents();if(l.multiply(ht),c.copy(Y.mapSize),(l.x>y||l.y>y)&&(l.x>y&&(c.x=Math.floor(y/ht.x),l.x=c.x*ht.x,Y.mapSize.x=c.x),l.y>y&&(c.y=Math.floor(y/ht.y),l.y=c.y*ht.y,Y.mapSize.y=c.y)),Y.map===null||$===!0||_t===!0){const Pt=this.type!==Da?{minFilter:Zi,magFilter:Zi}:{};Y.map!==null&&Y.map.dispose(),Y.map=new or(l.x,l.y,Pt),Y.map.texture.name=st.name+".shadowMap",Y.camera.updateProjectionMatrix()}o.setRenderTarget(Y.map),o.clear();const dt=Y.getViewportCount();for(let Pt=0;Pt<dt;Pt++){const Jt=Y.getViewport(Pt);h.set(c.x*Jt.x,c.y*Jt.y,c.x*Jt.z,c.y*Jt.w),it.viewport(h),Y.updateMatrices(st,Pt),s=Y.getFrustum(),D(z,F,Y.camera,st,this.type)}Y.isPointLightShadow!==!0&&this.type===Da&&L(Y,F),Y.needsUpdate=!1}v=this.type,x.needsUpdate=!1,o.setRenderTarget(N,w,H)};function L(B,z){const F=e.update(A);S.defines.VSM_SAMPLES!==B.blurSamples&&(S.defines.VSM_SAMPLES=B.blurSamples,M.defines.VSM_SAMPLES=B.blurSamples,S.needsUpdate=!0,M.needsUpdate=!0),B.mapPass===null&&(B.mapPass=new or(l.x,l.y)),S.uniforms.shadow_pass.value=B.map.texture,S.uniforms.resolution.value=B.mapSize,S.uniforms.radius.value=B.radius,o.setRenderTarget(B.mapPass),o.clear(),o.renderBufferDirect(z,null,F,S,A,null),M.uniforms.shadow_pass.value=B.mapPass.texture,M.uniforms.resolution.value=B.mapSize,M.uniforms.radius.value=B.radius,o.setRenderTarget(B.map),o.clear(),o.renderBufferDirect(z,null,F,M,A,null)}function U(B,z,F,N){let w=null;const H=F.isPointLight===!0?B.customDistanceMaterial:B.customDepthMaterial;if(H!==void 0)w=H;else if(w=F.isPointLight===!0?p:d,o.localClippingEnabled&&z.clipShadows===!0&&Array.isArray(z.clippingPlanes)&&z.clippingPlanes.length!==0||z.displacementMap&&z.displacementScale!==0||z.alphaMap&&z.alphaTest>0||z.map&&z.alphaTest>0){const it=w.uuid,$=z.uuid;let _t=g[it];_t===void 0&&(_t={},g[it]=_t);let ft=_t[$];ft===void 0&&(ft=w.clone(),_t[$]=ft,z.addEventListener("dispose",J)),w=ft}if(w.visible=z.visible,w.wireframe=z.wireframe,N===Da?w.side=z.shadowSide!==null?z.shadowSide:z.side:w.side=z.shadowSide!==null?z.shadowSide:m[z.side],w.alphaMap=z.alphaMap,w.alphaTest=z.alphaTest,w.map=z.map,w.clipShadows=z.clipShadows,w.clippingPlanes=z.clippingPlanes,w.clipIntersection=z.clipIntersection,w.displacementMap=z.displacementMap,w.displacementScale=z.displacementScale,w.displacementBias=z.displacementBias,w.wireframeLinewidth=z.wireframeLinewidth,w.linewidth=z.linewidth,F.isPointLight===!0&&w.isMeshDistanceMaterial===!0){const it=o.properties.get(w);it.light=F}return w}function D(B,z,F,N,w){if(B.visible===!1)return;if(B.layers.test(z.layers)&&(B.isMesh||B.isLine||B.isPoints)&&(B.castShadow||B.receiveShadow&&w===Da)&&(!B.frustumCulled||s.intersectsObject(B))){B.modelViewMatrix.multiplyMatrices(F.matrixWorldInverse,B.matrixWorld);const $=e.update(B),_t=B.material;if(Array.isArray(_t)){const ft=$.groups;for(let k=0,st=ft.length;k<st;k++){const Y=ft[k],ht=_t[Y.materialIndex];if(ht&&ht.visible){const dt=U(B,ht,N,w);B.onBeforeShadow(o,B,z,F,$,dt,Y),o.renderBufferDirect(F,null,$,dt,B,Y),B.onAfterShadow(o,B,z,F,$,dt,Y)}}}else if(_t.visible){const ft=U(B,_t,N,w);B.onBeforeShadow(o,B,z,F,$,ft,null),o.renderBufferDirect(F,null,$,ft,B,null),B.onAfterShadow(o,B,z,F,$,ft,null)}}const it=B.children;for(let $=0,_t=it.length;$<_t;$++)D(it[$],z,F,N,w)}function J(B){B.target.removeEventListener("dispose",J);for(const F in g){const N=g[F],w=B.target.uuid;w in N&&(N[w].dispose(),delete N[w])}}}const xC={[vp]:yp,[Sp]:Ep,[xp]:Tp,[xo]:Mp,[yp]:vp,[Ep]:Sp,[Tp]:xp,[Mp]:xo};function MC(o,e){function i(){let V=!1;const Lt=new fn;let ct=null;const yt=new fn(0,0,0,0);return{setMask:function(Ot){ct!==Ot&&!V&&(o.colorMask(Ot,Ot,Ot,Ot),ct=Ot)},setLocked:function(Ot){V=Ot},setClear:function(Ot,Bt,ce,Ze,on){on===!0&&(Ot*=Ze,Bt*=Ze,ce*=Ze),Lt.set(Ot,Bt,ce,Ze),yt.equals(Lt)===!1&&(o.clearColor(Ot,Bt,ce,Ze),yt.copy(Lt))},reset:function(){V=!1,ct=null,yt.set(-1,0,0,0)}}}function s(){let V=!1,Lt=!1,ct=null,yt=null,Ot=null;return{setReversed:function(Bt){if(Lt!==Bt){const ce=e.get("EXT_clip_control");Lt?ce.clipControlEXT(ce.LOWER_LEFT_EXT,ce.ZERO_TO_ONE_EXT):ce.clipControlEXT(ce.LOWER_LEFT_EXT,ce.NEGATIVE_ONE_TO_ONE_EXT);const Ze=Ot;Ot=null,this.setClear(Ze)}Lt=Bt},getReversed:function(){return Lt},setTest:function(Bt){Bt?at(o.DEPTH_TEST):Et(o.DEPTH_TEST)},setMask:function(Bt){ct!==Bt&&!V&&(o.depthMask(Bt),ct=Bt)},setFunc:function(Bt){if(Lt&&(Bt=xC[Bt]),yt!==Bt){switch(Bt){case vp:o.depthFunc(o.NEVER);break;case yp:o.depthFunc(o.ALWAYS);break;case Sp:o.depthFunc(o.LESS);break;case xo:o.depthFunc(o.LEQUAL);break;case xp:o.depthFunc(o.EQUAL);break;case Mp:o.depthFunc(o.GEQUAL);break;case Ep:o.depthFunc(o.GREATER);break;case Tp:o.depthFunc(o.NOTEQUAL);break;default:o.depthFunc(o.LEQUAL)}yt=Bt}},setLocked:function(Bt){V=Bt},setClear:function(Bt){Ot!==Bt&&(Lt&&(Bt=1-Bt),o.clearDepth(Bt),Ot=Bt)},reset:function(){V=!1,ct=null,yt=null,Ot=null,Lt=!1}}}function l(){let V=!1,Lt=null,ct=null,yt=null,Ot=null,Bt=null,ce=null,Ze=null,on=null;return{setTest:function(Te){V||(Te?at(o.STENCIL_TEST):Et(o.STENCIL_TEST))},setMask:function(Te){Lt!==Te&&!V&&(o.stencilMask(Te),Lt=Te)},setFunc:function(Te,ke,ln){(ct!==Te||yt!==ke||Ot!==ln)&&(o.stencilFunc(Te,ke,ln),ct=Te,yt=ke,Ot=ln)},setOp:function(Te,ke,ln){(Bt!==Te||ce!==ke||Ze!==ln)&&(o.stencilOp(Te,ke,ln),Bt=Te,ce=ke,Ze=ln)},setLocked:function(Te){V=Te},setClear:function(Te){on!==Te&&(o.clearStencil(Te),on=Te)},reset:function(){V=!1,Lt=null,ct=null,yt=null,Ot=null,Bt=null,ce=null,Ze=null,on=null}}}const c=new i,h=new s,d=new l,p=new WeakMap,g=new WeakMap;let y={},m={},S=new WeakMap,M=[],T=null,A=!1,x=null,v=null,L=null,U=null,D=null,J=null,B=null,z=new ze(0,0,0),F=0,N=!1,w=null,H=null,it=null,$=null,_t=null;const ft=o.getParameter(o.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let k=!1,st=0;const Y=o.getParameter(o.VERSION);Y.indexOf("WebGL")!==-1?(st=parseFloat(/^WebGL (\d)/.exec(Y)[1]),k=st>=1):Y.indexOf("OpenGL ES")!==-1&&(st=parseFloat(/^OpenGL ES (\d)/.exec(Y)[1]),k=st>=2);let ht=null,dt={};const Pt=o.getParameter(o.SCISSOR_BOX),Jt=o.getParameter(o.VIEWPORT),ue=new fn().fromArray(Pt),C=new fn().fromArray(Jt);function P(V,Lt,ct,yt){const Ot=new Uint8Array(4),Bt=o.createTexture();o.bindTexture(V,Bt),o.texParameteri(V,o.TEXTURE_MIN_FILTER,o.NEAREST),o.texParameteri(V,o.TEXTURE_MAG_FILTER,o.NEAREST);for(let ce=0;ce<ct;ce++)V===o.TEXTURE_3D||V===o.TEXTURE_2D_ARRAY?o.texImage3D(Lt,0,o.RGBA,1,1,yt,0,o.RGBA,o.UNSIGNED_BYTE,Ot):o.texImage2D(Lt+ce,0,o.RGBA,1,1,0,o.RGBA,o.UNSIGNED_BYTE,Ot);return Bt}const lt={};lt[o.TEXTURE_2D]=P(o.TEXTURE_2D,o.TEXTURE_2D,1),lt[o.TEXTURE_CUBE_MAP]=P(o.TEXTURE_CUBE_MAP,o.TEXTURE_CUBE_MAP_POSITIVE_X,6),lt[o.TEXTURE_2D_ARRAY]=P(o.TEXTURE_2D_ARRAY,o.TEXTURE_2D_ARRAY,1,1),lt[o.TEXTURE_3D]=P(o.TEXTURE_3D,o.TEXTURE_3D,1,1),c.setClear(0,0,0,1),h.setClear(1),d.setClear(0),at(o.DEPTH_TEST),h.setFunc(xo),oe(!1),ae(Vv),at(o.CULL_FACE),K(Ms);function at(V){y[V]!==!0&&(o.enable(V),y[V]=!0)}function Et(V){y[V]!==!1&&(o.disable(V),y[V]=!1)}function wt(V,Lt){return m[V]!==Lt?(o.bindFramebuffer(V,Lt),m[V]=Lt,V===o.DRAW_FRAMEBUFFER&&(m[o.FRAMEBUFFER]=Lt),V===o.FRAMEBUFFER&&(m[o.DRAW_FRAMEBUFFER]=Lt),!0):!1}function Dt(V,Lt){let ct=M,yt=!1;if(V){ct=S.get(Lt),ct===void 0&&(ct=[],S.set(Lt,ct));const Ot=V.textures;if(ct.length!==Ot.length||ct[0]!==o.COLOR_ATTACHMENT0){for(let Bt=0,ce=Ot.length;Bt<ce;Bt++)ct[Bt]=o.COLOR_ATTACHMENT0+Bt;ct.length=Ot.length,yt=!0}}else ct[0]!==o.BACK&&(ct[0]=o.BACK,yt=!0);yt&&o.drawBuffers(ct)}function At(V){return T!==V?(o.useProgram(V),T=V,!0):!1}const Ct={[er]:o.FUNC_ADD,[zE]:o.FUNC_SUBTRACT,[IE]:o.FUNC_REVERSE_SUBTRACT};Ct[BE]=o.MIN,Ct[FE]=o.MAX;const De={[HE]:o.ZERO,[GE]:o.ONE,[VE]:o.SRC_COLOR,[gp]:o.SRC_ALPHA,[jE]:o.SRC_ALPHA_SATURATE,[qE]:o.DST_COLOR,[kE]:o.DST_ALPHA,[XE]:o.ONE_MINUS_SRC_COLOR,[_p]:o.ONE_MINUS_SRC_ALPHA,[WE]:o.ONE_MINUS_DST_COLOR,[YE]:o.ONE_MINUS_DST_ALPHA,[ZE]:o.CONSTANT_COLOR,[KE]:o.ONE_MINUS_CONSTANT_COLOR,[QE]:o.CONSTANT_ALPHA,[JE]:o.ONE_MINUS_CONSTANT_ALPHA};function K(V,Lt,ct,yt,Ot,Bt,ce,Ze,on,Te){if(V===Ms){A===!0&&(Et(o.BLEND),A=!1);return}if(A===!1&&(at(o.BLEND),A=!0),V!==PE){if(V!==x||Te!==N){if((v!==er||D!==er)&&(o.blendEquation(o.FUNC_ADD),v=er,D=er),Te)switch(V){case vo:o.blendFuncSeparate(o.ONE,o.ONE_MINUS_SRC_ALPHA,o.ONE,o.ONE_MINUS_SRC_ALPHA);break;case Nl:o.blendFunc(o.ONE,o.ONE);break;case Xv:o.blendFuncSeparate(o.ZERO,o.ONE_MINUS_SRC_COLOR,o.ZERO,o.ONE);break;case kv:o.blendFuncSeparate(o.ZERO,o.SRC_COLOR,o.ZERO,o.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",V);break}else switch(V){case vo:o.blendFuncSeparate(o.SRC_ALPHA,o.ONE_MINUS_SRC_ALPHA,o.ONE,o.ONE_MINUS_SRC_ALPHA);break;case Nl:o.blendFunc(o.SRC_ALPHA,o.ONE);break;case Xv:o.blendFuncSeparate(o.ZERO,o.ONE_MINUS_SRC_COLOR,o.ZERO,o.ONE);break;case kv:o.blendFunc(o.ZERO,o.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",V);break}L=null,U=null,J=null,B=null,z.set(0,0,0),F=0,x=V,N=Te}return}Ot=Ot||Lt,Bt=Bt||ct,ce=ce||yt,(Lt!==v||Ot!==D)&&(o.blendEquationSeparate(Ct[Lt],Ct[Ot]),v=Lt,D=Ot),(ct!==L||yt!==U||Bt!==J||ce!==B)&&(o.blendFuncSeparate(De[ct],De[yt],De[Bt],De[ce]),L=ct,U=yt,J=Bt,B=ce),(Ze.equals(z)===!1||on!==F)&&(o.blendColor(Ze.r,Ze.g,Ze.b,on),z.copy(Ze),F=on),x=V,N=!1}function an(V,Lt){V.side===Ua?Et(o.CULL_FACE):at(o.CULL_FACE);let ct=V.side===ci;Lt&&(ct=!ct),oe(ct),V.blending===vo&&V.transparent===!1?K(Ms):K(V.blending,V.blendEquation,V.blendSrc,V.blendDst,V.blendEquationAlpha,V.blendSrcAlpha,V.blendDstAlpha,V.blendColor,V.blendAlpha,V.premultipliedAlpha),h.setFunc(V.depthFunc),h.setTest(V.depthTest),h.setMask(V.depthWrite),c.setMask(V.colorWrite);const yt=V.stencilWrite;d.setTest(yt),yt&&(d.setMask(V.stencilWriteMask),d.setFunc(V.stencilFunc,V.stencilRef,V.stencilFuncMask),d.setOp(V.stencilFail,V.stencilZFail,V.stencilZPass)),Se(V.polygonOffset,V.polygonOffsetFactor,V.polygonOffsetUnits),V.alphaToCoverage===!0?at(o.SAMPLE_ALPHA_TO_COVERAGE):Et(o.SAMPLE_ALPHA_TO_COVERAGE)}function oe(V){w!==V&&(V?o.frontFace(o.CW):o.frontFace(o.CCW),w=V)}function ae(V){V!==NE?(at(o.CULL_FACE),V!==H&&(V===Vv?o.cullFace(o.BACK):V===LE?o.cullFace(o.FRONT):o.cullFace(o.FRONT_AND_BACK))):Et(o.CULL_FACE),H=V}function Nt(V){V!==it&&(k&&o.lineWidth(V),it=V)}function Se(V,Lt,ct){V?(at(o.POLYGON_OFFSET_FILL),($!==Lt||_t!==ct)&&(o.polygonOffset(Lt,ct),$=Lt,_t=ct)):Et(o.POLYGON_OFFSET_FILL)}function qt(V){V?at(o.SCISSOR_TEST):Et(o.SCISSOR_TEST)}function O(V){V===void 0&&(V=o.TEXTURE0+ft-1),ht!==V&&(o.activeTexture(V),ht=V)}function b(V,Lt,ct){ct===void 0&&(ht===null?ct=o.TEXTURE0+ft-1:ct=ht);let yt=dt[ct];yt===void 0&&(yt={type:void 0,texture:void 0},dt[ct]=yt),(yt.type!==V||yt.texture!==Lt)&&(ht!==ct&&(o.activeTexture(ct),ht=ct),o.bindTexture(V,Lt||lt[V]),yt.type=V,yt.texture=Lt)}function nt(){const V=dt[ht];V!==void 0&&V.type!==void 0&&(o.bindTexture(V.type,null),V.type=void 0,V.texture=void 0)}function vt(){try{o.compressedTexImage2D.apply(o,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function xt(){try{o.compressedTexImage3D.apply(o,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function mt(){try{o.texSubImage2D.apply(o,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function Wt(){try{o.texSubImage3D.apply(o,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function zt(){try{o.compressedTexSubImage2D.apply(o,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function It(){try{o.compressedTexSubImage3D.apply(o,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function fe(){try{o.texStorage2D.apply(o,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function Tt(){try{o.texStorage3D.apply(o,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function Vt(){try{o.texImage2D.apply(o,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function ne(){try{o.texImage3D.apply(o,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function re(V){ue.equals(V)===!1&&(o.scissor(V.x,V.y,V.z,V.w),ue.copy(V))}function Xt(V){C.equals(V)===!1&&(o.viewport(V.x,V.y,V.z,V.w),C.copy(V))}function me(V,Lt){let ct=g.get(Lt);ct===void 0&&(ct=new WeakMap,g.set(Lt,ct));let yt=ct.get(V);yt===void 0&&(yt=o.getUniformBlockIndex(Lt,V.name),ct.set(V,yt))}function de(V,Lt){const yt=g.get(Lt).get(V);p.get(Lt)!==yt&&(o.uniformBlockBinding(Lt,yt,V.__bindingPointIndex),p.set(Lt,yt))}function Be(){o.disable(o.BLEND),o.disable(o.CULL_FACE),o.disable(o.DEPTH_TEST),o.disable(o.POLYGON_OFFSET_FILL),o.disable(o.SCISSOR_TEST),o.disable(o.STENCIL_TEST),o.disable(o.SAMPLE_ALPHA_TO_COVERAGE),o.blendEquation(o.FUNC_ADD),o.blendFunc(o.ONE,o.ZERO),o.blendFuncSeparate(o.ONE,o.ZERO,o.ONE,o.ZERO),o.blendColor(0,0,0,0),o.colorMask(!0,!0,!0,!0),o.clearColor(0,0,0,0),o.depthMask(!0),o.depthFunc(o.LESS),h.setReversed(!1),o.clearDepth(1),o.stencilMask(4294967295),o.stencilFunc(o.ALWAYS,0,4294967295),o.stencilOp(o.KEEP,o.KEEP,o.KEEP),o.clearStencil(0),o.cullFace(o.BACK),o.frontFace(o.CCW),o.polygonOffset(0,0),o.activeTexture(o.TEXTURE0),o.bindFramebuffer(o.FRAMEBUFFER,null),o.bindFramebuffer(o.DRAW_FRAMEBUFFER,null),o.bindFramebuffer(o.READ_FRAMEBUFFER,null),o.useProgram(null),o.lineWidth(1),o.scissor(0,0,o.canvas.width,o.canvas.height),o.viewport(0,0,o.canvas.width,o.canvas.height),y={},ht=null,dt={},m={},S=new WeakMap,M=[],T=null,A=!1,x=null,v=null,L=null,U=null,D=null,J=null,B=null,z=new ze(0,0,0),F=0,N=!1,w=null,H=null,it=null,$=null,_t=null,ue.set(0,0,o.canvas.width,o.canvas.height),C.set(0,0,o.canvas.width,o.canvas.height),c.reset(),h.reset(),d.reset()}return{buffers:{color:c,depth:h,stencil:d},enable:at,disable:Et,bindFramebuffer:wt,drawBuffers:Dt,useProgram:At,setBlending:K,setMaterial:an,setFlipSided:oe,setCullFace:ae,setLineWidth:Nt,setPolygonOffset:Se,setScissorTest:qt,activeTexture:O,bindTexture:b,unbindTexture:nt,compressedTexImage2D:vt,compressedTexImage3D:xt,texImage2D:Vt,texImage3D:ne,updateUBOMapping:me,uniformBlockBinding:de,texStorage2D:fe,texStorage3D:Tt,texSubImage2D:mt,texSubImage3D:Wt,compressedTexSubImage2D:zt,compressedTexSubImage3D:It,scissor:re,viewport:Xt,reset:Be}}function Iy(o,e,i,s){const l=EC(s);switch(i){case uS:return o*e;case fS:return o*e;case hS:return o*e*2;case dS:return o*e/l.components*l.byteLength;case mm:return o*e/l.components*l.byteLength;case pS:return o*e*2/l.components*l.byteLength;case gm:return o*e*2/l.components*l.byteLength;case cS:return o*e*3/l.components*l.byteLength;case ji:return o*e*4/l.components*l.byteLength;case _m:return o*e*4/l.components*l.byteLength;case Hc:case Gc:return Math.floor((o+3)/4)*Math.floor((e+3)/4)*8;case Vc:case Xc:return Math.floor((o+3)/4)*Math.floor((e+3)/4)*16;case Dp:case Np:return Math.max(o,16)*Math.max(e,8)/4;case wp:case Up:return Math.max(o,8)*Math.max(e,8)/2;case Lp:case Op:return Math.floor((o+3)/4)*Math.floor((e+3)/4)*8;case Pp:return Math.floor((o+3)/4)*Math.floor((e+3)/4)*16;case zp:return Math.floor((o+3)/4)*Math.floor((e+3)/4)*16;case Ip:return Math.floor((o+4)/5)*Math.floor((e+3)/4)*16;case Bp:return Math.floor((o+4)/5)*Math.floor((e+4)/5)*16;case Fp:return Math.floor((o+5)/6)*Math.floor((e+4)/5)*16;case Hp:return Math.floor((o+5)/6)*Math.floor((e+5)/6)*16;case Gp:return Math.floor((o+7)/8)*Math.floor((e+4)/5)*16;case Vp:return Math.floor((o+7)/8)*Math.floor((e+5)/6)*16;case Xp:return Math.floor((o+7)/8)*Math.floor((e+7)/8)*16;case kp:return Math.floor((o+9)/10)*Math.floor((e+4)/5)*16;case Yp:return Math.floor((o+9)/10)*Math.floor((e+5)/6)*16;case qp:return Math.floor((o+9)/10)*Math.floor((e+7)/8)*16;case Wp:return Math.floor((o+9)/10)*Math.floor((e+9)/10)*16;case jp:return Math.floor((o+11)/12)*Math.floor((e+9)/10)*16;case Zp:return Math.floor((o+11)/12)*Math.floor((e+11)/12)*16;case kc:case Kp:case Qp:return Math.ceil(o/4)*Math.ceil(e/4)*16;case mS:case Jp:return Math.ceil(o/4)*Math.ceil(e/4)*8;case $p:case tm:return Math.ceil(o/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${i} format.`)}function EC(o){switch(o){case za:case rS:return{byteLength:1,components:1};case zl:case oS:case Il:return{byteLength:2,components:1};case dm:case pm:return{byteLength:2,components:4};case rr:case hm:case Na:return{byteLength:4,components:1};case lS:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${o}.`)}function TC(o,e,i,s,l,c,h){const d=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,p=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),g=new Kt,y=new WeakMap;let m;const S=new WeakMap;let M=!1;try{M=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function T(O,b){return M?new OffscreenCanvas(O,b):jc("canvas")}function A(O,b,nt){let vt=1;const xt=qt(O);if((xt.width>nt||xt.height>nt)&&(vt=nt/Math.max(xt.width,xt.height)),vt<1)if(typeof HTMLImageElement<"u"&&O instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&O instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&O instanceof ImageBitmap||typeof VideoFrame<"u"&&O instanceof VideoFrame){const mt=Math.floor(vt*xt.width),Wt=Math.floor(vt*xt.height);m===void 0&&(m=T(mt,Wt));const zt=b?T(mt,Wt):m;return zt.width=mt,zt.height=Wt,zt.getContext("2d").drawImage(O,0,0,mt,Wt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+xt.width+"x"+xt.height+") to ("+mt+"x"+Wt+")."),zt}else return"data"in O&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+xt.width+"x"+xt.height+")."),O;return O}function x(O){return O.generateMipmaps}function v(O){o.generateMipmap(O)}function L(O){return O.isWebGLCubeRenderTarget?o.TEXTURE_CUBE_MAP:O.isWebGL3DRenderTarget?o.TEXTURE_3D:O.isWebGLArrayRenderTarget||O.isCompressedArrayTexture?o.TEXTURE_2D_ARRAY:o.TEXTURE_2D}function U(O,b,nt,vt,xt=!1){if(O!==null){if(o[O]!==void 0)return o[O];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+O+"'")}let mt=b;if(b===o.RED&&(nt===o.FLOAT&&(mt=o.R32F),nt===o.HALF_FLOAT&&(mt=o.R16F),nt===o.UNSIGNED_BYTE&&(mt=o.R8)),b===o.RED_INTEGER&&(nt===o.UNSIGNED_BYTE&&(mt=o.R8UI),nt===o.UNSIGNED_SHORT&&(mt=o.R16UI),nt===o.UNSIGNED_INT&&(mt=o.R32UI),nt===o.BYTE&&(mt=o.R8I),nt===o.SHORT&&(mt=o.R16I),nt===o.INT&&(mt=o.R32I)),b===o.RG&&(nt===o.FLOAT&&(mt=o.RG32F),nt===o.HALF_FLOAT&&(mt=o.RG16F),nt===o.UNSIGNED_BYTE&&(mt=o.RG8)),b===o.RG_INTEGER&&(nt===o.UNSIGNED_BYTE&&(mt=o.RG8UI),nt===o.UNSIGNED_SHORT&&(mt=o.RG16UI),nt===o.UNSIGNED_INT&&(mt=o.RG32UI),nt===o.BYTE&&(mt=o.RG8I),nt===o.SHORT&&(mt=o.RG16I),nt===o.INT&&(mt=o.RG32I)),b===o.RGB_INTEGER&&(nt===o.UNSIGNED_BYTE&&(mt=o.RGB8UI),nt===o.UNSIGNED_SHORT&&(mt=o.RGB16UI),nt===o.UNSIGNED_INT&&(mt=o.RGB32UI),nt===o.BYTE&&(mt=o.RGB8I),nt===o.SHORT&&(mt=o.RGB16I),nt===o.INT&&(mt=o.RGB32I)),b===o.RGBA_INTEGER&&(nt===o.UNSIGNED_BYTE&&(mt=o.RGBA8UI),nt===o.UNSIGNED_SHORT&&(mt=o.RGBA16UI),nt===o.UNSIGNED_INT&&(mt=o.RGBA32UI),nt===o.BYTE&&(mt=o.RGBA8I),nt===o.SHORT&&(mt=o.RGBA16I),nt===o.INT&&(mt=o.RGBA32I)),b===o.RGB&&nt===o.UNSIGNED_INT_5_9_9_9_REV&&(mt=o.RGB9_E5),b===o.RGBA){const Wt=xt?tf:Oe.getTransfer(vt);nt===o.FLOAT&&(mt=o.RGBA32F),nt===o.HALF_FLOAT&&(mt=o.RGBA16F),nt===o.UNSIGNED_BYTE&&(mt=Wt===qe?o.SRGB8_ALPHA8:o.RGBA8),nt===o.UNSIGNED_SHORT_4_4_4_4&&(mt=o.RGBA4),nt===o.UNSIGNED_SHORT_5_5_5_1&&(mt=o.RGB5_A1)}return(mt===o.R16F||mt===o.R32F||mt===o.RG16F||mt===o.RG32F||mt===o.RGBA16F||mt===o.RGBA32F)&&e.get("EXT_color_buffer_float"),mt}function D(O,b){let nt;return O?b===null||b===rr||b===To?nt=o.DEPTH24_STENCIL8:b===Na?nt=o.DEPTH32F_STENCIL8:b===zl&&(nt=o.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):b===null||b===rr||b===To?nt=o.DEPTH_COMPONENT24:b===Na?nt=o.DEPTH_COMPONENT32F:b===zl&&(nt=o.DEPTH_COMPONENT16),nt}function J(O,b){return x(O)===!0||O.isFramebufferTexture&&O.minFilter!==Zi&&O.minFilter!==ca?Math.log2(Math.max(b.width,b.height))+1:O.mipmaps!==void 0&&O.mipmaps.length>0?O.mipmaps.length:O.isCompressedTexture&&Array.isArray(O.image)?b.mipmaps.length:1}function B(O){const b=O.target;b.removeEventListener("dispose",B),F(b),b.isVideoTexture&&y.delete(b)}function z(O){const b=O.target;b.removeEventListener("dispose",z),w(b)}function F(O){const b=s.get(O);if(b.__webglInit===void 0)return;const nt=O.source,vt=S.get(nt);if(vt){const xt=vt[b.__cacheKey];xt.usedTimes--,xt.usedTimes===0&&N(O),Object.keys(vt).length===0&&S.delete(nt)}s.remove(O)}function N(O){const b=s.get(O);o.deleteTexture(b.__webglTexture);const nt=O.source,vt=S.get(nt);delete vt[b.__cacheKey],h.memory.textures--}function w(O){const b=s.get(O);if(O.depthTexture&&(O.depthTexture.dispose(),s.remove(O.depthTexture)),O.isWebGLCubeRenderTarget)for(let vt=0;vt<6;vt++){if(Array.isArray(b.__webglFramebuffer[vt]))for(let xt=0;xt<b.__webglFramebuffer[vt].length;xt++)o.deleteFramebuffer(b.__webglFramebuffer[vt][xt]);else o.deleteFramebuffer(b.__webglFramebuffer[vt]);b.__webglDepthbuffer&&o.deleteRenderbuffer(b.__webglDepthbuffer[vt])}else{if(Array.isArray(b.__webglFramebuffer))for(let vt=0;vt<b.__webglFramebuffer.length;vt++)o.deleteFramebuffer(b.__webglFramebuffer[vt]);else o.deleteFramebuffer(b.__webglFramebuffer);if(b.__webglDepthbuffer&&o.deleteRenderbuffer(b.__webglDepthbuffer),b.__webglMultisampledFramebuffer&&o.deleteFramebuffer(b.__webglMultisampledFramebuffer),b.__webglColorRenderbuffer)for(let vt=0;vt<b.__webglColorRenderbuffer.length;vt++)b.__webglColorRenderbuffer[vt]&&o.deleteRenderbuffer(b.__webglColorRenderbuffer[vt]);b.__webglDepthRenderbuffer&&o.deleteRenderbuffer(b.__webglDepthRenderbuffer)}const nt=O.textures;for(let vt=0,xt=nt.length;vt<xt;vt++){const mt=s.get(nt[vt]);mt.__webglTexture&&(o.deleteTexture(mt.__webglTexture),h.memory.textures--),s.remove(nt[vt])}s.remove(O)}let H=0;function it(){H=0}function $(){const O=H;return O>=l.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+O+" texture units while this GPU supports only "+l.maxTextures),H+=1,O}function _t(O){const b=[];return b.push(O.wrapS),b.push(O.wrapT),b.push(O.wrapR||0),b.push(O.magFilter),b.push(O.minFilter),b.push(O.anisotropy),b.push(O.internalFormat),b.push(O.format),b.push(O.type),b.push(O.generateMipmaps),b.push(O.premultiplyAlpha),b.push(O.flipY),b.push(O.unpackAlignment),b.push(O.colorSpace),b.join()}function ft(O,b){const nt=s.get(O);if(O.isVideoTexture&&Nt(O),O.isRenderTargetTexture===!1&&O.version>0&&nt.__version!==O.version){const vt=O.image;if(vt===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(vt.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{C(nt,O,b);return}}i.bindTexture(o.TEXTURE_2D,nt.__webglTexture,o.TEXTURE0+b)}function k(O,b){const nt=s.get(O);if(O.version>0&&nt.__version!==O.version){C(nt,O,b);return}i.bindTexture(o.TEXTURE_2D_ARRAY,nt.__webglTexture,o.TEXTURE0+b)}function st(O,b){const nt=s.get(O);if(O.version>0&&nt.__version!==O.version){C(nt,O,b);return}i.bindTexture(o.TEXTURE_3D,nt.__webglTexture,o.TEXTURE0+b)}function Y(O,b){const nt=s.get(O);if(O.version>0&&nt.__version!==O.version){P(nt,O,b);return}i.bindTexture(o.TEXTURE_CUBE_MAP,nt.__webglTexture,o.TEXTURE0+b)}const ht={[Rp]:o.REPEAT,[ir]:o.CLAMP_TO_EDGE,[Cp]:o.MIRRORED_REPEAT},dt={[Zi]:o.NEAREST,[lT]:o.NEAREST_MIPMAP_NEAREST,[lc]:o.NEAREST_MIPMAP_LINEAR,[ca]:o.LINEAR,[Od]:o.LINEAR_MIPMAP_NEAREST,[ar]:o.LINEAR_MIPMAP_LINEAR},Pt={[dT]:o.NEVER,[yT]:o.ALWAYS,[pT]:o.LESS,[gS]:o.LEQUAL,[mT]:o.EQUAL,[vT]:o.GEQUAL,[gT]:o.GREATER,[_T]:o.NOTEQUAL};function Jt(O,b){if(b.type===Na&&e.has("OES_texture_float_linear")===!1&&(b.magFilter===ca||b.magFilter===Od||b.magFilter===lc||b.magFilter===ar||b.minFilter===ca||b.minFilter===Od||b.minFilter===lc||b.minFilter===ar)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),o.texParameteri(O,o.TEXTURE_WRAP_S,ht[b.wrapS]),o.texParameteri(O,o.TEXTURE_WRAP_T,ht[b.wrapT]),(O===o.TEXTURE_3D||O===o.TEXTURE_2D_ARRAY)&&o.texParameteri(O,o.TEXTURE_WRAP_R,ht[b.wrapR]),o.texParameteri(O,o.TEXTURE_MAG_FILTER,dt[b.magFilter]),o.texParameteri(O,o.TEXTURE_MIN_FILTER,dt[b.minFilter]),b.compareFunction&&(o.texParameteri(O,o.TEXTURE_COMPARE_MODE,o.COMPARE_REF_TO_TEXTURE),o.texParameteri(O,o.TEXTURE_COMPARE_FUNC,Pt[b.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(b.magFilter===Zi||b.minFilter!==lc&&b.minFilter!==ar||b.type===Na&&e.has("OES_texture_float_linear")===!1)return;if(b.anisotropy>1||s.get(b).__currentAnisotropy){const nt=e.get("EXT_texture_filter_anisotropic");o.texParameterf(O,nt.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,l.getMaxAnisotropy())),s.get(b).__currentAnisotropy=b.anisotropy}}}function ue(O,b){let nt=!1;O.__webglInit===void 0&&(O.__webglInit=!0,b.addEventListener("dispose",B));const vt=b.source;let xt=S.get(vt);xt===void 0&&(xt={},S.set(vt,xt));const mt=_t(b);if(mt!==O.__cacheKey){xt[mt]===void 0&&(xt[mt]={texture:o.createTexture(),usedTimes:0},h.memory.textures++,nt=!0),xt[mt].usedTimes++;const Wt=xt[O.__cacheKey];Wt!==void 0&&(xt[O.__cacheKey].usedTimes--,Wt.usedTimes===0&&N(b)),O.__cacheKey=mt,O.__webglTexture=xt[mt].texture}return nt}function C(O,b,nt){let vt=o.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(vt=o.TEXTURE_2D_ARRAY),b.isData3DTexture&&(vt=o.TEXTURE_3D);const xt=ue(O,b),mt=b.source;i.bindTexture(vt,O.__webglTexture,o.TEXTURE0+nt);const Wt=s.get(mt);if(mt.version!==Wt.__version||xt===!0){i.activeTexture(o.TEXTURE0+nt);const zt=Oe.getPrimaries(Oe.workingColorSpace),It=b.colorSpace===xs?null:Oe.getPrimaries(b.colorSpace),fe=b.colorSpace===xs||zt===It?o.NONE:o.BROWSER_DEFAULT_WEBGL;o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,b.flipY),o.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),o.pixelStorei(o.UNPACK_ALIGNMENT,b.unpackAlignment),o.pixelStorei(o.UNPACK_COLORSPACE_CONVERSION_WEBGL,fe);let Tt=A(b.image,!1,l.maxTextureSize);Tt=Se(b,Tt);const Vt=c.convert(b.format,b.colorSpace),ne=c.convert(b.type);let re=U(b.internalFormat,Vt,ne,b.colorSpace,b.isVideoTexture);Jt(vt,b);let Xt;const me=b.mipmaps,de=b.isVideoTexture!==!0,Be=Wt.__version===void 0||xt===!0,V=mt.dataReady,Lt=J(b,Tt);if(b.isDepthTexture)re=D(b.format===bo,b.type),Be&&(de?i.texStorage2D(o.TEXTURE_2D,1,re,Tt.width,Tt.height):i.texImage2D(o.TEXTURE_2D,0,re,Tt.width,Tt.height,0,Vt,ne,null));else if(b.isDataTexture)if(me.length>0){de&&Be&&i.texStorage2D(o.TEXTURE_2D,Lt,re,me[0].width,me[0].height);for(let ct=0,yt=me.length;ct<yt;ct++)Xt=me[ct],de?V&&i.texSubImage2D(o.TEXTURE_2D,ct,0,0,Xt.width,Xt.height,Vt,ne,Xt.data):i.texImage2D(o.TEXTURE_2D,ct,re,Xt.width,Xt.height,0,Vt,ne,Xt.data);b.generateMipmaps=!1}else de?(Be&&i.texStorage2D(o.TEXTURE_2D,Lt,re,Tt.width,Tt.height),V&&i.texSubImage2D(o.TEXTURE_2D,0,0,0,Tt.width,Tt.height,Vt,ne,Tt.data)):i.texImage2D(o.TEXTURE_2D,0,re,Tt.width,Tt.height,0,Vt,ne,Tt.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){de&&Be&&i.texStorage3D(o.TEXTURE_2D_ARRAY,Lt,re,me[0].width,me[0].height,Tt.depth);for(let ct=0,yt=me.length;ct<yt;ct++)if(Xt=me[ct],b.format!==ji)if(Vt!==null)if(de){if(V)if(b.layerUpdates.size>0){const Ot=Iy(Xt.width,Xt.height,b.format,b.type);for(const Bt of b.layerUpdates){const ce=Xt.data.subarray(Bt*Ot/Xt.data.BYTES_PER_ELEMENT,(Bt+1)*Ot/Xt.data.BYTES_PER_ELEMENT);i.compressedTexSubImage3D(o.TEXTURE_2D_ARRAY,ct,0,0,Bt,Xt.width,Xt.height,1,Vt,ce)}b.clearLayerUpdates()}else i.compressedTexSubImage3D(o.TEXTURE_2D_ARRAY,ct,0,0,0,Xt.width,Xt.height,Tt.depth,Vt,Xt.data)}else i.compressedTexImage3D(o.TEXTURE_2D_ARRAY,ct,re,Xt.width,Xt.height,Tt.depth,0,Xt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else de?V&&i.texSubImage3D(o.TEXTURE_2D_ARRAY,ct,0,0,0,Xt.width,Xt.height,Tt.depth,Vt,ne,Xt.data):i.texImage3D(o.TEXTURE_2D_ARRAY,ct,re,Xt.width,Xt.height,Tt.depth,0,Vt,ne,Xt.data)}else{de&&Be&&i.texStorage2D(o.TEXTURE_2D,Lt,re,me[0].width,me[0].height);for(let ct=0,yt=me.length;ct<yt;ct++)Xt=me[ct],b.format!==ji?Vt!==null?de?V&&i.compressedTexSubImage2D(o.TEXTURE_2D,ct,0,0,Xt.width,Xt.height,Vt,Xt.data):i.compressedTexImage2D(o.TEXTURE_2D,ct,re,Xt.width,Xt.height,0,Xt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):de?V&&i.texSubImage2D(o.TEXTURE_2D,ct,0,0,Xt.width,Xt.height,Vt,ne,Xt.data):i.texImage2D(o.TEXTURE_2D,ct,re,Xt.width,Xt.height,0,Vt,ne,Xt.data)}else if(b.isDataArrayTexture)if(de){if(Be&&i.texStorage3D(o.TEXTURE_2D_ARRAY,Lt,re,Tt.width,Tt.height,Tt.depth),V)if(b.layerUpdates.size>0){const ct=Iy(Tt.width,Tt.height,b.format,b.type);for(const yt of b.layerUpdates){const Ot=Tt.data.subarray(yt*ct/Tt.data.BYTES_PER_ELEMENT,(yt+1)*ct/Tt.data.BYTES_PER_ELEMENT);i.texSubImage3D(o.TEXTURE_2D_ARRAY,0,0,0,yt,Tt.width,Tt.height,1,Vt,ne,Ot)}b.clearLayerUpdates()}else i.texSubImage3D(o.TEXTURE_2D_ARRAY,0,0,0,0,Tt.width,Tt.height,Tt.depth,Vt,ne,Tt.data)}else i.texImage3D(o.TEXTURE_2D_ARRAY,0,re,Tt.width,Tt.height,Tt.depth,0,Vt,ne,Tt.data);else if(b.isData3DTexture)de?(Be&&i.texStorage3D(o.TEXTURE_3D,Lt,re,Tt.width,Tt.height,Tt.depth),V&&i.texSubImage3D(o.TEXTURE_3D,0,0,0,0,Tt.width,Tt.height,Tt.depth,Vt,ne,Tt.data)):i.texImage3D(o.TEXTURE_3D,0,re,Tt.width,Tt.height,Tt.depth,0,Vt,ne,Tt.data);else if(b.isFramebufferTexture){if(Be)if(de)i.texStorage2D(o.TEXTURE_2D,Lt,re,Tt.width,Tt.height);else{let ct=Tt.width,yt=Tt.height;for(let Ot=0;Ot<Lt;Ot++)i.texImage2D(o.TEXTURE_2D,Ot,re,ct,yt,0,Vt,ne,null),ct>>=1,yt>>=1}}else if(me.length>0){if(de&&Be){const ct=qt(me[0]);i.texStorage2D(o.TEXTURE_2D,Lt,re,ct.width,ct.height)}for(let ct=0,yt=me.length;ct<yt;ct++)Xt=me[ct],de?V&&i.texSubImage2D(o.TEXTURE_2D,ct,0,0,Vt,ne,Xt):i.texImage2D(o.TEXTURE_2D,ct,re,Vt,ne,Xt);b.generateMipmaps=!1}else if(de){if(Be){const ct=qt(Tt);i.texStorage2D(o.TEXTURE_2D,Lt,re,ct.width,ct.height)}V&&i.texSubImage2D(o.TEXTURE_2D,0,0,0,Vt,ne,Tt)}else i.texImage2D(o.TEXTURE_2D,0,re,Vt,ne,Tt);x(b)&&v(vt),Wt.__version=mt.version,b.onUpdate&&b.onUpdate(b)}O.__version=b.version}function P(O,b,nt){if(b.image.length!==6)return;const vt=ue(O,b),xt=b.source;i.bindTexture(o.TEXTURE_CUBE_MAP,O.__webglTexture,o.TEXTURE0+nt);const mt=s.get(xt);if(xt.version!==mt.__version||vt===!0){i.activeTexture(o.TEXTURE0+nt);const Wt=Oe.getPrimaries(Oe.workingColorSpace),zt=b.colorSpace===xs?null:Oe.getPrimaries(b.colorSpace),It=b.colorSpace===xs||Wt===zt?o.NONE:o.BROWSER_DEFAULT_WEBGL;o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,b.flipY),o.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),o.pixelStorei(o.UNPACK_ALIGNMENT,b.unpackAlignment),o.pixelStorei(o.UNPACK_COLORSPACE_CONVERSION_WEBGL,It);const fe=b.isCompressedTexture||b.image[0].isCompressedTexture,Tt=b.image[0]&&b.image[0].isDataTexture,Vt=[];for(let yt=0;yt<6;yt++)!fe&&!Tt?Vt[yt]=A(b.image[yt],!0,l.maxCubemapSize):Vt[yt]=Tt?b.image[yt].image:b.image[yt],Vt[yt]=Se(b,Vt[yt]);const ne=Vt[0],re=c.convert(b.format,b.colorSpace),Xt=c.convert(b.type),me=U(b.internalFormat,re,Xt,b.colorSpace),de=b.isVideoTexture!==!0,Be=mt.__version===void 0||vt===!0,V=xt.dataReady;let Lt=J(b,ne);Jt(o.TEXTURE_CUBE_MAP,b);let ct;if(fe){de&&Be&&i.texStorage2D(o.TEXTURE_CUBE_MAP,Lt,me,ne.width,ne.height);for(let yt=0;yt<6;yt++){ct=Vt[yt].mipmaps;for(let Ot=0;Ot<ct.length;Ot++){const Bt=ct[Ot];b.format!==ji?re!==null?de?V&&i.compressedTexSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Ot,0,0,Bt.width,Bt.height,re,Bt.data):i.compressedTexImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Ot,me,Bt.width,Bt.height,0,Bt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):de?V&&i.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Ot,0,0,Bt.width,Bt.height,re,Xt,Bt.data):i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Ot,me,Bt.width,Bt.height,0,re,Xt,Bt.data)}}}else{if(ct=b.mipmaps,de&&Be){ct.length>0&&Lt++;const yt=qt(Vt[0]);i.texStorage2D(o.TEXTURE_CUBE_MAP,Lt,me,yt.width,yt.height)}for(let yt=0;yt<6;yt++)if(Tt){de?V&&i.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,0,0,Vt[yt].width,Vt[yt].height,re,Xt,Vt[yt].data):i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,me,Vt[yt].width,Vt[yt].height,0,re,Xt,Vt[yt].data);for(let Ot=0;Ot<ct.length;Ot++){const ce=ct[Ot].image[yt].image;de?V&&i.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Ot+1,0,0,ce.width,ce.height,re,Xt,ce.data):i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Ot+1,me,ce.width,ce.height,0,re,Xt,ce.data)}}else{de?V&&i.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,0,0,re,Xt,Vt[yt]):i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,me,re,Xt,Vt[yt]);for(let Ot=0;Ot<ct.length;Ot++){const Bt=ct[Ot];de?V&&i.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Ot+1,0,0,re,Xt,Bt.image[yt]):i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Ot+1,me,re,Xt,Bt.image[yt])}}}x(b)&&v(o.TEXTURE_CUBE_MAP),mt.__version=xt.version,b.onUpdate&&b.onUpdate(b)}O.__version=b.version}function lt(O,b,nt,vt,xt,mt){const Wt=c.convert(nt.format,nt.colorSpace),zt=c.convert(nt.type),It=U(nt.internalFormat,Wt,zt,nt.colorSpace),fe=s.get(b),Tt=s.get(nt);if(Tt.__renderTarget=b,!fe.__hasExternalTextures){const Vt=Math.max(1,b.width>>mt),ne=Math.max(1,b.height>>mt);xt===o.TEXTURE_3D||xt===o.TEXTURE_2D_ARRAY?i.texImage3D(xt,mt,It,Vt,ne,b.depth,0,Wt,zt,null):i.texImage2D(xt,mt,It,Vt,ne,0,Wt,zt,null)}i.bindFramebuffer(o.FRAMEBUFFER,O),ae(b)?d.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,vt,xt,Tt.__webglTexture,0,oe(b)):(xt===o.TEXTURE_2D||xt>=o.TEXTURE_CUBE_MAP_POSITIVE_X&&xt<=o.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&o.framebufferTexture2D(o.FRAMEBUFFER,vt,xt,Tt.__webglTexture,mt),i.bindFramebuffer(o.FRAMEBUFFER,null)}function at(O,b,nt){if(o.bindRenderbuffer(o.RENDERBUFFER,O),b.depthBuffer){const vt=b.depthTexture,xt=vt&&vt.isDepthTexture?vt.type:null,mt=D(b.stencilBuffer,xt),Wt=b.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,zt=oe(b);ae(b)?d.renderbufferStorageMultisampleEXT(o.RENDERBUFFER,zt,mt,b.width,b.height):nt?o.renderbufferStorageMultisample(o.RENDERBUFFER,zt,mt,b.width,b.height):o.renderbufferStorage(o.RENDERBUFFER,mt,b.width,b.height),o.framebufferRenderbuffer(o.FRAMEBUFFER,Wt,o.RENDERBUFFER,O)}else{const vt=b.textures;for(let xt=0;xt<vt.length;xt++){const mt=vt[xt],Wt=c.convert(mt.format,mt.colorSpace),zt=c.convert(mt.type),It=U(mt.internalFormat,Wt,zt,mt.colorSpace),fe=oe(b);nt&&ae(b)===!1?o.renderbufferStorageMultisample(o.RENDERBUFFER,fe,It,b.width,b.height):ae(b)?d.renderbufferStorageMultisampleEXT(o.RENDERBUFFER,fe,It,b.width,b.height):o.renderbufferStorage(o.RENDERBUFFER,It,b.width,b.height)}}o.bindRenderbuffer(o.RENDERBUFFER,null)}function Et(O,b){if(b&&b.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(i.bindFramebuffer(o.FRAMEBUFFER,O),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const vt=s.get(b.depthTexture);vt.__renderTarget=b,(!vt.__webglTexture||b.depthTexture.image.width!==b.width||b.depthTexture.image.height!==b.height)&&(b.depthTexture.image.width=b.width,b.depthTexture.image.height=b.height,b.depthTexture.needsUpdate=!0),ft(b.depthTexture,0);const xt=vt.__webglTexture,mt=oe(b);if(b.depthTexture.format===yo)ae(b)?d.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,o.DEPTH_ATTACHMENT,o.TEXTURE_2D,xt,0,mt):o.framebufferTexture2D(o.FRAMEBUFFER,o.DEPTH_ATTACHMENT,o.TEXTURE_2D,xt,0);else if(b.depthTexture.format===bo)ae(b)?d.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,o.DEPTH_STENCIL_ATTACHMENT,o.TEXTURE_2D,xt,0,mt):o.framebufferTexture2D(o.FRAMEBUFFER,o.DEPTH_STENCIL_ATTACHMENT,o.TEXTURE_2D,xt,0);else throw new Error("Unknown depthTexture format")}function wt(O){const b=s.get(O),nt=O.isWebGLCubeRenderTarget===!0;if(b.__boundDepthTexture!==O.depthTexture){const vt=O.depthTexture;if(b.__depthDisposeCallback&&b.__depthDisposeCallback(),vt){const xt=()=>{delete b.__boundDepthTexture,delete b.__depthDisposeCallback,vt.removeEventListener("dispose",xt)};vt.addEventListener("dispose",xt),b.__depthDisposeCallback=xt}b.__boundDepthTexture=vt}if(O.depthTexture&&!b.__autoAllocateDepthBuffer){if(nt)throw new Error("target.depthTexture not supported in Cube render targets");Et(b.__webglFramebuffer,O)}else if(nt){b.__webglDepthbuffer=[];for(let vt=0;vt<6;vt++)if(i.bindFramebuffer(o.FRAMEBUFFER,b.__webglFramebuffer[vt]),b.__webglDepthbuffer[vt]===void 0)b.__webglDepthbuffer[vt]=o.createRenderbuffer(),at(b.__webglDepthbuffer[vt],O,!1);else{const xt=O.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,mt=b.__webglDepthbuffer[vt];o.bindRenderbuffer(o.RENDERBUFFER,mt),o.framebufferRenderbuffer(o.FRAMEBUFFER,xt,o.RENDERBUFFER,mt)}}else if(i.bindFramebuffer(o.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer===void 0)b.__webglDepthbuffer=o.createRenderbuffer(),at(b.__webglDepthbuffer,O,!1);else{const vt=O.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,xt=b.__webglDepthbuffer;o.bindRenderbuffer(o.RENDERBUFFER,xt),o.framebufferRenderbuffer(o.FRAMEBUFFER,vt,o.RENDERBUFFER,xt)}i.bindFramebuffer(o.FRAMEBUFFER,null)}function Dt(O,b,nt){const vt=s.get(O);b!==void 0&&lt(vt.__webglFramebuffer,O,O.texture,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,0),nt!==void 0&&wt(O)}function At(O){const b=O.texture,nt=s.get(O),vt=s.get(b);O.addEventListener("dispose",z);const xt=O.textures,mt=O.isWebGLCubeRenderTarget===!0,Wt=xt.length>1;if(Wt||(vt.__webglTexture===void 0&&(vt.__webglTexture=o.createTexture()),vt.__version=b.version,h.memory.textures++),mt){nt.__webglFramebuffer=[];for(let zt=0;zt<6;zt++)if(b.mipmaps&&b.mipmaps.length>0){nt.__webglFramebuffer[zt]=[];for(let It=0;It<b.mipmaps.length;It++)nt.__webglFramebuffer[zt][It]=o.createFramebuffer()}else nt.__webglFramebuffer[zt]=o.createFramebuffer()}else{if(b.mipmaps&&b.mipmaps.length>0){nt.__webglFramebuffer=[];for(let zt=0;zt<b.mipmaps.length;zt++)nt.__webglFramebuffer[zt]=o.createFramebuffer()}else nt.__webglFramebuffer=o.createFramebuffer();if(Wt)for(let zt=0,It=xt.length;zt<It;zt++){const fe=s.get(xt[zt]);fe.__webglTexture===void 0&&(fe.__webglTexture=o.createTexture(),h.memory.textures++)}if(O.samples>0&&ae(O)===!1){nt.__webglMultisampledFramebuffer=o.createFramebuffer(),nt.__webglColorRenderbuffer=[],i.bindFramebuffer(o.FRAMEBUFFER,nt.__webglMultisampledFramebuffer);for(let zt=0;zt<xt.length;zt++){const It=xt[zt];nt.__webglColorRenderbuffer[zt]=o.createRenderbuffer(),o.bindRenderbuffer(o.RENDERBUFFER,nt.__webglColorRenderbuffer[zt]);const fe=c.convert(It.format,It.colorSpace),Tt=c.convert(It.type),Vt=U(It.internalFormat,fe,Tt,It.colorSpace,O.isXRRenderTarget===!0),ne=oe(O);o.renderbufferStorageMultisample(o.RENDERBUFFER,ne,Vt,O.width,O.height),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+zt,o.RENDERBUFFER,nt.__webglColorRenderbuffer[zt])}o.bindRenderbuffer(o.RENDERBUFFER,null),O.depthBuffer&&(nt.__webglDepthRenderbuffer=o.createRenderbuffer(),at(nt.__webglDepthRenderbuffer,O,!0)),i.bindFramebuffer(o.FRAMEBUFFER,null)}}if(mt){i.bindTexture(o.TEXTURE_CUBE_MAP,vt.__webglTexture),Jt(o.TEXTURE_CUBE_MAP,b);for(let zt=0;zt<6;zt++)if(b.mipmaps&&b.mipmaps.length>0)for(let It=0;It<b.mipmaps.length;It++)lt(nt.__webglFramebuffer[zt][It],O,b,o.COLOR_ATTACHMENT0,o.TEXTURE_CUBE_MAP_POSITIVE_X+zt,It);else lt(nt.__webglFramebuffer[zt],O,b,o.COLOR_ATTACHMENT0,o.TEXTURE_CUBE_MAP_POSITIVE_X+zt,0);x(b)&&v(o.TEXTURE_CUBE_MAP),i.unbindTexture()}else if(Wt){for(let zt=0,It=xt.length;zt<It;zt++){const fe=xt[zt],Tt=s.get(fe);i.bindTexture(o.TEXTURE_2D,Tt.__webglTexture),Jt(o.TEXTURE_2D,fe),lt(nt.__webglFramebuffer,O,fe,o.COLOR_ATTACHMENT0+zt,o.TEXTURE_2D,0),x(fe)&&v(o.TEXTURE_2D)}i.unbindTexture()}else{let zt=o.TEXTURE_2D;if((O.isWebGL3DRenderTarget||O.isWebGLArrayRenderTarget)&&(zt=O.isWebGL3DRenderTarget?o.TEXTURE_3D:o.TEXTURE_2D_ARRAY),i.bindTexture(zt,vt.__webglTexture),Jt(zt,b),b.mipmaps&&b.mipmaps.length>0)for(let It=0;It<b.mipmaps.length;It++)lt(nt.__webglFramebuffer[It],O,b,o.COLOR_ATTACHMENT0,zt,It);else lt(nt.__webglFramebuffer,O,b,o.COLOR_ATTACHMENT0,zt,0);x(b)&&v(zt),i.unbindTexture()}O.depthBuffer&&wt(O)}function Ct(O){const b=O.textures;for(let nt=0,vt=b.length;nt<vt;nt++){const xt=b[nt];if(x(xt)){const mt=L(O),Wt=s.get(xt).__webglTexture;i.bindTexture(mt,Wt),v(mt),i.unbindTexture()}}}const De=[],K=[];function an(O){if(O.samples>0){if(ae(O)===!1){const b=O.textures,nt=O.width,vt=O.height;let xt=o.COLOR_BUFFER_BIT;const mt=O.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,Wt=s.get(O),zt=b.length>1;if(zt)for(let It=0;It<b.length;It++)i.bindFramebuffer(o.FRAMEBUFFER,Wt.__webglMultisampledFramebuffer),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+It,o.RENDERBUFFER,null),i.bindFramebuffer(o.FRAMEBUFFER,Wt.__webglFramebuffer),o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0+It,o.TEXTURE_2D,null,0);i.bindFramebuffer(o.READ_FRAMEBUFFER,Wt.__webglMultisampledFramebuffer),i.bindFramebuffer(o.DRAW_FRAMEBUFFER,Wt.__webglFramebuffer);for(let It=0;It<b.length;It++){if(O.resolveDepthBuffer&&(O.depthBuffer&&(xt|=o.DEPTH_BUFFER_BIT),O.stencilBuffer&&O.resolveStencilBuffer&&(xt|=o.STENCIL_BUFFER_BIT)),zt){o.framebufferRenderbuffer(o.READ_FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.RENDERBUFFER,Wt.__webglColorRenderbuffer[It]);const fe=s.get(b[It]).__webglTexture;o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,fe,0)}o.blitFramebuffer(0,0,nt,vt,0,0,nt,vt,xt,o.NEAREST),p===!0&&(De.length=0,K.length=0,De.push(o.COLOR_ATTACHMENT0+It),O.depthBuffer&&O.resolveDepthBuffer===!1&&(De.push(mt),K.push(mt),o.invalidateFramebuffer(o.DRAW_FRAMEBUFFER,K)),o.invalidateFramebuffer(o.READ_FRAMEBUFFER,De))}if(i.bindFramebuffer(o.READ_FRAMEBUFFER,null),i.bindFramebuffer(o.DRAW_FRAMEBUFFER,null),zt)for(let It=0;It<b.length;It++){i.bindFramebuffer(o.FRAMEBUFFER,Wt.__webglMultisampledFramebuffer),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+It,o.RENDERBUFFER,Wt.__webglColorRenderbuffer[It]);const fe=s.get(b[It]).__webglTexture;i.bindFramebuffer(o.FRAMEBUFFER,Wt.__webglFramebuffer),o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0+It,o.TEXTURE_2D,fe,0)}i.bindFramebuffer(o.DRAW_FRAMEBUFFER,Wt.__webglMultisampledFramebuffer)}else if(O.depthBuffer&&O.resolveDepthBuffer===!1&&p){const b=O.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT;o.invalidateFramebuffer(o.DRAW_FRAMEBUFFER,[b])}}}function oe(O){return Math.min(l.maxSamples,O.samples)}function ae(O){const b=s.get(O);return O.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function Nt(O){const b=h.render.frame;y.get(O)!==b&&(y.set(O,b),O.update())}function Se(O,b){const nt=O.colorSpace,vt=O.format,xt=O.type;return O.isCompressedTexture===!0||O.isVideoTexture===!0||nt!==Co&&nt!==xs&&(Oe.getTransfer(nt)===qe?(vt!==ji||xt!==za)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",nt)),b}function qt(O){return typeof HTMLImageElement<"u"&&O instanceof HTMLImageElement?(g.width=O.naturalWidth||O.width,g.height=O.naturalHeight||O.height):typeof VideoFrame<"u"&&O instanceof VideoFrame?(g.width=O.displayWidth,g.height=O.displayHeight):(g.width=O.width,g.height=O.height),g}this.allocateTextureUnit=$,this.resetTextureUnits=it,this.setTexture2D=ft,this.setTexture2DArray=k,this.setTexture3D=st,this.setTextureCube=Y,this.rebindTextures=Dt,this.setupRenderTarget=At,this.updateRenderTargetMipmap=Ct,this.updateMultisampleRenderTarget=an,this.setupDepthRenderbuffer=wt,this.setupFrameBufferTexture=lt,this.useMultisampledRTT=ae}function bC(o,e){function i(s,l=xs){let c;const h=Oe.getTransfer(l);if(s===za)return o.UNSIGNED_BYTE;if(s===dm)return o.UNSIGNED_SHORT_4_4_4_4;if(s===pm)return o.UNSIGNED_SHORT_5_5_5_1;if(s===lS)return o.UNSIGNED_INT_5_9_9_9_REV;if(s===rS)return o.BYTE;if(s===oS)return o.SHORT;if(s===zl)return o.UNSIGNED_SHORT;if(s===hm)return o.INT;if(s===rr)return o.UNSIGNED_INT;if(s===Na)return o.FLOAT;if(s===Il)return o.HALF_FLOAT;if(s===uS)return o.ALPHA;if(s===cS)return o.RGB;if(s===ji)return o.RGBA;if(s===fS)return o.LUMINANCE;if(s===hS)return o.LUMINANCE_ALPHA;if(s===yo)return o.DEPTH_COMPONENT;if(s===bo)return o.DEPTH_STENCIL;if(s===dS)return o.RED;if(s===mm)return o.RED_INTEGER;if(s===pS)return o.RG;if(s===gm)return o.RG_INTEGER;if(s===_m)return o.RGBA_INTEGER;if(s===Hc||s===Gc||s===Vc||s===Xc)if(h===qe)if(c=e.get("WEBGL_compressed_texture_s3tc_srgb"),c!==null){if(s===Hc)return c.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(s===Gc)return c.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(s===Vc)return c.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(s===Xc)return c.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(c=e.get("WEBGL_compressed_texture_s3tc"),c!==null){if(s===Hc)return c.COMPRESSED_RGB_S3TC_DXT1_EXT;if(s===Gc)return c.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(s===Vc)return c.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(s===Xc)return c.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(s===wp||s===Dp||s===Up||s===Np)if(c=e.get("WEBGL_compressed_texture_pvrtc"),c!==null){if(s===wp)return c.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(s===Dp)return c.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(s===Up)return c.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(s===Np)return c.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(s===Lp||s===Op||s===Pp)if(c=e.get("WEBGL_compressed_texture_etc"),c!==null){if(s===Lp||s===Op)return h===qe?c.COMPRESSED_SRGB8_ETC2:c.COMPRESSED_RGB8_ETC2;if(s===Pp)return h===qe?c.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:c.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(s===zp||s===Ip||s===Bp||s===Fp||s===Hp||s===Gp||s===Vp||s===Xp||s===kp||s===Yp||s===qp||s===Wp||s===jp||s===Zp)if(c=e.get("WEBGL_compressed_texture_astc"),c!==null){if(s===zp)return h===qe?c.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:c.COMPRESSED_RGBA_ASTC_4x4_KHR;if(s===Ip)return h===qe?c.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:c.COMPRESSED_RGBA_ASTC_5x4_KHR;if(s===Bp)return h===qe?c.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:c.COMPRESSED_RGBA_ASTC_5x5_KHR;if(s===Fp)return h===qe?c.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:c.COMPRESSED_RGBA_ASTC_6x5_KHR;if(s===Hp)return h===qe?c.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:c.COMPRESSED_RGBA_ASTC_6x6_KHR;if(s===Gp)return h===qe?c.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:c.COMPRESSED_RGBA_ASTC_8x5_KHR;if(s===Vp)return h===qe?c.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:c.COMPRESSED_RGBA_ASTC_8x6_KHR;if(s===Xp)return h===qe?c.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:c.COMPRESSED_RGBA_ASTC_8x8_KHR;if(s===kp)return h===qe?c.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:c.COMPRESSED_RGBA_ASTC_10x5_KHR;if(s===Yp)return h===qe?c.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:c.COMPRESSED_RGBA_ASTC_10x6_KHR;if(s===qp)return h===qe?c.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:c.COMPRESSED_RGBA_ASTC_10x8_KHR;if(s===Wp)return h===qe?c.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:c.COMPRESSED_RGBA_ASTC_10x10_KHR;if(s===jp)return h===qe?c.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:c.COMPRESSED_RGBA_ASTC_12x10_KHR;if(s===Zp)return h===qe?c.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:c.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(s===kc||s===Kp||s===Qp)if(c=e.get("EXT_texture_compression_bptc"),c!==null){if(s===kc)return h===qe?c.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:c.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(s===Kp)return c.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(s===Qp)return c.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(s===mS||s===Jp||s===$p||s===tm)if(c=e.get("EXT_texture_compression_rgtc"),c!==null){if(s===kc)return c.COMPRESSED_RED_RGTC1_EXT;if(s===Jp)return c.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(s===$p)return c.COMPRESSED_RED_GREEN_RGTC2_EXT;if(s===tm)return c.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return s===To?o.UNSIGNED_INT_24_8:o[s]!==void 0?o[s]:null}return{convert:i}}class AC extends Ii{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}}class sr extends kn{constructor(){super(),this.isGroup=!0,this.type="Group"}}const RC={type:"move"};class lp{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new sr,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new sr,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new X,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new X),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new sr,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new X,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new X),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const i=this._hand;if(i)for(const s of e.hand.values())this._getHandJoint(i,s)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,i,s){let l=null,c=null,h=null;const d=this._targetRay,p=this._grip,g=this._hand;if(e&&i.session.visibilityState!=="visible-blurred"){if(g&&e.hand){h=!0;for(const A of e.hand.values()){const x=i.getJointPose(A,s),v=this._getHandJoint(g,A);x!==null&&(v.matrix.fromArray(x.transform.matrix),v.matrix.decompose(v.position,v.rotation,v.scale),v.matrixWorldNeedsUpdate=!0,v.jointRadius=x.radius),v.visible=x!==null}const y=g.joints["index-finger-tip"],m=g.joints["thumb-tip"],S=y.position.distanceTo(m.position),M=.02,T=.005;g.inputState.pinching&&S>M+T?(g.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!g.inputState.pinching&&S<=M-T&&(g.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else p!==null&&e.gripSpace&&(c=i.getPose(e.gripSpace,s),c!==null&&(p.matrix.fromArray(c.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,c.linearVelocity?(p.hasLinearVelocity=!0,p.linearVelocity.copy(c.linearVelocity)):p.hasLinearVelocity=!1,c.angularVelocity?(p.hasAngularVelocity=!0,p.angularVelocity.copy(c.angularVelocity)):p.hasAngularVelocity=!1));d!==null&&(l=i.getPose(e.targetRaySpace,s),l===null&&c!==null&&(l=c),l!==null&&(d.matrix.fromArray(l.transform.matrix),d.matrix.decompose(d.position,d.rotation,d.scale),d.matrixWorldNeedsUpdate=!0,l.linearVelocity?(d.hasLinearVelocity=!0,d.linearVelocity.copy(l.linearVelocity)):d.hasLinearVelocity=!1,l.angularVelocity?(d.hasAngularVelocity=!0,d.angularVelocity.copy(l.angularVelocity)):d.hasAngularVelocity=!1,this.dispatchEvent(RC)))}return d!==null&&(d.visible=l!==null),p!==null&&(p.visible=c!==null),g!==null&&(g.visible=h!==null),this}_getHandJoint(e,i){if(e.joints[i.jointName]===void 0){const s=new sr;s.matrixAutoUpdate=!1,s.visible=!1,e.joints[i.jointName]=s,e.add(s)}return e.joints[i.jointName]}}const CC=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,wC=`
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

}`;class DC{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,i,s){if(this.texture===null){const l=new $n,c=e.properties.get(l);c.__webglTexture=i.texture,(i.depthNear!=s.depthNear||i.depthFar!=s.depthFar)&&(this.depthNear=i.depthNear,this.depthFar=i.depthFar),this.texture=l}}getMesh(e){if(this.texture!==null&&this.mesh===null){const i=e.cameras[0].viewport,s=new As({vertexShader:CC,fragmentShader:wC,uniforms:{depthColor:{value:this.texture},depthWidth:{value:i.z},depthHeight:{value:i.w}}});this.mesh=new ui(new ef(20,20),s)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class UC extends ur{constructor(e,i){super();const s=this;let l=null,c=1,h=null,d="local-floor",p=1,g=null,y=null,m=null,S=null,M=null,T=null;const A=new DC,x=i.getContextAttributes();let v=null,L=null;const U=[],D=[],J=new Kt;let B=null;const z=new Ii;z.viewport=new fn;const F=new Ii;F.viewport=new fn;const N=[z,F],w=new AC;let H=null,it=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(C){let P=U[C];return P===void 0&&(P=new lp,U[C]=P),P.getTargetRaySpace()},this.getControllerGrip=function(C){let P=U[C];return P===void 0&&(P=new lp,U[C]=P),P.getGripSpace()},this.getHand=function(C){let P=U[C];return P===void 0&&(P=new lp,U[C]=P),P.getHandSpace()};function $(C){const P=D.indexOf(C.inputSource);if(P===-1)return;const lt=U[P];lt!==void 0&&(lt.update(C.inputSource,C.frame,g||h),lt.dispatchEvent({type:C.type,data:C.inputSource}))}function _t(){l.removeEventListener("select",$),l.removeEventListener("selectstart",$),l.removeEventListener("selectend",$),l.removeEventListener("squeeze",$),l.removeEventListener("squeezestart",$),l.removeEventListener("squeezeend",$),l.removeEventListener("end",_t),l.removeEventListener("inputsourceschange",ft);for(let C=0;C<U.length;C++){const P=D[C];P!==null&&(D[C]=null,U[C].disconnect(P))}H=null,it=null,A.reset(),e.setRenderTarget(v),M=null,S=null,m=null,l=null,L=null,ue.stop(),s.isPresenting=!1,e.setPixelRatio(B),e.setSize(J.width,J.height,!1),s.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(C){c=C,s.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(C){d=C,s.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return g||h},this.setReferenceSpace=function(C){g=C},this.getBaseLayer=function(){return S!==null?S:M},this.getBinding=function(){return m},this.getFrame=function(){return T},this.getSession=function(){return l},this.setSession=async function(C){if(l=C,l!==null){if(v=e.getRenderTarget(),l.addEventListener("select",$),l.addEventListener("selectstart",$),l.addEventListener("selectend",$),l.addEventListener("squeeze",$),l.addEventListener("squeezestart",$),l.addEventListener("squeezeend",$),l.addEventListener("end",_t),l.addEventListener("inputsourceschange",ft),x.xrCompatible!==!0&&await i.makeXRCompatible(),B=e.getPixelRatio(),e.getSize(J),l.renderState.layers===void 0){const P={antialias:x.antialias,alpha:!0,depth:x.depth,stencil:x.stencil,framebufferScaleFactor:c};M=new XRWebGLLayer(l,i,P),l.updateRenderState({baseLayer:M}),e.setPixelRatio(1),e.setSize(M.framebufferWidth,M.framebufferHeight,!1),L=new or(M.framebufferWidth,M.framebufferHeight,{format:ji,type:za,colorSpace:e.outputColorSpace,stencilBuffer:x.stencil})}else{let P=null,lt=null,at=null;x.depth&&(at=x.stencil?i.DEPTH24_STENCIL8:i.DEPTH_COMPONENT24,P=x.stencil?bo:yo,lt=x.stencil?To:rr);const Et={colorFormat:i.RGBA8,depthFormat:at,scaleFactor:c};m=new XRWebGLBinding(l,i),S=m.createProjectionLayer(Et),l.updateRenderState({layers:[S]}),e.setPixelRatio(1),e.setSize(S.textureWidth,S.textureHeight,!1),L=new or(S.textureWidth,S.textureHeight,{format:ji,type:za,depthTexture:new CS(S.textureWidth,S.textureHeight,lt,void 0,void 0,void 0,void 0,void 0,void 0,P),stencilBuffer:x.stencil,colorSpace:e.outputColorSpace,samples:x.antialias?4:0,resolveDepthBuffer:S.ignoreDepthValues===!1})}L.isXRRenderTarget=!0,this.setFoveation(p),g=null,h=await l.requestReferenceSpace(d),ue.setContext(l),ue.start(),s.isPresenting=!0,s.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(l!==null)return l.environmentBlendMode},this.getDepthTexture=function(){return A.getDepthTexture()};function ft(C){for(let P=0;P<C.removed.length;P++){const lt=C.removed[P],at=D.indexOf(lt);at>=0&&(D[at]=null,U[at].disconnect(lt))}for(let P=0;P<C.added.length;P++){const lt=C.added[P];let at=D.indexOf(lt);if(at===-1){for(let wt=0;wt<U.length;wt++)if(wt>=D.length){D.push(lt),at=wt;break}else if(D[wt]===null){D[wt]=lt,at=wt;break}if(at===-1)break}const Et=U[at];Et&&Et.connect(lt)}}const k=new X,st=new X;function Y(C,P,lt){k.setFromMatrixPosition(P.matrixWorld),st.setFromMatrixPosition(lt.matrixWorld);const at=k.distanceTo(st),Et=P.projectionMatrix.elements,wt=lt.projectionMatrix.elements,Dt=Et[14]/(Et[10]-1),At=Et[14]/(Et[10]+1),Ct=(Et[9]+1)/Et[5],De=(Et[9]-1)/Et[5],K=(Et[8]-1)/Et[0],an=(wt[8]+1)/wt[0],oe=Dt*K,ae=Dt*an,Nt=at/(-K+an),Se=Nt*-K;if(P.matrixWorld.decompose(C.position,C.quaternion,C.scale),C.translateX(Se),C.translateZ(Nt),C.matrixWorld.compose(C.position,C.quaternion,C.scale),C.matrixWorldInverse.copy(C.matrixWorld).invert(),Et[10]===-1)C.projectionMatrix.copy(P.projectionMatrix),C.projectionMatrixInverse.copy(P.projectionMatrixInverse);else{const qt=Dt+Nt,O=At+Nt,b=oe-Se,nt=ae+(at-Se),vt=Ct*At/O*qt,xt=De*At/O*qt;C.projectionMatrix.makePerspective(b,nt,vt,xt,qt,O),C.projectionMatrixInverse.copy(C.projectionMatrix).invert()}}function ht(C,P){P===null?C.matrixWorld.copy(C.matrix):C.matrixWorld.multiplyMatrices(P.matrixWorld,C.matrix),C.matrixWorldInverse.copy(C.matrixWorld).invert()}this.updateCamera=function(C){if(l===null)return;let P=C.near,lt=C.far;A.texture!==null&&(A.depthNear>0&&(P=A.depthNear),A.depthFar>0&&(lt=A.depthFar)),w.near=F.near=z.near=P,w.far=F.far=z.far=lt,(H!==w.near||it!==w.far)&&(l.updateRenderState({depthNear:w.near,depthFar:w.far}),H=w.near,it=w.far),z.layers.mask=C.layers.mask|2,F.layers.mask=C.layers.mask|4,w.layers.mask=z.layers.mask|F.layers.mask;const at=C.parent,Et=w.cameras;ht(w,at);for(let wt=0;wt<Et.length;wt++)ht(Et[wt],at);Et.length===2?Y(w,z,F):w.projectionMatrix.copy(z.projectionMatrix),dt(C,w,at)};function dt(C,P,lt){lt===null?C.matrix.copy(P.matrixWorld):(C.matrix.copy(lt.matrixWorld),C.matrix.invert(),C.matrix.multiply(P.matrixWorld)),C.matrix.decompose(C.position,C.quaternion,C.scale),C.updateMatrixWorld(!0),C.projectionMatrix.copy(P.projectionMatrix),C.projectionMatrixInverse.copy(P.projectionMatrixInverse),C.isPerspectiveCamera&&(C.fov=nm*2*Math.atan(1/C.projectionMatrix.elements[5]),C.zoom=1)}this.getCamera=function(){return w},this.getFoveation=function(){if(!(S===null&&M===null))return p},this.setFoveation=function(C){p=C,S!==null&&(S.fixedFoveation=C),M!==null&&M.fixedFoveation!==void 0&&(M.fixedFoveation=C)},this.hasDepthSensing=function(){return A.texture!==null},this.getDepthSensingMesh=function(){return A.getMesh(w)};let Pt=null;function Jt(C,P){if(y=P.getViewerPose(g||h),T=P,y!==null){const lt=y.views;M!==null&&(e.setRenderTargetFramebuffer(L,M.framebuffer),e.setRenderTarget(L));let at=!1;lt.length!==w.cameras.length&&(w.cameras.length=0,at=!0);for(let wt=0;wt<lt.length;wt++){const Dt=lt[wt];let At=null;if(M!==null)At=M.getViewport(Dt);else{const De=m.getViewSubImage(S,Dt);At=De.viewport,wt===0&&(e.setRenderTargetTextures(L,De.colorTexture,S.ignoreDepthValues?void 0:De.depthStencilTexture),e.setRenderTarget(L))}let Ct=N[wt];Ct===void 0&&(Ct=new Ii,Ct.layers.enable(wt),Ct.viewport=new fn,N[wt]=Ct),Ct.matrix.fromArray(Dt.transform.matrix),Ct.matrix.decompose(Ct.position,Ct.quaternion,Ct.scale),Ct.projectionMatrix.fromArray(Dt.projectionMatrix),Ct.projectionMatrixInverse.copy(Ct.projectionMatrix).invert(),Ct.viewport.set(At.x,At.y,At.width,At.height),wt===0&&(w.matrix.copy(Ct.matrix),w.matrix.decompose(w.position,w.quaternion,w.scale)),at===!0&&w.cameras.push(Ct)}const Et=l.enabledFeatures;if(Et&&Et.includes("depth-sensing")){const wt=m.getDepthInformation(lt[0]);wt&&wt.isValid&&wt.texture&&A.init(e,wt,l.renderState)}}for(let lt=0;lt<U.length;lt++){const at=D[lt],Et=U[lt];at!==null&&Et!==void 0&&Et.update(at,P,g||h)}Pt&&Pt(C,P),P.detectedPlanes&&s.dispatchEvent({type:"planesdetected",data:P}),T=null}const ue=new RS;ue.setAnimationLoop(Jt),this.setAnimationLoop=function(C){Pt=C},this.dispose=function(){}}}const $s=new Ia,NC=new tn;function LC(o,e){function i(x,v){x.matrixAutoUpdate===!0&&x.updateMatrix(),v.value.copy(x.matrix)}function s(x,v){v.color.getRGB(x.fogColor.value,ES(o)),v.isFog?(x.fogNear.value=v.near,x.fogFar.value=v.far):v.isFogExp2&&(x.fogDensity.value=v.density)}function l(x,v,L,U,D){v.isMeshBasicMaterial||v.isMeshLambertMaterial?c(x,v):v.isMeshToonMaterial?(c(x,v),m(x,v)):v.isMeshPhongMaterial?(c(x,v),y(x,v)):v.isMeshStandardMaterial?(c(x,v),S(x,v),v.isMeshPhysicalMaterial&&M(x,v,D)):v.isMeshMatcapMaterial?(c(x,v),T(x,v)):v.isMeshDepthMaterial?c(x,v):v.isMeshDistanceMaterial?(c(x,v),A(x,v)):v.isMeshNormalMaterial?c(x,v):v.isLineBasicMaterial?(h(x,v),v.isLineDashedMaterial&&d(x,v)):v.isPointsMaterial?p(x,v,L,U):v.isSpriteMaterial?g(x,v):v.isShadowMaterial?(x.color.value.copy(v.color),x.opacity.value=v.opacity):v.isShaderMaterial&&(v.uniformsNeedUpdate=!1)}function c(x,v){x.opacity.value=v.opacity,v.color&&x.diffuse.value.copy(v.color),v.emissive&&x.emissive.value.copy(v.emissive).multiplyScalar(v.emissiveIntensity),v.map&&(x.map.value=v.map,i(v.map,x.mapTransform)),v.alphaMap&&(x.alphaMap.value=v.alphaMap,i(v.alphaMap,x.alphaMapTransform)),v.bumpMap&&(x.bumpMap.value=v.bumpMap,i(v.bumpMap,x.bumpMapTransform),x.bumpScale.value=v.bumpScale,v.side===ci&&(x.bumpScale.value*=-1)),v.normalMap&&(x.normalMap.value=v.normalMap,i(v.normalMap,x.normalMapTransform),x.normalScale.value.copy(v.normalScale),v.side===ci&&x.normalScale.value.negate()),v.displacementMap&&(x.displacementMap.value=v.displacementMap,i(v.displacementMap,x.displacementMapTransform),x.displacementScale.value=v.displacementScale,x.displacementBias.value=v.displacementBias),v.emissiveMap&&(x.emissiveMap.value=v.emissiveMap,i(v.emissiveMap,x.emissiveMapTransform)),v.specularMap&&(x.specularMap.value=v.specularMap,i(v.specularMap,x.specularMapTransform)),v.alphaTest>0&&(x.alphaTest.value=v.alphaTest);const L=e.get(v),U=L.envMap,D=L.envMapRotation;U&&(x.envMap.value=U,$s.copy(D),$s.x*=-1,$s.y*=-1,$s.z*=-1,U.isCubeTexture&&U.isRenderTargetTexture===!1&&($s.y*=-1,$s.z*=-1),x.envMapRotation.value.setFromMatrix4(NC.makeRotationFromEuler($s)),x.flipEnvMap.value=U.isCubeTexture&&U.isRenderTargetTexture===!1?-1:1,x.reflectivity.value=v.reflectivity,x.ior.value=v.ior,x.refractionRatio.value=v.refractionRatio),v.lightMap&&(x.lightMap.value=v.lightMap,x.lightMapIntensity.value=v.lightMapIntensity,i(v.lightMap,x.lightMapTransform)),v.aoMap&&(x.aoMap.value=v.aoMap,x.aoMapIntensity.value=v.aoMapIntensity,i(v.aoMap,x.aoMapTransform))}function h(x,v){x.diffuse.value.copy(v.color),x.opacity.value=v.opacity,v.map&&(x.map.value=v.map,i(v.map,x.mapTransform))}function d(x,v){x.dashSize.value=v.dashSize,x.totalSize.value=v.dashSize+v.gapSize,x.scale.value=v.scale}function p(x,v,L,U){x.diffuse.value.copy(v.color),x.opacity.value=v.opacity,x.size.value=v.size*L,x.scale.value=U*.5,v.map&&(x.map.value=v.map,i(v.map,x.uvTransform)),v.alphaMap&&(x.alphaMap.value=v.alphaMap,i(v.alphaMap,x.alphaMapTransform)),v.alphaTest>0&&(x.alphaTest.value=v.alphaTest)}function g(x,v){x.diffuse.value.copy(v.color),x.opacity.value=v.opacity,x.rotation.value=v.rotation,v.map&&(x.map.value=v.map,i(v.map,x.mapTransform)),v.alphaMap&&(x.alphaMap.value=v.alphaMap,i(v.alphaMap,x.alphaMapTransform)),v.alphaTest>0&&(x.alphaTest.value=v.alphaTest)}function y(x,v){x.specular.value.copy(v.specular),x.shininess.value=Math.max(v.shininess,1e-4)}function m(x,v){v.gradientMap&&(x.gradientMap.value=v.gradientMap)}function S(x,v){x.metalness.value=v.metalness,v.metalnessMap&&(x.metalnessMap.value=v.metalnessMap,i(v.metalnessMap,x.metalnessMapTransform)),x.roughness.value=v.roughness,v.roughnessMap&&(x.roughnessMap.value=v.roughnessMap,i(v.roughnessMap,x.roughnessMapTransform)),v.envMap&&(x.envMapIntensity.value=v.envMapIntensity)}function M(x,v,L){x.ior.value=v.ior,v.sheen>0&&(x.sheenColor.value.copy(v.sheenColor).multiplyScalar(v.sheen),x.sheenRoughness.value=v.sheenRoughness,v.sheenColorMap&&(x.sheenColorMap.value=v.sheenColorMap,i(v.sheenColorMap,x.sheenColorMapTransform)),v.sheenRoughnessMap&&(x.sheenRoughnessMap.value=v.sheenRoughnessMap,i(v.sheenRoughnessMap,x.sheenRoughnessMapTransform))),v.clearcoat>0&&(x.clearcoat.value=v.clearcoat,x.clearcoatRoughness.value=v.clearcoatRoughness,v.clearcoatMap&&(x.clearcoatMap.value=v.clearcoatMap,i(v.clearcoatMap,x.clearcoatMapTransform)),v.clearcoatRoughnessMap&&(x.clearcoatRoughnessMap.value=v.clearcoatRoughnessMap,i(v.clearcoatRoughnessMap,x.clearcoatRoughnessMapTransform)),v.clearcoatNormalMap&&(x.clearcoatNormalMap.value=v.clearcoatNormalMap,i(v.clearcoatNormalMap,x.clearcoatNormalMapTransform),x.clearcoatNormalScale.value.copy(v.clearcoatNormalScale),v.side===ci&&x.clearcoatNormalScale.value.negate())),v.dispersion>0&&(x.dispersion.value=v.dispersion),v.iridescence>0&&(x.iridescence.value=v.iridescence,x.iridescenceIOR.value=v.iridescenceIOR,x.iridescenceThicknessMinimum.value=v.iridescenceThicknessRange[0],x.iridescenceThicknessMaximum.value=v.iridescenceThicknessRange[1],v.iridescenceMap&&(x.iridescenceMap.value=v.iridescenceMap,i(v.iridescenceMap,x.iridescenceMapTransform)),v.iridescenceThicknessMap&&(x.iridescenceThicknessMap.value=v.iridescenceThicknessMap,i(v.iridescenceThicknessMap,x.iridescenceThicknessMapTransform))),v.transmission>0&&(x.transmission.value=v.transmission,x.transmissionSamplerMap.value=L.texture,x.transmissionSamplerSize.value.set(L.width,L.height),v.transmissionMap&&(x.transmissionMap.value=v.transmissionMap,i(v.transmissionMap,x.transmissionMapTransform)),x.thickness.value=v.thickness,v.thicknessMap&&(x.thicknessMap.value=v.thicknessMap,i(v.thicknessMap,x.thicknessMapTransform)),x.attenuationDistance.value=v.attenuationDistance,x.attenuationColor.value.copy(v.attenuationColor)),v.anisotropy>0&&(x.anisotropyVector.value.set(v.anisotropy*Math.cos(v.anisotropyRotation),v.anisotropy*Math.sin(v.anisotropyRotation)),v.anisotropyMap&&(x.anisotropyMap.value=v.anisotropyMap,i(v.anisotropyMap,x.anisotropyMapTransform))),x.specularIntensity.value=v.specularIntensity,x.specularColor.value.copy(v.specularColor),v.specularColorMap&&(x.specularColorMap.value=v.specularColorMap,i(v.specularColorMap,x.specularColorMapTransform)),v.specularIntensityMap&&(x.specularIntensityMap.value=v.specularIntensityMap,i(v.specularIntensityMap,x.specularIntensityMapTransform))}function T(x,v){v.matcap&&(x.matcap.value=v.matcap)}function A(x,v){const L=e.get(v).light;x.referencePosition.value.setFromMatrixPosition(L.matrixWorld),x.nearDistance.value=L.shadow.camera.near,x.farDistance.value=L.shadow.camera.far}return{refreshFogUniforms:s,refreshMaterialUniforms:l}}function OC(o,e,i,s){let l={},c={},h=[];const d=o.getParameter(o.MAX_UNIFORM_BUFFER_BINDINGS);function p(L,U){const D=U.program;s.uniformBlockBinding(L,D)}function g(L,U){let D=l[L.id];D===void 0&&(T(L),D=y(L),l[L.id]=D,L.addEventListener("dispose",x));const J=U.program;s.updateUBOMapping(L,J);const B=e.render.frame;c[L.id]!==B&&(S(L),c[L.id]=B)}function y(L){const U=m();L.__bindingPointIndex=U;const D=o.createBuffer(),J=L.__size,B=L.usage;return o.bindBuffer(o.UNIFORM_BUFFER,D),o.bufferData(o.UNIFORM_BUFFER,J,B),o.bindBuffer(o.UNIFORM_BUFFER,null),o.bindBufferBase(o.UNIFORM_BUFFER,U,D),D}function m(){for(let L=0;L<d;L++)if(h.indexOf(L)===-1)return h.push(L),L;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function S(L){const U=l[L.id],D=L.uniforms,J=L.__cache;o.bindBuffer(o.UNIFORM_BUFFER,U);for(let B=0,z=D.length;B<z;B++){const F=Array.isArray(D[B])?D[B]:[D[B]];for(let N=0,w=F.length;N<w;N++){const H=F[N];if(M(H,B,N,J)===!0){const it=H.__offset,$=Array.isArray(H.value)?H.value:[H.value];let _t=0;for(let ft=0;ft<$.length;ft++){const k=$[ft],st=A(k);typeof k=="number"||typeof k=="boolean"?(H.__data[0]=k,o.bufferSubData(o.UNIFORM_BUFFER,it+_t,H.__data)):k.isMatrix3?(H.__data[0]=k.elements[0],H.__data[1]=k.elements[1],H.__data[2]=k.elements[2],H.__data[3]=0,H.__data[4]=k.elements[3],H.__data[5]=k.elements[4],H.__data[6]=k.elements[5],H.__data[7]=0,H.__data[8]=k.elements[6],H.__data[9]=k.elements[7],H.__data[10]=k.elements[8],H.__data[11]=0):(k.toArray(H.__data,_t),_t+=st.storage/Float32Array.BYTES_PER_ELEMENT)}o.bufferSubData(o.UNIFORM_BUFFER,it,H.__data)}}}o.bindBuffer(o.UNIFORM_BUFFER,null)}function M(L,U,D,J){const B=L.value,z=U+"_"+D;if(J[z]===void 0)return typeof B=="number"||typeof B=="boolean"?J[z]=B:J[z]=B.clone(),!0;{const F=J[z];if(typeof B=="number"||typeof B=="boolean"){if(F!==B)return J[z]=B,!0}else if(F.equals(B)===!1)return F.copy(B),!0}return!1}function T(L){const U=L.uniforms;let D=0;const J=16;for(let z=0,F=U.length;z<F;z++){const N=Array.isArray(U[z])?U[z]:[U[z]];for(let w=0,H=N.length;w<H;w++){const it=N[w],$=Array.isArray(it.value)?it.value:[it.value];for(let _t=0,ft=$.length;_t<ft;_t++){const k=$[_t],st=A(k),Y=D%J,ht=Y%st.boundary,dt=Y+ht;D+=ht,dt!==0&&J-dt<st.storage&&(D+=J-dt),it.__data=new Float32Array(st.storage/Float32Array.BYTES_PER_ELEMENT),it.__offset=D,D+=st.storage}}}const B=D%J;return B>0&&(D+=J-B),L.__size=D,L.__cache={},this}function A(L){const U={boundary:0,storage:0};return typeof L=="number"||typeof L=="boolean"?(U.boundary=4,U.storage=4):L.isVector2?(U.boundary=8,U.storage=8):L.isVector3||L.isColor?(U.boundary=16,U.storage=12):L.isVector4?(U.boundary=16,U.storage=16):L.isMatrix3?(U.boundary=48,U.storage=48):L.isMatrix4?(U.boundary=64,U.storage=64):L.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",L),U}function x(L){const U=L.target;U.removeEventListener("dispose",x);const D=h.indexOf(U.__bindingPointIndex);h.splice(D,1),o.deleteBuffer(l[U.id]),delete l[U.id],delete c[U.id]}function v(){for(const L in l)o.deleteBuffer(l[L]);h=[],l={},c={}}return{bind:p,update:g,dispose:v}}class PC{constructor(e={}){const{canvas:i=MT(),context:s=null,depth:l=!0,stencil:c=!1,alpha:h=!1,antialias:d=!1,premultipliedAlpha:p=!0,preserveDrawingBuffer:g=!1,powerPreference:y="default",failIfMajorPerformanceCaveat:m=!1,reverseDepthBuffer:S=!1}=e;this.isWebGLRenderer=!0;let M;if(s!==null){if(typeof WebGLRenderingContext<"u"&&s instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");M=s.getContextAttributes().alpha}else M=h;const T=new Uint32Array(4),A=new Int32Array(4);let x=null,v=null;const L=[],U=[];this.domElement=i,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=zi,this.toneMapping=Es,this.toneMappingExposure=1;const D=this;let J=!1,B=0,z=0,F=null,N=-1,w=null;const H=new fn,it=new fn;let $=null;const _t=new ze(0);let ft=0,k=i.width,st=i.height,Y=1,ht=null,dt=null;const Pt=new fn(0,0,k,st),Jt=new fn(0,0,k,st);let ue=!1;const C=new AS;let P=!1,lt=!1;const at=new tn,Et=new tn,wt=new X,Dt=new fn,At={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Ct=!1;function De(){return F===null?Y:1}let K=s;function an(R,W){return i.getContext(R,W)}try{const R={alpha:!0,depth:l,stencil:c,antialias:d,premultipliedAlpha:p,preserveDrawingBuffer:g,powerPreference:y,failIfMajorPerformanceCaveat:m};if("setAttribute"in i&&i.setAttribute("data-engine",`three.js r${fm}`),i.addEventListener("webglcontextlost",yt,!1),i.addEventListener("webglcontextrestored",Ot,!1),i.addEventListener("webglcontextcreationerror",Bt,!1),K===null){const W="webgl2";if(K=an(W,R),K===null)throw an(W)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(R){throw console.error("THREE.WebGLRenderer: "+R.message),R}let oe,ae,Nt,Se,qt,O,b,nt,vt,xt,mt,Wt,zt,It,fe,Tt,Vt,ne,re,Xt,me,de,Be,V;function Lt(){oe=new HA(K),oe.init(),de=new bC(K,oe),ae=new LA(K,oe,e,de),Nt=new MC(K,oe),ae.reverseDepthBuffer&&S&&Nt.buffers.depth.setReversed(!0),Se=new XA(K),qt=new oC,O=new TC(K,oe,Nt,qt,ae,de,Se),b=new PA(D),nt=new FA(D),vt=new ZT(K),Be=new UA(K,vt),xt=new GA(K,vt,Se,Be),mt=new YA(K,xt,vt,Se),re=new kA(K,ae,O),Tt=new OA(qt),Wt=new rC(D,b,nt,oe,ae,Be,Tt),zt=new LC(D,qt),It=new uC,fe=new mC(oe),ne=new DA(D,b,nt,Nt,mt,M,p),Vt=new SC(D,mt,ae),V=new OC(K,Se,ae,Nt),Xt=new NA(K,oe,Se),me=new VA(K,oe,Se),Se.programs=Wt.programs,D.capabilities=ae,D.extensions=oe,D.properties=qt,D.renderLists=It,D.shadowMap=Vt,D.state=Nt,D.info=Se}Lt();const ct=new UC(D,K);this.xr=ct,this.getContext=function(){return K},this.getContextAttributes=function(){return K.getContextAttributes()},this.forceContextLoss=function(){const R=oe.get("WEBGL_lose_context");R&&R.loseContext()},this.forceContextRestore=function(){const R=oe.get("WEBGL_lose_context");R&&R.restoreContext()},this.getPixelRatio=function(){return Y},this.setPixelRatio=function(R){R!==void 0&&(Y=R,this.setSize(k,st,!1))},this.getSize=function(R){return R.set(k,st)},this.setSize=function(R,W,ot=!0){if(ct.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}k=R,st=W,i.width=Math.floor(R*Y),i.height=Math.floor(W*Y),ot===!0&&(i.style.width=R+"px",i.style.height=W+"px"),this.setViewport(0,0,R,W)},this.getDrawingBufferSize=function(R){return R.set(k*Y,st*Y).floor()},this.setDrawingBufferSize=function(R,W,ot){k=R,st=W,Y=ot,i.width=Math.floor(R*ot),i.height=Math.floor(W*ot),this.setViewport(0,0,R,W)},this.getCurrentViewport=function(R){return R.copy(H)},this.getViewport=function(R){return R.copy(Pt)},this.setViewport=function(R,W,ot,ut){R.isVector4?Pt.set(R.x,R.y,R.z,R.w):Pt.set(R,W,ot,ut),Nt.viewport(H.copy(Pt).multiplyScalar(Y).round())},this.getScissor=function(R){return R.copy(Jt)},this.setScissor=function(R,W,ot,ut){R.isVector4?Jt.set(R.x,R.y,R.z,R.w):Jt.set(R,W,ot,ut),Nt.scissor(it.copy(Jt).multiplyScalar(Y).round())},this.getScissorTest=function(){return ue},this.setScissorTest=function(R){Nt.setScissorTest(ue=R)},this.setOpaqueSort=function(R){ht=R},this.setTransparentSort=function(R){dt=R},this.getClearColor=function(R){return R.copy(ne.getClearColor())},this.setClearColor=function(){ne.setClearColor.apply(ne,arguments)},this.getClearAlpha=function(){return ne.getClearAlpha()},this.setClearAlpha=function(){ne.setClearAlpha.apply(ne,arguments)},this.clear=function(R=!0,W=!0,ot=!0){let ut=0;if(R){let Q=!1;if(F!==null){const Rt=F.texture.format;Q=Rt===_m||Rt===gm||Rt===mm}if(Q){const Rt=F.texture.type,Ht=Rt===za||Rt===rr||Rt===zl||Rt===To||Rt===dm||Rt===pm,$t=ne.getClearColor(),te=ne.getClearAlpha(),se=$t.r,ee=$t.g,Gt=$t.b;Ht?(T[0]=se,T[1]=ee,T[2]=Gt,T[3]=te,K.clearBufferuiv(K.COLOR,0,T)):(A[0]=se,A[1]=ee,A[2]=Gt,A[3]=te,K.clearBufferiv(K.COLOR,0,A))}else ut|=K.COLOR_BUFFER_BIT}W&&(ut|=K.DEPTH_BUFFER_BIT),ot&&(ut|=K.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),K.clear(ut)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){i.removeEventListener("webglcontextlost",yt,!1),i.removeEventListener("webglcontextrestored",Ot,!1),i.removeEventListener("webglcontextcreationerror",Bt,!1),It.dispose(),fe.dispose(),qt.dispose(),b.dispose(),nt.dispose(),mt.dispose(),Be.dispose(),V.dispose(),Wt.dispose(),ct.dispose(),ct.removeEventListener("sessionstart",hn),ct.removeEventListener("sessionend",Rs),Ei.stop()};function yt(R){R.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),J=!0}function Ot(){console.log("THREE.WebGLRenderer: Context Restored."),J=!1;const R=Se.autoReset,W=Vt.enabled,ot=Vt.autoUpdate,ut=Vt.needsUpdate,Q=Vt.type;Lt(),Se.autoReset=R,Vt.enabled=W,Vt.autoUpdate=ot,Vt.needsUpdate=ut,Vt.type=Q}function Bt(R){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",R.statusMessage)}function ce(R){const W=R.target;W.removeEventListener("dispose",ce),Ze(W)}function Ze(R){on(R),qt.remove(R)}function on(R){const W=qt.get(R).programs;W!==void 0&&(W.forEach(function(ot){Wt.releaseProgram(ot)}),R.isShaderMaterial&&Wt.releaseShaderCache(R))}this.renderBufferDirect=function(R,W,ot,ut,Q,Rt){W===null&&(W=At);const Ht=Q.isMesh&&Q.matrixWorld.determinant()<0,$t=Ki(R,W,ot,ut,Q);Nt.setMaterial(ut,Ht);let te=ot.index,se=1;if(ut.wireframe===!0){if(te=xt.getWireframeAttribute(ot),te===void 0)return;se=2}const ee=ot.drawRange,Gt=ot.attributes.position;let xe=ee.start*se,He=(ee.start+ee.count)*se;Rt!==null&&(xe=Math.max(xe,Rt.start*se),He=Math.min(He,(Rt.start+Rt.count)*se)),te!==null?(xe=Math.max(xe,0),He=Math.min(He,te.count)):Gt!=null&&(xe=Math.max(xe,0),He=Math.min(He,Gt.count));const Ke=He-xe;if(Ke<0||Ke===1/0)return;Be.setup(Q,ut,$t,ot,te);let In,Le=Xt;if(te!==null&&(In=vt.get(te),Le=me,Le.setIndex(In)),Q.isMesh)ut.wireframe===!0?(Nt.setLineWidth(ut.wireframeLinewidth*De()),Le.setMode(K.LINES)):Le.setMode(K.TRIANGLES);else if(Q.isLine){let Qt=ut.linewidth;Qt===void 0&&(Qt=1),Nt.setLineWidth(Qt*De()),Q.isLineSegments?Le.setMode(K.LINES):Q.isLineLoop?Le.setMode(K.LINE_LOOP):Le.setMode(K.LINE_STRIP)}else Q.isPoints?Le.setMode(K.POINTS):Q.isSprite&&Le.setMode(K.TRIANGLES);if(Q.isBatchedMesh)if(Q._multiDrawInstances!==null)Le.renderMultiDrawInstances(Q._multiDrawStarts,Q._multiDrawCounts,Q._multiDrawCount,Q._multiDrawInstances);else if(oe.get("WEBGL_multi_draw"))Le.renderMultiDraw(Q._multiDrawStarts,Q._multiDrawCounts,Q._multiDrawCount);else{const Qt=Q._multiDrawStarts,ni=Q._multiDrawCounts,we=Q._multiDrawCount,vn=te?vt.get(te).bytesPerElement:1,fi=qt.get(ut).currentProgram.getUniforms();for(let yn=0;yn<we;yn++)fi.setValue(K,"_gl_DrawID",yn),Le.render(Qt[yn]/vn,ni[yn])}else if(Q.isInstancedMesh)Le.renderInstances(xe,Ke,Q.count);else if(ot.isInstancedBufferGeometry){const Qt=ot._maxInstanceCount!==void 0?ot._maxInstanceCount:1/0,ni=Math.min(ot.instanceCount,Qt);Le.renderInstances(xe,Ke,ni)}else Le.render(xe,Ke)};function Te(R,W,ot){R.transparent===!0&&R.side===Ua&&R.forceSinglePass===!1?(R.side=ci,R.needsUpdate=!0,un(R,W,ot),R.side=bs,R.needsUpdate=!0,un(R,W,ot),R.side=Ua):un(R,W,ot)}this.compile=function(R,W,ot=null){ot===null&&(ot=R),v=fe.get(ot),v.init(W),U.push(v),ot.traverseVisible(function(Q){Q.isLight&&Q.layers.test(W.layers)&&(v.pushLight(Q),Q.castShadow&&v.pushShadow(Q))}),R!==ot&&R.traverseVisible(function(Q){Q.isLight&&Q.layers.test(W.layers)&&(v.pushLight(Q),Q.castShadow&&v.pushShadow(Q))}),v.setupLights();const ut=new Set;return R.traverse(function(Q){if(!(Q.isMesh||Q.isPoints||Q.isLine||Q.isSprite))return;const Rt=Q.material;if(Rt)if(Array.isArray(Rt))for(let Ht=0;Ht<Rt.length;Ht++){const $t=Rt[Ht];Te($t,ot,Q),ut.add($t)}else Te(Rt,ot,Q),ut.add(Rt)}),U.pop(),v=null,ut},this.compileAsync=function(R,W,ot=null){const ut=this.compile(R,W,ot);return new Promise(Q=>{function Rt(){if(ut.forEach(function(Ht){qt.get(Ht).currentProgram.isReady()&&ut.delete(Ht)}),ut.size===0){Q(R);return}setTimeout(Rt,10)}oe.get("KHR_parallel_shader_compile")!==null?Rt():setTimeout(Rt,10)})};let ke=null;function ln(R){ke&&ke(R)}function hn(){Ei.stop()}function Rs(){Ei.start()}const Ei=new RS;Ei.setAnimationLoop(ln),typeof self<"u"&&Ei.setContext(self),this.setAnimationLoop=function(R){ke=R,ct.setAnimationLoop(R),R===null?Ei.stop():Ei.start()},ct.addEventListener("sessionstart",hn),ct.addEventListener("sessionend",Rs),this.render=function(R,W){if(W!==void 0&&W.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(J===!0)return;if(R.matrixWorldAutoUpdate===!0&&R.updateMatrixWorld(),W.parent===null&&W.matrixWorldAutoUpdate===!0&&W.updateMatrixWorld(),ct.enabled===!0&&ct.isPresenting===!0&&(ct.cameraAutoUpdate===!0&&ct.updateCamera(W),W=ct.getCamera()),R.isScene===!0&&R.onBeforeRender(D,R,W,F),v=fe.get(R,U.length),v.init(W),U.push(v),Et.multiplyMatrices(W.projectionMatrix,W.matrixWorldInverse),C.setFromProjectionMatrix(Et),lt=this.localClippingEnabled,P=Tt.init(this.clippingPlanes,lt),x=It.get(R,L.length),x.init(),L.push(x),ct.enabled===!0&&ct.isPresenting===!0){const Rt=D.xr.getDepthSensingMesh();Rt!==null&&St(Rt,W,-1/0,D.sortObjects)}St(R,W,0,D.sortObjects),x.finish(),D.sortObjects===!0&&x.sort(ht,dt),Ct=ct.enabled===!1||ct.isPresenting===!1||ct.hasDepthSensing()===!1,Ct&&ne.addToRenderList(x,R),this.info.render.frame++,P===!0&&Tt.beginShadows();const ot=v.state.shadowsArray;Vt.render(ot,R,W),P===!0&&Tt.endShadows(),this.info.autoReset===!0&&this.info.reset();const ut=x.opaque,Q=x.transmissive;if(v.setupLights(),W.isArrayCamera){const Rt=W.cameras;if(Q.length>0)for(let Ht=0,$t=Rt.length;Ht<$t;Ht++){const te=Rt[Ht];kt(ut,Q,R,te)}Ct&&ne.render(R);for(let Ht=0,$t=Rt.length;Ht<$t;Ht++){const te=Rt[Ht];Mt(x,R,te,te.viewport)}}else Q.length>0&&kt(ut,Q,R,W),Ct&&ne.render(R),Mt(x,R,W);F!==null&&(O.updateMultisampleRenderTarget(F),O.updateRenderTargetMipmap(F)),R.isScene===!0&&R.onAfterRender(D,R,W),Be.resetDefaultState(),N=-1,w=null,U.pop(),U.length>0?(v=U[U.length-1],P===!0&&Tt.setGlobalState(D.clippingPlanes,v.state.camera)):v=null,L.pop(),L.length>0?x=L[L.length-1]:x=null};function St(R,W,ot,ut){if(R.visible===!1)return;if(R.layers.test(W.layers)){if(R.isGroup)ot=R.renderOrder;else if(R.isLOD)R.autoUpdate===!0&&R.update(W);else if(R.isLight)v.pushLight(R),R.castShadow&&v.pushShadow(R);else if(R.isSprite){if(!R.frustumCulled||C.intersectsSprite(R)){ut&&Dt.setFromMatrixPosition(R.matrixWorld).applyMatrix4(Et);const Ht=mt.update(R),$t=R.material;$t.visible&&x.push(R,Ht,$t,ot,Dt.z,null)}}else if((R.isMesh||R.isLine||R.isPoints)&&(!R.frustumCulled||C.intersectsObject(R))){const Ht=mt.update(R),$t=R.material;if(ut&&(R.boundingSphere!==void 0?(R.boundingSphere===null&&R.computeBoundingSphere(),Dt.copy(R.boundingSphere.center)):(Ht.boundingSphere===null&&Ht.computeBoundingSphere(),Dt.copy(Ht.boundingSphere.center)),Dt.applyMatrix4(R.matrixWorld).applyMatrix4(Et)),Array.isArray($t)){const te=Ht.groups;for(let se=0,ee=te.length;se<ee;se++){const Gt=te[se],xe=$t[Gt.materialIndex];xe&&xe.visible&&x.push(R,Ht,xe,ot,Dt.z,Gt)}}else $t.visible&&x.push(R,Ht,$t,ot,Dt.z,null)}}const Rt=R.children;for(let Ht=0,$t=Rt.length;Ht<$t;Ht++)St(Rt[Ht],W,ot,ut)}function Mt(R,W,ot,ut){const Q=R.opaque,Rt=R.transmissive,Ht=R.transparent;v.setupLightsView(ot),P===!0&&Tt.setGlobalState(D.clippingPlanes,ot),ut&&Nt.viewport(H.copy(ut)),Q.length>0&&jt(Q,W,ot),Rt.length>0&&jt(Rt,W,ot),Ht.length>0&&jt(Ht,W,ot),Nt.buffers.depth.setTest(!0),Nt.buffers.depth.setMask(!0),Nt.buffers.color.setMask(!0),Nt.setPolygonOffset(!1)}function kt(R,W,ot,ut){if((ot.isScene===!0?ot.overrideMaterial:null)!==null)return;v.state.transmissionRenderTarget[ut.id]===void 0&&(v.state.transmissionRenderTarget[ut.id]=new or(1,1,{generateMipmaps:!0,type:oe.has("EXT_color_buffer_half_float")||oe.has("EXT_color_buffer_float")?Il:za,minFilter:ar,samples:4,stencilBuffer:c,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Oe.workingColorSpace}));const Rt=v.state.transmissionRenderTarget[ut.id],Ht=ut.viewport||H;Rt.setSize(Ht.z,Ht.w);const $t=D.getRenderTarget();D.setRenderTarget(Rt),D.getClearColor(_t),ft=D.getClearAlpha(),ft<1&&D.setClearColor(16777215,.5),D.clear(),Ct&&ne.render(ot);const te=D.toneMapping;D.toneMapping=Es;const se=ut.viewport;if(ut.viewport!==void 0&&(ut.viewport=void 0),v.setupLightsView(ut),P===!0&&Tt.setGlobalState(D.clippingPlanes,ut),jt(R,ot,ut),O.updateMultisampleRenderTarget(Rt),O.updateRenderTargetMipmap(Rt),oe.has("WEBGL_multisampled_render_to_texture")===!1){let ee=!1;for(let Gt=0,xe=W.length;Gt<xe;Gt++){const He=W[Gt],Ke=He.object,In=He.geometry,Le=He.material,Qt=He.group;if(Le.side===Ua&&Ke.layers.test(ut.layers)){const ni=Le.side;Le.side=ci,Le.needsUpdate=!0,Ue(Ke,ot,ut,In,Le,Qt),Le.side=ni,Le.needsUpdate=!0,ee=!0}}ee===!0&&(O.updateMultisampleRenderTarget(Rt),O.updateRenderTargetMipmap(Rt))}D.setRenderTarget($t),D.setClearColor(_t,ft),se!==void 0&&(ut.viewport=se),D.toneMapping=te}function jt(R,W,ot){const ut=W.isScene===!0?W.overrideMaterial:null;for(let Q=0,Rt=R.length;Q<Rt;Q++){const Ht=R[Q],$t=Ht.object,te=Ht.geometry,se=ut===null?Ht.material:ut,ee=Ht.group;$t.layers.test(ot.layers)&&Ue($t,W,ot,te,se,ee)}}function Ue(R,W,ot,ut,Q,Rt){R.onBeforeRender(D,W,ot,ut,Q,Rt),R.modelViewMatrix.multiplyMatrices(ot.matrixWorldInverse,R.matrixWorld),R.normalMatrix.getNormalMatrix(R.modelViewMatrix),Q.onBeforeRender(D,W,ot,ut,R,Rt),Q.transparent===!0&&Q.side===Ua&&Q.forceSinglePass===!1?(Q.side=ci,Q.needsUpdate=!0,D.renderBufferDirect(ot,W,ut,Q,R,Rt),Q.side=bs,Q.needsUpdate=!0,D.renderBufferDirect(ot,W,ut,Q,R,Rt),Q.side=Ua):D.renderBufferDirect(ot,W,ut,Q,R,Rt),R.onAfterRender(D,W,ot,ut,Q,Rt)}function un(R,W,ot){W.isScene!==!0&&(W=At);const ut=qt.get(R),Q=v.state.lights,Rt=v.state.shadowsArray,Ht=Q.state.version,$t=Wt.getParameters(R,Q.state,Rt,W,ot),te=Wt.getProgramCacheKey($t);let se=ut.programs;ut.environment=R.isMeshStandardMaterial?W.environment:null,ut.fog=W.fog,ut.envMap=(R.isMeshStandardMaterial?nt:b).get(R.envMap||ut.environment),ut.envMapRotation=ut.environment!==null&&R.envMap===null?W.environmentRotation:R.envMapRotation,se===void 0&&(R.addEventListener("dispose",ce),se=new Map,ut.programs=se);let ee=se.get(te);if(ee!==void 0){if(ut.currentProgram===ee&&ut.lightsStateVersion===Ht)return ei(R,$t),ee}else $t.uniforms=Wt.getUniforms(R),R.onBeforeCompile($t,D),ee=Wt.acquireProgram($t,te),se.set(te,ee),ut.uniforms=$t.uniforms;const Gt=ut.uniforms;return(!R.isShaderMaterial&&!R.isRawShaderMaterial||R.clipping===!0)&&(Gt.clippingPlanes=Tt.uniform),ei(R,$t),ut.needsLights=Fa(R),ut.lightsStateVersion=Ht,ut.needsLights&&(Gt.ambientLightColor.value=Q.state.ambient,Gt.lightProbe.value=Q.state.probe,Gt.directionalLights.value=Q.state.directional,Gt.directionalLightShadows.value=Q.state.directionalShadow,Gt.spotLights.value=Q.state.spot,Gt.spotLightShadows.value=Q.state.spotShadow,Gt.rectAreaLights.value=Q.state.rectArea,Gt.ltc_1.value=Q.state.rectAreaLTC1,Gt.ltc_2.value=Q.state.rectAreaLTC2,Gt.pointLights.value=Q.state.point,Gt.pointLightShadows.value=Q.state.pointShadow,Gt.hemisphereLights.value=Q.state.hemi,Gt.directionalShadowMap.value=Q.state.directionalShadowMap,Gt.directionalShadowMatrix.value=Q.state.directionalShadowMatrix,Gt.spotShadowMap.value=Q.state.spotShadowMap,Gt.spotLightMatrix.value=Q.state.spotLightMatrix,Gt.spotLightMap.value=Q.state.spotLightMap,Gt.pointShadowMap.value=Q.state.pointShadowMap,Gt.pointShadowMatrix.value=Q.state.pointShadowMatrix),ut.currentProgram=ee,ut.uniformsList=null,ee}function zn(R){if(R.uniformsList===null){const W=R.currentProgram.getUniforms();R.uniformsList=qc.seqWithValue(W.seq,R.uniforms)}return R.uniformsList}function ei(R,W){const ot=qt.get(R);ot.outputColorSpace=W.outputColorSpace,ot.batching=W.batching,ot.batchingColor=W.batchingColor,ot.instancing=W.instancing,ot.instancingColor=W.instancingColor,ot.instancingMorph=W.instancingMorph,ot.skinning=W.skinning,ot.morphTargets=W.morphTargets,ot.morphNormals=W.morphNormals,ot.morphColors=W.morphColors,ot.morphTargetsCount=W.morphTargetsCount,ot.numClippingPlanes=W.numClippingPlanes,ot.numIntersection=W.numClipIntersection,ot.vertexAlphas=W.vertexAlphas,ot.vertexTangents=W.vertexTangents,ot.toneMapping=W.toneMapping}function Ki(R,W,ot,ut,Q){W.isScene!==!0&&(W=At),O.resetTextureUnits();const Rt=W.fog,Ht=ut.isMeshStandardMaterial?W.environment:null,$t=F===null?D.outputColorSpace:F.isXRRenderTarget===!0?F.texture.colorSpace:Co,te=(ut.isMeshStandardMaterial?nt:b).get(ut.envMap||Ht),se=ut.vertexColors===!0&&!!ot.attributes.color&&ot.attributes.color.itemSize===4,ee=!!ot.attributes.tangent&&(!!ut.normalMap||ut.anisotropy>0),Gt=!!ot.morphAttributes.position,xe=!!ot.morphAttributes.normal,He=!!ot.morphAttributes.color;let Ke=Es;ut.toneMapped&&(F===null||F.isXRRenderTarget===!0)&&(Ke=D.toneMapping);const In=ot.morphAttributes.position||ot.morphAttributes.normal||ot.morphAttributes.color,Le=In!==void 0?In.length:0,Qt=qt.get(ut),ni=v.state.lights;if(P===!0&&(lt===!0||R!==w)){const Yn=R===w&&ut.id===N;Tt.setState(ut,R,Yn)}let we=!1;ut.version===Qt.__version?(Qt.needsLights&&Qt.lightsStateVersion!==ni.state.version||Qt.outputColorSpace!==$t||Q.isBatchedMesh&&Qt.batching===!1||!Q.isBatchedMesh&&Qt.batching===!0||Q.isBatchedMesh&&Qt.batchingColor===!0&&Q.colorTexture===null||Q.isBatchedMesh&&Qt.batchingColor===!1&&Q.colorTexture!==null||Q.isInstancedMesh&&Qt.instancing===!1||!Q.isInstancedMesh&&Qt.instancing===!0||Q.isSkinnedMesh&&Qt.skinning===!1||!Q.isSkinnedMesh&&Qt.skinning===!0||Q.isInstancedMesh&&Qt.instancingColor===!0&&Q.instanceColor===null||Q.isInstancedMesh&&Qt.instancingColor===!1&&Q.instanceColor!==null||Q.isInstancedMesh&&Qt.instancingMorph===!0&&Q.morphTexture===null||Q.isInstancedMesh&&Qt.instancingMorph===!1&&Q.morphTexture!==null||Qt.envMap!==te||ut.fog===!0&&Qt.fog!==Rt||Qt.numClippingPlanes!==void 0&&(Qt.numClippingPlanes!==Tt.numPlanes||Qt.numIntersection!==Tt.numIntersection)||Qt.vertexAlphas!==se||Qt.vertexTangents!==ee||Qt.morphTargets!==Gt||Qt.morphNormals!==xe||Qt.morphColors!==He||Qt.toneMapping!==Ke||Qt.morphTargetsCount!==Le)&&(we=!0):(we=!0,Qt.__version=ut.version);let vn=Qt.currentProgram;we===!0&&(vn=un(ut,W,Q));let fi=!1,yn=!1,bi=!1;const pe=vn.getUniforms(),hi=Qt.uniforms;if(Nt.useProgram(vn.program)&&(fi=!0,yn=!0,bi=!0),ut.id!==N&&(N=ut.id,yn=!0),fi||w!==R){Nt.buffers.depth.getReversed()?(at.copy(R.projectionMatrix),TT(at),bT(at),pe.setValue(K,"projectionMatrix",at)):pe.setValue(K,"projectionMatrix",R.projectionMatrix),pe.setValue(K,"viewMatrix",R.matrixWorldInverse);const Bn=pe.map.cameraPosition;Bn!==void 0&&Bn.setValue(K,wt.setFromMatrixPosition(R.matrixWorld)),ae.logarithmicDepthBuffer&&pe.setValue(K,"logDepthBufFC",2/(Math.log(R.far+1)/Math.LN2)),(ut.isMeshPhongMaterial||ut.isMeshToonMaterial||ut.isMeshLambertMaterial||ut.isMeshBasicMaterial||ut.isMeshStandardMaterial||ut.isShaderMaterial)&&pe.setValue(K,"isOrthographic",R.isOrthographicCamera===!0),w!==R&&(w=R,yn=!0,bi=!0)}if(Q.isSkinnedMesh){pe.setOptional(K,Q,"bindMatrix"),pe.setOptional(K,Q,"bindMatrixInverse");const Yn=Q.skeleton;Yn&&(Yn.boneTexture===null&&Yn.computeBoneTexture(),pe.setValue(K,"boneTexture",Yn.boneTexture,O))}Q.isBatchedMesh&&(pe.setOptional(K,Q,"batchingTexture"),pe.setValue(K,"batchingTexture",Q._matricesTexture,O),pe.setOptional(K,Q,"batchingIdTexture"),pe.setValue(K,"batchingIdTexture",Q._indirectTexture,O),pe.setOptional(K,Q,"batchingColorTexture"),Q._colorsTexture!==null&&pe.setValue(K,"batchingColorTexture",Q._colorsTexture,O));const Ha=ot.morphAttributes;if((Ha.position!==void 0||Ha.normal!==void 0||Ha.color!==void 0)&&re.update(Q,ot,vn),(yn||Qt.receiveShadow!==Q.receiveShadow)&&(Qt.receiveShadow=Q.receiveShadow,pe.setValue(K,"receiveShadow",Q.receiveShadow)),ut.isMeshGouraudMaterial&&ut.envMap!==null&&(hi.envMap.value=te,hi.flipEnvMap.value=te.isCubeTexture&&te.isRenderTargetTexture===!1?-1:1),ut.isMeshStandardMaterial&&ut.envMap===null&&W.environment!==null&&(hi.envMapIntensity.value=W.environmentIntensity),yn&&(pe.setValue(K,"toneMappingExposure",D.toneMappingExposure),Qt.needsLights&&Ti(hi,bi),Rt&&ut.fog===!0&&zt.refreshFogUniforms(hi,Rt),zt.refreshMaterialUniforms(hi,ut,Y,st,v.state.transmissionRenderTarget[R.id]),qc.upload(K,zn(Qt),hi,O)),ut.isShaderMaterial&&ut.uniformsNeedUpdate===!0&&(qc.upload(K,zn(Qt),hi,O),ut.uniformsNeedUpdate=!1),ut.isSpriteMaterial&&pe.setValue(K,"center",Q.center),pe.setValue(K,"modelViewMatrix",Q.modelViewMatrix),pe.setValue(K,"normalMatrix",Q.normalMatrix),pe.setValue(K,"modelMatrix",Q.matrixWorld),ut.isShaderMaterial||ut.isRawShaderMaterial){const Yn=ut.uniformsGroups;for(let Bn=0,qn=Yn.length;Bn<qn;Bn++){const Gl=Yn[Bn];V.update(Gl,vn),V.bind(Gl,vn)}}return vn}function Ti(R,W){R.ambientLightColor.needsUpdate=W,R.lightProbe.needsUpdate=W,R.directionalLights.needsUpdate=W,R.directionalLightShadows.needsUpdate=W,R.pointLights.needsUpdate=W,R.pointLightShadows.needsUpdate=W,R.spotLights.needsUpdate=W,R.spotLightShadows.needsUpdate=W,R.rectAreaLights.needsUpdate=W,R.hemisphereLights.needsUpdate=W}function Fa(R){return R.isMeshLambertMaterial||R.isMeshToonMaterial||R.isMeshPhongMaterial||R.isMeshStandardMaterial||R.isShadowMaterial||R.isShaderMaterial&&R.lights===!0}this.getActiveCubeFace=function(){return B},this.getActiveMipmapLevel=function(){return z},this.getRenderTarget=function(){return F},this.setRenderTargetTextures=function(R,W,ot){qt.get(R.texture).__webglTexture=W,qt.get(R.depthTexture).__webglTexture=ot;const ut=qt.get(R);ut.__hasExternalTextures=!0,ut.__autoAllocateDepthBuffer=ot===void 0,ut.__autoAllocateDepthBuffer||oe.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),ut.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(R,W){const ot=qt.get(R);ot.__webglFramebuffer=W,ot.__useDefaultFramebuffer=W===void 0},this.setRenderTarget=function(R,W=0,ot=0){F=R,B=W,z=ot;let ut=!0,Q=null,Rt=!1,Ht=!1;if(R){const te=qt.get(R);if(te.__useDefaultFramebuffer!==void 0)Nt.bindFramebuffer(K.FRAMEBUFFER,null),ut=!1;else if(te.__webglFramebuffer===void 0)O.setupRenderTarget(R);else if(te.__hasExternalTextures)O.rebindTextures(R,qt.get(R.texture).__webglTexture,qt.get(R.depthTexture).__webglTexture);else if(R.depthBuffer){const Gt=R.depthTexture;if(te.__boundDepthTexture!==Gt){if(Gt!==null&&qt.has(Gt)&&(R.width!==Gt.image.width||R.height!==Gt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");O.setupDepthRenderbuffer(R)}}const se=R.texture;(se.isData3DTexture||se.isDataArrayTexture||se.isCompressedArrayTexture)&&(Ht=!0);const ee=qt.get(R).__webglFramebuffer;R.isWebGLCubeRenderTarget?(Array.isArray(ee[W])?Q=ee[W][ot]:Q=ee[W],Rt=!0):R.samples>0&&O.useMultisampledRTT(R)===!1?Q=qt.get(R).__webglMultisampledFramebuffer:Array.isArray(ee)?Q=ee[ot]:Q=ee,H.copy(R.viewport),it.copy(R.scissor),$=R.scissorTest}else H.copy(Pt).multiplyScalar(Y).floor(),it.copy(Jt).multiplyScalar(Y).floor(),$=ue;if(Nt.bindFramebuffer(K.FRAMEBUFFER,Q)&&ut&&Nt.drawBuffers(R,Q),Nt.viewport(H),Nt.scissor(it),Nt.setScissorTest($),Rt){const te=qt.get(R.texture);K.framebufferTexture2D(K.FRAMEBUFFER,K.COLOR_ATTACHMENT0,K.TEXTURE_CUBE_MAP_POSITIVE_X+W,te.__webglTexture,ot)}else if(Ht){const te=qt.get(R.texture),se=W||0;K.framebufferTextureLayer(K.FRAMEBUFFER,K.COLOR_ATTACHMENT0,te.__webglTexture,ot||0,se)}N=-1},this.readRenderTargetPixels=function(R,W,ot,ut,Q,Rt,Ht){if(!(R&&R.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let $t=qt.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&Ht!==void 0&&($t=$t[Ht]),$t){Nt.bindFramebuffer(K.FRAMEBUFFER,$t);try{const te=R.texture,se=te.format,ee=te.type;if(!ae.textureFormatReadable(se)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!ae.textureTypeReadable(ee)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}W>=0&&W<=R.width-ut&&ot>=0&&ot<=R.height-Q&&K.readPixels(W,ot,ut,Q,de.convert(se),de.convert(ee),Rt)}finally{const te=F!==null?qt.get(F).__webglFramebuffer:null;Nt.bindFramebuffer(K.FRAMEBUFFER,te)}}},this.readRenderTargetPixelsAsync=async function(R,W,ot,ut,Q,Rt,Ht){if(!(R&&R.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let $t=qt.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&Ht!==void 0&&($t=$t[Ht]),$t){const te=R.texture,se=te.format,ee=te.type;if(!ae.textureFormatReadable(se))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!ae.textureTypeReadable(ee))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(W>=0&&W<=R.width-ut&&ot>=0&&ot<=R.height-Q){Nt.bindFramebuffer(K.FRAMEBUFFER,$t);const Gt=K.createBuffer();K.bindBuffer(K.PIXEL_PACK_BUFFER,Gt),K.bufferData(K.PIXEL_PACK_BUFFER,Rt.byteLength,K.STREAM_READ),K.readPixels(W,ot,ut,Q,de.convert(se),de.convert(ee),0);const xe=F!==null?qt.get(F).__webglFramebuffer:null;Nt.bindFramebuffer(K.FRAMEBUFFER,xe);const He=K.fenceSync(K.SYNC_GPU_COMMANDS_COMPLETE,0);return K.flush(),await ET(K,He,4),K.bindBuffer(K.PIXEL_PACK_BUFFER,Gt),K.getBufferSubData(K.PIXEL_PACK_BUFFER,0,Rt),K.deleteBuffer(Gt),K.deleteSync(He),Rt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(R,W=null,ot=0){R.isTexture!==!0&&(Dl("WebGLRenderer: copyFramebufferToTexture function signature has changed."),W=arguments[0]||null,R=arguments[1]);const ut=Math.pow(2,-ot),Q=Math.floor(R.image.width*ut),Rt=Math.floor(R.image.height*ut),Ht=W!==null?W.x:0,$t=W!==null?W.y:0;O.setTexture2D(R,0),K.copyTexSubImage2D(K.TEXTURE_2D,ot,0,0,Ht,$t,Q,Rt),Nt.unbindTexture()},this.copyTextureToTexture=function(R,W,ot=null,ut=null,Q=0){R.isTexture!==!0&&(Dl("WebGLRenderer: copyTextureToTexture function signature has changed."),ut=arguments[0]||null,R=arguments[1],W=arguments[2],Q=arguments[3]||0,ot=null);let Rt,Ht,$t,te,se,ee,Gt,xe,He;const Ke=R.isCompressedTexture?R.mipmaps[Q]:R.image;ot!==null?(Rt=ot.max.x-ot.min.x,Ht=ot.max.y-ot.min.y,$t=ot.isBox3?ot.max.z-ot.min.z:1,te=ot.min.x,se=ot.min.y,ee=ot.isBox3?ot.min.z:0):(Rt=Ke.width,Ht=Ke.height,$t=Ke.depth||1,te=0,se=0,ee=0),ut!==null?(Gt=ut.x,xe=ut.y,He=ut.z):(Gt=0,xe=0,He=0);const In=de.convert(W.format),Le=de.convert(W.type);let Qt;W.isData3DTexture?(O.setTexture3D(W,0),Qt=K.TEXTURE_3D):W.isDataArrayTexture||W.isCompressedArrayTexture?(O.setTexture2DArray(W,0),Qt=K.TEXTURE_2D_ARRAY):(O.setTexture2D(W,0),Qt=K.TEXTURE_2D),K.pixelStorei(K.UNPACK_FLIP_Y_WEBGL,W.flipY),K.pixelStorei(K.UNPACK_PREMULTIPLY_ALPHA_WEBGL,W.premultiplyAlpha),K.pixelStorei(K.UNPACK_ALIGNMENT,W.unpackAlignment);const ni=K.getParameter(K.UNPACK_ROW_LENGTH),we=K.getParameter(K.UNPACK_IMAGE_HEIGHT),vn=K.getParameter(K.UNPACK_SKIP_PIXELS),fi=K.getParameter(K.UNPACK_SKIP_ROWS),yn=K.getParameter(K.UNPACK_SKIP_IMAGES);K.pixelStorei(K.UNPACK_ROW_LENGTH,Ke.width),K.pixelStorei(K.UNPACK_IMAGE_HEIGHT,Ke.height),K.pixelStorei(K.UNPACK_SKIP_PIXELS,te),K.pixelStorei(K.UNPACK_SKIP_ROWS,se),K.pixelStorei(K.UNPACK_SKIP_IMAGES,ee);const bi=R.isDataArrayTexture||R.isData3DTexture,pe=W.isDataArrayTexture||W.isData3DTexture;if(R.isRenderTargetTexture||R.isDepthTexture){const hi=qt.get(R),Ha=qt.get(W),Yn=qt.get(hi.__renderTarget),Bn=qt.get(Ha.__renderTarget);Nt.bindFramebuffer(K.READ_FRAMEBUFFER,Yn.__webglFramebuffer),Nt.bindFramebuffer(K.DRAW_FRAMEBUFFER,Bn.__webglFramebuffer);for(let qn=0;qn<$t;qn++)bi&&K.framebufferTextureLayer(K.READ_FRAMEBUFFER,K.COLOR_ATTACHMENT0,qt.get(R).__webglTexture,Q,ee+qn),R.isDepthTexture?(pe&&K.framebufferTextureLayer(K.DRAW_FRAMEBUFFER,K.COLOR_ATTACHMENT0,qt.get(W).__webglTexture,Q,He+qn),K.blitFramebuffer(te,se,Rt,Ht,Gt,xe,Rt,Ht,K.DEPTH_BUFFER_BIT,K.NEAREST)):pe?K.copyTexSubImage3D(Qt,Q,Gt,xe,He+qn,te,se,Rt,Ht):K.copyTexSubImage2D(Qt,Q,Gt,xe,He+qn,te,se,Rt,Ht);Nt.bindFramebuffer(K.READ_FRAMEBUFFER,null),Nt.bindFramebuffer(K.DRAW_FRAMEBUFFER,null)}else pe?R.isDataTexture||R.isData3DTexture?K.texSubImage3D(Qt,Q,Gt,xe,He,Rt,Ht,$t,In,Le,Ke.data):W.isCompressedArrayTexture?K.compressedTexSubImage3D(Qt,Q,Gt,xe,He,Rt,Ht,$t,In,Ke.data):K.texSubImage3D(Qt,Q,Gt,xe,He,Rt,Ht,$t,In,Le,Ke):R.isDataTexture?K.texSubImage2D(K.TEXTURE_2D,Q,Gt,xe,Rt,Ht,In,Le,Ke.data):R.isCompressedTexture?K.compressedTexSubImage2D(K.TEXTURE_2D,Q,Gt,xe,Ke.width,Ke.height,In,Ke.data):K.texSubImage2D(K.TEXTURE_2D,Q,Gt,xe,Rt,Ht,In,Le,Ke);K.pixelStorei(K.UNPACK_ROW_LENGTH,ni),K.pixelStorei(K.UNPACK_IMAGE_HEIGHT,we),K.pixelStorei(K.UNPACK_SKIP_PIXELS,vn),K.pixelStorei(K.UNPACK_SKIP_ROWS,fi),K.pixelStorei(K.UNPACK_SKIP_IMAGES,yn),Q===0&&W.generateMipmaps&&K.generateMipmap(Qt),Nt.unbindTexture()},this.copyTextureToTexture3D=function(R,W,ot=null,ut=null,Q=0){return R.isTexture!==!0&&(Dl("WebGLRenderer: copyTextureToTexture3D function signature has changed."),ot=arguments[0]||null,ut=arguments[1]||null,R=arguments[2],W=arguments[3],Q=arguments[4]||0),Dl('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(R,W,ot,ut,Q)},this.initRenderTarget=function(R){qt.get(R).__webglFramebuffer===void 0&&O.setupRenderTarget(R)},this.initTexture=function(R){R.isCubeTexture?O.setTextureCube(R,0):R.isData3DTexture?O.setTexture3D(R,0):R.isDataArrayTexture||R.isCompressedArrayTexture?O.setTexture2DArray(R,0):O.setTexture2D(R,0),Nt.unbindTexture()},this.resetState=function(){B=0,z=0,F=null,Nt.reset(),Be.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return La}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const i=this.getContext();i.drawingBufferColorspace=Oe._getDrawingBufferColorSpace(e),i.unpackColorSpace=Oe._getUnpackColorSpace()}}class Sm{constructor(e,i=25e-5){this.isFogExp2=!0,this.name="",this.color=new ze(e),this.density=i}clone(){return new Sm(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class zC extends kn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ia,this.environmentIntensity=1,this.environmentRotation=new Ia,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,i){return super.copy(e,i),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const i=super.toJSON(e);return this.fog!==null&&(i.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(i.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(i.object.backgroundIntensity=this.backgroundIntensity),i.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(i.object.environmentIntensity=this.environmentIntensity),i.object.environmentRotation=this.environmentRotation.toArray(),i}}class IC{constructor(e,i){this.isInterleavedBuffer=!0,this.array=e,this.stride=i,this.count=e!==void 0?e.length/i:0,this.usage=em,this.updateRanges=[],this.version=0,this.uuid=Ts()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,i){this.updateRanges.push({start:e,count:i})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,i,s){e*=this.stride,s*=i.stride;for(let l=0,c=this.stride;l<c;l++)this.array[e+l]=i.array[s+l];return this}set(e,i=0){return this.array.set(e,i),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Ts()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const i=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),s=new this.constructor(i,this.stride);return s.setUsage(this.usage),s}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Ts()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const Qn=new X;class Zc{constructor(e,i,s,l=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=i,this.offset=s,this.normalized=l}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let i=0,s=this.data.count;i<s;i++)Qn.fromBufferAttribute(this,i),Qn.applyMatrix4(e),this.setXYZ(i,Qn.x,Qn.y,Qn.z);return this}applyNormalMatrix(e){for(let i=0,s=this.count;i<s;i++)Qn.fromBufferAttribute(this,i),Qn.applyNormalMatrix(e),this.setXYZ(i,Qn.x,Qn.y,Qn.z);return this}transformDirection(e){for(let i=0,s=this.count;i<s;i++)Qn.fromBufferAttribute(this,i),Qn.transformDirection(e),this.setXYZ(i,Qn.x,Qn.y,Qn.z);return this}getComponent(e,i){let s=this.array[e*this.data.stride+this.offset+i];return this.normalized&&(s=ua(s,this.array)),s}setComponent(e,i,s){return this.normalized&&(s=We(s,this.array)),this.data.array[e*this.data.stride+this.offset+i]=s,this}setX(e,i){return this.normalized&&(i=We(i,this.array)),this.data.array[e*this.data.stride+this.offset]=i,this}setY(e,i){return this.normalized&&(i=We(i,this.array)),this.data.array[e*this.data.stride+this.offset+1]=i,this}setZ(e,i){return this.normalized&&(i=We(i,this.array)),this.data.array[e*this.data.stride+this.offset+2]=i,this}setW(e,i){return this.normalized&&(i=We(i,this.array)),this.data.array[e*this.data.stride+this.offset+3]=i,this}getX(e){let i=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(i=ua(i,this.array)),i}getY(e){let i=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(i=ua(i,this.array)),i}getZ(e){let i=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(i=ua(i,this.array)),i}getW(e){let i=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(i=ua(i,this.array)),i}setXY(e,i,s){return e=e*this.data.stride+this.offset,this.normalized&&(i=We(i,this.array),s=We(s,this.array)),this.data.array[e+0]=i,this.data.array[e+1]=s,this}setXYZ(e,i,s,l){return e=e*this.data.stride+this.offset,this.normalized&&(i=We(i,this.array),s=We(s,this.array),l=We(l,this.array)),this.data.array[e+0]=i,this.data.array[e+1]=s,this.data.array[e+2]=l,this}setXYZW(e,i,s,l,c){return e=e*this.data.stride+this.offset,this.normalized&&(i=We(i,this.array),s=We(s,this.array),l=We(l,this.array),c=We(c,this.array)),this.data.array[e+0]=i,this.data.array[e+1]=s,this.data.array[e+2]=l,this.data.array[e+3]=c,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const i=[];for(let s=0;s<this.count;s++){const l=s*this.data.stride+this.offset;for(let c=0;c<this.itemSize;c++)i.push(this.data.array[l+c])}return new Vn(new this.array.constructor(i),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new Zc(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const i=[];for(let s=0;s<this.count;s++){const l=s*this.data.stride+this.offset;for(let c=0;c<this.itemSize;c++)i.push(this.data.array[l+c])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:i,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}class xm extends cr{static get type(){return"SpriteMaterial"}constructor(e){super(),this.isSpriteMaterial=!0,this.color=new ze(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}let co;const bl=new X,fo=new X,ho=new X,po=new Kt,Al=new Kt,LS=new tn,wc=new X,Rl=new X,Dc=new X,By=new Kt,up=new Kt,Fy=new Kt;class OS extends kn{constructor(e=new xm){if(super(),this.isSprite=!0,this.type="Sprite",co===void 0){co=new Xn;const i=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),s=new IC(i,5);co.setIndex([0,1,2,0,2,3]),co.setAttribute("position",new Zc(s,3,0,!1)),co.setAttribute("uv",new Zc(s,2,3,!1))}this.geometry=co,this.material=e,this.center=new Kt(.5,.5)}raycast(e,i){e.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),fo.setFromMatrixScale(this.matrixWorld),LS.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),ho.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&fo.multiplyScalar(-ho.z);const s=this.material.rotation;let l,c;s!==0&&(c=Math.cos(s),l=Math.sin(s));const h=this.center;Uc(wc.set(-.5,-.5,0),ho,h,fo,l,c),Uc(Rl.set(.5,-.5,0),ho,h,fo,l,c),Uc(Dc.set(.5,.5,0),ho,h,fo,l,c),By.set(0,0),up.set(1,0),Fy.set(1,1);let d=e.ray.intersectTriangle(wc,Rl,Dc,!1,bl);if(d===null&&(Uc(Rl.set(-.5,.5,0),ho,h,fo,l,c),up.set(0,1),d=e.ray.intersectTriangle(wc,Dc,Rl,!1,bl),d===null))return;const p=e.ray.origin.distanceTo(bl);p<e.near||p>e.far||i.push({distance:p,point:bl.clone(),uv:Bi.getInterpolation(bl,wc,Rl,Dc,By,up,Fy,new Kt),face:null,object:this})}copy(e,i){return super.copy(e,i),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}}function Uc(o,e,i,s,l,c){po.subVectors(o,i).addScalar(.5).multiply(s),l!==void 0?(Al.x=c*po.x-l*po.y,Al.y=l*po.x+c*po.y):Al.copy(po),o.copy(e),o.x+=Al.x,o.y+=Al.y,o.applyMatrix4(LS)}class am extends cr{static get type(){return"LineBasicMaterial"}constructor(e){super(),this.isLineBasicMaterial=!0,this.color=new ze(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}}const Kc=new X,Qc=new X,Hy=new tn,Cl=new Fl,Nc=new Bl,cp=new X,Gy=new X;class PS extends kn{constructor(e=new Xn,i=new am){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=i,this.updateMorphTargets()}copy(e,i){return super.copy(e,i),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){const e=this.geometry;if(e.index===null){const i=e.attributes.position,s=[0];for(let l=1,c=i.count;l<c;l++)Kc.fromBufferAttribute(i,l-1),Qc.fromBufferAttribute(i,l),s[l]=s[l-1],s[l]+=Kc.distanceTo(Qc);e.setAttribute("lineDistance",new ti(s,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,i){const s=this.geometry,l=this.matrixWorld,c=e.params.Line.threshold,h=s.drawRange;if(s.boundingSphere===null&&s.computeBoundingSphere(),Nc.copy(s.boundingSphere),Nc.applyMatrix4(l),Nc.radius+=c,e.ray.intersectsSphere(Nc)===!1)return;Hy.copy(l).invert(),Cl.copy(e.ray).applyMatrix4(Hy);const d=c/((this.scale.x+this.scale.y+this.scale.z)/3),p=d*d,g=this.isLineSegments?2:1,y=s.index,S=s.attributes.position;if(y!==null){const M=Math.max(0,h.start),T=Math.min(y.count,h.start+h.count);for(let A=M,x=T-1;A<x;A+=g){const v=y.getX(A),L=y.getX(A+1),U=Lc(this,e,Cl,p,v,L);U&&i.push(U)}if(this.isLineLoop){const A=y.getX(T-1),x=y.getX(M),v=Lc(this,e,Cl,p,A,x);v&&i.push(v)}}else{const M=Math.max(0,h.start),T=Math.min(S.count,h.start+h.count);for(let A=M,x=T-1;A<x;A+=g){const v=Lc(this,e,Cl,p,A,A+1);v&&i.push(v)}if(this.isLineLoop){const A=Lc(this,e,Cl,p,T-1,M);A&&i.push(A)}}}updateMorphTargets(){const i=this.geometry.morphAttributes,s=Object.keys(i);if(s.length>0){const l=i[s[0]];if(l!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let c=0,h=l.length;c<h;c++){const d=l[c].name||String(c);this.morphTargetInfluences.push(0),this.morphTargetDictionary[d]=c}}}}}function Lc(o,e,i,s,l,c){const h=o.geometry.attributes.position;if(Kc.fromBufferAttribute(h,l),Qc.fromBufferAttribute(h,c),i.distanceSqToSegment(Kc,Qc,cp,Gy)>s)return;cp.applyMatrix4(o.matrixWorld);const p=e.ray.origin.distanceTo(cp);if(!(p<e.near||p>e.far))return{distance:p,point:Gy.clone().applyMatrix4(o.matrixWorld),index:l,face:null,faceIndex:null,barycoord:null,object:o}}const Vy=new X,Xy=new X;class BC extends PS{constructor(e,i){super(e,i),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const e=this.geometry;if(e.index===null){const i=e.attributes.position,s=[];for(let l=0,c=i.count;l<c;l+=2)Vy.fromBufferAttribute(i,l),Xy.fromBufferAttribute(i,l+1),s[l]=l===0?0:s[l-1],s[l+1]=s[l]+Vy.distanceTo(Xy);e.setAttribute("lineDistance",new ti(s,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class FC extends PS{constructor(e,i){super(e,i),this.isLineLoop=!0,this.type="LineLoop"}}class sm extends cr{static get type(){return"PointsMaterial"}constructor(e){super(),this.isPointsMaterial=!0,this.color=new ze(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}const ky=new tn,rm=new Fl,Oc=new Bl,Pc=new X;class Yy extends kn{constructor(e=new Xn,i=new sm){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=i,this.updateMorphTargets()}copy(e,i){return super.copy(e,i),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,i){const s=this.geometry,l=this.matrixWorld,c=e.params.Points.threshold,h=s.drawRange;if(s.boundingSphere===null&&s.computeBoundingSphere(),Oc.copy(s.boundingSphere),Oc.applyMatrix4(l),Oc.radius+=c,e.ray.intersectsSphere(Oc)===!1)return;ky.copy(l).invert(),rm.copy(e.ray).applyMatrix4(ky);const d=c/((this.scale.x+this.scale.y+this.scale.z)/3),p=d*d,g=s.index,m=s.attributes.position;if(g!==null){const S=Math.max(0,h.start),M=Math.min(g.count,h.start+h.count);for(let T=S,A=M;T<A;T++){const x=g.getX(T);Pc.fromBufferAttribute(m,x),qy(Pc,x,p,l,e,i,this)}}else{const S=Math.max(0,h.start),M=Math.min(m.count,h.start+h.count);for(let T=S,A=M;T<A;T++)Pc.fromBufferAttribute(m,T),qy(Pc,T,p,l,e,i,this)}}updateMorphTargets(){const i=this.geometry.morphAttributes,s=Object.keys(i);if(s.length>0){const l=i[s[0]];if(l!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let c=0,h=l.length;c<h;c++){const d=l[c].name||String(c);this.morphTargetInfluences.push(0),this.morphTargetDictionary[d]=c}}}}}function qy(o,e,i,s,l,c,h){const d=rm.distanceSqToPoint(o);if(d<i){const p=new X;rm.closestPointToPoint(o,p),p.applyMatrix4(s);const g=l.ray.origin.distanceTo(p);if(g<l.near||g>l.far)return;c.push({distance:g,distanceToRay:Math.sqrt(d),point:p,index:e,face:null,faceIndex:null,barycoord:null,object:h})}}class Mm extends $n{constructor(e,i,s,l,c,h,d,p,g){super(e,i,s,l,c,h,d,p,g),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Ba{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(e,i){const s=this.getUtoTmapping(e);return this.getPoint(s,i)}getPoints(e=5){const i=[];for(let s=0;s<=e;s++)i.push(this.getPoint(s/e));return i}getSpacedPoints(e=5){const i=[];for(let s=0;s<=e;s++)i.push(this.getPointAt(s/e));return i}getLength(){const e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const i=[];let s,l=this.getPoint(0),c=0;i.push(0);for(let h=1;h<=e;h++)s=this.getPoint(h/e),c+=s.distanceTo(l),i.push(c),l=s;return this.cacheArcLengths=i,i}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,i){const s=this.getLengths();let l=0;const c=s.length;let h;i?h=i:h=e*s[c-1];let d=0,p=c-1,g;for(;d<=p;)if(l=Math.floor(d+(p-d)/2),g=s[l]-h,g<0)d=l+1;else if(g>0)p=l-1;else{p=l;break}if(l=p,s[l]===h)return l/(c-1);const y=s[l],S=s[l+1]-y,M=(h-y)/S;return(l+M)/(c-1)}getTangent(e,i){let l=e-1e-4,c=e+1e-4;l<0&&(l=0),c>1&&(c=1);const h=this.getPoint(l),d=this.getPoint(c),p=i||(h.isVector2?new Kt:new X);return p.copy(d).sub(h).normalize(),p}getTangentAt(e,i){const s=this.getUtoTmapping(e);return this.getTangent(s,i)}computeFrenetFrames(e,i){const s=new X,l=[],c=[],h=[],d=new X,p=new tn;for(let M=0;M<=e;M++){const T=M/e;l[M]=this.getTangentAt(T,new X)}c[0]=new X,h[0]=new X;let g=Number.MAX_VALUE;const y=Math.abs(l[0].x),m=Math.abs(l[0].y),S=Math.abs(l[0].z);y<=g&&(g=y,s.set(1,0,0)),m<=g&&(g=m,s.set(0,1,0)),S<=g&&s.set(0,0,1),d.crossVectors(l[0],s).normalize(),c[0].crossVectors(l[0],d),h[0].crossVectors(l[0],c[0]);for(let M=1;M<=e;M++){if(c[M]=c[M-1].clone(),h[M]=h[M-1].clone(),d.crossVectors(l[M-1],l[M]),d.length()>Number.EPSILON){d.normalize();const T=Math.acos(Pn(l[M-1].dot(l[M]),-1,1));c[M].applyMatrix4(p.makeRotationAxis(d,T))}h[M].crossVectors(l[M],c[M])}if(i===!0){let M=Math.acos(Pn(c[0].dot(c[e]),-1,1));M/=e,l[0].dot(d.crossVectors(c[0],c[e]))>0&&(M=-M);for(let T=1;T<=e;T++)c[T].applyMatrix4(p.makeRotationAxis(l[T],M*T)),h[T].crossVectors(l[T],c[T])}return{tangents:l,normals:c,binormals:h}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){const e={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}}class zS extends Ba{constructor(e=0,i=0,s=1,l=1,c=0,h=Math.PI*2,d=!1,p=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=i,this.xRadius=s,this.yRadius=l,this.aStartAngle=c,this.aEndAngle=h,this.aClockwise=d,this.aRotation=p}getPoint(e,i=new Kt){const s=i,l=Math.PI*2;let c=this.aEndAngle-this.aStartAngle;const h=Math.abs(c)<Number.EPSILON;for(;c<0;)c+=l;for(;c>l;)c-=l;c<Number.EPSILON&&(h?c=0:c=l),this.aClockwise===!0&&!h&&(c===l?c=-l:c=c-l);const d=this.aStartAngle+e*c;let p=this.aX+this.xRadius*Math.cos(d),g=this.aY+this.yRadius*Math.sin(d);if(this.aRotation!==0){const y=Math.cos(this.aRotation),m=Math.sin(this.aRotation),S=p-this.aX,M=g-this.aY;p=S*y-M*m+this.aX,g=S*m+M*y+this.aY}return s.set(p,g)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){const e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}}class HC extends zS{constructor(e,i,s,l,c,h){super(e,i,s,s,l,c,h),this.isArcCurve=!0,this.type="ArcCurve"}}function Em(){let o=0,e=0,i=0,s=0;function l(c,h,d,p){o=c,e=d,i=-3*c+3*h-2*d-p,s=2*c-2*h+d+p}return{initCatmullRom:function(c,h,d,p,g){l(h,d,g*(d-c),g*(p-h))},initNonuniformCatmullRom:function(c,h,d,p,g,y,m){let S=(h-c)/g-(d-c)/(g+y)+(d-h)/y,M=(d-h)/y-(p-h)/(y+m)+(p-d)/m;S*=y,M*=y,l(h,d,S,M)},calc:function(c){const h=c*c,d=h*c;return o+e*c+i*h+s*d}}}const zc=new X,fp=new Em,hp=new Em,dp=new Em;class IS extends Ba{constructor(e=[],i=!1,s="centripetal",l=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=i,this.curveType=s,this.tension=l}getPoint(e,i=new X){const s=i,l=this.points,c=l.length,h=(c-(this.closed?0:1))*e;let d=Math.floor(h),p=h-d;this.closed?d+=d>0?0:(Math.floor(Math.abs(d)/c)+1)*c:p===0&&d===c-1&&(d=c-2,p=1);let g,y;this.closed||d>0?g=l[(d-1)%c]:(zc.subVectors(l[0],l[1]).add(l[0]),g=zc);const m=l[d%c],S=l[(d+1)%c];if(this.closed||d+2<c?y=l[(d+2)%c]:(zc.subVectors(l[c-1],l[c-2]).add(l[c-1]),y=zc),this.curveType==="centripetal"||this.curveType==="chordal"){const M=this.curveType==="chordal"?.5:.25;let T=Math.pow(g.distanceToSquared(m),M),A=Math.pow(m.distanceToSquared(S),M),x=Math.pow(S.distanceToSquared(y),M);A<1e-4&&(A=1),T<1e-4&&(T=A),x<1e-4&&(x=A),fp.initNonuniformCatmullRom(g.x,m.x,S.x,y.x,T,A,x),hp.initNonuniformCatmullRom(g.y,m.y,S.y,y.y,T,A,x),dp.initNonuniformCatmullRom(g.z,m.z,S.z,y.z,T,A,x)}else this.curveType==="catmullrom"&&(fp.initCatmullRom(g.x,m.x,S.x,y.x,this.tension),hp.initCatmullRom(g.y,m.y,S.y,y.y,this.tension),dp.initCatmullRom(g.z,m.z,S.z,y.z,this.tension));return s.set(fp.calc(p),hp.calc(p),dp.calc(p)),s}copy(e){super.copy(e),this.points=[];for(let i=0,s=e.points.length;i<s;i++){const l=e.points[i];this.points.push(l.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){const e=super.toJSON();e.points=[];for(let i=0,s=this.points.length;i<s;i++){const l=this.points[i];e.points.push(l.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let i=0,s=e.points.length;i<s;i++){const l=e.points[i];this.points.push(new X().fromArray(l))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}}function Wy(o,e,i,s,l){const c=(s-e)*.5,h=(l-i)*.5,d=o*o,p=o*d;return(2*i-2*s+c+h)*p+(-3*i+3*s-2*c-h)*d+c*o+i}function GC(o,e){const i=1-o;return i*i*e}function VC(o,e){return 2*(1-o)*o*e}function XC(o,e){return o*o*e}function Ll(o,e,i,s){return GC(o,e)+VC(o,i)+XC(o,s)}function kC(o,e){const i=1-o;return i*i*i*e}function YC(o,e){const i=1-o;return 3*i*i*o*e}function qC(o,e){return 3*(1-o)*o*o*e}function WC(o,e){return o*o*o*e}function Ol(o,e,i,s,l){return kC(o,e)+YC(o,i)+qC(o,s)+WC(o,l)}class jC extends Ba{constructor(e=new Kt,i=new Kt,s=new Kt,l=new Kt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=i,this.v2=s,this.v3=l}getPoint(e,i=new Kt){const s=i,l=this.v0,c=this.v1,h=this.v2,d=this.v3;return s.set(Ol(e,l.x,c.x,h.x,d.x),Ol(e,l.y,c.y,h.y,d.y)),s}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class ZC extends Ba{constructor(e=new X,i=new X,s=new X,l=new X){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=i,this.v2=s,this.v3=l}getPoint(e,i=new X){const s=i,l=this.v0,c=this.v1,h=this.v2,d=this.v3;return s.set(Ol(e,l.x,c.x,h.x,d.x),Ol(e,l.y,c.y,h.y,d.y),Ol(e,l.z,c.z,h.z,d.z)),s}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class KC extends Ba{constructor(e=new Kt,i=new Kt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=i}getPoint(e,i=new Kt){const s=i;return e===1?s.copy(this.v2):(s.copy(this.v2).sub(this.v1),s.multiplyScalar(e).add(this.v1)),s}getPointAt(e,i){return this.getPoint(e,i)}getTangent(e,i=new Kt){return i.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,i){return this.getTangent(e,i)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class QC extends Ba{constructor(e=new X,i=new X){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=i}getPoint(e,i=new X){const s=i;return e===1?s.copy(this.v2):(s.copy(this.v2).sub(this.v1),s.multiplyScalar(e).add(this.v1)),s}getPointAt(e,i){return this.getPoint(e,i)}getTangent(e,i=new X){return i.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,i){return this.getTangent(e,i)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class JC extends Ba{constructor(e=new Kt,i=new Kt,s=new Kt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=i,this.v2=s}getPoint(e,i=new Kt){const s=i,l=this.v0,c=this.v1,h=this.v2;return s.set(Ll(e,l.x,c.x,h.x),Ll(e,l.y,c.y,h.y)),s}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class BS extends Ba{constructor(e=new X,i=new X,s=new X){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=i,this.v2=s}getPoint(e,i=new X){const s=i,l=this.v0,c=this.v1,h=this.v2;return s.set(Ll(e,l.x,c.x,h.x),Ll(e,l.y,c.y,h.y),Ll(e,l.z,c.z,h.z)),s}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class $C extends Ba{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,i=new Kt){const s=i,l=this.points,c=(l.length-1)*e,h=Math.floor(c),d=c-h,p=l[h===0?h:h-1],g=l[h],y=l[h>l.length-2?l.length-1:h+1],m=l[h>l.length-3?l.length-1:h+2];return s.set(Wy(d,p.x,g.x,y.x,m.x),Wy(d,p.y,g.y,y.y,m.y)),s}copy(e){super.copy(e),this.points=[];for(let i=0,s=e.points.length;i<s;i++){const l=e.points[i];this.points.push(l.clone())}return this}toJSON(){const e=super.toJSON();e.points=[];for(let i=0,s=this.points.length;i<s;i++){const l=this.points[i];e.points.push(l.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let i=0,s=e.points.length;i<s;i++){const l=e.points[i];this.points.push(new Kt().fromArray(l))}return this}}var t2=Object.freeze({__proto__:null,ArcCurve:HC,CatmullRomCurve3:IS,CubicBezierCurve:jC,CubicBezierCurve3:ZC,EllipseCurve:zS,LineCurve:KC,LineCurve3:QC,QuadraticBezierCurve:JC,QuadraticBezierCurve3:BS,SplineCurve:$C});class Pl extends Xn{constructor(e=1,i=32,s=16,l=0,c=Math.PI*2,h=0,d=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:i,heightSegments:s,phiStart:l,phiLength:c,thetaStart:h,thetaLength:d},i=Math.max(3,Math.floor(i)),s=Math.max(2,Math.floor(s));const p=Math.min(h+d,Math.PI);let g=0;const y=[],m=new X,S=new X,M=[],T=[],A=[],x=[];for(let v=0;v<=s;v++){const L=[],U=v/s;let D=0;v===0&&h===0?D=.5/i:v===s&&p===Math.PI&&(D=-.5/i);for(let J=0;J<=i;J++){const B=J/i;m.x=-e*Math.cos(l+B*c)*Math.sin(h+U*d),m.y=e*Math.cos(h+U*d),m.z=e*Math.sin(l+B*c)*Math.sin(h+U*d),T.push(m.x,m.y,m.z),S.copy(m).normalize(),A.push(S.x,S.y,S.z),x.push(B+D,1-U),L.push(g++)}y.push(L)}for(let v=0;v<s;v++)for(let L=0;L<i;L++){const U=y[v][L+1],D=y[v][L],J=y[v+1][L],B=y[v+1][L+1];(v!==0||h>0)&&M.push(U,D,B),(v!==s-1||p<Math.PI)&&M.push(D,J,B)}this.setIndex(M),this.setAttribute("position",new ti(T,3)),this.setAttribute("normal",new ti(A,3)),this.setAttribute("uv",new ti(x,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Pl(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}class Jc extends Xn{constructor(e=new BS(new X(-1,-1,0),new X(-1,1,0),new X(1,1,0)),i=64,s=1,l=8,c=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:i,radius:s,radialSegments:l,closed:c};const h=e.computeFrenetFrames(i,c);this.tangents=h.tangents,this.normals=h.normals,this.binormals=h.binormals;const d=new X,p=new X,g=new Kt;let y=new X;const m=[],S=[],M=[],T=[];A(),this.setIndex(T),this.setAttribute("position",new ti(m,3)),this.setAttribute("normal",new ti(S,3)),this.setAttribute("uv",new ti(M,2));function A(){for(let U=0;U<i;U++)x(U);x(c===!1?i:0),L(),v()}function x(U){y=e.getPointAt(U/i,y);const D=h.normals[U],J=h.binormals[U];for(let B=0;B<=l;B++){const z=B/l*Math.PI*2,F=Math.sin(z),N=-Math.cos(z);p.x=N*D.x+F*J.x,p.y=N*D.y+F*J.y,p.z=N*D.z+F*J.z,p.normalize(),S.push(p.x,p.y,p.z),d.x=y.x+s*p.x,d.y=y.y+s*p.y,d.z=y.z+s*p.z,m.push(d.x,d.y,d.z)}}function v(){for(let U=1;U<=i;U++)for(let D=1;D<=l;D++){const J=(l+1)*(U-1)+(D-1),B=(l+1)*U+(D-1),z=(l+1)*U+D,F=(l+1)*(U-1)+D;T.push(J,B,F),T.push(B,z,F)}}function L(){for(let U=0;U<=i;U++)for(let D=0;D<=l;D++)g.x=U/i,g.y=D/l,M.push(g.x,g.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new Jc(new t2[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}}const jy=new tn;class e2{constructor(e,i,s=0,l=1/0){this.ray=new Fl(e,i),this.near=s,this.far=l,this.camera=null,this.layers=new vm,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,i){this.ray.set(e,i)}setFromCamera(e,i){i.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(i.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(i).sub(this.ray.origin).normalize(),this.camera=i):i.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(i.near+i.far)/(i.near-i.far)).unproject(i),this.ray.direction.set(0,0,-1).transformDirection(i.matrixWorld),this.camera=i):console.error("THREE.Raycaster: Unsupported camera type: "+i.type)}setFromXRController(e){return jy.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(jy),this}intersectObject(e,i=!0,s=[]){return om(e,this,s,i),s.sort(Zy),s}intersectObjects(e,i=!0,s=[]){for(let l=0,c=e.length;l<c;l++)om(e[l],this,s,i);return s.sort(Zy),s}}function Zy(o,e){return o.distance-e.distance}function om(o,e,i,s){let l=!0;if(o.layers.test(e.layers)&&o.raycast(e,i)===!1&&(l=!1),l===!0&&s===!0){const c=o.children;for(let h=0,d=c.length;h<d;h++)om(c[h],e,i,!0)}}class Ky{constructor(e=1,i=0,s=0){return this.radius=e,this.phi=i,this.theta=s,this}set(e,i,s){return this.radius=e,this.phi=i,this.theta=s,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=Math.max(1e-6,Math.min(Math.PI-1e-6,this.phi)),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,i,s){return this.radius=Math.sqrt(e*e+i*i+s*s),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,s),this.phi=Math.acos(Pn(i/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}}class n2 extends ur{constructor(e,i=null){super(),this.object=e,this.domElement=i,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(){}disconnect(){}dispose(){}update(){}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:fm}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=fm);const Qy={type:"change"},Tm={type:"start"},FS={type:"end"},Ic=new Fl,Jy=new Ss,i2=Math.cos(70*xT.DEG2RAD),xn=new X,li=2*Math.PI,je={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},pp=1e-6;class a2 extends n2{constructor(e,i=null){super(e,i),this.state=je.NONE,this.enabled=!0,this.target=new X,this.cursor=new X,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:_o.ROTATE,MIDDLE:_o.DOLLY,RIGHT:_o.PAN},this.touches={ONE:mo.ROTATE,TWO:mo.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this._lastPosition=new X,this._lastQuaternion=new lr,this._lastTargetPosition=new X,this._quat=new lr().setFromUnitVectors(e.up,new X(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new Ky,this._sphericalDelta=new Ky,this._scale=1,this._panOffset=new X,this._rotateStart=new Kt,this._rotateEnd=new Kt,this._rotateDelta=new Kt,this._panStart=new Kt,this._panEnd=new Kt,this._panDelta=new Kt,this._dollyStart=new Kt,this._dollyEnd=new Kt,this._dollyDelta=new Kt,this._dollyDirection=new X,this._mouse=new Kt,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=r2.bind(this),this._onPointerDown=s2.bind(this),this._onPointerUp=o2.bind(this),this._onContextMenu=p2.bind(this),this._onMouseWheel=c2.bind(this),this._onKeyDown=f2.bind(this),this._onTouchStart=h2.bind(this),this._onTouchMove=d2.bind(this),this._onMouseDown=l2.bind(this),this._onMouseMove=u2.bind(this),this._interceptControlDown=m2.bind(this),this._interceptControlUp=g2.bind(this),this.domElement!==null&&this.connect(),this.update()}connect(){this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(Qy),this.update(),this.state=je.NONE}update(e=null){const i=this.object.position;xn.copy(i).sub(this.target),xn.applyQuaternion(this._quat),this._spherical.setFromVector3(xn),this.autoRotate&&this.state===je.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let s=this.minAzimuthAngle,l=this.maxAzimuthAngle;isFinite(s)&&isFinite(l)&&(s<-Math.PI?s+=li:s>Math.PI&&(s-=li),l<-Math.PI?l+=li:l>Math.PI&&(l-=li),s<=l?this._spherical.theta=Math.max(s,Math.min(l,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(s+l)/2?Math.max(s,this._spherical.theta):Math.min(l,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let c=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{const h=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),c=h!=this._spherical.radius}if(xn.setFromSpherical(this._spherical),xn.applyQuaternion(this._quatInverse),i.copy(this.target).add(xn),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let h=null;if(this.object.isPerspectiveCamera){const d=xn.length();h=this._clampDistance(d*this._scale);const p=d-h;this.object.position.addScaledVector(this._dollyDirection,p),this.object.updateMatrixWorld(),c=!!p}else if(this.object.isOrthographicCamera){const d=new X(this._mouse.x,this._mouse.y,0);d.unproject(this.object);const p=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),c=p!==this.object.zoom;const g=new X(this._mouse.x,this._mouse.y,0);g.unproject(this.object),this.object.position.sub(g).add(d),this.object.updateMatrixWorld(),h=xn.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;h!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(h).add(this.object.position):(Ic.origin.copy(this.object.position),Ic.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(Ic.direction))<i2?this.object.lookAt(this.target):(Jy.setFromNormalAndCoplanarPoint(this.object.up,this.target),Ic.intersectPlane(Jy,this.target))))}else if(this.object.isOrthographicCamera){const h=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),h!==this.object.zoom&&(this.object.updateProjectionMatrix(),c=!0)}return this._scale=1,this._performCursorZoom=!1,c||this._lastPosition.distanceToSquared(this.object.position)>pp||8*(1-this._lastQuaternion.dot(this.object.quaternion))>pp||this._lastTargetPosition.distanceToSquared(this.target)>pp?(this.dispatchEvent(Qy),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e!==null?li/60*this.autoRotateSpeed*e:li/60/60*this.autoRotateSpeed}_getZoomScale(e){const i=Math.abs(e*.01);return Math.pow(.95,this.zoomSpeed*i)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,i){xn.setFromMatrixColumn(i,0),xn.multiplyScalar(-e),this._panOffset.add(xn)}_panUp(e,i){this.screenSpacePanning===!0?xn.setFromMatrixColumn(i,1):(xn.setFromMatrixColumn(i,0),xn.crossVectors(this.object.up,xn)),xn.multiplyScalar(e),this._panOffset.add(xn)}_pan(e,i){const s=this.domElement;if(this.object.isPerspectiveCamera){const l=this.object.position;xn.copy(l).sub(this.target);let c=xn.length();c*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*c/s.clientHeight,this.object.matrix),this._panUp(2*i*c/s.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/s.clientWidth,this.object.matrix),this._panUp(i*(this.object.top-this.object.bottom)/this.object.zoom/s.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(e,i){if(!this.zoomToCursor)return;this._performCursorZoom=!0;const s=this.domElement.getBoundingClientRect(),l=e-s.left,c=i-s.top,h=s.width,d=s.height;this._mouse.x=l/h*2-1,this._mouse.y=-(c/d)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientX),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);const i=this.domElement;this._rotateLeft(li*this._rotateDelta.x/i.clientHeight),this._rotateUp(li*this._rotateDelta.y/i.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let i=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this._rotateUp(li*this.rotateSpeed/this.domElement.clientHeight):this._pan(0,this.keyPanSpeed),i=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this._rotateUp(-li*this.rotateSpeed/this.domElement.clientHeight):this._pan(0,-this.keyPanSpeed),i=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this._rotateLeft(li*this.rotateSpeed/this.domElement.clientHeight):this._pan(this.keyPanSpeed,0),i=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this._rotateLeft(-li*this.rotateSpeed/this.domElement.clientHeight):this._pan(-this.keyPanSpeed,0),i=!0;break}i&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{const i=this._getSecondPointerPosition(e),s=.5*(e.pageX+i.x),l=.5*(e.pageY+i.y);this._rotateStart.set(s,l)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{const i=this._getSecondPointerPosition(e),s=.5*(e.pageX+i.x),l=.5*(e.pageY+i.y);this._panStart.set(s,l)}}_handleTouchStartDolly(e){const i=this._getSecondPointerPosition(e),s=e.pageX-i.x,l=e.pageY-i.y,c=Math.sqrt(s*s+l*l);this._dollyStart.set(0,c)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{const s=this._getSecondPointerPosition(e),l=.5*(e.pageX+s.x),c=.5*(e.pageY+s.y);this._rotateEnd.set(l,c)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);const i=this.domElement;this._rotateLeft(li*this._rotateDelta.x/i.clientHeight),this._rotateUp(li*this._rotateDelta.y/i.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{const i=this._getSecondPointerPosition(e),s=.5*(e.pageX+i.x),l=.5*(e.pageY+i.y);this._panEnd.set(s,l)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){const i=this._getSecondPointerPosition(e),s=e.pageX-i.x,l=e.pageY-i.y,c=Math.sqrt(s*s+l*l);this._dollyEnd.set(0,c),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);const h=(e.pageX+i.x)*.5,d=(e.pageY+i.y)*.5;this._updateZoomParameters(h,d)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let i=0;i<this._pointers.length;i++)if(this._pointers[i]==e.pointerId){this._pointers.splice(i,1);return}}_isTrackingPointer(e){for(let i=0;i<this._pointers.length;i++)if(this._pointers[i]==e.pointerId)return!0;return!1}_trackPointer(e){let i=this._pointerPositions[e.pointerId];i===void 0&&(i=new Kt,this._pointerPositions[e.pointerId]=i),i.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){const i=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[i]}_customWheelEvent(e){const i=e.deltaMode,s={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(i){case 1:s.deltaY*=16;break;case 2:s.deltaY*=100;break}return e.ctrlKey&&!this._controlActive&&(s.deltaY*=10),s}}function s2(o){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(o.pointerId),this.domElement.addEventListener("pointermove",this._onPointerMove),this.domElement.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(o)&&(this._addPointer(o),o.pointerType==="touch"?this._onTouchStart(o):this._onMouseDown(o)))}function r2(o){this.enabled!==!1&&(o.pointerType==="touch"?this._onTouchMove(o):this._onMouseMove(o))}function o2(o){switch(this._removePointer(o),this._pointers.length){case 0:this.domElement.releasePointerCapture(o.pointerId),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(FS),this.state=je.NONE;break;case 1:const e=this._pointers[0],i=this._pointerPositions[e];this._onTouchStart({pointerId:e,pageX:i.x,pageY:i.y});break}}function l2(o){let e;switch(o.button){case 0:e=this.mouseButtons.LEFT;break;case 1:e=this.mouseButtons.MIDDLE;break;case 2:e=this.mouseButtons.RIGHT;break;default:e=-1}switch(e){case _o.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(o),this.state=je.DOLLY;break;case _o.ROTATE:if(o.ctrlKey||o.metaKey||o.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(o),this.state=je.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(o),this.state=je.ROTATE}break;case _o.PAN:if(o.ctrlKey||o.metaKey||o.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(o),this.state=je.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(o),this.state=je.PAN}break;default:this.state=je.NONE}this.state!==je.NONE&&this.dispatchEvent(Tm)}function u2(o){switch(this.state){case je.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(o);break;case je.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(o);break;case je.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(o);break}}function c2(o){this.enabled===!1||this.enableZoom===!1||this.state!==je.NONE||(o.preventDefault(),this.dispatchEvent(Tm),this._handleMouseWheel(this._customWheelEvent(o)),this.dispatchEvent(FS))}function f2(o){this.enabled===!1||this.enablePan===!1||this._handleKeyDown(o)}function h2(o){switch(this._trackPointer(o),this._pointers.length){case 1:switch(this.touches.ONE){case mo.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(o),this.state=je.TOUCH_ROTATE;break;case mo.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(o),this.state=je.TOUCH_PAN;break;default:this.state=je.NONE}break;case 2:switch(this.touches.TWO){case mo.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(o),this.state=je.TOUCH_DOLLY_PAN;break;case mo.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(o),this.state=je.TOUCH_DOLLY_ROTATE;break;default:this.state=je.NONE}break;default:this.state=je.NONE}this.state!==je.NONE&&this.dispatchEvent(Tm)}function d2(o){switch(this._trackPointer(o),this.state){case je.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(o),this.update();break;case je.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(o),this.update();break;case je.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(o),this.update();break;case je.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(o),this.update();break;default:this.state=je.NONE}}function p2(o){this.enabled!==!1&&o.preventDefault()}function m2(o){o.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function g2(o){o.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}const Pa=1600,Ro=1910,_2=3189,HS=[{id:4,label:"William Lane (I)",year:1625,portraitUrl:"/family/assets/william-e-lane-boston.png"},{id:6,label:"Samuel Lane",year:1651,portraitUrl:"/family/assets/samuel-lane.png"},{id:13,label:"Sarah Dickinson",year:1672,portraitUrl:"/family/assets/sarah-dickinson-lane.png"},{id:94,label:"Jonathan Homer Lane",year:1819,portraitUrl:"/family/assets/jonathan-homer-lane.png"},{id:1024,label:"Aaron G. Lane",year:1817,portraitUrl:"/family/assets/aaron-g-lane.png"},{id:2230,label:"George G. Lane",year:1816,portraitUrl:"/family/assets/was-he-an-idiot/reader.png"}],v2=[{id:"wm-jh",label:"William I → Jonathan Homer",fromId:4,toId:94},{id:"wm-aaron",label:"William I → Aaron G.",fromId:4,toId:1024},{id:"wm-joshua",label:"William I → Joshua (1724)",fromId:4,toId:60},{id:"wm-sarah",label:"William I → Sarah Dickinson",fromId:4,toId:13}],$y={father:Mn("#4ec9f5"),mother:Mn("#f27aa8"),spouse:Mn("#f0b454"),associated:Mn("#94a3b8")};function Mn(o){const e=o.replace("#",""),i=parseInt(e,16);return[(i>>16&255)/255,(i>>8&255)/255,(i&255)/255]}const wl={c1600:Mn("#f0b454"),c1700:Mn("#e07a5f"),c1800:Mn("#56b4e9"),c1900:Mn("#52c49b"),unknown:Mn("#8d99ae")},y2={M:Mn("#56b4e9"),F:Mn("#f27aa8"),U:Mn("#caa56c")},Bc=[Mn("#f0b454"),Mn("#e8944f"),Mn("#e07a5f"),Mn("#d17c9f"),Mn("#9c7bd1"),Mn("#56b4e9"),Mn("#52c49b")];function mp(o,e=0){let i=o*374761393+e*668265263|0;return i=(i^i>>13)*1274126177|0,i=i^i>>16,(i>>>0)%1e5/1e5}function tS(o){if(o==null||o==="")return null;if(typeof o=="number"&&Number.isFinite(o)){const s=Math.floor(o);return s>=Pa&&s<=Ro?s:null}const e=String(o).match(/\b(1[6-9]\d{2})\b/);if(!e)return null;const i=Number(e[1]);return i>=Pa&&i<=Ro?i:null}function S2(o,e,i){return[o[0]+(e[0]-o[0])*i,o[1]+(e[1]-o[1])*i,o[2]+(e[2]-o[2])*i]}function x2(o){const i=Math.max(0,Math.min(10,o))/10*(Bc.length-1),s=Math.floor(i),l=Math.min(Bc.length-1,s+1);return S2(Bc[s],Bc[l],i-s)}function M2(o,e){return e?wl.unknown:o<1700?wl.c1600:o<1800?wl.c1700:o<1900?wl.c1800:wl.c1900}function E2(o){return Number(o.id)===_2?!0:/^others\s+connected\s+with/i.test(String(o.name||"").trim())}function eS(o,e){return e==="cylinder"?o.posCylinder:e==="galaxy"?o.posGalaxy:o.posHelix}function nS(o,e){return e==="generation"?o.colorGeneration:e==="gender"?o.colorGender:o.colorCentury}function lm(o){return-95+Math.max(0,Math.min(1,(o-Pa)/(Ro-Pa)))*190}function um(o){return-75+Math.max(0,Math.min(1,(o-Pa)/(Ro-Pa)))*150}function T2(o,e,i={}){var x;const s=!!i.includeSuperNode,l=o.filter(v=>v&&(s||!E2(v))),c=new Map;l.forEach((v,L)=>c.set(v.id,L));const h=l.map(()=>[]),d=[];for(const v of e){if(!v)continue;const L=c.get(v.source),U=c.get(v.target);L===void 0||U===void 0||L===U||(h[L].push(U),h[U].push(L),d.push({a:L,b:U,relation:v.relation||"associated"}))}const p=new Int32Array(l.length).fill(-1),g=[];for(let v=0;v<l.length;v+=1){if(p[v]!==-1)continue;const L=g.length,U=[v],D=[];p[v]=L;for(let J=0;J<U.length;J+=1){const B=U[J];D.push(B);const z=h[B];for(let F=0;F<z.length;F+=1){const N=z[F];p[N]===-1&&(p[N]=L,U.push(N))}}g.push(D)}const y=g.map((v,L)=>({id:L,size:v.length})).sort((v,L)=>L.size-v.size),m=new Int32Array(g.length);y.forEach((v,L)=>{m[v.id]=L});const S=new Float32Array(g.length);for(let v=0;v<g.length;v+=1){const L=[];for(const U of g[v]){const D=tS(l[U].birthYear);D!==null&&L.push(D)}L.length>0?(L.sort((U,D)=>U-D),S[v]=L[Math.floor(L.length/2)]):S[v]=1785}let M=0;const T=l.map((v,L)=>{const U=h[L].length;U===0&&(M+=1);const D=p[L],J=m[D],B=g[D].length,z=v.generation,F=typeof z=="number"&&Number.isFinite(z)&&z>=0?Math.min(10,Math.floor(z)):0,N=tS(v.birthYear),w=N===null,H=mp(v.id,1),it=mp(v.id,2),$=mp(v.id,3),_t=B>1?S[D]+(H-.5)*44:F>0?1625+F*28+(H-.5)*20:1640+H*240,ft=N!==null?N:Math.max(Pa,Math.min(Ro,Math.round(_t))),k=(ft-Pa)/(Ro-Pa),st=J===0?0:J*2.399963%(Math.PI*2),Y=k*Math.PI*2*3.2+st+(it-.5)*(U===0?.9:1.15),ht=U===0?47+$*16:(J===0?11+F*3.1:22+Math.min(20,J*.25))+($-.5)*8,dt=[Math.cos(Y)*ht,Math.sin(Y)*ht,lm(ft)],Pt=J===0?it*Math.PI*2:J*2.399963%(Math.PI*2)+(it-.5)*.45,Jt=U===0?46+$*14:Math.max(5,38-Math.min(26,Math.log2(U+1)*7.5))+($-.5)*10,ue=[Math.cos(Pt)*Jt,um(ft),Math.sin(Pt)*Jt];let C;if(J===0){const at=L%3,Et=4+Math.pow(k,.9)*38+($-.5)*7,wt=at*(Math.PI*2/3)+Et*.14+(it-.5)*.65,Dt=(F>0?F:k*7)*5.2-18+(H-.5)*4.5;C=[Math.cos(wt)*Et,Dt,Math.sin(wt)*Et]}else if(U===0){const at=it*Math.PI*2,Et=64+$*22;C=[Math.cos(at)*Et,(H-.5)*34,Math.sin(at)*Et]}else{const at=J*2.399963%(Math.PI*2),Et=46+J%5*6,wt=1+Math.sqrt($)*Math.min(9,B*.85),Dt=it*Math.PI*2;C=[Math.cos(at)*Et+Math.cos(Dt)*wt,(H-.5)*20,Math.sin(at)*Et+Math.sin(Dt)*wt]}const P=String(v.gender||"").toUpperCase(),lt=P==="M"?"M":P==="F"?"F":"U";return{id:v.id,index:L,name:String(v.name||`Person #${v.id}`).trim(),gender:lt,generation:F,birthYearRaw:v.birthYear!=null?String(v.birthYear):"",deathYearRaw:v.deathYear!=null?String(v.deathYear):"",year:ft,yearEstimated:w,born:String(v.born||"").trim(),text:String(v.text||"").trim(),degree:U,componentId:D,componentRank:J,componentSize:B,posHelix:dt,posCylinder:ue,posGalaxy:C,colorCentury:M2(ft,w),colorGeneration:x2(F),colorGender:y2[lt]}}),A=d.map(v=>({sourceIndex:v.a,targetIndex:v.b,relation:v.relation,color:$y[v.relation]||$y.associated}));return{nodes:T,edges:A,indexById:c,stats:{totalPeople:o.length,renderedPeople:T.length,totalEdges:A.length,componentCount:g.length,largestComponentSize:((x=y[0])==null?void 0:x.size)||0,isolatedCount:M}}}function b2(){const e=document.createElement("canvas");e.width=64,e.height=64;const i=e.getContext("2d"),s=i.createRadialGradient(64/2,64/2,0,64/2,64/2,64/2);s.addColorStop(0,"rgba(255, 255, 255, 1)"),s.addColorStop(.28,"rgba(255, 248, 224, 0.92)"),s.addColorStop(.58,"rgba(255, 226, 170, 0.25)"),s.addColorStop(1,"rgba(0, 0, 0, 0)"),i.fillStyle=s,i.fillRect(0,0,64,64);const l=new Mm(e);return l.needsUpdate=!0,l}function A2(o){const e=document.createElement("canvas");e.width=160,e.height=48;const i=e.getContext("2d");i.font="bold 26px Georgia, serif",i.fillStyle="rgba(226, 194, 134, 0.85)",i.textAlign="center",i.textBaseline="middle",i.fillText(o,80,24);const s=new Mm(e),l=new xm({map:s,transparent:!0,depthWrite:!1}),c=new OS(l);return c.scale.set(16,4.8,1),c}function R2(o,e,i){const c=document.createElement("canvas");c.width=160,c.height=196;const h=c.getContext("2d");h.save(),h.beginPath(),h.arc(160/2,70,56,0,Math.PI*2),h.closePath(),h.clip(),h.fillStyle="#141d2a",h.fillRect(0,0,160,140);const d=Math.max(112/o.width,112/o.height),p=o.width*d,g=o.height*d;h.drawImage(o,160/2-p/2,70-g/2,p,g),h.restore(),h.beginPath(),h.arc(160/2,70,57,0,Math.PI*2),h.lineWidth=4,h.strokeStyle="#caa56c",h.stroke(),h.fillStyle="rgba(9, 14, 22, 0.86)",h.fillRect(8,134,144,48),h.strokeStyle="rgba(202, 165, 108, 0.65)",h.lineWidth=1.5,h.strokeRect(8,134,144,48),h.font="bold 14px system-ui, sans-serif",h.fillStyle="#f5ecd4",h.textAlign="center";const y=e.length>18?`${e.slice(0,17)}…`:e;h.fillText(y,160/2,154),h.font="12px system-ui, sans-serif",h.fillStyle="#caa56c",h.fillText(String(i),160/2,172);const m=new Mm(c);m.needsUpdate=!0;const S=new xm({map:m,transparent:!0,depthWrite:!1}),M=new OS(S);return M.scale.set(11.5,14.1,1),M}const Fc={helix:{pos:new X(96,52,142),target:new X(0,0,5)},cylinder:{pos:new X(115,28,115),target:new X(0,0,0)},galaxy:{pos:new X(78,66,86),target:new X(0,0,0)}},C2=[1650,1700,1750,1800,1850,1900];function w2({graph:o,layoutMode:e,colorMode:i,showEdges:s,showPortraits:l,showRings:c,autoRotate:h,selectedId:d,kinshipPathIds:p,flyTarget:g,resetSeq:y,onSelectNode:m}){const S=Ee.useRef(null),[M,T]=Ee.useState(""),[A,x]=Ee.useState(null),v=Ee.useRef(m);v.current=m;const L=Ee.useRef({layoutMode:e,colorMode:i,showEdges:s,showPortraits:l,showRings:c,autoRotate:h,selectedId:d,kinshipPathIds:p});L.current={layoutMode:e,colorMode:i,showEdges:s,showPortraits:l,showRings:c,autoRotate:h,selectedId:d,kinshipPathIds:p};const U=Ee.useRef(null);Ee.useEffect(()=>{var Ei;const B=S.current;if(!B)return;const z=typeof window<"u"&&((Ei=window.matchMedia)==null?void 0:Ei.call(window,"(prefers-reduced-motion: reduce)").matches);let F;try{F=new PC({antialias:!0,alpha:!0,powerPreference:"high-performance"})}catch(St){T(St instanceof Error?St.message:"WebGL is unavailable in this browser.");return}const N=B.clientWidth||960,w=B.clientHeight||600;F.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),F.setSize(N,w),F.setClearColor(461586,1),B.appendChild(F.domElement);const H=new zC;H.fog=new Sm(461586,.0029);const it=new Ii(46,N/w,.5,900);it.position.copy(Fc[L.current.layoutMode].pos);const $=new a2(it,F.domElement);$.enableDamping=!0,$.dampingFactor=.06,$.minDistance=12,$.maxDistance=310,$.autoRotate=!z&&L.current.autoRotate,$.autoRotateSpeed=.35,$.target.copy(Fc[L.current.layoutMode].target),$.update();const _t=700,ft=new Float32Array(_t*3);for(let St=0;St<_t;St+=1){const Mt=St*2.399963%(Math.PI*2),kt=Math.acos(1-2*((St+.5)/_t)),jt=240+St*73%120;ft[St*3]=jt*Math.sin(kt)*Math.cos(Mt),ft[St*3+1]=jt*Math.cos(kt),ft[St*3+2]=jt*Math.sin(kt)*Math.sin(Mt)}const k=new Xn;k.setAttribute("position",new Vn(ft,3));const st=new sm({color:10399940,size:1,transparent:!0,opacity:.28,depthWrite:!1}),Y=new Yy(k,st);H.add(Y);const ht=o.nodes.length,dt=new Float32Array(ht*3),Pt=new Float32Array(ht*3),Jt=new Float32Array(ht*3),ue=new Float32Array(ht*3);o.nodes.forEach((St,Mt)=>{const kt=eS(St,L.current.layoutMode);dt[Mt*3]=kt[0],dt[Mt*3+1]=kt[1],dt[Mt*3+2]=kt[2],Pt[Mt*3]=kt[0],Pt[Mt*3+1]=kt[1],Pt[Mt*3+2]=kt[2],Jt[Mt*3]=kt[0],Jt[Mt*3+1]=kt[1],Jt[Mt*3+2]=kt[2];const jt=nS(St,L.current.colorMode);ue[Mt*3]=jt[0],ue[Mt*3+1]=jt[1],ue[Mt*3+2]=jt[2]});const C=new Xn,P=new Vn(dt,3),lt=new Vn(ue,3);C.setAttribute("position",P),C.setAttribute("color",lt);const at=b2(),Et=new sm({size:2.35,map:at,vertexColors:!0,transparent:!0,opacity:.94,blending:Nl,depthWrite:!1,sizeAttenuation:!0}),wt=new Yy(C,Et);H.add(wt);const Dt=o.edges.length,At=new Float32Array(Dt*6),Ct=new Float32Array(Dt*6),De=()=>{for(let St=0;St<Dt;St+=1){const Mt=o.edges[St],kt=Mt.sourceIndex*3,jt=Mt.targetIndex*3;At[St*6]=dt[kt],At[St*6+1]=dt[kt+1],At[St*6+2]=dt[kt+2],At[St*6+3]=dt[jt],At[St*6+4]=dt[jt+1],At[St*6+5]=dt[jt+2]}an.needsUpdate=!0};for(let St=0;St<Dt;St+=1){const Mt=o.edges[St].color;Ct[St*6]=Mt[0],Ct[St*6+1]=Mt[1],Ct[St*6+2]=Mt[2],Ct[St*6+3]=Mt[0],Ct[St*6+4]=Mt[1],Ct[St*6+5]=Mt[2]}const K=new Xn,an=new Vn(At,3);K.setAttribute("position",an),K.setAttribute("color",new Vn(Ct,3));const oe=new am({vertexColors:!0,transparent:!0,opacity:.22,blending:Nl,depthWrite:!1}),ae=new BC(K,oe);De(),H.add(ae);const Nt=new Pl(2.1,16,16),Se=new ys({color:16777215,transparent:!0,opacity:.9,wireframe:!0}),qt=new ui(Nt,Se);qt.visible=!1,H.add(qt);const O=new sr,b=[at],nt=[k,C,K,Nt],vt=[st,Et,oe,Se],xt=St=>{for(;O.children.length>0;){const jt=O.children.pop();O.remove(jt)}if(St==="galaxy"||!L.current.showRings){O.visible=!1;return}O.visible=!0;const Mt=56,kt=72;C2.forEach(jt=>{const Ue=[];for(let Ki=0;Ki<kt;Ki+=1){const Ti=Ki/kt*Math.PI*2;St==="helix"?Ue.push(new X(Math.cos(Ti)*Mt,Math.sin(Ti)*Mt,lm(jt))):Ue.push(new X(Math.cos(Ti)*Mt,um(jt),Math.sin(Ti)*Mt))}const un=new Xn().setFromPoints(Ue),zn=new am({color:13280620,transparent:!0,opacity:.22});nt.push(un),vt.push(zn),O.add(new FC(un,zn));const ei=A2(String(jt));St==="helix"?ei.position.set(Mt+6,0,lm(jt)):ei.position.set(Mt+8,um(jt),0),b.push(ei.material.map),vt.push(ei.material),O.add(ei)})};H.add(O),xt(L.current.layoutMode);const mt=new sr,Wt=[],zt=()=>{Wt.forEach(St=>{const Mt=St.nodeIndex*3;St.sprite.position.set(dt[Mt],dt[Mt+1]+9.5,dt[Mt+2])})};let It=!1;HS.forEach(St=>{const Mt=o.indexById.get(St.id);if(Mt===void 0)return;const kt=new Image;kt.crossOrigin="anonymous",kt.onload=()=>{if(It)return;const jt=R2(kt,St.label,St.year);jt.userData={personId:St.id},b.push(jt.material.map),vt.push(jt.material);const Ue=Mt*3;jt.position.set(dt[Ue],dt[Ue+1]+9.5,dt[Ue+2]),mt.add(jt),Wt.push({id:St.id,nodeIndex:Mt,sprite:jt})},kt.src=St.portraitUrl}),mt.visible=L.current.showPortraits,H.add(mt);const fe=new sr;let Tt=null,Vt=null;const ne=[],re=()=>{for(;fe.children.length>0;)fe.remove(fe.children.pop());ne.forEach(St=>St.dispose()),ne.length=0,Tt=null,Vt=null},Xt=St=>{if(re(),!Array.isArray(St)||St.length<2){oe.opacity=L.current.showEdges?.22:0;return}const Mt=[];if(St.forEach(R=>{const W=o.indexById.get(R);if(W===void 0)return;const ot=W*3;Mt.push(new X(dt[ot],dt[ot+1],dt[ot+2]))}),Mt.length<2)return;Tt=new IS(Mt,!1,"catmullrom",.25);const kt=new Jc(Tt,Math.max(32,Mt.length*14),.55,8,!1),jt=new ys({color:16770206,transparent:!0,opacity:.96}),Ue=new Jc(Tt,Math.max(32,Mt.length*14),1.45,8,!1),un=new ys({color:15774804,transparent:!0,opacity:.28,blending:Nl,depthWrite:!1});fe.add(new ui(Ue,un)),fe.add(new ui(kt,jt)),ne.push(kt,jt,Ue,un);const zn=new Pl(1.65,14,14),ei=new ys({color:16777215}),Ki=new ys({color:5682409});ne.push(zn,ei,Ki),Mt.forEach((R,W)=>{const ot=new ui(zn,W===0||W===Mt.length-1?Ki:ei);ot.position.copy(R),fe.add(ot)});const Ti=new Pl(2.1,14,14),Fa=new ys({color:16777215,transparent:!0,opacity:.95});Vt=new ui(Ti,Fa),Vt.position.copy(Mt[0]),fe.add(Vt),ne.push(Ti,Fa),oe.opacity=L.current.showEdges?.06:0};H.add(fe);let me=1,de=0;const Be=z?1:750;let V=null;const Lt=(St,Mt,kt=900)=>{if(z){it.position.copy(St),$.target.copy(Mt),$.update(),V=null;return}V={startTime:performance.now(),dur:kt,fromPos:it.position.clone(),toPos:St.clone(),fromTarget:$.target.clone(),toTarget:Mt.clone()}},ct=St=>{if(St===null){qt.visible=!1;return}const Mt=o.indexById.get(St);if(Mt===void 0){qt.visible=!1;return}const kt=Mt*3;qt.position.set(dt[kt],dt[kt+1],dt[kt+2]),qt.visible=!0};U.current={morphToLayout:St=>{Pt.set(dt),o.nodes.forEach((kt,jt)=>{const Ue=eS(kt,St);Jt[jt*3]=Ue[0],Jt[jt*3+1]=Ue[1],Jt[jt*3+2]=Ue[2]}),me=0,de=performance.now(),xt(St);const Mt=Fc[St];Lt(Mt.pos,Mt.target,850)},applyColors:St=>{o.nodes.forEach((Mt,kt)=>{const jt=nS(Mt,St);ue[kt*3]=jt[0],ue[kt*3+1]=jt[1],ue[kt*3+2]=jt[2]}),lt.needsUpdate=!0},syncVisibility:()=>{ae.visible=L.current.showEdges,oe.opacity=L.current.showEdges?L.current.kinshipPathIds.length>=2?.06:.22:0,mt.visible=L.current.showPortraits,O.visible=L.current.showRings&&L.current.layoutMode!=="galaxy",$.autoRotate=!z&&L.current.autoRotate},rebuildBeam:St=>{if(Xt(St),St.length>=2&&Tt){const Mt=Tt.points,kt=new wo().setFromPoints(Mt),jt=kt.getCenter(new X),Ue=kt.getSize(new X),un=Math.max(Ue.x,Ue.y,Ue.z,26),zn=new X(un*.75,un*.48,un*.95);Lt(jt.clone().add(zn),jt,950)}},flyToNodeId:St=>{const Mt=o.indexById.get(St);if(Mt===void 0)return;const kt=Mt*3,jt=new X(dt[kt],dt[kt+1],dt[kt+2]),Ue=it.position.clone().sub($.target).normalize(),un=jt.clone().add(Ue.multiplyScalar(32));Lt(un,jt,800),ct(St)},resetCamera:St=>{const Mt=Fc[St];Lt(Mt.pos,Mt.target,750)},updateSelectedRing:ct};const yt=new e2;yt.params.Points={threshold:2.2};const Ot=new Kt;let Bt={x:0,y:0};const ce=St=>{const Mt=F.domElement.getBoundingClientRect();return Ot.x=(St.clientX-Mt.left)/Mt.width*2-1,Ot.y=-((St.clientY-Mt.top)/Mt.height)*2+1,Mt},Ze=()=>{var Mt;if(yt.setFromCamera(Ot,it),mt.visible&&Wt.length>0){const kt=yt.intersectObjects(Wt.map(jt=>jt.sprite),!1);if(kt.length>0){const jt=(Mt=kt[0].object.userData)==null?void 0:Mt.personId,Ue=typeof jt=="number"?o.indexById.get(jt):void 0;if(Ue!==void 0)return o.nodes[Ue]}}const St=yt.intersectObject(wt,!1);return St.length>0&&St[0].index!==void 0&&o.nodes[St[0].index]||null},on=St=>{Bt={x:St.clientX,y:St.clientY},V=null},Te=St=>{const Mt=ce(St),kt=Ze();kt?(F.domElement.style.cursor="pointer",x({node:kt,x:Math.min(Mt.width-240,St.clientX-Mt.left+14),y:Math.max(12,St.clientY-Mt.top-12)})):(F.domElement.style.cursor="grab",x(null))},ke=St=>{if(Math.hypot(St.clientX-Bt.x,St.clientY-Bt.y)>5)return;ce(St);const kt=Ze();kt&&v.current(kt)};F.domElement.addEventListener("pointerdown",on),F.domElement.addEventListener("pointermove",Te),F.domElement.addEventListener("pointerup",ke);const ln=new ResizeObserver(()=>{const St=B.clientWidth||640,Mt=B.clientHeight||420;it.aspect=St/Mt,it.updateProjectionMatrix(),F.setSize(St,Mt)});ln.observe(B);let hn=0;const Rs=St=>{if(hn=requestAnimationFrame(Rs),!document.hidden){if(me<1){const Mt=Math.min(1,(St-de)/Be),kt=1-Math.pow(1-Mt,3);me=Mt;for(let jt=0;jt<dt.length;jt+=1)dt[jt]=Pt[jt]+(Jt[jt]-Pt[jt])*kt;P.needsUpdate=!0,De(),zt(),L.current.selectedId!==null&&ct(L.current.selectedId),Mt>=1&&L.current.kinshipPathIds.length>=2&&Xt(L.current.kinshipPathIds)}if(V){const Mt=Math.min(1,(St-V.startTime)/V.dur),kt=1-Math.pow(1-Mt,3);it.position.lerpVectors(V.fromPos,V.toPos,kt),$.target.lerpVectors(V.fromTarget,V.toTarget,kt),Mt>=1&&(V=null)}if(qt.visible&&!z){const Mt=1+Math.sin(St*.004)*.14;qt.scale.setScalar(Mt)}if(Tt&&Vt&&!z){const Mt=St*28e-5%1;Vt.position.copy(Tt.getPointAt(Mt))}$.update(),F.render(H,it)}};return hn=requestAnimationFrame(Rs),()=>{It=!0,cancelAnimationFrame(hn),ln.disconnect(),re(),F.domElement.removeEventListener("pointerdown",on),F.domElement.removeEventListener("pointermove",Te),F.domElement.removeEventListener("pointerup",ke),$.dispose(),nt.forEach(St=>St.dispose()),vt.forEach(St=>St.dispose()),b.forEach(St=>St.dispose()),F.dispose(),U.current=null,F.domElement.parentNode===B&&B.removeChild(F.domElement)}},[o]);const D=Ee.useRef(!0);Ee.useEffect(()=>{var B;if(D.current){D.current=!1;return}(B=U.current)==null||B.morphToLayout(e)},[e]),Ee.useEffect(()=>{var B;(B=U.current)==null||B.applyColors(i)},[i]),Ee.useEffect(()=>{var B;(B=U.current)==null||B.syncVisibility()},[s,l,c,h,e,p]),Ee.useEffect(()=>{var B;(B=U.current)==null||B.updateSelectedRing(d)},[d]),Ee.useEffect(()=>{var B;(B=U.current)==null||B.rebuildBeam(p)},[p]),Ee.useEffect(()=>{var B;g&&((B=U.current)==null||B.flyToNodeId(g.id))},[g]);const J=Ee.useRef(!0);return Ee.useEffect(()=>{var B;if(J.current){J.current=!1;return}(B=U.current)==null||B.resetCamera(e)},[y]),M?bt.jsxs("div",{className:"lc-webgl-fallback",children:[bt.jsx("i",{className:"bi bi-stars","aria-hidden":"true"}),bt.jsx("h2",{children:"3D WebGL view unavailable"}),bt.jsx("p",{children:M}),bt.jsx("p",{className:"lc-muted",children:"You can still search ancestors and inspect kinship paths in the panel."})]}):bt.jsx("div",{className:"lc-canvas-host",ref:S,"aria-label":"Interactive 3D Lane Family Constellation",children:A&&bt.jsxs("div",{className:"lc-hover-tooltip",style:{left:`${A.x}px`,top:`${A.y}px`},children:[bt.jsx("div",{className:"lc-tt-name",children:A.node.name}),bt.jsxs("div",{className:"lc-tt-meta",children:[A.node.birthYearRaw||(A.node.yearEstimated?`~${A.node.year}`:A.node.year),A.node.deathYearRaw?` – ${A.node.deathYearRaw}`:"",A.node.generation>0?` · Gen ${A.node.generation}`:""]}),A.node.born&&bt.jsx("div",{className:"lc-tt-place",children:A.node.born})]})})}function D2(){const[o,e]=Ee.useState(null),[i,s]=Ee.useState(""),[l,c]=Ee.useState("helix"),[h,d]=Ee.useState("century"),[p,g]=Ee.useState(!0),[y,m]=Ee.useState(!0),[S,M]=Ee.useState(!0),[T,A]=Ee.useState(!1),[x,v]=Ee.useState(!0),[L,U]=Ee.useState(""),[D,J]=Ee.useState(null),[B,z]=Ee.useState(null),[F,N]=Ee.useState(0),[w,H]=Ee.useState(4),[it,$]=Ee.useState(null),[_t,ft]=Ee.useState(!1),[k,st]=Ee.useState("");Ee.useEffect(()=>{let P=!0;return fetch("/api/genealogy/data").then(async lt=>{if(!lt.ok)throw new Error(`HTTP ${lt.status}`);return lt.json()}).then(lt=>{var wt,Dt;if(!P)return;const at=(wt=lt==null?void 0:lt.data)==null?void 0:wt.nodes,Et=(Dt=lt==null?void 0:lt.data)==null?void 0:Dt.links;if(!Array.isArray(at)||!Array.isArray(Et))throw new Error("Unexpected response from /api/genealogy/data");e({nodes:at,links:Et})}).catch(lt=>{P&&s(lt instanceof Error?lt.message:String(lt))}),()=>{P=!1}},[]);const Y=Ee.useMemo(()=>o?T2(o.nodes,o.links):null,[o]),ht=Ee.useMemo(()=>{if(!Y||D===null)return null;const P=Y.indexById.get(D);return P!==void 0?Y.nodes[P]:null},[Y,D]),dt=Ee.useMemo(()=>{if(!Y)return[];const P=L.trim().toLowerCase();if(!P)return[];const lt=[];for(const at of Y.nodes)if((at.name.toLowerCase().includes(P)||at.born.toLowerCase().includes(P)||at.birthYearRaw.toLowerCase().includes(P)||String(at.id)===P)&&(lt.push(at),lt.length>=25))break;return lt},[Y,L]),Pt=Ee.useMemo(()=>it!=null&&it.found?it.steps.map(P=>P.person.id):[],[it]),Jt=async(P,lt)=>{ft(!0),st("");try{const at=await fetch(`/api/genealogy/path?from=${encodeURIComponent(String(P))}&to=${encodeURIComponent(String(lt))}&via=kin`),Et=await at.json();if(!at.ok)throw new Error(Et.error||`HTTP ${at.status}`);if(!Et.found){$(null),st("No kinship path found between those two ancestors.");return}$(Et),H(P)}catch(at){$(null),st(at instanceof Error?at.message:String(at))}finally{ft(!1)}},ue=P=>{J(P),z({id:P,seq:Date.now()}),v(!0)},C=h==="century"?[{color:"#f0b454",label:"1600s"},{color:"#e07a5f",label:"1700s"},{color:"#56b4e9",label:"1800s"},{color:"#52c49b",label:"1900s"},{color:"#8d99ae",label:"Undated"}]:h==="generation"?[{color:"#f0b454",label:"Gen 0–1"},{color:"#e07a5f",label:"Gen 3"},{color:"#9c7bd1",label:"Gen 6"},{color:"#56b4e9",label:"Gen 8"},{color:"#52c49b",label:"Gen 10"}]:[{color:"#56b4e9",label:"Male"},{color:"#f27aa8",label:"Female"},{color:"#caa56c",label:"Unknown"}];return bt.jsxs("div",{className:"lc-shell",children:[bt.jsxs("div",{className:"lc-stage",children:[Y?bt.jsx(w2,{graph:Y,layoutMode:l,colorMode:h,showEdges:p,showPortraits:y,showRings:S,autoRotate:T,selectedId:D,kinshipPathIds:Pt,flyTarget:B,resetSeq:F,onSelectNode:P=>{J(P.id),v(!0)}}):bt.jsxs("div",{className:"lc-webgl-fallback",children:[bt.jsx("i",{className:"bi bi-stars","aria-hidden":"true"}),bt.jsx("h2",{children:i?"Could not load family galaxy":"Mapping 4,910 ancestors into 3D space…"}),i&&bt.jsx("p",{className:"lc-muted",children:i})]}),bt.jsxs("header",{className:"lc-hud-title",children:[bt.jsx("div",{className:"lc-kicker",children:"Lane Family Observatory · Three.js"}),bt.jsx("h1",{children:"3D Time-Helix & Constellation"}),bt.jsx("div",{className:"lc-subtitle",children:Y?`${Y.stats.renderedPeople.toLocaleString()} stars · ${Y.stats.totalEdges.toLocaleString()} links · ${Y.stats.componentCount} clusters`:"Loading /api/genealogy/data…"}),bt.jsx("div",{className:"lc-legend-row",children:C.map(P=>bt.jsxs("span",{children:[bt.jsx("i",{style:{background:P.color}}),P.label]},P.label))})]}),bt.jsxs("div",{className:"lc-hud-controls",children:[bt.jsx("div",{className:"lc-pill-group",role:"group","aria-label":"3D layout",children:[["helix","Time Helix"],["cylinder","Century Tower"],["galaxy","Galaxy"]].map(([P,lt])=>bt.jsx("button",{type:"button",className:l===P?"is-on":"",onClick:()=>c(P),children:lt},P))}),bt.jsx("div",{className:"lc-pill-group",role:"group","aria-label":"Star colors",children:[["century","Century"],["generation","Gen"],["gender","Gender"]].map(([P,lt])=>bt.jsx("button",{type:"button",className:h===P?"is-on":"",onClick:()=>d(P),children:lt},P))}),bt.jsxs("div",{className:"lc-pill-group",role:"group","aria-label":"Visual toggles",children:[bt.jsx("button",{type:"button",className:p?"is-on":"",onClick:()=>g(P=>!P),children:"Edges"}),bt.jsx("button",{type:"button",className:y?"is-on":"",onClick:()=>m(P=>!P),children:"Portraits"}),bt.jsx("button",{type:"button",className:S?"is-on":"",onClick:()=>M(P=>!P),children:"Rings"}),bt.jsx("button",{type:"button",className:T?"is-on":"",onClick:()=>A(P=>!P),children:"Orbit"}),bt.jsx("button",{type:"button",onClick:()=>N(P=>P+1),title:"Reset camera",children:"Reset"})]}),!x&&bt.jsxs("button",{type:"button",className:"lc-reopen-btn",onClick:()=>v(!0),children:[bt.jsx("i",{className:"bi bi-layout-sidebar-reverse"})," Inspector"]})]}),bt.jsxs("div",{className:"lc-featured-strip","aria-label":"Featured ancestors",children:[bt.jsx("span",{className:"lc-featured-label",children:"Jump to:"}),HS.map(P=>bt.jsxs("button",{type:"button",className:`lc-featured-chip ${D===P.id?"is-on":""}`,onClick:()=>ue(P.id),children:[P.label," ",bt.jsx("span",{children:P.year})]},P.id))]})]}),x&&bt.jsxs("aside",{className:"lc-panel","aria-label":"Constellation inspector and kinship beam",children:[bt.jsxs("div",{className:"lc-panel-head",children:[bt.jsx("h2",{children:"Constellation Inspector"}),bt.jsx("button",{type:"button",className:"lc-icon-btn",onClick:()=>v(!1),"aria-label":"Close panel",children:bt.jsx("i",{className:"bi bi-x-lg"})})]}),bt.jsxs("div",{className:"lc-search-box",children:[bt.jsx("i",{className:"bi bi-search"}),bt.jsx("input",{type:"search",placeholder:"Search name, year, birthplace, ID…",value:L,onChange:P=>U(P.target.value)})]}),dt.length>0&&bt.jsx("div",{className:"lc-search-results",children:dt.map(P=>bt.jsxs("button",{type:"button",className:"lc-result-row",onClick:()=>{ue(P.id),U("")},children:[bt.jsx("span",{className:"lc-result-name",children:P.name}),bt.jsx("span",{className:"lc-result-meta",children:P.birthYearRaw||`~${P.year}`})]},P.id))}),ht&&bt.jsxs("section",{className:"lc-card",children:[bt.jsxs("div",{className:"lc-card-kicker",children:["Selected Star · #",ht.id]}),bt.jsx("h3",{children:ht.name}),bt.jsxs("div",{className:"lc-card-meta",children:[ht.birthYearRaw||`~${ht.year} (est.)`,ht.deathYearRaw?` – ${ht.deathYearRaw}`:"",ht.generation>0?` · Gen ${ht.generation}`:"",` · ${ht.degree} link${ht.degree===1?"":"s"}`]}),ht.born&&bt.jsxs("div",{className:"lc-card-place",children:[bt.jsx("i",{className:"bi bi-geo-alt"})," ",ht.born]}),ht.text&&bt.jsx("p",{className:"lc-card-bio",children:ht.text.length>180?`${ht.text.slice(0,180)}…`:ht.text}),bt.jsxs("div",{className:"lc-card-actions",children:[bt.jsxs("a",{className:"lc-btn",href:`/family/lane-memorial-wall.html?personId=${encodeURIComponent(String(ht.id))}`,children:[bt.jsx("i",{className:"bi bi-heart"})," Memorial"]}),bt.jsx("button",{type:"button",className:"lc-btn",onClick:()=>H(ht.id),children:"Set Start (A)"}),w!==null&&w!==ht.id&&bt.jsxs("button",{type:"button",className:"lc-btn lc-btn-gold",onClick:()=>Jt(w,ht.id),children:[bt.jsx("i",{className:"bi bi-lightning-charge"})," Beam to Here"]})]})]}),bt.jsxs("section",{className:"lc-card",children:[bt.jsx("div",{className:"lc-card-kicker",children:"3D Kinship Laser Beam"}),bt.jsxs("p",{className:"lc-card-hint",children:["Fire a golden beam along the shortest path between any two ancestors in 3D space.",w!==null&&` Start A: #${w}.`]}),bt.jsx("div",{className:"lc-preset-list",children:v2.map(P=>bt.jsxs("button",{type:"button",className:"lc-preset-btn",disabled:_t,onClick:()=>Jt(P.fromId,P.toId),children:[bt.jsx("i",{className:"bi bi-bezier2"})," ",P.label]},P.id))}),_t&&bt.jsx("div",{className:"lc-beam-status",children:"Tracing kinship path…"}),k&&bt.jsx("div",{className:"lc-beam-error",children:k}),(it==null?void 0:it.found)&&bt.jsxs("div",{className:"lc-beam-chain",children:[bt.jsxs("div",{className:"lc-beam-head",children:[bt.jsxs("span",{children:[it.hops," hop",it.hops===1?"":"s"]}),bt.jsx("button",{type:"button",className:"lc-link-btn",onClick:()=>$(null),children:"Clear beam"})]}),it.steps.map(P=>bt.jsxs("button",{type:"button",className:"lc-hop-row",onClick:()=>ue(P.person.id),children:[bt.jsx("span",{className:"lc-hop-rel",children:P.step?P.step.label:"Start"}),bt.jsx("span",{className:"lc-hop-name",children:P.person.name})]},`${P.index}-${P.person.id}`))]})]}),bt.jsxs("div",{className:"lc-edge-legend",children:[bt.jsxs("span",{children:[bt.jsx("i",{style:{background:"#4ec9f5"}}),"Father"]}),bt.jsxs("span",{children:[bt.jsx("i",{style:{background:"#f27aa8"}}),"Mother"]}),bt.jsxs("span",{children:[bt.jsx("i",{style:{background:"#f0b454"}}),"Spouse"]})]}),bt.jsxs("a",{className:"lc-path-link",href:"/family/lane-path.html",children:[bt.jsx("i",{className:"bi bi-signpost-split"})," Open full Kinship Path tool"]})]})]})}UE.createRoot(document.getElementById("root")).render(bt.jsx(Ee.StrictMode,{children:bt.jsx(D2,{})}));
